// Rules of "העיניים המפלצתיות" (Monster Eyes) — design/eyes.md, drawings/eyes-monsters.webp.
// Nothing in here touches the page: src/eyes.js feeds it the controls and plays back
// `events`, src/eyes-art.js draws the state, and the tests step it by hand. Units are arena
// pixels (the clearing is about 1050 × 660 on a laptop) and seconds.

export const TAU = Math.PI * 2;

// ---------- Knobs ----------
export const K = {
  // the hero: sharp starts and stops, no sliding
  SPEED: 300, ACCEL: 26, STOP: 34, HERO_R: 24, HIT_R: 13, INVULN: 1.3,
  DASH_T: 0.16, DASH_V: 880, DASH_CD: 0.55,       // the dash passes straight through a laser
  // character 1 — horns, "really strong": a ram that sends an eye flying like a billiard ball
  RAM_CD: 0.34, RAM_T: 0.13, RAM_LUNGE: 560, RAM_REACH: 36, RAM_AIM: 185,
  LAUNCH_V: 1050, FLY_T: 0.95, FLY_DRAG: 1.15, FLY_MIN: 150,
  QUAKE_R: 280,                                    // her super: everything near her flies
  // character 2 — hypnosis: a spiral that turns an eye to your side
  HYP_CD: 0.4, BOLT_V: 700, BOLT_T: 0.7, BOLT_R: 20, BOLT_TURN: 3.4, HYP_AIM: 470,
  HYP_TIME: 5.5, PETS: 3,                          // three eyes at most; a fourth frees the oldest
  PET_RING: 92, PET_AIM: 0.3, PET_FIRE: 0.16, PET_CD: 1.5,
  // the eyes: aim (dashed line follows you) → lock (the line freezes) → fire
  AIM: 0.75, LOCK: 0.45, FIRE: 0.24,
  SWEEP_AIM: 0.95, SWEEP_T: 1.35, SWEEP_ARC: 1.2,  // the lashed eye sweeps its beam across a wedge
  BOSS_FAN: 0.36, BOSS_SPAWN: 5, BOSS_MINIONS: 4,
  // gold glitter: every beaten eye drops some; a full star makes the next attack a super
  GEMS: { eye: 3, sweeper: 5, boss: 14 }, GEM_LIFE: 8, MAGNET: 150, PICK: 30, POWER: 1 / 30,
  BREAK: 1.6,                                      // a breath between waves (and a heart back)
};
export const HEROES = {
  strong: { hearts: 4 },
  hypno: { hearts: 4 },
};
export const TYPES = {
  eye: { r: 27, hp: 1, speed: 120, ring: [230, 330], pts: 10, beam: 9 },
  sweeper: { r: 36, hp: 3, speed: 80, ring: [250, 340], pts: 25, beam: 9 },
  boss: { r: 62, hp: 24, speed: 55, ring: [230, 290], pts: 150, beam: 12 },
};
// Wave 1 opens as the drawing: three eyes. `atOnce` is how many are in the clearing together
// (the rest float in as you beat them), `shooters` how many may aim at once, `lead` how far
// ahead of a running hero they aim (0 = straight at you), `rest` the pause between shots.
export const WAVES = [
  { eye: 6, atOnce: 3, shooters: 1, lead: 0, rest: [1.5, 2.6] },
  { eye: 10, atOnce: 5, shooters: 2, lead: 0, rest: [1.4, 2.4] },
  { eye: 10, sweeper: 2, atOnce: 6, shooters: 2, lead: 0.4, rest: [1.3, 2.2] },
  { eye: 12, sweeper: 3, atOnce: 7, shooters: 3, lead: 0.5, rest: [1.2, 2.1] },
  { boss: 1, eye: 4, atOnce: 5, shooters: 1, lead: 0.5, rest: [1.3, 2.2] },
];

