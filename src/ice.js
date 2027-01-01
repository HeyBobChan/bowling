// מרדף על הקרח — drawings/ice-chase.png and design/ice.md
import './kit/shell.css';
import './ice.css';
import { createInput } from './kit/input.js';
import { createHud } from './kit/hud.js';
import { beep, chord, noise, isMuted } from './kit/audio.js';
import { iceSheet, skater, flake, glint, frozenBlock, token, lasso, impact, fireStream } from './ice-art.js';

const ROUND = 60, RELOAD = 3.8, FREEZE = 1.45, RADIUS = 88, WINDUP = .63;
const FLIGHT = .33, RETRACT = .42, SHOT_SPEED = 1050;
const SNARE = 1.12, MINUS_TIME = 6, FIRE_TIME = 10, REACH = 305, MAX_LIVES = 3;
const SIM = new URLSearchParams(location.search).has('sim');
const $ = selector => document.querySelector(selector);
const canvas = $('#game'), c = canvas.getContext('2d');
const input = createInput();
const hud = createHud(null, { gameId: 'ice', music: { seed: 45, bpm: 118, root: 62 } });
if (input.touch) {
  document.body.classList.add('touch');
  input.touch.setLabels({ a: '❄', b: '' });
}
for (const icon of document.querySelectorAll('#guide canvas')) {
  icon.width = icon.height = 96;
  const g = icon.getContext('2d');
  g.lineCap = g.lineJoin = 'round';
  token(g, { x: 48, y: 48 }, icon.dataset.item, 0);
}
const mute = $('#mute');
function speaker() {
  mute.setAttribute('aria-label', isMuted() ? 'הפעלת קול' : 'השתקה');
  mute.innerHTML = '<svg viewBox="0 0 24 24"><path d="M2 8H6L12 3V21L6 16H2Z"/>'
    + (isMuted() ? '<path d="M16 9L22 15M22 9L16 15"/>' : '<path d="M16 8Q20 12 16 16M19 4Q26 12 19 20"/>') + '</svg>';
}
speaker();
// A pointer click should keep Space available to the skater.
mute.addEventListener('click', e => {
  speaker();
  if (e.detail > 0) mute.blur();
});
mute.setAttribute('role', 'button');
mute.tabIndex = 0;
mute.addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    e.stopPropagation();
    mute.click();
  }
});

const clamp = (a, lo, hi) => Math.max(lo, Math.min(a, hi));
const mix = (a, b, f) => a + (b - a) * f;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const s = { mode: 'intro', t: 0 };
const boy = {}, man = {};
const trails = [], particles = [];
let w, h, sheet, scale;
function confine(p) {
  const dx = .04 * w + 31, dy = .034 * h + 56;
  const x = clamp(p.x, dx, w - dx), y = clamp(p.y, dy, h - dy);
  if (x !== p.x) p.vx *= -.34;
  if (y !== p.y) p.vy *= -.34;
  p.x = x; p.y = y;
}
function resize() {
  const W = canvas.clientWidth, H = canvas.clientHeight;
  if (!W || !H) return;
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  // A constant ice area keeps skating speed consistent on phones. Preserve
  // everyone's relative position and any target already on the ice on rotate.
  const aspect = clamp(W / H, .52, !document.body.classList.contains('playing') ? 2.7 : 2.08);
  const oldW = w, oldH = h;
  w = Math.sqrt(640000 * aspect);
  h = w / aspect;
  scale = Math.min(canvas.width / w, canvas.height / h);
  sheet = iceSheet(w, h, scale);
  c.setTransform(scale, 0, 0, scale, (canvas.width - w * scale) / 2, (canvas.height - h * scale) / 2);
  c.lineCap = c.lineJoin = 'round';
  if (s.mode !== 'intro' && oldW) {
    for (const p of [boy, man, s.target, s.shot, s.minus, s.plus, s.fuel, s.notice, ...particles, ...trails]) {
      if (!p) continue;
      p.x *= w / oldW; p.y *= h / oldH;
    }
    confine(boy); confine(man);
  }
  render();
}
new ResizeObserver(resize).observe(canvas);

