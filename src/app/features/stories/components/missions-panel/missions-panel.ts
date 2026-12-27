import { Component, computed, input } from '@angular/core';
import { BadgeMedallion } from '../../../../shared/ui/badge-medallion/badge-medallion';
import { ProgressDots } from '../../../../shared/ui/progress-dots/progress-dots';
import { CategoryProgress } from '../../../profile/models/category-progress.model';
import { MissionCategory } from '../../../profile/enums/mission-category';
import { MISSION_CATEGORY_META } from '../../../profile/constants/mission-category-meta';

@Component({
  selector: 'app-missions-panel',
  imports: [BadgeMedallion, ProgressDots],
  templateUrl: './missions-panel.html',
  styleUrl: './missions-panel.scss',
})
export class MissionsPanel {
  // Null while loading, on error, or for anonymous users
  readonly progress = input<CategoryProgress[] | null>(null);
  readonly loggedIn = input(false);
  // Progress before the last submission, only right after it; null otherwise
  readonly previousProgress = input<CategoryProgress[] | null>(null);

  // One row per category in enum order, also when its progress is missing
  protected readonly rows = computed(() => {
    const progress = this.progress() ?? [];
    const previous = this.previousProgress() ?? [];
    return Object.values(MissionCategory).map((category) => {
      const current = progress.find((p) => p.category === category);
      const before = previous.find((p) => p.category === category);
      // Same badge only: a different one measures its dots against another threshold
      const sameBadge = !!current && !!before && before.currentBadge.id === current.currentBadge.id;
      return {
        category,
        meta: MISSION_CATEGORY_META[category],
        progress: current,
        previousCounter: sameBadge ? before.counter : null,
      };
    });
  });

  protected readonly showProgress = computed(() => this.loggedIn() && this.progress() !== null);
}
