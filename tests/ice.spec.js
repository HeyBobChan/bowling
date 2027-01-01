import { test, expect } from '@playwright/test';

async function step(page, dt) {
  return page.evaluate(dt => {
    const { s, boy, man, step, render } = window.__ice;
    step(dt);
    render();
    return { ...s, boy, man };
  }, dt);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/ice.html?sim');
  await page.locator('#startBtn').click();
});

test('the man chases, warns, then catches a stationary player three times', async ({ page }) => {
  await page.evaluate(() => { window.__ice.s.nextMinus = Infinity; });
  const start = await step(page, 0);
  const warning = await step(page, 2.3);
  expect(warning.man.x).toBeLessThan(start.man.x);
  expect(warning.phase).toBe('windup');
  expect(warning.lives).toBe(3);
  expect((await step(page, 1)).lives).toBe(2);
  expect((await step(page, 15)).mode).toBe('loss');
  await page.keyboard.press('Enter');
  expect(await step(page, 0)).toMatchObject({ lives: 3, time: 60, mode: 'play' });
});

test('an ice shot interrupts the windup, freezes the man, then needs a recharge', async ({ page }) => {
  await step(page, 2.3);
  await page.locator('#mute').click();
  await page.keyboard.press('Space');
  const hit = await step(page, .25);
  expect(hit).toMatchObject({ hits: 1, target: null, phase: 'chase' });
  expect(hit.frozen).toBeGreaterThan(1);
  await page.keyboard.press('Space');
  const frozen = await step(page, .85);
  expect(frozen.man.x).toBe(hit.man.x);
  expect(frozen.shot).toBeNull();
  expect(frozen.lives).toBe(3);
  expect((await step(page, 1)).frozen).toBe(0);
  await page.keyboard.down('Space');
  expect((await step(page, 60)).mode).toBe('loss');
});

test('freezing after release cannot stop the flying loop', async ({ page }) => {
  expect((await step(page, 2.87)).phase).toBe('flight');
  await page.keyboard.press('Space');
  expect(await step(page, .4)).toMatchObject({ hits: 1, lives: 2, phase: 'caught' });
});

test('glide after release, pause, and survive a full minute by dodging each warning', async ({ page }) => {
  await page.keyboard.down('ArrowRight');
  const pushed = await step(page, .25);
  await page.keyboard.up('ArrowRight');
  const gliding = await step(page, .25);
  expect(gliding.boy.x).toBeGreaterThan(pushed.boy.x);
  expect(gliding.boy.vx).toBeLessThan(pushed.boy.vx);
  await page.keyboard.press('p');
  expect(await step(page, 5)).toMatchObject({ mode: 'pause', time: gliding.time });
  await page.locator('#restartBtn').click();
  const end = await page.evaluate(() => {
    const { s, step, size, boy } = window.__ice;
    // Isolate the lasso: this skater waits for the target before moving.
    s.nextMinus = Infinity;
    let key;
    for (let i = 0; i < 610 && s.mode === 'play'; i++) {
      if (s.phase === 'windup' && !key) {
        key = boy.x > size.w / 2 ? 'ArrowLeft' : 'ArrowRight';
        window.dispatchEvent(new KeyboardEvent('keydown', { code: key }));
      } else if (s.phase === 'retract' && key) {
        window.dispatchEvent(new KeyboardEvent('keyup', { code: key }));
        key = null;
      }
      step(.1);
    }
    return s;
  });
  expect(end).toMatchObject({ mode: 'win', time: 0, lives: 3 });
});

test('portrait touch controls can skate and shoot together', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ice.html?sim&touch');
  await page.locator('#startBtn').click();
  const start = await step(page, 0);
  const touch = page.locator('#touch');
  await touch.dispatchEvent('pointerdown', { pointerId: 2, clientX: 80, clientY: 500 });
  await touch.dispatchEvent('pointermove', { pointerId: 2, clientX: 80, clientY: 420 });
  await page.locator('#touch .a').dispatchEvent('pointerdown', { pointerId: 3 });
  const moved = await step(page, .75);
  expect(moved.boy.y).toBeLessThan(start.boy.y);
  expect(moved.hits).toBe(1);
});

