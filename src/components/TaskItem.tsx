import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Reorder, useDragControls } from 'framer-motion';
import { Check, Edit2, GripVertical, Trash2 } from 'lucide-react';
import { isOverdue } from '../store/tasks';
import type { Task } from '../store/tasks';

interface TaskItemProps {
  task: Task;
  today: string;
  onToggle: () => void;
  onDelete: () => void;
  onEdit: (title: string) => void;
  onShift: (step: -1 | 1) => void;
}

function formatDay(day: string, today: string): string {
  return new Date(`${day.slice(0, 10)}T00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
  });
}

function TaskItem({ task, today, onToggle, onDelete, onEdit, onShift }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const cancelled = useRef(false);
  const dragControls = useDragControls();

  const shiftWithArrowKeys = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    onShift(event.key === 'ArrowUp' ? -1 : 1);
  };

  return (
    <Reorder.Item
      value={task.id}
      dragListener={false}
      dragControls={dragControls}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={`task panel${task.completed ? ' task--completed' : ''}`}
    >
      <button
        type="button"
        className="small-button drag-handle"
        onPointerDown={(event) => dragControls.start(event)}
        onKeyDown={shiftWithArrowKeys}
        aria-label={`Move ${task.title}, use the arrow keys up and down`}
        title="Drag, or use the arrow keys up and down"
      >
        <GripVertical size={16} />
      </button>

      <button
        type="button"
        className="checkbox"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={task.title}
        onClick={onToggle}
      >
        <Check size={15} strokeWidth={3} />
      </button>

      {isEditing ? (
        <input
          autoFocus
          className="field field--edit"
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
        <div className="task-text" onDoubleClick={() => setIsEditing(true)}>
          <span className="task-title">{task.title}</span>
          {task.priority === 'high' && <span className="badge badge--high">High priority</span>}
          {task.dueDate && (
            <span className={isOverdue(task, today) ? 'badge badge--overdue' : 'due-date'}>
              {isOverdue(task, today) ? 'Overdue, ' : 'Due '}
              {formatDay(task.dueDate, today)}
            </span>
          )}
        </div>
      )}

      {!isEditing && (
        <button
          type="button"
          className="small-button"
          onClick={() => setIsEditing(true)}
          aria-label={`Edit ${task.title}`}
          title="Edit"
        >
          <Edit2 size={15} />
        </button>
      )}
      <button
        type="button"
        className="small-button danger-button"
        onClick={onDelete}
        aria-label={`Delete ${task.title}`}
        title="Delete"
      >
        <Trash2 size={15} />
      </button>
    </Reorder.Item>
  );
}

export default TaskItem;