import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// --- Types ---
export type Task = {
  id: string;
  title: string;
  completed: boolean;
  category: string;
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
};

export type Filter = 'all' | 'active' | 'completed' | 'archived' | 'high-priority' | 'overdue';

export interface TodoStore {
  tasks: Task[];
  filter: Filter;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: { title: string; category?: string; priority?: 'low' | 'medium' | 'high'; dueDate?: string }) => void;
  editTask: (id: string, title: string) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  reorderTasks: (startIndex: number, endIndex: number) => void;
  setFilter: (filter: Filter) => void;
  clearCompleted: () => void;
}

export const useTodoStore = create<TodoStore>()(
  persist(
    (set) => ({
      tasks: [],
      filter: 'all',

      setTasks: (tasks) => set({ tasks }),

      addTask: (task) => {
        const newTask: Task = {
          id: Date.now().toString(),
          title: task.title.trim(),
          completed: false,
          category: task.category || 'general',
          priority: task.priority || 'medium',
          dueDate: task.dueDate,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({ tasks: [...state.tasks, newTask] }));
      },

      editTask: (id, title) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, title: trimmed } : t
          ),
        }));
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        }));
      },

      toggleTask: (id) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        }));
      },

      deleteTask: (id) => {
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }));
      },

      reorderTasks: (startIndex, endIndex) => {
        set((state) => {
          const result = Array.from(state.tasks);
          const [removed] = result.splice(startIndex, 1);
          result.splice(endIndex, 0, removed);
          return { tasks: result };
        });
      },

      setFilter: (filter) => set({ filter }),

      clearCompleted: () => {
        set((state) => ({
          tasks: state.tasks.filter((t) => !t.completed),
        }));
      },
    }),
    {
      name: 'todo-list-storage',
    }
  )
);

// Export types for convenience
export type { Task, Filter };