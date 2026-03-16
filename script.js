// ─── SVG SHAPES ───
const SHAPES = {
  rock: `<circle cx="50" cy="50" r="30" fill="none" stroke-width="8"/>`,
  paper: `<rect x="20" y="20" width="60" height="60" fill="none" stroke-width="8"/>`,
  scissors: `
    <line x1="25" y1="25" x2="75" y2="75" stroke-linecap="round" fill="none" stroke-width="8"/>
    <line x1="75" y1="25" x2="25" y2="75" stroke-linecap="round" fill="none" stroke-width="8"/>
  `
};

const CHOICE_NAMES = { rock: 'Rock', paper: 'Paper', scissors: 'Scissors' };

// ─── FAKE LEADERBOARD DATA ───
const FAKE_PLAYERS = [
  { name: 'ShadowX',    wins: 847, losses: 203, streak: 24, avatar: 'S' },
  { name: 'NeonViper',  wins: 712, losses: 198, streak: 18, avatar: 'N' },
  { name: 'CrimsonAce', wins: 634, losses: 221, streak: 15, avatar: 'C' },
  { name: 'DarkHorse99',wins: 589, losses: 267, streak: 12, avatar: 'D' },
  { name: 'PixelKnight',wins: 501, losses: 198, streak: 9,  avatar: 'P' },
  { name: 'ZeroGravity',wins: 445, losses: 312, streak: 7,  avatar: 'Z' },
  { name: 'IronFist',   wins: 398, losses: 201, streak: 6,  avatar: 'I' },
  { name: 'TurboDrift', wins: 321, losses: 289, streak: 4,  avatar: 'T' },
  { name: 'VoidWalker', wins: 287, losses: 198, streak: 3,  avatar: 'V' },
];

// ─── FORUM DATA ───
const FORUM_DATA = [
  {
    author: 'ShadowX', avatar: 'S', time: '2h ago',
    title: 'Best strategy to beat CPU consistently',
    preview: "I've been analyzing patterns and found that starting with Paper gives a slight edge in most cases...",
    tag: 'Strategy', likes: 42, replies: 18
  },
  {
    author: 'NeonViper', avatar: 'N', time: '5h ago',
    title: 'Tournament mode is absolutely INTENSE',
    preview: "Just finished a Best of 10 against my friend and it was the most stressful game of my life...",
    tag: 'Discussion', likes: 31, replies: 12
  },
  {
    author: 'CrimsonAce', avatar: 'C', time: '1d ago',
    title: 'Psychological tactics in Rock Paper Scissors',
    preview: "The game is 1/3 luck and 2/3 psychology. Here is how I read opponent patterns every time...",
    tag: 'Tips', likes: 67, replies: 29
  },
  {
    author: 'PixelKnight', avatar: 'P', time: '2d ago',
    title: 'Feature Request: Custom themes',
    preview: "Would love to see dark red or cyberpunk color schemes. The current design is great but...",
    tag: 'Feedback', likes: 23, replies: 8, tagPink: true
  },
  {
    author: 'ZeroGravity', avatar: 'Z', time: '3d ago',
    title: 'I hit a 24 game win streak today!',
    preview: "Cannot believe this actually happened. Here is my full breakdown of how I managed to do it...",
    tag: 'Achievement', likes: 89, replies: 45
  },
];

// ─── STATE ───
let state = {
  mode: 'classic',
  you: 0,
  cpu: 0,
  streak: 0,
  bestStreak: 0,
  round: 0,
  maxRounds: null,
  history: [],
  disabled: false
};

// ─── PERSIST ───
function loadState() {
  const saved = localStorage.getItem('rps_state');
  if (saved) {
    try {
      const p = JSON.parse(saved);
      state.bestStreak = p.bestStreak || 0;
      state.history    = p.history    || [];
    } catch (e) { /* ignore */ }
  }
}

function saveState() {
  localStorage.setItem('rps_state', JSON.stringify({
    bestStreak: state.bestStreak,
    history:    state.history.slice(0, 100)
  }));
}

// ─── TAB NAVIGATION ───
function switchTab(tab) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));

  document.getElementById('page-' + tab).classList.add('active');

  const btn = Array.from(document.querySelectorAll('.nav-tab'))
    .find(b => b.getAttribute('onclick') && b.getAttribute('onclick').includes(tab));
  if (btn) btn.classList.add('active');

  if (tab === 'home')        updateHome();
  if (tab === 'leaderboard') updateLeaderboard();
  if (tab === 'forum')       renderForum();
}

// ─── GAME MODE ───
function setMode(mode, btn) {
  state.mode = mode;
  document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  resetGame();

  const bar = document.getElementById('tournament-bar');
  if (mode === 'classic') {
    bar.classList.remove('visible');
    state.maxRounds = null;
  } else {
    state.maxRounds = (mode === 'bo5') ? 5 : 10;
    bar.classList.add('visible');
    renderTournamentBar();
  }
}

