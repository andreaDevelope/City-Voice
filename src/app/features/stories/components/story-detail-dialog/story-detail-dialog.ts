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

  // Esc fires cancel before close: stop the instant close, run the animated one
  protected onCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  // Esc and close() both end here: the parent removes the dialog
  protected onClose(): void {
    this.closed.emit();
  }
}
