/*
 * banter.js
 * Purpose: Commentary, predictions, and taunts - the mouthy UI
 * Dependencies: game.js
 * 
 * WORST-UX PRINCIPLE: Banter reacts to player actions and sometimes predicts incorrectly.
 * Predictions never affect actual game logic.
 */

(function() {
    'use strict';

    const elements = {
        banterDisplay: null,
        prediction: null
    };

    let gameState = {
        board: [],
        currentPlayer: 'X',
        difficulty: 'normal',
        gameCount: 0,
        rageLevel: 0
    };

    const BANTER_MESSAGES = {
        generic: [
            "Bold move. Wrong, but bold.",
            "Ah yes, the classic 'corner-then-lose' strategy.",
            "Fascinating choice. Tell me more about your approach.",
            "I see what you're doing. It won't work.",
            "Every move brings you closer to your destiny.",
            "Interesting. Most people don't choose that.",
            "Are you playing 4D chess or just losing?",
            "That's certainly... a move.",
            "Your confidence is adorable.",
            "I've seen this before. It didn't end well."
        ],
        missedWin: [
            "Interesting choice. You like challenges, apparently.",
            "You had a winning move. You chose... differently.",
            "Bold strategy: ignoring the obvious win.",
            "Sometimes the best move is the one you didn't make. Not this time though.",
            "Do you hate winning? Just curious."
        ],
        cpuTrapped: [
            "I'm sure this is fine. For me.",
            "Ever feel like you're walking into something?",
            "Don't worry, this will all be over soon.",
            "The trap has been set. You're welcome.",
            "I can see the future, and it's not great for you."
        ],
        centerMoves: [
            "Center. Classic. Predictable.",
            "Ooh, the center! No one ever starts there!",
            "The power move. Or so you think.",
            "Center of attention, just like you want."
        ],
        cornerMoves: [
            "Corner strategy? How original.",
            "Cornering yourself already? Interesting.",
            "Corner. Bold. Wrong, but bold."
        ],
        edgeMoves: [
            "Edge play. Living dangerously.",
            "The edge moves are always the... interesting ones.",
            "Hugging the edge, I see."
        ]
    };

    const PREDICTIONS = {
        cpuWinning: [
            "I can see the future, and it's not great for you.",
            "Spoiler alert: this ends in your tears.",
            "3... 2... 1... your doom approaches.",
            "The math says you lose. So does reality.",
            "Your defeat is inevitable. Just like this game."
        ],
        playerWinning: [
            "Okay, okay, don't get cocky.",
            "You might actually win this one. Boring.",
            "Wait, are you... good? That wasn't in the plan.",
            "Lucky streak detected.",
            "The simulation is glitching. Fixing..."
        ],
        uncertain: [
            "Too close to call. My money's on chaos.",
            "The future is murky. Like your strategy.",
            "Quantum outcome: you're both winning and losing.",
            "I predict... entertainment. For me.",
            "Could go either way. Probably not yours though.",
            "Calculating... ERROR: too much hope detected."
        ],
        drawLikely: [
            "Draw incoming. How anticlimactic.",
            "You're both equally matched. In mediocrity.",
            "Stalemate is a diet win.",
            "They say a draw is better than a loss. They lied."
        ]
    };

    const GAME_END_MESSAGES = {
        win: [
            "Glitch in the simulation. Please try again so I can fix that.",
            "Impossible! ...Actually, just unlikely.",
            "You won. I'm not mad. Just disappointed... in the RNG.",
            "Fine. You earned this one. Don't let it go to your head.",
            "This was a test. You passed. Now try again."
        ],
        lose: [
            "As predicted... by literally everyone.",
            "Defeat is just nature's way of saying 'try harder.'",
            "Every loss is a learning opportunity. Learn faster.",
            "GG. No RE. Actually we have RE. Try again.",
            "Your journey continues. Downward."
        ],
        draw: [
            "Stalemate. That's... technically not losing.",
            "Draw! Neither of you won. Consolation prize: nothing.",
            "When neither wins, everyone loses a little.",
            "Equally matched in your shared mediocrity.",
            "A draw is just a win stretched too thin."
        ]
    };

    const THINKING_MESSAGES = [
        "Thinking...",
        "Calculating your doom...",
        "Analyzing failure points...",
        "Consulting the dark patterns...",
        "Pretending to try...",
        "Searching for your weakness...",
        "Loading disappointment...",
        "Generating excuses..."
    ];

    function getRandomItem(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    function analyzePosition() {
        const gameState = window.RageT3.getState();
        const board = gameState.board;
        
        const analysis = {
            playerCanWin: window.RageT3.canPlayerWin('X'),
            cpuCanWin: window.RageT3.canPlayerWin('O'),
            centerTaken: board[4] !== null,
            cornersTaken: [0, 2, 6, 8].filter(i => board[i] !== null).length,
            playerMissedWin: false,
            cpuHasFork: false
        };

        // Check if player missed a winning move last turn
        const empty = [];
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) empty.push(i);
        }
        
        if (empty.length > 3 && gameState.currentPlayer === 'O') {
            // It's CPU's turn, check if player could have won
            for (const i of empty) {
                const testBoard = [...board];
                testBoard[i] = 'X';
                const winResult = checkWinOnBoard(testBoard);
                if (winResult) {
                    analysis.playerMissedWin = true;
                    break;
                }
            }
        }

        // Simple fork detection for CPU
        if (gameState.mode === 'cpu') {
            let winMoves = 0;
            for (const i of empty) {
                const testBoard = [...board];
                testBoard[i] = 'O';
                if (checkWinOnBoard(testBoard)) winMoves++;
            }
            analysis.cpuHasFork = winMoves >= 2;
        }

        return analysis;
    }

    function checkWinOnBoard(board) {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        
        for (const [a, b, c] of lines) {
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        return null;
    }

    function updateBanterDisplay(message) {
        if (elements.banterDisplay) {
            elements.banterDisplay.textContent = message;
            elements.banterDisplay.classList.add('shake');
            setTimeout(() => elements.banterDisplay.classList.remove('shake'), 500);
        }
    }

    function updatePrediction(message) {
        if (elements.prediction) {
            elements.prediction.textContent = message;
        }
    }

    function generateMoveBanter(moveIndex) {
        const gameState = window.RageT3.getState();
        const analysis = analyzePosition();
        
        // Priority: missed win > cpu trap > position-specific > generic
        if (analysis.playerMissedWin && Math.random() < 0.7) {
            return getRandomItem(BANTER_MESSAGES.missedWin);
        }
        
        if (analysis.cpuHasFork && Math.random() < 0.6) {
            return getRandomItem(BANTER_MESSAGES.cpuTrapped);
        }
        
        // Position-specific banter
        if (moveIndex === 4) {
            return getRandomItem(BANTER_MESSAGES.centerMoves);
        }
        if ([0, 2, 6, 8].includes(moveIndex)) {
            return getRandomItem(BANTER_MESSAGES.cornerMoves);
        }
        if ([1, 3, 5, 7].includes(moveIndex)) {
            return getRandomItem(BANTER_MESSAGES.edgeMoves);
        }
        
        // Generic
        return getRandomItem(BANTER_MESSAGES.generic);
    }

    function generatePrediction() {
        const analysis = analyzePosition();
        let prediction;
        
        if (analysis.cpuCanWin && Math.random() < 0.8) {
            prediction = getRandomItem(PREDICTIONS.cpuWinning);
        } else if (analysis.playerCanWin) {
            // Sometimes lie about player winning for extra chaos
            if (Math.random() < 0.3) {
                prediction = getRandomItem(PREDICTIONS.cpuWinning);
            } else {
                prediction = getRandomItem(PREDICTIONS.playerWinning);
            }
        } else {
            prediction = getRandomItem(PREDICTIONS.uncertain);
        }
        
        return prediction;
    }

    function onMove(data) {
        const gameState = window.RageT3.getState();
        const analysis = analyzePosition();
        
        // Update banter based on move
        setTimeout(() => {
            const banter = generateMoveBanter(data.index);
            updateBanterDisplay(banter);
        }, 200 + Math.random() * 300);
        
        // Update prediction
        setTimeout(() => {
            const prediction = generatePrediction();
            updatePrediction(prediction);
        }, 400 + Math.random() * 400);
    }

    function onGameEnd(result, gameState) {
        let message;
        
        if (result.draw) {
            message = getRandomItem(GAME_END_MESSAGES.draw);
        } else if (result.winner === 'X') {
            if (gameState.mode === 'cpu') {
                message = getRandomItem(GAME_END_MESSAGES.win);
            } else {
                message = getRandomItem(GAME_END_MESSAGES.win);
            }
        } else {
            if (gameState.mode === 'cpu') {
                message = getRandomItem(GAME_END_MESSAGES.lose);
            } else {
                message = "O wins! Justice for circles everywhere.";
            }
        }
        
        setTimeout(() => {
            updateBanterDisplay(message);
        }, 800);
        
        updatePrediction("Game Over. " + (result.draw ? "Nobody" : result.winner) + " wins.");
    }

    function initBanter() {
        elements.banterDisplay = document.getElementById('banter-display');
        elements.prediction = document.getElementById('prediction');
        
        // Initial banter
        setTimeout(() => {
            updatePrediction("Calculating your failure probability...");
        }, 1000);
        
        setTimeout(() => {
            updatePrediction(generatePrediction());
        }, 2500);
    }

    // Subscribe to game events
    function subscribe() {
        if (window.RageT3) {
            window.RageT3.onNotification((event, data, gs) => {
                gameState = gs;
                
                switch(event) {
                    case 'move':
                        onMove(data);
                        break;
                    case 'gameEnd':
                        onGameEnd(data, gs);
                        break;
                    case 'reset':
                        updateBanterDisplay(getRandomItem(BANTER_MESSAGES.generic));
                        setTimeout(() => {
                            updatePrediction(generatePrediction());
                        }, 500);
                        break;
                }
            });
        }
    }

    // Initialize on DOM ready
    function init() {
        initBanter();
        subscribe();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export for external use
    window.RageBanter = {
        onMove,
        onGameEnd,
        getRandomThinkingMessage: () => getRandomItem(THINKING_MESSAGES)
    };

})();
