import React from 'react';
import { useGame } from '../contexts/GameContext';
import PlayerList from '../components/PlayerList';
import ChatBox from '../components/ChatBox';

const LobbyPage = () => {
    const { user, gameState, handleStartGame, handleAddBot, handleSetRounds, handleKickPlayer, handleSetCardTheme } = useGame();
    
    if (!user) return null;

    const isHost = user.id === gameState.hostId;

    const HostControls = () => (
        <div className="bg-primary/5 dark:bg-primary/10 p-4 rounded-lg mt-6 border border-primary/20">
            <h3 className="text-lg font-bold text-primary mb-3">Host Controls</h3>
            <div className="space-y-4">
                <div>
                    <label className="font-semibold block mb-2 text-sm text-text-primary dark:text-dark-text-primary">Rounds</label>
                    <div className="flex space-x-2">
                        {[1, 3, 5].map(r => (
                            <button key={r} onClick={() => handleSetRounds(r)}
                                className={`px-4 py-2 rounded-md font-semibold text-sm transition w-full ${gameState.rounds === r ? 'bg-primary text-white' : 'bg-background dark:bg-dark-background hover:bg-primary/10 dark:hover:bg-primary/20'}`}>
                                {r} {r === 1 ? 'Round' : 'Rounds'}
                            </button>
                        ))}
                    </div>
                </div>
                 <div>
                    <label className="font-semibold block mb-2 text-sm text-text-primary dark:text-dark-text-primary">Card Theme</label>
                    <div className="flex space-x-2">
                        {(['classic', 'neon']).map(t => (
                            <button key={t} onClick={() => handleSetCardTheme(t)}
                                className={`px-4 py-2 rounded-md font-semibold text-sm transition capitalize w-full ${gameState.cardTheme === t ? 'bg-primary text-white' : 'bg-background dark:bg-dark-background hover:bg-primary/10 dark:hover:bg-primary/20'}`}>
                                {t}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="font-semibold block mb-2 text-sm text-text-primary dark:text-dark-text-primary">Manage Players</label>
                    <button onClick={handleAddBot} disabled={gameState.players.length >= 5}
                        className="w-full bg-secondary/10 text-secondary font-semibold py-2 px-4 rounded-md hover:bg-secondary/20 disabled:opacity-50 disabled:cursor-not-allowed transition">
                        Add Bot
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-2 sm:p-4">
            <div className="w-full max-w-7xl mx-auto">
                <header className="text-center mb-6 sm:mb-8">
                    <h1 className="text-3xl sm:text-4xl font-bold text-primary">Game Lobby</h1>
                    <p className="text-base sm:text-lg text-text-secondary dark:text-dark-text-secondary mt-2">
                        Room ID: <span className="font-semibold text-secondary bg-secondary/10 px-3 py-1 rounded-full">{gameState.roomId}</span>
                    </p>
                    <p className="mt-2 text-text-secondary dark:text-dark-text-secondary">Rounds: <span className="font-bold">{gameState.rounds}</span> | Invite friends or add bots to play!</p>
                </header>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
                    <div className="lg:col-span-2 bg-card dark:bg-dark-card p-4 sm:p-6 rounded-2xl shadow-lg">
                        <h2 className="text-2xl font-bold text-text-primary dark:text-dark-text-primary mb-4">Players ({gameState.players.length}/5)</h2>
                        <PlayerList />
                        {isHost && <HostControls />}
                    </div>

                    <div className="bg-card dark:bg-dark-card p-4 sm:p-6 rounded-2xl shadow-lg flex flex-col">
                         <ChatBox />
                    </div>
                </div>

                <footer className="text-center mt-8">
                    {isHost ? (
                        <button
                            onClick={handleStartGame}
                            disabled={gameState.players.length < 2}
                            className="bg-secondary text-white font-bold text-lg sm:text-xl py-3 sm:py-4 px-8 sm:px-10 rounded-lg shadow-md hover:bg-green-600 transition-all duration-300 transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            {gameState.players.length < 2 ? 'Need at least 2 players' : 'Start Game!'}
                        </button>
                    ) : (
                        <p className="text-lg text-text-secondary dark:text-dark-text-secondary">Waiting for the host to start the game...</p>
                    )}
                </footer>
            </div>
        </div>
    );
};

export default LobbyPage;
