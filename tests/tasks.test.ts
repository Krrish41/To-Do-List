import assert from 'node:assert/strict';
import test from 'node:test';
import { filterTasks, isOverdue, reorderTasks, shiftId, toDay } from '../src/store/tasks.ts';
import type { Task } from '../src/store/tasks.ts';

const TODAY = '2028-02-29';

function makeTask(id: string, changes: Partial<Task> = {}): Task {
  return { id, title: id, completed: false, priority: 'medium', createdAt: '2028-02-01T08:00:00.000Z', ...changes };
}

const idsOf = (tasks: Task[]) => tasks.map((task) => task.id);

test('a task is overdue from the day after its due date', () => {
  assert.equal(isOverdue(makeTask('a', { dueDate: '2028-02-28' }), TODAY), true);
  assert.equal(isOverdue(makeTask('a', { dueDate: '2028-02-29' }), TODAY), false);
  assert.equal(isOverdue(makeTask('a'), TODAY), false);
});

test('a completed task is never overdue', () => {
  assert.equal(isOverdue(makeTask('a', { dueDate: '2028-01-01', completed: true }), TODAY), false);
});

test('a due date saved as a timestamp by an older version still counts', () => {
  assert.equal(isOverdue(makeTask('a', { dueDate: '2028-02-28T18:30:00.000Z' }), TODAY), true);
  assert.equal(isOverdue(makeTask('a', { dueDate: '2028-02-29T18:30:00.000Z' }), TODAY), false);
});

test('the day is taken from the local clock', () => {
  assert.equal(toDay(new Date(2028, 0, 5, 0, 1)), '2028-01-05');
  assert.equal(toDay(new Date(2028, 11, 31, 23, 59)), '2028-12-31');
});

test('each filter shows only the tasks it names', () => {
  const tasks = [
    makeTask('plain'),
    makeTask('done', { completed: true, priority: 'high' }),
    makeTask('urgent', { priority: 'high' }),
    makeTask('late', { dueDate: '2028-02-01' }),
  ];

  assert.deepEqual(idsOf(filterTasks(tasks, 'all', TODAY)), ['plain', 'done', 'urgent', 'late']);
  assert.deepEqual(idsOf(filterTasks(tasks, 'active', TODAY)), ['plain', 'urgent', 'late']);
  assert.deepEqual(idsOf(filterTasks(tasks, 'completed', TODAY)), ['done']);
  assert.deepEqual(idsOf(filterTasks(tasks, 'high-priority', TODAY)), ['urgent']);
  assert.deepEqual(idsOf(filterTasks(tasks, 'overdue', TODAY)), ['late']);
});

test('sorting a filtered list leaves the hidden tasks where they are', () => {
  const tasks = [makeTask('a'), makeTask('hidden', { completed: true }), makeTask('b'), makeTask('c')];

  assert.deepEqual(idsOf(reorderTasks(tasks, ['c', 'a', 'b'])), ['c', 'hidden', 'a', 'b']);
});

test('sorting ignores a task that was deleted in the meantime', () => {
  assert.deepEqual(idsOf(reorderTasks([makeTask('a'), makeTask('b')], ['b', 'gone', 'a'])), ['b', 'a']);
});

test('the first task stays first when it is moved up, the last one last', () => {
  assert.deepEqual(shiftId(['a', 'b', 'c'], 'b', -1), ['b', 'a', 'c']);
  assert.deepEqual(shiftId(['a', 'b', 'c'], 'a', -1), ['a', 'b', 'c']);
  assert.deepEqual(shiftId(['a', 'b', 'c'], 'c', 1), ['a', 'b', 'c']);
});