import { Component, computed, input } from '@angular/core';

const MAX_DOTS = 3;

@Component({
  selector: 'app-progress-dots',
  templateUrl: './progress-dots.html',
  styleUrl: './progress-dots.scss',
})
export class ProgressDots {
  readonly counter = input.required<number>();
  readonly threshold = input.required<number>();
  // Counter before the last action: dots lit since then get a one-time highlight
  readonly previousCounter = input<number | null>(null);

  protected readonly total = computed(() => Math.min(this.threshold(), MAX_DOTS));

  protected readonly lit = computed(() => this.litFor(this.counter()));

  // No previous counter: every lit dot counts as already lit, so none is new
  protected readonly litBefore = computed(() => {
    const previous = this.previousCounter();
    if (previous === null) {
      return this.lit();
    }
    return Math.max(0, Math.min(this.lit(), this.litFor(previous)));
  });

  protected readonly indexes = computed(() => Array.from({ length: this.total() }, (_, i) => i));

  private litFor(counter: number): number {
    const threshold = this.threshold();
    if (threshold <= 0) {
      return 0;
    }
    return Math.min(this.total(), Math.floor((counter * this.total()) / threshold));
  }
}
