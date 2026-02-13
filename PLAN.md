# RAGE T3 — Implementation Plan

> **Build Rule**: Every implementation file must be **500 lines or fewer**. Split modules as needed.
> If a tool fails to create a file, write it as a markdown file first capturing all structure and logic, then validate and convert it without losing data.

---

## Overview

RAGE T3 is a Tic-Tac-Toe game with intentionally frustrating UX. The core game logic is completely fair and accurate — the hostility lives entirely in the surrounding experience layer: dodging buttons, misleading text, delayed responses, fake ads, sarcastic commentary, and escalating chaos.

### Core Philosophy

| Layer       | Behavior |
|-------------|----------|
| Game Logic  | Works perfectly — fair rules, accurate AI, no cheating |
| UX/UI       | Intentionally frustrating — dodging buttons, misleading text, delayed responses, fake ads |
| Tone        | Sarcastic, condescending — "Built Slower, With More Feelings" |

### Branding

- Title: **"RAGE T3"**
- Subtitle: **"Built Slower, With More Feelings"**
- Footer: **"This was a simple game once. We fixed that."**

### Architecture Pattern

Each module is a self-contained unit exporting a public API to a shared global namespace. No module directly calls another's internals — all inter-module communication uses either the **event notification system** or **null-safe global checks** (`if module exists, then call`).

### Module Dependency Graph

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

The GameEngine owns the notification bus. Other modules subscribe via:
```pseudo
GameEngine.onNotification(callback(eventName, eventData, fullGameState))
```

| Event | Data | When |
|-------|------|------|
| `move` | `{ index, nextPlayer }` | After any valid move |
| `gameEnd` | `{ winner, line? }` or `{ winner:null, draw:true }` | Game ends (win/draw) |
| `reset` | `null` | Board reset |
| `cpuThinking` | `true` / `false` | CPU turn start/end |
| `modeChange` | `"cpu"` / `"two-player"` | Mode switched |
| `difficultyChange` | `"easy"` / `"normal"` / `"hard"` | Difficulty changed |

### Initialization Boot Sequence

1. All modules self-initialize on DOM ready
2. **UIChaosController** is the orchestrator: hides game container → shows NameEntryGate → on name complete: shows game, starts ads
3. Modules subscribe to GameEngine events independently
4. Audio starts on first user interaction (click/keydown/touch)

---

## Backlog

### Task 1: Design System — Tokens, Typography, Animations, Component Styles

- [ ] Implement the core design system that all visual modules will reference
  - **Color Palette (Design Tokens)**:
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
  - **Typography**: `Comic Sans MS, Papyrus, cursive, sans-serif` (intentionally jarring — part of the frustration)
  - **Background**: Full-viewport gradient: `135deg from BG_DARKER → BG_DARK → #2d1b4e`. No scroll (viewport locked).
  - **Animation Keyframes** (implement all):

    | Name | Type | Duration | Easing | Description |
    |------|------|----------|--------|-------------|
    | `title-pulse` | scale | 2s | ease-in-out | Title scales 1→1.05→1 (infinite) |
    | `winning-cell` | scale | 0.5s | ease | Winning cells pulse 1→1.1→1 (infinite) |
    | `text-glitch` | opacity | 3s | ease-in-out | Subtle flicker 1→0.9→1 (infinite) |
    | `highlight-pulse` | glow | 1.5s | ease-in-out | Text shadow 5px→25px (infinite) |
    | `spin` | rotate | 1s | linear | Full 360° rotation (thinking spinner) |
    | `shake` | translateX | 0.5s | ease-in-out | Rapid shake ±5px |
    | `wiggle` | rotate | 0.3s | ease-in-out | Rotation ±3° (infinite) |
    | `jitter` | translate | 0.1s | ease-in-out | Quick offset ±2px |
    | `popup-appear` | scale | 0.3s | ease | Scales 0.5→1 with opacity |
    | `close-btn-pulse` | scale | 1s | ease-in-out | Pulses 1→1.1→1 |
    | `crawl` | translateX | 12s | linear | Scrolls 100vw to -200% |
    | `flicker` | opacity | 0.1s | — | Rapid flicker 0.3→0.5 |
    | `urgent-pulse` | opacity | 0.2s | — | Pulsing 1→0.7 |

  - **Component Styles** (implement all):
    - **Game Container**: max-width 420px, centered, flex column, full viewport height, 8px padding
    - **Board**: 3×3 grid, 4px gap, PRIMARY bg, 10px border-radius, glow shadow `0 0 20px rgba(255,0,102,0.5)`, max-width 220px
    - **Board Cells**: square 1:1 aspect, BG_DARK bg, 2rem bold font. Hover (empty): lighten bg + scale 1.05. Taken: cursor not-allowed. X: X_COLOR + 8px text glow. O: O_COLOR + 8px text glow. Winning: golden bg `rgba(255,215,0,0.3)` + pulse animation
    - **Chaos Buttons**: SECONDARY bg, BG_DARK text, 2px ACCENT border, 6px radius. Box-shadow: `4px 4px 0 PRIMARY, 8px 8px 0 translucent black`. Hover: `translate(-2px,-2px)` larger shadow. Transition: **0.8s ease** (intentionally sluggish). Bold text, subtle text shadow
    - **Status Panel**: black 40% opacity bg, SECONDARY border. Contains: turn indicator, prediction, rage meter
    - **Rage Meter**: 100px max-width bar, 12px height, 2px RAGE_COLOR border. Fill gradient: `yellow → orange → RAGE_COLOR`. Width transition 0.5s
    - **Scoreboard**: black 30% opacity bg, ACCENT border. Three items: Human / Computer / Draws. Labels: SECONDARY 0.6rem. Values: 1rem bold
    - **Banter Display**: black 50% opacity bg, SECONDARY dashed border, 0.7rem centered, min-height 30px
    - **Confirm Modal**: fixed fullscreen, black 85% backdrop, z-index 1000. Content: BG_DARK bg, PRIMARY border, max 250px. Two buttons side-by-side
    - **Game-Over Overlay**: fixed fullscreen, black 90% bg, z-index 2000. Title: 1.5rem PRIMARY with glow. Button: "Torture Me Again"
    - **Audio Controls**: absolute top-right, link-style 1rem. Panel: black 90% bg, absolute dropdown. Volume slider: 80px. Mute checkbox
  - **Verification**: visual spot-check — gradient bg renders, fonts load, all animations play
  - **Validation**: each animation keyframe defined and referenced, all tokens used by components

