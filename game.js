/*
 * game.js
 * Purpose: Core game logic for Tic Tac Toe - rules, AI, state management
 * Dependencies: None (standalone, provides hooks for UI)
 * 
 * WORST-UX PRINCIPLE: Everything works correctly here.
 * Rules are never broken, AI never cheats, outcomes are always accurate.
 */

(function() {
    'use strict';

    const WIN_LINES = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],  // rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8],  // columns
        [0, 4, 8], [2, 4, 6]               // diagonals
    ];

    const PLAYERS = {
        X: 'X',
        O: 'O'
    };

    const state = {
        board: Array(9).fill(null),
        currentPlayer: PLAYERS.X,
        mode: 'cpu',
        difficulty: 'normal',
        gameOver: false,
        winner: null,
        winningLine: null,
        scores: {
            human: 0,
            cpu: 0,
            draws: 0
        },
        moveCount: 0,
        gameHistory: [],
        isProcessing: false
    };

    function getEmptyCells(board) {
        const empty = [];
        for (let i = 0; i < board.length; i++) {
            if (board[i] === null) {
                empty.push(i);
            }
        }
        return empty;
    }

    function checkWin(board) {
        for (const line of WIN_LINES) {
            const [a, b, c] = line;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return {
                    winner: board[a],
                    line: line
                };
            }
        }
        return null;
    }

    function checkDraw(board) {
        return getEmptyCells(board).length === 0 && !checkWin(board);
    }

    function checkImmediateWin(board, player) {
        const empty = getEmptyCells(board);
        for (const index of empty) {
            const testBoard = [...board];
            testBoard[index] = player;
            if (checkWin(testBoard)) {
                return index;
            }
        }
        return null;
    }

    // AI: Easy - random with occasional derp
    function cpuMoveEasy() {
        const empty = getEmptyCells(state.board);
        if (empty.length === 0) return null;

        // 20% chance to derp (ignore obvious win)
        const winCell = checkImmediateWin(state.board, PLAYERS.O);
        if (winCell !== null && Math.random() > 0.2) {
            return winCell;
        }

        // Random move
        return empty[Math.floor(Math.random() * empty.length)];
    }

    // AI: Normal - tries to win, blocks, strategic corners
    function cpuMoveNormal() {
        const empty = getEmptyCells(state.board);
        if (empty.length === 0) return null;

        // Check for win
        const winCell = checkImmediateWin(state.board, PLAYERS.O);
        if (winCell !== null) return winCell;

        // Block opponent
        const blockCell = checkImmediateWin(state.board, PLAYERS.X);
        if (blockCell !== null) return blockCell;

        // Take center if available
        if (empty.includes(4)) return 4;

        // Take a corner
        const corners = [0, 2, 6, 8].filter(c => empty.includes(c));
        if (corners.length > 0) {
            return corners[Math.floor(Math.random() * corners.length)];
        }

        // Random
        return empty[Math.floor(Math.random() * empty.length)];
    }

    // AI: Hard - Minimax algorithm (unbeatable)
    function cpuMoveHard() {
        const empty = getEmptyCells(state.board);
        if (empty.length === 0) return null;

        // If only one move left, take it
        if (empty.length === 1) return empty[0];

        let bestScore = -Infinity;
        let bestMove = empty[0];

        for (const index of empty) {
            const testBoard = [...state.board];
            testBoard[index] = PLAYERS.O;
            const score = minimax(testBoard, 0, false);
            if (score > bestScore) {
                bestScore = score;
                bestMove = index;
            }
        }

        return bestMove;
    }

    function minimax(board, depth, isMaximizing) {
        const winResult = checkWin(board);
        if (winResult) {
            return winResult.winner === PLAYERS.O ? 10 - depth : depth - 10;
        }
        if (checkDraw(board)) {
            return 0;
        }

        const empty = getEmptyCells(board);
        
        if (isMaximizing) {
            let bestScore = -Infinity;
            for (const index of empty) {
                const testBoard = [...board];
                testBoard[index] = PLAYERS.O;
                bestScore = Math.max(bestScore, minimax(testBoard, depth + 1, false));
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (const index of empty) {
                const testBoard = [...board];
                testBoard[index] = PLAYERS.X;
                bestScore = Math.min(bestScore, minimax(testBoard, depth + 1, true));
            }
            return bestScore;
        }
    }

    function makeMove(index) {
        // Validate
        if (state.gameOver || state.board[index] !== null || state.isProcessing) {
            return false;
        }

        // Place mark
        state.board[index] = state.currentPlayer;
        state.moveCount++;

        // Check game end
        const winResult = checkWin(state.board);
        if (winResult) {
            state.gameOver = true;
            state.winner = winResult.winner;
            state.winningLine = winResult.line;
            
            if (state.mode === 'cpu') {
                if (state.winner === PLAYERS.X) {
                    state.scores.human++;
                } else {
                    state.scores.cpu++;
                }
            }
            
            notifyUI('gameEnd', { winner: state.winner, line: state.winningLine });
            return true;
        }

        if (checkDraw(state.board)) {
            state.gameOver = true;
            state.scores.draws++;
            notifyUI('gameEnd', { winner: null, draw: true });
            return true;
        }

        // Switch player
        state.currentPlayer = state.currentPlayer === PLAYERS.X ? PLAYERS.O : PLAYERS.X;
        notifyUI('move', { index, nextPlayer: state.currentPlayer });

        // CPU turn
        if (state.mode === 'cpu' && state.currentPlayer === PLAYERS.O && !state.gameOver) {
            state.isProcessing = true;
            notifyUI('cpuThinking', true);
            
            setTimeout(() => {
                const cpuMove = state.difficulty === 'easy' ? cpuMoveEasy() :
                               state.difficulty === 'hard' ? cpuMoveHard() :
                               cpuMoveNormal();
                
                state.isProcessing = false;
                notifyUI('cpuThinking', false);
                
                if (cpuMove !== null) {
                    makeMove(cpuMove);
                }
            }, 500 + Math.random() * 1000);
        }

        return true;
    }

    function resetGame() {
        state.board = Array(9).fill(null);
        state.currentPlayer = PLAYERS.X;
        state.gameOver = false;
        state.winner = null;
        state.winningLine = null;
        state.moveCount = 0;
        state.isProcessing = false;
        notifyUI('reset', null);
    }

    function setMode(mode) {
        state.mode = mode;
        resetGame();
        notifyUI('modeChange', mode);
    }

    function setDifficulty(difficulty) {
        state.difficulty = difficulty;
        notifyUI('difficultyChange', difficulty);
    }

    function getState() {
        return {
            board: [...state.board],
            currentPlayer: state.currentPlayer,
            mode: state.mode,
            difficulty: state.difficulty,
            gameOver: state.gameOver,
            winner: state.winner,
            winningLine: state.winningLine ? [...state.winningLine] : null,
            scores: { ...state.scores },
            moveCount: state.moveCount,
            isProcessing: state.isProcessing
        };
    }

    function canPlayerWin(player) {
        return checkImmediateWin(state.board, player) !== null;
    }

    function hasWinningOpportunity(player) {
        const empty = getEmptyCells(state.board);
        for (const index of empty) {
            const testBoard = [...state.board];
            testBoard[index] = player;
            if (checkWin(testBoard)) return true;
        }
        return false;
    }

    const callbacks = [];

    function onNotification(callback) {
        callbacks.push(callback);
    }

    function notifyUI(event, data) {
        callbacks.forEach(cb => cb(event, data, getState()));
    }

    // Public API
    window.RageT3 = {
        makeMove,
        resetGame,
        setMode,
        setDifficulty,
        getState,
        canPlayerWin,
        hasWinningOpportunity,
        onNotification,
        PLAYERS,
        WIN_LINES
    };

})();
