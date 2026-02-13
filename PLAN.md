# RAGE T3 — Complete Recreation Plan

> **Build Rule**: Every implementation file must be **500 lines or fewer**. Split modules as needed.

---

## 1. Overview & Philosophy

RAGE T3 is a Tic-Tac-Toe game with intentionally frustrating UX designed to annoy and confuse the player. The core game logic is completely fair and accurate — the hostility lives entirely in the surrounding experience.

### Core Philosophy

- **Game Logic**: Works perfectly — fair rules, accurate AI, no cheating
- **UX/UI**: Intentionally frustrating — dodging buttons, misleading text, delayed responses, fake ads
- **Tone**: Sarcastic, condescending — "Built Slower, With More Feelings"

### Taglines

- Title: "RAGE T3"
- Subtitle: "Built Slower, With More Feelings"
- Footer: "This was a simple game once. We fixed that."

---

## 2. Architecture Overview

### Module Pattern

Each module is a self-contained unit that exports a public API to a shared global namespace. No module directly calls another module's internals — all inter-module communication uses either the **event notification system** or null-safe global checks.

### Dependency Graph

```
GameEngine (no dependencies)
  ↓ events
UIChaosController ──→ depends on: GameEngine, AdSystem, OverlaySystem
BanterEngine ──→ depends on: GameEngine
AudioEngine ──→ depends on: GameEngine, CaptchaSystem
NameEntryGate ──→ depends on: (none, triggers callback on complete)
CaptchaSystem ──→ depends on: (none, called by AudioEngine)
AdSystem ──→ depends on: AdblockerSystem, OverlaySystem, UIChaosController(rage)
AdblockerSystem ──→ depends on: AdSystem, AudioEngine, UIChaosController(rage)
OverlaySystem ──→ depends on: (none, standalone)
```

### Event Notification Contract

The **GameEngine** owns the notification bus. Other modules subscribe via:

```pseudo
GameEngine.onNotification(callback(eventName, eventData, fullGameState))
```

**Event types emitted:**

| Event              | Data                                          | When                        |
|--------------------|-----------------------------------------------|-----------------------------|
| `move`             | `{ index, nextPlayer }`                       | After any valid move        |
| `gameEnd`          | `{ winner, line? }` or `{ winner:null, draw:true }` | Game ends (win/draw)  |
| `reset`            | `null`                                        | Board reset                 |
| `cpuThinking`      | `true` / `false`                              | CPU turn start/end          |
| `modeChange`       | `"cpu"` / `"two-player"`                      | Mode switched               |
| `difficultyChange` | `"easy"` / `"normal"` / `"hard"`              | Difficulty changed          |

### Initialization (Boot Sequence)

1. All modules self-initialize on DOM ready
2. **UIChaosController** is the orchestrator:
   - Hides the main game container
   - Shows the **NameEntryGate** overlay
   - On name completion callback: shows game container, displays welcome banter, starts ad scheduling
3. Modules subscribe to GameEngine events independently
4. Audio starts on first user interaction (click/keydown/touch)

---

## 3. Module: Game Engine

**Purpose**: Pure game logic — rules, AI, state management. Zero UI knowledge.

### State Shape

```pseudo
STATE = {
  board: Array[9] of (null | "X" | "O"),
  currentPlayer: "X" | "O",
  mode: "cpu" | "two-player",
  difficulty: "easy" | "normal" | "hard",
  gameOver: boolean,
  winner: null | "X" | "O",
  winningLine: null | Array[3] of cellIndex,
  scores: { human: int, cpu: int, draws: int },
  moveCount: int,
  isProcessing: boolean
}
```

### Win Lines (8 total)

```pseudo
WIN_LINES = [
  [0,1,2], [3,4,5], [6,7,8],   // rows
  [0,3,6], [1,4,7], [2,5,8],   // columns
  [0,4,8], [2,4,6]              // diagonals
]
```

### Core Functions (Pseudo Code)

```pseudo
function checkWin(board):
  for each line in WIN_LINES:
    [a, b, c] = line
    if board[a] != null AND board[a] == board[b] == board[c]:
      return { winner: board[a], line: line }
  return null

function checkDraw(board):
  return getEmptyCells(board).length == 0 AND checkWin(board) == null

function getEmptyCells(board):
  return indices where board[i] == null

function checkImmediateWin(board, player):
  for each empty cell index:
    testBoard = copy(board)
    testBoard[index] = player
    if checkWin(testBoard): return index
  return null
```

### AI Strategies

```pseudo
function cpuMoveEasy():
  // 20% chance to IGNORE own winning move (derp)
  winCell = checkImmediateWin(board, "O")
  if winCell != null AND random() > 0.2: return winCell
  return randomEmptyCell()

function cpuMoveNormal():
  // Priority: win > block > center > corner > random
  win = checkImmediateWin(board, "O")
  if win != null: return win
  block = checkImmediateWin(board, "X")
  if block != null: return block
  if cell 4 is empty: return 4
  corners = empty cells from [0, 2, 6, 8]
  if corners not empty: return random(corners)
  return randomEmptyCell()

function cpuMoveHard():
  // Minimax algorithm — unbeatable
  bestScore = -Infinity
  for each empty cell:
    testBoard = copy(board)
    testBoard[cell] = "O"
    score = minimax(testBoard, depth=0, isMaximizing=false)
    if score > bestScore: bestScore = score; bestMove = cell
  return bestMove

function minimax(board, depth, isMaximizing):
  win = checkWin(board)
  if win: return (win.winner == "O") ? (10 - depth) : (depth - 10)
  if isDraw(board): return 0
  if isMaximizing:
    bestScore = -Infinity
    for each empty cell:
      board[cell] = "O"
      bestScore = max(bestScore, minimax(board, depth+1, false))
    return bestScore
  else:
    bestScore = +Infinity
    for each empty cell:
      board[cell] = "X"
      bestScore = min(bestScore, minimax(board, depth+1, true))
    return bestScore
```

### Move Function

```pseudo
function makeMove(index):
  if gameOver OR board[index] != null OR isProcessing: return false
  board[index] = currentPlayer
  moveCount++
  
  winResult = checkWin(board)
  if winResult:
    gameOver = true; winner = winResult.winner; winningLine = winResult.line
    if mode == "cpu": update scores (human++ or cpu++)
    emit("gameEnd", { winner, line })
    return true
  
  if checkDraw(board):
    gameOver = true; scores.draws++
    emit("gameEnd", { winner: null, draw: true })
    return true
  
  switchPlayer()
  emit("move", { index, nextPlayer: currentPlayer })
  
  if mode == "cpu" AND currentPlayer == "O" AND NOT gameOver:
    isProcessing = true
    emit("cpuThinking", true)
    after random delay (500-1500ms):
      compute CPU move based on difficulty
      isProcessing = false
      emit("cpuThinking", false)
      makeMove(cpuMoveIndex)
  
  return true
```