---

### Task 2: Game Engine — Core Logic, AI, State, Event Bus

- [ ] Implement the pure game logic module (zero UI knowledge)
  - **State Shape**:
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
  - **Win Lines** (8 total):
    ```pseudo
    WIN_LINES = [
      [0,1,2], [3,4,5], [6,7,8],   // rows
      [0,3,6], [1,4,7], [2,5,8],   // columns
      [0,4,8], [2,4,6]              // diagonals
    ]
    ```
  - **Core Functions**:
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
  - **AI Strategies**:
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
      // Minimax — unbeatable
      bestScore = -Infinity
      for each empty cell:
        testBoard = copy(board); testBoard[cell] = "O"
        score = minimax(testBoard, 0, false)
        if score > bestScore: bestScore = score; bestMove = cell
      return bestMove

    function minimax(board, depth, isMaximizing):
      win = checkWin(board)
      if win: return (win.winner == "O") ? (10-depth) : (depth-10)
      if isDraw(board): return 0
      if isMaximizing:
        best = -Infinity
        for each empty: board[cell]="O"; best=max(best, minimax(board,depth+1,false))
        return best
      else:
        best = +Infinity
        for each empty: board[cell]="X"; best=min(best, minimax(board,depth+1,true))
        return best
    ```
  - **Move Function**:
    ```pseudo
    function makeMove(index):
      if gameOver OR board[index] != null OR isProcessing: return false
      board[index] = currentPlayer; moveCount++
      winResult = checkWin(board)
      if winResult:
        gameOver=true; winner=winResult.winner; winningLine=winResult.line
        if mode=="cpu": update scores (human++ or cpu++)
        emit("gameEnd", { winner, line })
        return true
      if checkDraw(board):
        gameOver=true; scores.draws++
        emit("gameEnd", { winner:null, draw:true })
        return true
      switchPlayer()
      emit("move", { index, nextPlayer: currentPlayer })
      if mode=="cpu" AND currentPlayer=="O" AND NOT gameOver:
        isProcessing=true; emit("cpuThinking", true)
        after random delay (500-1500ms):
          compute CPU move; isProcessing=false
          emit("cpuThinking", false); makeMove(cpuMoveIndex)
      return true
    ```
  - **Public API**:
    ```pseudo
    GameEngine.makeMove(index) → boolean
    GameEngine.resetGame() → void
    GameEngine.setMode(mode) → void (resets game)
    GameEngine.setDifficulty(diff) → void
    GameEngine.getState() → copy of state
    GameEngine.canPlayerWin(player) → boolean
    GameEngine.hasWinningOpportunity(player) → boolean
    GameEngine.onNotification(callback) → void
    GameEngine.PLAYERS = { X:"X", O:"O" }
    GameEngine.WIN_LINES = [...]
    ```
  - **Unit Tests**:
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

### Task 3: Main View Layout — Screen Structure and Element Hierarchy

- [ ] Implement the main view structure with all game elements in this order:
  1. **Header**: Title "RAGE T3" (pulsing animation) + subtitle "Built Slower, With More Feelings"
  2. **Top Bar**: Mode selector (dropdown: "vs Computer" / "2 Players") + Difficulty buttons ("Easy", "Normal" [default selected], "Hard")
  3. **Status Panel**:
     - Turn indicator showing current player symbol ("X" or "O")
     - Prediction text (italic, SECONDARY color)
     - Rage meter (bar container + fill element + percentage label)
  4. **Board Container** (relative positioned for thinking overlay):
     - 3×3 game board (9 clickable cell elements)
     - Thinking overlay (centered over board, hidden by default, contains spinner + text)
  5. **Scoreboard**: Human wins | Computer wins | Draws
  6. **Action Buttons**: "New Game" button (chaos-button styled)
  7. **Banter Display**: Commentary text area
  8. **Audio Controls** (absolute top-right):
     - "Remove Ads" link → opens adblocker purchase modal
     - "Sound" link → toggles audio settings panel
     - Audio panel (hidden dropdown): volume slider + mute music checkbox
  9. **Footer**: "This was a simple game once. We fixed that."
  - **Overlay Z-Index Layering** (all overlays will be created dynamically by their modules):
    - Screen Overlays: z-index 100 (pointer-events: none)
    - Confirm Modal: z-index 1000
    - Game-Over Overlay: z-index 2000
    - Fake Ads: z-index 5000-5001
    - Nag Bars: z-index 9400-9490
    - Adblocker Modal: z-index 9500
    - Captcha Modal: z-index 9000
    - Name Entry Gate: z-index 9999
  - **Verification**: all elements render, board is 3×3 grid, controls function

---

### Task 4: Captcha System Module

- [ ] Implement the fake CAPTCHA system (no dependencies, consumed by Audio Engine)
  - **Triggers**: reducing volume below 20% (from ≥20%), or toggling mute music on
  - **Mechanics**:
    ```pseudo
    SYMBOLS = ['X','O','@','#','$','%','&','*','+','=','?']

    function showCaptcha(callback, operationLabel):
      targetSymbol = random(SYMBOLS)
      correctPositions = 3 unique random indices from 0-8
      Fill remaining 6 cells with different random symbols

      Display:
        Title: "PROVE YOU ARE HUMAN"
        Instruction: "To {operationLabel}, select all squares containing:"
        Target symbol displayed large
        "(Select exactly 3 squares)"
        3×3 grid of symbol buttons (toggle selection on click)
        VERIFY button (disabled until ≥1 selected)
        NEVER MIND button (closes, rage +3)
        Error text area

      On VERIFY:
        if selected matches correctPositions exactly: close, callback()
        else: show "WRONG! Try again or suffer.", clear selections, rage +5

    function needsCaptcha(newValue, currentValue):
      return newValue < 20 AND currentValue >= 20
    ```
  - **Public API**:
    ```pseudo
    CaptchaSystem.showCaptcha(callback, operationLabel) → void
    CaptchaSystem.needsCaptcha(newValue, currentValue) → boolean
    ```
  - **Styles**: injected dynamically on first use (modal at z-index 9000)
  - **Unit Tests**:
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

### Task 5: Name Entry Gate Module

- [ ] Implement the name entry screen (no dependencies, triggers callback)
  - 6 character slots displayed; minimum **4** non-blank characters required
  - Each slot click randomly assigns one of 3 input methods (never same method twice in row)
  - **Input Method 1 — Keyboard (Shuffled)**:
    ```pseudo
    First time: QWERTY layout
    Every subsequent render: letters SHUFFLED randomly
    Alphabet: A-Z plus underscore (_) = 27 characters, 7-column grid
    Player selects letter, clicks CONFIRM
    ```
  - **Input Method 2 — Slider (Up-Only)**:
    ```pseudo
    Range slider 0-26 (maps to A-Z, _)
    Slider can ONLY go UP — dragging down is blocked
    If past desired letter, must use different slot or method
    Player slides to letter, clicks CONFIRM
    ```
  - **Input Method 3 — Increment (+/-)**:
    ```pseudo
    "+" cycles forward through alphabet (wraps _ → A)
    "-" button does NOTHING except increase rage (+1)
    Player clicks + until desired letter, clicks CONFIRM
    ```
  - **Troll Submit/Reset Buttons**:
    ```pseudo
    50% chance buttons swap positions each render
    submitButton:
      color: randomly green or red
      3-layer label:
        tiny: random from ["definitely not","absolutely","NOT","seriously","actually","surely"]
        main: random from ["RESET","SUBMIT","START","BEGIN","ENTER","GO"]
        conf: "submit" with sub-text "(click me)" or "(need 5+)"
      disabled if < 4 characters filled
      NOTE: says "need 5+" but threshold is 4 — deliberate troll mismatch
    resetButton:
      color: opposite of submit
      3-layer label:
        tiny: random from ["NOT","DO NOT","NEVER","ABSOLUTELY NOT","WARNING:","NO!!!"]
        main: random from ["SUBMIT","CONFIRM","START","ACCEPT","CONTINUE","PROCEED"]
        conf: "reset name" with sub-text "(clears all)"
      always clears all 6 slots, rage +3
    ```
  - **Public API**: `NameEntryGate.show(callback)` — callback receives name string
  - **Styles**: injected dynamically on first use (overlay at z-index 9999)
  - **Unit Tests**:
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
    TEST "submit callback returns name string"
    TEST "overlay removed after submit"
    TEST "buttons randomly swap positions"
    ```

