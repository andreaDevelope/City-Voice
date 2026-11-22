import { Component, computed, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MyStoryItem } from '../../models/my-story';
import { STORY_STATUS_LABELS } from '../../enums/story-status-labels';
import { REPORT_CATEGORY_META } from '../../constants/report-category-meta';

@Component({
  standalone: true,
  selector: 'app-setting-story-card',
  imports: [DatePipe],
  templateUrl: './setting-story-card.html',
  styleUrl: './setting-story-card.scss',
})
export class SettingStoryCard {
  readonly story = input.required<MyStoryItem>();
  protected readonly statusLabels = STORY_STATUS_LABELS;

  protected readonly categoryLabel = computed(() => {
    const story = this.story();
    return story.type === 'REPORT' && story.category
      ? REPORT_CATEGORY_META[story.category].label
      : 'Storia';
  });
}
