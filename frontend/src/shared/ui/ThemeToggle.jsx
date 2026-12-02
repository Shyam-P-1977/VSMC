import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../app/context/ThemeContext';
import { IconButton } from './Button';

export function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();
  return <IconButton icon={isDark ? Sun : Moon} label="Toggle color theme" aria-pressed={isDark} data-testid="theme-toggle" onClick={toggleTheme} className={className} />;
}
