# 🎮 Rock Paper Scissors — Web App

A fully interactive, multi-page **Rock Paper Scissors** web application built with pure **HTML5, CSS3, and JavaScript** — no frameworks, no dependencies, no build tools.

![Preview](https://img.shields.io/badge/Status-Live-brightgreen) ![Tech](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS-blue) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## ✨ Features

- 🎯 **3 Game Modes** — Classic (unlimited), Best of 5, Best of 10
- 🤖 **CPU Opponent** — Fair randomized move generation
- 🔥 **Streak Tracking** — Win streak counter with best streak saved across sessions
- 📊 **Leaderboard** — Global rankings with All-Time, Weekly, and Streak tabs
- 💬 **Community Forum** — Post threads, discuss strategies, share achievements
- 💰 **Pricing Page** — Free, Pro ($4.99/mo), and Elite ($9.99/mo) tiers
- 💾 **Persistent Storage** — Game history and best streak saved via `localStorage`
- 📱 **Fully Responsive** — Mobile-friendly layout with breakpoints at 768px
- 🎨 **Animated UI** — CSS keyframe animations for icon reveals, results, and history rows

---

## 🗂️ Project Structure

```
RPS-Game/
├── index.html       # Full SPA — all 5 pages in one file
├── styles.css       # Dark theme, CSS variables, animations, responsive layout
├── script.js        # Game logic, state management, rendering, localStorage
└── README.md
```

---

## 🚀 Getting Started

No installation required. Just open in a browser:

```bash
# Clone the repository
git clone https://github.com/gauravpatel14/RPS-Game.git

# Open in browser
cd RPS-Game
open index.html
```

Or simply drag `index.html` into your browser.

---

## 🕹️ How to Play

1. Open the app and click **ENTER ARENA**
2. Select a game mode: **Classic**, **Best of 5**, or **Best of 10**
3. Click **Rock**, **Paper**, or **Scissors** to make your move
4. The CPU picks randomly — win/lose/draw is shown instantly
5. Your streak and history are tracked in real time
6. Check the **Leaderboard** to see your rank among global players

---

## 🧠 Code Architecture

### State Management
All game data lives in a single central state object:

```js
let state = {
  mode: 'classic',     // 'classic' | 'bo5' | 'bo10'
  you: 0,              // Player score
  cpu: 0,              // CPU score
  streak: 0,           // Current win streak
  bestStreak: 0,       // All-time best streak
  round: 0,            // Round counter
  maxRounds: null,     // null for classic, 5 or 10 for tournaments
  history: [],         // Array of round results
  disabled: false      // Debounce flag (600ms)
};
```

### Core Game Flow

```
play(choice)
  → generate random CPU move
  → evaluate win / lose / draw
  → update state counters
  → updateDisplays() — animates SVG icons
  → updateScores()   — updates score cards
  → renderHistory()  — adds row to history list
  → saveState()      — persists to localStorage
```

### Tab Navigation

```js
switchTab('play')
  → removes .active from all .page divs
  → adds .active to #page-play
  → calls page-specific update function
```

### Tournament Mode

```js
setMode('bo5')
  → state.maxRounds = 5
  → shows tournament dot-bar
  → after each round, checks:
     if (you >= Math.ceil(maxRounds/2) || cpu >= Math.ceil(maxRounds/2))
       → showToast('🏆 YOU WIN THE MATCH!')
```

---

## 🎨 Design System

| Variable | Value | Usage |
|---|---|---|
| `--pink` | `#ed1b76` | Accent, CPU score, buttons |
| `--teal` | `#037a76` | Player score, highlights |
| `--dark` | `#0a0a0a` | Page background |
| `--card` | `#111111` | Card/panel background |
| `--gold` | `#f5c542` | Streak, draw results |

**Fonts:** `Bebas Neue` (display headings) + `DM Sans` (body text) via Google Fonts

**Animations:**
- `choicePop` — scale(0.5) rotate(-10deg) → scale(1.2) → scale(1) on icon reveal
- `resultPop` — scale(0.7) → scale(1.1) → scale(1) on WIN/LOSE/DRAW badge
- `slideIn` — translateX(-8px) → translateX(0) on new history rows

---

## 💾 LocalStorage

```js
// Save
localStorage.setItem('rps_state', JSON.stringify({
  bestStreak: state.bestStreak,
  history: state.history.slice(0, 100)
}));

// Load on DOMContentLoaded
const saved = localStorage.getItem('rps_state');
if (saved) {
  const p = JSON.parse(saved);
  state.bestStreak = p.bestStreak || 0;
  state.history    = p.history    || [];
}
```

History is capped at 100 entries to prevent unbounded storage growth.

---

## 📄 Pages

| Page | Description |
|---|---|
| **Home** | Hero landing with personal stats (wins, best streak, matches) |
| **Play** | Main game arena — choose mode, play rounds, view history |
| **Leaderboard** | Ranked table with your position vs global fake players |
| **Forum** | Community threads — read posts or publish your own |
| **Pricing** | Free / Pro ($4.99) / Elite ($9.99) plan comparison |

---

## 🔮 Future Enhancements

- [ ] WebSocket multiplayer — play against friends in real time
- [ ] Firebase authentication + cloud leaderboard
- [ ] AI-powered CPU using frequency analysis of player patterns
- [ ] Progressive Web App (PWA) for mobile installation
- [ ] Custom themes / dark-to-light toggle
- [ ] Achievement badges and unlockable content

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Gaurav Patel**
- GitHub: [@gauravpatel14](https://github.com/gauravpatel14)

---

> Built with ❤️ using zero frameworks — just pure HTML, CSS, and JavaScript.