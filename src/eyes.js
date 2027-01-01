import './kit/shell.css';
import { createInput } from './kit/input.js';
import { createHud } from './kit/hud.js';
import { beep, noise, chord } from './kit/audio.js';
import { createGame, K, TYPES, WAVES, TAU } from './eyes-sim.js';
import {
  C, drawHero, drawEye, drawWarning, drawBeam, drawBolt, drawGem, drawAim, forest,
  burst, wave, label, twinkle, spiral,
} from './eyes-art.js';

// "העיניים המפלצתיות" — the kid's page, drawings/eyes-monsters.webp:
//   "There's a character, you can choose a character, and it has to fight monster eyes, and
//    there's a forest in the background." Character 1 (horns, a funny face) "attacks with
//    strength"; character 2 "attacks with hypnosis"; "the eyes attack with a laser".
// This file is the page: controls in, sounds and pen effects out. The rules live in
// eyes-sim.js (no DOM, so the tests can step them), the drawing in eyes-art.js.
// Verb sheet: design/eyes.md.

const SIM = new URLSearchParams(location.search).has('sim');
const AREA = 700000;            // the clearing is the same size on every screen, whatever its shape
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

// ---------- Page ----------
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput({ touch: 'auto' });
const TOUCH = !!input.touch;
const hud = createHud(null, { gameId: 'eyes', music: { seed: 77, bpm: 132, root: 57 } });
const g = createGame();
const UI = {
  strong: { touch: '💥', verb: 'נגיחה', superName: '💥 רעידת קרניים!' },
  hypno: { touch: '🌀', verb: 'היפנוזה', superName: '🌀 היפנוזה ענקית!' },
};
const KINDS = Object.keys(UI);

const view = { W: 1, H: 1, dpr: 1, scale: 1, ox: 0, oy: 0, bg: null };
function resize() {
  view.dpr = Math.min(window.devicePixelRatio || 1, 2);
  view.W = window.innerWidth;
  view.H = window.innerHeight;
  canvas.width = Math.round(view.W * view.dpr);
  canvas.height = Math.round(view.H * view.dpr);
  const aspect = clamp(view.W / view.H, 0.56, 2.1);
  const w = Math.sqrt(AREA * aspect), h = w / aspect;
  view.scale = Math.min(view.W / w, view.H / h);          // screen px per arena px
  view.ox = (view.W - w * view.scale) / 2;
  view.oy = (view.H - h * view.scale) / 2;
  // keep the clearing out from under the badges (top) and the phone buttons (bottom)
  const narrow = view.W <= 720;
  g.setArena(w, h, { top: (narrow ? 112 : 78) / view.scale, bottom: (TOUCH || narrow ? 74 : 48) / view.scale, side: Math.max(44, 30 / view.scale) });
  view.bg = forest(g.arena, view.scale * view.dpr);
}

