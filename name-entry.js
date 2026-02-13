/*
 * name-entry.js
 * Purpose: Name entry torture - one random input method per slot, 5+ letters required
 * Dependencies: None
 */

(function() {
    'use strict';

    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ_';
    let playerName = ['','','','','',''];
    let currentSlot = -1;
    let currentMethod = 'increment';
    let letterValues = [0,0,0,0,0,0];
    let isFirstKeyboard = true;
    let selectedKBLetter = '_';
    let onCompleteCallback = null;

    function addStyles() {
        if (document.getElementById('ne-styles')) return;
        const s = document.createElement('style');
        s.id = 'ne-styles';
        s.textContent = '.ne-overlay{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(10,0,20,0.99);z-index:9999;display:flex;align-items:center;justify-content:center;padding:5px;}.ne-box{background:linear-gradient(135deg,#1a0a2e,#2d1b4e);border:3px solid #ff0066;border-radius:12px;padding:10px;text-align:center;max-width:100%;max-height:95vh;overflow:hidden;display:flex;flex-direction:column;}.ne-box h2{font-size:1rem;color:#ff0066;margin:0 0 2px 0;}.ne-box .sub{font-size:0.55rem;color:#00ff99;margin:0 0 4px 0;}.name-disp{font-size:1.2rem;font-weight:bold;letter-spacing:4px;margin:4px 0;color:#00ff99;}.slots{display:flex;justify-content:center;gap:3px;margin:4px 0;}.slot-btn{padding:3px 5px;font-size:0.55rem;font-weight:bold;cursor:pointer;background:#333;border:2px solid #666;border-radius:4px;color:#fff;min-width:40px;}.slot-btn.act{background:#ff0066;border-color:#ffff00;}.slot-btn.done{background:#00aa66;border-color:#00ff99;}.method-info{font-size:0.5rem;color:#aaa;margin:4px 0;}.input-zone{min-height:80px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,0,0,0.3);border-radius:6px;margin:4px 0;padding:6px;}.letter-big{font-size:2rem;font-weight:bold;color:#ffff00;}.kb-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;max-width:200px;width:100%;}.kb-k{padding:3px;font-size:0.55rem;font-weight:bold;cursor:pointer;background:#ff0066;border:1px solid #ffff00;border-radius:2px;color:#fff;}.kb-k:hover{background:#ffff00;color:#333;}.kb-k.sel{background:#00ff99;color:#333;}.slider-row input{width:100px;height:12px;-webkit-appearance:none;background:linear-gradient(to right,#ff0066,#00ff99);border-radius:6px;}.slider-row input::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;background:#ffff00;border-radius:50%;}.inc-row{display:flex;align-items:center;gap:8px;}.inc-btn{padding:6px 12px;font-size:1rem;font-weight:bold;cursor:pointer;background:#00ff99;border:2px solid #333;border-radius:5px;}.inc-btn:hover{background:#ff0066;}.inc-btn:disabled{opacity:0.3;cursor:not-allowed;}.confirm-btn{margin-top:6px;padding:4px 12px;font-size:0.6rem;font-weight:bold;background:#00ff99;border:2px solid #333;border-radius:4px;cursor:pointer;}.btns-area{display:flex;justify-content:center;gap:6px;margin-top:6px;}.troll-btn{padding:5px 10px;font-weight:bold;border:2px solid;border-radius:5px;cursor:pointer;}.troll-btn.sub{background:#00ff99;border-color:#ffff00;color:#333;}.troll-btn.rst{background:#ff0066;border-color:#ffff00;color:#fff;}.troll-btn:disabled{opacity:0.3;cursor:not-allowed;}.tiny{font-size:0.35rem;opacity:0.5;display:block;}.main{font-size:0.55rem;font-weight:bold;}.conf sub{font-size:0.25rem;}.hint{font-size:0.45rem;color:#aaa;margin:2px 0;}';
        document.head.appendChild(s);
    }

    function shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function show(callback) {
        onCompleteCallback = callback;
        addStyles();
        document.body.classList.add('no-scroll');
        const o = document.createElement('div');
        o.id = 'ne-overlay';
        o.className = 'ne-overlay';
        o.innerHTML = '<div class="ne-box">' +
            '<h2>WELCOME TO RAGE T3</h2>' +
            '<p class="sub">Name must be 4+ letters. Each click changes input method!</p>' +
            '<div class="name-disp" id="nd">_ _ _ _ _ _</div>' +
            '<div class="slots" id="slots"></div>' +
            '<div class="method-info" id="method-info">Click a slot to begin</div>' +
            '<div class="input-zone" id="input-zone"></div>' +
            '<p class="hint">Keyboard shuffles. Slider UP only. +/- clicks.</p>' +
            '<div class="btns-area" id="btns-area"></div>' +
            '</div>';
        document.body.appendChild(o);
        renderSlots();
        renderInputZone();
        renderBtns();
    }

    function renderSlots() {
        const sl = document.getElementById('slots');
        sl.innerHTML = '';
        for (let i = 0; i < 6; i++) {
            const b = document.createElement('button');
            b.className = 'slot-btn' + (currentSlot === i ? ' act' : '') + (playerName[i] ? ' done' : '');
            b.textContent = (i + 1) + ':' + (playerName[i] || '_');
            b.onclick = () => selectSlot(i);
            sl.appendChild(b);
        }
    }

    function selectSlot(i) {
        currentSlot = i;
        letterValues[i] = 0;
        selectedKBLetter = '_';
        isFirstKeyboard = true;
        const methods = ['keyboard', 'slider', 'increment'];
        let newMethod;
        do {
            newMethod = methods[Math.floor(Math.random() * methods.length)];
        } while (newMethod === currentMethod && methods.length > 1);
        currentMethod = newMethod;
        renderSlots();
        renderInputZone();
        document.getElementById('method-info').textContent = 'Method: ' + currentMethod.toUpperCase();
    }

    function renderInputZone() {
        const z = document.getElementById('input-zone');
        if (currentSlot < 0) {
            z.innerHTML = '<div style="color:#666;">Select a slot above</div>';
            return;
        }
        let html = '';
        if (currentMethod === 'keyboard') {
            html = '<div class="letter-big">' + selectedKBLetter + '</div>';
            html += '<div class="kb-grid" id="kb-grid"></div>';
            html += '<button class="confirm-btn" id="confirm-kb">CONFIRM THIS LETTER</button>';
            z.innerHTML = html;
            renderKeyboard();
            document.getElementById('confirm-kb').onclick = () => {
                if (selectedKBLetter !== '_') {
                    playerName[currentSlot] = selectedKBLetter;
                    updateDisplay();
                    renderSlots();
                    renderBtns();
                }
            };
        } else if (currentMethod === 'slider') {
            const letter = ALPHABET[letterValues[currentSlot]];
            html = '<div class="letter-big" id="slider-letter">' + letter + '</div>';
            html += '<div class="slider-row"><input type="range" id="letter-slider" min="0" max="26" value="' + letterValues[currentSlot] + '"></div>';
            html += '<button class="confirm-btn" id="confirm-slider">CONFIRM</button>';
            z.innerHTML = html;
            const slider = document.getElementById('letter-slider');
            slider.oninput = (e) => {
                const newVal = parseInt(e.target.value);
                if (newVal < letterValues[currentSlot]) {
                    e.target.value = letterValues[currentSlot];
                    return;
                }
                letterValues[currentSlot] = newVal;
                document.getElementById('slider-letter').textContent = ALPHABET[newVal];
            };
            document.getElementById('confirm-slider').onclick = () => {
                playerName[currentSlot] = ALPHABET[letterValues[currentSlot]];
                updateDisplay();
                renderSlots();
                renderBtns();
            };
        } else {
            const letter = ALPHABET[letterValues[currentSlot]];
            html = '<div class="inc-row">';
            html += '<button class="inc-btn" id="dec-btn">-</button>';
            html += '<div class="letter-big" id="inc-letter">' + letter + '</div>';
            html += '<button class="inc-btn" id="inc-btn">+</button>';
            html += '</div>';
            html += '<button class="confirm-btn" id="confirm-inc">CONFIRM LETTER</button>';
            z.innerHTML = html;
            document.getElementById('dec-btn').onclick = () => {
                if (window.RageUI) window.RageUI.adjustRage(1);
            };
            document.getElementById('inc-btn').onclick = () => {
                letterValues[currentSlot] = (letterValues[currentSlot] + 1) % 27;
                document.getElementById('inc-letter').textContent = ALPHABET[letterValues[currentSlot]];
            };
            document.getElementById('confirm-inc').onclick = () => {
                playerName[currentSlot] = ALPHABET[letterValues[currentSlot]];
                updateDisplay();
                renderSlots();
                renderBtns();
            };
        }
    }

    function renderKeyboard() {
        const grid = document.getElementById('kb-grid');
        grid.innerHTML = '';
        let letters;
        if (isFirstKeyboard) {
            letters = 'QWERTYUIOPASDFGHJKLZXCVBNM_'.split('');
            isFirstKeyboard = false;
        } else {
            letters = shuffle(ALPHABET.split(''));
        }
        letters.forEach(l => {
            const k = document.createElement('button');
            k.className = 'kb-k' + (selectedKBLetter === l ? ' sel' : '');
            k.textContent = l === '_' ? '_' : l;
            k.onclick = () => {
                selectedKBLetter = l;
                renderInputZone();
            };
            grid.appendChild(k);
        });
    }

    function updateDisplay() {
        document.getElementById('nd').textContent = playerName.map(l => l || '_').join(' ');
    }

    function renderBtns() {
        const filled = playerName.filter(l => l && l !== '_').length;
        const canStart = filled >= 4;
        const ba = document.getElementById('btns-area');
        const shuffle = Math.random() < 0.5;
        
        const submitBtn = document.createElement('button');
        submitBtn.className = 'troll-btn ' + (shuffle ? 'rst' : 'sub');
        submitBtn.disabled = !canStart;
        const sm = ['RESET', 'SUBMIT', 'START', 'BEGIN', 'ENTER', 'GO'][Math.floor(Math.random() * 6)];
        const st = ['definitely not', 'absolutely', 'NOT', 'seriously', 'actually', 'surely'][Math.floor(Math.random() * 6)];
        submitBtn.innerHTML = '<span class="tiny">' + st + '</span><span class="main">' + sm + '</span><span class="conf">submit<sub>(' + (canStart ? 'click me' : 'need 5+') + ')</sub></span>';
        submitBtn.onclick = () => {
            if (!canStart) return;
            document.getElementById('ne-overlay').remove();
            document.body.classList.remove('no-scroll');
            const name = playerName.filter(l => l && l !== '_').join('');
            if (onCompleteCallback) onCompleteCallback(name);
        };
        
        const resetBtn = document.createElement('button');
        resetBtn.className = 'troll-btn ' + (shuffle ? 'sub' : 'rst');
        const rm = ['SUBMIT', 'CONFIRM', 'START', 'ACCEPT', 'CONTINUE', 'PROCEED'][Math.floor(Math.random() * 6)];
        const rt = ['NOT', 'DO NOT', 'NEVER', 'ABSOLUTELY NOT', 'WARNING:', 'NO!!!'][Math.floor(Math.random() * 6)];
        resetBtn.innerHTML = '<span class="tiny">' + rt + '</span><span class="main">' + rm + '</span><span class="conf">reset name<sub>(clears all)</sub></span>';
        resetBtn.onclick = () => {
            playerName = ['','','','','',''];
            letterValues = [0,0,0,0,0,0];
            currentSlot = -1;
            selectedKBLetter = '_';
            updateDisplay();
            renderSlots();
            renderInputZone();
            renderBtns();
            if (window.RageUI) window.RageUI.adjustRage(3);
        };
        
        ba.innerHTML = '';
        if (shuffle) {
            ba.appendChild(resetBtn);
            ba.appendChild(submitBtn);
        } else {
            ba.appendChild(submitBtn);
            ba.appendChild(resetBtn);
        }
    }

    window.RageNameEntry = {
        show
    };

})();
