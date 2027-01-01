// The rules of the list, without React and without storage.

export type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  /** A calendar day, YYYY-MM-DD. Lists saved before 2027 may hold a full timestamp. */
  dueDate?: string;
};

export type NewTask = { title: string; highPriority?: boolean; dueDate?: string };

export const FILTERS = ['active', 'completed', 'all', 'high-priority', 'overdue'] as const;
export type Filter = (typeof FILTERS)[number];

/** Three strips that show a new visitor what can be done with them. */
export function getFirstTasks(now: Date): Task[] {
  const make = (title: string, changes: Partial<Task> = {}): Task => ({
    id: crypto.randomUUID(),
    title,
    completed: false,
    priority: 'medium',
    createdAt: now.toISOString(),
    ...changes,
  });
  return [
    make('Tick this one off'),
    make('Drag this one to the top', { priority: 'high' }),
    make('Write one of your own', { dueDate: toDay(now) }),
  ];
}

/** The calendar day where the user is, not in UTC. */
export function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isOverdue(task: Task, today: string): boolean {
  return !task.completed && !!task.dueDate && task.dueDate.slice(0, 10) < today;
}

export function filterTasks(tasks: Task[], filter: Filter, today: string): Task[] {
  switch (filter) {
    case 'active':
      return tasks.filter((task) => !task.completed);
    case 'completed':
      return tasks.filter((task) => task.completed);
    case 'high-priority':
      return tasks.filter((task) => task.priority === 'high' && !task.completed);
    case 'overdue':
      return tasks.filter((task) => isOverdue(task, today));
    default:
      return tasks;
  }
}

/**
 * Puts the tasks named in `ids` into that order. All other tasks keep their
 * place, so sorting a filtered list doesn't move the hidden ones.
 */
export function reorderTasks(tasks: Task[], ids: string[]): Task[] {
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const moved = ids.flatMap((id) => byId.get(id) ?? []);
  const movedIds = new Set(moved.map((task) => task.id));
  let next = 0;
  return tasks.map((task) => (movedIds.has(task.id) ? moved[next++] : task));
}

/** The ids with one of them moved up (-1) or down (1). */
export function shiftId(ids: string[], id: string, step: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  const result = [...ids];
  [result[from], result[to]] = [result[to], result[from]];
  return result;
}
