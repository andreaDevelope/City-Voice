import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { BadgeMedallion } from '../../../../shared/ui/badge-medallion/badge-medallion';
import { toRoman } from '../../../../shared/utils/to-roman';
import { MISSION_CATEGORY_META } from '../../../profile/constants/mission-category-meta';
import { REPORT_CATEGORY_META } from '../../constants/report-category-meta';
import { StoryDetail } from '../../models/story-detail';
import { StoryService } from '../../services/story.service';

let nextId = 0;

// Drag to dismiss, mobile sheet only
const DRAG_SLOP = 8; // px down before a touch becomes a drag: a shorter move stays a tap
const DISMISS_RATIO = 0.25; // share of the sheet height that closes it on release
const FLING_SPEED = 0.5; // px/ms: a faster swipe closes it whatever the distance
const FLING_MAX_AGE_MS = 100; // an older last move means the finger had stopped
const CLICK_GUARD_MS = 300; // a click this soon after a drag is ignored

interface SheetDrag {
  pointerId: number;
  startY: number;
  lastY: number;
  lastTime: number;
  velocity: number;
  height: number;
  active: boolean;
}

@Component({
  selector: 'app-story-detail-dialog',
  imports: [Avatar, BadgeMedallion, DatePipe],
  templateUrl: './story-detail-dialog.html',
  styleUrl: './story-detail-dialog.scss',
})
export class StoryDetailDialog implements OnInit {
  private readonly storyService = inject(StoryService);
  private readonly destroyRef = inject(DestroyRef);

  readonly storyId = input.required<string>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private closing = false;
  private drag: SheetDrag | null = null;
  private dragEndedAt = -Infinity;

  protected readonly story = signal<StoryDetail | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  // Ids must be unique in the document, also for the SVG mask referenced by url(#…)
  private readonly baseId = `story-detail-${nextId++}`;
  protected readonly titleId = `${this.baseId}-title`;
  protected readonly copyTitleId = `${this.baseId}-copy-title`;
  protected readonly quotesMaskId = `${this.baseId}-quotes-mask`;

  protected readonly isReport = computed(() => this.story()?.type === 'REPORT');

  // Report sheet: label and icon of the category; null for stories
  protected readonly categoryMeta = computed(() => {
    const category = this.story()?.category;
    return category ? REPORT_CATEGORY_META[category] : null;
  });

  protected readonly badges = computed(() =>
    (this.story()?.author.featuredBadges ?? []).map((badge) => {
      const mission = MISSION_CATEGORY_META[badge.category].label;
      return { ...badge, label: `${mission}, livello ${toRoman(badge.sequenceOrder)}` };
    }),
  );

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  ngOnInit(): void {
    this.storyService
      .getPublicStory(this.storyId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (story) => this.story.set(story),
        error: (err: HttpErrorResponse) =>
          this.errorMessage.set(
            err.status === 404
              ? 'Questa storia non è più disponibile.'
              : 'Non è stato possibile caricare la storia. Riprova più tardi.',
          ),
      });
  }

  protected close(): void {
    if (this.closing) {
      return;
    }
    this.closing = true;
    const dialog = this.dialog().nativeElement;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.close();
      return;
    }
    dialog.classList.add('is-closing');
    // getAnimations(), not animationend: the animationend events of the children
    // and of the backdrop bubble up to the dialog
    Promise.all(dialog.getAnimations().map((a) => a.finished))
      .catch(() => undefined)
      .then(() => dialog.close());
  }

  // After a drag that ended on the X, the browser may still send it a click
  protected onCloseClick(): void {
    if (performance.now() - this.dragEndedAt < CLICK_GUARD_MS) {
      return;
    }
    this.close();
  }

  // Esc fires cancel before close: stop the instant close, run the animated one
  protected onCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  // Esc and close() both end here: the parent removes the dialog
  protected onClose(): void {
    this.closed.emit();
  }

  protected onDragStart(event: PointerEvent): void {
    const dialog = this.dialog().nativeElement;
    // --sheet-drag comes from the SCSS: the breakpoint stays there. A second finger
    // does not restart a drag in progress.
    if (
      this.closing ||
      this.drag?.active ||
      event.pointerType !== 'touch' ||
      getComputedStyle(dialog).getPropertyValue('--sheet-drag').trim() !== '1'
    ) {
      return;
    }
    this.drag = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
      height: dialog.offsetHeight,
      active: false,
    };
  }

  protected onDragMove(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) {
      return;
    }
    const dialog = this.dialog().nativeElement;
    const dy = event.clientY - drag.startY;
    if (!drag.active && dy > DRAG_SLOP) {
      drag.active = true;
      // Captured only now: capturing on pointerdown would take the click away from the X
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      dialog.classList.add('is-dragging');
    }
    if (drag.active) {
      const elapsed = event.timeStamp - drag.lastTime;
      if (elapsed > 0) {
        drag.velocity = (event.clientY - drag.lastY) / elapsed;
      }
      dialog.style.setProperty('--drag-y', `${Math.max(0, dy)}px`);
    }
    drag.lastY = event.clientY;
    drag.lastTime = event.timeStamp;
  }

  // pointerup and pointercancel
  protected onDragEnd(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) {
      return;
    }
    this.drag = null;
    if (!drag.active) {
      return;
    }
    this.dragEndedAt = performance.now();
    const dialog = this.dialog().nativeElement;
    dialog.classList.remove('is-dragging');
    const dy = event.clientY - drag.startY;
    const velocity = event.timeStamp - drag.lastTime < FLING_MAX_AGE_MS ? drag.velocity : 0;
    if (
      event.type === 'pointerup' &&
      (dy > drag.height * DISMISS_RATIO || velocity > FLING_SPEED)
    ) {
      // --drag-y stays: the closing animation starts from the dragged position
      this.close();
    } else {
      dialog.style.setProperty('--drag-y', '0px');
    }
  }
}