### Public API

```pseudo
GameEngine.makeMove(index)         → boolean
GameEngine.resetGame()             → void
GameEngine.setMode(mode)           → void (resets game)
GameEngine.setDifficulty(diff)     → void
GameEngine.getState()              → copy of state
GameEngine.canPlayerWin(player)    → boolean
GameEngine.hasWinningOpportunity(player) → boolean
GameEngine.onNotification(callback)→ void
GameEngine.PLAYERS = { X: "X", O: "O" }
GameEngine.WIN_LINES = [...]
```

### Unit Tests — Game Engine

```pseudo
TEST "empty board has 9 empty cells"
TEST "placing X on cell 0 sets board[0] to X"
TEST "cannot place on occupied cell"
TEST "cannot move when game is over"
TEST "win detected for all 8 lines"
TEST "draw detected when board full with no winner"
TEST "score increments correctly for human win, cpu win, draw"
TEST "easy CPU sometimes misses winning move (~20%)"
TEST "normal CPU always blocks opponent win"
TEST "normal CPU takes center when available"
TEST "hard CPU never loses (run 100 random games)"
TEST "player switches after valid move"
TEST "reset clears board, sets player to X, gameOver to false"
TEST "notification fires on move, gameEnd, reset"
TEST "getState returns a copy (not a reference)"
```

---

## 4. Module: UI Chaos Controller

**Purpose**: Orchestrator. Manages rage system, board rendering, button chaos, game flow, and DOM interactions.

### Rage Meter System

```pseudo
rageLevel = 0          // 0-100 scale
restartCount = 0
chaosIntensity = 1 + (rageLevel / 100)

Rage adjustments:
  Player loses to CPU:   +15
  Player beats CPU:      -15
  Click "Play Again":    +8
  Click "New Game":      +5
  Draw:                  +2
  
Rage is clamped to [0, 100]
Rage persists across games until player wins
```

### Chaos Behavior Thresholds

| Rage Level | Behavior                                          | Probability |
|------------|---------------------------------------------------|-------------|
| > 25       | Confirm modal appears before actions              | 25%         |
| > 25       | Confirm modal also triggers if restartCount > 2   | 25%         |
| > 30       | Buttons dodge away on mouse hover                 | 35%         |
| > 40       | "New Game" button requires long-press (1.5s hold) | 35%         |
| > 40       | Board wiggles periodically (every 3s check)       | 20%         |
| any        | Board jitters after moves                         | 25% × chaosIntensity |
| any        | Cell click adds 50-450ms random delay             | 100%        |
| any        | Cell click has 12% chance to trigger a fake ad    | 12%         |
| any        | Cell hover: 8% × chaosIntensity slight rotation   | 8%×chaos    |

### Button Dodge Mechanic

```pseudo
function makeButtonAnnoying(button):
  dodgeCount = 0
  on mouseenter:
    if rageLevel > 30 AND dodgeCount < 3 AND random() < 0.35:
      translate button by random (-22..22 px X, -12..12 px Y)
      dodgeCount++
      after 700ms: reset transform
```

### Long-Press Mechanic

```pseudo
on "New Game" mousedown:
  if rageLevel > 40 AND random() < 0.35:
    longPressRequired = true
    change button text to "Hold..."
    after 1500ms: longPressRequired = false, restore text
on mouseup:
  if longPressRequired: do nothing (cancel)
  else: proceed with new game action
```

### Confirm Modal

```pseudo
function maybeConfirm(action):
  if (rageLevel > 25 OR restartCount > 2) AND random() < 0.25:
    show confirm modal
  else:
    execute action immediately

Confirm modal content:
  - Random message from: ["Abandon this timeline?", "Really? Again?", "Warning: regret.", "Reset failure?", "Are you CERTAIN?"]
  - "Yes" button label: "Absolutely Not"
  - "No" button label: "Yes, Please"
  - BOTH buttons execute the action (trolling)
```

### Thinking Overlay

When CPU is "thinking", show overlay on the board with random text:
```
["Thinking...", "Calculating...", "Analyzing...", "Pretending..."]
```
Includes a spinning animation indicator.

### Periodic Chaos

```pseudo
every 5000ms:
  if random() < 0.15: slightly resize prediction text (14-20px)

every 3000ms:
  if rageLevel > 40 AND random() < 0.2: apply wiggle animation to board for 300ms
```

### Game-Over Overlay

Full-screen overlay with:
- Title: "X Wins!", "O Wins!", or "Draw!"
- Message (CPU mode):
  - X wins: "Glitch. We will fix."
  - O wins: "As predicted."
  - Draw: "Neither won."
- Message (two-player mode):
  - X wins: "Player X wins!"
  - O wins: "Player O wins!"
  - Draw: "Neither won."
- Button labeled "Torture Me Again" (adjusts rage +8 on click)

### Public API

```pseudo
UIChaosController.getRageLevel() → int
UIChaosController.adjustRage(amount) → void
```

### Unit Tests — UI Chaos Controller

```pseudo
TEST "rage starts at 0"
TEST "rage clamps to [0, 100]"
TEST "adjustRage(15) increases rage by 15"
TEST "adjustRage(-15) decreases rage by 15"
TEST "cell click delay is between 50-450ms"
TEST "board updates correctly after move event"
TEST "winning cells get highlight animation"
TEST "scores display updates on gameEnd"
TEST "game-over overlay shows on gameEnd event"
TEST "game-over overlay hides on reset"
TEST "confirm modal both buttons execute action"
TEST "button dodge only fires when rage > 30"
TEST "long press only required when rage > 40"
TEST "thinking overlay shows when cpuThinking=true"
TEST "thinking overlay hides when cpuThinking=false"
```

---

## 5. Module: Name Entry Gate

**Purpose**: Forces player to enter a name before playing. Each character slot uses a randomly selected torture input method.

### Mechanics

- 6 character slots displayed
- Minimum 4 non-blank characters required to submit
- Each slot click randomly assigns one of 3 input methods (never same method twice in a row)
- Submit and Reset buttons randomly swap positions, labels, and styling

### Three Input Methods

#### 1. Keyboard (Shuffled)
```pseudo
- First time: QWERTY layout
- Every subsequent render: letters are SHUFFLED randomly
- Player selects a letter, then clicks CONFIRM
- Alphabet: A-Z plus underscore (_) = 27 characters
- Grid layout: 7 columns
```

