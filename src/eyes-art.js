// Pen-and-glitter art for "העיניים המפלצתיות" (eyes.html). The drawing is the spec —
// drawings/eyes-monsters.webp:
//   • character 1: a pen box with a face in it — two little round eyes side by side, a thick
//     striped horn curling up from each, and a smile with a green line under it;
//   • character 2: a pen box with a frog-ish face — two green bumps on top of the head, dot
//     eyes under them, a wide smile;
//   • the monster eyes: a pen circle with spokes running from a small middle ring out to the
//     rim like a wheel, dotted with gold glitter pen;
//   • the forest: a cloud-topped tree on a two-line trunk and a tall arch in light green pencil,
//     and a small lobed bush in gold.
// Thin black pen on white paper, olive green and gold glitter: that is the whole palette of
// the page, so the game keeps to it — red is only ever a laser, violet only ever hypnosis.
// Everything is in arena pixels, y down. Lines "boil": callers pass a boil frame (0, 1, 2).

export const TAU = Math.PI * 2;
export const FONT = '"Comic Sans MS", "Chalkboard SE", "Comic Neue", Arial, sans-serif';
export const C = {
  paper: '#fefdf8',
  ink: '#1f1d26',
  olive: '#9aa637',
  oliveDark: '#6f7a1c',
  oliveWash: '#eef1cf',
  gold: '#d6ae2c',
  goldLight: '#f6dd7a',
  goldDark: '#9a7412',
  laser: '#ff2d55',
  laserDark: '#c40f3a',
  hyp: '#8b5cf6',
  hypDark: '#5b2fd0',
  hypWash: '#ece4ff',
};
const PEN = 2.5;

const hashf = (i, s) => {
  let h = Math.imul((i | 0) + 1, 0x27d4eb2d) ^ Math.imul((s | 0) + 11, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const jit = (i, s, a) => (hashf(i, s) * 2 - 1) * a;
const ease = (k) => 1 - (1 - k) * (1 - k);
const back = (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);

// A curve through points, the way a pen takes corners.
function through(c, pts, close = false) {
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  }
  const l = pts[pts.length - 1];
  c.lineTo(l[0], l[1]);
  if (close) c.closePath();
}
// A hand-drawn circle: a little uneven, and the pen runs past where it started.
function ring(c, x, y, rx, ry, seed, wob = 0.045, n = 14) {
  const pts = [];
  for (let i = 0; i <= n + 4; i++) {
    const a = (i / n) * TAU - 2.1;
    const k = 1 + jit(i % n, seed, wob) + (i > n ? 0.05 : 0);
    pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]);
  }
  c.beginPath();
  through(c, pts);
}
const pen = (c, w = PEN, color = C.ink) => { c.lineWidth = w; c.strokeStyle = color; c.lineCap = c.lineJoin = 'round'; };

// Gold glitter: a four-point twinkle.
export function twinkle(c, x, y, r, rot = 0, color = C.gold, edge = C.goldDark) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, k = i % 2 ? 0.34 : 1;
    c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * k, Math.sin(a) * r * k);
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
  if (edge) { c.lineWidth = Math.max(0.8, r * 0.12); c.strokeStyle = edge; c.stroke(); }
  c.fillStyle = '#fffbe6';
  c.beginPath();
  c.arc(-r * 0.12, -r * 0.12, r * 0.16, 0, TAU);
  c.fill();
  c.restore();
}
export function spiral(c, x, y, r, turns, rot, w, color) {
  c.beginPath();
  const n = Math.ceil(turns * 18);
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = rot + k * turns * TAU;
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * k, y + Math.sin(a) * r * k);
  }
  pen(c, w, color);
  c.stroke();
}
// A pencil-scribble shadow on the ground.
export function shadow(c, x, y, r, seed = 1) {
  c.save();
  pen(c, 1.6, 'rgba(31,29,38,.2)');
  c.beginPath();
  for (let i = 0; i < 5; i++) {
    const k = (i - 2) / 2.6, half = r * Math.sqrt(Math.max(0.1, 1 - k * k));
    c.moveTo(x - half + jit(i, seed, 2), y + k * r * 0.28);
    c.lineTo(x + half + jit(i + 9, seed, 2), y + k * r * 0.28 - 1.5);
  }
  c.stroke();
  c.restore();
}