function renderTournamentBar() {
  const bar = document.getElementById('tournament-bar');
  if (!state.maxRounds) return;
  bar.innerHTML = '';

  const shown = state.history.slice(0, state.maxRounds);
  shown.forEach(h => {
    const dot = document.createElement('div');
    dot.className = 't-dot ' + h.result;
    bar.appendChild(dot);
  });

  const remaining = state.maxRounds - shown.length;
  for (let i = 0; i < remaining; i++) {
    const dot = document.createElement('div');
    dot.className = 't-dot';
    bar.appendChild(dot);
  }
}

// ─── CORE GAME LOGIC ───
function play(choice) {
  if (state.disabled) return;
  state.disabled = true;
  setTimeout(() => { state.disabled = false; }, 600);

  const options = ['rock', 'paper', 'scissors'];
  const cpuChoice = options[Math.floor(Math.random() * 3)];

  let result;
  if (choice === cpuChoice) {
    result = 'draw';
  } else if (
    (choice === 'rock'     && cpuChoice === 'scissors') ||
    (choice === 'paper'    && cpuChoice === 'rock')     ||
    (choice === 'scissors' && cpuChoice === 'paper')
  ) {
    result = 'win';
  } else {
    result = 'lose';
  }

  if (result === 'win')  { state.you++; state.streak++; }
  if (result === 'lose') { state.cpu++; state.streak = 0; }
  if (result === 'draw') { state.streak = 0; }

  if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  state.round++;

  state.history.unshift({ you: choice, cpu: cpuChoice, result, round: state.round });
  saveState();

  updateDisplays(choice, cpuChoice, result);
  updateScores();
  renderHistory();
  if (state.maxRounds) renderTournamentBar();

  document.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
  document.getElementById('btn-' + choice).classList.add('selected');

  // Check tournament end condition
  if (state.maxRounds) {
    const needed     = Math.ceil(state.maxRounds / 2);
    const roundsDone = Math.min(state.history.length, state.maxRounds);
    if (state.you >= needed || state.cpu >= needed || roundsDone >= state.maxRounds) {
      setTimeout(() => {
        if      (state.you > state.cpu) showToast('🏆 YOU WIN THE MATCH!');
        else if (state.cpu > state.you) showToast('CPU WINS THE MATCH');
        else                            showToast('DRAW MATCH!');
      }, 500);
    }
  }
}

function updateDisplays(youChoice, cpuChoice, result) {
  const youEl = document.getElementById('display-you');
  const cpuEl = document.getElementById('display-cpu');
  const badge = document.getElementById('result-badge');

  youEl.innerHTML = SHAPES[youChoice];
  cpuEl.innerHTML = SHAPES[cpuChoice];

  youEl.className = 'choice-svg you-choice animate';
  cpuEl.className = 'choice-svg cpu-choice animate';
  setTimeout(() => {
    youEl.classList.remove('animate');
    cpuEl.classList.remove('animate');
  }, 500);

  const labels = { win: '✦ YOU WIN', lose: 'CPU WINS', draw: '— DRAW —' };
  badge.textContent = labels[result];
  badge.className   = 'result-badge ' + result + ' show';
  setTimeout(() => badge.classList.remove('show'), 400);
}

function updateScores() {
  document.getElementById('score-you').textContent   = state.you;
  document.getElementById('score-cpu').textContent   = state.cpu;
  document.getElementById('streak-you').textContent  = `🔥 Streak: ${state.streak}`;
  document.getElementById('round-info').textContent  = `Round ${state.round}`;
}

function renderHistory() {
  const list = document.getElementById('history-list');
  if (!state.history.length) {
    list.innerHTML = '<div class="history-empty">No rounds played yet</div>';
    return;
  }
  list.innerHTML = state.history.slice(0, 15).map(h => `
    <div class="history-item">
      <div class="history-result ${h.result}">
        ${h.result === 'win' ? 'WIN' : h.result === 'lose' ? 'LOSE' : 'DRAW'}
      </div>
      <div class="history-matchup">
        You: <strong>${CHOICE_NAMES[h.you]}</strong> vs CPU: <strong>${CHOICE_NAMES[h.cpu]}</strong>
      </div>
      <div class="history-round">R${h.round}</div>
    </div>
  `).join('');
}

function resetGame() {
  state.you      = 0;
  state.cpu      = 0;
  state.streak   = 0;
  state.round    = 0;
  state.disabled = false;

  document.getElementById('score-you').textContent  = '0';
  document.getElementById('score-cpu').textContent  = '0';
  document.getElementById('streak-you').textContent = '🔥 Streak: 0';
  document.getElementById('round-info').textContent = 'Round 1';

  const badge = document.getElementById('result-badge');
  badge.textContent = 'CHOOSE YOUR WEAPON';
  badge.className   = 'result-badge';

  const youEl = document.getElementById('display-you');
  const cpuEl = document.getElementById('display-cpu');
  youEl.innerHTML = `<circle cx="50" cy="50" r="35" stroke-dasharray="4 4"/>`;
  cpuEl.innerHTML = `<circle cx="50" cy="50" r="35" stroke-dasharray="4 4"/>`;
  youEl.className = 'choice-svg';
  cpuEl.className = 'choice-svg';

  document.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
  renderHistory();
  if (state.maxRounds) renderTournamentBar();
}