#### 2. Slider (Up-Only)
```pseudo
- Range slider from 0 to 26 (maps to A-Z, _)
- Slider can ONLY go UP — dragging down is blocked
- Player slides to desired letter, clicks CONFIRM
- If slider goes past desired letter, must use a different slot or method
```

#### 3. Increment (+/-)
```pseudo
- Two buttons: "+" and "-"
- "+" cycles forward through alphabet (wraps from _ back to A)
- "-" button does NOTHING except increase rage (+1)
- Player clicks + until desired letter, clicks CONFIRM
```

### Troll Submit/Reset Buttons

```pseudo
function renderButtons():
  // 50% chance buttons swap positions
  shuffle = random() < 0.5
  
  submitButton:
    color: randomly green or red (swapped with reset)
    label has 3 layers:
      tiny text (above): random from ["definitely not", "absolutely", "NOT", "seriously", "actually", "surely"]
      main text: random from ["RESET", "SUBMIT", "START", "BEGIN", "ENTER", "GO"]
      conf text (below): "submit" with sub-text "(click me)" or "(need 5+)"
    disabled if fewer than 4 characters filled
    NOTE: sub-text shows "(need 5+)" but actual threshold is 4 — deliberate troll mismatch
  
  resetButton:
    color: opposite of submit
    label has 3 layers:
      tiny text: random from ["NOT", "DO NOT", "NEVER", "ABSOLUTELY NOT", "WARNING:", "NO!!!"]
      main text: random from ["SUBMIT", "CONFIRM", "START", "ACCEPT", "CONTINUE", "PROCEED"]
      conf text: "reset name" with sub-text "(clears all)"
    always clears all 6 slots and adjusts rage +3
```

### Public API

```pseudo
NameEntryGate.show(callback) → void
// callback(playerName: string) is called when player completes entry
```

### Unit Tests — Name Entry Gate

```pseudo
TEST "overlay appears on show()"
TEST "submit disabled with fewer than 4 characters"
TEST "submit enabled with 4+ characters"
TEST "each slot click assigns random method (not same as previous)"
TEST "keyboard shuffles after first render"
TEST "slider cannot decrease value"
TEST "increment - button increases rage but does not change letter"
TEST "increment + cycles through alphabet correctly"
TEST "reset clears all slots"
TEST "submit callback returns name string of filled characters"
TEST "overlay removed after submit"
TEST "buttons randomly swap positions"
```

---

## 6. Module: Captcha System

**Purpose**: Fake CAPTCHA that gates volume reduction and music muting.

### When It Triggers

- Reducing volume **below 20%** (from ≥ 20%)
- Toggling **mute music** on

### Mechanics

```pseudo
SYMBOLS = ['X', 'O', '@', '#', '$', '%', '&', '*', '+', '=', '?']

function showCaptcha(callback, operationLabel):
  targetSymbol = random(SYMBOLS)
  // Place target symbol in exactly 3 random cells
  correctPositions = 3 unique random indices from 0-8
  // Fill remaining 6 cells with different random symbols
  
  Display:
    Title: "PROVE YOU ARE HUMAN"
    Instruction: "To {operationLabel}, select all squares containing:"
    Target symbol displayed large
    "(Select exactly 3 squares)"
    3×3 grid of symbol buttons
    VERIFY button (disabled until ≥1 selected)
    NEVER MIND button (closes, rage +3)
    Error area
  
  On VERIFY:
    if selected cells match correctPositions exactly:
      close modal, execute callback
    else:
      show "WRONG! Try again or suffer."
      clear selections, rage +5
  
  On NEVER MIND:
    close modal, rage +3, callback not executed

function needsCaptcha(newValue, currentValue):
  return newValue < 20 AND currentValue >= 20
```

### Public API

```pseudo
CaptchaSystem.showCaptcha(callback, operationLabel) → void
CaptchaSystem.needsCaptcha(newValue, currentValue) → boolean
```

### Unit Tests — Captcha System

```pseudo
TEST "needsCaptcha returns true when going from 25 to 15"
TEST "needsCaptcha returns false when going from 15 to 10 (already below)"
TEST "needsCaptcha returns false when going from 50 to 30"
TEST "captcha shows with 3 correct targets"
TEST "correct selection triggers callback"
TEST "incorrect selection shows error and adjusts rage +5"
TEST "cancel adjusts rage +3 and does not call callback"
TEST "verify button disabled with 0 selections"
```

---

## 7. Module: Fake Ad System

**Purpose**: Spawns various types of fake popup ads that annoy the player.

### Ad Types (5)

| Type       | Description                                                      |
|------------|------------------------------------------------------------------|
| `popup`    | Fixed-position popup with fake X (moves ad) and real X (hidden)  |
| `overlay`  | Full-screen dimmed overlay with centered card, dismiss button    |
| `countdown`| Popup with timer counting down from 8, X only appears at 0      |
| `chain`    | Spawns 3 popups in sequence with 200ms delay, labeled "AD 1/3"  |
| `crawling` | Bottom-screen ticker/crawler that scrolls text, auto-removes 12s|

### Ad Content Database (27 entries)

Each ad has: **title (t)**, **body (b)**, **icon text (i)**, **button label (k)**