// ---------- The two characters ----------
const BOX_W = 62, BOX_H = 52, HERO_SCALE = 1.14;
function boxPath(c, seed) {
  const x = BOX_W / 2, y = BOX_H / 2;
  const p = [[-x, -y], [x, -y - 1], [x + 1, y], [-x - 1, y + 1]].map(([px, py], i) => [px + jit(i, seed, 1.6), py + jit(i + 7, seed, 1.6)]);
  c.beginPath();
  c.moveTo(p[0][0] - 2, p[0][1] + 0.5);
  for (let i = 1; i <= 4; i++) {
    const a = p[i - 1], b = p[i % 4];
    c.quadraticCurveTo((a[0] + b[0]) / 2 + jit(i + 20, seed, 1.5), (a[1] + b[1]) / 2 + jit(i + 30, seed, 1.5), b[0], b[1]);
  }
  c.lineTo(p[0][0] + 4, p[0][1] - 0.5);   // the pen runs past the corner it started from
}
// A striped horn: a thick band along a curve, crossed by short lines like a ladder.
function horn(c, side, grow, seed) {
  const S = [side * 11.5, -1], M = [side * (25 + grow * 5), -6 - grow * 3], E = [side * (17 + grow * 3), -22 - grow * 7];
  const at = (t) => {
    const u = 1 - t;
    const px = u * u * S[0] + 2 * u * t * M[0] + t * t * E[0], py = u * u * S[1] + 2 * u * t * M[1] + t * t * E[1];
    let tx = 2 * u * (M[0] - S[0]) + 2 * t * (E[0] - M[0]), ty = 2 * u * (M[1] - S[1]) + 2 * t * (E[1] - M[1]);
    const l = Math.hypot(tx, ty) || 1;
    tx /= l; ty /= l;
    const w = (3.9 + grow) * (1 - t * 0.35);
    return { a: [px - ty * w, py + tx * w], b: [px + ty * w, py - tx * w] };
  };
  const N = 8, L = [], R = [];
  for (let i = 0; i <= N; i++) { const q = at(i / N); L.push(q.a); R.push(q.b); }
  c.beginPath();
  through(c, [...L, ...R.reverse()], true);
  c.fillStyle = C.paper;
  c.fill();
  pen(c, 2.1);
  c.stroke();
  c.beginPath();
  for (let i = 1; i < 7; i++) {
    const q = at(i / 7 + jit(i, seed, 0.012));
    c.moveTo(q.a[0], q.a[1]);
    c.lineTo(q.b[0], q.b[1]);
  }
  pen(c, 1.5);
  c.stroke();
}
function strongFace(c, o) {
  const grow = o.atk || 0;
  horn(c, -1, grow, o.seed);
  horn(c, 1, grow, o.seed + 5);
  // two round eyes, side by side like glasses
  for (const s of [-1, 1]) {
    c.fillStyle = C.paper;
    c.beginPath();
    c.arc(s * 5.7, -1.5, 5.2, 0, TAU);
    c.fill();
    pen(c, 2);
    ring(c, s * 5.7, -1.5, 5.2, 5.2, o.seed + s * 3, 0.07, 9);
    c.stroke();
    if (o.hurt) {
      c.beginPath();
      c.moveTo(s * 5.7 - 2.6, -4); c.lineTo(s * 5.7 + 2.6, 1);
      c.moveTo(s * 5.7 + 2.6, -4); c.lineTo(s * 5.7 - 2.6, 1);
      pen(c, 1.5);
      c.stroke();
    } else {
      c.fillStyle = C.ink;
      c.beginPath();
      c.arc(s * 5.7 + o.lx * 2.2, -1.5 + o.ly * 2.2, 1.7, 0, TAU);
      c.fill();
    }
  }
  // the smile, with its green line
  c.beginPath();
  c.moveTo(-10.5, 10.2);
  c.quadraticCurveTo(0, 19.5 + (o.atk ? 2 : 0), 10.5, 10.2);
  pen(c, 4.2, C.olive);
  c.stroke();
  c.beginPath();
  c.moveTo(-11, 8.8);
  c.quadraticCurveTo(0, 18 + (o.atk ? 2 : 0), 11, 8.8);
  pen(c, 2.1);
  c.stroke();
}
function hypnoFace(c, o) {
  const bump = (s) => [[s * 15.5, -7], [s * 15, -15], [s * 9.5, -20.5], [s * 5, -15.5], [s * 4.2, -9.5]];
  // the two green bumps
  for (const s of [-1, 1]) {
    c.beginPath();
    through(c, [...bump(s), [s * 9.5, -7.5]], true);
    c.fillStyle = C.olive;
    c.globalAlpha *= 0.75;
    c.fill();
    c.globalAlpha /= 0.75;
  }
  // the top of the head: cheek, bump, dip, bump, cheek
  c.beginPath();
  through(c, [[-17.5, 4.5], [-17, -3], ...bump(-1), [0, -7.2], ...bump(1).reverse(), [17, -3], [17.5, 4.5]]);
  pen(c, 2.2);
  c.stroke();
  // dot eyes — little spirals while she is hypnotizing
  for (const s of [-1, 1]) {
    if (o.hurt) {
      c.beginPath();
      c.moveTo(s * 8 - 2.4, -3.4); c.lineTo(s * 8 + 2.4, 1.4);
      c.moveTo(s * 8 + 2.4, -3.4); c.lineTo(s * 8 - 2.4, 1.4);
      pen(c, 1.5);
      c.stroke();
    } else if (o.atk) spiral(c, s * 8, -1, 5.2, 1.7, o.t * 14 * s, 1.5, C.hypDark);
    else {
      c.fillStyle = C.ink;
      c.beginPath();
      c.arc(s * 8 + o.lx * 1.6, -1 + o.ly * 1.6, 2.3, 0, TAU);
      c.fill();
    }
  }
  c.beginPath();
  c.moveTo(-12.5, 6.5);
  c.quadraticCurveTo(0, 18.5, 12.5, 6.5);
  pen(c, 2.2);
  c.stroke();
}
// o: { t, boil, lx, ly (which way it looks), hop (px off the ground), lean, sx, sy (squash),
//      atk (0..1), hurt, ghost (alpha, for dash after-images) }
export function drawHero(c, kind, x, y, o = {}) {
  const seed = (kind === 'strong' ? 100 : 300) + (o.boil || 0) * 37;
  const q = { t: 0, lx: 0, ly: 0, atk: 0, hurt: false, ...o, seed };
  c.save();
  if (o.ghost) c.globalAlpha *= o.ghost;
  else shadow(c, x, y + (BOX_H / 2) * HERO_SCALE + 5, 29 - (o.hop || 0) * 0.5, seed);
  c.translate(x, y - (o.hop || 0));
  c.rotate(o.lean || 0);
  c.scale((o.sx || 1) * HERO_SCALE, (o.sy || 1) * HERO_SCALE);
  boxPath(c, seed);
  c.fillStyle = o.ghost ? 'rgba(254,253,248,.4)' : C.paper;
  c.fill();
  pen(c, PEN);
  c.stroke();
  if (kind === 'strong') strongFace(c, q);
  else hypnoFace(c, q);
  c.restore();
}

