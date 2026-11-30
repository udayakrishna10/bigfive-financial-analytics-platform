import { Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';

export function ThemeToggle() {
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem('theme');
        return saved === 'dark'; // Default to light mode
    });

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    }, [darkMode]);

    return (
        <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-cream-100 dark:bg-ocean-900/80 hover:bg-coral-50 dark:hover:bg-ocean-800 border border-cream-300 dark:border-ocean-700/70 hover:border-coral-300 dark:hover:border-coral-500/40 transition-all duration-200 group shadow-sm"
            aria-label="Toggle theme"
        >
            {darkMode ? (
                <Sun className="w-4 h-4 text-coral-400 group-hover:rotate-180 transition-transform duration-300" />
            ) : (
                <Moon className="w-4 h-4 text-ocean-700 group-hover:text-coral-500 group-hover:-rotate-12 transition-all duration-300" />
            )}
        </button>
    );
}