test('an X-heart pursues for six seconds of play, then vanishes', async ({ page }) => {
  await page.evaluate(() => {
    const { s } = window.__ice;
    s.wait = 30;
    s.nextMinus = .1;
  });
  const first = await step(page, .1);
  expect(first.minus.left).toBe(6);
  const gap = ({ boy, minus }) => Math.hypot(boy.x - minus.x, boy.y - minus.y);
  expect(gap(await step(page, .3))).toBeLessThan(gap(first));
  await page.keyboard.press('p');
  expect((await step(page, 5)).minus.left).toBeCloseTo(5.7);
  await page.keyboard.press('p');
  // Move the boy to the far side each time the heart gets close.
  const left = await page.evaluate(() => {
    const { s, boy, size, step } = window.__ice;
    for (let i = 0; i < 56; i++) {
      boy.x = size.w * (s.minus.x > size.w / 2 ? .15 : .85);
      step(.1);
    }
    return s.minus.left;
  });
  expect(left).toBeCloseTo(.1);
  expect(await step(page, .1)).toMatchObject({ minus: null, lives: 3 });
});

test('an X-heart takes one life and a nearby plus heart gives one back', async ({ page }) => {
  await page.evaluate(() => {
    const { s } = window.__ice;
    s.wait = 30;
    s.nextMinus = .05;
  });
  const hit = await step(page, 3.6);
  expect(hit).toMatchObject({ minus: null, lives: 2 });
  expect(Math.hypot(hit.man.x - hit.plus.x, hit.man.y - hit.plus.y)).toBeLessThan(115);
  await step(page, 1.3);
  await page.evaluate(() => {
    const { boy, s } = window.__ice;
    Object.assign(boy, { x: s.plus.x, y: s.plus.y });
  });
  expect(await step(page, .05)).toMatchObject({ lives: 3, plus: null });
  expect((await step(page, 9)).plus).toBeNull();
  expect((await step(page, 1.1)).plus).toBeTruthy();
});

test('flamethrower pushes back, stops a windup, and reverts to ice in ten seconds', async ({ page }) => {
  await step(page, 2.3);
  await page.evaluate(() => {
    const { s, boy } = window.__ice;
    s.fuel = { x: boy.x, y: boy.y };
    s.nextMinus = Infinity;
  });
  await page.keyboard.down('Space');
  const pickup = await step(page, 1 / 120);
  expect(pickup).toMatchObject({ fuel: null, fire: 10, shot: null, hits: 1 });
  const blast = await step(page, .25);
  expect(blast.man.x).toBeGreaterThan(pickup.man.x);
  expect(blast).toMatchObject({ phase: 'chase', shot: null, hits: 1, frozen: 0 });
  expect(blast.jet).toBeGreaterThan(0);
  await page.keyboard.press('p');
  expect((await step(page, 8)).fire).toBeCloseTo(9.75);
  await page.keyboard.up('Space');
  await page.keyboard.press('p');
  await page.evaluate(() => { window.__ice.s.wait = 30; });
  expect((await step(page, 9.74)).fire).toBeCloseTo(.01);
  await expect(page.locator('#remaining')).toHaveText('1s');
  expect((await step(page, .01)).fire).toBe(0);
  await page.keyboard.press('Space');
  expect((await step(page, .03)).shot).toBeTruthy();
});

test('lasso tightens and pulls before release, with no stacked heart loss', async ({ page }) => {
  const caught = await step(page, 3.2);
  expect(caught).toMatchObject({ phase: 'caught', lives: 2 });
  await page.evaluate(() => {
    const { s, boy } = window.__ice;
    s.minus = { x: boy.x, y: boy.y, vx: 0, vy: 0, stride: 0, left: 6 };
  });
  const tug = await step(page, .7);
  expect(tug.boy.x).toBeGreaterThan(caught.boy.x + 35);
  expect(tug).toMatchObject({ phase: 'caught', lives: 2, minus: null });
  expect((await step(page, .5)).phase).toBe('retract');
  expect((await step(page, .5)).phase).toBe('chase');
  await page.evaluate(() => {
    const { s, start } = window.__ice;
    start();
    s.lives = 1;
  });
  expect(await step(page, 3.6)).toMatchObject({ phase: 'caught', mode: 'play', lives: 0 });
  await expect(page.locator('#result')).toBeHidden();
  expect((await step(page, .8)).mode).toBe('loss');
  await page.keyboard.press('Enter');
  expect(await step(page, 0)).toMatchObject({ lives: 3, fire: 0, minus: null, grace: 0, fatal: null });
});
