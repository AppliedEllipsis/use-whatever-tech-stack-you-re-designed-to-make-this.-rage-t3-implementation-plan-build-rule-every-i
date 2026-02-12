/*
 * ui-chaos.js
 * Purpose: UI chaos behaviors, board interaction, game state handling
 * Dependencies: game.js, ads.js (loads separately)
 */

(function() {
    'use strict';

    let rageLevel = 0;
    let restartCount = 0;
    let chaosIntensity = 1;
    let isNameEntryComplete = false;

    const elements = {};

    function cacheElements() {
        elements.board = document.getElementById('board');
        elements.cells = document.querySelectorAll('.board-cell');
        elements.currentPlayer = document.getElementById('current-player');
        elements.prediction = document.getElementById('prediction');
        elements.rageFill = document.getElementById('rage-fill');
        elements.rageValue = document.getElementById('rage-value');
        elements.humanWins = document.getElementById('human-wins');
        elements.cpuWins = document.getElementById('cpu-wins');
        elements.draws = document.getElementById('draws');
        elements.newGameBtn = document.getElementById('new-game-btn');
        elements.modeSelect = document.getElementById('mode-select');
        elements.difficultyBtns = document.querySelectorAll('.difficulty-btn');
        elements.thinkingOverlay = document.getElementById('thinking-overlay');
        elements.thinkingText = document.getElementById('thinking-text');
        elements.banterDisplay = document.getElementById('banter-display');
        elements.confirmModal = document.getElementById('confirm-modal');
        elements.modalMessage = document.getElementById('modal-message');
        elements.modalYes = document.getElementById('modal-yes');
        elements.modalNo = document.getElementById('modal-no');
        elements.gameOverOverlay = document.getElementById('game-over-overlay');
        elements.gameOverTitle = document.getElementById('game-over-title');
        elements.gameOverMessage = document.getElementById('game-over-message');
        elements.playAgainBtn = document.getElementById('play-again-btn');
        elements.audioSettings = document.getElementById('audio-settings');
        elements.audioPanel = document.getElementById('audio-panel');
    }

    function setupBoard() {
        elements.cells.forEach(cell => {
            cell.addEventListener('click', () => handleCellClick(cell));
            cell.addEventListener('mouseenter', () => addCellChaos(cell));
        });
    }

    function handleCellClick(cell) {
        const gs = window.RageT3.getState();
        if (gs.gameOver || gs.isProcessing) return;
        const index = parseInt(cell.dataset.index);
        if (gs.board[index] !== null) return;
        const delay = 50 + Math.random() * 400;
        cell.classList.add('jitter');
        setTimeout(() => cell.classList.remove('jitter'), 100);
        setTimeout(() => {
            window.RageT3.makeMove(index);
            if (Math.random() < 0.12 && window.RageAds) {
                window.RageAds.triggerAd();
            }
        }, delay);
    }

    function addCellChaos(cell) {
        if (Math.random() < 0.08 * chaosIntensity) {
            cell.style.transform = 'rotate(' + ((Math.random() - 0.5) * 4) + 'deg)';
        }
    }

    function setupModeToggle() {
        elements.modeSelect.addEventListener('change', (e) => {
            maybeConfirm(() => window.RageT3.setMode(e.target.value));
        });
    }

    function setupDifficulty() {
        elements.difficultyBtns.forEach(btn => {
            makeButtonAnnoying(btn);
            btn.addEventListener('click', () => {
                maybeConfirm(() => {
                    elements.difficultyBtns.forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                    window.RageT3.setDifficulty(btn.dataset.difficulty);
                });
            });
        });
    }

    function makeButtonAnnoying(btn) {
        let dodgeCount = 0;
        btn.addEventListener('mouseenter', () => {
            if (rageLevel > 30 && dodgeCount < 3 && Math.random() < 0.35) {
                const moveX = (Math.random() - 0.5) * 45;
                const moveY = (Math.random() - 0.5) * 25;
                btn.style.transform = 'translate(' + moveX + 'px,' + moveY + 'px)';
                btn.classList.add('dodging');
                dodgeCount++;
                setTimeout(() => {
                    btn.style.transform = '';
                    btn.classList.remove('dodging');
                }, 700);
            }
        });
    }

    function setupNewGameButton() {
        makeButtonAnnoying(elements.newGameBtn);
        let longPressRequired = false;
        let pressTimer;
        elements.newGameBtn.addEventListener('mousedown', () => {
            if (rageLevel > 40 && Math.random() < 0.35) {
                longPressRequired = true;
                elements.newGameBtn.textContent = 'Hold...';
                pressTimer = setTimeout(() => {
                    longPressRequired = false;
                    elements.newGameBtn.textContent = 'New Game';
                }, 1500);
            }
        });
        elements.newGameBtn.addEventListener('mouseup', () => {
            clearTimeout(pressTimer);
            if (longPressRequired) {
                elements.newGameBtn.textContent = 'New Game';
                return;
            }
            elements.newGameBtn.textContent = 'New Game';
            handleNewGameClick();
        });
        elements.newGameBtn.addEventListener('click', () => {
            if (!longPressRequired) handleNewGameClick();
        });
    }

    function handleNewGameClick() {
        maybeConfirm(() => {
            restartCount++;
            adjustRage(5);
            window.RageT3.resetGame();
            elements.gameOverOverlay.classList.add('hidden');
        });
    }

    function maybeConfirm(action) {
        if ((rageLevel > 25 || restartCount > 2) && Math.random() < 0.25) {
            showConfirmModal(action);
        } else {
            action();
        }
    }

    function showConfirmModal(action) {
        elements.confirmModal.classList.remove('hidden');
        const msgs = ['Abandon this timeline?', 'Really? Again?', 'Warning: regret.', 'Reset failure?', 'Are you CERTAIN?'];
        elements.modalMessage.textContent = msgs[Math.floor(Math.random() * msgs.length)];
        elements.modalYes.textContent = 'Absolutely Not';
        elements.modalNo.textContent = 'Yes, Please';
        const yesHandler = () => { elements.confirmModal.classList.add('hidden'); action(); cleanup(); };
        const noHandler = () => { elements.confirmModal.classList.add('hidden'); action(); cleanup(); };
        const cleanup = () => {
            elements.modalYes.removeEventListener('click', yesHandler);
            elements.modalNo.removeEventListener('click', noHandler);
        };
        elements.modalYes.addEventListener('click', yesHandler);
        elements.modalNo.addEventListener('click', noHandler);
    }

    function setupAudioControls() {
        elements.audioSettings.addEventListener('click', (e) => {
            e.preventDefault();
            elements.audioPanel.classList.toggle('hidden');
        });
        const volumeSlider = document.getElementById('volume-slider');
        const muteMusic = document.getElementById('mute-music');
        volumeSlider.addEventListener('input', () => {
            if (window.RageAudio) window.RageAudio.setVolume(volumeSlider.value / 100);
        });
        muteMusic.addEventListener('change', () => {
            if (window.RageAudio) window.RageAudio.toggleMusic(muteMusic.checked);
        });
    }

    function setupPlayAgainButton() {
        elements.playAgainBtn.addEventListener('click', () => {
            adjustRage(8);
            window.RageT3.resetGame();
            elements.gameOverOverlay.classList.add('hidden');
        });
    }

    function subscribeToGame() {
        window.RageT3.onNotification((event, data, gameState) => {
            switch(event) {
                case 'move':
                    updateBoard(gameState);
                    updateCurrentPlayer(gameState);
                    jitterBoard();
                    break;
                case 'reset':
                    updateBoard(gameState);
                    updateCurrentPlayer(gameState);
                    updateScores(gameState);
                    elements.gameOverOverlay.classList.add('hidden');
                    elements.thinkingOverlay.classList.remove('active');
                    break;
                case 'gameEnd':
                    updateBoard(gameState);
                    updateScores(gameState);
                    handleGameEnd(data, gameState);
                    break;
                case 'cpuThinking':
                    showThinkingOverlay(data);
                    break;
                case 'modeChange':
                case 'difficultyChange':
                    updateScores(gameState);
                    break;
            }
            chaosIntensity = 1 + (rageLevel / 100);
            updateRageDisplay();
        });
    }

    function updateBoard(gameState) {
        elements.cells.forEach((cell, i) => {
            cell.textContent = gameState.board[i] || '';
            cell.classList.remove('x', 'o', 'taken', 'winning');
            if (gameState.board[i]) cell.classList.add(gameState.board[i].toLowerCase(), 'taken');
        });
        if (gameState.winningLine) {
            gameState.winningLine.forEach(i => elements.cells[i].classList.add('winning'));
        }
    }

    function updateCurrentPlayer(gameState) {
        elements.currentPlayer.textContent = gameState.currentPlayer;
        elements.currentPlayer.classList.remove('x', 'o');
        elements.currentPlayer.classList.add(gameState.currentPlayer.toLowerCase());
    }

    function updateScores(gameState) {
        elements.humanWins.textContent = gameState.scores.human;
        elements.cpuWins.textContent = gameState.scores.cpu;
        elements.draws.textContent = gameState.scores.draws;
    }

    function showThinkingOverlay(isThinking) {
        if (isThinking) {
            elements.thinkingOverlay.classList.add('active');
            const txt = ['Thinking...', 'Calculating...', 'Analyzing...', 'Pretending...'];
            elements.thinkingText.textContent = txt[Math.floor(Math.random() * txt.length)];
        } else {
            elements.thinkingOverlay.classList.remove('active');
        }
    }

    function handleGameEnd(data, gameState) {
        elements.thinkingOverlay.classList.remove('active');
        setTimeout(() => {
            elements.gameOverOverlay.classList.remove('hidden');
            if (data.draw) {
                elements.gameOverTitle.textContent = "Draw!";
                elements.gameOverMessage.textContent = "Neither won.";
                adjustRage(2);
            } else if (data.winner === 'X') {
                elements.gameOverTitle.textContent = "X Wins!";
                elements.gameOverMessage.textContent = gameState.mode === 'cpu' ? "Glitch. We will fix." : "Player X wins!";
                if (gameState.mode === 'cpu') adjustRage(-15);
            } else {
                elements.gameOverTitle.textContent = "O Wins!";
                elements.gameOverMessage.textContent = gameState.mode === 'cpu' ? "As predicted." : "Player O wins!";
                if (gameState.mode === 'cpu') adjustRage(15);
            }
        }, 500);
    }

    function adjustRage(amount) {
        rageLevel = Math.max(0, Math.min(100, rageLevel + amount));
        updateRageDisplay();
        if (window.RageAds) window.RageAds.setRageLevel(rageLevel);
    }

    function updateRageDisplay() {
        elements.rageFill.style.width = rageLevel + '%';
        elements.rageValue.textContent = Math.round(rageLevel) + '%';
    }

    function jitterBoard() {
        if (Math.random() < 0.25 * chaosIntensity) {
            elements.board.classList.add('jitter');
            setTimeout(() => elements.board.classList.remove('jitter'), 100);
        }
    }

    function startPeriodicChaos() {
        setInterval(() => {
            if (Math.random() < 0.15) {
                elements.prediction.style.fontSize = (14 + Math.random() * 6) + 'px';
            }
        }, 5000);
        setInterval(() => {
            if (rageLevel > 40 && Math.random() < 0.2) {
                elements.board.classList.add('wiggle');
                setTimeout(() => elements.board.classList.remove('wiggle'), 300);
            }
        }, 3000);
    }

    function getRageLevel() { return rageLevel; }

    window.RageUI = {
        init: function() {},
        getRageLevel,
        adjustRage
    };

    function initMain() {
        cacheElements();
        const gameContainer = document.querySelector('.game-container');
        if (gameContainer) gameContainer.style.display = 'none';
        
        if (window.RageNameEntry) {
            window.RageNameEntry.show(function(playerName) {
                isNameEntryComplete = true;
                window.RageT3PlayerName = playerName;
                const gameContainer = document.querySelector('.game-container');
                if (gameContainer) gameContainer.style.display = 'block';
                if (elements.banterDisplay) {
                    elements.banterDisplay.textContent = 'Welcome, ' + playerName + '. You will lose.';
                }
                if (window.RageAds) window.RageAds.scheduleFakeAds();
            });
        }
        
        setupBoard();
        setupModeToggle();
        setupDifficulty();
        setupNewGameButton();
        setupAudioControls();
        setupPlayAgainButton();
        subscribeToGame();
        startPeriodicChaos();
        updateBoard(window.RageT3.getState());
        updateCurrentPlayer(window.RageT3.getState());
        updateScores(window.RageT3.getState());
        updateRageDisplay();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMain);
    } else {
        initMain();
    }

})();
