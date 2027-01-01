import { test, expect } from '@playwright/test';

test.describe('Rushing Cook', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cook.html?sim&lang=en');
    await page.getByRole('button', { name: 'Start cooking' }).click();
    await page.evaluate(() => document.fonts.ready);
  });

  test('one press makes a donut and another delivers it through the kitchen opening', async ({ page }) => {
    await page.keyboard.press('e');
    await page.evaluate(() => window.__cook.step(1.5));
    expect(await page.evaluate(() => window.__cook.game.donut)).toBe(true);
    await page.keyboard.press('e');
    const result = await page.evaluate(() => {
      const { game, step } = window.__cook;
      let xInDoorway;
      for (let i = 0; i < 300; i++) {
        step(1 / 60);
        if (Math.abs(game.shop.p.y - 403) < 4) xInDoorway = game.shop.p.x;
      }
      return { xInDoorway, served: game.shop.served, donut: game.donut, catY: game.shop.cat.y };
    });
    expect(result.served).toBe(1);
    expect(result.xInDoorway).toBeGreaterThan(90);
    expect(result.xInDoorway).toBeLessThan(192);
    expect(result.donut).toBe(false);
    expect(result.catY).toBeLessThan(390);
  });

  test('tapping a person serves that customer immediately, once per donut', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Make', exact: true }).click();
    await page.evaluate(() => {
      window.__cook.step(1.5);
      window.__cook.render();
    });
    // Portrait layout at this size uses a scale of 0.6. Tap the big smile in row two.
    const x = 195 + (323 - 255) * 0.6;
    const y = 422 + (305 - 82 + 100 - 907 / 2) * 0.6;
    await page.mouse.click(x, y);
    await page.mouse.click(x, y);
    const state = await page.evaluate(() => {
      const { game } = window.__cook;
      return {
        served: game.shop.served,
        carrying: game.donut,
        recipient: game.shop.people.findIndex((person) => person.served),
        target: game.shop.target,
      };
    });
    expect(state).toEqual({ served: 1, carrying: false, recipient: 4, target: null });
  });

  test('walking into a customer away from their table hands over just one donut', async ({ page }) => {
    await page.keyboard.press('e');
    await page.evaluate(() => {
      window.__cook.step(1.5);
      // Approach the first customer from below, outside table range.
      Object.assign(window.__cook.game.shop.p, { x: 150, y: 195 });
    });
    await page.keyboard.down('ArrowUp');
    await page.evaluate(() => window.__cook.step(0.28));
    await page.keyboard.up('ArrowUp');
    const state = await page.evaluate(() => {
      const { game } = window.__cook;
      const { people, served, p } = game.shop;
      return [served, people[0].served, game.donut, Math.hypot(p.x - 76, p.y - 116) > 59];
    });
    expect(state).toEqual([1, true, false, true]);
  });

  test('customers wait a full minute or more, then leave and return', async ({ page }) => {
    const result = await page.evaluate(() => {
      const { game, step } = window.__cook;
      const s = game.shop;
      const limits = s.people.map((p) => p.limit);
      step(59.5);
      const waiting = s.left;
      step(1);
      const away = s.people[0].away;
      step(5);
      return { limits, waiting, away, returned: s.people[0].away, renewed: s.people[0].patience };
    });
    expect(result.limits).toEqual([60, 66, 72, 78, 84, 90]);
    expect(result.waiting).toBe(0);
    expect(result.away).toBeGreaterThan(0);
    expect(result.returned).toBe(0);
    expect(result.renewed).toBeGreaterThan(59);
  });

  test('each visit costs at most one life, and only the 20th contact ends the shift', async ({ page }) => {
    const result = await page.evaluate(() => {
      const { game, step, render } = window.__cook;
      const readings = [];
      for (let i = 0; i < 20; i++) {
        const start = game.t;
        const room = game.r;
        for (let j = 0; j < 300 && !room.burger; j++) step(0.1);
        const wait = game.t - start;
        const initial = game.lives;
        for (let j = 0; j < 120 && room.burger; j++) step(0.1);
        step(1);
        readings.push({ wait, initial, lives: game.lives, mode: game.mode, gone: !room.burger });
      }
      step(45);
      render();
      return { readings, defeats: game.shop.defeats, lives: game.lives };
    });
    result.readings.forEach(({ wait, initial, lives, mode, gone }, i) => {
      expect(wait).toBeGreaterThanOrEqual(i ? 16.88 : 17.99);
      expect(wait).toBeLessThan(28.12);
      expect(initial).toBe(20 - i);
      expect(lives).toBe(19 - i);
      expect(gone).toBe(true);
      expect(mode).toBe(i === 19 ? 'lost' : 'play');
    });
    expect(result.defeats).toBe(0);
    expect(result.lives).toBe(0);
    await page.getByRole('button', { name: 'Play again' }).click();
    expect(await page.evaluate(() => [window.__cook.game.lives, window.__cook.game.mode])).toEqual([
      20,
      'play',
    ]);
  });

  test('home visits can cost a life or be stopped by tapping, while customers stay paused', async ({
    page,
  }) => {
    await page.keyboard.press('a');
    const result = await page.evaluate(() => {
      const { game, step } = window.__cook;
      const r = game.r;
      const first = game.nextVisit;
      step(first - 0.1);
      const quiet = !r.burger;
      step(0.2);
      const here = !!r.burger;
      step(12);
      const afterTag = game.lives;
      const next = game.nextVisit;
      step(next + 0.1);
      for (let i = 0; i < 100 && r.burger && Math.hypot(r.p.x - r.burger.x, r.p.y - r.burger.y) > 215; i++)
        step(0.1);
      if (r.burger) game.tap(r.burger.x, r.burger.y);
      step(0.7);
      const interval = game.nextVisit;
      step(12);
      return {
        quiet,
        here,
        afterTag,
        lives: game.lives,
        hits: game.shop.defeats,
        shopTime: game.shop.time,
        interval,
        clear: !r.burger,
      };
    });
    expect(result).toMatchObject({
      quiet: true,
      here: true,
      afterTag: 19,
      lives: 19,
      hits: 1,
      shopTime: 0,
      clear: true,
    });
    expect(result.interval).toBeGreaterThan(17);
    expect(result.interval).toBeLessThanOrEqual(28);
  });

  test('home freezes the whole restaurant, including a shot in flight, and has four activities', async ({
    page,
  }) => {
    await page.evaluate(() => window.__cook.step(window.__cook.game.nextVisit + 0.3));
    await page.keyboard.press('k');
    const read = () => page.evaluate(() => JSON.stringify(window.__cook.game.shop));
    const before = await read();
    await page.keyboard.press('a');
    for (const [key, activity] of [
      ['1', 'rest'],
      ['3', 'sleep'],
      ['4', 'play'],
      ['2', 'bake'],
    ]) {
      await page.keyboard.press(key);
      const active = await page.evaluate(() => {
        const { game, step } = window.__cook;
        for (let i = 0; i < 360 && !game.r.activity; i++) step(1 / 60);
        const found = game.r.activity;
        step(6);
        return found;
      });
      expect(active).toBe(activity);
    }
    expect(await read()).toEqual(before);
    await page.keyboard.press('b');
    expect(await read()).toEqual(before);
    expect(await page.evaluate(() => window.__cook.game.donut)).toBe(true);
    await page.evaluate(() => window.__cook.step(0.25));
    expect(await read()).not.toEqual(before);
  });

  test('the recipe and pause stop time, and four turns restore the original view', async ({ page }) => {
    for (const key of ['Space', 'Escape']) {
      await page.keyboard.press(key);
      const mode = await page.evaluate(() => {
        window.__cook.step(15);
        return window.__cook.game.mode;
      });
      expect(mode).toBe(key === 'Space' ? 'recipe' : 'pause');
      await page.keyboard.press(key);
    }
    expect(await page.evaluate(() => window.__cook.game.shop.time)).toBe(0);
    for (const i of [1, 2, 3, 0]) {
      await page.keyboard.press('q');
      const turn = await page.evaluate(() => {
        window.__cook.step(0.5);
        return window.__cook.game.r.angle;
      });
      expect(turn).toBeCloseTo((i * Math.PI) / 2);
    }
    await page.keyboard.down('ArrowLeft');
    await page.evaluate(() => window.__cook.step(0.4));
    await page.keyboard.up('ArrowLeft');
    expect(await page.evaluate(() => window.__cook.game.r.p.x)).toBeLessThan(250);
  });

  test('a full shift wins only on hit 20, and starting again clears the shift', async ({ page }) => {
    const result = await page.evaluate(() => {
      const { game, step, render } = window.__cook;
      const s = game.shop;
      let at19;
      for (let i = 0; i < 3500 && game.mode === 'play'; i++) {
        if (!s.activity && s.target === null) game.command('KeyE');
        if (s.burger && Math.hypot(s.p.x - s.burger.x, s.p.y - s.burger.y) < 200) game.command('KeyK');
        step(0.3);
        if (s.defeats === 19) at19 = game.mode;
      }
      render();
      return { at19, mode: game.mode, n: s.defeats, d: s.served, time: s.time };
    });
    expect(result.at19).toBe('play');
    expect(result.mode).toBe('won');
    expect(result.n).toBe(20);
    expect(result.d).toBeGreaterThan(5);
    expect(result.time).toBeGreaterThanOrEqual(360);
    expect(result.time).toBeLessThan(960);
    await page.getByRole('button', { name: 'Play again' }).click();
    expect(await page.evaluate(() => window.__cook.game.shop.defeats)).toBe(0);
  });

  test('portrait controls can cook, serve, shoot, switch language and travel', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const advance = async (n) =>
      page.evaluate((t) => {
        window.__cook.step(t);
        window.__cook.render();
      }, n);
    await page.getByRole('button', { name: 'Make', exact: true }).click();
    await advance(2);
    await page.getByRole('button', { name: 'Serve', exact: true }).click();
    await page.evaluate(() => {
      const { game, step, render } = window.__cook;
      const s = game.r;
      step(game.nextVisit + 0.1);
      for (let i = 0; i < 100 && s.burger && Math.hypot(s.p.x - s.burger.x, s.p.y - s.burger.y) > 200; i++)
        step(0.1);
      render();
    });
    await page.getByRole('button', { name: 'Shoot', exact: true }).click();
    await advance(0.55);
    expect(
      await page.evaluate(() => [window.__cook.game.shop.served, window.__cook.game.shop.defeats])
    ).toEqual([1, 1]);
    await page.getByRole('button', { name: 'House' }).click();
    await page.getByRole('button', { name: 'Shoot', exact: true }).click();
    expect(await page.evaluate(() => window.__cook.game.house.shots.length)).toBe(1);
    await page.getByRole('button', { name: 'עברית' }).click();
    await page.getByRole('button', { name: 'חזרה' }).click();
    expect(await page.evaluate(() => window.__cook.game.home)).toBe(false);
  });
});
