import React, { useState, useEffect } from 'react';
import ReactConfetti from 'react-confetti';
import { useGame } from '../contexts/GameContext';

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
    height: undefined,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    
    window.addEventListener("resize", handleResize);
    handleResize();
    
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
}


const WinnerModal = () => {
    const { gameState, handleNextRound } = useGame();
    const { winner, currentRound, rounds } = gameState;
    const { width, height } = useWindowSize();

    if (!winner) return null;
    
    const isLastRound = currentRound === rounds;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
             <ReactConfetti
                width={width}
                height={height}
                recycle={false}
                numberOfPieces={500}
                gravity={0.15}
            />
            <div className="relative bg-card dark:bg-dark-card rounded-2xl shadow-2xl p-6 sm:p-8 text-center w-full max-w-md animate-bounce-in overflow-hidden">
                <h2 className="text-3xl sm:text-4xl font-bold text-amber-500 mb-4">BINGO!</h2>
                <div className="text-7xl sm:text-8xl mb-4">{winner.avatar}</div>
                <p className="text-xl sm:text-2xl font-semibold text-text-primary dark:text-dark-text-primary mb-2">{winner.username} won this round!</p>
                <p className="text-text-secondary dark:text-dark-text-secondary mb-8">Congratulations!</p>
                <button
                    onClick={handleNextRound}
                    className="w-full bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-green-600 transition-all duration-300 transform hover:scale-105"
                >
                    {isLastRound ? 'View Final Scores' : 'Start Next Round'}
                </button>
            </div>
        </div>
    );
};

export default WinnerModal;