// ---------- Pen effects (nothing here changes the rules) ----------
const fx = { t: 0, shake: 0, stop: 0, red: 0, flash: 0, flashColor: C.gold, endT: 0, hintT: 0, gemRun: 0, gemT: 0, parts: [], ghosts: [] };
function part(p) {
  fx.parts.push({ age: 0, vx: 0, vy: 0, ...p });
  if (fx.parts.length > 460) fx.parts.splice(0, fx.parts.length - 460);
}
function glitter(x, y, n, speed = 280) {
  for (let i = 0; i < n; i++) {
    const a = rnd(TAU), v = rnd(0.25, 1) * speed;
    part({ kind: 'glit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rnd(0.45, 0.95), r: rnd(4, 9), rot: rnd(TAU), spin: rnd(-7, 7), light: Math.random() < 0.35 });
  }
}
function inkBits(x, y, n, speed = 240, color = C.ink) {
  for (let i = 0; i < n; i++) {
    const a = rnd(TAU), v = rnd(0.3, 1) * speed;
    part({ kind: 'ink', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.25, 0.5), r: rnd(1.6, 3.6), color });
  }
}
const say = (text, x, y, size = 30, color = C.ink, life = 0.9) => part({ kind: 'label', text, x, y, size, color, life, rot: rnd(-0.12, 0.12) });
const boom = (x, y, r, color = C.ink, life = 0.3, n = 9) => part({ kind: 'burst', x, y, r, color, life, n, seed: (rnd(9999)) | 0 });
const ringOut = (x, y, r, color, life = 0.4, w = 4) => part({ kind: 'wave', x, y, r, color, life, w });
const shake = (v) => { fx.shake = Math.max(fx.shake, v); };
const stop = (v) => { fx.stop = Math.max(fx.stop, v); };

const on = {
  spawn(e) {
    ringOut(e.x, e.y, e.kind === 'boss' ? 120 : 52, C.ink, 0.35, 3);
    if (g.mode === 'play') beep(e.kind === 'boss' ? 120 : 520, 0, 0.14, 'sine', 0.06, e.kind === 'boss' ? 60 : 780);
  },
  wave(e) {
    if (e.boss) { hud.flash('👁️ העין הענקית!', { bad: true, dur: 1900 }); chord([196, 185, 175, 147], 0.16, 0.4, 'sawtooth', 0.09); }
    else hud.flash(e.n === 1 && e.level > 1 ? `סיבוב ${e.level}!` : `גל ${e.n}`, { dur: 1100 });
  },
  aim() { beep(660, 0, 0.05, 'sine', 0.045); },
  lock(e) {
    beep(e.kind === 'boss' ? 520 : 740, 0, 0.09, 'square', 0.05);
    beep(e.kind === 'boss' ? 700 : 990, 0.11, 0.13, 'square', 0.06);
  },
  fire(e) {
    if (e.kind === 'pet') { beep(1250, 0, 0.14, 'sawtooth', 0.06, 520); return; }
    beep(e.kind === 'boss' ? 520 : 900, 0, e.kind === 'sweeper' ? 0.9 : 0.24, 'sawtooth', 0.09, 130);
    noise(0.16, 2400, 0.07);
    shake(e.kind === 'boss' ? 0.5 : 0.22);
  },
  ram(e) {
    noise(0.09, 700, 0.1);
    for (let i = 0; i < 4; i++) part({ kind: 'streak', x: e.x - e.dy * rnd(-22, 22), y: e.y + e.dx * rnd(-22, 22), dx: e.dx, dy: e.dy, len: rnd(30, 60), life: 0.18 });
  },
  hit(e) {
    stop(e.kind === 'boss' ? 0.04 : 0.06);
    shake(0.4);
    boom(e.x - e.dx * 16, e.y - e.dy * 16, 46, C.ink, 0.28, 10);
    inkBits(e.x, e.y, 6);
    beep(150, 0, 0.13, 'square', 0.16, 55);
    noise(0.08, 320, 0.14);
  },
  launch(e) {
    say(`+${e.pts}`, e.x, e.y - 34, 26 + Math.min(e.chain, 5) * 4, e.chain > 1 ? C.goldDark : C.ink);
    if (e.chain > 1) {
      say(`x${e.chain}!`, e.x, e.y - 70, 34 + Math.min(e.chain, 5) * 5, C.laserDark, 1.1);
      stop(0.05);
      beep(520 * Math.pow(1.19, Math.min(e.chain, 8)), 0, 0.16, 'triangle', 0.14);
      if (e.chain === 3) hud.flash('שלוש במכה!', { good: true, dur: 900 });
      else if (e.chain >= 4) hud.flash(`סטרייק! x${e.chain}`, { good: true, dur: 1100 });
    }
  },
  clack(e) {
    beep(820 + e.chain * 130, 0, 0.07, 'triangle', 0.13);
    boom(e.x, e.y, 30, C.ink, 0.2, 7);
    shake(0.25);
  },
  bounce(e) { beep(170, 0, 0.09, 'sine', 0.13, 85); boom(e.x, e.y, 26, C.oliveDark, 0.22, 6); },
  pop(e) {
    glitter(e.x, e.y, e.kind === 'boss' ? 46 : e.kind === 'sweeper' ? 16 : 10, e.kind === 'boss' ? 520 : 300);
    inkBits(e.x, e.y, 8, 280, e.pet ? C.hypDark : C.ink);
    ringOut(e.x, e.y, e.r * 2.1, e.pet ? C.hyp : C.ink, 0.3, 3);
    shake(0.18);
    noise(0.1, 1500, 0.1);
    beep(700, 0, 0.1, 'triangle', 0.1, 1300);
    if (e.cause === 'laser') { say('אופס!', e.x, e.y - 62, 28, C.laserDark, 1.1); say(`+${e.pts}`, e.x, e.y - 32, 26, C.goldDark); }
    else if (e.pts) say(`+${e.pts}`, e.x, e.y - 34, 26, e.cause === 'pet' ? C.hypDark : C.ink);
  },
  thud(e) { beep(240, 0, 0.1, 'square', 0.1, 120); say('עוד אחת!', e.x, e.y - 56, 22, C.ink, 0.7); boom(e.x, e.y, 40, C.ink, 0.25, 8); },
  bosshit(e) { shake(0.3); beep(210, 0, 0.12, 'sawtooth', 0.11, 80); boom(e.x + rnd(-30, 30), e.y + rnd(-30, 30), 44, C.laserDark, 0.25, 8); },
  bossdown(e) {
    stop(0.3);
    shake(1);
    fx.flash = 0.6;
    fx.flashColor = C.goldLight;
    glitter(e.x, e.y, 60, 620);
    for (let i = 0; i < 3; i++) ringOut(e.x, e.y, 180 + i * 130, i % 2 ? C.gold : C.ink, 0.5 + i * 0.15, 6);
    say(`+${e.pts}`, e.x, e.y - 70, 48, C.goldDark, 1.6);
    noise(0.5, 300, 0.2);
    chord([262, 330, 392, 523, 659], 0.07, 0.3, 'square', 0.1);
  },
  blink(e) { beep(300, 0, 0.2, 'triangle', 0.09, 620); ringOut(e.x, e.y, 130, C.laserDark, 0.4, 3); },
  bolt() { beep(520, 0, 0.16, 'sine', 0.09, 900); },
  fizz(e) { inkBits(e.x, e.y, 5, 120, C.hyp); },
  hyp(e) {
    ringOut(e.x, e.y, 70, C.hyp, 0.45, 5);
    for (let i = 0; i < 5; i++) part({ kind: 'swirl', x: e.x, y: e.y, vx: rnd(-110, 110), vy: rnd(-150, -30), life: rnd(0.4, 0.7), r: rnd(6, 11) });
    chord([660, 880, 1100], 0.05, 0.16, 'sine', 0.08);
  },
  wake(e) { say('?!', e.x, e.y - 52, 30, C.laserDark, 0.8); beep(420, 0, 0.14, 'triangle', 0.08, 250); },
  bossdizzy(e) { say('מסוחררת!', e.x, e.y - 92, 28, C.hypDark, 1.1); ringOut(e.x, e.y, 120, C.hyp, 0.5, 5); },
  dash(e) {
    noise(0.12, 1800, 0.08);
    for (let i = 0; i < 5; i++) part({ kind: 'streak', x: e.x - e.dy * rnd(-24, 24), y: e.y + e.dx * rnd(-24, 24), dx: e.dx, dy: e.dy, len: rnd(40, 90), life: 0.22 });
  },
  hurt(e) {
    stop(0.12);
    shake(0.85);
    fx.red = 0.55;
    boom(e.x, e.y, 70, C.laser, 0.35, 12);
    say('אאוץ׳!', e.x, e.y - 60, 32, C.laserDark, 1);
    beep(230, 0, 0.32, 'sawtooth', 0.17, 70);
    noise(0.2, 500, 0.12);
    hud.pop('#hearts');
  },
  gem(e) {
    // a run of pick-ups climbs the scale
    fx.gemRun = fx.gemT > 0 ? Math.min(fx.gemRun + 1, 14) : 0;
    fx.gemT = 0.7;
    beep(880 * Math.pow(1.06, fx.gemRun), 0, 0.07, 'sine', 0.07);
    part({ kind: 'glit', x: e.x, y: e.y, vy: -90, life: 0.3, r: 6, rot: 0, spin: 9 });
  },
  ready() {
    chord([523, 659, 784, 1047], 0.06, 0.22, 'triangle', 0.1);
    hud.flash('⭐ מכת־על מוכנה!', { good: true, dur: 1500 });
  },
  super(e) {
    stop(0.2);
    shake(1);
    fx.flash = 0.45;
    const strong = e.kind === 'strong';
    fx.flashColor = strong ? C.goldLight : C.hypWash;
    for (let i = 0; i < 3; i++) ringOut(e.x, e.y, strong ? K.QUAKE_R * (0.6 + i * 0.25) : 300 + i * 260, strong ? (i % 2 ? C.ink : C.gold) : C.hyp, 0.45 + i * 0.12, 7);
    glitter(e.x, e.y, 26, 480);
    hud.flash(UI[e.kind].superName, { good: true, dur: 1300 });
    noise(0.45, strong ? 180 : 900, 0.2);
    chord(strong ? [131, 165, 196, 262] : [440, 554, 659, 880, 1109], 0.05, 0.3, strong ? 'square' : 'sine', 0.12);
  },
  sleep(e) { say('זזז…', e.x, e.y - 52, 26, C.hypDark, 0.9); },
  clear(e) {
    if (e.last) return;
    hud.flash(e.perfect ? 'גל מושלם! ‎+30' : 'כל הכבוד!', { good: true, dur: 1300 });
    if (e.healed) { say('+❤️', g.hero.x, g.hero.y - 64, 34, C.laserDark, 1.3); hud.pop('#hearts'); }
    chord([523, 659, 784], 0.08, 0.2, 'triangle', 0.1);
  },
  win() { fx.endT = 1.6; hud.stopMusic(); chord([523, 659, 784, 1047, 1319], 0.1, 0.32, 'triangle', 0.12); },
  lose() { fx.endT = 1.1; hud.stopMusic(); chord([392, 330, 262, 196], 0.12, 0.32, 'triangle', 0.12); },
};
function playEvents() {
  for (const e of g.events) on[e.type]?.(e);
  g.events.length = 0;
}
function tickFx(dt) {
  fx.shake = Math.max(0, fx.shake - dt * 2.8);
  fx.red = Math.max(0, fx.red - dt * 1.6);
  fx.flash = Math.max(0, fx.flash - dt * 1.9);
  fx.gemT = Math.max(0, fx.gemT - dt);
  fx.hintT = Math.max(0, fx.hintT - dt);
  const P = g.hero;
  if (g.mode === 'play') {
    if (P.dashT > 0) fx.ghosts.push({ x: P.x, y: P.y, life: 0.22 });
    for (const e of g.eyes) if (e.fly && !e.dead) part({ kind: 'trail', x: e.x, y: e.y, r: e.r, life: 0.22 });
  }
  for (const gh of fx.ghosts) gh.life -= dt;
  fx.ghosts = fx.ghosts.filter((gh) => gh.life > 0).slice(-8);
  for (const p of fx.parts) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'glit') { p.vy += 520 * dt; p.vx *= Math.exp(-2 * dt); p.rot += p.spin * dt; }
    else if (p.kind === 'ink') { p.vx *= Math.exp(-5 * dt); p.vy *= Math.exp(-5 * dt); }
    else if (p.kind === 'swirl') p.vy -= 40 * dt;
  }
  fx.parts = fx.parts.filter((p) => p.age < p.life);
  if (fx.endT > 0) {
    fx.endT -= dt;
    if (fx.endT <= 0) { fx.endT = 0; showGameOver(); }
  }
}

