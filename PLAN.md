# RAGE T3 Implementation Plan

## Overview

RAGE T3 is a Tic-Tac-Toe game with intentionally frustrating UX/UI designed to annoy and confuse the player. The game features chaotic UI elements, fake ads, fake "premium" purchases, captchas, condescending AI commentary ("banter"), and a "rage meter" that intensifies chaotic behaviors as the player loses or restarts. The core game logic works correctly (fair Tic-Tac-Toe rules), but the surrounding experience is deliberately hostile.

### Core Philosophy
- **Game Logic**: Works perfectly—fair rules, accurate AI, no cheating
- **UX/UI**: Intentionally frustrating—dodging buttons, misleading text, delayed responses
- **Tone**: Sarcastic, condescending, "built with more feelings"

---

## Backlog

### Phase 1: Core Structure & Game Logic

- [ ] **1.1 Create `index.html`** - Main HTML structure
  - Create `d:/_projects/rage-tictactoe-1/index.html`
  - Include all UI elements: header, mode/difficulty selectors, status panel, board, scoreboard, action buttons, banter display, audio controls, modals
  - Link CSS files and all JS modules in correct load order

- [ ] **1.2 Create `game.js`** - Core game logic (standalone, no dependencies)
  - Create `d:/_projects/rage-tictactoe-1/game.js`
  - Implement: `WIN_LINES` array (8 winning combinations), `PLAYERS` object (X/O)
  - Implement: `getEmptyCells(board)`, `checkWin(board)`, `checkDraw(board)`, `checkImmediateWin(board, player)`
  - Implement AI: `cpuMoveEasy()` (random with 20% derp), `cpuMoveNormal()` (win/block/center/corners), `cpuMoveHard()` (minimax algorithm)
  - Implement: `makeMove(index)` with validation and CPU turn handling (500-1500ms delay)
  - Implement: `resetGame()`, `setMode(mode)`, `setDifficulty(difficulty)`, `getState()`
  - Implement notification system: `onNotification(callback)`, `notifyUI(event, data)`
  - Expose `window.RageT3` API

- [ ] **1.3 Create `styles.css`** - Main styling
  - Create `d:/_projects/rage-tictactoe-1/styles.css`
  - Define CSS variables: `--primary-color: #ff0066`, `--secondary-color: #00ff99`, `--accent-color: #ffff00`, `--bg-dark: #1a0a2e`, `--bg-darker: #0d0518`, `--x-color: #ff4444`, `--o-color: #44ff44`, `--rage-color: #ff3300`, `--chaos-font: 'Comic Sans MS', 'Papyrus', cursive, sans-serif`
  - Style: `.game-container` (max-width 420px, centered), `.board` (grid 3x3, gap 4px), `.board-cell` (aspect-ratio 1, hover effects, X/O colors with text-shadow)
  - Style: `.status-panel`, `.rage-meter`, `.scoreboard`, `.modal`, `.game-over-overlay`
  - Style chaos classes: `.chaos-button` (with box-shadow), `.chaos-text` (animation: text-glitch), `.chaos-highlight` (animation: highlight-pulse)
  - Keyframes: `title-pulse`, `winning-cell`, `text-glitch`, `highlight-pulse`

### Phase 2: UI Chaos Layer