// ---------- The monster eyes ----------
// e: an eye from eyes-sim.js. o: { t, boil, look: {x, y} unit vector, K }
export function drawEye(c, e, o) {
  const boss = e.type === 'boss', sweeper = e.type === 'sweeper', pet = e.hyp > 0;
  const seed = e.seed + (o.boil || 0) * 53;
  const grow = e.born > 0 ? Math.max(0.05, back(1 - e.born / 0.45)) : 1;
  const r = e.r;
  const hot = !pet && (e.state === 'aim' || e.state === 'lock' || e.state === 'fire');
  const lockK = e.state === 'lock' ? 1 : e.state === 'fire' ? 1 : e.state === 'aim' ? 0.45 : 0;
  c.save();
  if (!e.fly) shadow(c, e.x, e.y + r + 8, r * 0.8, e.seed);
  c.translate(e.x, e.y + (e.fly ? 0 : Math.sin(o.t * 2.4 + e.seed) * 3));
  c.scale(grow, grow);
  if (e.fly) c.rotate(o.t * 22 + e.seed);
  if (e.state === 'dizzy') c.rotate(Math.sin(o.t * 18) * 0.12);

  // lashes: the eye that sweeps
  if (sweeper) {
    pen(c, 2.2);
    c.beginPath();
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI * 1.12 + (i / 10) * Math.PI * 1.24 + jit(i, seed, 0.04);
      c.moveTo(Math.cos(a) * r * 1.04, Math.sin(a) * r * 1.04);
      c.lineTo(Math.cos(a) * r * (1.26 + (i % 2) * 0.08), Math.sin(a) * r * (1.26 + (i % 2) * 0.08));
    }
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.fillStyle = pet ? C.hypWash : e.flash > 0 ? '#ffd9e0' : C.paper;
  c.fill();
  pen(c, boss ? 3.4 : PEN, pet ? C.hypDark : C.ink);
  ring(c, 0, 0, r, r, seed, boss ? 0.025 : 0.04, boss ? 22 : 14);
  c.stroke();
  if (boss || sweeper) {
    pen(c, 1.6, pet ? C.hypDark : C.ink);
    ring(c, 0, 0, r * 0.86, r * 0.86, seed + 3, 0.03, 16);
    c.stroke();
  }

  const lx = e.fly ? 0 : o.look.x, ly = e.fly ? 0 : o.look.y;
  const px = lx * r * 0.26, py = ly * r * 0.26;       // the middle ring slides towards what it looks at
  const pr = r * (boss ? 0.2 : 0.23) * (e.fly ? 0.6 : 1 + lockK * 0.35);
  const rim = r * (boss || sweeper ? 0.82 : 0.93);
  if (pet && !(e.hyp < 1.2 && Math.floor(o.t * 9) % 2)) {
    // hypnotized: the spokes wind up into a spiral
    spiral(c, px * 0.5, py * 0.5, rim * 0.92, 2.6, -o.t * 7, 2.6, C.hyp);
  } else {
    const n = boss ? 20 : sweeper ? 14 : 12;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + jit(i, e.seed, 0.07) + (e.state === 'dizzy' ? Math.sin(o.t * 30 + i) * 0.08 : 0);
      c.moveTo(px + Math.cos(a) * pr * 1.05, py + Math.sin(a) * pr * 1.05);
      c.lineTo(Math.cos(a) * rim, Math.sin(a) * rim);
    }
    pen(c, boss ? 2 : 1.6, pet ? C.hypDark : C.ink);
    c.stroke();
    // gold glitter where the spokes meet the rim
    for (let i = 0; i < n; i += boss ? 2 : 3) {
      const a = (i / n) * TAU + jit(i, e.seed, 0.07);
      const tw = 0.75 + 0.35 * Math.sin(o.t * 5 + i * 1.7 + e.seed);
      twinkle(c, Math.cos(a) * rim * 0.97, Math.sin(a) * rim * 0.97, r * 0.11 * tw + 1, o.t * 0.8 + i, C.gold, null);
    }
  }
  // the middle ring: gold when calm, red and swelling when it is about to shoot
  c.beginPath();
  c.arc(px, py, pr, 0, TAU);
  c.fillStyle = pet ? C.hyp : hot ? (e.state === 'lock' && Math.floor(o.t * 16) % 2 ? '#fff' : C.laser) : C.gold;
  c.fill();
  pen(c, boss ? 2.4 : 1.9, pet ? C.hypDark : C.ink);
  ring(c, px, py, pr, pr, seed + 9, 0.06, 9);
  c.stroke();
  if (boss) {
    // a heavy lid: it is not pleased
    c.beginPath();
    c.moveTo(-r * 0.93, -r * 0.42);
    c.quadraticCurveTo(0, -r * 0.08 + lockK * r * 0.1, r * 0.93, -r * 0.42);
    pen(c, 4);
    c.stroke();
  }
  if (e.state === 'dizzy' && !e.fly) {
    for (let i = 0; i < 3; i++) {
      const a = o.t * 6 + (i * TAU) / 3;
      twinkle(c, Math.cos(a) * r * 0.9, -r * 1.15 + Math.sin(a) * r * 0.22, 5, a, C.goldLight, C.goldDark);
    }
  }
  c.restore();
}