// ---------- Controls ----------
const mouse = { down: false, pressed: false, x: 0, y: 0 };
const virt = { x: 0, y: 0, hold: false, attack: false, dash: false };   // tests drive this
const toArena = (e) => { mouse.x = (e.clientX - view.ox) / view.scale; mouse.y = (e.clientY - view.oy) / view.scale; };
canvas.addEventListener('pointerdown', (e) => {
  if (hud.overlayOpen() || e.pointerType === 'touch') return;
  e.preventDefault();
  toArena(e);
  mouse.down = mouse.pressed = true;
});
canvas.addEventListener('pointermove', toArena);
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(type, () => { mouse.down = false; });
function readInput() {
  const a = input.p1.axis();
  const inp = {
    x: a.x || virt.x, y: a.z || virt.y,
    attack: input.p1.consume('a') || mouse.pressed || virt.attack,
    hold: input.p1.down('a') || mouse.down || virt.hold,
    dash: input.p1.consume('b') || virt.dash,
    aim: mouse.down || mouse.pressed ? { x: mouse.x, y: mouse.y } : null,
  };
  mouse.pressed = virt.attack = virt.dash = false;
  return inp;
}

// ---------- The loop ----------
let paused = false;
function step(dt) {
  if (paused) return;
  fx.t += dt;
  if (g.mode === 'play') g.step(dt, readInput());
  else if (g.mode === 'demo') g.step(dt);
  input.endFrame();
  playEvents();
  tickFx(dt);
  syncHud();
}