- [ ] **2.1 Create `ui-chaos.js`** - UI chaos behaviors
  - Create `d:/_projects/rage-tictactoe-1/ui-chaos.js`
  - State: `rageLevel` (0-100), `restartCount`, `chaosIntensity`, `isNameEntryComplete`
  - Implement: `cacheElements()` to cache all DOM references
  - Implement: `handleCellClick(cell)` - add 50-450ms random delay, jitter animation, 12% chance to trigger ad
  - Implement: `makeButtonAnnoying(btn)` - at rage>30, buttons dodge on hover (35% chance, max 3 dodges)
  - Implement: `setupNewGameButton()` - long-press requirement at rage>40 (35% chance)
  - Implement: `maybeConfirm(action)` - 25% chance to show confirm modal when rage>25 or restartCount>2
  - Implement: `showConfirmModal(action)` - reversed yes/no buttons ("Absolutely Not" / "Yes, Please")
  - Implement: `adjustRage(amount)` - update rage level, sync with ad system
  - Implement: `jitterBoard()`, `startPeriodicChaos()` - periodic prediction font-size changes (15% chance every 5s), board wiggle at rage>40
  - Subscribe to `RageT3.onNotification` for: 'move', 'reset', 'gameEnd', 'cpuThinking', 'modeChange', 'difficultyChange'
  - Expose `window.RageUI` with `init()`, `getRageLevel()`, `adjustRage()`

### Phase 3: Name Entry Gate

- [ ] **3.1 Create `name-entry.js`** - Player name input gate
  - Create `d:/_projects/rage-tictactoe-1/name-entry.js`
  - Create overlay with name input field
  - Implement validation (min 2 characters)
  - Callback-based API: `show(callback)` displays modal, calls callback with player name
  - Hide game container initially, show after name entry

### Phase 4: Captcha System

- [ ] **4.1 Create `captcha.js`** - Fake captcha verification
  - Create `d:/_projects/rage-tictactoe-1/captcha.js`
  - Generate fake "verification" challenges (math problems, image selection)
  - Implement countdown timer
  - Mock "verification failed" with retry logic
  - Integrate with rage system (adds rage on failure)

### Phase 5: Ad System

- [ ] **5.1 Create `styles-ads.css`** - Ad styling
  - Create `d:/_projects/rage-tictactoe-1/styles-ads.css`
  - Style: `.fake-ad-popup` (position fixed, z-index 5000, animation popup-appear)
  - Style: `.fake-ad-header`, `.fake-ad-fake-close`, `.fake-ad-content`
  - Style: `.fake-ad-real-close` (the actual close button - misleading placement)
  - Style: `.countdown-timer`, `.crawling-ad`

- [ ] **5.2 Create `ads.js`** - Fake ad system
  - Create `d:/_projects/rage-tictactoe-1/ads.js`
  - Implement `triggerAd()` - randomly spawn fake ad popups
  - Ad types: "Download Faster", "Your Computer is Slow", "You've Won!", "Install RAM", "Update Flash"
  - Implement `scheduleFakeAds()` - periodic ad spawning (every 15-45 seconds)
  - Mock ad close behavior (fake X button, countdown before real close allowed)
  - Expose `window.RageAds` with `triggerAd()`, `scheduleFakeAds()`, `setRageLevel()`

- [ ] **5.3 Create `adblocker.js`** - Fake premium feature
  - Create `d:/_projects/rage-tictactoe-1/adblocker.js`
  - Implement fake "Remove Ads" purchase modal
  - Pricing: $9.99/month or $99.99/lifetime
  - Mock "payment processing" animation
  - After "purchase", ads still appear but claim to be blocked
  - Expose `window.RageAdblocker` with `showPurchaseModal()`

### Phase 6: Audio System

- [ ] **6.1 Create `audio.js`** - Sound effects (placeholder)
  - Create `d:/_projects/rage-tictactoe-1/audio.js`
  - Implement volume control
  - Implement music mute toggle
  - Note: No actual audio files - all Web Audio API synthesis or placeholder functions
  - Expose `window.RageAudio` with `setVolume()`, `toggleMusic()`

### Phase 7: Banter System

- [ ] **7.1 Create `banter.js`** - AI commentary
  - Create `d:/_projects/rage-tictactoe-1/banter.js`
  - Array of condescending messages for various events:
    - Player turn: "Go ahead, make your move", "I'm waiting...", "How original"
    - CPU turn: "Let me think about how to crush you", "Calculating your defeat"
    - Player wins: "Glitch. We will fix.", "That's not supposed to happen"
    - CPU wins: "As predicted.", "Pathetic.", "You tried your best"
    - Draw: "Neither won. Imagine being that average."
  - Random selection based on game events
  - Display in `.banter-display` element

