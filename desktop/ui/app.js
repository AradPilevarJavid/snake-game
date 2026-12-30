import { paint } from './board.js';

const byId = (id) => document.getElementById(id);
const ui = Object.fromEntries([
  'board', 'stage', 'ready-banner', 'round-overlay', 'round-title', 'round-detail',
  'round-action', 'score-form', 'score-label', 'player-name', 'settings', 'mode',
  'difficulty', 'ai', 'ai-setting', 'lives-one', 'lives-two', 'lives-one-label',
  'lives-two-label', 'lives-two-setting', 'second-keys', 'start', 'leave', 'notice',
  'retry', 'tab-arcade', 'tab-scores', 'arcade-panel', 'scores-panel', 'scores',
  'scores-status', 'setup-title', 'setup-caption', 'live-scores', 'sound', 'version',
  'board-size',
].map((id) => [id, byId(id)]));
const context = ui.board.getContext('2d', { alpha: false });
const setup = { mode: 'solo', difficulty: 'normal' };
const moves = [null, null];
const keyOne = { w: 'UP', a: 'LEFT', s: 'DOWN', d: 'RIGHT' };
const keyTwo = { ArrowUp: 'UP', ArrowLeft: 'LEFT', ArrowDown: 'DOWN', ArrowRight: 'RIGHT' };
let grid = [30, 30];
let game = null;
let ready = false;
let busy = false;
let ticking = false;
let generation = 0;
let savedIndex = null;
let soundOn = localStorage.getItem('snake-muted') !== '1';
let audio;
let lastScore = '';

async function request(action, parameters = {}) {
  const invoke = window.__TAURI__?.core.invoke;
  if (!invoke) throw new Error('Open Snake Arcade in its desktop window to play.');
  const result = await invoke('game_request', { request: { action, ...parameters } });
  if (result.error) throw new Error(result.error);
  return result.data;
}

function soundStatus() {
  ui.sound.textContent = soundOn ? 'Sound on' : 'Sound off';
  ui.sound.setAttribute('aria-pressed', String(soundOn));
}

function enableAudio() {
  if (!soundOn || !window.AudioContext) return;
  audio ||= new AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
}

function playSounds(events) {
  if (!soundOn || audio?.state !== 'running') return;
  const tones = { eat: [800, .10], hit: [200, .30], mystery: [500, .20] };
  events.forEach((event) => {
    const [frequency, duration] = tones[event];
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const time = audio.currentTime;
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(.12, time);
    volume.gain.exponentialRampToValueAtTime(.001, time + duration);
    tone.connect(volume).connect(audio.destination);
    tone.start(time);
    tone.stop(time + duration);
  });
}

function notice(message = '') {
  ui.notice.textContent = message;
  ui.notice.hidden = !message;
}

function press(group, attribute, value) {
  group.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset[attribute] === value));
  });
}

function updateMode() {
  const solo = setup.mode === 'solo';
  ui['ai-setting'].hidden = setup.mode !== 'ai';
  ui['lives-two-setting'].hidden = solo;
  ui['lives-one-label'].textContent = solo ? 'Lives' : 'P1 lives';
  ui['lives-two-label'].textContent = setup.mode === 'ai' ? 'AI lives' : 'P2 lives';
  ui['second-keys'].hidden = setup.mode !== 'local';
  press(ui.mode, 'mode', setup.mode);
}

function showArcade() {
  ui['arcade-panel'].hidden = false;
  ui['scores-panel'].hidden = true;
  ui['tab-arcade'].setAttribute('aria-pressed', 'true');
  ui['tab-scores'].setAttribute('aria-pressed', 'false');
}

function playerName(index) {
  return index === 1 && setup.mode === 'ai' ? 'AI' : 'Player ' + (index + 1);
}

function renderScores() {
  const info = game.snakes.map((player, index) => [
    playerName(index), player.score, player.lives, player.fast, player.invincible, player.alive,
  ]);
  const fingerprint = JSON.stringify(info);
  if (lastScore === fingerprint) return;
  lastScore = fingerprint;
  ui['live-scores'].replaceChildren(...info.map(([name, score, lives, fast, guard, alive]) => {
    const row = document.createElement('div');
    row.className = 'live-row';
    const detail = document.createElement('div');
    detail.textContent = name;
    const meta = document.createElement('small');
    meta.textContent = [lives === null ? '' : lives + ' lives', fast ? 'Speed boost' : '',
      guard ? 'Invincible' : '', alive ? '' : 'Out'].filter(Boolean).join(' · ');
    detail.append(meta);
    const value = document.createElement('strong');
    value.textContent = String(score).padStart(3, '0');
    row.append(detail, value);
    return row;
  }));
}