// ---------- Drawing ----------
function powerRing(c) {
  const P = g.hero, y = P.y + 33, ready = g.power >= 1;
  c.save();
  c.lineWidth = 5;
  c.strokeStyle = 'rgba(31,29,38,.1)';
  c.beginPath();
  c.ellipse(P.x, y, 40, 13, 0, 0, TAU);
  c.stroke();
  if (g.power > 0) {
    c.strokeStyle = ready && Math.floor(fx.t * 8) % 2 ? C.goldLight : C.gold;
    c.lineWidth = ready ? 7 : 5;
    c.beginPath();
    c.ellipse(P.x, y, 40, 13, 0, -Math.PI / 2, -Math.PI / 2 + TAU * g.power);
    c.stroke();
  }
  if (ready) for (let i = 0; i < 4; i++) { const a = fx.t * 3 + (i * TAU) / 4; twinkle(c, P.x + Math.cos(a) * 46, y + Math.sin(a) * 15 - 3, 6.5, a); }
  c.restore();
}
function heroDraw(c, boil) {
  const P = g.hero, lost = g.mode === 'lost';
  const speed = Math.hypot(P.vx, P.vy), moving = speed > 40 && !lost;
  const cyc = Math.abs(Math.sin(P.moveT / 34));
  const hop = moving ? cyc * 7 : lost ? 0 : Math.abs(Math.sin(fx.t * 2.4)) * 1.6;
  const land = moving ? 1 - cyc : 0;
  const big = P.superT > 0 ? 1 + 0.3 * Math.sin((P.superT / 0.7) * Math.PI) : 1;
  let dir = null, k = 1;
  if (P.dashT > 0) { dir = Math.atan2(P.dy, P.dx); k = 1.3; }
  else if (g.kind === 'strong' && P.lungeT > 0) { dir = Math.atan2(P.ly, P.lx); k = 1.22; }
  c.save();
  if (P.inv > 0 && P.superT <= 0 && g.mode === 'play' && Math.floor(fx.t * 14) % 2) c.globalAlpha = 0.35;
  if (dir !== null) { c.translate(P.x, P.y); c.rotate(dir); c.scale(k, 1 / k); c.rotate(-dir); c.translate(-P.x, -P.y); }
  drawHero(c, g.kind, P.x, P.y, {
    t: fx.t, boil, lx: P.fx, ly: P.fy, hop,
    lean: lost ? 0.5 : clamp(P.vx / K.SPEED, -1.4, 1.4) * 0.09 + (P.hurtT > 0 ? Math.sin(fx.t * 60) * 0.12 : 0),
    sx: (1 + land * 0.06) * big, sy: (1 - land * 0.07) * big,
    atk: g.kind === 'strong' ? clamp(P.atkT / K.RAM_T, 0, 1) : P.atkT > 0 ? 1 : 0,
    hurt: P.hurtT > 0 || lost,
  });
  c.restore();
}
function eyeDraw(c, e, o) {
  const P = g.hero;
  let lx, ly;
  if (e.state === 'aim' || e.state === 'lock' || e.state === 'fire') { lx = Math.cos(e.ang); ly = Math.sin(e.ang); }
  else {
    const d = Math.hypot(P.x - e.x, P.y - e.y) || 1;
    lx = (P.x - e.x) / d; ly = (P.y - e.y) / d;
    if (e.hyp > 0) { lx = -lx; ly = -ly; }    // your own eyes keep watch outwards
  }
  drawEye(c, e, { ...o, look: { x: lx, y: ly } });
}
function render() {
  const c = ctx, A = g.arena, P = g.hero, s = view.scale * view.dpr;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = C.paper;
  c.fillRect(0, 0, canvas.width, canvas.height);
  const sh = fx.shake * fx.shake * 15;
  c.setTransform(s, 0, 0, s, view.ox * view.dpr + Math.sin(fx.t * 67) * sh * s, view.oy * view.dpr + Math.cos(fx.t * 59) * sh * s);
  c.lineCap = c.lineJoin = 'round';
  if (view.bg) c.drawImage(view.bg, 0, 0, A.w, A.h);
  const boil = Math.floor(fx.t * 8) % 3;
  const o = { t: fx.t, boil, K, TYPES, arena: A };
  const playing = g.mode === 'play';

  for (const p of fx.parts) {
    const k = p.age / p.life;
    if (p.kind === 'wave') wave(c, p.x, p.y, p.r * (1 - (1 - k) * (1 - k)), k, p.color, p.w, 3);
    else if (p.kind === 'trail') { c.globalAlpha = (1 - k) * 0.25; c.lineWidth = 2; c.strokeStyle = C.ink; c.beginPath(); c.arc(p.x, p.y, p.r * (1 - k * 0.4), 0, TAU); c.stroke(); c.globalAlpha = 1; }
  }
  for (const e of g.eyes) drawWarning(c, e, o);
  for (const m of g.gems) drawGem(c, m, o);
  if (playing) {
    powerRing(c);
    drawAim(c, P.x, P.y, P.fx, P.fy, { t: fx.t, ready: g.power >= 1 });
  }
  for (const gh of fx.ghosts) drawHero(c, g.kind, gh.x, gh.y, { ghost: (gh.life / 0.22) * 0.5, boil });

  // everyone, back to front
  const things = g.eyes.filter((e) => !e.dead).map((e) => ({ y: e.y + e.r, e }));
  things.push({ y: P.y + 26, hero: true });
  things.sort((a, b) => a.y - b.y);
  for (const th of things) th.hero ? heroDraw(c, boil) : eyeDraw(c, th.e, o);
  for (const b of g.beams) drawBeam(c, b, o);
  for (const b of g.bolts) drawBolt(c, b, o);

  for (const p of fx.parts) {
    const k = p.age / p.life;
    switch (p.kind) {
      case 'glit': c.globalAlpha = Math.min(1, (1 - k) * 2.2); twinkle(c, p.x, p.y, p.r * (1 - k * 0.4), p.rot, p.light ? C.goldLight : C.gold, C.goldDark); c.globalAlpha = 1; break;
      case 'ink': c.globalAlpha = 1 - k; c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); c.globalAlpha = 1; break;
      case 'burst': burst(c, p.x, p.y, p.r, k, p.color, p.n, p.seed); break;
      case 'streak': c.globalAlpha = (1 - k) * 0.6; c.lineWidth = 2.4; c.strokeStyle = C.ink; c.beginPath(); c.moveTo(p.x - p.dx * 20, p.y - p.dy * 20); c.lineTo(p.x - p.dx * (20 + p.len), p.y - p.dy * (20 + p.len)); c.stroke(); c.globalAlpha = 1; break;
      case 'swirl': c.globalAlpha = 1 - k; spiral(c, p.x, p.y, p.r, 1.6, fx.t * 9, 2, C.hyp); c.globalAlpha = 1; break;
      case 'label': label(c, p.text, p.x, p.y - 34 * (1 - (1 - k) * (1 - k)), p.size * (0.7 + 0.3 * Math.min(1, k * 7)), p.color, Math.min(1, (1 - k) * 3), p.rot); break;
    }
  }
  // the whole page flashes: red when you are hit, gold or violet for a super
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (fx.red > 0) { c.globalAlpha = fx.red * 0.45; c.fillStyle = C.laser; c.fillRect(0, 0, canvas.width, canvas.height); }
  if (fx.flash > 0) { c.globalAlpha = fx.flash * 0.7; c.fillStyle = fx.flashColor; c.fillRect(0, 0, canvas.width, canvas.height); }
  c.globalAlpha = 1;
}

