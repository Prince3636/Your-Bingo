import React from 'react';
import { useGame } from '../contexts/GameContext';
import Avatar from './Avatar';

const PlayerList = () => {
    const { user, gameState, handleKickPlayer } = useGame();

    if (!user) return null;

    const { players, rounds, hostId } = gameState;
    const isHost = user.id === hostId;
    const currentUserId = user.id;

    return (
        <ul className="space-y-3">
            {players.map(player => (
                <li key={player.id} className="bg-background dark:bg-dark-background p-3 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Avatar avatar={player.avatar} />
                            <span className="font-semibold text-text-primary dark:text-dark-text-primary">{player.username}</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-sm text-amber-500 font-bold">
                                <span role="img" aria-label="trophy">🏆</span>
                                <span>{player.roomWins}</span>
                            </div>
                            {isHost && player.id !== currentUserId && handleKickPlayer && (
                                <button 
                                    onClick={() => handleKickPlayer(player.id)}
                                    title={`Remove ${player.username}`}
                                    className="text-red-500 hover:text-red-700 font-bold text-xl w-6 h-6 flex items-center justify-center rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 transition"
                                >
                                    &times;
                                </button>
                            )}
                        </div>
                    </div>
                    {rounds && rounds > 0 && (
                        <div className="mt-2 pl-1 pr-1">
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-secondary h-2 rounded-full transition-all duration-500"
                                    style={{ width: `${(player.roomWins / rounds) * 100}%` }}
                                ></div>
                            </div>
                        </div>
                    )}
                </li>
            ))}
        </ul>
    );
};

export default PlayerList;
