import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { SettingStoryCard } from '../../components/setting-story-card/setting-story-card';
import { DesktopButtonFancy } from '../../../../shared/ui/desktop-buttons/desktop-button-fancy';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { ProfileService } from '../../../profile/services/profile.service';
import { UserProfileDto } from '../../../profile/models/user-profile.dto';
import { StoryService } from '../../services/story.service';
import { MyStoriesSummary } from '../../models/my-stories-summary';
import { MyStoryItem } from '../../models/my-story';
import { NeighborhoodDialog } from '../../components/neighborhood-dialog/neighborhood-dialog';

// Same page size as the public stories list
const MY_STORIES_PAGE_SIZE = 10;

@Component({
  standalone: true,
  selector: 'app-setting',
  imports: [SettingStoryCard, DesktopButtonFancy, Avatar, DatePipe, NeighborhoodDialog],
  templateUrl: './setting-page.html',
  styleUrl: './setting-page.scss',
})
export class Setting implements OnInit {
  private profileService = inject(ProfileService);
  private storyService = inject(StoryService);

  profile = signal<UserProfileDto | null>(null);
  summary = signal<MyStoriesSummary | null>(null);
  myStories = signal<MyStoryItem[] | null>(null);
  myStoriesError = signal(false);
  hasNext = signal(false);
  loadingMore = signal(false);
  neighborhoodDialogOpen = signal(false);
  private currentPage = 0;

  // "–" until the profile arrives, then the neighborhood or its absence
  neighborhoodLabel = computed(() => {
    const profile = this.profile();
    if (!profile) return '–';
    const neighborhood = profile.neighborhood;
    return neighborhood
      ? `${neighborhood.name} · ${neighborhood.municipioLabel}`
      : 'Nessun quartiere';
  });

  label = 'RACCONTA LA TUA STORIA';
  microBottom = 'NO INFO PERSONALI';
  microTop = 'ANONIMO GARANTITO';
  ngOnInit(): void {
    this.profileService.getMyProfile().subscribe({
      next: (data) => this.profile.set(data),
      error: () => this.profile.set(null),
    });
    this.storyService.getMySummary().subscribe({
      next: (data) => this.summary.set(data),
      error: () => this.summary.set(null),
    });
    this.storyService.getMyStories({ page: 0, size: MY_STORIES_PAGE_SIZE }).subscribe({
      next: (response) => {
        this.myStories.set(response.items);
        this.hasNext.set(response.hasNext);
        this.currentPage = response.page;
      },
      error: () => this.myStoriesError.set(true),
    });
  }

  loadMore(): void {
    if (this.loadingMore() || !this.hasNext()) {
      return;
    }
    this.loadingMore.set(true);
    this.storyService
      .getMyStories({ page: this.currentPage + 1, size: MY_STORIES_PAGE_SIZE })
      .subscribe({
        next: (response) => {
          this.myStories.update((current) => [...(current ?? []), ...response.items]);
          this.hasNext.set(response.hasNext);
          this.currentPage = response.page;
          this.loadingMore.set(false);
        },
        // Keeps the items loaded so far; the button stays available to retry
        error: () => this.loadingMore.set(false),
      });
  }

  openNeighborhoodDialog(): void {
    this.neighborhoodDialogOpen.set(true);
  }

  // The response is the whole profile: both location labels follow through neighborhoodLabel
  onNeighborhoodSaved(updated: UserProfileDto): void {
    this.profile.set(updated);
  }

  onNeighborhoodClosed(): void {
    this.neighborhoodDialogOpen.set(false);
  }
}
