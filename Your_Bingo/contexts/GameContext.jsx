import React, { createContext, useState, useCallback, useEffect, useContext } from 'react';
import { generateBotBoard, countBingos } from '../utils/bingo';
import io from 'socket.io-client';

const GameContext = createContext(undefined);

export const GameProvider = ({ children }) => {
    const socket = io('http://localhost:4000');
    const [view, setView] = useState('Auth');
    const [user, setUser] = useState(null);
    const [gameState, setGameState] = useState({
        roomId: null,
        hostId: null,
        players: [],
        rounds: 3,
        currentRound: 0,
        status: 'waiting',
        drawnNumbers: [],
        playerBoards: {},
        readyPlayers: [],
        messages: [],
        winner: null,
        scores: [],
        currentPlayerId: null,
        playerProgress: {},
        cardTheme: 'classic',
    });

    const handleLogin = useCallback((username, avatar) => {
        const newUser = { id: `user_${Date.now()}`, username, avatar, roomWins: 0, totalWins: 0 };
        setUser(newUser);
        setView('Lobby');
        const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        setGameState(prev => ({
            ...prev,
            roomId,
            hostId: newUser.id,
            players: [newUser],
            cardTheme: 'classic',
            messages: [{
                id: `msg_${Date.now()}`,
                from: { id: 'system', username: 'System', avatar: '🤖' },
                text: `${username} created the room ${roomId}.`
            }]
        }));
        socket.emit('joinRoom', roomId, newUser);
    }, [socket]);

    const handleJoinRoom = useCallback((roomId, username, avatar) => {
        const newUser = { id: `user_${Date.now()}`, username, avatar, roomWins: 0, totalWins: 0 };
        setUser(newUser);
        setView('Lobby');
        setGameState(prev => ({
            ...prev,
            roomId,
            players: [newUser],
            cardTheme: 'classic'
        }));
        socket.emit('joinRoom', roomId, newUser);
    }, [socket]);

    const handleSetCardTheme = useCallback((theme) => {
        setGameState(prev => ({...prev, cardTheme: theme}));
    }, []);

    const handleAddBot = useCallback(() => {
        setGameState(prev => {
            if (prev.players.length >= 5 || prev.status !== 'waiting') return prev;
            
            const botNames = ["BingoBot", "CardShark", "NumberNinja", "LuckyLucy"];
            const botAvatars = ["🤖", "🦈", "🥷", "🍀"];
            const existingBotUsernames = prev.players.filter(p => p.id.startsWith('bot_')).map(p => p.username);
            const availableBots = botNames.map((name, index) => ({ name, avatar: botAvatars[index] })).filter(b => !existingBotUsernames.includes(b.name));

            if (availableBots.length === 0) {
                 const newMessage = { id: `msg_${Date.now()}`, from: { id: 'system', username: 'System', avatar: '🤖' }, text: "No more unique bots to add." };
                 return {...prev, messages: [...prev.messages, newMessage]};
            }
            
            const botToAdd = availableBots[0];
            const newBot = { id: `bot_${Date.now()}`, username: botToAdd.name, avatar: botToAdd.avatar, roomWins: 0, totalWins: 5 };

            return {
                ...prev,
                players: [...prev.players, newBot],
                messages: [...prev.messages, {
                    id: `msg_${Date.now()}`,
                    from: { id: 'system', username: 'System', avatar: '🤖' },
                    text: `${newBot.username} has joined the room.`
                }]
            };
        });
    }, []);

    const handleKickPlayer = useCallback((playerId) => {
        if (!user) return;
        setGameState(prev => {
            if (prev.hostId !== user.id || playerId === user.id) return prev;

            const kickedPlayer = prev.players.find(p => p.id === playerId);
            if (!kickedPlayer) return prev;
            
            const newPlayers = prev.players.filter(p => p.id !== playerId);
            
            if (newPlayers.length < 2 && (prev.status === 'playing' || prev.status === 'setup' || prev.status === 'ended')) {
                const winner = newPlayers[0];
                 const finalScores = prev.scores.map(s => s.playerId === winner.id ? { ...s, wins: s.wins + 1 } : s);
                
                return {
                    ...prev,
                    status: 'finished',
                    players: newPlayers.map(p => p.id === winner.id ? {...p, roomWins: p.roomWins + 1} : p),
                    scores: finalScores,
                    winner: winner,
                    messages: [...prev.messages, {
                         id: `msg_${Date.now()}`,
                         from: { id: 'system', username: 'System', avatar: '🤖' },
                         text: `${kickedPlayer.username} was kicked. With only one player left, ${winner.username} wins the game!`
                    }],
                    playerBoards: {},
                    readyPlayers: [],
                    currentPlayerId: null,
                    playerProgress: {},
                    drawnNumbers: [],
                };
            }

            const newPlayerBoards = { ...prev.playerBoards };
            delete newPlayerBoards[playerId];
            
            const newPlayerProgress = { ...prev.playerProgress };
            delete newPlayerProgress[playerId];
            
            const newReadyPlayers = prev.readyPlayers.filter(id => id !== playerId);
            
            const newScores = prev.scores.filter(s => s.playerId !== playerId);

            let newCurrentPlayerId = prev.currentPlayerId;
            if (prev.currentPlayerId === playerId && prev.status === 'playing' && newPlayers.length > 0) {
                const kickedPlayerIndex = prev.players.findIndex(p => p.id === playerId);
                const nextPlayerIndex = kickedPlayerIndex % newPlayers.length; 
                newCurrentPlayerId = newPlayers[nextPlayerIndex].id;
            } else if (newPlayers.length === 0) {
                newCurrentPlayerId = null;
            }

            return {
                ...prev,
                players: newPlayers,
                playerBoards: newPlayerBoards,
                playerProgress: newPlayerProgress,
                readyPlayers: newReadyPlayers,
                scores: newScores,
                currentPlayerId: newCurrentPlayerId,
                messages: [...prev.messages, {
                    id: `msg_${Date.now()}`,
                    from: { id: 'system', username: 'System', avatar: '🤖' },
                    text: `${kickedPlayer.username} was kicked by the host.`
                }]
            };
        });
    }, [user]);

    const handleSetRounds = useCallback((rounds) => {
        if (!user) return;
        setGameState(prev => {
            if (prev.hostId !== user.id || prev.status !== 'waiting') return prev;
            return { ...prev, rounds };
        });
    }, [user]);

    const handleSendMessage = useCallback((text) => {
        if (!user) return;
        const newMessage = { id: `msg_${Date.now()}`, from: user, text };
        setGameState(prev => ({ ...prev, messages: [...prev.messages, newMessage] }));
    }, [user]);
    
    const startNewRound = useCallback(() => {
        setGameState(prev => {
            const resetPlayerBoards = {};
            Object.keys(prev.playerBoards).forEach(playerId => {
                 if (prev.playerBoards[playerId]) {
                    resetPlayerBoards[playerId] = prev.playerBoards[playerId].map(row => 
                        row.map(cell => ({ ...cell, marked: false }))
                    );
                }
            });

            const initialPlayerProgress = {};
            prev.players.forEach(p => {
                initialPlayerProgress[p.id] = 0;
            });

            return {
                ...prev,
                status: 'playing',
                currentRound: prev.currentRound + 1,
                drawnNumbers: [],
                winner: null,
                playerBoards: resetPlayerBoards,
                playerProgress: initialPlayerProgress,
                currentPlayerId: prev.players.length > 0 ? prev.players[0].id : null,
                 messages: [...prev.messages, {
                    id: `msg_${Date.now()}`,
                    from: { id: 'system', username: 'System', avatar: '🤖' },
                    text: `Round ${prev.currentRound + 1} is starting!`
                }]
            };
        });
    }, []);

    const handleStartGame = useCallback(() => {
        if (gameState.players.length < 2) {
             handleSendMessage("We need at least 2 players to start.");
             return;
        }
        const initialScores = gameState.players.map(p => ({ playerId: p.id, username: p.username, wins: 0 }));
        
        const initialPlayerBoards = {};
        const readyBots = [];
        const emptyBoard = Array(5).fill(null).map(() => Array(5).fill({ number: null, marked: false }));
        const initialPlayerProgress = {};

        gameState.players.forEach(player => {
            initialPlayerProgress[player.id] = 0;
            if (player.id.startsWith('bot_')) {
                initialPlayerBoards[player.id] = generateBotBoard();
                readyBots.push(player.id);
            } else {
                initialPlayerBoards[player.id] = emptyBoard;
            }
        });
        
        setGameState(prev => ({ 
            ...prev, 
            scores: initialScores,
            status: 'setup',
            playerBoards: initialPlayerBoards,
            playerProgress: initialPlayerProgress,
            readyPlayers: readyBots,
            currentPlayerId: prev.players.length > 0 ? prev.players[0].id : null,
            messages: [...prev.messages, {
                id: `msg_${Date.now()}`,
                from: { id: 'system', username: 'System', avatar: '🤖' },
                text: `Game starting! Please set up your boards.`
            }]
        }));
        setView('Setup');
    }, [gameState.players, handleSendMessage]);

    const handlePlaceNumber = useCallback((row, col, numberToPlace) => {
        if (!user) return;
        setGameState(prev => {
            const newPlayerBoards = { ...prev.playerBoards };
            const userBoard = newPlayerBoards[user.id].map(r => [...r]);
            userBoard[row][col] = { number: numberToPlace, marked: false };
            newPlayerBoards[user.id] = userBoard;

            let newReadyPlayers = [...prev.readyPlayers];
            const isBoardFull = newPlayerBoards[user.id].flat().every(cell => cell.number !== null);

            if (isBoardFull && !newReadyPlayers.includes(user.id)) {
                newReadyPlayers.push(user.id);
            }
            
            return {
                ...prev,
                playerBoards: newPlayerBoards,
                readyPlayers: newReadyPlayers
            };
        });
    }, [user]);

    const handleRandomFillBoard = useCallback(() => {
        if (!user) return;
        setGameState(prev => {
            if (prev.readyPlayers.includes(user.id)) return prev;

            const randomBoard = generateBotBoard();
            const newPlayerBoards = { ...prev.playerBoards };
            newPlayerBoards[user.id] = randomBoard;

            const newReadyPlayers = [...prev.readyPlayers, user.id];

            return {
                ...prev,
                playerBoards: newPlayerBoards,
                readyPlayers: newReadyPlayers,
            };
        });
    }, [user]);

    useEffect(() => {
        if (gameState.status === 'setup' && gameState.players.length > 0 && gameState.readyPlayers.length === gameState.players.length) {
            setView('Game');
            startNewRound();
        }
    }, [gameState.status, gameState.readyPlayers.length, gameState.players.length, startNewRound]);

    const handleSelectNumber = useCallback((selectedNumber) => {
        setGameState(prev => {
            if (prev.status !== 'playing' || prev.winner || prev.drawnNumbers.includes(selectedNumber)) {
                return prev;
            }

            const newDrawnNumbers = [...prev.drawnNumbers, selectedNumber];
            const newPlayerBoards = { ...prev.playerBoards };
            const newPlayerProgress = { ...prev.playerProgress };
            let potentialWinner = null;

            for (const player of prev.players) {
                const board = newPlayerBoards[player.id];
                if (!board) continue;

                const newBoard = board.map(row => row.map(cell => 
                    cell.number === selectedNumber ? { ...cell, marked: true } : cell
                ));
                newPlayerBoards[player.id] = newBoard;

                const bingoCount = countBingos(newBoard);
                newPlayerProgress[player.id] = bingoCount;

                if (bingoCount >= 5 && !potentialWinner) {
                    potentialWinner = player;
                }
            }
            
            if (potentialWinner) {
                 const winner = potentialWinner;
                 const newPlayers = prev.players.map(p => p.id === winner.id ? { ...p, roomWins: p.roomWins + 1 } : p);
                 const newScores = prev.scores.map(s => s.playerId === winner.id ? { ...s, wins: s.wins + 1 } : s);
                 return {
                     ...prev,
                     drawnNumbers: newDrawnNumbers,
                     playerBoards: newPlayerBoards,
                     playerProgress: newPlayerProgress,
                     winner,
                     status: 'ended',
                     players: newPlayers,
                     scores: newScores,
                     messages: [...prev.messages, {
                         id: `msg_${Date.now()}`,
                         from: { id: 'system', username: 'System', avatar: '🤖' },
                         text: `BINGO! ${winner.username} completed 5 lines and won the round!`
                     }]
                 };
            }

            const currentPlayerIndex = prev.players.findIndex(p => p.id === prev.currentPlayerId);
            const nextPlayerIndex = (currentPlayerIndex + 1) % prev.players.length;
            const nextPlayerId = prev.players[nextPlayerIndex].id;

            return {
                ...prev,
                drawnNumbers: newDrawnNumbers,
                playerBoards: newPlayerBoards,
                playerProgress: newPlayerProgress,
                currentPlayerId: nextPlayerId
            };
        });
    }, []);

    useEffect(() => {
        if (gameState.status === 'playing' && gameState.currentPlayerId?.startsWith('bot_')) {
            const timer = setTimeout(() => {
                const availableNumbers = Array.from({length: 25}, (_, i) => i + 1).filter(n => !gameState.drawnNumbers.includes(n));
                if (availableNumbers.length > 0) {
                    const selectedNumber = availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
                    handleSelectNumber(selectedNumber);
                }
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [gameState.status, gameState.currentPlayerId, gameState.drawnNumbers, handleSelectNumber]);

    const handleNextRound = () => {
        if (gameState.currentRound < gameState.rounds) {
            startNewRound();
        } else {
            setGameState(prev => ({
                ...prev,
                status: 'finished',
                messages: [...prev.messages, {
                  id: `msg_${Date.now()}`,
                  from: {id: 'system', username: 'System', avatar: '🤖' },
                  text: 'Game over! Thanks for playing.'
                }]
            }));
        }
    };

    const handlePlayAgain = () => {
        setView('Lobby');
        const resetPlayers = gameState.players.map(p => ({...p, roomWins: 0}));
        setGameState({
            roomId: gameState.roomId,
            hostId: gameState.hostId,
            players: resetPlayers,
            rounds: 3,
            currentRound: 0,
            status: 'waiting',
            drawnNumbers: [],
            playerBoards: {},
            readyPlayers: [],
            messages: [{
                id: `msg_${Date.now()}`,
                from: { id: 'system', username: 'System', avatar: '🤖' },
                text: `${user?.username} started a new game.`
            }],
            winner: null,
            scores: [],
            currentPlayerId: null,
            playerProgress: {},
            cardTheme: 'classic'
        });
    };

    useEffect(() => {
        socket.on('roomUpdate', (roomData) => {
            setGameState(prev => ({
                ...prev,
                players: roomData.players
            }));
        });

        socket.on('gameStateUpdate', (updatedGameState) => {
            setGameState(updatedGameState);
        });

        return () => {
            socket.off('roomUpdate');
            socket.off('gameStateUpdate');
        };
    }, [socket]);
    
    const value = {
        view,
        user,
        gameState,
        handleLogin,
        handleJoinRoom,
        handleSetCardTheme,
        handleAddBot,
        handleKickPlayer,
        handleSetRounds,
        handleSendMessage,
        handleStartGame,
        handlePlaceNumber,
        handleRandomFillBoard,
        handleSelectNumber,
        handleNextRound,
        handlePlayAgain,
    };

    return (
        <GameContext.Provider value={value}>
            {children}
        </GameContext.Provider>
    );
};

export const useGame = () => {
    const context = useContext(GameContext);
    if (context === undefined) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
};