```pseudo
ADS = [
  { t:"CONGLATURATION!!!", b:"You are our 1,000,000th visitor!", i:"WINNER", k:"CLAIM" },
  { t:"47 VIRUSES FOUND!", b:"Download FREE antivirus now!", i:"VIRUS", k:"DL" },
  { t:"Hot Singles Nearby", b:"They want to play games!", i:"LOVE", k:"FIND" },
  { t:"Lose Weight FAST", b:"Doctors HATE this trick!", i:"DIET", k:"MORE" },
  { t:"WON $1,000,000!", b:"Nigerian Prince shares fortune!", i:"CASH", k:"GET" },
  { t:"FATAL ERROR 404", b:"Game crashing! Fix now!", i:"ERR", k:"FIX" },
  { t:"Warranty Expired", b:"Renew now to continue!", i:"WARN", k:"PAY" },
  { t:"FREE Bitcoin!", b:"Mine crypto while playing!", i:"BTC", k:"MINE" },
  { t:"Your IQ is 180+!", b:"Prove genius (needs phone)", i:"IQ", k:"PROVE" },
  { t:"Local Mom Trick", b:"Earn $8,473/day!", i:"$$$", k:"RICH" },
  { t:"SLOW COMPUTER", b:"Download optimizer NOW!", i:"SLOW", k:"FAST" },
  { t:"100th VISITOR!", b:"Spin wheel for prizes!", i:"SPIN", k:"GO" },
  { t:"Meeting Hot Girls", b:"3 miles! Play together!", i:"GIRL", k:"MEET" },
  { t:"BROWSER HIJACKED", b:"Scan now for FREE!", i:"SCAN", k:"OK" },
  { t:"SECRET Cheat", b:"Gamers HATE this!", i:"CHEAT", k:"SEE" },
  { t:"Tinder 4 Gamers", b:"Find your Player 2!", i:"<3", k:"LOVE" },
  { t:"FREE V-Bucks!", b:"No survey! Just click!", i:"VB", k:"GET" },
  { t:"Account At Risk", b:"Suspicious Nigeria login!", i:"LOCK", k:"SEC" },
  { t:"Flash Required", b:"Install safe Flash Player", i:"ZAP", k:"INST" },
  { t:"FREE PS5!", b:"Pay $899 shipping!", i:"PS5", k:"CLM" },
  { t:"IP EXPOSED", b:"Hackers see you! Buy VPN!", i:"VPN", k:"HIDE" },
  { t:"Memory Full", b:"Clear 47GB junk now!", i:"MEM", k:"CLR" },
  { t:"Better TTT", b:"Try NEW version +MORE ads!", i:"+", k:"UP" },
  { t:"Win iPhone 15!", b:"Answer 847 questions!", i:"PHONE", k:"START" },
  { t:"Lucky Day!", b:"Click monkey 3 times!", i:"MONKEY", k:"CLK" },
  { t:"Subscription!", b:"Pay $29.99 or lose!", i:"PAY", k:"SUB" },
  { t:"Accept Cookies?", b:"Accept all 847 cookies?", i:"COOKIE", k:"OK" }
]
```

### Popup Ad Mechanics

```pseudo
function spawnPopupAd():
  if adblocker active: skip
  if activeAds >= 5: skip
  
  pick random ad from ADS
  create popup element at random screen position
  
  Fake close button (labeled "X"):
    on click: MOVES the ad to a new random position (does not close)
    also repositions real close button, rage +2
  
  Action button (ad.k label):
    on click: rage +3, spawn ANOTHER popup 100ms later
  
  Real close button:
    small circular button placed at random offset around ad edges
    6 possible positions (corners + top-center + bottom-center)
    on click: actually removes the ad
  
  rage +1 just for spawning

function spawnOverlayAd():
  full-screen semi-transparent backdrop
  40% chance: also adds a dim overlay (from OverlaySystem)
  centered white card with ad content
  DISMISS button: removes overlay, rage +5, then spawns popup 300ms later
  dim overlay: 30% chance persists after dismiss, 70% removed
  rage +3 for spawning

function spawnCountdownAd():
  popup with countdown starting at 8
  every 1s: decrement counter, display "SKIP IN {n}"
  at 0: show "CLICK X", style changes, real close button appears
  no close button available during countdown
  rage +2 for spawning

function spawnChainAd():
  spawn 3 popups at 200ms intervals
  each labeled "AD 1/3", "AD 2/3", "AD 3/3"
  staggered positions (offset by 50px X, 35px Y per ad)
  each has its own real close button
  rage +3 for chain

function spawnCrawlingAd():
  bottom-of-screen ticker bar
  gradient background (pink → yellow → green)
  text scrolls from right to left over 12 seconds
  auto-removes after 12s
  rage +1 for spawning
```

### Ad Scheduling

```pseudo
function scheduleFakeAds():
  after 5-13 seconds: spawn first ad
  every 18-30 seconds: 35% + (rage/200) chance to spawn
  every 30 seconds: 25% chance crawling ad
```

### Public API

```pseudo
AdSystem.scheduleFakeAds() → void
AdSystem.spawnFakeAd(type?) → void
AdSystem.triggerAd() → void
AdSystem.setRageLevel(level) → void
```

### Unit Tests — Fake Ad System

```pseudo
TEST "popup spawns and is added to DOM"
TEST "popup fake X repositions ad instead of closing"
TEST "popup real X actually removes ad"
TEST "popup action button spawns another ad"
TEST "overlay spawns with backdrop"
TEST "overlay dismiss triggers another popup"
TEST "countdown starts at 8 and decrements"
TEST "countdown real X only appears at 0"
TEST "chain spawns exactly 3 ads"
TEST "crawling ad auto-removes after 12s"
TEST "maximum 5 active ads limit respected"
TEST "ads blocked when adblocker active"
TEST "ad content database has 27 entries"
```

---

## 8. Module: Adblocker System

**Purpose**: Fake "premium" feature. Player "pays" via BTC donation, ads blocked for 30 minutes, then increasingly aggressive nags to re-purchase.

### Configuration Constants

```pseudo
BTC_ADDRESS = "bc1qpf92y5ugv4dlx5u0n92lcv0g3fkqmc28qpjagp"
BLOCK_DURATION = 30 minutes
NAG_INTERVAL = every 5 minutes
URGENT_NAG_START = last 60 seconds
URGENT_NAG_INTERVAL = every 10 seconds
FINAL_COUNTDOWN = last 10 seconds
```

### Purchase Modal

```pseudo
Display:
  Title: "REMOVE ADS - 30 MIN"
  "Donate ANY BTC amount to block ads!"
  "Send to:" + BTC_ADDRESS (monospace, copyable)
  "(We trust you. No way to verify. Or do we?)"
  
  Button "I PAID - ACTIVATE": activates blocker
  Button "I LOVE ADS": closes modal, rage +10
```

### Blocker Lifecycle

```pseudo
function activateBlocker():
  isBlocked = true
  blockerEndTime = now + 30 minutes
  clear all existing ads from DOM
  show countdown status indicator (bottom-right corner)
  schedule nag timeline
  play win sound effect

STATUS INDICATOR:
  Shows "Ad-Free: MM:SS" countdown
  Normal style: green border, green text
  Under 60 seconds: pulsing red style

NAG TIMELINE:
  Every 5 min: top banner "Ad-free expires in {N} min!"
    with EXTEND button (opens purchase modal) and Later button
    auto-dismiss after 8 seconds
  
  Last 60 seconds → URGENT NAGS every 10s:
    flashing red/orange top banner "ADS RETURN IN {N}s!"
    with EXTEND button
    plays warning sound
  
  Last 10 seconds → FINAL COUNTDOWN:
    full-screen red pulsing overlay
    centered box with large countdown number (pulsing animation)
    "ADS RETURNING!" warning text
    EXTEND NOW button
    plays siren sound each second (sawtooth oscillator, 440-640Hz, 100ms)
  
  At 0: deactivateBlocker()

function deactivateBlocker():
  isBlocked = false
  clear all nag elements and timers
  remove status indicator
  rage +20
  show alert: "AD-BLOCKER EXPIRED! The ads have returned!"
```