function draw({ focus = false } = {}) {
  paint(context, ...grid, game);
  const showingRound = Boolean(game?.over || game?.paused);
  const active = Boolean(game && !game.over);
  ui.settings.hidden = Boolean(game);
  ui.settings.disabled = !ready || busy;
  ui.start.disabled = !ready || busy;
  ui.leave.hidden = !game;
  ui['live-scores'].hidden = !game;
  ui['ready-banner'].hidden = Boolean(game) || !ready;
  ui['setup-title'].textContent = game ? 'Current round' : 'New Game';
  ui['setup-caption'].textContent = game
    ? ({ solo: 'Solo', local: 'Local two-player', ai: 'Player vs AI' }[setup.mode] + ' · ' + setup.difficulty)
    : 'Set up your next round.';
  ui.stage.textContent = game?.over ? 'Round over' : game?.paused ? 'Paused' : active ? (game.popup || 'In play') : 'Ready';
  ui.start.firstChild.textContent = game?.over ? 'Play again ' : game?.paused ? 'Resume ' : active ? 'Pause ' : 'Start game ';
  ui['round-overlay'].hidden = !showingRound;
  if (game) renderScores();
  if (!showingRound) {
    savedIndex = null;
    return;
  }

  let pending = null;
  if (game.over) {
    const eligible = setup.mode === 'local' ? game.snakes : game.snakes.slice(0, 1);
    const index = eligible.findIndex((player) => player.score > 0 && !player.saved);
    if (index >= 0) pending = index;
  }
  ui['round-title'].textContent = game.paused ? 'Paused' :
    game.winner === 'tie' ? 'Tie game' :
    Number.isInteger(game.winner) ? playerName(game.winner) + ' wins' :
    game.win ? 'Board clear' : 'Game over';
  ui['round-detail'].textContent = game.paused ? 'Resume when you’re ready.' :
    game.snakes.map((player, index) => playerName(index) + '  ' + player.score).join('  ·  ');
  ui['round-action'].textContent = game.paused ? 'Resume round' : 'Play again';
  ui['score-form'].hidden = pending === null;
  if (pending !== null && pending !== savedIndex) {
    ui['score-label'].textContent = playerName(pending) + ' name';
    ui['player-name'].value = '';
  }
  savedIndex = pending;
  if (focus) (pending === null ? ui['round-action'] : ui['player-name']).focus({ preventScroll: true });
}

function fail(error) {
  generation++;
  ready = false;
  game = null;
  showArcade();
  notice(error.message || String(error));
  ui.retry.hidden = false;
  draw();
}

async function setupEngine() {
  ui.retry.hidden = true;
  notice();
  try {
    const data = await request('setup');
    grid = [data.width, data.height];
    ui.board.width = data.width * 12;
    ui.board.height = data.height * 12;
    ui['board-size'].textContent = data.width + ' × ' + data.height + ' GRID';
    ui.version.textContent = 'V' + data.version;
    for (const list of [ui['lives-one'], ui['lives-two']]) {
      list.replaceChildren(...data.lives.map((life) => new Option(life ?? 'Off', life ?? 'off')));
    }
    ui.ai.replaceChildren(...data.ai.map((choice) => new Option(choice.name, choice.id)));
    ready = true;
    draw();
  } catch (error) {
    fail(error);
  }
}

async function startGame() {
  if (!ready || busy) return;
  showArcade();
  enableAudio();
  busy = true;
  generation++;
  moves.fill(null);
  notice();
  const life = (control) => control.value === 'off' ? null : Number(control.value);
  const lives = [life(ui['lives-one'])];
  if (setup.mode !== 'solo') lives.push(life(ui['lives-two']));
  try {
    game = await request('start', { ...setup, ai: ui.ai.value, lives });
    ui.start.focus({ preventScroll: true });
  } catch (error) {
    fail(error);
  } finally {
    busy = false;
    draw();
  }
}

async function togglePause({ focus = true } = {}) {
  if (!game || game.over || busy) return;
  busy = true;
  generation++;
  try {
    game = await request('pause');
    moves.fill(null);
  } catch (error) {
    fail(error);
  } finally {
    busy = false;
    draw({ focus: focus && Boolean(game?.paused) });
    if (focus && game && !game.paused) ui.start.focus({ preventScroll: true });
  }
}

