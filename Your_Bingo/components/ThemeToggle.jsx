import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="fixed top-4 right-4 z-50 w-12 h-12 rounded-full bg-card dark:bg-dark-card text-2xl flex items-center justify-center shadow-lg hover:scale-110 transition-transform border border-gray-200 dark:border-gray-700"
            aria-label="Toggle theme"
        >
            {theme === 'light' ? '🌙' : '🌞'}
        </button>
    );
};

export default ThemeToggle;
