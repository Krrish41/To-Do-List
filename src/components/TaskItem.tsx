import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Reorder, useDragControls, useReducedMotion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { Check, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { CRUMPLE_MS } from '../heap/PaperHeap';
import { isOverdue } from '../store/tasks';
import type { Task } from '../store/tasks';
import { formatDay } from '../store/words';

/** How a strip goes away when it is no longer in the list. */
export type Leaving = { how: 'crumple'; width: number; height: number } | { how: 'slide' } | { how: 'at once' };

interface TaskItemProps {
  task: Task;
  today: string;
  onToggle: (strip: DOMRect) => void;
  onDelete: () => void;
  onEdit: (title: string) => void;
  onShift: (step: -1 | 1) => void;
}

// Here the text has the place of the button: a tap on it edits the task. The same width as in the styles.
const NARROW = '(max-width: 480px)';

const CORNERS = 16;

// The outline of the strip and of the ball it becomes, with the same number of corners
function getOutlines(width: number, height: number): [string, string] {
  const write = (points: number[][]) => `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`;
  const half = CORNERS / 2;
  const strip = Array.from({ length: CORNERS }, (_, i) =>
    i < half ? [(i / (half - 1)) * width, 0] : [(1 - (i - half) / (half - 1)) * width, height],
  );
  const ball = strip.map((_, i) => {
    const angle = Math.PI + ((i + 0.5) / CORNERS) * Math.PI * 2;
    const radius = (height / 2) * (i % 2 ? 0.95 : 0.78);
    return [height / 2 + Math.cos(angle) * radius, height / 2 + Math.sin(angle) * radius];
  });
  return [write(strip), write(ball)];
}

const VARIANTS: Variants = {
  new: { opacity: 0, y: -24, rotate: -1.5 },
  here: { opacity: 1, y: 0, rotate: 0, transition: { duration: 0.25 } },
  gone: (leaving: Leaving) => {
    if (leaving.how === 'crumple') {
      return {
        clipPath: getOutlines(leaving.width, leaving.height),
        transition: { duration: CRUMPLE_MS / 1000, ease: [0.5, 0, 0.9, 0.6] },
      };
    }
    if (leaving.how === 'slide') return { opacity: 0, x: 60, transition: { duration: 0.18 } };
    return { opacity: 0, transition: { duration: 0 } };
  },
};

const CALM_VARIANTS: Variants = { new: {}, here: {}, gone: { opacity: 0, transition: { duration: 0 } } };

function TaskItem({ task, today, onToggle, onDelete, onEdit, onShift }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const cancelled = useRef(false);
  const dragControls = useDragControls();
  const isCalm = useReducedMotion();
  const isLate = isOverdue(task, today);

  const shiftWithArrowKeys = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    onShift(event.key === 'ArrowUp' ? -1 : 1);
  };

  const kind = task.completed ? ' strip--finished' : task.priority === 'high' ? ' strip--yellow' : '';

  return (
    <Reorder.Item
      value={task.id}
      dragListener={false}
      dragControls={dragControls}
      variants={isCalm ? CALM_VARIANTS : VARIANTS}
      initial="new"
      animate="here"
      exit="gone"
      whileDrag={{ scale: 1.02, rotate: -0.6 }}
      className={`strip${kind}`}
    >
      <button
        type="button"
        className="checkbox"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={task.title}
        onClick={(event) => {
          const strip = event.currentTarget.closest('li');
          if (strip) onToggle(strip.getBoundingClientRect());
        }}
      >
        <span>
          <Check size={18} strokeWidth={3.5} />
        </span>
      </button>

      {isEditing ? (
        <input
          autoFocus
          className="edit-field"
          defaultValue={task.title}
          aria-label="Task"
          onFocus={(event) => event.target.select()}
          onKeyDown={(event) => {
            if (event.key === 'Escape') cancelled.current = true;
            if (event.key === 'Escape' || event.key === 'Enter') event.currentTarget.blur();
          }}
          onBlur={(event) => {
            if (!cancelled.current) onEdit(event.target.value);
            cancelled.current = false;
            setIsEditing(false);
          }}
        />
      ) : (
        <div
          className="strip-text"
          onDoubleClick={() => setIsEditing(true)}
          onClick={() => matchMedia(NARROW).matches && setIsEditing(true)}
        >
          <span className="task-title">{task.title}</span>
          {(task.priority === 'high' || task.dueDate) && (
            <span className="strip-notes">
              {task.priority === 'high' && <span className="badge">High priority</span>}
              {task.dueDate && (
                <span className={isLate ? 'badge badge--overdue' : 'badge'}>
                  {isLate ? 'Overdue, ' : 'Due '}
                  {formatDay(task.dueDate, today)}
                </span>
              )}
            </span>
          )}
        </div>
      )}

      {!isEditing && (
        <button
          type="button"
          className="small-button edit-button"
          onClick={() => setIsEditing(true)}
          aria-label={`Edit ${task.title}`}
          title="Edit"
        >
          <Pencil size={18} />
        </button>
      )}
      <button
        type="button"
        className="small-button"
        onClick={onDelete}
        aria-label={`Delete ${task.title}`}
        title="Delete"
      >
        <Trash2 size={18} />
      </button>
      <button
        type="button"
        className="small-button drag-handle"
        onPointerDown={(event) => dragControls.start(event)}
        onKeyDown={shiftWithArrowKeys}
        aria-label={`Move ${task.title}, use the arrow keys up and down`}
        title="Drag, or use the arrow keys up and down"
      >
        <GripVertical size={20} />
      </button>
    </Reorder.Item>
  );
}

export default TaskItem;
