import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Bell, Check, CheckCheck, Flag, Folder, Plus, Search, Trash2 } from 'lucide-react';
import { useTodoStore } from '../../store/store';

interface Command {
  title: string;
  icon: ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  onClose: () => void;
  onNewTask: () => void;
}

function CommandPalette({ onClose, onNewTask }: CommandPaletteProps) {
  const { setFilter, clearCompleted } = useTodoStore();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  // A modal dialog keeps the focus inside and gives it back when it closes.
  // Opened before the next paint, so that the first letters typed aren't lost.
  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const commands: Command[] = [
    { title: 'New task', icon: <Plus size={16} />, run: onNewTask },
    { title: 'All tasks', icon: <Folder size={16} />, run: () => setFilter('all') },
    { title: 'Active tasks', icon: <Check size={16} />, run: () => setFilter('active') },
    { title: 'Completed tasks', icon: <CheckCheck size={16} />, run: () => setFilter('completed') },
    { title: 'High priority', icon: <Flag size={16} />, run: () => setFilter('high-priority') },
    { title: 'Overdue', icon: <Bell size={16} />, run: () => setFilter('overdue') },
    { title: 'Clear completed tasks', icon: <Trash2 size={16} />, run: clearCompleted },
  ];
  const matches = commands.filter((command) => command.title.toLowerCase().includes(query.trim().toLowerCase()));

  const runCommand = (command: Command | undefined) => {
    if (!command) return;
    dialog.current?.close();
    command.run();
  };

  const chooseWithKeys = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      runCommand(matches[selected]);
    } else if (matches.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setSelected((selected + step + matches.length) % matches.length);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Command palette"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
    >
      <div className="palette-search">
        <Search size={20} />
        <input
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0);
          }}
          onKeyDown={chooseWithKeys}
          placeholder="Search commands..."
          aria-label="Search commands"
        />
        <kbd>Esc</kbd>
      </div>
      {matches.length === 0 && <p>No command matches "{query}".</p>}
      {matches.map((command, index) => (
        <button
          key={command.title}
          type="button"
          className={index === selected ? 'palette-command palette-command--selected' : 'palette-command'}
          onClick={() => runCommand(command)}
          onMouseEnter={() => setSelected(index)}
        >
          {command.icon}
          {command.title}
        </button>
      ))}
    </dialog>
  );
}

export default CommandPalette;