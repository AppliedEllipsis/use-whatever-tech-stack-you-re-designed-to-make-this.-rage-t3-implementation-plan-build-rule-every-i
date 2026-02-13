/*
 * overlays.js
 * Purpose: Random screen overlays that make reading harder but don't block clicks
 */

(function() {
    'use strict';

    let activeOverlay = null;
    let clickCount = 0;
    let overlayInterval = null;

    function addStyles() {
        if (document.getElementById('overlay-styles')) return;
        const s = document.createElement('style');
        s.id = 'overlay-styles';
        s.textContent = '.rage-overlay{position:fixed;top:0;left:0;right:0;bottom:0;pointer-events:none;z-index:100;transition:opacity 0.5s;}.rage-overlay.dim{background:rgba(0,0,0,0.4);}.rage-overlay.red{background:rgba(255,0,0,0.15);}.rage-overlay.green{background:rgba(0,255,0,0.1);}.rage-overlay.blue{background:rgba(0,0,100,0.2);}.rage-overlay.yellow{background:rgba(255,255,0,0.12);}.rage-overlay.noise{background-image:url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E");opacity:0.08;}.rage-overlay.scanlines{background:repeating-linear-gradient(0deg,rgba(0,0,0,0.1),rgba(0,0,0,0.1) 1px,transparent 1px,transparent 2px);}.rage-overlay.vignette{background:radial-gradient(ellipse at center,transparent 0%,rgba(0,0,0,0.5) 100%);}.rage-overlay.flicker{animation:flicker 0.1s infinite;}@keyframes flicker{0%,100%{opacity:0.3;}50%{opacity:0.5;}}';
        document.head.appendChild(s);
    }

    const OVERLAY_TYPES = [
        { type: 'dim', duration: [2000, 6000], canPersist: true },
        { type: 'red', duration: [1500, 4000], canPersist: false },
        { type: 'green', duration: [1500, 4000], canPersist: false },
        { type: 'blue', duration: [2000, 5000], canPersist: true },
        { type: 'yellow', duration: [1500, 3500], canPersist: false },
        { type: 'noise', duration: [3000, 8000], canPersist: true },
        { type: 'scanlines', duration: [2000, 5000], canPersist: false },
        { type: 'vignette', duration: [3000, 7000], canPersist: true },
        { type: 'flicker', duration: [500, 1500], canPersist: false }
    ];

    let persistentOverlays = [];

    function showRandomOverlay() {
        if (activeOverlay) return;
        
        const overlay = OVERLAY_TYPES[Math.floor(Math.random() * OVERLAY_TYPES.length)];
        const duration = overlay.duration[0] + Math.random() * (overlay.duration[1] - overlay.duration[0]);
        const shouldPersist = overlay.canPersist && Math.random() < 0.3;
        
        const el = document.createElement('div');
        el.className = 'rage-overlay ' + overlay.type;
        document.body.appendChild(el);
        
        if (shouldPersist) {
            persistentOverlays.push(el);
            if (Math.random() < 0.5) {
                const extraTime = 5000 + Math.random() * 15000;
                setTimeout(() => {
                    if (el.parentNode) {
                        el.style.opacity = '0';
                        setTimeout(() => el.remove(), 500);
                    }
                    persistentOverlays = persistentOverlays.filter(o => o !== el);
                }, duration + extraTime);
            }
        } else {
            activeOverlay = el;
            setTimeout(() => {
                if (el.parentNode) {
                    el.style.opacity = '0';
                    setTimeout(() => {
                        el.remove();
                        activeOverlay = null;
                    }, 500);
                }
                activeOverlay = null;
            }, duration);
        }
    }

    function showAdDimOverlay() {
        const el = document.createElement('div');
        el.className = 'rage-overlay dim';
        el.style.zIndex = '5500';
        document.body.appendChild(el);
        persistentOverlays.push(el);
        
        if (Math.random() < 0.6) {
            const delay = 3000 + Math.random() * 10000;
            setTimeout(() => {
                if (el.parentNode) {
                    el.style.opacity = '0';
                    setTimeout(() => el.remove(), 500);
                }
                persistentOverlays = persistentOverlays.filter(o => o !== el);
            }, delay);
        }
        
        return el;
    }

    function removeOverlay(el) {
        if (el && el.parentNode) {
            el.style.opacity = '0';
            setTimeout(() => el.remove(), 500);
        }
        persistentOverlays = persistentOverlays.filter(o => o !== el);
    }

    function onGameClick() {
        clickCount++;
        const threshold = 5 + Math.floor(Math.random() * 10);
        if (clickCount >= threshold) {
            clickCount = 0;
            showRandomOverlay();
        }
    }

    function start() {
        addStyles();
        document.addEventListener('click', onGameClick, true);
        
        setInterval(() => {
            if (Math.random() < 0.15) {
                showRandomOverlay();
            }
        }, 15000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }

    window.RageOverlays = { showRandomOverlay, showAdDimOverlay, removeOverlay };

})();
