// Days as text, YYYY-MM-DD. Noon keeps them on the same day when the clocks change.

import { toDay } from './tasks.ts';

const toDate = (day: string) => new Date(`${day}T12:00`);

export function addDays(day: string, count: number): string {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
}

/** The same day of another month, or its last day if the month is shorter. */
export function addMonths(day: string, count: number): string {
  const date = toDate(day);
  const wanted = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + count);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(wanted, last));
  return toDay(date);
}

/** 0 is Sunday. */
export const weekdayOf = (day: string) => toDate(day).getDay();

/** The next Monday after a day, never the day itself. */
export const nextMonday = (day: string) => addDays(day, ((8 - weekdayOf(day)) % 7) || 7);

/** The weeks of a month. Places before the first and after the last day are empty. */
export function weeksOf(day: string, firstWeekday: number): (string | null)[][] {
  const first = `${day.slice(0, 8)}01`;
  const before = (weekdayOf(first) - firstWeekday + 7) % 7;
  const places: (string | null)[] = Array.from({ length: before }, () => null);
  for (let next = first; next.slice(0, 7) === first.slice(0, 7); next = addDays(next, 1)) places.push(next);
  while (places.length % 7) places.push(null);
  return Array.from({ length: places.length / 7 }, (_, week) => places.slice(week * 7, week * 7 + 7));
}