// ---------- HUD, overlays, the character picker ----------
const heartsEl = document.getElementById('hearts');
const powerEl = document.getElementById('power');
const bossEl = document.getElementById('bossbar');
const hintEl = document.getElementById('hint');
let lastHearts = '';
function syncHud() {
  const P = g.hero;
  hud.set('#score', `✨ ${g.score}`);
  hud.set('#wave', view.W <= 720 ? `גל ${g.wave + 1}/${WAVES.length}` : `${g.level > 1 ? `סיבוב ${g.level} · ` : ''}גל ${g.wave + 1} מתוך ${WAVES.length}`);
  const key = `${P.hearts}/${P.maxHearts}`;
  if (key !== lastHearts) {
    lastHearts = key;
    heartsEl.innerHTML = Array.from({ length: P.maxHearts }, (_, i) => `<span class="${i < P.hearts ? '' : 'lost'}">❤️</span>`).join('');
  }
  powerEl.firstElementChild.style.width = `${Math.round(g.power * 100)}%`;
  powerEl.classList.toggle('ready', g.power >= 1);
  const boss = g.mode === 'play' && g.eyes.find((e) => e.type === 'boss' && !e.dead);
  bossEl.classList.toggle('hidden', !boss);
  if (boss) bossEl.querySelector('i').style.width = `${clamp(boss.hp / boss.maxHp, 0, 1) * 100}%`;
  if (fx.hintT > 0 && g.mode === 'play') {
    hud.set(hintEl, TOUCH
      ? `ג׳ויסטיק = זזים · ${UI[g.kind].touch} = ${UI[g.kind].verb} · 💨 = זינוק דרך הלייזר`
      : `החצים = זזים · רווח = ${UI[g.kind].verb} (אפשר להחזיק) · Shift = זינוק דרך הלייזר`);
    hintEl.classList.remove('hidden');
  } else hintEl.classList.add('hidden');
}
function showGameOver() {
  const won = g.mode === 'won';
  const best = hud.best('eyes-best', g.score);
  hud.set('#goTitle', won ? '🏆 ניצחתם את העיניים!' : '👁️ הלייזר פגע בכם!');
  hud.set('#finalScore', `✨ ${g.score}`);
  const bits = [`הפלתם ${g.kills} עיניים`, `אספתם ${g.gemCount} נצנצים`];
  if (g.bestChain > 1) bits.push(`הכי הרבה במכה אחת: ${g.bestChain}`);
  if (g.level > 1) bits.push(`סיבוב ${g.level}`);
  else if (!won) bits.push(`הגעתם לגל ${g.wave + 1}`);
  hud.set('#goDetail', bits.join(' · '));
  hud.set('#bestScore', g.score >= best ? '🏆 שיא חדש!' : `🏆 השיא: ${best}`);
  hud.set('#restartBtn', won ? 'עוד סיבוב, קשה יותר!' : 'עוד פעם!');
  hud.show('#gameover');
}

