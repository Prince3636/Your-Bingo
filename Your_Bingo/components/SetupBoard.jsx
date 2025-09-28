import React from 'react';
import { useGame } from '../contexts/GameContext';

const SetupBoard = ({ board }) => {
    const { user, gameState, handlePlaceNumber } = useGame();

    if (!user) return null;

    const isUserReady = gameState.readyPlayers.includes(user.id);
    const placedNumbers = board?.flat().map(cell => cell.number).filter(Boolean) || [];
    const numberToPlace = placedNumbers.length + 1;

    const handleCellClick = (row, col) => {
        if (!isUserReady && numberToPlace <= 25) {
            handlePlaceNumber(row, col, numberToPlace);
        }
    };

    return (
        <div className="bg-card dark:bg-dark-card p-2 sm:p-4 rounded-2xl shadow-lg aspect-square">
            <div className="grid grid-cols-5 gap-1 sm:gap-2">
                {board.map((row, rowIndex) =>
                    row.map((cell, colIndex) => {
                        const hasNumber = cell.number !== null;

                        return (
                            <button
                                key={`${rowIndex}-${colIndex}`}
                                onClick={() => handleCellClick(rowIndex, colIndex)}
                                disabled={hasNumber || isUserReady}
                                className="w-full aspect-square flex items-center justify-center rounded-md sm:rounded-lg text-lg sm:text-2xl font-bold transition-all duration-300 bg-background dark:bg-dark-background text-text-primary dark:text-dark-text-primary disabled:opacity-50 enabled:hover:bg-primary/20 enabled:cursor-pointer disabled:cursor-not-allowed"
                                aria-label={hasNumber ? `Number ${cell.number}` : `Place next number`}
                            >
                                {cell.number}
                            </button>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default SetupBoard;