// ─── HOME PAGE ───
function updateHome() {
  const wins = state.history.filter(h => h.result === 'win').length;
  document.getElementById('home-wins').textContent    = wins;
  document.getElementById('home-streak').textContent  = state.bestStreak;
  document.getElementById('home-matches').textContent = state.history.length;
}

// ─── LEADERBOARD ───
function updateLeaderboard() {
  const wins    = state.history.filter(h => h.result === 'win').length;
  const losses  = state.history.filter(h => h.result === 'lose').length;
  const matches = state.history.length;
  const wr      = matches > 0 ? Math.round((wins / matches) * 100) + '%' : '—';

  document.getElementById('lb-wins').textContent        = wins;
  document.getElementById('lb-losses').textContent      = losses;
  document.getElementById('lb-streak-best').textContent = state.bestStreak;
  document.getElementById('lb-wr').textContent          = wr;

  renderLbTable('alltime');
}

function switchLbTab(type, btn) {
  document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderLbTable(type);
}

function renderLbTable(type) {
  const wins   = state.history.filter(h => h.result === 'win').length;
  const losses = state.history.filter(h => h.result === 'lose').length;

  let players = [...FAKE_PLAYERS];
  if (type === 'streak') {
    players.sort((a, b) => b.streak - a.streak);
  } else if (type === 'weekly') {
    players = players.map(p => ({
      ...p,
      wins:   Math.floor(p.wins   * 0.1),
      losses: Math.floor(p.losses * 0.1)
    }));
  }

  const youPlayer = {
    name: 'You', wins, losses,
    streak: state.bestStreak,
    avatar: 'Y', isYou: true
  };

  let allPlayers = [...players, youPlayer];
  if (type === 'streak') allPlayers.sort((a, b) => b.streak - a.streak);
  else                   allPlayers.sort((a, b) => b.wins   - a.wins);

  const rowClass  = ['', 'top1', 'top2', 'top3'];
  const rankColor = ['', 'r1',   'r2',   'r3'  ];
  const medals    = ['', '🥇',   '🥈',   '🥉'  ];

  document.getElementById('lb-table').innerHTML = `
    <div class="lb-row header">
      <div>#</div><div>Player</div><div>Wins</div><div>Losses</div><div>Streak</div><div>Win Rate</div>
    </div>
    ${allPlayers.map((p, i) => {
      const rank  = i + 1;
      const isTop = rank <= 3;
      const wr    = (p.wins + p.losses) > 0
        ? Math.round((p.wins / (p.wins + p.losses)) * 100)
        : 0;
      return `
        <div class="lb-row ${isTop ? rowClass[rank] : ''} ${p.isYou ? 'you-row' : ''}">
          <div class="lb-rank ${isTop ? rankColor[rank] : ''}">${medals[rank] || rank}</div>
          <div class="lb-player">
            <div class="lb-avatar ${p.isYou ? 'you-av' : ''}">${p.avatar}</div>
            <div>
              <div class="lb-name">${p.name}</div>
              ${p.isYou ? '<span class="lb-you-badge">YOU</span>' : ''}
            </div>
          </div>
          <div class="lb-win">${p.wins}</div>
          <div class="lb-lose">${p.losses}</div>
          <div class="lb-streak">${p.streak > 0 ? '🔥 ' + p.streak : p.streak}</div>
          <div class="lb-wr ${wr < 40 ? 'low' : ''}">${wr}%</div>
        </div>
      `;
    }).join('')}
  `;
}

// ─── FORUM ───
function renderForum() {
  document.getElementById('forum-posts').innerHTML = FORUM_DATA.map(p => `
    <div class="forum-post">
      <div class="post-header">
        <div class="post-avatar">${p.avatar}</div>
        <div class="post-author">${p.author}</div>
        <div class="post-time">${p.time}</div>
      </div>
      <div class="post-title">${p.title}</div>
      <div class="post-preview">${p.preview}</div>
      <div class="post-footer">
        <span class="post-tag ${p.tagPink ? 'pink' : ''}">${p.tag}</span>
        <span>♥ ${p.likes}</span>
        <span>💬 ${p.replies}</span>
      </div>
    </div>
  `).join('');
}

function addNewPost() {
  const titleInput   = document.getElementById('post-title-input');
  const contentInput = document.getElementById('post-content-input');

  if (!titleInput.value.trim() || !contentInput.value.trim()) {
    showToast('Please fill in all fields');
    return;
  }

  FORUM_DATA.unshift({
    avatar:  'G',
    author:  'Gaurav (You)',
    time:    'Just now',
    title:   titleInput.value,
    preview: contentInput.value,
    tag:     'General',
    likes:   0,
    replies: 0,
    tagPink: true
  });

  titleInput.value   = '';
  contentInput.value = '';
  renderForum();
  showToast('Post published!');
}

// ─── TOAST ───
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ─── INIT ───
window.addEventListener('DOMContentLoaded', () => {
  loadState();
  updateHome();
  renderHistory();
});