// Where a ray from (x, y) leaves the page.
function reach(x, y, ang, arena) {
  const cx = Math.cos(ang), cy = Math.sin(ang);
  let t = Infinity;
  if (cx > 1e-6) t = Math.min(t, (arena.w + 40 - x) / cx);
  if (cx < -1e-6) t = Math.min(t, (-40 - x) / cx);
  if (cy > 1e-6) t = Math.min(t, (arena.h + 40 - y) / cy);
  if (cy < -1e-6) t = Math.min(t, (-40 - y) / cy);
  return t;
}
// The warning before a shot. Dashed and following you while it aims; a solid stripe, exactly
// as wide as the beam will be, once it has locked.
export function drawWarning(c, e, o) {
  const { K, arena, t } = o;
  if (e.fly || e.dead || !(e.state === 'aim' || e.state === 'lock')) return;
  const pet = e.hyp > 0;
  const half = o.TYPES[e.type].beam;
  c.save();
  c.lineCap = 'round';
  if (pet) {
    c.setLineDash([5, 9]);
    c.lineDashOffset = -t * 90;
    pen(c, 2, C.hyp);
    c.globalAlpha = 0.7;
    c.beginPath();
    c.moveTo(e.x, e.y);
    c.lineTo(e.x + Math.cos(e.ang) * 360, e.y + Math.sin(e.ang) * 360);
    c.stroke();
    c.restore();
    return;
  }
  if (e.type === 'sweeper') {
    // the wedge it is about to sweep, and which way
    const from = e.ang - (e.sweepDir * K.SWEEP_ARC) / 2, to = from + e.sweepDir * K.SWEEP_ARC;
    const k = 1 - e.t / K.SWEEP_AIM;
    c.beginPath();
    c.moveTo(e.x, e.y);
    c.arc(e.x, e.y, 1600, from, to, e.sweepDir < 0);
    c.closePath();
    c.fillStyle = `rgba(255,45,85,${0.07 + 0.08 * k})`;
    c.fill();
    c.setLineDash([10, 12]);
    pen(c, 2.4, C.laser);
    c.globalAlpha = 0.5 + 0.4 * k;
    c.beginPath();
    c.moveTo(e.x, e.y);
    c.lineTo(e.x + Math.cos(from) * 1600, e.y + Math.sin(from) * 1600);
    c.stroke();
    c.setLineDash([]);
    // an arrow along the arc
    const R = e.r + 58;
    c.beginPath();
    c.arc(e.x, e.y, R, from, to, e.sweepDir < 0);
    pen(c, 3.2, C.laser);
    c.stroke();
    const hx = e.x + Math.cos(to) * R, hy = e.y + Math.sin(to) * R, ta = to + (e.sweepDir * Math.PI) / 2;
    c.beginPath();
    c.moveTo(hx + Math.cos(ta - 2.5) * 14, hy + Math.sin(ta - 2.5) * 14);
    c.lineTo(hx, hy);
    c.lineTo(hx + Math.cos(ta + 2.5) * 14, hy + Math.sin(ta + 2.5) * 14);
    c.stroke();
    c.restore();
    return;
  }
  const lines = e.type === 'boss' ? [-K.BOSS_FAN, 0, K.BOSS_FAN] : [0];
  for (const d of lines) {
    const a = e.ang + d, len = reach(e.x, e.y, a, arena);
    const x1 = e.x + Math.cos(a) * (e.r * 0.5), y1 = e.y + Math.sin(a) * (e.r * 0.5);
    const x2 = e.x + Math.cos(a) * len, y2 = e.y + Math.sin(a) * len;
    if (e.state === 'lock') {
      const blink = 0.5 + 0.5 * Math.sin(t * 34);
      c.setLineDash([]);
      c.globalAlpha = 0.16 + 0.12 * blink;
      pen(c, half * 2 + 8, C.laser);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      c.globalAlpha = 0.75 + 0.25 * blink;
      pen(c, 2.6, C.laserDark);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    } else {
      c.setLineDash([4, 11]);
      c.lineDashOffset = -t * 60;
      c.globalAlpha = 0.6;
      pen(c, 2.4, C.laser);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    }
  }
  c.restore();
}
export function drawBeam(c, b, o) {
  const len = Math.min(b.len ?? Infinity, reach(b.x, b.y, b.ang, o.arena));
  const cx = Math.cos(b.ang), cy = Math.sin(b.ang);
  const x1 = b.x + cx * b.owner.r * 0.3, y1 = b.y + cy * b.owner.r * 0.3, x2 = b.x + cx * len, y2 = b.y + cy * len;
  const k = b.to !== undefined ? 1 : 1 - (b.t / b.dur) * 0.55;
  const flick = 1 + 0.12 * Math.sin(o.t * 90);
  const main = b.friendly ? C.hyp : C.laser;
  c.save();
  c.lineCap = 'round';
  const line = (w, color, alpha) => {
    c.globalAlpha = alpha;
    pen(c, w, color);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  };
  line((b.half * 2 + 18) * k * flick, main, 0.2);
  line(b.half * 2 * k * flick, main, 1);
  line(b.half * 0.8 * k, '#fff', 0.95);
  // where it lands
  c.globalAlpha = 1;
  c.translate(x2, y2);
  c.rotate(o.t * 40);
  pen(c, 2.2, main);
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU, r0 = b.half + 3, r1 = b.half + 12 + 7 * hashf(i, Math.floor(o.t * 30));
    c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
  }
  c.stroke();
  c.restore();
}
export function drawBolt(c, b, o) {
  c.save();
  c.globalAlpha = Math.min(1, b.ttl * 6);
  c.fillStyle = 'rgba(139,92,246,.16)';
  c.beginPath();
  c.arc(b.x, b.y, 21, 0, TAU);
  c.fill();
  spiral(c, b.x, b.y, 19, 2.4, -o.t * 16, 3, C.hyp);
  spiral(c, b.x, b.y, 19, 2.4, -o.t * 16 + Math.PI, 1.6, C.hypDark);
  c.restore();
}
export function drawGem(c, m, o) {
  const left = o.K.GEM_LIFE - m.age;
  if (left < 2 && Math.floor(o.t * 10) % 2) return;
  const tw = 0.8 + 0.3 * Math.sin(o.t * 7 + m.seed);
  twinkle(c, m.x, m.y, 11 * tw * Math.min(1, m.age * 6 + 0.3), o.t * 1.4 + m.seed, m.seed % 3 ? C.gold : C.goldLight, C.goldDark);
}
// "Which way am I pointing": a little gold chevron on the ground in front of the hero.
export function drawAim(c, x, y, fx, fy, o) {
  const a = Math.atan2(fy, fx), R = 50 + Math.sin(o.t * 7) * 2;
  c.save();
  c.translate(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.92 + 6);
  c.rotate(a);
  c.beginPath();
  c.moveTo(-6, -8); c.lineTo(5, 0); c.lineTo(-6, 8);
  pen(c, 3.4, o.ready ? C.gold : 'rgba(31,29,38,.42)');
  c.stroke();
  c.restore();
}

