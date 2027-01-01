import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Bell, Check, CheckCheck, Flag, Folder, Plus, Search, Trash2 } from 'lucide-react';
import type { Filter } from '../../store/tasks';

interface Command {
  title: string;
  icon: ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  onClose: () => void;
  onNewTask: () => void;
  onShow: (filter: Filter) => void;
  onClear: () => void;
}

function CommandPalette({ onClose, onNewTask, onShow, onClear }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  // A modal dialog keeps the focus inside and gives it back when it closes.
  // Opened before the next paint, so that the first letters typed aren't lost.
  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const commands: Command[] = [
    { title: 'New task', icon: <Plus size={20} />, run: onNewTask },
    { title: 'All tasks', icon: <Folder size={20} />, run: () => onShow('all') },
    { title: 'Open tasks', icon: <Check size={20} />, run: () => onShow('active') },
    { title: 'Finished tasks', icon: <CheckCheck size={20} />, run: () => onShow('completed') },
    { title: 'High priority', icon: <Flag size={20} />, run: () => onShow('high-priority') },
    { title: 'Overdue', icon: <Bell size={20} />, run: () => onShow('overdue') },
    { title: 'Clear finished tasks', icon: <Trash2 size={20} />, run: onClear },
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
      aria-label="Commands"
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