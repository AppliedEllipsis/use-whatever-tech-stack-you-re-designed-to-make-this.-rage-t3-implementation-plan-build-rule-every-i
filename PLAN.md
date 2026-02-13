# RAGE T3 Implementation Plan

## Overview

RAGE T3 is a Tic-Tac-Toe game with intentionally frustrating UX/UI designed to annoy and confuse the player. The game features chaotic UI elements, fake ads, fake "premium" purchases, captchas, condescending AI commentary ("banter"), and a "rage meter" that intensifies chaotic behaviors as the player loses or restarts. The core game logic works correctly (fair Tic-Tac-Toe rules), but the surrounding experience is deliberately hostile.

### Core Philosophy

- **Game Logic**: Works perfectly—fair rules, accurate AI, no cheating
- **UX/UI**: Intentionally frustrating—dodging buttons, misleading text, delayed responses
- **Tone**: Sarcastic, condescending, "built with more feelings"

---

## Backlog

### Phase 1: Core Game Implementation

- [ ] **Implement Fair Tic-Tac-Toe Game Logic**
  - 8 winning line combinations (3 rows, 3 columns, 2 diagonals)
  - Two-player support (human vs human, human vs CPU)
  - Three difficulty levels: Easy (random with 20% mistakes), Normal (win/block/center/corners), Hard (minimax algorithm)
  - Win detection, draw detection, move validation
  - CPU turn handling with 500-1500ms delay
  - Score tracking (wins, losses, draws)
  - Game state management with notification callbacks

- [ ] **Design Main Game Interface**
  - Game title/header
  - Mode selector (CPU vs Human, Human vs Human)
  - Difficulty selector (Easy, Normal, Hard)
  - Status display showing current player/turn
  - 3x3 game board with interactive cells
  - Scoreboard (Player wins, CPU wins, Draws)
  - Action buttons (New Game, Play Again)
  - Rage meter visualization
  - Banter text display area
  - Audio controls

### Phase 2: Name Entry Gate

- [ ] **Create Name Entry Overlay**
  - Modal overlay that appears on first load
  - Text input requiring minimum 2 characters
  - Submit button to proceed to game
  - Blocks access until valid name entered

### Phase 3: Captcha System

- [ ] **Implement Fake Verification Challenges**
  - Math-based verification questions
  - Image selection tasks (fake)
  - Failure/retry simulation
  - Adds rage points on failure

### Phase 4: UI Chaos Behaviors

- [ ] **Implement Rage Meter System**
  - Rage level: 0-100 scale
  - Player loses to CPU: +15 rage
  - Player beats CPU: -15 rage
  - Click "Play Again": +8 rage
  - Click "New Game": +5 rage
  - Draw: +2 rage

- [ ] **Implement Click Delays and Jitter**
  - Cell clicks add 50-450ms random delay before X appears
  - Jitter animation on cell selection
  - 12% chance to trigger fake ad on click

- [ ] **Implement Button Dodging**
  - When rage > 30: 35% chance buttons move away on hover
  - Maximum 3 dodges per interaction

- [ ] **Implement Long-Press Requirement**
  - When rage > 40: 35% chance New Game requires hold (2 seconds)

- [ ] **Implement Confirm Modals**
  - When rage > 25 or restarts > 2: 25% chance confirm dialog appears
  - Yes/No buttons are reversed (confusing)

- [ ] **Implement Periodic Board Chaos**
  - When rage > 40: Board wiggles periodically

### Phase 5: Fake Ad System

- [ ] **Implement Ad Spawning System**
  - Auto-spawn every 15-45 seconds
  - 5 ad types: popup, overlay, countdown, chain, crawling
  - 37 predefined fake ads (spam/scammy content)
  - Ad frequency scales with rage level

- [ ] **Implement Deceptive Close Buttons**
  - Fake X button moves the ad away (doesn't close)
  - Real X requires waiting for countdown/timer
  - Multiple deceptive close attempts may trigger more ads

### Phase 6: Fake Adblocker Purchase

- [ ] **Create Premium Upgrade Modal**
  - "Remove Ads" option in UI
  - Pricing: $9.99/month or $99.99/lifetime
  - After "purchase": ads still appear but claim to be blocked
  - Psychological frustration element

### Phase 7: Audio System

- [ ] **Implement Audio Controls**
  - Volume slider
  - Mute toggle
  - Placeholder for future sound effects
  - Exposed controls for future audio events

### Phase 8: AI Commentary (Banter)

- [ ] **Implement Sarcastic Commentary System**
  - Generic messages during gameplay
  - Missed win opportunity taunts
  - "CPU trapped" celebrations
  - Move-specific commentary (center, corner, edge moves)
  - Game end messages (win, lose, draw)
  - Prediction updates on each move

### Phase 9: Additional Overlays

- [ ] **Implement Random Popups**
  - Fake "Update Available" notifications
  - Random surveys
  - Cookie consent dialogs
  - Triggered randomly during gameplay

---

## Testing Notes

### Manual Verification Steps

1. **Basic Gameplay**
   - Click cell → X appears after delay
   - CPU responds with O after delay
   - Win/draw detected correctly

2. **Difficulty Testing**
   - Easy: CPU makes random mistakes
   - Normal: CPU blocks and takes strategic positions
   - Hard: CPU is unbeatable

3. **Rage System Validation**
   - Lose → rage increases
   - Win → rage decreases
   - New Game/Play Again → rage increases
   - Draw → small rage increase

4. **Chaos Behavior Verification**
   - rage > 25: confirm modals appear
   - rage > 30: buttons dodge on hover
   - rage > 40: long-press required, board wiggles

5. **Fake Ads**
   - Ads appear periodically
   - Close buttons are deceptive

6. **Adblocker**
   - Purchase flow works
   - Ads still appear after "purchase"

7. **Banter**
   - Messages display throughout game
   - Different categories of commentary

### Validation Checklist

- [ ] Name entry accepts 2+ characters
- [ ] Name entry rejects 1 character
- [ ] Board cells accept X then O input
- [ ] Board rejects input on occupied cells
- [ ] Win detection works for all lines
- [ ] Draw detection works
- [ ] CPU makes move after player
- [ ] Score updates correctly
- [ ] Difficulty changes AI behavior
- [ ] Rage meter updates on events
- [ ] Fake ads appear periodically
- [ ] Adblocker modal appears
- [ ] Confirm modals reverse buttons
- [ ] Buttons dodge at high rage
- [ ] Banter messages display

---

## Design Choices

### Color Palette
- Primary: #ff0066 (hot pink)
- Secondary: #00ff99 (bright green)
- Accent: #ffff00 (yellow)
- Background Dark: #1a0a2e (deep purple)
- Background Darker: #0d0518 (darker purple)
- X Color: #ff4444 (red)
- O Color: #44ff44 (green)
- Rage Color: #ff3300 (orange-red)

### Typography
- Chaos Font: Comic Sans MS, Papyrus, cursive (intentionally jarring)

### Animation Effects
- Title pulse
- Winning cell highlight
- Text glitch
- Highlight pulse
- Popup scale-in
- Spinner rotation
- Close button pulse
- Cell jitter
- Board wiggle

### Rage Mechanics
- 0-100 scale with intensity multiplier
- Chaos behaviors unlock at thresholds (25, 30, 40)
- Rage persists across games until player wins