// Beat the big eye and you can go round again: each round has more eyes that rest less.
export function waveSpec(i, level = 1) {
  const W = WAVES[i], L = Math.max(0, level - 1);
  if (!L) return W;
  return {
    ...W,
    eye: Math.round(W.eye * (1 + 0.3 * L)),
    sweeper: W.sweeper ? W.sweeper + L : 0,
    atOnce: Math.min(9, W.atOnce + L),
    shooters: Math.min(4, W.shooters + Math.min(L, 2)),
    lead: Math.min(0.75, W.lead + 0.1 * L),
    rest: W.rest.map((r) => r * Math.pow(0.9, L)),
    bossHp: Math.round(TYPES.boss.hp * (1 + 0.5 * L)),
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angDiff = (a, b) => {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SUB = 1 / 120;

export function createGame() {
  const arena = { w: 1050, h: 660, x0: 56, y0: 90, x1: 994, y1: 608 };
  const hero = { x: 525, y: 380, vx: 0, vy: 0, fx: 0, fy: -1, hearts: 4, maxHearts: 4 };
  const g = {
    mode: 'idle',           // idle | demo (behind the intro card) | play | won | lost
    kind: 'strong', level: 1, t: 0, wave: 0, breakT: 0, sleepT: 0, nextSpawn: 0,
    score: 0, kills: 0, bestChain: 0, power: 0, supers: 0, gemCount: 0,
    waveHit: false, auto: true, nextId: 1,
    arena, hero, eyes: [], bolts: [], beams: [], gems: [], events: [], queue: [],
    rand: mulberry(1),
  };
  const ev = (type, data) => { g.events.push({ type, ...data }); };
  const living = () => g.eyes.filter((e) => !e.dead && !e.doomed);
  const pets = () => g.eyes.filter((e) => !e.dead && !e.doomed && e.hyp > 0);
  const spec = () => waveSpec(g.wave, g.level);

  function keepIn(p, r = 0, bounce = 0) {
    let hit = false;
    if (p.x < arena.x0 + r) { p.x = arena.x0 + r; if (p.vx < 0) { p.vx *= -bounce; hit = true; } }
    if (p.x > arena.x1 - r) { p.x = arena.x1 - r; if (p.vx > 0) { p.vx *= -bounce; hit = true; } }
    if (p.y < arena.y0 + r) { p.y = arena.y0 + r; if (p.vy < 0) { p.vy *= -bounce; hit = true; } }
    if (p.y > arena.y1 - r) { p.y = arena.y1 - r; if (p.vy > 0) { p.vy *= -bounce; hit = true; } }
    return hit;
  }

  function setArena(w, h, pad = {}) {
    const ow = arena.w, oh = arena.h;
    const side = pad.side ?? 56;
    Object.assign(arena, { w, h, x0: side, y0: pad.top ?? 90, x1: w - side, y1: h - (pad.bottom ?? 52) });
    if (g.mode !== 'idle' && (ow !== w || oh !== h)) {
      for (const p of [hero, ...g.eyes, ...g.bolts, ...g.gems]) { p.x *= w / ow; p.y *= h / oh; }
      keepIn(hero, K.HERO_R);
      for (const e of g.eyes) keepIn(e, e.r);
    }
  }

  function reset(kind = 'strong', seed = 20261225, mode = 'play') {
    if (!HEROES[kind]) kind = 'strong';
    Object.assign(g, {
      mode, kind, level: 1, t: 0, wave: 0, breakT: 0, sleepT: 0, nextSpawn: 0,
      score: 0, kills: 0, bestChain: 0, power: 0, supers: 0, gemCount: 0,
      waveHit: false, auto: true, nextId: 1, rand: mulberry(seed),
    });
    g.eyes.length = g.bolts.length = g.beams.length = g.gems.length = g.events.length = g.queue.length = 0;
    const hearts = HEROES[kind].hearts;
    Object.assign(hero, {
      x: (arena.x0 + arena.x1) / 2, y: (arena.y0 + arena.y1) / 2 + (mode === 'demo' ? 60 : 30), vx: 0, vy: 0,
      fx: 0, fy: -1, hearts, maxHearts: hearts, inv: 0, hurtT: 0, moveT: 0,
      atkCd: 0, atkT: 0, lungeT: 0, lungeK: 1, lx: 0, ly: -1, ramId: 0, superT: 0,
      dashT: 0, dashCd: 0, dx: 0, dy: 0,
    });
    if (mode === 'demo') {
      // the page as drawn: three eyes hanging around, nobody shooting yet
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i - 1) * 1.15;
        const e = spawnEye('eye', hero.x + Math.cos(a) * 250, hero.y + Math.sin(a) * 190, { born: 0 });
        e.ring = 215 + i * 25;
      }
      g.events.length = 0;
    } else startWave(0);
  }

  // After a win: the same hero and score, full hearts, a harder forest.
  function nextLevel() {
    if (g.mode !== 'won') return;
    g.level++;
    g.mode = 'play';
    g.eyes.length = g.bolts.length = g.beams.length = g.queue.length = 0;
    Object.assign(hero, { hearts: hero.maxHearts, inv: 1, vx: 0, vy: 0, atkCd: 0, dashT: 0, dashCd: 0, lungeT: 0 });
    startWave(0);
  }

  // A point on an oval just inside the clearing, where a new eye floats in.
  function edgePoint(a) {
    const cx = (arena.x0 + arena.x1) / 2, cy = (arena.y0 + arena.y1) / 2;
    return { x: cx + Math.cos(a) * ((arena.x1 - arena.x0) / 2 - 50), y: cy + Math.sin(a) * ((arena.y1 - arena.y0) / 2 - 50) };
  }
  function farPoint() {
    const a = g.rand() * TAU;
    const p = edgePoint(a);
    return dist(p, hero) < 250 ? edgePoint(a + Math.PI) : p;
  }

  function startWave(i) {
    Object.assign(g, { wave: i, waveHit: false, breakT: 0, sleepT: 0, nextSpawn: g.t + 0.3 });
    const W = spec();
    const rest = [];
    for (const type of ['eye', 'sweeper']) for (let n = 0; n < (W[type] || 0); n++) rest.push(type);
    // the lashed eyes are spread through the wave, never among the opening three
    for (let k = rest.length - 1; k > 3; k--) {
      const j = 3 + Math.floor(g.rand() * (k - 2));
      [rest[k], rest[j]] = [rest[j], rest[k]];
    }
    g.queue = [...(W.boss ? ['boss'] : []), ...rest];
    ev('wave', { n: i + 1, of: WAVES.length, boss: !!W.boss, level: g.level });
  }

  function spawnEye(type = 'eye', x = hero.x + 260, y = hero.y, o = {}) {
    const T = TYPES[type], W = spec();
    const hp = type === 'boss' ? W.bossHp || T.hp : T.hp;
    const e = {
      id: g.nextId++, type, x, y, vx: 0, vy: 0, r: T.r, hp, maxHp: hp,
      state: 'drift', t: 0, wait: o.wait ?? W.rest[0] * 0.6 + g.rand() * 1.2,
      ang: Math.atan2(hero.y - y, hero.x - x), theta: Math.atan2(y - hero.y, x - hero.x),
      orbit: g.rand() < 0.5 ? -1 : 1, orbitV: 0.25 + g.rand() * 0.25,
      ring: T.ring[0] + g.rand() * (T.ring[1] - T.ring[0]),
      born: o.born ?? 0.45, hyp: 0, hypImm: 0, flash: 0, sweepDir: 1, spawnT: K.BOSS_SPAWN * 0.7,
      targetId: 0, ramId: -1, fly: null, doomed: false, dead: false, seed: Math.floor(g.rand() * 1e6),
    };
    keepIn(e, e.r);
    g.eyes.push(e);
    ev('spawn', { x: e.x, y: e.y, kind: type, id: e.id });
    return e;
  }

  // Test helper: an empty clearing with the wave generator off.
  function clear() {
    g.eyes.length = g.bolts.length = g.beams.length = g.gems.length = g.queue.length = 0;
    g.auto = false;
    g.breakT = 0;
  }

  // ---------- Scoring and getting beaten ----------
  function credit(e, cause, chain = 1) {
    const base = TYPES[e.type].pts;
    const pts = cause === 'laser' ? base + 5 : base * chain;   // an eye shot by another eye: a little extra
    g.score += pts;
    g.kills++;
    g.bestChain = Math.max(g.bestChain, chain);
    return pts;
  }
  function cancelShot(e) {
    if (e.state === 'aim' || e.state === 'lock' || e.state === 'fire') { e.state = 'drift'; e.wait = Math.max(e.wait, 0.4); }
    for (const b of g.beams) if (b.owner === e) b.dead = true;
  }
  function glitter(e) {
    const n = K.GEMS[e.type];
    for (let i = 0; i < n; i++) {
      const a = g.rand() * TAU, v = 120 + g.rand() * 170;
      g.gems.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, seed: Math.floor(g.rand() * 1e6) });
    }
  }
  function pop(e, cause, chain = 1) {
    if (e.dead) return;
    const pts = e.doomed ? 0 : credit(e, cause, chain);
    cancelShot(e);
    e.dead = true;
    glitter(e);
    ev('pop', { x: e.x, y: e.y, r: e.r, kind: e.type, cause, pts, chain, pet: e.hyp > 0 });
  }
  function launch(e, dx, dy, speed, chain) {
    const pts = credit(e, 'ram', chain);
    cancelShot(e);
    Object.assign(e, { doomed: true, hyp: 0, state: 'fly', vx: dx * speed, vy: dy * speed, fly: { ttl: K.FLY_T, chain, bounces: 0 } });
    ev('launch', { x: e.x, y: e.y, kind: e.type, pts, chain, dx, dy });
  }
  function bossDown(e) {
    const pts = credit(e, 'boss');
    cancelShot(e);
    e.dead = true;
    g.queue.length = 0;
    glitter(e);
    ev('bossdown', { x: e.x, y: e.y, r: e.r, pts });
    for (const o of living()) pop(o, 'boss');   // the little ones go with it
  }
  // src: { cause, dx, dy, speed?, chain?, stun? } — `speed` means "send it flying"
  function hurtEye(e, dmg, src) {
    if (e.dead || e.doomed) return false;
    e.hp -= dmg;
    e.flash = 0.2;
    const dx = src.dx || 0, dy = src.dy || 0;
    if (e.type === 'boss') {
      if (e.hp <= 0) { bossDown(e); return true; }
      if (src.stun) { cancelShot(e); e.state = 'dizzy'; e.t = src.stun; e.vx += dx * 230; e.vy += dy * 230; }
      ev('bosshit', { x: e.x, y: e.y, hp: e.hp, cause: src.cause });
      return true;
    }
    if (e.hp <= 0) {
      if (src.speed) launch(e, dx, dy, src.speed, src.chain || 1);
      else pop(e, src.cause, src.chain || 1);
    } else {
      cancelShot(e);
      Object.assign(e, { state: 'dizzy', t: 0.7, vx: dx * 330, vy: dy * 330 });
      ev('thud', { x: e.x, y: e.y });
    }
    return true;
  }
  function hurtHero(by = 'eye') {
    hero.hearts--;
    hero.inv = K.INVULN;
    hero.hurtT = 0.5;
    g.waveHit = true;
    ev('hurt', { x: hero.x, y: hero.y, hearts: hero.hearts, by });
    if (hero.hearts <= 0) {
      g.mode = 'lost';
      g.beams.length = 0;
      ev('lose', {});
    }
  }

  // ---------- The hero ----------
  // Pick who an attack goes for: the eye closest to the way you're facing; an eye right next
  // to you counts whichever way you face. Returns a unit vector (and the eye, if any).
  function aimAt(range, cone, point, ok) {
    let bx = hero.fx, by = hero.fy;
    if (point) {
      const d = Math.hypot(point.x - hero.x, point.y - hero.y);
      if (d > 4) { bx = (point.x - hero.x) / d; by = (point.y - hero.y) / d; }
    }
    const base = Math.atan2(by, bx);
    let best = null, bestScore = Infinity;
    for (const e of g.eyes) {
      if (e.dead || e.doomed || !ok(e)) continue;
      const d = dist(e, hero) - e.r;
      if (d > range) continue;
      const off = Math.abs(angDiff(Math.atan2(e.y - hero.y, e.x - hero.x), base));
      if (off > cone && d > range * 0.45) continue;
      const score = off + (d / range) * 0.6 + (off > cone ? 2 : 0);
      if (score < bestScore) { best = e; bestScore = score; }
    }
    if (best) {
      const d = dist(best, hero) || 1;
      return { x: (best.x - hero.x) / d, y: (best.y - hero.y) / d, eye: best };
    }
    return { x: bx, y: by, eye: null };
  }

  // A full glitter star: the horns shake the whole clearing, or the spiral takes every eye.
  function superAttack() {
    g.power = 0;
    g.supers++;
    Object.assign(hero, { atkCd: 0.5, atkT: 0.3, superT: 0.7, inv: Math.max(hero.inv, 0.7) });
    ev('super', { x: hero.x, y: hero.y, kind: g.kind });
    for (const e of living()) {
      const dx = e.x - hero.x, dy = e.y - hero.y, d = Math.hypot(dx, dy) || 1;
      if (g.kind === 'strong') {
        if (d - e.r > K.QUAKE_R) continue;
        hurtEye(e, e.type === 'boss' ? 5 : 3, { cause: 'ram', dx: dx / d, dy: dy / d, speed: K.LAUNCH_V * 0.9, chain: 1, stun: 0.8 });
      } else if (e.type === 'boss') {
        cancelShot(e);
        Object.assign(e, { state: 'dizzy', t: 2, hypImm: 3.2 });
        ev('bossdizzy', { x: e.x, y: e.y });
      } else {
        cancelShot(e);
        Object.assign(e, { hyp: K.HYP_TIME, state: 'drift', wait: 0.2 + g.rand() * 0.5 });
        ev('hyp', { x: e.x, y: e.y, id: e.id });
      }
    }
  }
  // A press of the button spends a full star at once. A held button waits for a moment worth
  // spending it on — two eyes in reach, or the big one — and keeps attacking normally meanwhile.
  function superWorthIt() {
    let n = 0;
    for (const e of living()) {
      if (e.hyp > 0) continue;
      if (g.kind === 'strong' && dist(e, hero) - e.r > K.QUAKE_R) continue;
      n += e.type === 'boss' ? 2 : 1;
    }
    return n >= 2;
  }
  function attack(point, pressed) {
    if (g.power >= 1 && (pressed || superWorthIt())) { superAttack(); return; }
    if (g.kind === 'strong') {
      const a = aimAt(K.RAM_AIM, 0.95, point, () => true);
      // a full lunge only when there is an eye to go for, so holding the button is not a speed boost
      Object.assign(hero, { atkCd: K.RAM_CD, atkT: K.RAM_T, lungeT: K.RAM_T, lungeK: a.eye ? 1 : 0.35, lx: a.x, ly: a.y, fx: a.x, fy: a.y, ramId: hero.ramId + 1 });
      ev('ram', { x: hero.x, y: hero.y, dx: a.x, dy: a.y });
    } else {
      const a = aimAt(K.HYP_AIM, 0.9, point, (e) => e.type === 'boss' || e.hyp < 1.2);
      Object.assign(hero, { atkCd: K.HYP_CD, atkT: 0.22, fx: a.x, fy: a.y });
      g.bolts.push({ x: hero.x + a.x * 30, y: hero.y + a.y * 30, vx: a.x * K.BOLT_V, vy: a.y * K.BOLT_V, ttl: K.BOLT_T, target: a.eye ? a.eye.id : 0, age: 0 });
      ev('bolt', { x: hero.x, y: hero.y, dx: a.x, dy: a.y });
    }
  }
  function ramHits() {
    const reach = K.HERO_R + K.RAM_REACH;
    for (const e of g.eyes) {
      if (e.dead || e.doomed || e.ramId === hero.ramId) continue;
      const dx = e.x - hero.x, dy = e.y - hero.y, d = Math.hypot(dx, dy) || 1;
      if (d > reach + e.r || dx * hero.lx + dy * hero.ly < -0.25 * d) continue;
      e.ramId = hero.ramId;
      // mostly the way the horns were going, a little the way the eye was sitting
      let nx = hero.lx * 0.7 + (dx / d) * 0.3, ny = hero.ly * 0.7 + (dy / d) * 0.3;
      const n = Math.hypot(nx, ny) || 1;
      nx /= n; ny /= n;
      ev('hit', { x: e.x, y: e.y, dx: nx, dy: ny, kind: e.type });
      // the big one is too heavy to ram away: throw the little eyes at it instead
      if (e.type === 'boss') hurtEye(e, 1, { cause: 'ram', dx: nx, dy: ny });
      else hurtEye(e, 2, { cause: 'ram', dx: nx, dy: ny, speed: K.LAUNCH_V, chain: 1 });
    }
  }
  function moveHero(h, inp) {
    for (const k of ['inv', 'hurtT', 'atkCd', 'atkT', 'dashCd', 'superT']) hero[k] = Math.max(0, hero[k] - h);
    let ax = inp.x || 0, ay = inp.y || 0;
    const len = Math.hypot(ax, ay);
    const ux = len > 0 ? ax / len : 0, uy = len > 0 ? ay / len : 0;
    if (len > 1) { ax = ux; ay = uy; }
    if (len > 0.2 && hero.atkT <= 0) { hero.fx = ux; hero.fy = uy; }
    if (hero.dashT > 0) {
      hero.dashT -= h;
      hero.vx = hero.dx * K.DASH_V;
      hero.vy = hero.dy * K.DASH_V;
      if (hero.dashT <= 0) { hero.dashT = 0; hero.vx *= 0.3; hero.vy *= 0.3; }
    } else {
      const k = 1 - Math.exp(-(len > 0.05 ? K.ACCEL : K.STOP) * h);
      hero.vx += (ax * K.SPEED - hero.vx) * k;
      hero.vy += (ay * K.SPEED - hero.vy) * k;
      if (inp.dash && hero.dashCd <= 0) {
        Object.assign(hero, { dashT: K.DASH_T, dashCd: K.DASH_CD, dx: len > 0.2 ? ux : hero.fx, dy: len > 0.2 ? uy : hero.fy });
        ev('dash', { x: hero.x, y: hero.y, dx: hero.dx, dy: hero.dy });
      }
    }
    hero.x += hero.vx * h;
    hero.y += hero.vy * h;
    if (hero.lungeT > 0) {
      hero.lungeT -= h;
      hero.x += hero.lx * K.RAM_LUNGE * hero.lungeK * h;
      hero.y += hero.ly * K.RAM_LUNGE * hero.lungeK * h;
    }
    keepIn(hero, K.HERO_R);
    hero.moveT += Math.hypot(hero.vx, hero.vy) * h;
    if ((inp.attack || inp.hold) && hero.atkCd <= 0 && hero.dashT <= 0) attack(inp.aim, !!inp.attack);
    if (g.kind === 'strong' && hero.lungeT > 0) ramHits();
  }

  // ---------- Gold glitter ----------
  function moveGems(h) {
    for (const m of g.gems) {
      m.age += h;
      const dx = hero.x - m.x, dy = hero.y - m.y, d = Math.hypot(dx, dy) || 1;
      if (m.age > 0.3 && d < K.MAGNET) {
        const pull = 2600 * (1 - d / K.MAGNET) + 500;
        m.vx += (dx / d) * pull * h;
        m.vy += (dy / d) * pull * h;
      }
      const drag = Math.exp(-3.2 * h);
      m.vx *= drag;
      m.vy *= drag;
      m.x += m.vx * h;
      m.y += m.vy * h;
      keepIn(m, 10, 0.5);
      if (m.age > 0.25 && d < K.PICK) {
        m.age = Infinity;
        g.gemCount++;
        g.score++;
        const before = g.power;
        g.power = Math.min(1, g.power + K.POWER);
        ev('gem', { x: m.x, y: m.y, n: g.gemCount });
        if (before < 1 && g.power >= 1) ev('ready', {});
      }
    }
    g.gems = g.gems.filter((m) => m.age < K.GEM_LIFE);
  }

  // ---------- Hypnosis ----------
  function hypnotize(e) {
    if (e.type === 'boss') {
      // too big to turn in one go: every spiral wears it down, and now and then it goes dizzy
      hurtEye(e, 1, { cause: 'hyp' });
      if (e.dead || e.hypImm > 0) return;
      cancelShot(e);
      Object.assign(e, { state: 'dizzy', t: 1.1, hypImm: 3.2 });
      ev('bossdizzy', { x: e.x, y: e.y });
      return;
    }
    const mine = pets().filter((o) => o !== e);
    if (e.hyp <= 0 && mine.length >= K.PETS) {
      // a fourth eye frees the one that has been under longest
      const old = mine.reduce((a, b) => (a.hyp < b.hyp ? a : b));
      old.hyp = 0;
      cancelShot(old);
      Object.assign(old, { state: 'dizzy', t: 0.6, wait: 1 });
      ev('wake', { x: old.x, y: old.y });
    }
    cancelShot(e);
    const fresh = e.hyp <= 0;
    Object.assign(e, { hyp: K.HYP_TIME, state: 'drift', wait: fresh ? 0.25 : Math.min(e.wait, 0.4) });
    ev('hyp', { x: e.x, y: e.y, id: e.id });
  }
  function moveBolts(h) {
    for (const b of g.bolts) {
      b.age += h;
      b.ttl -= h;
      const t = b.target && g.eyes.find((e) => e.id === b.target && !e.dead && !e.doomed && (e.type === 'boss' || e.hyp < 1.2));
      if (t) {
        const want = Math.atan2(t.y - b.y, t.x - b.x), now = Math.atan2(b.vy, b.vx);
        const a = now + clamp(angDiff(want, now), -K.BOLT_TURN * h, K.BOLT_TURN * h);
        b.vx = Math.cos(a) * K.BOLT_V;
        b.vy = Math.sin(a) * K.BOLT_V;
      }
      b.x += b.vx * h;
      b.y += b.vy * h;
      for (const e of g.eyes) {
        if (e.dead || e.doomed || (e.type !== 'boss' && e.hyp >= 1.2)) continue;
        if (dist(e, b) < e.r + K.BOLT_R) { hypnotize(e); b.ttl = 0; b.hit = true; break; }
      }
      if (!b.hit && (b.ttl <= 0 || b.x < arena.x0 - 30 || b.x > arena.x1 + 30 || b.y < arena.y0 - 30 || b.y > arena.y1 + 30)) {
        b.ttl = 0;
        ev('fizz', { x: b.x, y: b.y });
      }
    }
    g.bolts = g.bolts.filter((b) => b.ttl > 0);
  }

  // ---------- The eyes ----------
  const shooters = () => g.eyes.filter((e) => !e.dead && !e.doomed && e.hyp <= 0 && e.type !== 'boss' && (e.state === 'aim' || e.state === 'lock' || e.state === 'fire')).length;
  const nearestEnemy = (p) => {
    let best = null, bd = Infinity;
    for (const e of g.eyes) {
      if (e.dead || e.doomed || e.hyp > 0) continue;
      const d = dist(e, p);
      if (d < bd) { best = e; bd = d; }
    }
    return best;
  };
  function steer(e, tx, ty, speed, gain, h) {
    let vx = (tx - e.x) * gain, vy = (ty - e.y) * gain;
    const v = Math.hypot(vx, vy);
    if (v > speed) { vx *= speed / v; vy *= speed / v; }
    const k = 1 - Math.exp(-5 * h);
    e.vx += (vx - e.vx) * k;
    e.vy += (vy - e.vy) * k;
  }
  function fire(e) {
    const T = TYPES[e.type];
    const beam = (ang, o = {}) => g.beams.push({ owner: e, x: e.x, y: e.y, ang, half: T.beam, t: 0, dur: K.FIRE, friendly: false, hit: new Set(), n: 0, ...o });
    if (e.hyp > 0) {
      const t = g.eyes.find((o) => o.id === e.targetId && !o.dead && !o.doomed && o.hyp <= 0);
      if (!t) { e.state = 'drift'; e.wait = 0.15; return; }
      e.ang = Math.atan2(t.y - e.y, t.x - e.x);
      beam(e.ang, { dur: K.PET_FIRE, friendly: true, half: 8 });
      e.t = K.PET_FIRE;
    } else if (e.type === 'sweeper') {
      const from = e.ang - (e.sweepDir * K.SWEEP_ARC) / 2;
      beam(from, { dur: K.SWEEP_T, from, to: from + e.sweepDir * K.SWEEP_ARC });
      e.t = K.SWEEP_T;
    } else if (e.type === 'boss') {
      for (const off of [-K.BOSS_FAN, 0, K.BOSS_FAN]) beam(e.ang + off, { dur: K.FIRE + 0.1 });
      e.t = K.FIRE + 0.1;
    } else {
      beam(e.ang);
      e.t = K.FIRE;
    }
    e.state = 'fire';
    ev('fire', { x: e.x, y: e.y, kind: e.hyp > 0 ? 'pet' : e.type, ang: e.ang });
  }
  function think(e, h) {
    const W = spec(), T = TYPES[e.type], pet = e.hyp > 0;
    if (pet) {
      e.hyp -= h;
      if (e.hyp <= 0) {            // shakes it off and is an enemy again
        e.hyp = 0;
        cancelShot(e);
        Object.assign(e, { state: 'dizzy', t: 0.7, wait: 1 });
        ev('wake', { x: e.x, y: e.y });
        return;
      }
    }
    if (e.type === 'boss' && e.state !== 'dizzy' && g.mode === 'play') {
      e.spawnT -= h;
      if (e.spawnT <= 0) {
        e.spawnT = K.BOSS_SPAWN;
        if (living().length - 1 < K.BOSS_MINIONS) {
          const a = g.rand() * TAU;
          for (const s of [-1, 1]) spawnEye('eye', e.x + Math.cos(a) * s * (e.r + 40), e.y + Math.sin(a) * s * (e.r + 40), { wait: 1.2 + g.rand() });
          ev('blink', { x: e.x, y: e.y });
        }
      }
    }
    switch (e.state) {
      case 'dizzy':
        e.vx *= Math.exp(-5 * h);
        e.vy *= Math.exp(-5 * h);
        e.t -= h;
        if (e.t <= 0) { e.state = 'drift'; e.wait = Math.max(e.wait, 0.5); }
        break;
      case 'drift': {
        if (pet) {
          const mine = pets();
          const a = g.t * 0.9 + (mine.indexOf(e) * TAU) / mine.length;
          steer(e, hero.x + Math.cos(a) * K.PET_RING, hero.y + Math.sin(a) * K.PET_RING, 430, 6, h);
        } else {
          e.theta += e.orbit * e.orbitV * h;
          const tx = clamp(hero.x + Math.cos(e.theta) * e.ring, arena.x0 + e.r, arena.x1 - e.r);
          const ty = clamp(hero.y + Math.sin(e.theta) * e.ring, arena.y0 + e.r, arena.y1 - e.r);
          steer(e, tx, ty, T.speed, 2.2, h);
        }
        if (g.mode !== 'play' || e.born > 0) break;
        e.wait -= h;
        if (e.wait > 0) break;
        if (pet) {
          const t = nearestEnemy(e);
          if (!t) { e.wait = 0.2; break; }
          Object.assign(e, { targetId: t.id, state: 'aim', t: K.PET_AIM, ang: Math.atan2(t.y - e.y, t.x - e.x) });
        } else if (e.type === 'boss' || shooters() < W.shooters) {
          Object.assign(e, { state: 'aim', t: e.type === 'sweeper' ? K.SWEEP_AIM : K.AIM + (e.type === 'boss' ? 0.2 : 0), ang: Math.atan2(hero.y - e.y, hero.x - e.x), sweepDir: g.rand() < 0.5 ? -1 : 1 });
          ev('aim', { x: e.x, y: e.y, kind: e.type });
        } else e.wait = 0.2;
        break;
      }
      case 'aim': {
        e.vx *= Math.exp(-6 * h);
        e.vy *= Math.exp(-6 * h);
        if (pet) {
          const t = g.eyes.find((o) => o.id === e.targetId && !o.dead && !o.doomed && o.hyp <= 0);
          if (!t) { e.state = 'drift'; e.wait = 0.1; break; }
          e.ang = Math.atan2(t.y - e.y, t.x - e.x);
        } else {
          const lead = e.type === 'sweeper' ? 0 : W.lead * K.LOCK;
          const want = Math.atan2(hero.y + hero.vy * lead - e.y, hero.x + hero.vx * lead - e.x);
          e.ang += clamp(angDiff(want, e.ang), -7 * h, 7 * h);
        }
        e.t -= h;
        if (e.t > 0) break;
        if (pet || e.type === 'sweeper') fire(e);
        else { e.state = 'lock'; e.t = K.LOCK + (e.type === 'boss' ? 0.1 : 0); ev('lock', { x: e.x, y: e.y, kind: e.type }); }
        break;
      }
      case 'lock':
        e.vx = e.vy = 0;
        e.t -= h;
        if (e.t <= 0) fire(e);
        break;
      case 'fire':
        e.vx = e.vy = 0;
        e.t -= h;
        if (e.t <= 0) { e.state = 'drift'; e.wait = pet ? K.PET_CD : W.rest[0] + g.rand() * (W.rest[1] - W.rest[0]); }
        break;
    }
    e.x += e.vx * h;
    e.y += e.vy * h;
    keepIn(e, e.r, 0.5);
  }
  function fly(e, h) {
    e.x += e.vx * h;
    e.y += e.vy * h;
    const drag = Math.exp(-K.FLY_DRAG * h);
    e.vx *= drag;
    e.vy *= drag;
    if (keepIn(e, e.r, 0.85)) { e.fly.bounces++; ev('bounce', { x: e.x, y: e.y }); }
    for (const o of g.eyes) {
      if (o === e || o.dead || o.doomed) continue;
      const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy) || 1;
      if (d > e.r + o.r) continue;
      const nx = dx / d, ny = dy / d, vn = e.vx * nx + e.vy * ny;
      if (vn <= 0) continue;
      ev('clack', { x: e.x + nx * e.r, y: e.y + ny * e.r, chain: e.fly.chain + 1 });
      if (o.type === 'boss') {     // a thrown eye is the best thing to hit the big one with
        hurtEye(o, 4, { cause: 'thrown', dx: nx, dy: ny, stun: 0.5 });
        e.fly.ttl = 0;
        break;
      }
      if (o.hp <= 1) {
        // billiards: the one that was hit takes the push, the thrower keeps its sideways motion
        hurtEye(o, 1, { cause: 'ram', dx: nx, dy: ny, speed: Math.max(vn * 0.95, 560), chain: e.fly.chain + 1 });
        e.vx -= nx * vn * 0.9;
        e.vy -= ny * vn * 0.9;
      } else {
        hurtEye(o, 1, { cause: 'ram', dx: nx, dy: ny });
        e.vx -= nx * vn * 1.6;
        e.vy -= ny * vn * 1.6;
      }
    }
    e.fly.ttl -= h;
    if (e.fly.ttl <= 0 || Math.hypot(e.vx, e.vy) < K.FLY_MIN) pop(e, 'fly');
  }
  function moveEyes(h) {
    for (const e of g.eyes) {
      if (e.dead) continue;
      e.born = Math.max(0, e.born - h);
      e.flash = Math.max(0, e.flash - h);
      e.hypImm = Math.max(0, e.hypImm - h);
      if (e.fly) fly(e, h);
      else think(e, h);
    }
    // nobody stands inside anybody: the eyes shuffle apart, and the hero shoves them aside
    for (let i = 0; i < g.eyes.length; i++) {
      const a = g.eyes[i];
      if (a.dead || a.fly) continue;
      for (let j = i + 1; j < g.eyes.length; j++) {
        const b = g.eyes[j];
        if (b.dead || b.fly) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, over = a.r + b.r + 10 - d;
        if (over <= 0) continue;
        const wa = b.r / (a.r + b.r), wb = a.r / (a.r + b.r);
        a.x -= (dx / d) * over * wa; a.y -= (dy / d) * over * wa;
        b.x += (dx / d) * over * wb; b.y += (dy / d) * over * wb;
      }
      const dx = a.x - hero.x, dy = a.y - hero.y, d = Math.hypot(dx, dy) || 1, over = a.r + K.HERO_R - d;
      if (over > 0 && a.type !== 'boss') { a.x += (dx / d) * over; a.y += (dy / d) * over; }
      keepIn(a, a.r);
    }
  }

  // ---------- Lasers ----------
  // Where a point sits on a beam: `along` the line from the shooter (negative = behind it)
  // and how far `off` to the side.
  function onBeam(b, p) {
    const cx = Math.cos(b.ang), cy = Math.sin(b.ang), px = p.x - b.x, py = p.y - b.y;
    return { along: px * cx + py * cy, off: Math.abs(px * cy - py * cx) };
  }
  // A beam stops at the first eye in its way — so an eye can be your shield, and an eye that
  // shoots its friend ("אופס!") is one fewer for you. A sweeping beam mows on through.
  function moveBeams(h) {
    for (const b of g.beams) {
      if (b.dead) continue;
      if (b.owner.dead || b.owner.doomed) { b.dead = true; continue; }
      b.t += h;
      b.x = b.owner.x;
      b.y = b.owner.y;
      const sweep = b.to !== undefined;
      if (sweep) b.ang = b.from + (b.to - b.from) * clamp(b.t / b.dur, 0, 1);
      let first = null, at = b.stop ?? Infinity;
      for (const e of g.eyes) {
        if (e === b.owner || e.dead || e.doomed) continue;
        if (b.friendly && e.hyp > 0) continue;          // your own eyes don't shoot each other
        const q = onBeam(b, e);
        if (q.along < 0 || q.off > b.half + e.r * 0.8 || q.along >= at) continue;
        first = e;
        at = q.along;
      }
      b.len = at;
      if (first && !b.hit.has(first.id)) {
        b.hit.add(first.id);
        b.n++;
        if (!sweep) b.stop = at;                        // it ends there, even once that eye has popped
        const dmg = b.friendly && first.type === 'boss' ? 2 : 1;
        hurtEye(first, dmg, { cause: b.friendly ? 'pet' : 'laser', dx: Math.cos(b.ang), dy: Math.sin(b.ang), chain: 1 });
      }
      if (!b.friendly && g.mode === 'play' && hero.inv <= 0 && hero.dashT <= 0) {
        const q = onBeam(b, hero);
        if (q.along >= 0 && q.along < b.len && q.off < b.half + K.HIT_R) hurtHero(b.owner.type);
      }
      if (b.t >= b.dur) b.dead = true;
    }
    g.beams = g.beams.filter((b) => !b.dead);
  }

  // ---------- Waves ----------
  function waves(h) {
    g.eyes = g.eyes.filter((e) => !e.dead);
    if (g.mode !== 'play' || !g.auto) return;
    const alive = living();
    if (g.breakT > 0) {
      g.breakT -= h;
      if (g.breakT <= 0) startWave(g.wave + 1);
      return;
    }
    if (g.queue.length) {
      // the next eye floats in as soon as there's room for it (your hypnotized eyes don't take up room)
      const foes = alive.filter((e) => e.hyp <= 0).length;
      if (foes < spec().atOnce && alive.length < spec().atOnce + K.PETS + 3 && g.t >= g.nextSpawn) {
        const type = g.queue.shift();
        const p = type === 'boss' ? edgePoint(hero.y > (arena.y0 + arena.y1) / 2 ? -Math.PI / 2 : Math.PI / 2) : farPoint();
        spawnEye(type, p.x, p.y);
        g.nextSpawn = g.t + 0.18;
      }
      return;
    }
    // every eye left is hypnotized: they nod off and pop, one after the other
    if (alive.length && alive.every((e) => e.hyp > 0)) {
      g.sleepT += h;
      if (g.sleepT >= 0.3) { g.sleepT = 0; ev('sleep', { x: alive[0].x, y: alive[0].y }); pop(alive[0], 'sleep'); }
      return;
    }
    g.sleepT = 0;
    if (g.eyes.length) return;
    const perfect = !g.waveHit;
    if (perfect) g.score += 30;
    if (g.wave === WAVES.length - 1) {
      g.score += hero.hearts * 50;
      g.mode = 'won';
      g.beams.length = g.bolts.length = 0;
      ev('clear', { n: g.wave + 1, perfect, last: true });
      ev('win', {});
      return;
    }
    const healed = hero.hearts < hero.maxHearts;
    if (healed) hero.hearts++;
    g.breakT = K.BREAK;
    ev('clear', { n: g.wave + 1, perfect, healed, last: false });
  }

  // input: { x, y, attack, hold, dash, aim: {x, y} | null } — `attack` and `dash` are presses
  // (one step only), `hold` repeats the attack as fast as it recharges.
  function step(dt, input = {}) {
    if (g.mode === 'demo') {
      g.t += dt;
      for (let rest = dt; rest > 1e-9; rest -= SUB) moveEyes(Math.min(rest, SUB));
      return;
    }
    if (g.mode !== 'play') return;
    let inp = input;
    for (let rest = dt; rest > 1e-9 && g.mode === 'play'; rest -= SUB) {
      const h = Math.min(rest, SUB);
      g.t += h;
      moveHero(h, inp);
      if (inp.attack || inp.dash) inp = { ...inp, attack: false, dash: false };
      moveBolts(h);
      moveEyes(h);
      moveBeams(h);
      moveGems(h);
      waves(h);
    }
  }

  return Object.assign(g, { K, TYPES, WAVES, HEROES, setArena, reset, nextLevel, step, spawnEye, clear, startWave, living, pets, hypnotize });
}
