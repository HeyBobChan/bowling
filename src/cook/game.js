// Rushing Cook. Floor plans in drawings/cook-{restaurant,house}.png.
// Coordinates are on the paper, from the upper left corner of the pink walls.
export const W = 510,
  H = 640,
  GOAL = 20,
  LIVES = 20;
export const TABLES = [
  [76, 116, 150, 136],
  [254, 120, 319, 140],
  [410, 124, 474, 148],
  [104, 277, 177, 293],
  [258, 278, 323, 305],
  [404, 282, 465, 304],
];
export const MACHINE = { x: 270, y: 478 };
export const HOME = { sleep: [105, 58], rest: [105, 513], bake: [444, 246], play: [351, 535] };
export const COOK_TIME = 0.86;
const SPEED = 210,
  PATIENCE = 60,
  RANGE = 265;
const rad = Math.PI / 2;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const point = ([x, y]) => ({ x, y });
const diner = (i) => ({ patience: PATIENCE + i * 6, limit: PATIENCE + i * 6, away: 0, served: false });
// One shared break between visits. Changing rooms neither restarts the clock
// nor advances a chase, a customer or a shot in the room left behind.
const visitDelay = () => 18 + Math.random() * 10;
const entrances = [
  [27, 286],
  [477, 58],
  [29, 564],
  [477, 353],
  [240, 45],
  [481, 571],
  [41, 174],
].map(point);
const table = (i) => point(TABLES[i]);
const near = (x, y, w, h) => Math.abs(x) < w && Math.abs(y) < h;

export function walkable(x, y, home) {
  if (x < 19 || x > W - 19 || y < 42 || y > H - 14) return false;
  if (home) {
    if (y < 103 && (x < 183 || (x > 200 && x < 331) || x > 374)) return false;
    if (Math.abs(y - 185) < 10 && (x < 160 || x > 250)) return false;
    if (Math.abs(x - 227) < 10 && (y < 293 || (y > 364 && y < 474) || y > 547)) return false;
    if (y > 180 && y < 275 && (x < 73 || (x > 116 && x < 168) || x > 247)) return false;
    if ((x < 85 && y > 297 && y < 381) || (x > 410 && y > 345 && y < 438)) return false;
    if (Math.abs(y - 391) < 10 && (x < 98 || (x > 183 && x < 228))) return false;
    return true;
  }
  if (Math.abs(y - 403) < 12 && (x < 91 || x > 191)) return false;
  if (near(x - MACHINE.x, y - MACHINE.y, 62, 47) || near(x - 421, y - 474, 63, 51)) return false;
  return !TABLES.some(([a, b]) => ((x - a) / 38) ** 2 + ((y - b) / 48) ** 2 < 1);
}

// Tap-to-walk and the cat share the same grid. A tap on a prop targets its nearest
// accessible edge. Keyboard movement still uses continuous coordinates.
function pathTo(p, dest, home) {
  const cols = 51,
    total = cols * 64,
    prev = new Int32Array(total).fill(-1);
  const pos = (i) => ({ x: (i % cols) * 10 + 5, y: Math.floor(i / cols) * 10 + 5 });
  const valid = (i) => {
    const { x, y } = pos(i);
    return walkable(x, y, home);
  };
  let start = -1,
    gap = Infinity;
  const base = Math.floor(p.y / 10) * cols + Math.floor(p.x / 10);
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const k = base + i * cols + j,
        d = distance(p, pos(k));
      if (d < gap && valid(k)) {
        start = k;
        gap = d;
      }
    }
  if (start < 0) return [];
  const queue = [start];
  prev[start] = start;
  let best = start,
    nearest = Infinity;
  for (let n = 0; n < queue.length; n++) {
    const k = queue[n],
      d = distance(pos(k), dest);
    if (d < nearest) {
      best = k;
      nearest = d;
      if (d <= 7) break;
    }
    for (const v of [1, -1, cols, -cols, cols + 1, cols - 1, 1 - cols, -1 - cols]) {
      const m = k + v;
      if (prev[m] !== -1 || !valid(m)) continue;
      if (Math.abs(v) > 1 && Math.abs(v) !== cols) {
        const side = Math.sign(v) * cols;
        if (!valid(k + side) || !valid(m - side)) continue;
      }
      prev[m] = k;
      queue.push(m);
    }
  }
  const path = [];
  for (let k = best; k !== start; k = prev[k]) path.push(pos(k));
  return path.reverse();
}

