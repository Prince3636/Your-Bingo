import React, { useState } from 'react';
import { useGame } from '../contexts/GameContext';

const avatars = ['😊', '😎', '🥳', '🚀', '🌟', '🤖', '🦊', '🐙'];

const AuthPage = () => {
    const { handleLogin, handleJoinRoom } = useGame();
    const [username, setUsername] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(avatars[0]);
    const [roomId, setRoomId] = useState('');
    const [joinMode, setJoinMode] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (username.trim()) {
            if (joinMode && roomId.trim()) {
                handleJoinRoom(roomId.trim().toUpperCase(), username.trim(), selectedAvatar);
            } else {
                handleLogin(username.trim(), selectedAvatar);
            }
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary to-secondary p-4">
            <div className="w-full max-w-md bg-card dark:bg-dark-card rounded-2xl shadow-2xl p-6 sm:p-8 text-center animate-bounce-in">
                <h1 className="text-3xl sm:text-4xl font-bold text-primary mb-2">Your Bingo</h1>
                <p className="text-text-secondary dark:text-dark-text-secondary mb-8">Create your player profile to join the fun!</p>
                
                <div className="mb-6">
                    <div className="flex justify-center mb-4">
                        <button
                            type="button"
                            onClick={() => setJoinMode(false)}
                            className={`px-4 py-2 rounded-l-lg font-medium ${!joinMode ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-600 text-text-primary dark:text-dark-text-primary'}`}
                        >
                            Create Room
                        </button>
                        <button
                            type="button"
                            onClick={() => setJoinMode(true)}
                            className={`px-4 py-2 rounded-r-lg font-medium ${joinMode ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-600 text-text-primary dark:text-dark-text-primary'}`}
                        >
                            Join Room
                        </button>
                    </div>

                    {joinMode && (
                        <div className="mb-4">
                            <label htmlFor="roomId" className="block text-left text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">Room ID</label>
                            <input
                                type="text"
                                id="roomId"
                                value={roomId}
                                onChange={(e) => setRoomId(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-background dark:bg-dark-background text-text-primary dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                placeholder="Enter room ID"
                                maxLength={10}
                            />
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-6">
                            <label htmlFor="username" className="block text-left text-sm font-medium text-text-primary dark:text-dark-text-primary mb-2">Username</label>
                            <input
                                type="text"
                                id="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-background dark:bg-dark-background text-text-primary dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                                placeholder="Enter your username"
                                maxLength={15}
                            />
                        </div>

                        <div className="mb-8">
                             <label className="block text-left text-sm font-medium text-text-primary dark:text-dark-text-primary mb-3">Choose your avatar</label>
                             <div className="grid grid-cols-4 gap-4">
                                {avatars.map(avatar => (
                                    <button
                                        key={avatar}
                                        type="button"
                                        onClick={() => setSelectedAvatar(avatar)}
                                        className={`text-3xl sm:text-4xl p-2 sm:p-3 rounded-full transition-transform transform hover:scale-110 ${selectedAvatar === avatar ? 'bg-primary/20 ring-2 ring-primary' : 'bg-background dark:bg-dark-background'}`}
                                    >
                                        {avatar}
                                    </button>
                                ))}
                             </div>
                        </div>

                        <button
                            type="submit"
                            disabled={!username.trim() || (joinMode && !roomId.trim())}
                            className="w-full bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-dark transition-all duration-300 transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            {joinMode ? 'Join Room' : 'Create Profile & Enter'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
