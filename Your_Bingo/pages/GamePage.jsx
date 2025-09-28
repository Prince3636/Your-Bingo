import React from 'react';
import { useGame } from '../contexts/GameContext';
import PlayerList from '../components/PlayerList';
import BingoBoard from '../components/BingoBoard';
import WinnerModal from '../components/WinnerModal';
import Scoreboard from '../components/Scoreboard';

const GamePage = () => {
    const { user, gameState } = useGame();

    if (!user) return null;

    const isMyTurn = gameState.currentPlayerId === user.id;
    const currentPlayer = gameState.players.find(p => p.id === gameState.currentPlayerId);

    return (
        <div className="min-h-screen container mx-auto p-2 sm:p-4 flex flex-col">
            {gameState.winner && gameState.status === 'ended' && <WinnerModal />}
            {gameState.status === 'finished' && <Scoreboard />}

            <header className="w-full text-center mb-4">
                 <h1 className="text-2xl sm:text-3xl font-bold text-primary">Your Bingo</h1>
                 <p className="text-text-secondary dark:text-dark-text-secondary">Room: {gameState.roomId} | Round {gameState.currentRound} of {gameState.rounds}</p>
            </header>
            
            <div className="flex-grow grid grid-cols-1 lg:grid-cols-4 gap-2 sm:gap-4">
                <aside className="lg:col-span-1 bg-card dark:bg-dark-card p-2 sm:p-4 rounded-xl shadow-md flex flex-col order-2 lg:order-1 h-full">
                     <h2 className="text-xl font-bold mb-2 text-text-primary dark:text-dark-text-primary">Players</h2>
                     <PlayerList />
                </aside>
                
                <main className="lg:col-span-3 flex flex-col items-center order-1 lg:order-2 gap-2 sm:gap-4">
                    <div className="w-full bg-card dark:bg-dark-card p-3 sm:p-4 rounded-xl shadow-md text-center">
                        <div className="h-12 flex items-center justify-center">
                            {isMyTurn ? (
                                <h2 className="text-xl sm:text-2xl font-bold text-secondary animate-pulse">It's Your Turn! Click a number on your board.</h2>
                            ) : (
                                <h2 className="text-lg sm:text-xl font-semibold text-text-secondary dark:text-dark-text-secondary">
                                    Waiting for {currentPlayer?.username || '...'} to play.
                                </h2>
                            )}
                        </div>
                    </div>
                    <div className="w-full max-w-sm mt-2 sm:mt-4">
                       <BingoBoard />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default GamePage;
