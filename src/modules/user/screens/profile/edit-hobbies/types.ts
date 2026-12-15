import type { HobbieVisibility } from '~/modules/user/model';

export interface ObjectHobbies {
  [category: string]: {
    values: string;
    visibility: HobbieVisibility;
  };
}
