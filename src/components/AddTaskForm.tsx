import React, { useRef, useEffect } from 'react';
import { useTodoStore } from '../store/store';

interface AddTaskFormProps {
  onAdd?: (task: { title: string }) => void;
}

const AddTaskForm: React.FC<AddTaskFormProps> = ({ onAdd }) => {
  const { addTask } = useTodoStore();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleAdd = () => {
    const value = inputRef.current?.value.trim();
    if (value) {
      if (onAdd) {
        onAdd({ title: value });
      } else {
        addTask({ title: value });
      }
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAdd();
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '1rem',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        borderRadius: '12px',
        background: 'var(--card-light)',
        padding: '0.5rem 1rem',
      }}
    >
      <input
        ref={inputRef}
        type="text"
        placeholder="Add a task... (Press Enter)"
        onKeyDown={handleKeyDown}
        style={{
          flex: 1,
          height: '40px',
          fontSize: '14px',
          border: '1px solid var(--glass-border)',
          borderRadius: '8px',
          padding: '8px 12px',
          background: 'rgba(255, 255, 255, 0.1)',
          color: 'rgb(var(--color-text-primary))',
          outline: 'none',
        }}
      />

      <button
        type="button"
        onClick={handleAdd}
        style={{
          padding: '0 16px',
          height: '40px',
          background: 'rgb(var(--color-primary-dark))',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          fontWeight: 500,
        }}
      >
        + Add
      </button>
    </div>
  );
};

export default AddTaskForm;