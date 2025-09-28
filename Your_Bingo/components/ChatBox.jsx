import React, { useState, useRef, useEffect } from 'react';
import { useGame } from '../contexts/GameContext';
import Avatar from './Avatar';

const ChatBox = () => {
    const { gameState, handleSendMessage, user } = useGame();
    const { messages } = gameState;
    const [text, setText] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (text.trim()) {
            handleSendMessage(text.trim());
            setText('');
        }
    };
    
    if (!user) return null;

    return (
        <div className="flex flex-col h-full">
            <h2 className="text-xl font-bold mb-2 text-text-primary dark:text-dark-text-primary">Chat</h2>
            <div className="flex-grow bg-background dark:bg-dark-background p-3 rounded-lg overflow-y-auto mb-4 h-48 sm:h-64 lg:h-auto">
                {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-text-secondary dark:text-dark-text-secondary">
                        Say hello!
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {messages.map(msg => (
                           <li key={msg.id} className={`flex items-start gap-3 ${msg.from.id === user.id ? 'flex-row-reverse' : ''} ${msg.from.id === 'system' ? 'justify-center' : ''}`}>
                                {msg.from.id !== 'system' && <Avatar avatar={msg.from.avatar} size="sm" />}
                                <div className={`max-w-xs ${msg.from.id === 'system' ? 'text-center' : ''}`}>
                                    {msg.from.id !== 'system' && (
                                        <p className={`text-sm font-semibold mb-1 ${msg.from.id === user.id ? 'text-right text-primary' : 'text-left text-secondary'}`}>
                                            {msg.from.username}
                                        </p>
                                    )}
                                    <p className={`px-4 py-2 rounded-xl ${msg.from.id === user.id ? 'bg-primary/80 text-white' : (msg.from.id === 'system' ? 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm italic' : 'bg-gray-200 dark:bg-gray-600 text-text-primary dark:text-dark-text-primary')}`}>
                                        {msg.text}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border-2 border-gray-200 dark:border-gray-600 bg-background dark:bg-dark-background text-text-primary dark:text-dark-text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                    placeholder="Type a message..."
                />
            </form>
        </div>
    );
};

export default ChatBox;