function walk(p, path, steps) {
  while (steps > 0 && path.length) {
    const t = path[0],
      d = distance(t, p);
    if (Math.abs(t.x - p.x) > 1) p.face = Math.sign(t.x - p.x);
    if (d <= steps) {
      Object.assign(p, t);
      steps -= d;
      path.shift();
    } else {
      p.x += ((t.x - p.x) * steps) / d;
      p.y += ((t.y - p.y) * steps) / d;
      break;
    }
  }
}
function room(home) {
  return {
    p: home ? { x: 170, y: 577, face: 1 } : { x: 315, y: 579, face: -1 },
    cat: home ? { x: 82, y: 596, face: 1 } : { x: 423, y: 581, face: -1 },
    angle: 0,
    turn: 0,
    time: 0,
    catPath: [],
    follow: 0,
    path: [],
    target: null,
    activity: '',
    remaining: 0,
    fx: [],
    burger: null,
    shots: [],
    cool: 0,
    hurt: 0,
    gun: 0,
    aim: 0,
    notice: '',
    noticeTime: 0,
  };
}
export class Game {
  constructor(sound = () => {}) {
    this.sound = sound;
    this.keys = new Set();
    this.reset();
    this.mode = 'intro';
  }
  reset() {
    this.mode = 'play';
    this.home = false;
    this.keys.clear();
    this.shop = Object.assign(room(false), {
      people: TABLES.map((_, i) => diner(i)),
      left: 0,
      defeats: 0,
      served: 0,
    });
    this.house = room(true);
    this.lives = LIVES;
    this.nextVisit = visitDelay();
    this.donut = false;
    this.t = 0;
  }
  get r() {
    return this.home ? this.house : this.shop;
  }
  say(s, t = 1.6) {
    this.r.notice = s;
    this.r.noticeTime = t;
  }
  sparkle(p, kind = 'star') {
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12,
        v = 40 + 90 * Math.random();
      this.r.fx.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 54, time: 0.72, kind, i });
    }
  }
  change(home) {
    if (home === this.home) return;
    this.home = home;
    this.keys.clear();
    this.sound('page');
  }
  command(key) {
    if (this.mode === 'intro' || this.mode === 'won' || this.mode === 'lost') {
      if (key === 'start' || key === 'Enter' || key === 'Space') {
        this.reset();
        this.sound('start');
      }
      return;
    }
    if (key === 'Escape' || key === 'pause' || key === 'KeyP') {
      this.mode = this.mode === 'play' ? 'pause' : 'play';
      this.keys.clear();
      return;
    }
    if (key === 'Space') {
      if (this.mode === 'recipe' || this.mode === 'play') {
        this.mode = this.mode === 'recipe' ? 'play' : 'recipe';
        this.keys.clear();
        this.sound('page');
      }
      return;
    }
    if (this.mode !== 'play') return;
    if (key === 'KeyA') this.change(true);
    if (key === 'KeyB') this.change(false);
    if (key === 'KeyQ' && this.r.turn - this.r.angle < rad * 3.1) {
      this.r.turn += rad;
      this.sound('turn');
    }
    if (key === 'KeyK') this.fire();
    if (key === 'KeyE' || key === 'Enter') this.interact();
    if (this.home && Object.hasOwn(HOME, key)) this.go(key);
  }
  go(target) {
    const r = this.r;
    if (r.activity === 'bake') return;
    r.activity = '';
    r.remaining = 0;
    const dest = this.destination(target);
    if (target === 'bake' && this.donut) {
      this.say('carrying');
      return;
    }
    if (target === 'bake' && (this.home ? this.shop : this.house).activity === 'bake') {
      this.say('pending');
      return;
    }
    r.target = target;
    r.path = pathTo(r.p, dest, this.home);
    if (typeof target === 'number' && distance(r.p, dest) < 72) this.arrive();
    if (target === 'bake' && !this.home && distance(r.p, dest) < 87 && r.p.y > 438) this.arrive();
  }
  destination(target) {
    if (typeof target === 'object') return target;
    if (typeof target === 'number') return table(target);
    if (this.home) return point(HOME[target]);
    return { x: MACHINE.x - 30, y: MACHINE.y + 85 };
  }
  nearest(items) {
    return items.sort(
      (a, b) => distance(this.r.p, this.destination(a)) - distance(this.r.p, this.destination(b))
    )[0];
  }
  interact() {
    if (this.home) {
      this.go(this.nearest(Object.keys(HOME)));
      return;
    }
    if (!this.donut) {
      this.go('bake');
      return;
    }
    const waiting = TABLES.map((_, i) => i).filter((i) => !this.shop.people[i].away);
    const i = waiting.sort((a, b) => this.shop.people[a].patience - this.shop.people[b].patience)[0];
    if (i === undefined) this.say('empty');
    else this.go(i);
  }
  customerAt(x, y, includeLeaving = false) {
    // The drawing is anchored at the feet. Include the heads and outstretched arms.
    return TABLES.findIndex(([, , cx, cy], i) => {
      const { away, served } = this.shop.people[i];
      // Ignore a second tap while the same person is still smiling or turning away.
      if (away && !(includeLeaving && away > (served ? 3.7 : 4.8) - 0.6)) return false;
      const head = Math.hypot(x - cx, y - (cy - 68)) <= 39;
      return head || near(x - cx, y - (cy - 20), 30, 32);
    });
  }
  tap(x, y) {
    if (this.mode !== 'play') return;
    const p = { x, y };
    if (this.r.burger && distance(p, this.r.burger) < 42) return this.fire();
    if (this.home) {
      if (distance(p, this.r.cat) < 37) return this.go('play');
      const hit = Object.entries(HOME).find(([, a]) => distance(p, point(a)) < 62);
      if (hit) return this.go(hit[0]);
    } else {
      if (distance(p, MACHINE) < 67) return this.go('bake');
      const customer = this.customerAt(x, y, true);
      if (customer >= 0) {
        if (this.shop.people[customer].away) return;
        if (!this.donut) return this.say('need');
        // A direct handoff overrides any previous tap-to-walk destination.
        this.r.target = null;
        this.r.path = [];
        return this.serve(customer);
      }
      const i = TABLES.findIndex(([tx, ty]) => distance(p, { x: tx, y: ty }) < 52);
      if (i >= 0) {
        if (!this.donut) return this.say('need');
        if (this.shop.people[i].away) return this.say('emptyTable');
        return this.go(i);
      }
    }
    this.go(p);
  }
  arrive() {
    const r = this.r,
      a = r.target;
    r.target = null;
    r.path = [];
    if (a === null || typeof a === 'object' || distance(r.p, this.destination(a)) > 109) return;
    if (typeof a === 'number') {
      this.serve(a);
      return;
    }
    if (a === 'bake' && this.donut) return;
    if (a === 'bake' && !this.home) r.p.face = r.p.x > MACHINE.x ? -1 : 1;
    r.activity = a;
    r.remaining = a === 'bake' ? COOK_TIME : a === 'sleep' ? 4 : 3;
    r.noticeTime = 0;
    this.sound(a);
  }
  serve(i) {
    const r = this.shop,
      c = r.people[i];
    if (c.away || !this.donut) return;
    this.donut = false;
    r.served++;
    c.away = 3.7;
    c.served = true;
    this.sound('served');
    const [, , x, y] = TABLES[i];
    this.sparkle({ x, y: y - 35 }, 'heart');
    this.say('served', 1);
  }
  fire() {
    const r = this.r,
      b = r.burger;
    if (r.cool > 0) return;
    if (r.activity === 'sleep' || r.activity === 'rest') {
      r.activity = '';
      r.remaining = 0;
    }
    const x = r.p.x,
      y = r.p.y - 21;
    r.aim = b ? Math.atan2(b.y - y, b.x - x) : r.p.face === -1 ? Math.PI : 0;
    r.p.face = Math.cos(r.aim) < 0 ? -1 : 1;
    r.gun = 0.48;
    r.cool = 0.27;
    r.shots.push({ x, y, vx: Math.cos(r.aim) * 555, vy: Math.sin(r.aim) * 555, life: RANGE / 555 });
    this.sound('shoot');
    if (!b) this.say('soon', 0.8);
    else if (distance({ x, y }, b) > RANGE + 27) this.say('closer', 1);
  }
  updateShop(dt) {
    const r = this.shop;
    for (const [i, c] of r.people.entries()) {
      if (c.away > 0) {
        c.away = Math.max(0, c.away - dt);
        if (!c.away) Object.assign(c, diner((i + r.left + r.served) % 6));
      } else if ((c.patience -= dt) <= 0) {
        c.away = 4.8;
        c.served = false;
        r.left++;
        this.sound('left');
      }
    }
  }
  finishVisit() {
    this.r.burger = null;
    this.r.shots = [];
    this.nextVisit = visitDelay();
  }
  updateBurger(dt) {
    const r = this.r;
    r.cool = Math.max(0, r.cool - dt);
    r.hurt = Math.max(0, r.hurt - dt);
    // Aim at the drawn body, not the point on the floor under the cat's feet.
    const target = { x: r.cat.x, y: r.cat.y - 21 };
    if (!r.burger && (this.nextVisit -= dt) <= 0) {
      const far = entrances.filter((p) => distance(p, target) >= 320);
      const entry = far[Math.floor(Math.random() * far.length)];
      r.burger = { ...entry, age: 0 };
      // If the player leaves this visit paused, the other room still gets a break.
      this.nextVisit = visitDelay();
      this.sound('enemy');
    }
    const b = r.burger;
    if (b) {
      b.age += dt;
      const d = distance(b, target);
      const speed = 69 + this.shop.defeats * 1.4;
      const fraction = Math.min(1, (speed * dt) / Math.max(1, d));
      b.x += (target.x - b.x) * fraction;
      b.y += (target.y - b.y) * fraction;
    }
    // Resolve shots first so a last-second save counts.
    for (const s of r.shots) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (r.burger && distance(s, r.burger) < 33) {
        this.sparkle(r.burger);
        this.finishVisit();
        this.shop.defeats++;
        this.sound('hit');
        this.say('hit', 1.1);
        if (this.shop.defeats === GOAL) {
          this.mode = 'won';
          this.sound('win');
          this.keys.clear();
        }
        break;
      }
    }
    r.shots = r.shots.filter((s) => s.life > 0);
    if (r.burger && distance(r.burger, target) <= 41) {
      this.finishVisit();
      this.lives--;
      r.hurt = 1.7;
      this.sound('hurt');
      if (this.lives === 0) {
        this.mode = 'lost';
        this.keys.clear();
        this.sound('lost');
      }
    }
  }
  tick(dt) {
    if (this.mode !== 'play') return;
    this.t += dt;
    const r = this.r,
      p = r.p,
      k = this.keys;
    r.time += dt;
    r.noticeTime -= dt;
    r.gun -= dt;
    r.angle = Math.min(r.turn, r.angle + dt * 4.9);
    if (k.has('KeyQ') && r.angle === r.turn) r.turn += rad;
    if (r.angle >= 4 * rad) {
      r.angle -= 4 * rad;
      r.turn -= 4 * rad;
    }
    if (r.activity) {
      r.remaining -= dt;
      if (r.remaining <= 0) {
        if (r.activity === 'bake') {
          this.donut = true;
          this.sound('pop');
          this.sparkle({ x: p.x, y: p.y - 43 });
          this.say(this.home ? 'packed' : 'deliver');
        } else {
          this.sparkle(p, 'heart');
          this.say('happy');
        }
        r.activity = '';
      }
    }
    const old = { ...p };
    if (r.activity !== 'bake') {
      const dx = +k.has('ArrowRight') - k.has('ArrowLeft'),
        dy = +k.has('ArrowDown') - k.has('ArrowUp');
      if (dx || dy) {
        r.target = null;
        r.path = [];
        r.activity = '';
        const v = (dt * SPEED) / Math.hypot(dx, dy),
          a = r.angle;
        const vx = v * (dx * Math.cos(a) + dy * Math.sin(a)),
          vy = v * (dy * Math.cos(a) - dx * Math.sin(a));
        if (Math.abs(vx) > 0.01) p.face = Math.sign(vx);
        if (walkable(p.x + vx, p.y, this.home)) p.x += vx;
        if (walkable(p.x, p.y + vy, this.home)) p.y += vy;
      } else if (r.target !== null) {
        walk(p, r.path, SPEED * dt);
        if (!r.path.length) this.arrive();
      }
    }
    p.walking = distance(old, p) > 0.01;
    if (!this.home && this.donut && (r.target === null || typeof r.target === 'object') && p.walking) {
      const customer = this.customerAt(p.x, p.y - 30);
      const recipient = customer >= 0
        ? customer
        : TABLES.findIndex((_, i) => !r.people[i].away && distance(p, table(i)) < 59);
      if (recipient >= 0) this.serve(recipient);
    }
    const cat = r.cat;
    const toy = r.activity === 'play';
    const dest = toy ? { x: 348 + Math.cos(r.time * 4) * 61, y: 540 + Math.sin(r.time * 5) * 27 } : p;
    if ((r.follow -= dt) <= 0) {
      r.follow = 0.18;
      r.catPath = distance(cat, dest) > (toy ? 10 : 75) ? pathTo(cat, dest, this.home) : [];
    }
    cat.walking = r.catPath.length > 0 && distance(cat, dest) > (toy ? 9 : 68);
    if (cat.walking) walk(cat, r.catPath, dt * (toy ? 235 : 186));
    for (const f of r.fx) {
      f.x += f.vx * dt;
      f.vy += dt * 213;
      f.y += f.vy * dt;
      f.time -= dt;
    }
    r.fx = r.fx.filter((f) => f.time > 0);
    if (!this.home) this.updateShop(dt);
    this.updateBurger(dt);
  }
  step(dt) {
    for (let left = dt; left > 1e-9; left -= 1 / 60) this.tick(Math.min(left, 1 / 60));
  }
}
