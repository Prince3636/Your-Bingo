import React from 'react';
import { GameProvider, useGame } from './contexts/GameContext';
import { ThemeProvider } from './contexts/ThemeContext';
import AuthPage from './pages/AuthPage';
import LobbyPage from './pages/LobbyPage';
import SetupPage from './pages/SetupPage';
import GamePage from './pages/GamePage';
import ThemeToggle from './components/ThemeToggle';

const AppContent = () => {
    const { view } = useGame();

    const renderView = () => {
        switch (view) {
            case 'Auth':
                return <AuthPage />;
            case 'Lobby':
                return <LobbyPage />;
            case 'Setup':
                return <SetupPage />;
            case 'Game':
                return <GamePage />;
            default:
                return <AuthPage />;
        }
    };

    return (
        <div className="font-sans text-text-primary dark:text-dark-text-primary bg-background dark:bg-dark-background min-h-screen">
            <ThemeToggle />
            {renderView()}
        </div>
    );
};

const App = () => {
    return (
        <ThemeProvider>
            <GameProvider>
                <AppContent />
            </GameProvider>
        </ThemeProvider>
    );
};

export default App;
