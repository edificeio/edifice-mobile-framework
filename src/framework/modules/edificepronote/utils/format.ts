import moment from 'moment';

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const MINUTES_PER_HOUR = 60;
const HALF_DAY_HOURS = 12;
const FRIDAY_OFFSET = 4;
const POINTS_DECIMALS = 2;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const startOfDay = (value: Date | string) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

// 24-hour times in every language, as on school timetables.
export const formatTime = (iso: string) => moment(iso).format('HH:mm');

export const formatLongDay = (iso: string) => moment(iso).format('dddd D MMMM');

export const formatDay = (iso: string) => capitalize(formatLongDay(iso));

export const formatShortDate = (iso: string) => moment(iso).format('D MMM');

export const formatShortWeekday = (iso: string) => moment(iso).format('ddd');

export const formatStripDay = (iso: string) => moment(iso).format('ddd D MMMM');

export const formatDayNumber = (iso: string) => moment(iso).format('D');

// The server's Monday midnight may land on Sunday evening or Monday morning in the device's time zone.
export const weekStartDay = (weekStart: string) => {
  const day = new Date(weekStart);
  day.setHours(day.getHours() + HALF_DAY_HOURS);
  return startOfDay(day);
};

export const formatWeekRange = (weekStart: string) => {
  const monday = moment(weekStartDay(weekStart));
  const friday = monday.clone().add(FRIDAY_OFFSET, 'days');
  const end = friday.format('D MMM');
  return monday.month() === friday.month() ? `${monday.format('D')}–${end}` : `${monday.format('D MMM')} – ${end}`;
};

// English is the only supported language that writes decimals with a dot.
export const formatPoints = (value: number) => {
  const text = String(Number(value.toFixed(POINTS_DECIMALS)));
  return moment.locale() === 'en' ? text : text.replace('.', ',');
};

export const minutesBetween = (start: string, end: string) =>
  Math.round((new Date(end).getTime() - new Date(start).getTime()) / MINUTE_MS);

export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  if (hours === 0) return `${rest} min`;
  if (rest === 0) return `${hours} h`;
  return `${hours} h ${String(rest).padStart(2, '0')}`;
};

export const daysFromToday = (iso: string, now = new Date()) =>
  Math.round((startOfDay(iso).getTime() - startOfDay(now).getTime()) / DAY_MS);

export const localDayKey = (value: Date | string) => {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

export type DayGroup<T> = { key: string; date: string; items: T[] };

// Items must already be sorted by date: groups keep their first-seen order.
export const groupByDay = <T>(items: T[], dateOf: (item: T) => string): DayGroup<T>[] => {
  const groups = new Map<string, DayGroup<T>>();
  for (const item of items) {
    const key = localDayKey(dateOf(item));
    const group = groups.get(key) ?? { date: dateOf(item), items: [], key };
    group.items.push(item);
    groups.set(key, group);
  }
  return [...groups.values()];
};
