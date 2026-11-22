import { StoryType } from './story-type';
import { ReportCategory } from '../enums/report-category';
import { StoryStatus } from '../enums/story-status';

export interface MyStoryItem {
  id: string;
  type: StoryType;
  title: string;
  category: ReportCategory | null;
  district: string | null;
  municipio: string | null;
  municipioLabel: string | null;
  status: StoryStatus;
  createdAt: string;
  likes: number;
  dislikes: number;
  comments: number;
}