// ---------- The forest ----------
function cloudTree(c, x, y, s, seed) {
  // trunk: two pen lines, a little wider at the foot
  pen(c, 2.3 * Math.min(1.1, s));
  c.beginPath();
  c.moveTo(x - 7 * s, y - 34 * s); c.quadraticCurveTo(x - 6 * s + jit(1, seed, 2), y - 14 * s, x - 9 * s, y + 2);
  c.moveTo(x + 7 * s, y - 34 * s); c.quadraticCurveTo(x + 6 * s + jit(2, seed, 2), y - 14 * s, x + 9 * s, y + 2);
  c.stroke();
  // the cloud on top: four or five lobes in green pencil
  const n = 4 + (seed % 2), pts = [];
  const cy = y - 58 * s;
  for (let i = 0; i < n * 4; i++) {
    const a = (i / (n * 4)) * TAU - Math.PI / 2;
    const lobe = 1 + 0.2 * Math.cos(a * n + seed) + jit(i, seed, 0.035);
    pts.push([x + Math.cos(a) * 31 * s * lobe, cy + Math.sin(a) * 25 * s * lobe]);
  }
  pts.push(pts[0], pts[1]);
  c.beginPath();
  through(c, pts, true);
  c.fillStyle = C.oliveWash;
  c.fill();
  pen(c, 3 * Math.min(1.1, s), C.olive);
  c.stroke();
}
function goldBush(c, x, y, s, seed) {
  pen(c, 2.2, C.gold);
  c.beginPath();
  c.moveTo(x - 3 * s, y - 14 * s); c.lineTo(x - 4 * s, y + 2);
  c.moveTo(x + 3 * s, y - 14 * s); c.lineTo(x + 4 * s, y + 2);
  c.stroke();
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const lobe = 1 + 0.26 * Math.cos(a * 3 + seed) + jit(i, seed, 0.04);
    pts.push([x + Math.cos(a) * 18 * s * lobe, y - 26 * s + Math.sin(a) * 14 * s * lobe]);
  }
  pts.push(pts[0], pts[1]);
  c.beginPath();
  through(c, pts, true);
  c.fillStyle = '#fdf6d3';
  c.fill();
  pen(c, 2.6, C.gold);
  c.stroke();
  twinkle(c, x + jit(3, seed, 9) * s, y - 27 * s + jit(4, seed, 6) * s, 4 * s, seed, C.goldLight, null);
}
function arch(c, x, y, s, seed) {
  c.beginPath();
  c.moveTo(x - 17 * s, y + 2);
  c.bezierCurveTo(x - 19 * s + jit(1, seed, 3), y - 58 * s, x + 19 * s + jit(2, seed, 3), y - 58 * s, x + 17 * s, y + 2);
  c.fillStyle = C.oliveWash;
  c.fill();
  pen(c, 2.8, C.olive);
  c.stroke();
}
// The whole page, drawn once: white paper, a clearing, and the forest standing round it.
export function forest(arena, scale, seed = 2026) {
  const { w, h, x0, y0, x1, y1 } = arena;
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w * scale));
  cv.height = Math.max(1, Math.round(h * scale));
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  c.fillStyle = C.paper;
  c.fillRect(0, 0, w, h);
  // grass ticks and a few glitter dots in the clearing
  for (let i = 0; i < 46; i++) {
    const x = x0 + 20 + hashf(i, seed) * (x1 - x0 - 40), y = y0 + 20 + hashf(i, seed + 1) * (y1 - y0 - 40);
    if (i % 6 === 0) { twinkle(c, x, y, 3.2, i, 'rgba(214,174,44,.55)', null); continue; }
    pen(c, 1.7, 'rgba(154,166,55,.6)');
    c.beginPath();
    c.moveTo(x - 4, y - 7); c.lineTo(x, y); c.lineTo(x + 5, y - 8);
    c.stroke();
  }
  // the edge of the clearing: a dashed green pencil line
  c.save();
  c.setLineDash([16, 13]);
  pen(c, 3, 'rgba(154,166,55,.75)');
  c.beginPath();
  const bx = x0 - 9, by = y0 - 9, bw = x1 - x0 + 18, bh = y1 - y0 + 18, br = 34;
  c.moveTo(bx + br, by);                    // arcTo, not roundRect: older tablets don't have it
  c.arcTo(bx + bw, by, bx + bw, by + bh, br);
  c.arcTo(bx + bw, by + bh, bx, by + bh, br);
  c.arcTo(bx, by + bh, bx, by, br);
  c.arcTo(bx, by, bx + bw, by, br);
  c.closePath();
  c.stroke();
  c.restore();
  // the trees, back to front so the nearer ones overlap the farther
  const trees = [];
  const add = (x, y, i, big) => {
    const k = hashf(i, seed + 5);
    trees.push({ x, y, kind: k < 0.5 ? 0 : k < 0.75 ? 1 : 2, s: (big ? 0.95 : 0.7) + hashf(i, seed + 6) * 0.4, seed: Math.floor(hashf(i, seed + 7) * 9999) });
  };
  let n = 0;
  for (let x = 20; x < w; x += 58) {
    add(x + jit(n, seed, 14), y0 - 22 - hashf(n, seed + 2) * 14, n++, false);
    add(x + 26 + jit(n, seed, 14), y1 + 44 + hashf(n, seed + 3) * 26, n++, true);
  }
  for (let y = y0 + 34; y < y1 + 20; y += 62) {
    add(x0 - 30 - hashf(n, seed + 2) * 14, y + jit(n, seed, 12), n++, true);
    add(x1 + 30 + hashf(n, seed + 3) * 14, y + jit(n, seed, 12), n++, true);
  }
  trees.sort((a, b) => a.y - b.y);
  for (const t of trees) [cloudTree, goldBush, arch][t.kind](c, t.x, t.y, t.s, t.seed);
  return cv;
}

