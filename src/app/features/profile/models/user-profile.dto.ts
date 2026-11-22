import { ProfileSymbol } from '../enums/profile-symbol';
import { ProfileColor } from '../enums/profile-color';
import { NeighborhoodDto } from './neighborhood.dto';

export interface UserProfileDto {
  username: string;
  symbol: ProfileSymbol;
  color: ProfileColor;
  neighborhood: NeighborhoodDto | null;
  memberSince: string;
}
