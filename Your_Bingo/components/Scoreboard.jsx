import React from 'react';
import { useGame } from '../contexts/GameContext';

const Scoreboard = () => {
    const { gameState, handlePlayAgain } = useGame();
    const { scores } = gameState;

    const sortedScores = [...scores].sort((a, b) => b.wins - a.wins);
    const winner = sortedScores[0];
    
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card dark:bg-dark-card rounded-2xl shadow-2xl p-6 sm:p-8 text-center w-full max-w-lg animate-bounce-in">
                <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-2">Game Over!</h2>
                {winner && <p className="text-lg sm:text-xl text-text-secondary dark:text-dark-text-secondary mb-6">Congratulations to <span className="font-bold text-amber-500">{winner.username}</span>!</p>}
                
                <h3 className="text-xl font-semibold text-left mb-3 text-text-primary dark:text-dark-text-primary">Final Scores</h3>
                <ul className="space-y-2 text-left">
                    {sortedScores.map((score, index) => (
                        <li key={score.playerId} className={`flex justify-between p-3 rounded-lg ${index === 0 ? 'bg-amber-100 dark:bg-amber-500/20' : 'bg-background dark:bg-dark-background'}`}>
                            <span className="font-semibold text-text-primary dark:text-dark-text-primary">{index + 1}. {score.username}</span>
                            <span className="font-bold text-text-primary dark:text-dark-text-primary">{score.wins} {score.wins === 1 ? 'win' : 'wins'}</span>
                        </li>
                    ))}
                </ul>

                <button
                    onClick={handlePlayAgain}
                    className="mt-8 w-full bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-dark transition-all duration-300 transform hover:scale-105"
                >
                    Play Again
                </button>
            </div>
        </div>
    );
};

export default Scoreboard;
