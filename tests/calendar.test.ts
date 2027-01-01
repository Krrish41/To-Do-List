import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, addMonths, nextMonday, weeksOf } from '../src/store/calendar.ts';

test('days go over the end of a month and a year, also in a leap year', () => {
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
  assert.equal(addDays('2028-01-01', -1), '2027-12-31');
});

test('a month later is the same day, or the last one of a shorter month', () => {
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2027-12-15', 1), '2028-01-15');
  assert.equal(addMonths('2028-03-31', -1), '2028-02-29');
});

test('next Monday is never today', () => {
  assert.equal(nextMonday('2027-01-01'), '2027-01-04'); // a Friday
  assert.equal(nextMonday('2027-01-03'), '2027-01-04'); // a Sunday
  assert.equal(nextMonday('2027-01-04'), '2027-01-11'); // a Monday
});

test('a month has every day once, in weeks of seven, from Monday or from Sunday', () => {
  for (const firstWeekday of [0, 1]) {
    const weeks = weeksOf('2028-02-17', firstWeekday);
    assert.ok(weeks.every((week) => week.length === 7));
    const days = weeks.flat().filter((day) => day !== null);
    assert.equal(days.length, 29);
    assert.equal(new Set(days).size, 29);
  }
  // 1 February 2028 is a Tuesday.
  assert.equal(weeksOf('2028-02-17', 1)[0].indexOf('2028-02-01'), 1);
  assert.equal(weeksOf('2028-02-17', 0)[0].indexOf('2028-02-01'), 2);
});
