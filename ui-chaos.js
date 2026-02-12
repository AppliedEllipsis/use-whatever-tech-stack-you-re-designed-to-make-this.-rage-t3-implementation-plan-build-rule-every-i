/*
 * ui-chaos.js
 * Bad UX - name entry torture, fake ads, chaos
 */

(function() {
    'use strict';

    let rageLevel = 0;
    let restartCount = 0;
    let chaosIntensity = 1;
    let isNameEntryComplete = false;
    let selectedSlot = -1;

    const elements = {};
    let activeAds = [];
    let realCloseButtons = [];

    const FAKE_ADS = [
        {t:"CONGLATURATION!!!",b:"You are our 1,000,000th visitor!",i:"WINNER",k:"CLAIM"},
        {t:"47 VIRUSES FOUND!",b:"Download FREE antivirus now!",i:"VIRUS",k:"DL"},
        {t:"Hot Singles Nearby",b:"They want to play games!",i:"LOVE",k:"FIND"},
        {t:"Lose Weight FAST",b:"Doctors HATE this trick!",i:"DIET",k:"MORE"},
        {t:"WON $1,000,000!",b:"Nigerian Prince shares fortune!",i:"CASH",k:"GET"},
        {t:"FATAL ERROR 404",b:"Game crashing! Fix now!",i:"ERR",k:"FIX"},
        {t:"Warranty Expired",b:"Renew now to continue!",i:"WARN",k:"PAY"},
        {t:"FREE Bitcoin!",b:"Mine crypto while playing!",i:"BTC",k:"MINE"},
        {t:"Your IQ is 180+!",b:"Prove genius (needs phone)",i:"IQ",k:"PROVE"},
        {t:"Local Mom Trick",b:"Earn $8,473/day!",i:"$$$",k:"RICH"},
        {t:"SLOW COMPUTER",b:"Download optimizer NOW!",i:"SLOW",k:"FAST"},
        {t:"100th VISITOR!",b:"Spin wheel for prizes!",i:"SPIN",k:"GO"},
        {t:"Meeting Hot Girls",b:"3 miles! Play together!",i:"GIRL",k:"MEET"},
        {t:"BROWSER HIJACKED",b:"Scan now for FREE!",i:"SCAN",k:"OK"},
        {t:"SECRET Cheat",b:"Gamers HATE this!",i:"CHEAT",k:"SEE"},
        {t:"Tinder 4 Gamers",b:"Find your Player 2!",i:"<3",k:"LOVE"},
        {t:"FREE V-Bucks!",b:"No survey! Just click!",i:"VB",k:"GET"},
        {t:"Account At Risk",b:"Suspicious Nigeria login!",i:"LOCK",k:"SEC"},
        {t:"Flash Required",b:"Install safe Flash Player",i:"ZAP",k:"INST"},
        {t:"FREE PS5!",b:"Pay $899 shipping!",i:"PS5",k:"CLM"},
        {t:"IP EXPOSED",b:"Hackers see you! Buy VPN!",i:"VPN",k:"HIDE"},
        {t:"Memory Full",b:"Clear 47GB junk now!",i:"MEM",k:"CLR"},
        {t:"Better TTT",b:"Try NEW version +MORE ads!",i:"+",k:"UP"},
        {t:"Win iPhone 15!",b:"Answer 847 questions!",i:"PHONE",k:"START"},
        {t:"Lucky Day!",b:"Click monkey 3 times!",i:"MONKEY",k:"CLK"},
        {t:"Subscription!",b:"Pay $29.99 or lose!",i:"PAY",k:"SUB"},
        {t:"Accept Cookies?",b:"Accept all 847 cookies?",i:"COOKIE",k:"OK"}
    ];

    const AD_TYPES = ['popup','overlay','countdown','chain','crawling'];
    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ_';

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
        elements.boardContainer = document.getElementById('board-container');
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

    function addNameEntryStyles() {
        if (document.getElementById('name-entry-styles')) return;
        const style = document.createElement('style');
        style.id = 'name-entry-styles';
        style.textContent = `
.name-entry-overlay{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(10,0,20,0.99);z-index:9999;display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box;}
.name-entry-box{background:linear-gradient(135deg,#1a0a2e,#2d1b4e);border:3px solid #ff0066;border-radius:15px;padding:15px;text-align:center;max-width:100%;max-height:100vh;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;}
.name-entry-box h2{font-size:1.3rem;color:#ff0066;margin:0 0 5px 0;text-shadow:0 0 10px #ff0066;}
.name-entry-box .subtitle{font-size:0.8rem;color:#00ff99;margin:0 0 8px 0;}
.name-display{font-size:1.8rem;font-weight:bold;letter-spacing:8px;margin:8px 0;color:#00ff99;text-shadow:0 0 10px #00ff99;}
.slot-buttons{display:flex;justify-content:center;gap:8px;margin:8px 0;flex-wrap:wrap;}
.slot-btn{padding:8px 12px;font-size:0.9rem;font-weight:bold;cursor:pointer;background:#333;border:2px solid #666;border-radius:8px;color:#fff;transition:all 0.2s;}
.slot-btn.active{background:#ff0066;border-color:#ffff00;box-shadow:0 0 15px #ff0066;}
.slot-btn:hover{background:#555;}
.letter-picker{display:none;flex-direction:column;align-items:center;gap:10px;background:rgba(0,0,0,0.4);padding:15px;border-radius:10px;margin:8px 0;}
.letter-picker.active{display:flex;}
.letter-display{font-size:3rem;font-weight:bold;color:#ffff00;min-width:60px;text-shadow:0 0 15px #ffff00;}
.slider-container{display:flex;align-items:center;gap:10px;}
.letter-slider{width:150px;height:30px;-webkit-appearance:none;appearance:none;background:linear-gradient(to top,#ff0066,#00ff99);border-radius:15px;outline:none;writing-mode:vertical-lr;direction:rtl;}
.letter-slider::-webkit-slider-thumb{-webkit-appearance:none;width:25px;height:25px;background:#ffff00;border-radius:50%;cursor:pointer;border:2px solid #333;}
.slider-up-btn,.slider-down-btn{padding:10px 15px;font-size:1.2rem;font-weight:bold;cursor:pointer;background:#00ff99;border:2px solid #333;border-radius:8px;}
.slider-up-btn:hover,.slider-down-btn:hover{background:#ff0066;}
.slider-up-btn:disabled,.slider-down-btn:disabled{opacity:0.3;cursor:not-allowed;}
.chaos-keyboard{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;max-width:280px;margin:8px auto;}
.kb-key{padding:6px;font-size:0.75rem;font-weight:bold;cursor:pointer;background:linear-gradient(135deg,#ff0066,#cc0052);border:1px solid #ffff00;border-radius:4px;color:#fff;}
.kb-key:hover{transform:scale(1.1);background:#ffff00;color:#333;}
.action-buttons-area{display:flex;justify-content:center;gap:15px;margin-top:10px;flex-wrap:wrap;}
.troll-btn{padding:10px 20px;font-weight:bold;border:3px solid;border-radius:10px;cursor:pointer;transition:all 0.2s;position:relative;}
.btn-submit{background:#00ff99;border-color:#ffff00;color:#333;}
.btn-reset{background:#ff0066;border-color:#ffff00;color:#fff;}
.troll-btn:hover{transform:scale(1.05);}
.tiny-text{font-size:0.5rem;font-weight:normal;opacity:0.5;display:block;}
.main-text{font-size:0.7rem;font-weight:bold;}
.confusing-text sub{font-size:0.4rem;}
.confusing-text sup{font-size:0.35rem;}
.hint-text{font-size:0.65rem;color:#aaa;margin:5px 0;opacity:0.7;}
body.no-scroll{overflow:hidden;}
@media(max-height:600px){.name-entry-box{padding:10px;}.name-entry-box h2{font-size:1rem;}.name-display{font-size:1.4rem;}.letter-display{font-size:2rem;}.kb-key{padding:4px;font-size:0.65rem;}.slot-btn{padding:5px 8px;font-size:0.75rem;}}
`;
        document.head.appendChild(style);
    }

    function showNameEntryOverlay() {
        addNameEntryStyles();
        document.body.classList.add('no-scroll');
        const overlay = document.createElement('div');
        overlay.id = 'name-entry-overlay';
        overlay.className = 'name-entry-overlay';
        overlay.innerHTML = '<div class="name-entry-box">' +
            '<h2 class="chaos-text">WELCOME TO RAGE T3</h2>' +
            '<p class="subtitle chaos-text">Click slot, then pick letter. Good luck.</p>' +
            '<div class="name-display" id="name-display">_ _ _ _ _ _</div>' +
            '<div class="slot-buttons" id="slot-buttons"></div>' +
            '<div class="letter-picker" id="letter-picker">' +
            '  <div class="letter-display" id="current-letter">_</div>' +
            '  <div class="slider-container">' +
            '    <button class="slider-up-btn" id="up-btn">UP</button>' +
            '    <input type="range" class="letter-slider" id="letter-slider" min="0" max="26" value="0">' +
            '    <button class="slider-down-btn" id="down-btn" disabled>DOWN</button>' +
            '  </div>' +
            '  <div class="chaos-keyboard" id="chaos-keyboard"></div>' +
            '</div>' +
            '<div class="action-buttons-area" id="action-buttons"></div>' +
            '<p class="hint-text">Slider only goes UP. Hit RESET to go back. Keyboard shuffles each click.</p>' +
            '</div>';
        document.body.appendChild(overlay);
        setupNameEntry();
    }

    function shuffleArray(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function setupNameEntry() {
        const playerName = ['','','','','',''];
        let currentSlot = -1;
        let sliderValue = 0;
        let isFirstKeyboard = true;
        const keyboard = document.getElementById('chaos-keyboard');
        const slotButtons = document.getElementById('slot-buttons');
        const letterPicker = document.getElementById('letter-picker');
        const nameDisplay = document.getElementById('name-display');
        const currentLetterEl = document.getElementById('current-letter');
        const slider = document.getElementById('letter-slider');
        const upBtn = document.getElementById('up-btn');
        const downBtn = document.getElementById('down-btn');
        const actionButtons = document.getElementById('action-buttons');
        
        for (let i = 0; i < 6; i++) {
            const btn = document.createElement('button');
            btn.className = 'slot-btn';
            btn.textContent = 'Slot ' + (i + 1) + ': _';
            btn.dataset.slot = i;
            btn.addEventListener('click', () => {
                currentSlot = i;
                document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                letterPicker.classList.add('active');
                renderKeyboard();
                updateLetterDisplay();
            });
            slotButtons.appendChild(btn);
        }
        
        function renderKeyboard() {
            keyboard.innerHTML = '';
            let letters;
            if (isFirstKeyboard) {
                letters = 'QWERTYUIOPASDFGHJKLZXCVBNM_'.split('');
                isFirstKeyboard = false;
            } else {
                letters = shuffleArray(ALPHABET.split(''));
            }
            letters.forEach(letter => {
                const key = document.createElement('button');
                key.className = 'kb-key';
                key.textContent = letter === '_' ? '_' : letter;
                key.addEventListener('click', () => {
                    if (currentSlot < 0) return;
                    playerName[currentSlot] = letter;
                    updateSlotButtons();
                    updateNameDisplay();
                    checkComplete();
                    renderKeyboard();
                });
                keyboard.appendChild(key);
            });
        }
        renderKeyboard();
        
        function updateLetterDisplay() {
            const letter = ALPHABET[sliderValue];
            currentLetterEl.textContent = letter === '_' ? '_' : letter;
        }
        
        function updateSlotButtons() {
            document.querySelectorAll('.slot-btn').forEach((btn, i) => {
                btn.textContent = 'Slot ' + (i + 1) + ': ' + (playerName[i] || '_');
            });
        }
        
        function updateNameDisplay() {
            nameDisplay.textContent = playerName.map(l => l || '_').join(' ');
        }
        
        function checkComplete() {
            const filled = playerName.filter(l => l && l !== '_').length;
            renderActionButtons(filled >= 3);
        }
        
        slider.addEventListener('input', (e) => {
            const newVal = parseInt(e.target.value);
            if (newVal < sliderValue) {
                e.target.value = sliderValue;
                return;
            }
            sliderValue = newVal;
            downBtn.disabled = sliderValue === 0;
            updateLetterDisplay();
        });
        
        upBtn.addEventListener('click', () => {
            if (sliderValue < 26) {
                sliderValue++;
                slider.value = sliderValue;
                downBtn.disabled = false;
                updateLetterDisplay();
            }
        });
        
        downBtn.addEventListener('click', () => {
            adjustRage(2);
            alert('DOWN button is disabled! Use RESET to go back!');
        });
        
        function renderActionButtons(canStart) {
            actionButtons.innerHTML = '';
            const shuffle = Math.random() < 0.5;
            const btns = [];
            
            const submitBtn = document.createElement('button');
            submitBtn.className = 'troll-btn ' + (shuffle ? 'btn-reset' : 'btn-submit');
            submitBtn.disabled = !canStart;
            const submitMainText = ['RESET', 'SUBMIT', 'START', 'BEGIN', 'ENTER', 'GO'][Math.floor(Math.random() * 6)];
            const submitTinyText = ['definitely not', 'absolutely', 'totally NOT', 'seriously', 'actually', 'surely'][Math.floor(Math.random() * 6)];
            const submitSubText = ['the submit button', 'to start game', 'confirm entry', 'proceed', 'continue', 'begin'];
            submitBtn.innerHTML = '<span class="tiny-text">' + submitTinyText + '</span>' +
                '<span class="main-text">' + submitMainText + '</span>' +
                '<span class="confusing-text">' + submitSubText[Math.floor(Math.random() * submitSubText.length)] + 
                '<sup>' + (Math.random() < 0.5 ? '(not reset)' : '(click me)') + '</sup></span>';
            submitBtn.addEventListener('click', () => {
                if (!canStart) return;
                isNameEntryComplete = true;
                document.getElementById('name-entry-overlay').remove();
                document.body.classList.remove('no-scroll');
                const gameContainer = document.querySelector('.game-container');
                if (gameContainer) gameContainer.style.display = 'block';
                window.RageT3PlayerName = playerName.filter(l => l && l !== '_').join('');
                elements.banterDisplay.textContent = 'Welcome, ' + window.RageT3PlayerName + '. You will lose.';
                scheduleFakeAds();
            });
            btns.push(submitBtn);
            
            const resetBtn = document.createElement('button');
            resetBtn.className = 'troll-btn ' + (shuffle ? 'btn-submit' : 'btn-reset');
            const resetMainText = ['SUBMIT', 'CONFIRM', 'START', 'ACCEPT', 'CONTINUE', 'PROCEED'][Math.floor(Math.random() * 6)];
            const resetTinyText = ['NOT', 'DO NOT', 'NEVER', 'ABSOLUTELY NOT', 'DO NOT CLICK', 'WARNING:'][Math.floor(Math.random() * 6)];
            const resetSubText = ['reset name', 'clear all', 'erase input', 'start over', 'delete', 'reset'];
            resetBtn.innerHTML = '<span class="tiny-text">' + resetTinyText + '</span>' +
                '<span class="main-text">' + resetMainText + '</span>' +
                '<span class="confusing-text">' + resetSubText[Math.floor(Math.random() * resetSubText.length)] +
                '<sub>' + (Math.random() < 0.5 ? '(this resets)' : '(eraser)') + '</sub></span>';
            resetBtn.addEventListener('click', () => {
                for (let i = 0; i < 6; i++) playerName[i] = '';
                sliderValue = 0;
                slider.value = 0;
                currentSlot = -1;
                letterPicker.classList.remove('active');
                document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('active'));
                updateSlotButtons();
                updateNameDisplay();
                updateLetterDisplay();
                checkComplete();
                adjustRage(3);
            });
            btns.push(resetBtn);
            
            if (shuffle) btns.reverse();
            btns.forEach(b => actionButtons.appendChild(b));
        }
        
        renderActionButtons(false);
    }

    function spawnFakeAd(type) {
        if (activeAds.length >= 5) return;
        const adType = type || AD_TYPES[Math.floor(Math.random() * AD_TYPES.length)];
        switch(adType) {
            case 'overlay': spawnOverlayAd(); break;
            case 'countdown': spawnCountdownAd(); break;
            case 'chain': spawnChainAd(); break;
            case 'crawling': spawnCrawlingAd(); break;
            default: spawnPopupAd(); break;
        }
    }

    function spawnPopupAd() {
        const ad = FAKE_ADS[Math.floor(Math.random() * FAKE_ADS.length)];
        const popup = document.createElement('div');
        popup.className = 'fake-ad-popup';
        popup.innerHTML = '<div class="fake-ad-header"><span>ADVERTISEMENT</span>' +
            '<button class="fake-ad-fake-close">X</button></div>' +
            '<div class="fake-ad-content"><h3>' + ad.t + '</h3>' +
            '<div class="fake-ad-image">' + ad.i + '</div>' +
            '<p>' + ad.b + '</p><button class="fake-ad-action">' + ad.k + '</button></div>';
        const maxX = window.innerWidth - 300;
        const maxY = window.innerHeight - 280;
        popup.style.left = Math.max(10, Math.random() * maxX) + 'px';
        popup.style.top = Math.max(10, Math.random() * maxY) + 'px';
        document.body.appendChild(popup);
        activeAds.push(popup);
        const closeBtn = createRealCloseButton(popup);
        popup.querySelector('.fake-ad-fake-close').addEventListener('click', () => {
            popup.style.left = Math.max(10, Math.random() * maxX) + 'px';
            popup.style.top = Math.max(10, Math.random() * maxY) + 'px';
            closeBtn.remove();
            realCloseButtons = realCloseButtons.filter(b => b !== closeBtn);
            createRealCloseButton(popup);
            adjustRage(2);
        });
        popup.querySelector('.fake-ad-action').addEventListener('click', () => {
            adjustRage(3);
            setTimeout(() => spawnFakeAd('popup'), 100);
        });
        adjustRage(1);
    }

    function spawnOverlayAd() {
        const ad = FAKE_ADS[Math.floor(Math.random() * FAKE_ADS.length)];
        const overlay = document.createElement('div');
        overlay.className = 'fake-ad-overlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:6000;display:flex;align-items:center;justify-content:center;pointer-events:none;';
        overlay.innerHTML = '<div style="background:white;padding:25px;border-radius:15px;text-align:center;max-width:280px;border:4px solid #ff0066;color:#333;pointer-events:auto;">' +
            '<h3 style="color:#ff0066;margin:0;">' + ad.t + '</h3>' +
            '<div style="font-size:1.5rem;margin:8px;">' + ad.i + '</div>' +
            '<p style="margin:8px 0;">' + ad.b + '</p>' +
            '<button class="overlay-dismiss" style="background:#00ff99;border:none;padding:8px 20px;border-radius:8px;font-weight:bold;cursor:pointer;">DISMISS</button>' +
            '</div>';
        overlay.querySelector('.overlay-dismiss').addEventListener('click', () => {
            overlay.remove();
            activeAds = activeAds.filter(a => a !== overlay);
            adjustRage(5);
            setTimeout(() => spawnFakeAd('popup'), 300);
        });
        document.body.appendChild(overlay);
        activeAds.push(overlay);
        createRealCloseButton(overlay.querySelector('div'));
        adjustRage(3);
    }

    function spawnCountdownAd() {
        const ad = FAKE_ADS[Math.floor(Math.random() * FAKE_ADS.length)];
        const popup = document.createElement('div');
        popup.className = 'fake-ad-popup countdown-ad';
        popup.innerHTML = '<div class="fake-ad-header"><span>WAIT FOR IT</span></div>' +
            '<div class="fake-ad-content"><h3>' + ad.t + '</h3>' +
            '<div class="fake-ad-image">' + ad.i + '</div><p>' + ad.b + '</p>' +
            '<div class="countdown-timer">SKIP IN 8</div></div>';
        const timerEl = popup.querySelector('.countdown-timer');
        timerEl.style.cssText = 'font-size:1.5rem;font-weight:bold;color:#ff0066;margin-top:10px;background:#ffff00;padding:8px;border-radius:8px;';
        const maxX = window.innerWidth - 300;
        const maxY = window.innerHeight - 280;
        popup.style.left = Math.max(10, Math.random() * maxX) + 'px';
        popup.style.top = Math.max(10, Math.random() * maxY) + 'px';
        document.body.appendChild(popup);
        activeAds.push(popup);
        let countdown = 8;
        const interval = setInterval(() => {
            countdown--;
            timerEl.textContent = 'SKIP IN ' + countdown;
            if (countdown <= 0) {
                clearInterval(interval);
                timerEl.textContent = 'CLICK X';
                timerEl.style.background = '#00ff99';
                createRealCloseButton(popup);
            }
        }, 1000);
        adjustRage(2);
    }

    function spawnChainAd() {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const ad = FAKE_ADS[Math.floor(Math.random() * FAKE_ADS.length)];
                const popup = document.createElement('div');
                popup.className = 'fake-ad-popup';
                popup.innerHTML = '<div class="fake-ad-header"><span>AD ' + (i+1) + '/3</span></div>' +
                    '<div class="fake-ad-content"><h3>' + ad.t + '</h3><div class="fake-ad-image">' + ad.i + '</div></div>';
                popup.style.left = (30 + i * 60) + 'px';
                popup.style.top = (30 + i * 40) + 'px';
                document.body.appendChild(popup);
                activeAds.push(popup);
                createRealCloseButton(popup);
            }, i * 200);
        }
        adjustRage(3);
    }

    function spawnCrawlingAd() {
        const ad = FAKE_ADS[Math.floor(Math.random() * FAKE_ADS.length)];
        const crawler = document.createElement('div');
        crawler.className = 'crawling-ad';
        crawler.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:linear-gradient(90deg,#ff0066,#ffff00,#00ff99);padding:10px;z-index:5500;font-weight:bold;color:#fff;white-space:nowrap;overflow:hidden;font-size:0.9rem;';
        crawler.innerHTML = '<span style="display:inline-block;animation:crawl 12s linear;">*** ' + ad.t + ' - ' + ad.b + ' *** </span>';
        if (!document.getElementById('crawl-style')) {
            const s = document.createElement('style');
            s.id = 'crawl-style';
            s.textContent = '@keyframes crawl{from{transform:translateX(100vw);}to{transform:translateX(-200%);}}';
            document.head.appendChild(s);
        }
        document.body.appendChild(crawler);
        activeAds.push(crawler);
        setTimeout(() => {
            crawler.remove();
            activeAds = activeAds.filter(a => a !== crawler);
        }, 12000);
        adjustRage(1);
    }

    function createRealCloseButton(targetAd) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'fake-ad-real-close';
        closeBtn.innerHTML = 'X';
        
        const adRect = targetAd.getBoundingClientRect();
        const positions = [
            { x: adRect.left - 35, y: adRect.top - 15 },
            { x: adRect.right + 5, y: adRect.top - 15 },
            { x: adRect.left - 35, y: adRect.bottom - 15 },
            { x: adRect.right + 5, y: adRect.bottom - 15 },
            { x: adRect.left + 10, y: adRect.top - 35 },
            { x: adRect.right - 40, y: adRect.bottom + 5 }
        ];
        const pos = positions[Math.floor(Math.random() * positions.length)];
        closeBtn.style.left = Math.max(5, Math.min(window.innerWidth - 40, pos.x)) + 'px';
        closeBtn.style.top = Math.max(5, Math.min(window.innerHeight - 40, pos.y)) + 'px';
        
        closeBtn.addEventListener('click', () => {
            targetAd.remove();
            activeAds = activeAds.filter(a => a !== targetAd);
            closeBtn.remove();
            realCloseButtons = realCloseButtons.filter(b => b !== closeBtn);
        });
        document.body.appendChild(closeBtn);
        realCloseButtons.push(closeBtn);
        return closeBtn;
    }

    function scheduleFakeAds() {
        setTimeout(() => spawnFakeAd(), 5000 + Math.random() * 8000);
        setInterval(() => {
            if (Math.random() < 0.35 + (rageLevel / 200)) spawnFakeAd();
        }, 18000 + Math.random() * 12000);
        setInterval(() => {
            if (Math.random() < 0.25) spawnCrawlingAd();
        }, 30000);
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
            if (Math.random() < 0.12) spawnFakeAd();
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
        const msgs = ['Abandon this timeline?','Really? Again?','Warning: regret.','Reset failure?','Are you CERTAIN?'];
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
            const txt = ['Thinking...','Calculating...','Analyzing...','Pretending...'];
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

    window.RageUI = { init: function(){}, getRageLevel, adjustRage };

    function initMain() {
        cacheElements();
        const gameContainer = document.querySelector('.game-container');
        if (gameContainer) gameContainer.style.display = 'none';
        showNameEntryOverlay();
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