### Public API

```pseudo
AdblockerSystem.showPurchaseModal() → void
AdblockerSystem.isBlocked() → boolean
```

### Unit Tests — Adblocker System

```pseudo
TEST "purchase modal shows BTC address"
TEST "I PAID activates blocker"
TEST "I LOVE ADS closes modal and adds rage"
TEST "blocker clears existing ads"
TEST "status shows countdown"
TEST "nag banner appears at intervals"
TEST "urgent banner replaces normal nag under 60s"
TEST "final countdown appears under 10s"
TEST "deactivation adds rage +20"
TEST "deactivation shows alert"
TEST "isBlocked returns false after expiration"
```

---

## 9. Module: Audio Engine

**Purpose**: Synthesized audio using Web Audio API. Background music, move sounds, game-end sounds, and mood-based intensity.

### Sound Generation

```pseudo
function playTone(frequency, duration, waveType, gainValue):
  create oscillator with waveType at frequency
  create gain node with gainValue × masterVolume
  exponential ramp gain to near-zero over duration
  connect oscillator → gain → destination
  start and auto-stop after duration

function playChord(frequencies, duration, waveType):
  for each frequency: playTone(frequency, duration, waveType, 0.15)
```

### Note Map

```pseudo
NOTES = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
  A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25
}
```

### Background Melody Loop

```pseudo
MELODY = [
  {C4, 0.3}, {E4, 0.3}, {G4, 0.3}, {C5, 0.6},
  {B4, 0.3}, {G4, 0.3}, {E4, 0.3}, {C4, 0.6},
  {D4, 0.3}, {F4, 0.3}, {A4, 0.3}, {D5, 0.6},
  {C5, 0.3}, {A4, 0.3}, {F4, 0.3}, {D4, 0.6}
]

Played with square wave at 0.1 gain
Note interval: 400ms
30% chance each note: add slightly detuned harmony (freq × 1.02, sine wave, 0.05 gain)
Loops forever (wraps melody index)
```

### Sound Effects

```pseudo
MOVE SOUNDS:
  X move: base=300Hz + (cellIndex % 3) × 50Hz variation
    sine tone 0.15s + triangle tone 0.1s
  O/CPU move: ascending three-tone sequence
    400Hz (0.1s) → 500Hz (0.15s) → 600Hz (0.2s) with 80ms gaps

GAME END SOUNDS:
  Win: ascending chord — 523→659→784Hz (square), then chord of all three
  Lose: descending — 600→500→400→300→200Hz (sawtooth→triangle→sine)
  Draw: flat tone 400Hz→380Hz (sine), "meh" sound
```

### Mood System

```pseudo
function updateMusicMood(rageLevel, cpuCanWin):
  if rageLevel > 60: increase music gain to 50%
  if rageLevel > 80: increase music gain to 70%
  if rageLevel > 70 AND random() < 0.4:
    play random low-frequency dissonance (150-250Hz, sawtooth, 0.05 gain)
```

### Volume & Mute (Gated by Captcha)

```pseudo
function setVolume(newVolume):
  if going below 20% from ≥20%: show captcha first
  on captcha success: apply volume
  otherwise: apply volume directly

function toggleMusic(muted):
  if muting: show captcha first
  on captcha success: stop background music
  if unmuting: resume/start music
```

### Initialization

```pseudo
Audio starts on first user interaction (click, keydown, or touch)
AudioContext may be suspended — resume on interaction
Background music begins automatically after first interaction
```

### Public API

```pseudo
AudioEngine.setVolume(0-1) → void
AudioEngine.toggleMusic(boolean) → void
AudioEngine.playMoveSound(player, cellIndex) → void
AudioEngine.playGameEndSound("win"|"lose"|"draw") → void
AudioEngine.updateMusicMood({rageLevel, cpuCanWin}) → void
```

### Unit Tests — Audio Engine

```pseudo
TEST "initAudio creates AudioContext"
TEST "playTone creates oscillator with correct frequency"
TEST "background melody loops after all 16 notes"
TEST "move sound pitch varies with cell index"
TEST "win sound plays ascending chord"
TEST "lose sound plays descending sequence"
TEST "volume captcha triggers when going below 20%"
TEST "mute captcha triggers on mute toggle"
TEST "music stops when muted"
TEST "music resumes when unmuted"
TEST "mood increases gain at high rage"
TEST "dissonance plays at rage > 70"
```

---

## 10. Module: Banter & Commentary Engine

**Purpose**: Sarcastic commentary, move reactions, predictions, and game-end taunts.

### Banter Message Categories

```pseudo
BANTER.generic = [
  "Bold move. Wrong, but bold.",
  "Ah yes, the classic 'corner-then-lose' strategy.",
  "Fascinating choice. Tell me more about your approach.",
  "I see what you're doing. It won't work.",
  "Every move brings you closer to your destiny.",
  "Interesting. Most people don't choose that.",
  "Are you playing 4D chess or just losing?",
  "That's certainly... a move.",
  "Your confidence is adorable.",
  "I've seen this before. It didn't end well."
]

BANTER.missedWin = [
  "Interesting choice. You like challenges, apparently.",
  "You had a winning move. You chose... differently.",
  "Bold strategy: ignoring the obvious win.",
  "Sometimes the best move is the one you didn't make. Not this time though.",
  "Do you hate winning? Just curious."
]

BANTER.cpuTrapped = [
  "I'm sure this is fine. For me.",
  "Ever feel like you're walking into something?",
  "Don't worry, this will all be over soon.",
  "The trap has been set. You're welcome.",
  "I can see the future, and it's not great for you."
]

BANTER.centerMoves = [
  "Center. Classic. Predictable.",
  "Ooh, the center! No one ever starts there!",
  "The power move. Or so you think.",
  "Center of attention, just like you want."
]

BANTER.cornerMoves = [
  "Corner strategy? How original.",
  "Cornering yourself already? Interesting.",
  "Corner. Bold. Wrong, but bold."
]

BANTER.edgeMoves = [
  "Edge play. Living dangerously.",
  "The edge moves are always the... interesting ones.",
  "Hugging the edge, I see."
]
```

### Prediction Messages

