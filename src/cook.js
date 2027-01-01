// Rushing Cook — drawings/cook-restaurant.png, cook-house.png, cook-rules-1.png
// and cook-rules-2.png. See design/cook.md for the designer's clarifications.
import './cook/style.css';
import { Game } from './cook/game.js';
import { use } from './cook/art.js';
import { notebook, paint } from './cook/book.js';
import { roomTransform } from './cook/rooms.js';
import { ensureAudio, beep, chord, noise, toggleMute } from './kit/audio.js';

const canvas = document.querySelector('#book'),
  ctx = canvas.getContext('2d');
const backdrop = document.createElement('canvas'),
  desk = backdrop.getContext('2d');
const actions = document.querySelector('#actions'),
  live = document.querySelector('#message');
const params = new URLSearchParams(location.search),
  sim = params.has('sim');
const read = (name) => {
  try {
    return localStorage.getItem('cook-' + name);
  } catch {
    return null;
  }
};
const save = (name, val) => {
  try {
    localStorage.setItem('cook-' + name, val);
  } catch {
    /* local file restrictions */
  }
};
let best = Number(read('best')) || 0;
let he =
  (params.get('lang') || read('language') || (document.querySelector('.game-home') ? 'he' : 'en')) === 'he';
const L = (en, iw) => (he ? iw : en);
function translate() {
  document.documentElement.dir = he ? 'rtl' : 'ltr';
  document.documentElement.lang = he ? 'he' : 'en';
  document.title = L('Rushing Cook', 'הטבח הזריז');
  canvas.setAttribute(
    'aria-label',
    L('Rushing Cook. Use arrow keys to move or tap the page.', 'הטבח הזריז. זוזו עם החצים או געו בדף.')
  );
  actions.setAttribute('aria-label', L('Game controls', 'כפתורי משחק'));
}
function sound(key) {
  if (key === 'hurt') live.textContent = L('One life lost. Lives left ', 'ירדו חיים. נותרו ') + game.lives;
  if (sim) return;
  const notes = {
    start: [392, 494, 587, 784],
    served: [659, 880, 1047],
    win: [440, 554, 659, 880, 659, 880, 1108, 1318],
    play: [660, 540, 790],
    sleep: [523, 392, 330],
    rest: [440, 587],
    hit: [540, 740, 988],
    pop: [610, 970],
    enemy: [207, 164, 207],
    hurt: [440, 294],
    lost: [349, 294, 262, 196],
  };
  if (notes[key]) chord(notes[key], key === 'win' ? 0.14 : 0.065, 0.21, 'triangle', 0.19);
  if (key === 'shoot') beep(820, 0, 0.16, 'sine', 0.13, 165);
  if (key === 'turn') beep(425, 0, 0.15, 'sine', 0.12, 750);
  if (key === 'left') beep(355, 0, 0.32, 'triangle', 0.088, 220);
  if (key === 'page') noise(0.17, 1800, 0.055);
  if (key === 'bake') {
    noise(0.6, 790, 0.07);
    beep(215, 0, 0.65, 'triangle', 0.12, 430);
  }
}
const game = new Game(sound);
let layout = {},
  touch = null,
  hover = '',
  lastMode = '',
  clock = 0;
const buttons = new Map(),
  seen = new Set();