let selected = 'strong';
try { if (KINDS.includes(localStorage.getItem('eyes-char'))) selected = localStorage.getItem('eyes-char'); } catch { /* private mode */ }
const picks = [...document.querySelectorAll('.pick')];
function select(kind) {
  selected = kind;
  try { localStorage.setItem('eyes-char', kind); } catch { /* ignore */ }
  for (const p of picks) p.setAttribute('aria-checked', String(p.dataset.char === kind));
  input.touch?.setLabels({ a: UI[kind].touch, b: '💨' });
  if (g.mode === 'demo' || g.mode === 'idle') g.reset(kind, 1, 'demo');
}
for (const p of picks) p.addEventListener('click', () => (p.dataset.char === selected ? startRun() : select(p.dataset.char)));
window.addEventListener('keydown', (e) => {
  if (!hud.visible('#intro')) return;
  // the cards read right-to-left like the drawing: 1 on the right, 2 on the left
  if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'Digit2') select('hypno');
  if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Digit1') select('strong');
});
function renderPicks() {
  if (!hud.visible('#intro')) return;
  picks.forEach((p, i) => {
    const cv = p.querySelector('canvas');
    const w = cv.clientWidth || 130, h = cv.clientHeight || 110, dpr = view.dpr;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const c = cv.getContext('2d'), k = (h / 86) * dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(k, 0, 0, k, cv.width / 2, cv.height * 0.56);
    c.lineCap = c.lineJoin = 'round';
    const kind = p.dataset.char, chosen = kind === selected, t = fx.t + i * 0.4, cyc = t % 1.6;
    drawHero(c, kind, 0, 0, {
      t, boil: Math.floor(t * 8) % 3, lx: Math.sin(t * 1.3) * 0.8, ly: 0.15,
      hop: chosen ? Math.abs(Math.sin(t * 5)) * 5 : Math.abs(Math.sin(t * 2.2)) * 1.2,
      atk: chosen && cyc < 0.4 ? 1 - cyc / 0.4 : 0,
    });
  });
}