```pseudo
PREDICTIONS.cpuWinning = [
  "I can see the future, and it's not great for you.",
  "Spoiler alert: this ends in your tears.",
  "3... 2... 1... your doom approaches.",
  "The math says you lose. So does reality.",
  "Your defeat is inevitable. Just like this game."
]

PREDICTIONS.playerWinning = [
  "Okay, okay, don't get cocky.",
  "You might actually win this one. Boring.",
  "Wait, are you... good? That wasn't in the plan.",
  "Lucky streak detected.",
  "The simulation is glitching. Fixing..."
]

PREDICTIONS.uncertain = [
  "Too close to call. My money's on chaos.",
  "The future is murky. Like your strategy.",
  "Quantum outcome: you're both winning and losing.",
  "I predict... entertainment. For me.",
  "Could go either way. Probably not yours though.",
  "Calculating... ERROR: too much hope detected."
]

PREDICTIONS.drawLikely = [
  "Draw incoming. How anticlimactic.",
  "You're both equally matched. In mediocrity.",
  "Stalemate is a diet win.",
  "They say a draw is better than a loss. They lied."
]
```

### Game End Messages

```pseudo
GAME_END.win = [
  "Glitch in the simulation. Please try again so I can fix that.",
  "Impossible! ...Actually, just unlikely.",
  "You won. I'm not mad. Just disappointed... in the RNG.",
  "Fine. You earned this one. Don't let it go to your head.",
  "This was a test. You passed. Now try again."
]

GAME_END.lose = [
  "As predicted... by literally everyone.",
  "Defeat is just nature's way of saying 'try harder.'",
  "Every loss is a learning opportunity. Learn faster.",
  "GG. No RE. Actually we have RE. Try again.",
  "Your journey continues. Downward."
]

GAME_END.draw = [
  "Stalemate. That's... technically not losing.",
  "Draw! Neither of you won. Consolation prize: nothing.",
  "When neither wins, everyone loses a little.",
  "Equally matched in your shared mediocrity.",
  "A draw is just a win stretched too thin."
]

SPECIAL CASE — Two-player mode, O wins:
  Hardcoded message: "O wins! Justice for circles everywhere."
  (not from an array — always this exact string)
```

### Thinking (CPU Turn) Messages

```pseudo
THINKING = [
  "Thinking...",
  "Calculating your doom...",
  "Analyzing failure points...",
  "Consulting the dark patterns...",
  "Pretending to try...",
  "Searching for your weakness...",
  "Loading disappointment...",
  "Generating excuses..."
]
```

### Position Analysis

```pseudo
function analyzePosition():
  return {
    playerCanWin: can X win immediately,
    cpuCanWin: can O win immediately,
    centerTaken: board[4] != null,
    cornersTaken: count of non-null cells in [0,2,6,8],
    playerMissedWin: X could have won but didn't (checked when it's O's turn),
    cpuHasFork: CPU has 2+ winning moves available
  }
```

### Banter Selection Logic

```pseudo
function generateMoveBanter(moveIndex):
  analysis = analyzePosition()
  
  Priority order:
  1. If playerMissedWin AND random() < 0.7 → missedWin message
  2. If cpuHasFork AND random() < 0.6 → cpuTrapped message
  3. If moveIndex == 4 → centerMoves message
  4. If moveIndex in [0,2,6,8] → cornerMoves message
  5. If moveIndex in [1,3,5,7] → edgeMoves message
  6. Fallback → generic message

function generatePrediction():
  if cpuCanWin AND random() < 0.8 → cpuWinning prediction
  else if playerCanWin:
    30% chance → lie with cpuWinning prediction (chaos!)
    70% chance → playerWinning prediction
  else → uncertain prediction
```

### Timing

```pseudo
Banter updates: 200-500ms after move
Prediction updates: 400-800ms after move
Game end banter: 800ms after game end
Initial prediction: "Calculating your failure probability..." → then real prediction at 2.5s
```

### Public API

```pseudo
BanterEngine.onMove(data) → void
BanterEngine.onGameEnd(result, gameState) → void
BanterEngine.getRandomThinkingMessage() → string
```

### Unit Tests — Banter Engine

```pseudo
TEST "generic banter has 10 messages"
TEST "missedWin banter has 5 messages"
TEST "cpuTrapped banter has 5 messages"
TEST "center move triggers centerMoves banter"
TEST "corner move triggers cornerMoves banter"
TEST "edge move triggers edgeMoves banter"
TEST "missed win condition detected correctly"
TEST "prediction lies about player winning 30% of time"
TEST "game end win message selected from win array"
TEST "game end lose message selected from lose array"
TEST "game end draw message selected from draw array"
TEST "banter display updates text content"
TEST "prediction display updates text content"
```

---

## 11. Module: Screen Overlay System

**Purpose**: Random translucent screen-wide overlays that make reading harder but don't block clicks (pointer-events: none).

### Overlay Types

```pseudo
OVERLAYS = [
  { type: "dim",       duration: [2-6s],   canPersist: true,  style: black 40% opacity },
  { type: "red",       duration: [1.5-4s], canPersist: false, style: red 15% opacity },
  { type: "green",     duration: [1.5-4s], canPersist: false, style: green 10% opacity },
  { type: "blue",      duration: [2-5s],   canPersist: true,  style: blue 20% opacity },
  { type: "yellow",    duration: [1.5-3.5s], canPersist: false, style: yellow 12% opacity },
  { type: "noise",     duration: [3-8s],   canPersist: true,  style: SVG fractalNoise filter at 8% opacity },
  { type: "scanlines", duration: [2-5s],   canPersist: false, style: repeating 1px black lines },
  { type: "vignette",  duration: [3-7s],   canPersist: true,  style: radial gradient (clear center → dark edges) },
  { type: "flicker",   duration: [0.5-1.5s], canPersist: false, style: rapid opacity oscillation 0.3-0.5 }
]
```

### Behavior

```pseudo
function showRandomOverlay():
  if already showing a non-persistent overlay: skip
  pick random overlay type
  duration = random within range
  
  if canPersist AND random() < 0.3:
    add as persistent (can stack)
    50% chance: auto-remove after extra 5-15 seconds
    50% chance: stays indefinitely until page action
  else:
    show for duration, then fade out (0.5s opacity transition)

Triggering:
  - Every 15 seconds: 15% chance random overlay
  - After N clicks (threshold = 5 + random 0-9): show random overlay
  
Ad dim overlay (from AdSystem):
  - Special "dim" overlay at z-index 5500
  - 60% chance: auto-removes after 3-10 seconds
  - 40% chance: persists until manually removed
```

### Public API