async function tick() {
  if (!game || game.over || game.paused || busy || ticking) return;
  ticking = true;
  const token = generation;
  const directions = moves.slice();
  moves.fill(null);
  try {
    const snapshot = await request('tick', { directions });
    if (token !== generation) return;
    game = snapshot;
    playSounds(snapshot.sounds);
    draw({ focus: snapshot.over });
  } catch (error) {
    if (token === generation) fail(error);
  } finally {
    ticking = false;
  }
}

function startOrPause() {
  return !game || game.over ? startGame() : togglePause();
}

async function showScores() {
  if (game && !game.over && !game.paused) await togglePause({ focus: false });
  if (!ready) return;
  ui['arcade-panel'].hidden = true;
  ui['scores-panel'].hidden = false;
  ui['tab-arcade'].setAttribute('aria-pressed', 'false');
  ui['tab-scores'].setAttribute('aria-pressed', 'true');
  ui.scores.replaceChildren();
  ui['scores-status'].textContent = 'Loading scores…';
  try {
    const entries = await request('scores');
    ui['scores-status'].textContent = entries.length ? '' : 'No scores yet. Play a round to get on the board.';
    ui.scores.replaceChildren(...entries.map((entry, index) => {
      const row = document.createElement('li');
      row.className = 'score-row';
      const who = document.createElement('span');
      who.textContent = String(index + 1).padStart(2, '0') + '  ' + entry.name;
      const meta = document.createElement('small');
      meta.textContent = [entry.players + 'P', entry.difficulty, entry.result === 'n/a' ? '' : entry.result].filter(Boolean).join(' · ');
      who.append(meta);
      const points = document.createElement('strong');
      points.textContent = entry.score;
      row.append(who, points);
      return row;
    }));
  } catch (error) {
    ui['scores-status'].textContent = error.message || String(error);
  }
}

ui.mode.addEventListener('click', (event) => {
  const mode = event.target.closest('[data-mode]')?.dataset.mode;
  if (mode) { setup.mode = mode; updateMode(); }
});
ui.difficulty.addEventListener('click', (event) => {
  const difficulty = event.target.closest('[data-difficulty]')?.dataset.difficulty;
  if (difficulty) { setup.difficulty = difficulty; press(ui.difficulty, 'difficulty', difficulty); }
});
ui.start.addEventListener('click', startOrPause);
ui['round-action'].addEventListener('click', startOrPause);
ui.leave.addEventListener('click', () => {
  if (busy) return;
  generation++;
  game = null;
  draw();
  ui.start.focus();
});
ui['score-form'].addEventListener('submit', async (event) => {
  event.preventDefault();
  if (busy || savedIndex === null) return;
  busy = true;
  const submit = ui['score-form'].querySelector('button');
  submit.disabled = true;
  try {
    game = await request('save', { player: savedIndex, name: ui['player-name'].value });
    notice();
    draw({ focus: true });
  } catch (error) {
    ui['round-detail'].textContent = error.message || String(error);
  } finally {
    busy = false;
    submit.disabled = false;
    ui.start.disabled = !ready;
  }
});
ui['tab-arcade'].addEventListener('click', showArcade);
ui['tab-scores'].addEventListener('click', showScores);
ui.retry.addEventListener('click', setupEngine);
ui.sound.addEventListener('click', () => {
  soundOn = !soundOn;
  localStorage.setItem('snake-muted', soundOn ? '0' : '1');
  enableAudio();
  soundStatus();
});
window.addEventListener('keydown', (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.matches('input, select, textarea')) return;
  if (key === 'Enter' && (!game || game.over) && !event.target.matches('button')) {
    if (!ui['arcade-panel'].hidden) startGame();
  } else if (key === 'p' && game && !game.over && !event.repeat) {
    showArcade();
    togglePause();
  } else if (key === 'Escape' && game && !game.over && !game.paused) {
    togglePause();
  } else if (game && !game.over && !game.paused) {
    const second = setup.mode === 'local' && Object.hasOwn(keyTwo, key);
    const direction = second || setup.mode !== 'local' ? keyOne[key] || keyTwo[key] : keyOne[key];
    if (direction) {
      event.preventDefault();
      moves[second ? 1 : 0] = direction;
    }
  }
});
window.addEventListener('blur', () => {
  if (game && !game.over && !game.paused) togglePause({ focus: false });
});

soundStatus();
updateMode();
draw();
setupEngine();
window.setInterval(tick, 30);
