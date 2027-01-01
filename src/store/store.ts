import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getFirstTasks, reorderTasks } from './tasks';
import type { Filter, NewTask, Task } from './tasks';

interface TodoStore {
  tasks: Task[];
  filter: Filter;
  addTask: (task: NewTask) => void;
  editTask: (id: string, title: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  reorder: (ids: string[]) => void;
  setFilter: (filter: Filter) => void;
  clearCompleted: () => void;
}

export const useTodoStore = create<TodoStore>()(
  persist(
    (set) => ({
      tasks: getFirstTasks(new Date()),
      filter: 'active',

      addTask: ({ title, highPriority, dueDate }) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        const task: Task = {
          id: crypto.randomUUID(),
          title: trimmed,
          completed: false,
          priority: highPriority ? 'high' : 'medium',
          dueDate: dueDate || undefined,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ tasks: [...state.tasks, task] }));
      },

      editTask: (id, title) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, title: trimmed } : t)),
        }));
      },

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
        })),

      deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

      reorder: (ids) => set((state) => ({ tasks: reorderTasks(state.tasks, ids) })),

      setFilter: (filter) => set({ filter }),

      clearCompleted: () => set((state) => ({ tasks: state.tasks.filter((t) => !t.completed) })),
    }),
    { name: 'todo-list-storage' }
  )
);