```pseudo
OverlaySystem.showRandomOverlay() → void
OverlaySystem.showAdDimOverlay() → element reference
OverlaySystem.removeOverlay(element) → void
```

### Unit Tests — Screen Overlay System

```pseudo
TEST "overlay element has pointer-events none"
TEST "only one non-persistent overlay at a time"
TEST "persistent overlays can stack"
TEST "overlay fades out with opacity transition"
TEST "click counter triggers overlay at threshold"
TEST "dim overlay has correct z-index"
TEST "removeOverlay removes element from DOM"
```

---

## 12. Design System

### Color Palette (Design Tokens)

```pseudo
PRIMARY:       #ff0066  (hot pink)
SECONDARY:     #00ff99  (bright green)
ACCENT:        #ffff00  (yellow)
BG_DARK:       #1a0a2e  (deep purple)
BG_DARKER:     #0d0518  (darker purple)
TEXT:           #ffffff  (white)
X_COLOR:       #ff4444  (red)
O_COLOR:       #44ff44  (green)
RAGE_COLOR:    #ff3300  (orange-red)
```

### Typography

```pseudo
CHAOS_FONT: Comic Sans MS, Papyrus, cursive, sans-serif
  (intentionally jarring — part of the frustration design)
```

### Background

```pseudo
Full-viewport gradient: 135deg from BG_DARKER → BG_DARK → #2d1b4e
No scroll (viewport locked)
```

### Animation Catalog

| Name              | Type     | Duration | Easing          | Description                                   |
|-------------------|----------|----------|-----------------|-----------------------------------------------|
| `title-pulse`     | scale    | 2s       | ease-in-out     | Title scales 1→1.05→1 (infinite loop)         |
| `winning-cell`    | scale    | 0.5s     | ease            | Winning cells pulse 1→1.1→1 (infinite)        |
| `text-glitch`     | opacity  | 3s       | ease-in-out     | Subtle opacity flicker 1→0.9→1 (infinite)     |
| `highlight-pulse` | glow     | 1.5s     | ease-in-out     | Text shadow grows 5px→25px (infinite)          |
| `spin`            | rotate   | 1s       | linear          | Full 360° rotation (thinking spinner)          |
| `shake`           | translateX | 0.5s   | ease-in-out     | Rapid left-right shake ±5px                    |
| `wiggle`          | rotate   | 0.3s     | ease-in-out     | Subtle rotation ±3° (infinite)                 |
| `jitter`          | translate | 0.1s    | ease-in-out     | Quick random offset ±2px                       |
| `popup-appear`    | scale    | 0.3s     | ease            | Ad popup scales 0.5→1 with opacity             |
| `close-btn-pulse` | scale    | 1s       | ease-in-out     | Real close button pulses 1→1.1→1               |
| `crawl`           | translateX | 12s    | linear          | Text scrolls from 100vw to -200%               |
| `flicker`         | opacity  | 0.1s     | -               | Rapid flicker 0.3→0.5 (overlay)                |
| `urgent-pulse`    | opacity  | 0.2s     | -               | Nag bar pulsing 1→0.7                           |

### Component Style Specs

#### Game Container
- Max width: 420px, centered
- Flex column layout, full viewport height
- Padding: 8px

#### Board
- 3×3 grid with 4px gap
- Background: PRIMARY color
- Border radius: 10px
- Glow shadow: 0 0 20px rgba(255,0,102,0.5)
- Max width: 220px

#### Board Cells
- Square aspect ratio (1:1)
- Background: BG_DARK
- Font size: 2rem, bold
- Hover (not taken): slight background lighten + scale 1.05
- Taken: cursor not-allowed
- X cells: X_COLOR with 8px text glow
- O cells: O_COLOR with 8px text glow
- Winning: golden background (rgba 255,215,0,0.3) + pulse animation

#### Chaos Buttons
- Background: SECONDARY
- Text: BG_DARK (dark on green)
- Border: 2px solid ACCENT
- Border radius: 6px
- Box shadow: 4px 4px 0 PRIMARY, 8px 8px 0 translucent black
- Hover: translate(-2px, -2px) with larger shadow
- Transition: 0.8s ease (intentionally sluggish)
- Bold text with subtle text shadow

#### Status Panel
- Black 40% opacity background
- SECONDARY border
- Contains: current player, prediction, rage meter

#### Rage Meter
- Bar: 100px max width, 12px height
- Border: 2px solid RAGE_COLOR
- Fill gradient: yellow → orange → RAGE_COLOR
- Fill width transitions over 0.5s

#### Scoreboard
- Black 30% opacity background
- ACCENT border
- Three score items: Human, Computer, Draws
- Score labels: SECONDARY, 0.6rem
- Score values: 1rem bold

#### Banter Display
- Black 50% opacity background
- SECONDARY dashed border
- 0.7rem font, centered, minimum height 30px

#### Modal (Confirm)
- Fixed fullscreen black 85% opacity backdrop, z-index 1000
- Content box: BG_DARK background, PRIMARY border, max 250px
- Two buttons side by side

#### Game-Over Overlay
- Fixed fullscreen black 90% opacity, z-index 2000
- Title: 1.5rem, PRIMARY color with glow
- Button: "Torture Me Again"

#### Audio Controls
- Positioned absolute top-right
- Link-style text, 1rem
- Panel: black 90% background, absolute dropdown
- Volume slider: 80px width
- Mute checkbox

#### Fake Ad Popup
- Fixed position, white gradient background
- 3px PRIMARY border, rounded
- Max width: 260px, z-index 5000
- Header: gradient pink→orange bar
- Image placeholder: gradient background with icon text
- Animated popup-appear entrance

#### Real Close Button
- Fixed position, red circle, 25px diameter
- Yellow border, z-index 5001
- Pulsing animation
- Placed at random offset around parent ad

---

## 13. View Layout

### Main Game Screen Elements (in order)

1. **Header**: Title "RAGE T3" (pulsing) + subtitle
2. **Top Bar**: Mode selector (dropdown: "vs Computer" / "2 Players") + Difficulty buttons ("Easy", "Normal" [default selected], "Hard")
3. **Status Panel**:
   - Turn indicator showing current player ("X" or "O")
   - Prediction text (italic, SECONDARY color)
   - Rage meter (bar + percentage label)
4. **Board Container** (relative positioned for overlay):
   - 3×3 game board (9 clickable cells)
   - Thinking overlay (centered over board, hidden by default)
5. **Scoreboard**: Human wins | Computer wins | Draws
6. **Action Buttons**: "New Game" button
7. **Banter Display**: Commentary text area
8. **Audio Controls** (absolute top-right):
   - "Remove Ads" link → opens adblocker purchase modal
   - "Sound" link → toggles audio settings panel
   - Audio panel: volume slider + mute checkbox