### Phase 8: Additional Overlays

- [ ] **8.1 Create `overlays.js`** - Additional fake modals
  - Create `d:/_projects/rage-tictactoe-1/overlays.js`
  - Implement fake "Update Available" overlay
  - Implement fake "Survey" popup ("How likely are you to recommend this game?")
  - Implement fake "Cookie Consent" banner
  - Randomly triggered during gameplay

---

## Testing Notes

### Manual Verification Steps
1. Open `index.html` in a browser
2. **Name Entry**: Enter any name (min 2 chars) → game should appear
3. **Gameplay Test**:
   - Make a move → verify cell shows X, turn switches to O
   - Wait for CPU → verify move appears after delay (500-1500ms)
   - Complete a game → verify win/draw detection works correctly
4. **Difficulty Test**: Switch between Easy/Normal/Hard - verify AI behavior changes
5. **Mode Test**: Switch between "vs Computer" and "2 Players" - verify two-player works
6. **Rage System**: 
   - Lose to CPU → rage increases
   - Win against CPU → rage decreases  
   - Click "New Game" multiple times → rage increases, chaos intensifies
7. **Chaos Behaviors**:
   - At rage > 25: difficulty buttons may dodge on hover
   - At rage > 30: buttons move away on hover
   - At rage > 40: "New Game" may require long-press
8. **Fake Ads**: Wait 15-45 seconds → fake ad popup should appear
9. **Adblocker**: Click "Remove Ads" → purchase modal appears
10. **Banter**: Play several games → observe condescending messages

### Verification Commands
```bash
# No build required - this is a vanilla HTML/CSS/JS project
# Simply open index.html in a browser
```

---

## File Change Summary

| File | Action | Description |
|------|--------|-------------|
| `index.html` | Create | Main HTML structure with all UI elements |
| `game.js` | Create | Core Tic-Tac-Toe logic (win detection, AI, state) |
| `ui-chaos.js` | Create | Frustrating UI behaviors (button dodging, rage system) |
| `styles.css` | Create | Main stylesheet with chaos animations |
| `name-entry.js` | Create | Name input overlay |
| `captcha.js` | Create | Fake verification challenges |
| `styles-ads.css` | Create | Ad popup styles |
| `ads.js` | Create | Fake ad system |
| `adblocker.js` | Create | Fake premium purchase |
| `audio.js` | Create | Audio controls (placeholder) |
| `banter.js` | Create | AI condescending commentary |
| `overlays.js` | Create | Additional fake modals |

---

## Key Implementation Details

### Game State Machine (`game.js`)
- File: ~313 lines
- State: `{ board[], currentPlayer, mode, difficulty, gameOver, winner, winningLine, scores, moveCount, isProcessing }`
- Events emitted via callback: `'move'`, `'reset'`, `'gameEnd'`, `'cpuThinking'`, `'modeChange'`, `'difficultyChange'`

```javascript
// Core API exposed as window.RageT3
window.RageT3 = {
    makeMove(index),      // Returns boolean, triggers CPU move if applicable
    resetGame(),          // Clears board, resets to X player
    setMode(mode),        // 'cpu' or 'two-player'
    setDifficulty(diff),  // 'easy', 'normal', 'hard'
    getState(),           // Returns full state copy
    canPlayerWin(player), // Checks if player can win next move
    hasWinningOpportunity(player),
    onNotification(callback),  // Subscribe to game events
    PLAYERS, WIN_LINES
};
```

### UI Chaos Layer (`ui-chaos.js`)
- File: ~350 lines
- Implements: button dodging, rage system, confirm modals, periodic chaos

