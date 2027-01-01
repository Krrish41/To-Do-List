import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, MotionConfig, Reorder } from 'framer-motion';
import { Plus, Search } from 'lucide-react';
import { useTodoStore } from './store/store';
import { FILTERS, filterTasks, shiftId, toDay } from './store/tasks';
import type { Filter, Task } from './store/tasks';
import { sayOpen } from './store/words';
import Mat from './components/Mat';
import DueDate from './components/DueDate';
import Priority from './components/Priority';
import TaskItem from './components/TaskItem';
import type { Leaving } from './components/TaskItem';
import ThemeToggle from './components/ui/ThemeToggle';
import CommandPalette from './components/ui/CommandPalette';
import type { PaletteHandle } from './components/ui/CommandPalette';
import PaperHeap from './heap/PaperHeap';
import type { HeapHandle } from './heap/PaperHeap';

const FILTER_LABELS: Record<Filter, string> = {
  active: 'Open',
  completed: 'Finished',
  all: 'All',
  'high-priority': 'High priority',
  overdue: 'Overdue',
};

const EMPTY_TEXT: Record<Filter, string> = {
  active: 'Nothing to do. Write the next task above.',
  completed: 'Nothing is finished yet.',
  all: 'Your list is empty. Write a task above.',
  'high-priority': 'No open task has a high priority.',
  overdue: 'Nothing is overdue.',
};

function App() {
  const { tasks, filter, addTask, editTask, toggleTask, deleteTask, reorder, setFilter, clearCompleted } =
    useTodoStore();
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [highPriority, setHighPriority] = useState(false);
  const [leaving, setLeaving] = useState<Leaving>({ how: 'at once' });
  const titleInput = useRef<HTMLInputElement>(null);
  const heap = useRef<HeapHandle>(null);
  const palette = useRef<PaletteHandle>(null);

  useEffect(() => {
    const openPalette = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        palette.current?.open();
      }
    };
    window.addEventListener('keydown', openPalette);
    return () => window.removeEventListener('keydown', openPalette);
  }, []);

  const submitTask = (event: FormEvent) => {
    event.preventDefault();
    titleInput.current?.focus();
    if (!title.trim()) return;
    addTask({ title, dueDate, highPriority });
    if (filter === 'completed') showOnly('active');
    setTitle('');
    setDueDate('');
    setHighPriority(false);
  };

  const showOnly = (name: Filter) => {
    setLeaving({ how: 'at once' });
    setFilter(name);
  };

  const toggle = (task: Task, strip: DOMRect) => {
    if (task.completed) {
      setLeaving({ how: 'at once' });
      heap.current?.takeBack();
    } else {
      setLeaving({ how: 'crumple', width: strip.width, height: strip.height });
      heap.current?.drop({
        x: strip.left + strip.height / 2,
        y: strip.top + strip.height / 2,
        isYellow: task.priority === 'high',
      });
    }
    toggleTask(task.id);
  };

  const remove = (task: Task) => {
    setLeaving({ how: 'slide' });
    if (task.completed) heap.current?.takeBack();
    deleteTask(task.id);
  };

  const clear = () => {
    setLeaving({ how: 'slide' });
    heap.current?.sweep();
    clearCompleted();
  };

  const today = toDay(new Date());
  const visibleTasks = filterTasks(tasks, filter, today);
  const visibleIds = visibleTasks.map((task) => task.id);
  const openCount = tasks.filter((task) => !task.completed).length;
  const finishedCount = tasks.length - openCount;

  return (
    <MotionConfig reducedMotion="user">
      <Mat />
      <PaperHeap ref={heap} finished={tasks.filter((task) => task.completed).map((task) => task.priority === 'high')} />

      <CommandPalette
        ref={palette}
        onNewTask={() => titleInput.current?.focus()}
        onShow={showOnly}
        onClear={clear}
      />

      <header>
        <h1>To-Do List</h1>
        <button type="button" className="round-button" onClick={() => palette.current?.open()} aria-label="Commands">
          <Search size={20} />
        </button>
        <ThemeToggle />
      </header>

      <main>
        <section className="count">
          <p className="count-open" role="status">
            {sayOpen(openCount)}
          </p>
          <div className="count-finished">
            {finishedCount > 0 ? (
              <>
                <span>{finishedCount} on the heap</span>
                <button type="button" className="sweep-button" onClick={clear}>
                  Clear finished
                </button>
              </>
            ) : (
              <span>Tick one off and it goes on the heap.</span>
            )}
          </div>
        </section>

        <section className="desk">
          <form className="sheet" onSubmit={submitTask}>
            <div className="sheet-row">
              <input
                ref={titleInput}
                className="new-task"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="What needs doing?"
                aria-label="New task"
                autoComplete="off"
                enterKeyHint="done"
              />
              <button type="submit" className="add-button">
                <Plus size={20} />
                Add
              </button>
            </div>
            <div className="sheet-options">
              <DueDate value={dueDate} today={today} onChange={setDueDate} />
              <Priority isHigh={highPriority} onChange={setHighPriority} />
            </div>
          </form>

          <div className="filters" role="group" aria-label="Show">
            {FILTERS.map((name) => (
              <button key={name} type="button" aria-pressed={filter === name} onClick={() => showOnly(name)}>
                {FILTER_LABELS[name]}
              </button>
            ))}
          </div>

          <Reorder.Group axis="y" values={visibleIds} onReorder={reorder} className="task-list">
            <AnimatePresence initial={false} custom={leaving}>
              {visibleTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  today={today}
                  onToggle={(strip) => toggle(task, strip)}
                  onDelete={() => remove(task)}
                  onEdit={(newTitle) => editTask(task.id, newTitle)}
                  onShift={(step) => reorder(shiftId(visibleIds, task.id, step))}
                />
              ))}
            </AnimatePresence>
          </Reorder.Group>
          {visibleTasks.length === 0 && <p className="empty">{EMPTY_TEXT[filter]}</p>}

          <footer>
            <span>Your tasks stay in this browser.</span>
            <a href="https://github.com/Krrish41/To-Do-List">Code on GitHub</a>
          </footer>
        </section>
      </main>
    </MotionConfig>
  );
}

export default App;
