/*
 * ads.js
 * Purpose: Fake popup ads system - annoying but game can still be played
 * Dependencies: None
 */

(function() {
    'use strict';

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

    let activeAds = [];
    let realCloseButtons = [];
    let rageLevelRef = 0;

    function spawnFakeAd(type) {
        if (window.RageAdblocker && window.RageAdblocker.isBlocked()) return;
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
        const maxX = window.innerWidth - 280;
        const maxY = window.innerHeight - 260;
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
            if (window.RageUI) window.RageUI.adjustRage(2);
        });
        popup.querySelector('.fake-ad-action').addEventListener('click', () => {
            if (window.RageUI) window.RageUI.adjustRage(3);
            setTimeout(() => spawnFakeAd('popup'), 100);
        });
        if (window.RageUI) window.RageUI.adjustRage(1);
    }

    function spawnOverlayAd() {
        const ad = FAKE_ADS[Math.floor(Math.random() * FAKE_ADS.length)];
        
        let dimOverlay = null;
        if (window.RageOverlays && Math.random() < 0.4) {
            dimOverlay = window.RageOverlays.showAdDimOverlay();
        }
        
        const overlay = document.createElement('div');
        overlay.className = 'fake-ad-overlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:6000;display:flex;align-items:center;justify-content:center;pointer-events:none;';
        overlay.innerHTML = '<div style="background:white;padding:20px;border-radius:12px;text-align:center;max-width:260px;border:4px solid #ff0066;color:#333;pointer-events:auto;">' +
            '<h3 style="color:#ff0066;margin:0;">' + ad.t + '</h3>' +
            '<div style="font-size:1.3rem;margin:6px;">' + ad.i + '</div>' +
            '<p style="margin:6px 0;font-size:0.8rem;">' + ad.b + '</p>' +
            '<button class="overlay-dismiss" style="background:#00ff99;border:none;padding:6px 18px;border-radius:6px;font-weight:bold;cursor:pointer;">DISMISS</button>' +
            '</div>';
        overlay.querySelector('.overlay-dismiss').addEventListener('click', () => {
            overlay.remove();
            activeAds = activeAds.filter(a => a !== overlay);
            if (window.RageUI) window.RageUI.adjustRage(5);
            
            if (dimOverlay && Math.random() < 0.3) {
                // Dim overlay stays - will disappear eventually
            } else if (dimOverlay && window.RageOverlays) {
                window.RageOverlays.removeOverlay(dimOverlay);
            }
            
            setTimeout(() => spawnFakeAd('popup'), 300);
        });
        document.body.appendChild(overlay);
        activeAds.push(overlay);
        createRealCloseButton(overlay.querySelector('div'));
        if (window.RageUI) window.RageUI.adjustRage(3);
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
        timerEl.style.cssText = 'font-size:1.2rem;font-weight:bold;color:#ff0066;margin-top:8px;background:#ffff00;padding:6px;border-radius:6px;';
        const maxX = window.innerWidth - 280;
        const maxY = window.innerHeight - 260;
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
        if (window.RageUI) window.RageUI.adjustRage(2);
    }

    function spawnChainAd() {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const ad = FAKE_ADS[Math.floor(Math.random() * FAKE_ADS.length)];
                const popup = document.createElement('div');
                popup.className = 'fake-ad-popup';
                popup.innerHTML = '<div class="fake-ad-header"><span>AD ' + (i+1) + '/3</span></div>' +
                    '<div class="fake-ad-content"><h3>' + ad.t + '</h3><div class="fake-ad-image">' + ad.i + '</div></div>';
                popup.style.left = (30 + i * 50) + 'px';
                popup.style.top = (30 + i * 35) + 'px';
                document.body.appendChild(popup);
                activeAds.push(popup);
                createRealCloseButton(popup);
            }, i * 200);
        }
        if (window.RageUI) window.RageUI.adjustRage(3);
    }

    function spawnCrawlingAd() {
        const ad = FAKE_ADS[Math.floor(Math.random() * FAKE_ADS.length)];
        const crawler = document.createElement('div');
        crawler.className = 'crawling-ad';
        crawler.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:linear-gradient(90deg,#ff0066,#ffff00,#00ff99);padding:8px;z-index:5500;font-weight:bold;color:#fff;white-space:nowrap;overflow:hidden;font-size:0.8rem;';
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
        if (window.RageUI) window.RageUI.adjustRage(1);
    }

    function createRealCloseButton(targetAd) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'fake-ad-real-close';
        closeBtn.innerHTML = 'X';
        closeBtn.dataset.targetAd = targetAd.className || 'ad';
        
        setTimeout(() => {
            const adRect = targetAd.getBoundingClientRect();
            const positions = [
                { x: adRect.left - 30, y: adRect.top - 12 },
                { x: adRect.right + 5, y: adRect.top - 12 },
                { x: adRect.left - 30, y: adRect.bottom - 12 },
                { x: adRect.right + 5, y: adRect.bottom - 12 },
                { x: adRect.left + 8, y: adRect.top - 30 },
                { x: adRect.right - 35, y: adRect.bottom + 5 }
            ];
            const pos = positions[Math.floor(Math.random() * positions.length)];
            closeBtn.style.left = Math.max(5, Math.min(window.innerWidth - 35, pos.x)) + 'px';
            closeBtn.style.top = Math.max(5, Math.min(window.innerHeight - 35, pos.y)) + 'px';
        }, 10);
        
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
            const rage = (window.RageUI && window.RageUI.getRageLevel()) || 0;
            if (Math.random() < 0.35 + (rage / 200)) spawnFakeAd();
        }, 18000 + Math.random() * 12000);
        setInterval(() => {
            if (Math.random() < 0.25) spawnCrawlingAd();
        }, 30000);
    }

    function setRageLevel(level) {
        rageLevelRef = level;
    }

    function triggerAd() {
        spawnFakeAd();
    }

    window.RageAds = {
        scheduleFakeAds,
        spawnFakeAd,
        triggerAd,
        setRageLevel
    };

})();
