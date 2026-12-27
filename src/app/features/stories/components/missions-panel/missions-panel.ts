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

  // One row per category in enum order, also when its progress is missing
  protected readonly rows = computed(() => {
    const progress = this.progress() ?? [];
    return Object.values(MissionCategory).map((category) => ({
      category,
      meta: MISSION_CATEGORY_META[category],
      progress: progress.find((p) => p.category === category),
    }));
  });

  protected readonly showProgress = computed(() => this.loggedIn() && this.progress() !== null);
}