```javascript
// State
let rageLevel = 0;        // 0-100
let restartCount = 0;
let chaosIntensity = 1;    // 1 + (rageLevel / 100)

// Key behaviors
- handleCellClick: 50-450ms random delay, jitter animation, 12% ad trigger
- makeButtonAnnoying: buttons dodge on hover (rage > 30, 35% chance, max 3 dodges)
- maybeConfirm: 25% chance confirm modal (rage > 25 or restartCount > 2)
- showConfirmModal: reversed yes/no buttons

// Rage adjustments
- Player loses to CPU: +15
- Player beats CPU: -15
- Click "Play Again": +8
- Click "New Game": +5
- Draw: +2
```

### Name Entry (`name-entry.js`)
- File: ~350 lines
- Creates overlay with input field (min 2 chars)
- Exposes: `window.RageNameEntry.show(callback)` - callback receives playerName

### Captcha System (`captcha.js`)
- File: ~200 lines
- Fake verification challenges (math, image selection)
- Mock failure/retry logic
- Adds rage on failure

### Ad System (`ads.js`)
- File: ~350 lines
- Ad types: 'popup', 'overlay', 'countdown', 'chain', 'crawling'
- Fake ads array with 37 predefined ads (spam/scammy content)
- Spawns every 15-45 seconds
- Misleading close buttons (fake X moves ad, real X requires wait)

```javascript
// API exposed as window.RageAds
window.RageAds = {
    triggerAd(),           // Force spawn an ad
    scheduleFakeAds(),     // Start periodic spawning
    setRageLevel(level)    // Sync rage with ad frequency
};
```

### Adblocker (`adblocker.js`)
- File: ~300 lines
- Fake "Remove Ads" purchase modal
- Pricing: $9.99/month or $99.99/lifetime
- After "purchase": ads still appear but claim blocked
- Exposes: `window.RageAdblocker.showPurchaseModal()`

### Audio System (`audio.js`)
- File: ~300 lines
- Placeholder (no actual audio files)
- Volume slider and mute toggle
- Exposes: `window.RageAudio.setVolume(level)`, `window.RageAudio.toggleMusic(muted)`

### Banter System (`banter.js`)
- File: ~350 lines
- Message categories: generic, missedWin, cpuTrapped, centerMoves, cornerMoves, edgeMoves
- Game end messages: win, lose, draw
- Prediction system updates on each move
- Exposes: `window.RageBanter` (auto-subscribes to game events)

### Overlays (`overlays.js`)
- File: ~150 lines
- Fake "Update Available", "Survey", "Cookie Consent"
- Randomly triggered during gameplay

### CSS Variables (`styles.css`)
```css
--primary-color: #ff0066
--secondary-color: #00ff99
--accent-color: #ffff00
--bg-dark: #1a0a2e
--bg-darker: #0d0518
--x-color: #ff4444
--o-color: #44ff44
--rage-color: #ff3300
--chaos-font: 'Comic Sans MS', 'Papyrus', cursive
```

### Load Order (index.html - lines 127-135)
```html
<script src="game.js"></script>        <!-- Core first - no deps -->
<script src="name-entry.js"></script>   <!-- Name gate -->
<script src="captcha.js"></script>      <!-- Fake verification -->
<script src="adblocker.js"></script>    <!-- Premium fake -->
<script src="ads.js"></script>           <!-- Fake ads -->
<script src="overlays.js"></script>      <!-- More fake popups -->
<script src="ui-chaos.js"></script>      <!-- UI behaviors - depends on RageAds -->
<script src="audio.js"></script>         <!-- Audio controls -->
<script src="banter.js"></script>         <!-- Commentary -->
```

### CSS Keyframes Required
- `title-pulse` - title scaling animation
- `winning-cell` - winning cell highlight
- `text-glitch` - opacity flicker for chaos-text
- `highlight-pulse` - text shadow pulse
- `popup-appear` - ad popup scale-in
- `spin` - thinking spinner rotation
- `close-button-pulse` - fake close button pulse
- `jitter` - board cell shake
- `wiggle` - board wiggle animation