9. **Footer**: "This was a simple game once. We fixed that."

### Overlay Screens (layered on top)

- **Name Entry Gate** (z-index 9999) — shown on first load
- **Captcha Modal** (z-index 9000)
- **Confirm Modal** (z-index 1000)
- **Game-Over Overlay** (z-index 2000)
- **Fake Ads** (z-index 5000-5001)
- **Adblocker Modal** (z-index 9500)
- **Nag Bars** (z-index 9400-9490)
- **Screen Overlays** (z-index 100, pointer-events none)

---

## 14. Module Initialization Order

```pseudo
1. GameEngine initializes (sets up state, exports API)
2. NameEntryGate available (waits for show() call)
3. CaptchaSystem available (waits for showCaptcha() call)
4. AdblockerSystem initializes (adds styles on demand)
5. AdSystem initializes (exports API, waits for scheduleFakeAds())
6. OverlaySystem initializes (starts click listener + periodic timer)
7. UIChaosController initializes (the main orchestrator):
   a. Cache all DOM element references
   b. Hide game container
   c. Show NameEntryGate → on complete: show game, start ads
   d. Set up all event listeners (board, buttons, selectors, audio)
   e. Subscribe to GameEngine notifications
   f. Start periodic chaos timers
   g. Initial render of board, scores, rage
8. AudioEngine initializes (subscribes to game events, waits for user interaction to start)
9. BanterEngine initializes (caches elements, subscribes to game events, sets initial prediction)
10. Inline: wire "Remove Ads" link to AdblockerSystem.showPurchaseModal()
```

---

## 15. Integration Tests & Validation Checklist

### Full Game Flow Tests

```pseudo
TEST "Complete flow: name entry → game loads → play moves → game ends"
TEST "Name entry blocks game until complete"
TEST "Game container hidden until name entered"
TEST "Welcome message shows player name after entry"
TEST "CPU responds to player move within 500-1500ms"
TEST "Game-over overlay appears after win/loss/draw"
TEST "Play Again resets board and hides overlay"
TEST "New Game resets board and scores"
TEST "Mode switch resets the game"
TEST "Difficulty change affects AI behavior"
```

### Rage System Integration

```pseudo
TEST "Losing to CPU increases rage by 15"
TEST "Beating CPU decreases rage by 15"
TEST "Play Again increases rage by 8"
TEST "New Game increases rage by 5"
TEST "Draw increases rage by 2"
TEST "Rage meter visual width matches percentage"
TEST "Chaos behaviors activate at correct thresholds"
TEST "Rage propagates to ad system frequency"
```

### Ad System Integration

```pseudo
TEST "Ads start spawning after name entry"
TEST "12% chance cell click triggers ad"
TEST "Ad frequency increases with rage"
TEST "Adblocker blocks ad spawning"
TEST "Adblocker expiration resumes ads"
```

### Audio Integration

```pseudo
TEST "Music starts after first user click"
TEST "Move sounds play on cell click"
TEST "CPU move sounds play on CPU turn"
TEST "Win/lose/draw sounds play at game end"
TEST "Volume reduction below 20% triggers captcha"
TEST "Mute toggle triggers captcha"
```

### Cross-Module Validation Checklist

- [ ] Name entry overlay appears immediately on load
- [ ] Name entry accepts 4+ characters
- [ ] Name entry rejects fewer than 4 characters
- [ ] Game board appears after name submission
- [ ] Board cells accept X then O alternation
- [ ] Board rejects input on occupied cells
- [ ] Board rejects input during CPU thinking
- [ ] Win detection works for all 8 win lines
- [ ] Draw detection works when board full
- [ ] CPU makes move after player in CPU mode
- [ ] CPU does not move in two-player mode
- [ ] Score updates correctly for wins, losses, draws
- [ ] Difficulty selector changes AI behavior
- [ ] Easy CPU occasionally misses winning moves
- [ ] Normal CPU blocks and takes center
- [ ] Hard CPU never loses
- [ ] Rage meter updates on all rage events
- [ ] Rage meter visual matches percentage value
- [ ] Confirm modals appear at rage > 25 or restarts > 2
- [ ] Confirm modal buttons both execute the action
- [ ] Buttons dodge at rage > 30
- [ ] Long-press required at rage > 40
- [ ] Board wiggles at rage > 40
- [ ] Cell clicks have random delay (50-450ms)
- [ ] Cell clicks have 12% ad trigger chance
- [ ] Fake ads appear periodically after game starts
- [ ] Fake ad close button (X) moves ad instead of closing
- [ ] Real close button actually removes ad
- [ ] Countdown ads only show close at 0
- [ ] Chain spawns 3 ads
- [ ] Crawling ads scroll across bottom
- [ ] Maximum 5 active ads at once
- [ ] Adblocker purchase modal shows
- [ ] Adblocker activates and clears ads
- [ ] Adblocker status countdown displays
- [ ] Nag banners appear during blocker period
- [ ] Urgent nags in last 60 seconds
- [ ] Final countdown in last 10 seconds
- [ ] Adblocker expiration triggers rage and alert
- [ ] Audio controls toggle panel visibility
- [ ] Volume slider changes volume
- [ ] Volume below 20% triggers captcha
- [ ] Mute toggle triggers captcha
- [ ] Captcha shows 3×3 symbol grid
- [ ] Captcha correct selection triggers callback
- [ ] Captcha wrong selection shows error
- [ ] Banter messages display during gameplay
- [ ] Different banter for center, corner, edge moves
- [ ] Missed win detection triggers taunting banter
- [ ] Predictions update after moves
- [ ] Game-end banter shows appropriate message
- [ ] Screen overlays appear randomly
- [ ] Screen overlays don't block clicks
- [ ] All animations play correctly
- [ ] No runtime errors in console
- [ ] All element references resolve correctly
- [ ] No orphaned event listeners
- [ ] All timers/intervals clean up appropriately

---

## 16. Error Prevention Rules

- Every element reference must be null-checked before use
- Every cross-module call must check if the target module exists (`if window.ModuleName`)
- Timer IDs must be stored and cleared on cleanup
- DOM elements created dynamically must handle removal gracefully
- Event listeners added dynamically must have corresponding removal
- All random values must use `Math.random()` (no external dependencies)
- No external API calls, no network requests, no third-party libraries
- All audio uses Web Audio API exclusively (synthesized, not file-based)
- All styles are self-contained (injected dynamically or in style modules)
