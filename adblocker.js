/*
 * adblocker.js - Paid adblocker with bitcoin donation
 */

(function() {
    'use strict';

    var BTC_ADDRESS = 'bc1qpf92y5ugv4dlx5u0n92lcv0g3fkqmc28qpjagp';
    var BLOCK_DURATION = 30 * 60 * 1000;
    var NAG_INTERVAL = 5 * 60 * 1000;
    var URGENT_NAG_START = 60 * 1000;
    var URGENT_NAG_INTERVAL = 10 * 1000;
    var FINAL_COUNTDOWN = 10 * 1000;

    var blockerEndTime = 0;
    var nagIntervalId = null;
    var urgentIntervalId = null;
    var countdownIntervalId = null;
    var isBlocked = false;
    var statusEl = null;

    function addStyles() {
        if (document.getElementById('adblocker-styles')) return;
        var s = document.createElement('style');
        s.id = 'adblocker-styles';
        s.textContent = '.ab-modal{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.95);z-index:9500;display:flex;align-items:center;justify-content:center;}.ab-box{background:linear-gradient(135deg,#0a1a0a,#1a0a2e);border:4px solid #00ff99;border-radius:15px;padding:20px;text-align:center;max-width:320px;color:#fff;}.ab-box h3{color:#00ff99;margin:0 0 10px 0;font-size:1.1rem;}.ab-box p{font-size:0.8rem;margin:6px 0;color:#ccc;}.ab-addr{background:#1a1a1a;border:2px solid #ff0066;border-radius:8px;padding:8px;margin:10px 0;font-family:monospace;font-size:0.65rem;word-break:break-all;color:#ffff00;}.ab-btn{padding:8px 20px;font-size:0.9rem;font-weight:bold;cursor:pointer;border:2px solid;border-radius:8px;margin:5px;}.ab-btn.ok{background:#00ff99;border-color:#ffff00;color:#333;}.ab-btn.no{background:#ff0066;border-color:#ffff00;color:#fff;}.ab-btn:hover{transform:scale(1.05);}.nag-bar{position:fixed;top:0;left:0;right:0;background:linear-gradient(90deg,#ff0066,#ff6600);color:#fff;padding:8px;text-align:center;z-index:9400;font-weight:bold;font-size:0.85rem;}.nag-bar button{margin-left:10px;padding:4px 12px;background:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:bold;}.urgent-bar{position:fixed;top:0;left:0;right:0;background:linear-gradient(90deg,#ff0000,#ff6600,#ff0000);color:#fff;padding:12px;text-align:center;z-index:9450;font-weight:bold;font-size:1rem;animation:urgent-pulse 0.2s infinite;}.urgent-bar button{margin-left:10px;padding:6px 15px;background:#ffff00;border:none;border-radius:4px;cursor:pointer;font-weight:bold;color:#333;}@keyframes urgent-pulse{0%,100%{opacity:1;}50%{opacity:0.7;}}.cd-overlay{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(255,0,0,0.3);z-index:9480;pointer-events:none;animation:cd-flash 0.5s infinite;}@keyframes cd-flash{0%,100%{background:rgba(255,0,0,0.3);}50%{background:rgba(255,0,0,0.6);}}.cd-box{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#000;border:5px solid #ff0000;border-radius:15px;padding:25px;text-align:center;z-index:9490;color:#fff;}.cd-timer{font-size:3rem;color:#ff0000;font-weight:bold;text-shadow:0 0 20px #ff0000;animation:tmr-pulse 0.3s infinite;}@keyframes tmr-pulse{0%,100%{transform:scale(1);}50%{transform:scale(1.1);}}.cd-warn{font-size:1rem;color:#ffff00;margin-top:8px;}.ab-status{position:fixed;bottom:8px;right:8px;background:rgba(0,255,150,0.2);border:2px solid #00ff99;border-radius:6px;padding:5px 10px;font-size:0.7rem;color:#00ff99;z-index:100;}.ab-status.ur{background:rgba(255,0,0,0.3);border-color:#ff0000;color:#ff6666;animation:st-flash 0.5s infinite;}@keyframes st-flash{0%,100%{opacity:1;}50%{opacity:0.5;}}';
        document.head.appendChild(s);
    }

    function showPurchaseModal() {
        addStyles();
        var modal = document.createElement('div');
        modal.className = 'ab-modal';
        modal.innerHTML = '<div class="ab-box"><h3>REMOVE ADS - 30 MIN</h3><p>Donate ANY BTC amount to block ads!</p><p style="color:#ffff00;">Send to:</p><div class="ab-addr">' + BTC_ADDRESS + '</div><p style="font-size:0.7rem;color:#aaa;">Click I PAID after sending.</p><p style="font-size:0.65rem;color:#ff6600;">(We trust you. No way to verify. Or do we?)</p><button class="ab-btn ok" id="ab-ok">I PAID - ACTIVATE</button><button class="ab-btn no" id="ab-no">I LOVE ADS</button></div>';
        document.body.appendChild(modal);
        document.getElementById('ab-ok').onclick = function() { modal.remove(); activateBlocker(); };
        document.getElementById('ab-no').onclick = function() { modal.remove(); if(window.RageUI) window.RageUI.adjustRage(10); };
    }

    function activateBlocker() {
        isBlocked = true;
        blockerEndTime = Date.now() + BLOCK_DURATION;
        if (window.RageAds) window.RageAds.isBlocked = true;
        clearAllAds();
        showStatus();
        scheduleNags();
        if (window.RageAudio && window.RageAudio.playGameEndSound) {
            window.RageAudio.playGameEndSound('win');
        }
    }

    function clearAllAds() {
        var ads = document.querySelectorAll('.fake-ad-popup, .fake-ad-real-close, .crawling-ad');
        for (var i = 0; i < ads.length; i++) ads[i].remove();
    }

    function showStatus() {
        if (statusEl) statusEl.remove();
        statusEl = document.createElement('div');
        statusEl.className = 'ab-status';
        statusEl.id = 'ab-status';
        document.body.appendChild(statusEl);
        updateStatus();
    }

    function updateStatus() {
        if (!statusEl || !isBlocked) return;
        var remaining = blockerEndTime - Date.now();
        if (remaining <= 0) {
            deactivateBlocker();
            return;
        }
        var mins = Math.floor(remaining / 60000);
        var secs = Math.floor((remaining % 60000) / 1000);
        statusEl.textContent = 'Ad-Free: ' + mins + ':' + (secs < 10 ? '0' : '') + secs;
        statusEl.className = remaining < URGENT_NAG_START ? 'ab-status ur' : 'ab-status';
        setTimeout(updateStatus, 1000);
    }

    function scheduleNags() {
        clearAllTimers();
        nagIntervalId = setInterval(function() {
            var remaining = blockerEndTime - Date.now();
            if (remaining <= 0) {
                deactivateBlocker();
                return;
            }
            if (remaining <= URGENT_NAG_START) {
                clearInterval(nagIntervalId);
                nagIntervalId = null;
                startUrgentNags();
                return;
            }
            showNagBanner();
        }, NAG_INTERVAL);
        setTimeout(showNagBanner, 10000);
    }

    function showNagBanner() {
        if (!isBlocked) return;
        var existing = document.getElementById('nag-bar');
        if (existing) existing.remove();
        var remaining = blockerEndTime - Date.now();
        var mins = Math.floor(remaining / 60000);
        var bar = document.createElement('div');
        bar.className = 'nag-bar';
        bar.id = 'nag-bar';
        bar.innerHTML = 'Ad-free expires in ' + mins + ' min! Extend now? <button id="nag-ext">EXTEND</button> <button id="nag-dismiss">Later</button>';
        document.body.appendChild(bar);
        document.getElementById('nag-ext').onclick = function() { bar.remove(); showPurchaseModal(); };
        document.getElementById('nag-dismiss').onclick = function() { bar.remove(); };
        setTimeout(function() { if(bar.parentNode) bar.remove(); }, 8000);
    }

    function startUrgentNags() {
        urgentIntervalId = setInterval(function() {
            var remaining = blockerEndTime - Date.now();
            if (remaining <= 0) {
                deactivateBlocker();
                return;
            }
            if (remaining <= FINAL_COUNTDOWN) {
                clearInterval(urgentIntervalId);
                urgentIntervalId = null;
                startFinalCountdown();
                return;
            }
            showUrgentBanner();
        }, URGENT_NAG_INTERVAL);
        showUrgentBanner();
    }

    function showUrgentBanner() {
        if (!isBlocked) return;
        var existing = document.getElementById('urgent-bar');
        if (existing) existing.remove();
        var remaining = blockerEndTime - Date.now();
        var secs = Math.floor(remaining / 1000);
        var bar = document.createElement('div');
        bar.className = 'urgent-bar';
        bar.id = 'urgent-bar';
        bar.innerHTML = 'ADS RETURN IN ' + secs + 's! EXTEND NOW! <button id="urg-ext">EXTEND</button>';
        document.body.appendChild(bar);
        document.getElementById('urg-ext').onclick = function() { 
            bar.remove(); 
            clearAllTimers();
            showPurchaseModal(); 
        };
        playWarningSound();
    }

    function startFinalCountdown() {
        var overlay = document.createElement('div');
        overlay.className = 'cd-overlay';
        overlay.id = 'cd-overlay';
        document.body.appendChild(overlay);
        var box = document.createElement('div');
        box.className = 'cd-box';
        box.id = 'cd-box';
        box.innerHTML = '<div class="cd-timer" id="cd-timer">10</div><div class="cd-warn">ADS RETURNING!</div><button class="ab-btn ok" id="cd-ext">EXTEND NOW</button>';
        document.body.appendChild(box);
        document.getElementById('cd-ext').onclick = function() {
            overlay.remove();
            box.remove();
            clearAllTimers();
            showPurchaseModal();
        };
        countdownIntervalId = setInterval(function() {
            var remaining = blockerEndTime - Date.now();
            if (remaining <= 0) {
                overlay.remove();
                box.remove();
                deactivateBlocker();
                return;
            }
            var secs = Math.ceil(remaining / 1000);
            var timerEl = document.getElementById('cd-timer');
            if (timerEl) timerEl.textContent = secs;
            playSiren();
        }, 1000);
    }

    function playWarningSound() {
        if (window.RageAudio && window.RageAudio.playMoveSound) {
            window.RageAudio.playMoveSound('O', 0);
        }
    }

    function playSiren() {
        try {
            var ctx = new (window.AudioContext || window.webkitAudioContext)();
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.value = 440 + Math.random() * 200;
            gain.gain.value = 0.1;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.1);
        } catch(e) {}
    }

    function clearAllTimers() {
        if (nagIntervalId) { clearInterval(nagIntervalId); nagIntervalId = null; }
        if (urgentIntervalId) { clearInterval(urgentIntervalId); urgentIntervalId = null; }
        if (countdownIntervalId) { clearInterval(countdownIntervalId); countdownIntervalId = null; }
    }

    function deactivateBlocker() {
        isBlocked = false;
        blockerEndTime = 0;
        clearAllTimers();
        if (window.RageAds) window.RageAds.isBlocked = false;
        if (statusEl) { statusEl.remove(); statusEl = null; }
        var bars = document.querySelectorAll('.nag-bar, .urgent-bar, .cd-overlay, .cd-box');
        for (var i = 0; i < bars.length; i++) bars[i].remove();
        if (window.RageUI) window.RageUI.adjustRage(20);
        alert('AD-BLOCKER EXPIRED! The ads have returned!');
    }

    function getIsBlocked() { return isBlocked && Date.now() < blockerEndTime; }

    window.RageAdblocker = {
        showPurchaseModal: showPurchaseModal,
        isBlocked: getIsBlocked
    };

})();
