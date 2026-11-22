import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Story } from '../../models/story';
import { SettingStoryCard } from '../../components/setting-story-card/setting-story-card';
import { StoryStatus } from '../../enums/story-status';
import { DesktopButtonFancy } from '../../../../shared/ui/desktop-buttons/desktop-button-fancy';
import { Avatar } from '../../../../shared/ui/avatar/avatar';
import { ProfileService } from '../../../profile/services/profile.service';
import { UserProfileDto } from '../../../profile/models/user-profile.dto';
import { StoryService } from '../../services/story.service';
import { MyStoriesSummary } from '../../models/my-stories-summary';

@Component({
  standalone: true,
  selector: 'app-setting',
  imports: [SettingStoryCard, DesktopButtonFancy, Avatar, DatePipe],
  templateUrl: './setting-page.html',
  styleUrl: './setting-page.scss',
})
export class Setting implements OnInit {
  private profileService = inject(ProfileService);
  private storyService = inject(StoryService);

  profile = signal<UserProfileDto | null>(null);
  summary = signal<MyStoriesSummary | null>(null);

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
  stories: Story[] = [
    {
      state: StoryStatus.PUBLISHED,
      category: 'categoria1',
      district: 'indirizzo1',
      date: '25-02-2026',
      title: 'TITOLO1',
      description:
        'Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenet  Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo,',
      storyContent:
        'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenetur commodi a iusto impedit maiores. Lorem ipsum dolor sit amet consectetur, adipisicing elit. Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenetur commodi a iusto impedit maiores.',
      username: 'user1',
    },
    {
      state: StoryStatus.PUBLISHED,
      category: 'categoria2',
      district: 'indirizzo2',
      date: '25-02-2026',
      title: 'TITOLO2ghjeytvbj6u7jvb6rukjb6utvbuunvbrtynh6rtynr5ny',
      description:
        'Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenet  Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo,',
      storyContent:
        'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenetur commodi a iusto impedit maiores. Lorem ipsum dolor sit amet consectetur, adipisicing elit. Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenetur commodi a iusto impedit maiores.',
      username: 'user2',
    },
    {
      state: StoryStatus.PUBLISHED,
      category: 'categoria3',
      district: 'indirizzo3',
      date: '25-02-2026',
      title: 'TITOLO3',
      description:
        'Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenet  Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo,',
      storyContent:
        'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenetur commodi a iusto impedit maiores. Lorem ipsum dolor sit amet consectetur, adipisicing elit. Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenetur commodi a iusto impedit maiores.',
      username: 'user3',
    },
    {
      state: StoryStatus.PUBLISHED,
      category: 'categoria4',
      district: 'indirizzo',
      date: '25-02-2026',
      title: 'TITOLO4',
      description:
        'Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenet  Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo,',
      storyContent:
        'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenetur commodi a iusto impedit maiores. Lorem ipsum dolor sit amet consectetur, adipisicing elit. Repudiandae cumque veritatis cupiditate eligendi explicabo sed ad natus nemo, deleniti quia, exercitationem sint nobis nisi tenetur commodi a iusto impedit maiores.',
      username: 'user4',
    },
  ];

  ngOnInit(): void {
    this.profileService.getMyProfile().subscribe({
      next: (data) => this.profile.set(data),
      error: () => this.profile.set(null),
    });
    this.storyService.getMySummary().subscribe({
      next: (data) => this.summary.set(data),
      error: () => this.summary.set(null),
    });
  }
}