function startRun(seed = (Math.random() * 1e9) | 0) {
  for (const id of ['#intro', '#gameover', '#pause']) hud.hide(id);
  document.body.classList.add('playing');
  paused = false;
  Object.assign(fx, { shake: 0, stop: 0, red: 0, flash: 0, endT: 0, hintT: 7, parts: [], ghosts: [] });
  g.reset(selected, seed, 'play');
  input.keys.clear();
  input.endFrame();
  hud.startMusic();
  syncHud();
}
// "again": after a win the forest comes back harder and the score carries on
function again() {
  if (g.mode !== 'won') { startRun(); return; }
  hud.hide('#gameover');
  g.nextLevel();
  input.keys.clear();
  input.endFrame();
  hud.startMusic();
  syncHud();
}
function toPicker() {
  for (const id of ['#gameover', '#pause']) hud.hide(id);
  document.body.classList.remove('playing');
  paused = false;
  fx.parts = [];
  g.reset(selected, 1, 'demo');
  hud.show('#intro');
  hud.stopMusic();
}
function pause() {
  if (g.mode !== 'play' || paused || fx.endT > 0) return;
  paused = true;
  hud.stopMusic();
  hud.show('#pause');
}
function resume() {
  if (!paused) return;
  paused = false;
  hud.hide('#pause');
  input.keys.clear();
  input.endFrame();
  hud.startMusic();
}
window.addEventListener('keydown', (e) => {
  if (e.repeat || (e.code !== 'Escape' && e.code !== 'KeyP')) return;
  if (paused) resume();
  else pause();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
hud.bind({ start: () => startRun(), restart: again, pick: toPicker, resume });

resize();
window.addEventListener('resize', resize);
select(selected);
syncHud();

if (!SIM) {
  let last = performance.now();
  const tick = (now) => {
    requestAnimationFrame(tick);
    const raw = Math.min(0.05, (now - last) / 1000);
    last = now;
    let dt = raw;
    if (fx.stop > 0) { fx.stop -= raw; dt = raw * 0.08; }     // hitstop: a beat of frozen time on a big hit
    step(dt);
    renderPicks();
    render();
  };
  requestAnimationFrame(tick);
} else { renderPicks(); render(); }

window.__eyes = {
  g, K, TYPES, WAVES, view, fx, virt, step, render, renderPicks, select, toPicker, pause, resume,
  start(kind = 'strong', seed = 1) { select(kind); startRun(seed); },
  get paused() { return paused; },
  walk(x = 0, y = 0) { virt.x = x; virt.y = y; },
  attack() { virt.attack = true; },
  hold(v = true) { virt.hold = v; },
  dash() { virt.dash = true; },
};
