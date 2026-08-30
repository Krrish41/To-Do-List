import React, { useState, useRef, useEffect } from 'react';
import { Check, Edit2, Trash2, GripVertical } from 'lucide-react';
import type { Task } from '../store/store';

interface TaskItemProps {
  task: Task;
  index?: number;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (id: string, newTitle: string) => void;
  onDragStart?: (e: React.DragEvent, index: number) => void;
  onDragOver?: (e: React.DragEvent, index: number) => void;
  onDrop?: (e: React.DragEvent, index: number) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  index = 0,
  onToggle,
  onDelete,
  onEdit,
  onDragStart,
  onDragOver,
  onDrop,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [isHovered, setIsHovered] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditTitle(task.title);
  }, [task.title]);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [isEditing]);

  const handleSaveEdit = () => {
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== task.title) {
      onEdit?.(task.id, trimmed);
    } else {
      setEditTitle(task.title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onDragOver={(e) => onDragOver?.(e, index)}
      onDrop={(e) => onDrop?.(e, index)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.625rem',
        padding: '0.875rem 1rem',
        background: 'var(--card-light)',
        backdropFilter: 'blur(12px)',
        border: '1px solid var(--glass-border)',
        borderRadius: '12px',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: isHovered ? '0 4px 20px rgba(0, 0, 0, 0.06)' : 'none',
      }}
    >
      {/* Drag Handle */}
      {onDragStart && (
        <div
          draggable
          onDragStart={(e) => onDragStart(e, index)}
          style={{
            cursor: 'grab',
            display: 'flex',
            alignItems: 'center',
            color: 'rgb(var(--color-text-muted))',
            opacity: isHovered ? 0.8 : 0.3,
            transition: 'opacity 0.2s ease',
          }}
          title="Drag to reorder"
        >
          <GripVertical size={16} />
        </div>
      )}

      {/* Checkbox */}
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        onMouseEnter={(e) => {
          if (!task.completed) {
            e.currentTarget.style.borderColor = 'rgb(var(--color-primary))';
            e.currentTarget.style.background = 'rgba(var(--color-primary), 0.1)';
          }
        }}
        onMouseLeave={(e) => {
          if (!task.completed) {
            e.currentTarget.style.borderColor = 'var(--glass-border)';
            e.currentTarget.style.background = 'transparent';
          }
        }}
        style={{
          width: '26px',
          height: '26px',
          borderRadius: '50%',
          border: task.completed ? '2px solid transparent' : '2px solid var(--glass-border)',
          background: task.completed ? 'rgb(var(--color-primary-dark))' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          flexShrink: 0,
        }}
        aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
      >
        <div
          style={{
            transform: task.completed ? 'scale(1)' : 'scale(0)',
            opacity: task.completed ? 1 : 0,
            transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
            display: 'flex',
          }}
        >
          <Check size={15} color="white" strokeWidth={3} />
        </div>
      </button>

      {/* Task Content / Edit Input */}
      {isEditing ? (
        <input
          ref={editInputRef}
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onBlur={handleSaveEdit}
          onKeyDown={handleKeyDown}
          style={{
            flex: 1,
            padding: '0.375rem 0.625rem',
            fontSize: '1rem',
            borderRadius: '8px',
            border: '2px solid rgb(var(--color-primary-dark))',
            background: 'var(--card-light)',
            color: 'rgb(var(--color-text-primary))',
            outline: 'none',
          }}
        />
      ) : (
        <span
          onDoubleClick={() => setIsEditing(true)}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            color: task.completed ? 'rgb(var(--color-text-muted))' : 'rgb(var(--color-text-primary))',
            fontWeight: task.completed ? 400 : 500,
            fontSize: '1rem',
            cursor: 'pointer',
            userSelect: 'none',
            transition: 'all 0.2s ease',
          }}
          title="Click to toggle, double-click to edit"
          onClick={() => onToggle(task.id)}
        >
          <span style={{ position: 'relative', display: 'inline-block' }}>
            {task.title}
            <span
              style={{
                position: 'absolute',
                left: 0,
                top: '50%',
                height: '2px',
                background: 'currentColor',
                width: task.completed ? '100%' : '0%',
                transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                opacity: task.completed ? 0.6 : 0,
              }}
            />
          </span>

          {task.priority === 'high' && (
            <span
              style={{
                fontSize: '0.65rem',
                padding: '2px 6px',
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#ef4444',
                borderRadius: '6px',
                fontWeight: 600,
              }}
            >
              High Priority
            </span>
          )}

          {task.dueDate && new Date(task.dueDate) < new Date() && (
            <span
              style={{
                fontSize: '0.65rem',
                padding: '2px 6px',
                background: 'rgba(249, 115, 22, 0.12)',
                color: '#f97316',
                borderRadius: '6px',
                fontWeight: 600,
              }}
            >
              Overdue
            </span>
          )}
        </span>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
        {/* Edit Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (isEditing) {
              handleSaveEdit();
            } else {
              setIsEditing(true);
            }
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'rgb(var(--color-text-muted))',
            cursor: 'pointer',
            padding: '0.375rem',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: isHovered || isEditing ? 0.9 : 0.4,
            transition: 'all 0.2s ease',
          }}
          title={isEditing ? 'Save' : 'Edit task'}
          aria-label="Edit task"
        >
          <Edit2 size={15} />
        </button>

        {/* Delete Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#ef4444';
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'rgb(var(--color-text-muted))';
            e.currentTarget.style.background = 'transparent';
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'rgb(var(--color-text-muted))',
            cursor: 'pointer',
            padding: '0.375rem',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: isHovered ? 0.9 : 0.4,
            transition: 'all 0.2s ease',
          }}
          title="Delete task"
          aria-label="Delete task"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
};

export default TaskItem;

