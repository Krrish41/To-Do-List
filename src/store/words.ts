const NUMBERS = ['Nothing', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

/** The large sentence of the page: "Three left." */
export const sayOpen = (count: number) => `${NUMBERS[count] ?? count} left.`;

/** "13 Jan", with the year only if it is another one. */
export function formatDay(day: string, today: string): string {
  return new Date(`${day.slice(0, 10)}T12:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
  });
}
