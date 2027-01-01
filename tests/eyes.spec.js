import { test, expect } from '@playwright/test';

// Monster Eyes (העיניים המפלצתיות) — the rules in design/eyes.md. `?sim` stops the page's own
// loop, so window.__eyes.step(dt) owns time; __eyes.g is the rule engine (src/eyes-sim.js),
// and walk / attack / hold / dash press the controls.

async function open(page, query = '') {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/eyes.html?sim${query}`);
  await page.waitForFunction(() => !!window.__eyes, null, { timeout: 30_000 });
  return errors;
}

test('pick either character with the keyboard; a run opens like the drawing, with three eyes', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('#intro')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.pick[data-char="hypno"]')).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Enter');
  await expect(page.locator('#intro')).toBeHidden();
  const hypno = await page.evaluate(() => { const { g } = window.__eyes; window.__eyes.step(1.5); return { kind: g.kind, mode: g.mode, hearts: g.hero.hearts, here: g.eyes.length, coming: g.queue.length }; });
  expect(hypno).toEqual({ kind: 'hypno', mode: 'play', hearts: 4, here: 3, coming: 3 });   // the drawing's three, and three more to come
  await expect(page.locator('#hearts span')).toHaveCount(4);
  const strong = await page.evaluate(() => { window.__eyes.start('strong', 2); return { kind: window.__eyes.g.kind, hearts: window.__eyes.g.hero.hearts }; });
  expect(strong).toEqual({ kind: 'strong', hearts: 4 });
  expect(errors).toEqual([]);
});

test('an eye warns before it shoots: standing still costs a heart, stepping aside does not', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    const E = window.__eyes, { g, K } = E;
    const duel = (walk) => {
      E.start('strong', 1); g.clear();
      Object.assign(g.hero, { x: 400, y: 400 });
      const eye = g.spawnEye('eye', 720, 400, { born: 0, wait: 0.1 });
      const seen = [], at = {};
      for (let i = 0; i < 150; i++) {
        if (eye.state === 'lock' && walk) E.walk(0, 1);
        E.step(1 / 60);
        if (seen[seen.length - 1] !== eye.state) { seen.push(eye.state); at[eye.state] ??= g.t; }
      }
      E.walk(0, 0);
      return { seen: seen.slice(0, 5), warning: at.fire - at.aim, hearts: g.hero.hearts };
    };
    return { still: duel(false), aside: duel(true), need: K.AIM + K.LOCK };
  });
  expect(r.still.seen).toEqual(['drift', 'aim', 'lock', 'fire', 'drift']);
  expect(r.still.warning).toBeGreaterThan(r.need - 0.05);         // more than a second to see it coming
  expect(r.still.hearts).toBe(3);
  expect(r.aside.hearts).toBe(4);
});

test('a dash passes through a beam, and a laser stops at the first eye in its way', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    const E = window.__eyes, { g } = E;
    // dash straight up the beam, towards the eye: inside it the whole time, never hurt
    E.start('strong', 1); g.clear();
    Object.assign(g.hero, { x: 300, y: 400, fx: 1, fy: 0 });
    const eye = g.spawnEye('eye', 800, 400, { born: 0, wait: 0.05 });
    let guard = 0;
    while (!(eye.state === 'lock' && eye.t < 0.03) && guard++ < 400) E.step(1 / 120);
    E.dash(); E.walk(1, 0);
    E.step(0.14);
    const dashing = { hearts: g.hero.hearts, moved: g.hero.x - 300, beams: g.beams.length, still: g.hero.dashT > 0 };
    E.walk(0, 0);
    // another eye floats between the shooter and you: it takes the shot
    E.start('strong', 1); g.clear();
    Object.assign(g.hero, { x: 300, y: 400 });
    const shooter = g.spawnEye('eye', 800, 400, { born: 0, wait: 0.05 });
    const friend = g.spawnEye('eye', 550, 300, { born: 0, wait: 99 });
    guard = 0;
    while (!(shooter.state === 'lock' && shooter.t < 0.03) && guard++ < 400) E.step(1 / 120);
    Object.assign(friend, { x: (shooter.x + g.hero.x) / 2, y: (shooter.y + g.hero.y) / 2 });   // drifts onto the line
    E.step(0.5);
    return { dashing, shielded: { hearts: g.hero.hearts, eyes: g.eyes.length, kills: g.kills, score: g.score } };
  });
  expect(r.dashing.beams).toBe(1);
  expect(r.dashing.still).toBe(true);
  expect(r.dashing.moved).toBeGreaterThan(90);
  expect(r.dashing.hearts).toBe(4);
  expect(r.shielded).toMatchObject({ hearts: 4, eyes: 1, kills: 1 });
  expect(r.shielded.score).toBeGreaterThanOrEqual(15);            // "אופס!" is worth a little extra
});

test('the ram sends an eye flying and the eyes it hits fly too, each worth more', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    const E = window.__eyes, { g, K } = E;
    E.start('strong', 3); g.clear();
    Object.assign(g.hero, { x: 300, y: 380, fx: 1, fy: 0 });
    for (let i = 0; i < 4; i++) g.spawnEye('eye', 400 + i * 95, 380 + (i % 2) * 14, { born: 0, wait: 99 });
    E.walk(1, 0); E.attack();
    E.step(0.1);
    const flying = g.eyes.filter((e) => e.fly).length;
    E.walk(0, 0);
    E.step(1.3);
    const out = { flying, stillFlying: g.eyes.filter((e) => e.fly).length, left: g.eyes.length, kills: g.kills, chain: g.bestChain, score: g.score, gems: g.gems.length + g.gemCount };
    // holding the button with nothing to hit is not a speed boost
    E.start('strong', 3); g.clear();
    Object.assign(g.hero, { x: 200, y: 380 });
    E.walk(1, 0); E.hold(true); E.step(1); E.hold(false); E.walk(0, 0);
    return { ...out, heldSpeed: g.hero.x - 200, speed: K.SPEED };
  });
  expect(r.flying).toBeGreaterThanOrEqual(1);
  expect(r.stillFlying).toBe(0);                                  // a launched eye always pops
  expect(r.kills).toBeGreaterThanOrEqual(3);
  expect(r.left).toBe(4 - r.kills);
  expect(r.chain).toBeGreaterThanOrEqual(3);
  expect(r.score).toBeGreaterThanOrEqual(10 + 20 + 30);
  expect(r.gems).toBe(3 * r.kills);                               // three glitter stars each
  expect(r.heldSpeed).toBeLessThan(r.speed * 1.3);
});

test('a hypnotized eye changes sides and shoots; three at most; the last ones nod off', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    const E = window.__eyes, { g, K } = E;
    E.start('hypno', 3); g.clear();
    Object.assign(g.hero, { x: 420, y: 400, fx: 1, fy: 0 });
    const a = g.spawnEye('eye', 660, 400, { born: 0, wait: 99 });
    const b = g.spawnEye('eye', 700, 200, { born: 0, wait: 99 });
    E.attack(); E.step(0.5);
    const turned = { a: a.hyp > 0, b: b.hyp > 0, hearts: g.hero.hearts };
    E.step(1.2);
    const shot = { bDead: b.dead, kills: g.kills, aStill: !a.dead && a.hyp > 0 };
    // with nobody left to shoot, the hypnotized eye falls asleep and the wave is over
    g.auto = true;
    E.step(0.7);
    const slept = { eyes: g.eyes.length, kills: g.kills, resting: g.breakT > 0 };
    // a fourth hypnotized eye frees the one that has been under longest
    E.start('hypno', 3); g.clear();
    const four = [0, 1, 2, 3].map((i) => g.spawnEye('eye', 300 + i * 130, 250, { born: 0, wait: 99 }));
    for (const e of four) { g.hypnotize(e); E.step(0.2); }
    return { turned, shot, slept, pets: g.pets().length, firstFree: four[0].hyp === 0, max: K.PETS };
  });
  expect(r.turned).toEqual({ a: true, b: false, hearts: 4 });
  expect(r.shot).toEqual({ bDead: true, kills: 1, aStill: true });
  expect(r.slept).toEqual({ eyes: 0, kills: 2, resting: true });
  expect(r.pets).toBe(r.max);
  expect(r.firstFree).toBe(true);
});

test('glitter fills the star, and the next attack is a super for either character', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    const E = window.__eyes, { g, K } = E;
    const fill = (kind) => {
      E.start(kind, 4); g.clear();
      const P = g.hero;
      g.power = 1 - K.POWER / 2;
      g.gems.push({ x: P.x + 60, y: P.y, vx: 0, vy: 0, age: 1, seed: 1 });   // close enough to be pulled in
      E.step(0.6);
      const ready = g.power;
      for (let i = 0; i < 3; i++) g.spawnEye('eye', P.x + Math.cos(i * 2.1) * 180, P.y + Math.sin(i * 2.1) * 150, { born: 0, wait: 99 });
      E.attack(); E.step(0.05);
      return { ready, supers: g.supers, power: g.power, flying: g.eyes.filter((e) => e.fly).length, pets: g.pets().length, gems: g.gemCount };
    };
    return { strong: fill('strong'), hypno: fill('hypno') };
  });
  expect(r.strong).toMatchObject({ ready: 1, supers: 1, power: 0, flying: 3, gems: 1 });
  expect(r.hypno).toMatchObject({ ready: 1, supers: 1, power: 0, pets: 3 });
});

test('the big eye: a thrown eye hurts it most, it sends out little ones, and beating it wins the round', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    const E = window.__eyes, { g } = E;
    E.start('strong', 5); g.clear();
    g.wave = g.WAVES.length - 1;
    Object.assign(g.hero, { x: 330, y: 300, fx: 1, fy: 0 });
    const boss = g.spawnEye('boss', 640, 300, { born: 0, wait: 99 });
    g.spawnEye('eye', 440, 300, { born: 0, wait: 99 });
    const full = boss.hp;
    E.walk(1, 0); E.attack(); E.step(0.4); E.walk(0, 0);
    const thrown = full - boss.hp;
    Object.assign(g.hero, { x: boss.x - 100, y: boss.y, fx: 1, fy: 0 });
    E.attack(); E.step(0.2);
    const rammed = full - thrown - boss.hp;
    Object.assign(g.hero, { x: 120, y: 560 });
    g.hero.inv = 99;
    E.step(6);
    const minions = g.eyes.length - 1;
    // the last blow: everything pops with it and the round is won
    g.auto = true;
    boss.hp = 1;
    Object.assign(g.hero, { x: boss.x - 100, y: boss.y, fx: 1, fy: 0 });
    E.attack(); E.step(0.3);
    const mode = g.mode, score = g.score;
    E.step(2);
    return { full, thrown, rammed, minions, mode, score, left: g.eyes.length };
  });
  expect(r.thrown).toBe(4);
  expect(r.rammed).toBe(1);
  expect(r.minions).toBeGreaterThanOrEqual(2);
  expect(r.mode).toBe('won');
  expect(r.left).toBe(0);
  await expect(page.locator('#gameover')).toBeVisible();
  await expect(page.locator('#goTitle')).toContainText('ניצחתם');
  // "again" after a win is a harder round with the score carried over
  await page.locator('#restartBtn').click();
  const next = await page.evaluate(() => { const { g } = window.__eyes; window.__eyes.step(0.1); return { level: g.level, mode: g.mode, score: g.score, hearts: g.hero.hearts, more: g.queue.length + g.eyes.length }; });
  expect(next).toMatchObject({ level: 2, mode: 'play', hearts: 4 });
  expect(next.score).toBeGreaterThanOrEqual(r.score);
  expect(next.more).toBeGreaterThan(6);
});

test('a player who dodges and fights wins all five waves with either character; standing still loses', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    const E = window.__eyes, { g, K } = E, TAU = Math.PI * 2;
    const turn = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
    // a careful kid: goes for the nearest eye, and steps off a line a quarter-second after it locks
    function play(kind, seed) {
      E.start(kind, seed);
      const P = g.hero;
      let frames = 0;
      while (g.mode === 'play' && frames++ < 60 * 240) {
        const foes = g.eyes.filter((e) => !e.dead && !e.doomed && e.hyp <= 0);
        let near = null, nd = Infinity;
        for (const e of foes) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < nd) { nd = d; near = e; } }
        let x = 0, y = 0, hold = false;
        if (near) {
          const dx = (near.x - P.x) / nd, dy = (near.y - P.y) / nd;
          if (kind === 'strong') { x = dx; y = dy; hold = nd - near.r < 120; }
          else { const s = nd > 290 ? 1 : nd < 190 ? -1 : 0; x = dx * s - dy * 0.6; y = dy * s + dx * 0.6; hold = nd < 440; }
        }
        let line = null;
        for (const e of foes) {
          if (e.state !== 'lock' || e.t > K.LOCK - 0.25) continue;
          for (const a of e.type === 'boss' ? [e.ang - K.BOSS_FAN, e.ang, e.ang + K.BOSS_FAN] : [e.ang]) {
            const px = P.x - e.x, py = P.y - e.y, cx = Math.cos(a), cy = Math.sin(a), cross = px * cy - py * cx;
            if (px * cx + py * cy > 0 && Math.abs(cross) < 46 && (!line || Math.abs(cross) < Math.abs(line.cross))) line = { cross, cx, cy };
          }
        }
        for (const b of g.beams) {
          if (b.friendly || b.to === undefined) continue;
          const px = P.x - b.x, py = P.y - b.y, d = Math.hypot(px, py) || 1, dir = Math.sign(b.to - b.from);
          const gap = turn(Math.atan2(py, px), b.ang) * dir;         // > 0: the sweep is coming our way
          if (gap > -0.05 && gap < 0.5) { x = (-py / d) * dir; y = (px / d) * dir; hold = false; line = null; if (gap < 0.16) E.dash(); }
        }
        if (line) { const s = line.cross >= 0 ? 1 : -1; x = line.cy * s; y = -line.cx * s; hold = false; }
        E.walk(x, y); E.hold(hold);
        E.step(1 / 60);
      }
      E.walk(0, 0); E.hold(false);
      return { mode: g.mode, t: Math.round(g.t), wave: g.wave + 1, kills: g.kills, gems: g.gemCount, supers: g.supers };
    }
    const strong = [1, 2, 3].map((s) => play('strong', s));
    const hypno = [1, 2, 3].map((s) => play('hypno', s));
    E.start('strong', 1);
    for (let i = 0; i < 60 * 60 && g.mode === 'play'; i++) E.step(1 / 60);
    return { strong, hypno, still: { mode: g.mode, t: Math.round(g.t), wave: g.wave + 1 } };
  });
  for (const kind of ['strong', 'hypno']) {
    const runs = r[kind];
    expect(runs.filter((x) => x.mode === 'won').length, JSON.stringify(runs)).toBeGreaterThanOrEqual(2);
    for (const run of runs) {
      expect(run.wave, JSON.stringify(run)).toBeGreaterThanOrEqual(4);
      expect(run.t).toBeLessThan(180);                             // a round is a couple of minutes, not eight
      expect(run.supers).toBeGreaterThanOrEqual(1);                // enough glitter for at least one super
    }
  }
  expect(r.still).toMatchObject({ mode: 'lost', wave: 1 });
  expect(r.still.t).toBeLessThan(40);
});

test('losing shows the card; "again" is a fresh run and "change character" goes back to the picker', async ({ page }) => {
  const errors = await open(page);
  const lost = await page.evaluate(() => {
    const E = window.__eyes, { g } = E;
    E.start('hypno', 1);
    g.hero.hearts = 1;
    for (let i = 0; i < 60 * 30 && g.mode === 'play'; i++) E.step(1 / 60);
    const mode = g.mode;
    E.step(2);                                                    // the card comes a beat after the last hit
    return mode;
  });
  expect(lost).toBe('lost');
  await expect(page.locator('#gameover')).toBeVisible();
  await expect(page.locator('#goTitle')).toContainText('הלייזר');
  await page.keyboard.press('Enter');
  await expect(page.locator('#gameover')).toBeHidden();
  expect(await page.evaluate(() => { const { g } = window.__eyes; return { mode: g.mode, level: g.level, score: g.score, hearts: g.hero.hearts, kind: g.kind }; }))
    .toEqual({ mode: 'play', level: 1, score: 0, hearts: 4, kind: 'hypno' });
  await page.evaluate(() => { const E = window.__eyes; E.g.hero.hearts = 1; for (let i = 0; i < 60 * 30 && E.g.mode === 'play'; i++) E.step(1 / 60); E.step(2); });
  await page.locator('#gameover [data-action="pick"]').click();
  await expect(page.locator('#intro')).toBeVisible();
  expect(await page.evaluate(() => { const E = window.__eyes; E.step(0.5); return { mode: E.g.mode, eyes: E.g.eyes.length, beams: E.g.beams.length }; }))
    .toEqual({ mode: 'demo', eyes: 3, beams: 0 });               // behind the card: the page as drawn, nobody shooting
  await page.locator('.pick[data-char="strong"]').click();
  await page.locator('.pick[data-char="strong"]').click();        // a second click on the chosen card starts
  expect(await page.evaluate(() => ({ mode: window.__eyes.g.mode, kind: window.__eyes.g.kind }))).toEqual({ mode: 'play', kind: 'strong' });
  expect(errors).toEqual([]);
});

test('pausing stops the clock, and a phone can move, attack and dash', async ({ page }) => {
  await open(page);
  await page.evaluate(() => window.__eyes.start('strong', 1));
  await page.keyboard.press('p');
  await expect(page.locator('#pause')).toBeVisible();
  const frozen = await page.evaluate(() => { const E = window.__eyes, t = E.g.t; E.step(5); return E.g.t - t; });
  expect(frozen).toBe(0);
  await page.keyboard.press('Enter');
  await expect(page.locator('#pause')).toBeHidden();
  expect(await page.evaluate(() => { const E = window.__eyes, t = E.g.t; E.step(1); return E.g.t - t; })).toBeCloseTo(1);

  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '&touch');
  await page.evaluate(() => { const E = window.__eyes; E.start('hypno', 1); E.g.clear(); E.step(0.1); });
  const before = await page.evaluate(() => ({ ...window.__eyes.g.hero }));
  const touch = page.locator('#touch');
  await touch.dispatchEvent('pointerdown', { pointerId: 2, clientX: 80, clientY: 520 });
  await touch.dispatchEvent('pointermove', { pointerId: 2, clientX: 80, clientY: 440 });
  await page.locator('#touch .a').dispatchEvent('pointerdown', { pointerId: 3 });
  const moved = await page.evaluate(() => { const E = window.__eyes; E.step(0.3); return { y: E.g.hero.y, bolts: E.g.bolts.length, cd: E.g.hero.atkCd }; });
  expect(moved.y).toBeLessThan(before.y - 40);
  expect(moved.bolts).toBeGreaterThanOrEqual(1);
  await page.locator('#touch .b').dispatchEvent('pointerdown', { pointerId: 4 });
  const dashed = await page.evaluate(() => { const E = window.__eyes; E.step(0.05); return E.g.hero.dashT > 0; });
  expect(dashed).toBe(true);
  // nothing in the clearing sits under the badges or off the page
  const fit = await page.evaluate(() => { const { g, view } = window.__eyes; return { top: g.arena.y0 * view.scale + view.oy, left: g.arena.x0 * view.scale + view.ox, right: g.arena.x1 * view.scale + view.ox, bottom: g.arena.y1 * view.scale + view.oy }; });
  expect(fit.top).toBeGreaterThan(100);
  expect(fit.left).toBeGreaterThanOrEqual(0);
  expect(fit.right).toBeLessThanOrEqual(390);
  expect(fit.bottom).toBeLessThan(844 - 60);
});
