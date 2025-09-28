import React from 'react';
import { useGame } from '../contexts/GameContext';
import SetupBoard from '../components/SetupBoard';

const SetupPage = () => {
    const { user, gameState, handleRandomFillBoard } = useGame();

    if (!user) return null;

    const userBoard = gameState.playerBoards[user.id];
    const isUserReady = gameState.readyPlayers.includes(user.id);
    const placedNumbers = userBoard?.flat().map(cell => cell.number).filter(Boolean) || [];
    const numberToPlace = placedNumbers.length + 1;
    
    return (
        <div className="min-h-screen container mx-auto p-2 sm:p-4 flex flex-col items-center justify-center">
             <header className="w-full text-center mb-6 max-w-md">
                 <h1 className="text-3xl sm:text-4xl font-bold text-primary">Set Up Your Board</h1>
                 {isUserReady ? (
                     <p className="text-lg sm:text-xl text-text-secondary dark:text-dark-text-secondary mt-2 animate-pulse">Great! Waiting for other players...</p>
                 ) : (
                     <p className="text-lg sm:text-xl text-text-secondary dark:text-dark-text-secondary mt-2">
                         Click an empty square to place the number <span className="font-bold text-secondary text-xl sm:text-2xl">{numberToPlace}</span>
                     </p>
                 )}
            </header>
            
            <main className="w-full max-w-sm mb-6 sm:mb-8">
               {userBoard && <SetupBoard board={userBoard} />}
            </main>

            {!isUserReady && (
                <div className="w-full max-w-sm mb-6 sm:mb-8">
                    <button
                        onClick={handleRandomFillBoard}
                        className="w-full bg-secondary/10 text-secondary font-semibold py-3 px-4 rounded-lg hover:bg-secondary/20 transition-all"
                    >
                        🎲 Fill Board Randomly
                    </button>
                </div>
            )}

            <aside className="w-full max-w-sm bg-card dark:bg-dark-card p-3 sm:p-4 rounded-xl shadow-md">
                 <h2 className="text-xl font-bold mb-4 text-text-primary dark:text-dark-text-primary">Player Status</h2>
                 <ul className="space-y-3">
                    {gameState.players.map(player => (
                         <li key={player.id} className="flex items-center justify-between bg-background dark:bg-dark-background p-3 rounded-lg">
                            <span className="font-semibold text-text-primary dark:text-dark-text-primary">{player.username}</span>
                            {gameState.readyPlayers.includes(player.id) ? (
                                <span className="text-sm font-bold text-green-500">✅ Ready</span>
                            ) : (
                                <span className="text-sm text-amber-500 animate-pulse">Setting up...</span>
                            )}
                        </li>
                    ))}
                 </ul>
            </aside>
        </div>
    );
};

export default SetupPage;
