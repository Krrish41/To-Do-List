import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, MotionConfig, Reorder } from 'framer-motion';
import { CheckCircle, Plus, Search, Trash2 } from 'lucide-react';
import { useTodoStore } from './store/store';
import { FILTERS, filterTasks, shiftId, toDay } from './store/tasks';
import type { Filter } from './store/tasks';
import TaskItem from './components/TaskItem';
import ThemeToggle from './components/ui/ThemeToggle';
import CommandPalette from './components/ui/CommandPalette';

const FILTER_LABELS: Record<Filter, string> = {
  all: 'All',
  active: 'Active',
  completed: 'Completed',
  'high-priority': 'High priority',
  overdue: 'Overdue',
};

const EMPTY_TEXT: Record<Filter, string> = {
  all: 'Your list is empty. Add a task above.',
  active: 'No active tasks.',
  completed: 'No completed tasks yet.',
  'high-priority': 'No open task has a high priority.',
  overdue: 'Nothing is overdue.',
};

const COMMAND_KEY = navigator.userAgent.includes('Mac') ? '⌘' : 'Ctrl';

function App() {
  const { tasks, filter, addTask, editTask, toggleTask, deleteTask, reorder, setFilter, clearCompleted } =
    useTodoStore();
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [highPriority, setHighPriority] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const openPalette = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', openPalette);
    return () => window.removeEventListener('keydown', openPalette);
  }, []);

  const submitTask = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      titleInput.current?.focus();
      return;
    }
    addTask({ title, dueDate, highPriority });
    setTitle('');
    setDueDate('');
    setHighPriority(false);
    titleInput.current?.focus();
  };

  const today = toDay(new Date());
  const visibleTasks = filterTasks(tasks, filter, today);
  const visibleIds = visibleTasks.map((task) => task.id);
  const openCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.length - openCount;

  return (
    <MotionConfig reducedMotion="user">
      {paletteOpen && (
        <CommandPalette onClose={() => setPaletteOpen(false)} onNewTask={() => titleInput.current?.focus()} />
      )}

      <div className="corner-buttons">
        <button
          type="button"
          className="icon-button panel"
          onClick={() => setPaletteOpen(true)}
          aria-label="Open command palette"
          title={`Command palette (${COMMAND_KEY} K)`}
        >
          <Search size={20} />
        </button>
        <ThemeToggle />
      </div>

      <main>
        <header>
          <div className="logo panel">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="32" height="32" />
            <h1>To-Do List</h1>
          </div>
          <p>Your tasks stay in this browser, also after you close it.</p>
        </header>

        <form className="add-form" onSubmit={submitTask}>
          <div className="add-row">
            <input
              ref={titleInput}
              className="field"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Add a new task..."
              aria-label="New task"
            />
            <button type="submit" className="add-button">
              <Plus size={16} />
              Add
            </button>
          </div>
          <div className="add-options">
            <label>
              Due
              <input
                type="date"
                className="field field--small"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={highPriority}
                onChange={(event) => setHighPriority(event.target.checked)}
              />
              High priority
            </label>
          </div>
        </form>

        <div className="filters panel" role="group" aria-label="Show">
          {FILTERS.map((name) => (
            <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>
              {FILTER_LABELS[name]}
            </button>
          ))}
        </div>

        {visibleTasks.length === 0 ? (
          <div className="empty panel">
            <CheckCircle size={40} />
            <p>{EMPTY_TEXT[filter]}</p>
          </div>
        ) : (
          <Reorder.Group axis="y" values={visibleIds} onReorder={reorder} className="task-list">
            <AnimatePresence initial={false}>
              {visibleTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  today={today}
                  onToggle={() => toggleTask(task.id)}
                  onDelete={() => deleteTask(task.id)}
                  onEdit={(newTitle) => editTask(task.id, newTitle)}
                  onShift={(step) => reorder(shiftId(visibleIds, task.id, step))}
                />
              ))}
            </AnimatePresence>
          </Reorder.Group>
        )}

        {tasks.length > 0 && (
          <div className="summary panel">
            <strong>{openCount} open</strong>
            <span>{completedCount} completed</span>
            {completedCount > 0 && (
              <button type="button" className="danger-button" onClick={clearCompleted}>
                <Trash2 size={14} />
                Clear completed
              </button>
            )}
          </div>
        )}

        <p className="shortcut-hint">
          <kbd>{COMMAND_KEY} K</kbd> opens the command palette
        </p>
      </main>
      <footer>
        To-Do List, <a href="https://github.com/Krrish41/To-Do-List">code on GitHub</a>
      </footer>
    </MotionConfig>
  );
}

export default App;