function start() {
  document.body.classList.remove('finished', 'paused');
  document.body.classList.add('playing');
  hud.hide('#intro');
  hud.hide('#result');
  input.keys.clear();
  input.endFrame();
  // Measure the expanded rink before placing the skaters.
  resize();
  Object.assign(s, { mode: 'play', t: 0, time: ROUND, lives: MAX_LIVES, hits: 0, reload: 0,
    frozen: 0, shot: null, phase: 'chase', wait: 2.2, target: null, trail: 0,
    minus: null, nextMinus: 5, plus: null, nextPlus: 0, fuel: null, fire: 0, nextFuel: 0,
    jet: 0, blast: 0, grace: 0, notice: null, fatal: null });
  const dy = w < h ? .23 : .06;
  for (const [p, face] of [[boy, 1], [man, -1]]) {
    Object.assign(p, { x: w * (.5 - face * .21), y: h * (.5 + face * dy), vx: 0, vy: 0, stride: 0, face });
  }
  particles.length = trails.length = 0;
  items(0);
  updateStats();
  hud.startMusic();
  render();
}
function pause() {
  if (s.mode !== 'play') return;
  s.mode = 'pause';
  document.body.classList.add('paused');
  hud.stopMusic();
  hud.set('#verdict', 'פסק זמן');
  hud.set('#detail', 'המרדף מחכה לכם על הקרח');
  hud.set('#restartBtn', 'ממשיכים!');
  hud.show('#result');
}
function resume() {
  if (s.mode !== 'pause') return start();
  document.body.classList.remove('paused');
  hud.hide('#result');
  s.mode = 'play';
  input.keys.clear();
  input.endFrame();
  hud.startMusic();
}
function finish(won) {
  s.mode = won ? 'win' : 'loss';
  document.body.classList.add('finished');
  hud.stopMusic();
  chord(won ? [392, 494, 587, 784] : [392, 330, 262, 196], .11, .3, 'triangle');
  const best = hud.best('ice-hits', s.hits);
  hud.set('#verdict', won ? 'הצלחתם לברוח!' : s.fatal === 'minus' ? 'הלב עם האיקס תפס אתכם!' : 'הלאסו תפס אתכם!');
  hud.set('#detail', (won ? 'דקה שלמה על הקרח!' : 'החלקתם ' + Math.floor(ROUND - s.time) + ' שניות')
    + ' · פגיעות ' + s.hits + ' · שיא ' + best);
  hud.set('#restartBtn', 'עוד סיבוב!');
  hud.show('#result');
}
hud.bind({ start, restart: resume });
$('#pause').addEventListener('click', pause);
window.addEventListener('keydown', e => {
  if (e.repeat || !['Escape', 'KeyP'].includes(e.code)) return;
  if (s.mode === 'pause') resume();
  else pause();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
canvas.addEventListener('pointerdown', () => { if (s.mode === 'play') input.p1.pressed.a = true; });

function updateStats() {
  const seconds = Math.ceil(s.time);
  hud.set('#time', seconds === 60 ? '1:00' : '0:' + String(seconds).padStart(2, '0'));
  $('#time').classList.toggle('low', seconds <= 10);
  hud.set('#hits', s.hits);
  document.querySelectorAll('#life use').forEach((el, i) => el.classList.toggle('lost', i >= s.lives));
  const flame = s.fire > 0;
  hud.set('#remaining', flame ? Math.ceil(s.fire) + 's' : '');
  const fraction = flame ? s.fire / FIRE_TIME : 1 - s.reload / RELOAD;
  $('.charge i').style.transform = 'scaleX(' + fraction + ')';
  if (flame !== document.body.classList.contains('flame')) {
    document.body.classList.toggle('flame', flame);
    input.touch?.setLabels({ a: flame ? '🔥' : '❄' });
  }
  document.body.classList.toggle('charging', s.reload > 0);
}

function spray(p, color) {
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, speed = 90 + (i * 29) % 180;
    particles.push({ x: p.x, y: p.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: .48, color });
  }
}
function move(p, dx, dy, speed, response, dt) {
  const f = 1 - Math.exp(-response * dt);
  p.vx = mix(p.vx, dx * speed, f);
  p.vy = mix(p.vy, dy * speed, f);
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  confine(p);
  p.stride += Math.hypot(p.vx, p.vy) * dt * .039;
}

// Use the open side of the rink. A pickup never spawns on the skater.
function placeAway(kind) {
  const positions = [[.5,.22],[.5,.78],[.2,.5],[.8,.5],[.2,.22],[.8,.78],[.8,.22],[.2,.78]];
  let best, score = -Infinity;
  for (const [u,v] of positions) {
    const p = { x: u*w, y: v*h, vx: 0, vy: 0, stride: 0 };
    const d = distance(p, boy);
    const room = Math.min(distance(p, man), ...[s.plus, s.fuel, s.minus].filter(Boolean).map(q => distance(p, q)));
    const value = Math.min(room, 200) - Math.abs(d - (kind === 'minus' ? 435 : 300));
    if (value > score) { best = p; score = value; }
  }
  return best;
}

function notice(p, kind) {
  s.notice = { x: p.x, y: p.y, kind, life: .85 };
}
function loseHeart(cause) {
  s.lives--;
  s.grace = cause === 'lasso' ? SNARE + .7 : 1.25;
  if (!s.lives) s.fatal = cause;
  notice(boy, 'minus');
  spray(boy, '#ef345b');
  beep(320, 0, .34, 'triangle', .25, 90);
}

function items(dt) {
  if (s.notice && (s.notice.life -= dt) <= 0) s.notice = null;
  if (s.fatal) return;
  // The plus heart circles just inside the man's usual stand-off distance.
  if (!s.plus && s.t >= s.nextPlus) s.plus = { angle: -.8, turn: 1 };
  if (s.plus) {
    const p = s.plus;
    // Turn back at the boards. If the man pushes the heart into a corner,
    // slide it along the edge until it has room to circle him again.
    p.angle += p.turn * dt * .64;
    const x = man.x + Math.cos(p.angle) * 109;
    const y = man.y + Math.sin(p.angle) * 109;
    const px = .04 * w + 32, py = .034 * h + 32;
    p.x = clamp(x, px, w - px);
    p.y = clamp(y, py, h - py);
    if (p.x !== x || p.y !== y) {
      const excess = (x - p.x) * -Math.sin(p.angle) + (y - p.y) * Math.cos(p.angle);
      if (p.turn * excess > 0) p.turn *= -1;
      p.angle += p.turn * dt * 4;
    }
    if (s.lives < MAX_LIVES && !s.grace && distance(p, boy) < 46) {
      s.lives++;
      notice(p, 'plus');
      spray(p, '#18c796');
      chord([523, 659, 784], .08, .2, 'sine');
      s.plus = null;
      s.nextPlus = s.t + 10;
    }
  }

  if (!s.fuel && !s.fire && s.t >= s.nextFuel) s.fuel = placeAway('fuel');
  if (s.fuel && s.phase !== 'caught' && distance(boy, s.fuel) < 49) {
    spray(s.fuel, '#ff9b21');
    s.fire = FIRE_TIME;
    s.shot = null;
    s.reload = 0;
    s.fuel = null;
    s.nextFuel = s.t + FIRE_TIME + 9;
    chord([330, 494, 660, 988], .06, .2, 'triangle');
  }

  if (!s.minus && s.t + 1e-8 >= s.nextMinus) {
    s.minus = { ...placeAway('minus'), left: MINUS_TIME };
    s.nextMinus = s.t + 15;
    beep(440, 0, .28, 'triangle', .15, 165);
  } else if (s.minus) {
    const p = s.minus;
    p.left -= dt;
    if (p.left < 1e-8) {
      spray(p, '#903c77');
      s.minus = null;
    } else {
      const d = distance(boy, p) || 1;
      move(p, (boy.x - p.x) / d, (boy.y - p.y) / d, 183 + 42 * (s.t / ROUND), 5.3, dt);
      if (distance(boy, p) < 43) {
        if (!s.grace) loseHeart('minus');
        s.minus = null;
      }
    }
  }
}

function interruptThrow() {
  if (s.phase === 'windup') {
    s.phase = 'chase';
    s.wait = .64;
    s.target = null;
  }
}

function weapons(dt, fire) {
  s.reload = Math.max(0, s.reload - dt);
  s.blast = Math.max(0, s.blast - dt);
  s.jet = Math.max(0, s.jet - dt);
  if (s.shot) fly(dt);
  if (s.phase === 'caught' || s.fatal) { s.jet = 0; return; }
  if (s.fire < 1e-8) {
    s.fire = s.jet = 0;
    if (fire && !s.reload) shoot();
    return;
  }
  // A tap gives a short burst. Holding fire keeps the stream going.
  if (fire) s.jet = .24;
  if (!s.jet) return;
  const d = distance(boy, man) || 1;
  if (d > REACH || s.blast) return;
  s.hits++;
  s.blast = .46;
  s.frozen = 0;
  interruptThrow();
  man.vx = (man.x - boy.x) / d * 620;
  man.vy = (man.y - boy.y) / d * 620;
  spray(man, '#ffac21');
  noise(.26, 550, .1);
}

function shoot() {
  const dx = man.x - boy.x, dy = man.y - boy.y;
  const d = Math.hypot(dx, dy) || 1;
  s.shot = { x: boy.x, y: boy.y - 6, vx: dx / d * SHOT_SPEED, vy: dy / d * SHOT_SPEED };
  s.reload = RELOAD;
  beep(990, 0, .18, 'triangle', .15, 340);
}
function fly(dt) {
  const p = s.shot;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  if (distance(p, man) < 43) {
    s.shot = null;
    s.hits++;
    s.frozen = FREEZE;
    man.vx = man.vy = 0;
    interruptThrow();
    spray(man, '#fff');
    chord([659, 988, 1319], .046, .18, 'sine', .1);
  } else if (p.x < 0 || p.x > w || p.y < 0 || p.y > h) s.shot = null;
}

function chase(dt) {
  const level = 1 - s.time / ROUND;
  const dx = boy.x - man.x, dy = boy.y - man.y, d = Math.hypot(dx, dy) || 1;
  if (!s.frozen) {
    // Leave some room for the loop. Back away if the boy skates straight at us.
    const speed = s.phase === 'chase' ? clamp((d - 158) * 2, -205, 142 + level * 95) : 0;
    move(man, dx / d, dy / d, speed, 4.5, dt);
  }
  if (Math.abs(dx) > 8) {
    boy.face = -Math.sign(dx);
    if (!s.frozen) man.face = -boy.face;
  }
  if (s.phase === 'chase' && (s.frozen || s.blast)) return;
  s.wait -= dt;
  if (s.wait > 0) return;
  switch (s.phase) {
    case 'chase': {
      const lead = .36 + .29 * level;
      s.target = { x: boy.x + boy.vx * lead, y: boy.y + boy.vy * lead, vx: 0, vy: 0 };
      confine(s.target);
      s.phase = 'windup';
      s.wait = WINDUP;
      beep(392, 0, .13, 'sine', .12, 590);
      beep(590, .15, .1, 'sine');
      break;
    }
    case 'windup':
      s.phase = 'flight';
      s.wait = FLIGHT;
      noise(.18, 1400, .07);
      break;
    case 'flight':
      if (!s.grace && distance(boy, s.target) <= RADIUS) {
        s.phase = 'caught';
        s.wait = SNARE;
        boy.vx = boy.vy = 0;
        s.jet = 0;
        loseHeart('lasso');
      } else {
        s.phase = 'retract';
        s.wait = RETRACT;
        noise(.1, 400, .08);
      }
      break;
    case 'caught':
      // The knot leaves the boy's waist before the rope reels back in.
      s.target = { x: boy.x, y: boy.y, released: true };
      s.phase = 'retract';
      s.wait = RETRACT;
      noise(.12, 1100, .05);
      if (s.fatal) finish(false);
      break;
    case 'retract':
      s.target = null;
      s.phase = 'chase';
      s.wait = 2.14 - level * 1.18;
      break;
  }
}
function advance(dt, axis, fire) {
  if (!s.fatal) {
    s.time = Math.max(0, s.time - dt);
    if (s.time < 1e-8) { s.time = 0; finish(true); return; }
  }
  s.t += dt;
  s.frozen = Math.max(0, s.frozen - dt);
  s.grace = Math.max(0, s.grace - dt);
  if (s.phase === 'caught') {
    // Cinch first, then pull in a short smooth tug, stopping clear of the man.
    const u = clamp((SNARE - s.wait - .24) / .44, 0, 1);
    const d = distance(man, boy) || 1;
    const pull = Math.min(Math.max(0, d - 94), 265 * Math.sin(Math.PI * u) * dt);
    boy.x += (man.x - boy.x) * pull / d;
    boy.y += (man.y - boy.y) * pull / d;
  } else if (!s.fatal) {
    move(boy, axis.x, axis.z, 350, axis.x || axis.z ? 4.6 : 1.65, dt);
  }
  // Collect before firing so a held button uses the new weapon immediately.
  s.fire = Math.max(0, s.fire - dt);
  items(dt);
  weapons(dt, fire);
  if (s.fatal === 'minus') {
    if (s.grace <= .65) finish(false);
  } else chase(dt);
  s.trail -= dt;
  if (s.trail <= 0) {
    s.trail = .035;
    for (const p of [boy, man]) {
      if (Math.hypot(p.vx, p.vy) > 45) trails.push({ x: p.x, y: p.y + (p === boy ? 48 : 55), life: .7 });
    }
  }
  for (const p of trails) p.life -= dt;
  while (trails[0]?.life <= 0) trails.shift();
  for (const p of particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 280 * dt;
  }
  while (particles[0]?.life <= 0) particles.shift();
}
function step(dt) {
  if (s.mode === 'intro') { s.t += dt; return; }
  if (s.mode !== 'play') return;
  const axis = input.p1.axis();
  const press = input.p1.consume('a');
  for (let rest = dt; rest > 1e-9 && s.mode === 'play'; rest -= 1 / 120) {
    advance(Math.min(rest, 1 / 120), axis, input.p1.down('a') || (press && rest === dt));
  }
  input.endFrame();
  updateStats();
}

function preview() {
  const k = Math.min(w / 347, h / 212);
  const offset = Math.min(w * .235, 94 * k);
  const stagger = Math.min(h * .17, Math.max(0, h - k * 217) * .33);
  const y = h * .53;
  const t = s.t;
  c.save();
  c.beginPath();
  c.rect(.044 * w, .04 * h, .912 * w, .92 * h);
  c.clip();
  c.translate(w / 2, y);
  c.scale(k, k);
  const bx = -offset / k + Math.sin(t * 1.6) * 5, by = stagger / k;
  const mx = offset / k + Math.sin(t * 1.6 + .7) * 6, my = -by;
  // Skate marks and the ice shot on the title page.
  c.lineWidth = 2;
  c.strokeStyle = '#ffffff';
  if (stagger < k * 15) c.stroke(new Path2D('M-190 17Q-146 76 16 57M-159 45Q-116 61 -59 63M195 15Q178 65 42 62'));
  skater(c, { x: bx, y: by, face: 1, stride: t * 6, glide: .84, boy: true, aim: Math.atan2(my - by, mx - bx), t });
  skater(c, { x: mx, y: my, face: -1, stride: t * 5 + .4, glide: .8, t });
  c.translate(bx, by - 5);
  c.rotate(Math.atan2(my - by, mx - bx));
  const shotX = Math.hypot(mx - bx, my - by) * .54 + Math.sin(t * 2.4) * 10;
  c.translate(shotX, 0);
  c.strokeStyle = '#0a8c9a';
  c.stroke(new Path2D('M-18 -6L-34 -7M-22 1L-42 1M-19 7L-30 8'));
  flake(c, 0, 0, 12, t * 2);
  c.restore();
}

function warning() {
  const p = s.target;
  if (!p) return;
  if (s.phase === 'windup' || s.phase === 'flight') {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(s.t * 2);
    c.beginPath();
    c.arc(0, 0, RADIUS, 0, Math.PI * 2);
    c.fillStyle = '#ff24582e';
    c.fill();
    c.lineWidth = 9;
    c.strokeStyle = '#fff9ef';
    c.stroke();
    c.setLineDash([15, 8]);
    c.lineWidth = 5;
    c.strokeStyle = '#d21b4d';
    c.stroke();
    c.restore();
    c.save();
    c.translate(p.x, p.y < 122 ? p.y + RADIUS + 14 : p.y - RADIUS + 4);
    c.font = 'bold 42px Arial';
    c.textAlign = 'center';
    c.strokeStyle = '#fff';
    c.lineWidth = 8;
    c.strokeText('!', 0, 0);
    c.fillStyle = '#e0294d';
    c.fillText('!', 0, 0);
    c.restore();
  }
}
function playfield() {
  for (const p of trails) {
    c.fillStyle = 'rgba(255,255,255,' + p.life + ')';
    c.fillRect(p.x - 9, p.y, 6, 3);
    c.fillRect(p.x + 9, p.y, 6, 3);
  }
  const { t, phase, wait } = s;
  warning();
  if (s.plus) token(c, s.plus, 'plus', t);
  if (s.fuel) token(c, s.fuel, 'fuel', t);
  if (s.minus) token(c, s.minus, 'minus', t, s.minus.left / MINUS_TIME);
  const caught = phase === 'caught';
  const pose = p => ({ ...p, t, glide: Math.min(1, Math.hypot(p.vx, p.vy) / 200) });
  const progress = 1 - wait / ({ windup: WINDUP, flight: FLIGHT, caught: SNARE, retract: RETRACT }[phase] || 1);
  const aim = Math.atan2(man.y - boy.y + 6, Math.max(1, Math.abs(man.x - boy.x) - 16));
  if (s.jet) fireStream(c, boy, aim, t, REACH);
  const cast = s.target && lasso(c, man, boy, s.target, phase, progress, RADIUS);
  skater(c, { ...pose(man), hand: cast?.hand, frozen: s.frozen > 0, startled: s.blast > .2 });
  if (s.frozen) frozenBlock(c, man.x, man.y, t);
  c.save();
  if (s.grace && !caught && !s.fatal) c.globalAlpha = .7 + .3 * Math.cos(t * 26);
  skater(c, { ...pose(boy), boy: true, aim, caught, startled: s.grace > .92,
    fire: s.fire > 0, jet: s.jet > 0, kick: Math.max(0, s.reload - RELOAD + .17) * 35 });
  c.restore();
  cast?.front();
  if (s.t < 1.9)  if (s.t < 1.9) {
    c.save();
    c.translate(boy.x, boy.y - 56 + Math.sin(t * 5) * 3);
    c.fillStyle = '#ffcd3c';
    c.strokeStyle = '#064b59';
    c.lineWidth = 3;
    const pointer = new Path2D('M0 0L-14 -14L14 -14Z');
    c.fill(pointer);
    c.stroke(pointer);
    c.restore();
  }
  if (s.notice) impact(c, s.notice, h);
  if (s.shot) flake(c, s.shot.x, s.shot.y, 13, t * 8);
  for (const p of particles) {
    c.fillStyle = p.color;
    c.fillRect(p.x, p.y, p.life * 16, p.life * 16);
  }
}
function render() {
  if (!sheet) return;
  c.clearRect(-w, -h, w * 3, h * 3);
  c.drawImage(sheet, 0, 0, w, h);
  const intro = s.mode === 'intro';
  for (const [i, [x, y]] of [[.14,.27],[.34,.16],[.52,.74],[.89,.66],[.38,.84],[.86,.24],[.1,.73],[.56,.19]].entries()) {
    const size = (intro ? 16 : 7) + 3 * Math.sin(s.t * 3 + i);
    glint(c, x * w, y * h, size, intro && i % 3 === 0 ? '#ffcd3c' : '#fff');
  }
  if (intro) preview();
  else playfield();
}
resize();
if (!SIM) {
  let last = performance.now();
  function tick(now) {
    if (s.mode === 'intro' || s.mode === 'play') {
      step(clamp((now - last) / 1000, 0, .05));
      render();
    }
    last = now;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
window.__ice = { s, boy, man, start, step, render, get size() { return { w, h }; } };