---

### Task 6: Screen Overlay System Module

- [ ] Implement random screen-wide overlays (standalone, no dependencies)
  - All overlays use `pointer-events: none` (don't block clicks)
  - **Overlay Types**:
    ```pseudo
    OVERLAYS = [
      { type:"dim",       duration:[2-6s],     canPersist:true,  style: black 40% opacity },
      { type:"red",       duration:[1.5-4s],   canPersist:false, style: red 15% opacity },
      { type:"green",     duration:[1.5-4s],   canPersist:false, style: green 10% opacity },
      { type:"blue",      duration:[2-5s],     canPersist:true,  style: blue 20% opacity },
      { type:"yellow",    duration:[1.5-3.5s], canPersist:false, style: yellow 12% opacity },
      { type:"noise",     duration:[3-8s],     canPersist:true,  style: SVG fractalNoise filter 8% opacity },
      { type:"scanlines", duration:[2-5s],     canPersist:false, style: repeating 1px black lines },
      { type:"vignette",  duration:[3-7s],     canPersist:true,  style: radial gradient clear→dark },
      { type:"flicker",   duration:[0.5-1.5s], canPersist:false, style: rapid opacity 0.3-0.5 }
    ]
    ```
  - **Behavior**:
    ```pseudo
    function showRandomOverlay():
      if non-persistent overlay active: skip
      pick random type; duration = random within range
      if canPersist AND random() < 0.3: add as persistent (stackable)
        50%: auto-remove after extra 5-15s; 50%: stays indefinitely
      else: show for duration, fade out (0.5s opacity transition)

    Triggering:
      Every 15s: 15% chance random overlay
      After N clicks (threshold = 5 + random 0-9): show random overlay

    Ad dim overlay (special):
      z-index 5500; 60%: auto-remove after 3-10s; 40%: persist
    ```
  - **Public API**:
    ```pseudo
    OverlaySystem.showRandomOverlay() → void
    OverlaySystem.showAdDimOverlay() → element reference
    OverlaySystem.removeOverlay(element) → void
    ```
  - **Styles**: injected dynamically on first use (z-index 100)
  - **Unit Tests**:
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

### Task 7: Fake Ad System — Data, Spawning, Scheduling, Styles

- [ ] Implement the fake ad system with 5 ad types and 27 ad entries
  - **Ad Types**:

    | Type | Description |
    |------|-------------|
    | `popup` | Fixed-position popup with fake X (moves ad) and real X (hidden) |
    | `overlay` | Full-screen dimmed overlay with centered card, dismiss button |
    | `countdown` | Popup with timer from 8→0, X only appears at 0 |
    | `chain` | Spawns 3 popups at 200ms intervals, labeled "AD 1/3", "AD 2/3", "AD 3/3" |
    | `crawling` | Bottom-screen ticker, gradient pink→yellow→green, 12s scroll, auto-removes |

  - **Ad Content Database** (all 27 — each has title, body, icon, button label):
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
  - **Popup Mechanics**:
    ```pseudo
    function spawnPopupAd():
      if adblocker active OR activeAds >= 5: skip
      pick random ad; create popup at random screen position
      Fake close button ("X"): on click MOVES ad to new random position, rage +2
      Action button (ad.k): on click rage +3, spawn ANOTHER popup 100ms later
      Real close button: small red circle (25px) at random offset around edges
        6 positions (corners + top-center + bottom-center), z-index 5001
        pulsing animation; on click: actually removes ad
      rage +1 for spawning

    function spawnOverlayAd():
      fullscreen semi-transparent backdrop
      40%: also add dim overlay (from OverlaySystem)
      centered white card with ad content
      DISMISS: removes overlay, rage +5, spawns popup 300ms later
      dim overlay: 30% persists, 70% removed; rage +3 for spawning

    function spawnCountdownAd():
      popup with countdown from 8; every 1s decrement "SKIP IN {n}"
      at 0: show "CLICK X", real close button appears; rage +2

    function spawnChainAd():
      3 popups at 200ms intervals, labeled "AD 1/3" etc.
      staggered +50px X, +35px Y per ad; each has real close; rage +3

    function spawnCrawlingAd():
      bottom ticker bar, gradient pink→yellow→green
      text scrolls right→left over 12s, auto-removes; rage +1
    ```
  - **Scheduling**:
    ```pseudo
    after 5-13s: spawn first ad
    every 18-30s: 35% + (rage/200) chance to spawn
    every 30s: 25% chance crawling ad
    ```
  - **Ad Styles**: fixed white gradient bg, 3px PRIMARY border, rounded, max-width 260px, z-index 5000. Header: gradient pink→orange. Image placeholder: gradient bg with icon text. Animated popup-appear entrance.
  - **Public API**:
    ```pseudo
    AdSystem.scheduleFakeAds() → void
    AdSystem.spawnFakeAd(type?) → void
    AdSystem.triggerAd() → void
    AdSystem.setRageLevel(level) → void
    ```
  - **Unit Tests**:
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

### Task 8: Adblocker System Module

- [ ] Implement the fake premium adblocker (depends on AdSystem, AudioEngine)
  - **Constants**:
    ```pseudo
    BTC_ADDRESS = "bc1qpf92y5ugv4dlx5u0n92lcv0g3fkqmc28qpjagp"
    BLOCK_DURATION = 30 minutes
    NAG_INTERVAL = every 5 minutes
    URGENT_NAG_START = last 60 seconds (every 10s)
    FINAL_COUNTDOWN = last 10 seconds
    ```
  - **Purchase Modal**:
    ```pseudo
    Title: "REMOVE ADS - 30 MIN"
    "Donate ANY BTC amount to block ads!"
    "Send to:" + BTC_ADDRESS (monospace, copyable)
    "(We trust you. No way to verify. Or do we?)"
    Button "I PAID - ACTIVATE": activates blocker
    Button "I LOVE ADS": closes modal, rage +10
    ```
  - **Blocker Lifecycle**:
    ```pseudo
    function activateBlocker():
      isBlocked=true; endTime=now+30min; clear all existing ads
      show status indicator (bottom-right): "Ad-Free: MM:SS"
        normal: green border+text; <60s: pulsing red
      schedule nag timeline; play win sound

    NAG TIMELINE:
      Every 5min: top banner "Ad-free expires in {N} min!"
        EXTEND button (→purchase modal) + Later button; auto-dismiss 8s
      Last 60s → URGENT every 10s:
        flashing red/orange banner "ADS RETURN IN {N}s!"; EXTEND button; warning sound
      Last 10s → FINAL COUNTDOWN:
        fullscreen red pulsing overlay; large countdown number (pulsing)
        "ADS RETURNING!" warning; EXTEND NOW button
        siren each second (sawtooth 440-640Hz, 100ms)
      At 0: deactivateBlocker()

    function deactivateBlocker():
      isBlocked=false; clear nags/timers; remove status
      rage +20; alert "AD-BLOCKER EXPIRED! The ads have returned!"
    ```
  - **Public API**: `AdblockerSystem.showPurchaseModal()`, `AdblockerSystem.isBlocked()`
  - **Styles**: injected dynamically (modal z-index 9500, nags z-index 9400-9490)
  - **Unit Tests**:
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

### Task 9: Audio Engine — Synthesis, Melody, Sounds, Mood, Captcha Gating

- [ ] Implement synthesized audio using Web Audio API (depends on GameEngine, CaptchaSystem)
  - **Core Sound Generation**:
    ```pseudo
    function playTone(frequency, duration, waveType, gainValue):
      oscillator at frequency with waveType
      gain = gainValue × masterVolume; exponential ramp to near-zero
      connect oscillator → gain → destination; auto-stop after duration

    function playChord(frequencies, duration, waveType):
      for each: playTone(freq, duration, waveType, 0.15)
    ```
  - **Note Map**:
    ```pseudo
    C4:261.63 D4:293.66 E4:329.63 F4:349.23 G4:392.00
    A4:440.00 B4:493.88 C5:523.25 D5:587.33 E5:659.25
    ```
  - **Background Melody** (16 notes, loops forever):
    ```pseudo
    MELODY = [
      {C4,0.3},{E4,0.3},{G4,0.3},{C5,0.6},
      {B4,0.3},{G4,0.3},{E4,0.3},{C4,0.6},
      {D4,0.3},{F4,0.3},{A4,0.3},{D5,0.6},
      {C5,0.3},{A4,0.3},{F4,0.3},{D4,0.6}
    ]
    Square wave, 0.1 gain, 400ms interval
    30% chance per note: add detuned harmony (freq×1.02, sine, 0.05 gain)
    ```
  - **Sound Effects**:
    ```pseudo
    X move: base=300Hz + (cellIndex%3)×50Hz; sine 0.15s + triangle 0.1s
    O/CPU: ascending 400Hz(0.1s)→500Hz(0.15s)→600Hz(0.2s) with 80ms gaps
    Win: ascending 523→659→784Hz (square) then chord of all three
    Lose: descending 600→500→400→300→200Hz (sawtooth→triangle→sine)
    Draw: flat 400Hz→380Hz (sine), "meh" sound
    ```
  - **Mood System**:
    ```pseudo
    function updateMusicMood(rageLevel, cpuCanWin):
      rage>60: gain 50%; rage>80: gain 70%
      rage>70 AND random()<0.4: play dissonance (150-250Hz sawtooth, 0.05 gain)
    ```
  - **Captcha Gating**:
    ```pseudo
    setVolume: if going below 20% from ≥20% → captcha first
    toggleMusic: if muting → captcha first; on success: apply
    ```
  - **Init**: starts on first user interaction (click/keydown/touch). AudioContext may need resume.
  - **Public API**:
    ```pseudo
    AudioEngine.setVolume(0-1), .toggleMusic(bool)
    .playMoveSound(player, cellIndex), .playGameEndSound("win"|"lose"|"draw")
    .updateMusicMood({rageLevel, cpuCanWin})
    ```
  - **Unit Tests**:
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

### Task 10: Banter & Commentary Engine — Messages, Logic, Predictions

- [ ] Implement sarcastic commentary system (depends on GameEngine)
  - **ALL Banter Messages** (must be reproduced exactly):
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
      Hardcoded: "O wins! Justice for circles everywhere."

    THINKING = [
      "Thinking...", "Calculating your doom...",
      "Analyzing failure points...", "Consulting the dark patterns...",
      "Pretending to try...", "Searching for your weakness...",
      "Loading disappointment...", "Generating excuses..."
    ]
    ```
  - **Position Analysis**:
    ```pseudo
    function analyzePosition():
      return { playerCanWin, cpuCanWin, centerTaken, cornersTaken,
               playerMissedWin, cpuHasFork (2+ winning moves) }
    ```
  - **Selection Logic**:
    ```pseudo
    generateMoveBanter(moveIndex):
      1. playerMissedWin AND random()<0.7 → missedWin
      2. cpuHasFork AND random()<0.6 → cpuTrapped
      3. moveIndex==4 → centerMoves
      4. moveIndex in [0,2,6,8] → cornerMoves
      5. moveIndex in [1,3,5,7] → edgeMoves
      6. fallback → generic

    generatePrediction():
      cpuCanWin AND random()<0.8 → cpuWinning
      playerCanWin: 30% lie with cpuWinning (chaos!), 70% playerWinning
      else → uncertain
    ```
  - **Timing**: banter 200-500ms after move, prediction 400-800ms, game end 800ms. Initial: "Calculating your failure probability..." → real prediction at 2.5s
  - **Public API**: `BanterEngine.onMove(data)`, `.onGameEnd(result, gameState)`, `.getRandomThinkingMessage()`
  - **Unit Tests**:
    ```pseudo
    TEST "generic banter has 10 messages"
    TEST "missedWin banter has 5 messages"
    TEST "cpuTrapped banter has 5 messages"
    TEST "center move triggers centerMoves banter"
    TEST "corner move triggers cornerMoves banter"
    TEST "edge move triggers edgeMoves banter"
    TEST "missed win condition detected correctly"
    TEST "prediction lies about player winning 30% of time"
    TEST "game end win/lose/draw selects from correct array"
    TEST "banter and prediction display elements update"
    ```

---

### Task 11: UI Chaos Controller — Rage System, Board, Chaos Behaviors, Orchestration

- [ ] Implement the main orchestrator module (depends on GameEngine, AdSystem, OverlaySystem, NameEntryGate, AudioEngine, BanterEngine)
  - **Rage Meter System**:
    ```pseudo
    rageLevel = 0 (0-100 scale); restartCount = 0
    chaosIntensity = 1 + (rageLevel / 100)
    Adjustments: lose +15, win -15, "Play Again" +8, "New Game" +5, draw +2
    Clamped [0,100]; persists across games until player wins
    ```
  - **Chaos Behavior Thresholds**:

    | Rage | Behavior | Probability |
    |------|----------|-------------|
    | >25 | Confirm modal before actions | 25% |
    | >25 | Also if restartCount > 2 | 25% |
    | >30 | Buttons dodge on hover | 35% |
    | >40 | "New Game" requires 1.5s long-press | 35% |
    | >40 | Board wiggles (every 3s check) | 20% |
    | any | Board jitters after moves | 25% × chaosIntensity |
    | any | Cell click: 50-450ms random delay | 100% |
    | any | Cell click: 12% chance trigger ad | 12% |
    | any | Cell hover: slight rotation | 8% × chaosIntensity |

  - **Button Dodge**:
    ```pseudo
    dodgeCount = 0 (per button)
    on mouseenter: if rage>30 AND dodgeCount<3 AND random()<0.35:
      translate random (-22..22px X, -12..12px Y); dodgeCount++
      after 700ms: reset transform
    ```
  - **Long-Press**:
    ```pseudo
    on mousedown: if rage>40 AND random()<0.35: longPressRequired=true
      change text to "Hold..."; after 1500ms: longPressRequired=false, restore
    on mouseup: if longPressRequired: cancel; else: proceed
    ```
  - **Confirm Modal**:
    ```pseudo
    function maybeConfirm(action):
      if (rage>25 OR restartCount>2) AND random()<0.25: show modal
      else: execute immediately
    Messages: ["Abandon this timeline?","Really? Again?","Warning: regret.",
               "Reset failure?","Are you CERTAIN?"]
    "Yes" label: "Absolutely Not"; "No" label: "Yes, Please"
    BOTH buttons execute the action (trolling)
    ```
  - **Thinking Overlay**: text from `["Thinking...","Calculating...","Analyzing...","Pretending..."]` + spinning animation
  - **Periodic Chaos**: every 5s: 15% resize prediction text (14-20px). Every 3s: if rage>40 AND 20%: wiggle board 300ms
  - **Game-Over Overlay**:
    ```pseudo
    Title: "X Wins!" / "O Wins!" / "Draw!"
    CPU mode: X wins→"Glitch. We will fix." O wins→"As predicted." Draw→"Neither won."
    Two-player: X→"Player X wins!" O→"Player O wins!" Draw→"Neither won."
    Button: "Torture Me Again" (rage +8)
    ```
  - **Boot Sequence**:
    ```pseudo
    1. Cache all element references
    2. Hide game container
    3. Show NameEntryGate → on complete:
       a. Show game container
       b. Display welcome banter with player name
       c. Start ad scheduling
    4. Set up event listeners (board cells, buttons, selectors, audio controls)
    5. Subscribe to GameEngine notifications (move, gameEnd, reset, cpuThinking, mode/difficulty)
    6. Start periodic chaos timers
    7. Initial render: board, scores, rage meter
    8. Wire "Remove Ads" link to AdblockerSystem.showPurchaseModal()
    ```
  - **Public API**: `UIChaosController.getRageLevel()`, `.adjustRage(amount)`
  - **Unit Tests**:
    ```pseudo
    TEST "rage starts at 0"
    TEST "rage clamps to [0, 100]"
    TEST "adjustRage(15) increases rage by 15"
    TEST "adjustRage(-15) decreases rage by 15"
    TEST "cell click delay is between 50-450ms"
    TEST "board updates correctly after move event"
    TEST "winning cells get highlight animation"
    TEST "scores display updates on gameEnd"
    TEST "game-over overlay shows on gameEnd, hides on reset"
    TEST "confirm modal both buttons execute action"
    TEST "button dodge only fires when rage > 30"
    TEST "long press only required when rage > 40"
    TEST "thinking overlay shows/hides with cpuThinking events"
    ```

---

### Task 12: Integration Wiring and Module Load Order

- [ ] Wire all modules together in correct initialization order
  ```pseudo
  Load order:
  1. GameEngine (sets up state, exports API)
  2. NameEntryGate (available, waits for show())
  3. CaptchaSystem (available, waits for showCaptcha())
  4. AdblockerSystem (adds styles on demand)
  5. AdSystem (exports API, waits for scheduleFakeAds())
  6. OverlaySystem (starts click listener + periodic timer)
  7. UIChaosController (orchestrator — caches DOM, hides game, shows name entry, etc.)
  8. AudioEngine (subscribes to game events, waits for user interaction)
  9. BanterEngine (caches elements, subscribes to events, sets initial prediction)
  10. Inline: wire "Remove Ads" link to AdblockerSystem.showPurchaseModal()
  ```
  - Verify all cross-module references use null-safe checks: `if (ModuleName) { ModuleName.method() }`
  - Verify all element references are null-checked before use
  - Verify timer IDs stored and cleared on cleanup
  - Verify no external API calls, network requests, or third-party libraries
  - All audio uses Web Audio API exclusively (synthesized, not file-based)

---

### Task 13: [MANUAL] Integration Testing and Validation

- [ ] Run full validation checklist (manual browser testing):
  - **Game Flow**:
    - [ ] Name entry overlay appears immediately on load
    - [ ] Name entry accepts 4+ characters, rejects fewer
    - [ ] Game board appears after name submission
    - [ ] Welcome message shows player name
    - [ ] Board cells accept X/O alternation; reject occupied/during CPU thinking
    - [ ] Win detection for all 8 lines; draw detection when full
    - [ ] CPU responds within 500-1500ms
    - [ ] Game-over overlay appears; "Play Again" resets correctly
    - [ ] Mode switch and difficulty change work correctly
  - **AI**:
    - [ ] Easy CPU occasionally misses winning moves
    - [ ] Normal CPU blocks and takes center
    - [ ] Hard CPU never loses (play 10+ games)
  - **Rage System**:
    - [ ] Rage meter updates visually for all events (+15/-15/+8/+5/+2)
    - [ ] Confirm modals at rage>25 or restarts>2
    - [ ] Buttons dodge at rage>30
    - [ ] Long-press required at rage>40
    - [ ] Board wiggles at rage>40
    - [ ] Cell clicks have noticeable random delay
    - [ ] 12% ad trigger on cell click observable over many clicks
  - **Ads**:
    - [ ] Ads spawn periodically after name entry
    - [ ] Fake X moves ad; real X removes ad
    - [ ] Countdown shows timer; close only at 0
    - [ ] Chain spawns 3 ads; crawling scrolls and auto-removes
    - [ ] Max 5 active ads
  - **Adblocker**:
    - [ ] Purchase modal shows BTC address
    - [ ] Activation clears ads; status countdown visible
    - [ ] Nag banners at intervals; urgent at <60s; final countdown at <10s
    - [ ] Expiration triggers alert and resumes ads
  - **Audio**:
    - [ ] Music starts on first click
    - [ ] Move and game-end sounds play
    - [ ] Volume below 20% triggers captcha
    - [ ] Mute triggers captcha
  - **Banter**:
    - [ ] Different messages for center/corner/edge moves
    - [ ] Missed win detection shows taunting banter
    - [ ] Predictions update; game-end messages appropriate
  - **Overlays**:
    - [ ] Random overlays appear; don't block clicks
    - [ ] All animations play correctly
  - **Console**:
    - [ ] No runtime errors
    - [ ] All element references resolve
    - [ ] No orphaned event listeners or timers

---

## Testing Notes

### Automated Unit Testing

Each module includes its own unit test suite (see pseudo tests under each backlog task). Key testing approach:

1. **Game Engine**: Test all win/draw detection, AI strategies (run 100 random games for Hard mode), state management, event emission
2. **Chaos Behaviors**: Test threshold-gated behaviors with mocked rage levels
3. **Name Entry**: Test each input method independently + button swap logic
4. **Captcha**: Test needsCaptcha boundary conditions + correct/incorrect verification
5. **Ads**: Test spawning limits, each ad type behavior, adblocker blocking
6. **Audio**: Mock AudioContext + verify tone generation parameters
7. **Banter**: Verify message arrays, selection priority, timing

### Manual Verification Steps

1. Open the application in a browser
2. Complete name entry (try all 3 input methods)
3. Play several games on each difficulty
4. Observe rage meter increasing with losses
5. Verify chaos behaviors activate at thresholds
6. Let ads spawn and interact with fake/real close buttons
7. Purchase adblocker, observe countdown and nag escalation
8. Test volume slider and mute toggle (should trigger CAPTCHA)
9. Check browser console for zero errors
10. Verify all overlays are non-blocking (pointer-events: none)

### Error Prevention Rules

- Every element reference must be null-checked before use
- Every cross-module call must check if target module exists
- Timer IDs must be stored and cleared on cleanup
- DOM elements created dynamically must handle removal gracefully
- All random values use native random (no external dependencies)
- No external API calls, no network requests, no third-party libraries
- All audio uses Web Audio API exclusively (synthesized, not file-based)
- All module-specific styles are self-contained (injected dynamically or in dedicated style modules)

---

## File Change Summary

> **Note**: Module names below are logical names. The implementer chooses the actual file structure for their architecture. Each module must stay ≤500 lines.

| Module | Type | Purpose |
|--------|------|---------|
| **Design System** | Style | Color tokens, typography, animations, component styles |
| **Game Engine** | Logic | Pure game logic, AI (easy/normal/hard minimax), state, event bus |
| **Main Layout** | View | Game screen structure: header, board, controls, footer |
| **Captcha System** | Module | Fake CAPTCHA gating audio controls |
| **Name Entry Gate** | Module | Frustrating name input with 3 torture methods |
| **Screen Overlay System** | Module | Random translucent screen overlays |
| **Fake Ad System** | Module + Style | 5 ad types, 27 ad entries, spawning, scheduling |
| **Adblocker System** | Module | Fake premium adblocker with BTC donation |
| **Audio Engine** | Module | Web Audio API synth: melody, sounds, mood, captcha gating |
| **Banter Engine** | Module | Sarcastic commentary, predictions, game-end taunts |
| **UI Chaos Controller** | Module | Orchestrator: rage system, board, chaos behaviors, boot sequence |