function button(id, name, x, y, w, h) {
  seen.add(id);
  let b = buttons.get(id);
  if (!b) {
    b = document.createElement('button');
    b.type = 'button';
    b.dataset.action = id;
    b.addEventListener('click', () => {
      act(id);
      b.blur();
    });
    b.addEventListener('pointerenter', () => {
      hover = id;
    });
    b.addEventListener('pointerleave', () => {
      hover = '';
    });
    buttons.set(id, b);
    actions.append(b);
  }
  if (b.getAttribute('aria-label') !== name) {
    b.setAttribute('aria-label', name);
    b.title = name;
  }
  const { ox, oy, scale } = layout;
  const geometry = [ox + scale * x, oy + scale * y, scale * w, scale * h].map((a) => a.toFixed(2) + 'px');
  const key = geometry.join(' ');
  if (b.dataset.size !== key) {
    b.dataset.size = key;
    [b.style.left, b.style.top, b.style.width, b.style.height] = geometry;
  }
  return hover === id;
}
function resize() {
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  const single = width / height < 1.08;
  const w = single ? 620 : 1240,
    h = single && game.mode === 'play' ? 907 : 820;
  const scale = Math.min(width / (w + (single ? 30 : 96)), height / (h + (single ? 58 : 76)));
  const ox = (width - w * scale) / 2,
    oy = (height - h * scale) / 2;
  const pixels = Math.min(window.devicePixelRatio || 1, 2, 3000 / width);
  layout = { width, height, single, w, h, scale, ox, oy, pixels };
  canvas.width = backdrop.width = Math.round(width * pixels);
  canvas.height = backdrop.height = Math.round(height * pixels);
  desk.setTransform(pixels * scale, 0, 0, pixels * scale, pixels * ox, pixels * oy);
  use(desk);
  notebook(w, h, single, width / (2 * scale));
  // A very faint, fixed layer of paper grain. Never regenerate it on animation frames.
  const grain = document.createElement('canvas');
  grain.width = grain.height = 168;
  const d = grain.getContext('2d'),
    data = d.createImageData(168, 168);
  for (let i = 0; i < data.data.length; i += 4) {
    data.data[i] = 103;
    data.data[i + 1] = 61;
    data.data[i + 2] = 82;
    data.data[i + 3] = Math.random() ** 4 * 17;
  }
  d.putImageData(data, 0, 0);
  desk.resetTransform();
  desk.fillStyle = desk.createPattern(grain, 'repeat');
  desk.fillRect(0, 0, backdrop.width, backdrop.height);
}
function render() {
  if (lastMode !== game.mode) {
    if (layout.single) resize();
    lastMode = game.mode;
    if (lastMode === 'won' && game.shop.served > best) {
      best = game.shop.served;
      save('best', best);
    }
    live.textContent = L(
      {
        intro: 'Rushing Cook',
        won: 'You won!',
        lost: 'Out of lives',
        play: 'Playing',
        recipe: 'Secret recipe',
        pause: 'Paused',
      }[lastMode],
      {
        intro: 'הטבח הזריז',
        won: 'ניצחתם!',
        lost: 'נגמרו החיים',
        play: 'משחק',
        recipe: 'מתכון סודי',
        pause: 'הפסקה',
      }[lastMode]
    );
  }
  const { pixels, scale, ox, oy, single } = layout;
  ctx.resetTransform();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(backdrop, 0, 0);
  ctx.setTransform(pixels * scale, 0, 0, pixels * scale, pixels * ox, pixels * oy);
  use(ctx);
  seen.clear();
  paint(game, game.mode === 'play' ? game.r.time : clock, single, L, button, best);
  for (const [id, b] of buttons)
    if (!seen.has(id)) {
      b.remove();
      buttons.delete(id);
      if (hover === id) hover = '';
    }
  canvas.style.cursor = game.mode === 'play' ? 'crosshair' : 'default';
}
function act(id) {
  if (!sim) ensureAudio();
  if (id === 'sound' || id === 'KeyM') {
    if (!toggleMute()) sound('pop');
  } else if (id === 'lang') {
    he = !he;
    save('language', he ? 'he' : 'en');
    translate();
  } else game.command(id);
  render();
}
const keys = { Digit1: 'rest', Digit2: 'bake', Digit3: 'sleep', Digit4: 'play' };
const handled = new Set([
  'Space',
  'Enter',
  'KeyQ',
  'KeyE',
  'KeyK',
  'KeyA',
  'KeyB',
  'KeyM',
  'Escape',
  'KeyP',
  'ArrowLeft',
  'ArrowRight',
  'ArrowDown',
  'ArrowUp',
  ...Object.keys(keys),
]);
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey || !handled.has(e.code)) return;
  if ((e.code === 'Enter' || e.code === 'Space') && e.target.matches?.('button,a')) return;
  e.preventDefault();
  if (e.repeat) return;
  game.keys.add(e.code);
  if (!e.code.startsWith('Arrow')) act(keys[e.code] || e.code);
});
window.addEventListener('keyup', (e) => game.keys.delete(e.code));
function tap(e) {
  const { ox, oy, scale, single } = layout;
  const ax = (e.clientX - ox) / scale - (single ? 0 : 620) - 310,
    ay = (e.clientY - oy) / scale - 420;
  const a = -game.r.angle,
    f = roomTransform(a);
  const x = (ax * Math.cos(a) - ay * Math.sin(a)) / f + 255,
    y = (ax * Math.sin(a) + ay * Math.cos(a)) / f + 320;
  if (x >= -8 && x < 519 && y >= -8 && y < 649) game.tap(x, y);
}
canvas.addEventListener('pointerdown', (e) => {
  if (game.mode !== 'play') return;
  if (!sim) ensureAudio();
  canvas.setPointerCapture(e.pointerId);
  touch = { id: e.pointerId, x: e.clientX, y: e.clientY };
  tap(e);
  render();
});
canvas.addEventListener('pointermove', (e) => {
  if (touch?.id === e.pointerId && Math.hypot(touch.x - e.clientX, touch.y - e.clientY) > 12) {
    touch.x = e.clientX;
    touch.y = e.clientY;
    tap(e);
  }
});
canvas.addEventListener('lostpointercapture', () => {
  touch = null;
});
function pause() {
  game.keys.clear();
  if (!sim && game.mode === 'play') {
    game.command('pause');
    render();
  }
}
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
window.addEventListener('resize', () => {
  resize();
  render();
});
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.07, Math.max(0, (now - last) / 1000));
  last = now;
  clock += dt;
  game.step(dt);
  render();
  requestAnimationFrame(frame);
}
translate();
resize();
render();
Promise.all([
  document.fonts.load('700 27px Kalam'),
  document.fonts.load('400 25px "Patrick Hand"'),
  document.fonts.load('600 25px "Playpen Sans Hebrew"'),
]).then(render);
window.__cook = {
  game,
  render,
  step: (dt) => {
    game.step(dt);
    clock += dt;
  },
  startGame: () => act('start'),
};
if (!sim) requestAnimationFrame(frame);
