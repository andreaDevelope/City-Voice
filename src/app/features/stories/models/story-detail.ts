import { StoryType } from './story-type';
import { ReportCategory } from '../enums/report-category';
import { StoryAuthor } from './story-feed';

// Explicit interface, not Omit<StoryCardItem, 'preview'>: it mirrors the backend's own
// StoryDetailResponse and shows the whole JSON shape in one place.
export interface StoryDetail {
  id: string;
  type: StoryType;
  title: string;
  description: string | null;
  storyContent: string | null;
  category: ReportCategory | null;
  district: string | null;
  municipio: string | null;
  municipioLabel: string | null;
  createdAt: string;
  author: StoryAuthor;
  likes: number;
  dislikes: number;
  comments: number;
}
