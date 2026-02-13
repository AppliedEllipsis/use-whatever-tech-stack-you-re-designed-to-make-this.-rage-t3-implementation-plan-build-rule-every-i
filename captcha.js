/*
 * captcha.js
 * Purpose: Annoying CAPTCHA required to mute or reduce volume below 20%
 */

(function() {
    'use strict';

    const SYMBOLS = ['X','O','@','#','$','%','&','*','+','=','?'];
    let captchaModal = null;
    let targetSymbol = '';
    let selectedCells = [];
    let captchaCallback = null;
    let correctPositions = [];

    function addStyles() {
        if (document.getElementById('captcha-styles')) return;
        const s = document.createElement('style');
        s.id = 'captcha-styles';
        s.textContent = '.captcha-modal{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.9);z-index:9000;display:flex;align-items:center;justify-content:center;}.captcha-box{background:linear-gradient(135deg,#1a0a2e,#2d1b4e);border:4px solid #ff0066;border-radius:15px;padding:20px;text-align:center;max-width:320px;color:#fff;font-family:Arial,sans-serif;}.captcha-box h3{color:#ff0066;margin:0 0 15px 0;font-size:1.1rem;}.captcha-box p{font-size:0.8rem;margin:0 0 15px 0;color:#aaa;}.captcha-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:15px 0;}.captcha-cell{width:60px;height:60px;border:2px solid #666;border-radius:8px;cursor:pointer;background:rgba(0,0,0,0.5);font-size:1.5rem;color:#fff;transition:all 0.2s;}.captcha-cell:hover{border-color:#ff0066;}.captcha-cell.selected{background:#00ff99;border-color:#00ff99;color:#333;}.captcha-target{font-size:2rem;margin:10px 0;color:#ffff00;}.captcha-btn{padding:8px 20px;font-size:0.9rem;font-weight:bold;cursor:pointer;background:#00ff99;border:2px solid #333;border-radius:8px;color:#333;margin:5px;}.captcha-btn:hover{background:#ff0066;color:#fff;}.captcha-btn:disabled{opacity:0.3;cursor:not-allowed;}.captcha-error{color:#ff0066;font-size:0.75rem;margin-top:10px;min-height:15px;}';
        document.head.appendChild(s);
    }

    function showCaptcha(callback, operation) {
        if (captchaModal) {
            captchaModal.remove();
            captchaModal = null;
        }
        
        addStyles();
        captchaCallback = callback;
        selectedCells = [];
        correctPositions = [];
        targetSymbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
        
        while (correctPositions.length < 3) {
            var pos = Math.floor(Math.random() * 9);
            if (correctPositions.indexOf(pos) === -1) correctPositions.push(pos);
        }
        
        var gridSymbols = [];
        for (var i = 0; i < 9; i++) {
            if (correctPositions.indexOf(i) !== -1) {
                gridSymbols.push(targetSymbol);
            } else {
                var sym;
                do {
                    sym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
                } while (sym === targetSymbol);
                gridSymbols.push(sym);
            }
        }
        
        captchaModal = document.createElement('div');
        captchaModal.className = 'captcha-modal';
        
        var html = '<div class="captcha-box">';
        html += '<h3>PROVE YOU ARE HUMAN</h3>';
        html += '<p>To ' + operation + ', select all squares containing:</p>';
        html += '<div class="captcha-target">' + targetSymbol + '</div>';
        html += '<p style="font-size:0.7rem;">(Select exactly ' + correctPositions.length + ' squares)</p>';
        html += '<div class="captcha-grid"></div>';
        html += '<button class="captcha-btn captcha-verify-btn" disabled>VERIFY</button>';
        html += '<button class="captcha-btn captcha-cancel-btn">NEVER MIND</button>';
        html += '<div class="captcha-error"></div>';
        html += '</div>';
        captchaModal.innerHTML = html;
        
        document.body.appendChild(captchaModal);
        
        var grid = captchaModal.querySelector('.captcha-grid');
        for (var j = 0; j < gridSymbols.length; j++) {
            (function(idx, symbol) {
                var cell = document.createElement('button');
                cell.className = 'captcha-cell';
                cell.textContent = symbol;
                cell.onclick = function() { toggleCell(cell, idx); };
                grid.appendChild(cell);
            })(j, gridSymbols[j]);
        }
        
        captchaModal.querySelector('.captcha-verify-btn').onclick = verifyCaptcha;
        captchaModal.querySelector('.captcha-cancel-btn').onclick = closeCaptcha;
    }

    function closeCaptcha() {
        if (captchaModal) {
            captchaModal.remove();
            captchaModal = null;
        }
        captchaCallback = null;
        if (window.RageUI && window.RageUI.adjustRage) {
            window.RageUI.adjustRage(3);
        }
    }

    function toggleCell(cell, index) {
        if (!captchaModal) return;
        
        var idx = selectedCells.indexOf(index);
        if (idx !== -1) {
            selectedCells.splice(idx, 1);
            cell.classList.remove('selected');
        } else {
            selectedCells.push(index);
            cell.classList.add('selected');
        }
        captchaModal.querySelector('.captcha-verify-btn').disabled = selectedCells.length === 0;
        captchaModal.querySelector('.captcha-error').textContent = '';
    }

    function verifyCaptcha() {
        if (!captchaModal) return;
        
        var isCorrect = selectedCells.length === correctPositions.length;
        for (var i = 0; i < selectedCells.length && isCorrect; i++) {
            if (correctPositions.indexOf(selectedCells[i]) === -1) {
                isCorrect = false;
            }
        }
        
        if (isCorrect) {
            var cb = captchaCallback;
            captchaModal.remove();
            captchaModal = null;
            captchaCallback = null;
            if (cb) cb();
        } else {
            captchaModal.querySelector('.captcha-error').textContent = 'WRONG! Try again or suffer.';
            selectedCells = [];
            var cells = captchaModal.querySelectorAll('.captcha-cell.selected');
            for (var j = 0; j < cells.length; j++) {
                cells[j].classList.remove('selected');
            }
            captchaModal.querySelector('.captcha-verify-btn').disabled = true;
            if (window.RageUI && window.RageUI.adjustRage) {
                window.RageUI.adjustRage(5);
            }
        }
    }

    function needsCaptcha(newValue, currentValue) {
        return newValue < 20 && currentValue >= 20;
    }

    window.RageCaptcha = {
        showCaptcha: showCaptcha,
        needsCaptcha: needsCaptcha
    };

})();