### File Size Guidelines
All JS files under 500 lines:
- game.js: ~313 lines
- ui-chaos.js: ~350 lines
- banter.js: ~350 lines
- ads.js: ~350 lines
- adblocker.js: ~300 lines
- audio.js: ~300 lines
- name-entry.js: ~350 lines
- captcha.js: ~200 lines
- overlays.js: ~150 lines

### JS Error Prevention Guidelines
1. **Always check window object exists** before calling
   ```javascript
   if (window.RageT3) window.RageT3.makeMove(index);
   ```
2. **Use optional chaining** for DOM elements
   ```javascript
   elements.board?.classList.add('jitter');
   ```
3. **Wrap setTimeout callbacks** in try-catch for production
4. **Check array bounds** before accessing
5. **Initialize state** with defaults before use
6. **Use IIFE** with 'use strict' to avoid global scope pollution

### Testing Notes (Detailed)

#### Manual Verification Steps
1. **Open index.html** in browser (no build needed)
2. **Name Entry**: Enter name → game appears
3. **Basic Gameplay**:
   - Click cell → X appears after 50-450ms delay
   - Wait for CPU → O appears after 500-1500ms
   - Complete game → win/draw detected correctly
4. **Difficulty Testing**:
   - Easy: CPU makes random mistakes
   - Normal: CPU blocks and takes center/corners
   - Hard: CPU is unbeatable (minimax)
5. **Mode Testing**: Switch CPU/2-player → 2-player works
6. **Rage System**:
   - Lose → rage increases by 15
   - Win → rage decreases by 15
   - New Game → rage +5
   - Play Again → rage +8
   - Draw → rage +2
7. **Chaos Behaviors**:
   - rage > 25: 25% chance confirm modal
   - rage > 30: 35% chance buttons dodge
   - rage > 40: New Game needs long-press (35%)
   - rage > 40: Board wiggles periodically
8. **Fake Ads**: Wait 15-45s → popup appears
9. **Adblocker**: Click "Remove Ads" → fake purchase flow
10. **Banter**: Multiple games → observe condescending messages

#### Browser Console Checks
- No "Uncaught TypeError" on page load
- No "RageT3 is not defined" errors
- All event listeners attached without errors

#### Quick Validation Checklist
- [ ] Name entry accepts 2+ characters
- [ ] Name entry rejects 1 character
- [ ] Board cells accept X then O input
- [ ] Board rejects input on occupied cells
- [ ] Win detection works for all 8 lines
- [ ] Draw detection works
- [ ] CPU makes move after player
- [ ] Score updates correctly on game end
- [ ] New Game resets board but not scores
- [ ] Difficulty buttons change AI behavior
- [ ] Mode switch works (CPU vs 2-player)
- [ ] Rage meter updates on game events
- [ ] Fake ads appear periodically
- [ ] Adblocker modal appears on click
- [ ] Confirm modal reverses yes/no
- [ ] Buttons dodge at high rage
- [ ] Banter messages display

---

## File Change Summary

| File | Action | Description |
|------|--------|-------------|
| `index.html` | Create | Main HTML structure with all UI elements and script imports |
| `game.js` | Create | Core game logic with Tic-Tac-Toe rules and AI |
| `styles.css` | Create | Main styling with CSS variables and animations |
| `styles-ads.css` | Create | Additional styling for ad elements |
| `ui-chaos.js` | Create | UI chaos behaviors (button dodging, rage system) |
| `name-entry.js` | Create | Name entry overlay system |
| `captcha.js` | Create | Fake captcha verification system |
| `ads.js` | Create | Fake ad system with multiple ad types |
| `adblocker.js` | Create | Fake adblocker purchase modal |
| `audio.js` | Create | Audio control system |
| `banter.js` | Create | AI commentary system |
| `overlays.js` | Create | Additional overlay popups |
