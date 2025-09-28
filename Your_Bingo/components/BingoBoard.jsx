import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../contexts/GameContext';

const BingoBoard = () => {
    const { user, gameState, handleSelectNumber } = useGame();

    if (!user) return null;

    const board = gameState.playerBoards[user.id];
    const progress = gameState.playerProgress[user.id] || 0;
    const isMyTurn = gameState.currentPlayerId === user.id;
    const cardTheme = gameState.cardTheme;

    if (!board || board.length === 0) {
        return <div className="text-center text-text-secondary dark:text-dark-text-secondary">Waiting for game to start...</div>;
    }

    const letters = ['B', 'I', 'N', 'G', 'O'];

    const getCellClasses = (isMarked, isDisabled) => {
        const base = "w-full aspect-square flex items-center justify-center rounded-md sm:rounded-lg text-lg sm:text-2xl font-bold transition-all duration-300";

        if (cardTheme === 'neon') {
            return isMarked
                ? `${base} bg-neon-pink text-white shadow-[0_0_15px_theme(colors.neon-pink)]`
                : `${base} bg-gray-900 border-2 border-neon-cyan text-neon-cyan ${isDisabled ? 'opacity-70 cursor-not-allowed' : 'hover:bg-neon-cyan hover:text-gray-900 hover:shadow-[0_0_15px_theme(colors.neon-cyan)]'}`;
        }

        // Classic theme
        return isMarked 
            ? `${base} bg-primary text-white scale-105 shadow-md` 
            : `${base} bg-background dark:bg-dark-background text-text-primary dark:text-dark-text-primary ${isDisabled ? 'opacity-70 cursor-not-allowed' : 'hover:bg-primary/20 dark:hover:bg-primary/30'}`;
    };

    return (
        <div className={`p-2 sm:p-4 rounded-2xl shadow-lg ${cardTheme === 'neon' ? 'bg-black' : 'bg-card dark:bg-dark-card'}`}>
            <div className="grid grid-cols-5 gap-1 sm:gap-2 mb-2 sm:mb-4">
                {letters.map((letter, index) => {
                    const isComplete = index < progress;
                    let letterClasses = 'w-full aspect-square flex items-center justify-center rounded-full text-2xl sm:text-3xl font-bold transition-all duration-500 ';

                    if (cardTheme === 'neon') {
                        letterClasses += isComplete ? 'bg-neon-pink text-white shadow-[0_0_15px_theme(colors.neon-pink)] scale-105' : 'bg-gray-900 border-2 border-neon-cyan text-neon-cyan';
                    } else {
                         letterClasses += isComplete ? 'bg-secondary text-white shadow-lg scale-105' : 'bg-background dark:bg-dark-background text-text-secondary dark:text-dark-text-secondary';
                    }

                    return (
                        <div key={letter} className={letterClasses}>
                            {letter}
                        </div>
                    );
                })}
            </div>
            <div className="grid grid-cols-5 gap-1 sm:gap-2 aspect-square">
                {board.map((row, rowIndex) =>
                    row.map((cell, colIndex) => {
                        if (cell.number === null) {
                            return <div key={`${rowIndex}-${colIndex}`} className="w-full aspect-square bg-gray-200 dark:bg-gray-700 rounded-md sm:rounded-lg"></div>;
                        }

                        const isMarked = cell.marked;
                        const isDisabled = !handleSelectNumber || !isMyTurn || isMarked;

                        return (
                            <motion.button
                                key={`${rowIndex}-${colIndex}`}
                                onClick={() => handleSelectNumber && cell.number && handleSelectNumber(cell.number)}
                                disabled={isDisabled}
                                className={getCellClasses(isMarked, isDisabled)}
                                aria-label={`Number ${cell.number}`}
                                whileTap={{ scale: isDisabled ? 1 : 0.9 }}
                                animate={{ scale: isMarked ? 1.05 : 1 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                            >
                                {cell.number}
                            </motion.button>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default BingoBoard;
