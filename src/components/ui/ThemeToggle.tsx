import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';

function getFirstTheme(): Theme {
  const stored = localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getFirstTheme);
  const otherTheme = theme === 'dark' ? 'light' : 'dark';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const switchTheme = () => {
    localStorage.setItem('theme', otherTheme);
    setTheme(otherTheme);
  };

  return (
    <button
      type="button"
      className="icon-button panel"
      onClick={switchTheme}
      aria-label={`Switch to ${otherTheme} mode`}
      title={`Switch to ${otherTheme} mode`}
    >
      {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  );
}

export default ThemeToggle;