// ---------- Little effects ----------
// A pen starburst: something got hit here.
export function burst(c, x, y, r, k, color = C.ink, n = 9, seed = 1) {
  c.save();
  c.globalAlpha = 1 - k;
  pen(c, 3 * (1 - k) + 1, color);
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + jit(i, seed, 0.2), r0 = r * (0.35 + 0.6 * ease(k)), r1 = r * (0.7 + 0.75 * ease(k)) * (0.8 + hashf(i, seed) * 0.4);
    c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
  }
  c.stroke();
  c.restore();
}
// An expanding pen ring (a shockwave, a hypnosis wave).
export function wave(c, x, y, r, k, color, w = 4, seed = 1) {
  c.save();
  c.globalAlpha = (1 - k) * 0.9;
  pen(c, w * (1 - k * 0.6), color);
  ring(c, x, y, r, r * 0.94, seed, 0.03, 18);
  c.stroke();
  c.restore();
}
export function label(c, text, x, y, size, color, alpha = 1, rot = 0) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.rotate(rot);
  c.font = `900 ${size}px ${FONT}`;
  c.direction = 'ltr';              // "+10" and "x3!" must not flip on a right-to-left page
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = size * 0.26;
  c.strokeStyle = C.paper;
  c.strokeText(text, 0, 0);
  c.fillStyle = color;
  c.fillText(text, 0, 0);
  c.restore();
}
