/*
 * audio.js
 * Purpose: Annoying audio - background music and reactive sound effects
 * Dependencies: None
 * 
 * WORST-UX PRINCIPLE: Audio is on by default, reacts to gameplay, slightly too loud.
 */

(function() {
    'use strict';

    let audioContext = null;
    let volume = 0.75;
    let musicMuted = false;
    let musicGain = null;
    let musicPlaying = false;
    let distortionNode = null;

    const NOTE_FREQUENCIES = {
        'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00,
        'A4': 440.00, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25
    };

    function initAudio() {
        if (audioContext) return;
        
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        musicGain = audioContext.createGain();
        musicGain.gain.value = volume * 0.3;
        musicGain.connect(audioContext.destination);
    }

    function playTone(frequency, duration, type = 'sine', gainValue = 0.3) {
        if (!audioContext) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        
        gainNode.gain.value = gainValue * volume;
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    }

    function playChord(frequencies, duration, type = 'sine') {
        frequencies.forEach(freq => {
            playTone(freq, duration, type, 0.15);
        });
    }

    const backgroundMelody = [
        { note: 'C4', duration: 0.3 },
        { note: 'E4', duration: 0.3 },
        { note: 'G4', duration: 0.3 },
        { note: 'C5', duration: 0.6 },
        { note: 'B4', duration: 0.3 },
        { note: 'G4', duration: 0.3 },
        { note: 'E4', duration: 0.3 },
        { note: 'C4', duration: 0.6 },
        { note: 'D4', duration: 0.3 },
        { note: 'F4', duration: 0.3 },
        { note: 'A4', duration: 0.3 },
        { note: 'D5', duration: 0.6 },
        { note: 'C5', duration: 0.3 },
        { note: 'A4', duration: 0.3 },
        { note: 'F4', duration: 0.3 },
        { note: 'D4', duration: 0.6 }
    ];

    let melodyIndex = 0;
    let musicInterval = null;

    function startBackgroundMusic() {
        if (musicPlaying || musicMuted) return;
        
        initAudio();
        musicPlaying = true;
        
        const playNextNote = () => {
            if (musicMuted || !musicPlaying) return;
            
            const note = backgroundMelody[melodyIndex];
            const freq = NOTE_FREQUENCIES[note.note];
            
            if (freq) {
                playTone(freq, note.duration, 'square', 0.1);
                
                // Add occasional dissonant harmony
                if (Math.random() < 0.3) {
                    playTone(freq * 1.02, note.duration, 'sine', 0.05);
                }
            }
            
            melodyIndex = (melodyIndex + 1) % backgroundMelody.length;
        };
        
        playNextNote();
        musicInterval = setInterval(playNextNote, 400);
    }

    function stopBackgroundMusic() {
        musicPlaying = false;
        if (musicInterval) {
            clearInterval(musicInterval);
            musicInterval = null;
        }
    }

    function playMoveSound(player, cellIndex) {
        initAudio();
        
        // Different sounds for X and O
        const baseFreq = player === 'X' ? 300 : 250;
        const variation = (cellIndex % 3) * 50;
        
        playTone(baseFreq + variation, 0.15, 'sine', 0.2);
        playTone(baseFreq + variation * 1.5, 0.1, 'triangle', 0.1);
    }

    function playCPUMoveSound() {
        initAudio();
        
        // Smug CPU sound
        playTone(400, 0.1, 'sine', 0.2);
        setTimeout(() => playTone(500, 0.15, 'sine', 0.25), 80);
        setTimeout(() => playTone(600, 0.2, 'triangle', 0.15), 160);
    }

    function playGameEndSound(result) {
        initAudio();
        
        switch(result) {
            case 'win':
                // Triumphant but off-key
                playTone(523, 0.2, 'square', 0.3);
                setTimeout(() => playTone(659, 0.2, 'square', 0.3), 150);
                setTimeout(() => playTone(784, 0.3, 'sawtooth', 0.35), 300);
                setTimeout(() => playChord([523, 659, 784], 0.5, 'square'), 450);
                break;
                
            case 'lose':
                // Mocking descending sound
                playTone(600, 0.3, 'sawtooth', 0.3);
                setTimeout(() => playTone(500, 0.3, 'sawtooth', 0.3), 200);
                setTimeout(() => playTone(400, 0.4, 'sawtooth', 0.25), 400);
                setTimeout(() => playTone(300, 0.5, 'triangle', 0.2), 600);
                setTimeout(() => playTone(200, 0.6, 'sine', 0.15), 850);
                break;
                
            case 'draw':
                // "Meh" sound
                playTone(400, 0.4, 'sine', 0.2);
                setTimeout(() => playTone(380, 0.6, 'sine', 0.15), 300);
                break;
        }
    }

    function updateMusicMood(gameState) {
        if (!musicPlaying || musicMuted) return;
        
        const { rageLevel, cpuCanWin } = gameState;
        
        // Increase volume and intensity with rage
        if (musicGain) {
            let targetGain = volume * 0.3;
            
            if (rageLevel > 60) {
                targetGain = volume * 0.5;
            } else if (rageLevel > 80) {
                targetGain = volume * 0.7;
            }
            
            musicGain.gain.value = Math.min(targetGain, volume * 0.7);
        }
        
        // Add dissonance at high rage
        if (rageLevel > 70 && Math.random() < 0.4) {
            playTone(150 + Math.random() * 100, 0.2, 'sawtooth', 0.05);
        }
    }

    function setVolume(newVolume) {
        const newValue = newVolume * 100;
        const currentValue = volume * 100;
        
        if (window.RageCaptcha && window.RageCaptcha.needsCaptcha(newValue, currentValue)) {
            window.RageCaptcha.showCaptcha(() => {
                volume = Math.max(0, Math.min(1, newVolume));
                if (musicGain) {
                    musicGain.gain.value = volume * 0.3;
                }
                const slider = document.getElementById('volume-slider');
                if (slider) slider.value = volume * 100;
            }, 'reduce volume below 20%');
            return;
        }
        
        volume = Math.max(0, Math.min(1, newVolume));
        if (musicGain) {
            musicGain.gain.value = volume * 0.3;
        }
    }

    function toggleMusic(muted) {
        if (muted && window.RageCaptcha) {
            window.RageCaptcha.showCaptcha(() => {
                musicMuted = true;
                stopBackgroundMusic();
                const checkbox = document.getElementById('mute-music');
                if (checkbox) checkbox.checked = true;
            }, 'mute music');
            return;
        }
        
        musicMuted = muted;
        if (muted) {
            stopBackgroundMusic();
        } else {
            initAudio();
            if (audioContext && audioContext.state === 'suspended') {
                audioContext.resume();
            }
            startBackgroundMusic();
        }
    }

    // Start music on user interaction
    function startOnInteraction() {
        const startMusic = () => {
            initAudio();
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
            startBackgroundMusic();
            document.removeEventListener('click', startMusic);
            document.removeEventListener('keydown', startMusic);
            document.removeEventListener('touchstart', startMusic);
        };
        
        document.addEventListener('click', startMusic);
        document.addEventListener('keydown', startMusic);
        document.addEventListener('touchstart', startMusic);
    }

    // Game event subscription
    if (window.RageT3) {
        window.RageT3.onNotification((event, data, gameState) => {
            switch(event) {
                case 'move':
                    if (gameState.mode === 'cpu' && data.nextPlayer === 'O') {
                        // Player made a move
                        playMoveSound('X', data.index || 0);
                    } else if (gameState.mode === 'cpu' && data.nextPlayer === 'X') {
                        // CPU made a move
                        playCPUMoveSound();
                    } else {
                        // Two player mode
                        const prevPlayer = data.nextPlayer === 'X' ? 'O' : 'X';
                        playMoveSound(prevPlayer, data.index || 0);
                    }
                    
                    // Update mood based on game state
                    updateMusicMood({
                        rageLevel: window.RageUI ? window.RageUI.getRageLevel() : 0,
                        cpuCanWin: window.RageT3.canPlayerWin('O')
                    });
                    break;
                    
                case 'gameEnd':
                    let result = 'draw';
                    if (data.winner) {
                        if (gameState.mode === 'cpu') {
                            result = data.winner === 'X' ? 'win' : 'lose';
                        } else {
                            result = data.winner === 'X' ? 'win' : 'lose';
                        }
                    }
                    playGameEndSound(result);
                    break;
            }
        });
    }

    startOnInteraction();

    window.RageAudio = {
        setVolume,
        toggleMusic,
        playMoveSound,
        playGameEndSound,
        updateMusicMood
    };

})();
