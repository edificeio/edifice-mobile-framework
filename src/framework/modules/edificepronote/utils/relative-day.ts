import moment from 'moment';

import { I18n } from '~/app/i18n';

import { daysFromToday } from './format';

const NEAR_DAY_KEYS: Partial<Record<number, string>> = {
  [-1]: 'date-yesterday',
  0: 'date-today',
  1: 'date-tomorrow',
};

export const formatRelativeDay = (iso: string, now = new Date()) => {
  const days = daysFromToday(iso, now);
  const nearDayKey = NEAR_DAY_KEYS[days];
  const text = nearDayKey ? I18n.get(nearDayKey) : moment.duration(days, 'days').humanize(true);
  return text.charAt(0).toUpperCase() + text.slice(1);
};
