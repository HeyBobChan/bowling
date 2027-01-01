import {
  c,
  at,
  draw,
  line,
  oval,
  box,
  fade,
  text,
  star,
  arrow,
  heart,
  donut,
  burger,
  cat,
  chef,
  customer,
  pink,
  paper,
  light,
  mint,
  plum,
  gold,
  ink,
  red,
  PI,
} from './art.js';
import { W, H, HOME, TABLES, MACHINE, COOK_TIME } from './game.js';
const wall = '#ef6288',
  faint = '#ef658513',
  fill = '#ffeced';
function marker(d, w = 5) {
  line(d, wall, w);
  fade(0.38, () => at(2, 1, 1, 0.004, () => line(d, pink, w * 0.64)));
}
function cupboard(x, y, s = 1) {
  at(x, y, s, -0.026, () => {
    draw('M-49 -42 Q-4 -48 45 -39 Q51 -15 48 38 L-50 41 Q-53 0 -49 -42Z', fill, wall, 5);
    line('M-3 -42 Q3 0 -1 38 M-12 -4 L-12 9 M10 -4 L11 6', pink, 4.4);
    line('M-38 -32 L-22 -34 M27 30 L38 29', light, 4);
  });
}
function machine(x, y, t, baking) {
  at(x, y, 1, -0.025, () => {
    line('M-29 29 L-29 49 M29 29 L29 46', pink, 6);
    draw('M-54 -38 Q-5 -41 52 -35 L52 37 L-50 36Z', fill, pink, 5);
    draw('M-42 -26 L41 -24 L40 23 L-41 23Z', paper, wall, 4);
    for (const d of [-1, 1]) {
      at(d * 23, -9, 1, 0, () => {
        box(-11, -13, 21, 34, 4, light, pink, 3.5);
        oval(0, -4, 6, 6, gold, pink, 2.5);
        oval(-1, 11, 6, 6, gold, pink, 2.5);
      });
    }
    box(-13, -37, 26, 9, 4, baking ? gold : mint, pink, 2.5);
    draw('M-27 35 L-20 22 L23 22 L27 36Z', paper, wall, 3.5);
    if (baking) {
      const f = 1 - baking / COOK_TIME;
      if (f > 0.38 && f < 0.72) oval(0, -34 + (f - 0.38) * 160, 10, 8, '#ffdea0', ink, 2.8);
      star(40, -35, 1 + Math.sin(t * 30) * 0.2);
    }
  });
}
function restaurant(g, t, cover, L) {
  const r = g.shop;
  marker('M-3 408 Q38 405 82 406 M198 403 Q324 404 512 407', 5.5);
  // The small service hatch between the two rows of tables and the kitchen.
  draw('M309 403 L310 337 Q348 333 394 339 L396 405Z', fill, wall, 4.6);
  box(339, 339, 24, 19, 3, paper, wall, 3);
  oval(351, 381, 17, 16, paper, wall, 4);
  line('M344 382 L349 387 L357 379 L359 374', pink, 3);
  cupboard(422, 473, 1.16);
  machine(MACHINE.x, MACHINE.y, t, r.activity === 'bake' ? r.remaining : 0);
  TABLES.forEach(([x, y, cx, cy], i) => {
    const person = r.people[i],
      leaving = person.away > 0,
      sec = leaving ? (person.served ? 3.7 : 4.8) - person.away : 0;
    const angry = person.patience < 8;
    at(x, y, 1, [0.31, 0.36, 0.58, 0.38, 0.44, 0.51][i], () => {
      draw('M-33 -5 C-32 -50 8 -76 27 -32 C51 23 1 74 -26 40 Q-39 27 -33 -5Z', faint, wall, 5.2);
      if (i === 2 || i === 4) line('M-23 -39 Q-37 -12 -29 20 Q-20 46 -3 46', light, 3.5);
      if (i === 3 || i === 0) line('M-23 -44 Q-5 -64 14 -50', wall, 4.1);
      if (!cover && !leaving) {
        oval(0, 0, 22, 22, paper, '#f89bad', 2);
        if (g.donut) {
          fade(0.8, () => donut(0, 0, 0.31, t * 0.4));
          oval(0, 0, 26 + 1.8 * Math.sin(t * 5), 26 + 1.8 * Math.sin(t * 5), null, '#f4ad36', 2.5);
        } else oval(0, 0, 15, 15, null, '#ffc4cb', 1.6);
      }
    });
    if (!cover && !leaving) {
      const f = person.patience / person.limit;
      box(cx - 19, cy + 10, 38, 6, 3, '#ffdfdc');
      box(cx - 19, cy + 10, 38 * f, 6, 3, angry ? red : f < 0.45 ? gold : '#56b9a2');
      if (angry) text('!', cx + 15, cy - 94, 31, red, 28, true);
    }
    if (!leaving || sec < 1.16) {
      const run = Math.max(0, sec - 0.58);
      fade(1 - run * 1.8, () =>
        customer(
          cx + run * 99,
          cy + Math.sin(run * 27) * 5,
          i,
          t,
          leaving && person.served ? 'happy' : angry ? 'angry' : 'calm'
        )
      );
    }
  });
  if (cover) {
    at(171, 558, 1, -0.13, () => text(L('you!', 'זה אתם!'), 0, 0, 32, plum, 94, true));
    arrow(280, 555, -0.18, 1, plum);
    heart(475, 540, 0.78, pink, 0.22);
  } else if (!g.donut && !r.activity && !r.burger) {
    at(219, 429 + Math.sin(t * 4) * 4, 0.77, 0.05, () =>
      draw('M-12 -15 L0 0 L13 -14 L4 -14 L4 -28 L-4 -29 L-4 -14Z', gold, ink, 3)
    );
  }
}
function house(g, t, L) {
  const r = g.house;
  marker(
    'M0 185 Q86 182 152 185 M258 186 L509 185 M228 186 L227 284 M227 370 L227 465 M224 555 L225 639 M0 389 L93 391 M190 391 L227 391'
  );
  // Bed, wardrobe, cat bed, clock.
  at(102, 59, 1, -0.024, () => {
    draw('M-72 -32 Q-58 -36 69 -33 L71 28 L-73 30Z', fill, wall, 5);
    line('M-72 -37 L-72 44 M67 30 L72 42 M-10 -30 L-9 30 M-1 -29 L0 28', wall, 4.5);
    oval(-45, -1, 20, 27, paper, pink, 3.6);
    line('M9 17 Q30 8 60 17', light, 4);
    if (r.activity === 'sleep') {
      oval(-43, -3, 17, 16, paper, ink, 3);
      line('M-52 -4 Q-49 -1 -46 -4 M-40 -4 Q-36 0 -33 -4', ink, 2);
      text('z Z z', -24, -40 + 4 * Math.sin(4 * t), 22, plum, 75, true);
    }
  });
  cupboard(269, 56, 1.08);
  oval(435, 71, 40, 38, fill, pink, 5);
  oval(435, 72, 22, 19, light, pink, 4);
  heart(435, 72, 0.74);
  text(L('cat bed', 'מיטת חתול'), 418, 139, 21, pink, 108, true);
  arrow(483, 91, -1.6, 0.65, wall);
  box(21, 118, 46, 44, 4, fill, pink, 4);
  oval(43, 141, 15, 15, paper, pink, 3);
  line('M44 130 L44 142 L52 145', pink, 3);
  // Sink, toilet and bathtub.
  box(14, 198, 51, 22, 2, fill, pink, 4);
  oval(41, 242, 21, 24, fill, pink, 4);
  oval(41, 240, 10, 14, paper, pink, 2);
  oval(145, 227, 32, 21, fill, wall, 5);
  oval(145, 229, 20, 13, paper, pink, 3);
  line('M143 196 L143 220 M130 206 L157 205', pink, 4);
  oval(48, 333, 30, 48, fill, pink, 5, 0.15);
  oval(48, 333, 19, 33, paper, pink, 3, 0.15);
  line('M88 350 L56 350 L57 339', pink, 4);
  cupboard(314, 233, 1.04);
  box(389, 194, 105, 81, 5, fill, pink, 4.5);
  for (const x of [419, 463]) for (const y of [216, 254]) oval(x, y, 12, 13, paper, pink, 4);
  if (r.activity === 'bake') donut(440, 223, 0.64 + Math.sin(t * 13) * 0.08, t);
  // Round kitchen table, entry door, floor cushion and a ball of yarn.
  oval(460, 390, 38, 47, fill, wall, 4);
  oval(460, 390, 24, 30, paper, pink, 3);
  box(409, 381, 14, 22, 2, fill, wall, 4);
  line('M87 642 L88 588 L123 583 L123 641 M107 585 L108 640', wall, 5);
  oval(104, 516, 62, 40, fill, wall, 4);
  line('M60 519 Q100 551 151 519', light, 4);
  const x = 351 + (r.activity === 'play' ? Math.cos(t * 4) * 61 : 0),
    y = 535 + (r.activity === 'play' ? Math.sin(t * 5) * 27 : 0);
  at(x, y, 1, r.activity === 'play' ? t * 5 : -0.4, () => {
    line('M0 14 Q-42 2 -34 19 Q-29 32 -54 19', plum, 3);
    oval(0, 0, 17, 17, '#cd9cde', plum, 3);
    line('M-8 -13 Q10 -5 13 6 M-14 -5 Q1 -4 9 12 M3 -15 L-11 9', plum, 2.5);
  });
  for (const [act, label, dy] of [
    ['sleep', L('Sleep', 'לישון'), 69],
    ['bake', L('Cook', 'לבשל'), 61],
    ['rest', L('Rest', 'לנוח'), -61],
    ['play', L('Play', 'לשחק'), -63],
  ]) {
    const [x, y] = HOME[act];
    text(label, x, y + dy, 25, plum, 114, true, 'center', 6);
  }
}
export function roomTransform(a) {
  const co = Math.abs(Math.cos(a)),
    si = Math.abs(Math.sin(a));
  return Math.min(1, 550 / (W * co + H * si), 650 / (H * co + W * si));
}
export function room(g, t, cover, L) {
  const r = g.r;
  at(310, 420, roomTransform(r.angle), r.angle, () => {
    c.translate(-W / 2, -H / 2);
    marker(
      'M0 1 Q107 -3 246 1 T509 3 Q514 147 508 300 Q504 461 511 638 Q357 643 222 639 L1 641 Q-2 407 1 305 Q-4 202 1 -3',
      6
    );
    if (g.home) house(g, t, L);
    else restaurant(g, t, cover, L);
    if (r.path.length > 1) {
      const p = r.path[r.path.length - 1];
      oval(p.x, p.y, 10 + Math.sin(6 * t) * 3, 8, null, plum, 2.3);
      for (let i = 1; i < r.path.length; i += 3) oval(r.path[i].x, r.path[i].y, 2.4, 2.4, plum);
    }
    const p = r.p,
      k = r.cat;
    if (r.activity !== 'sleep') {
      const rest = r.activity === 'rest';
      chef(rest ? 103 : p.x, rest ? 528 : p.y, t, p, r.gun, r.aim, g.donut);
      if (rest) heart(116, 446, 0.8, pink, 0.16);
      if (!g.home && r.activity === 'bake') {
        const f = 1 - r.remaining / COOK_TIME;
        if (f < 0.38) {
          const q = f / 0.38;
          const px = p.x + 17 * p.face;
          oval(
            px + (MACHINE.x - px) * q,
            (p.y - 31) * (1 - q) + (MACHINE.y - 32) * q - 52 * Math.sin(PI * q),
            14,
            11,
            '#ffdea0',
            ink,
            3
          );
        }
        if (f > 0.72) {
          const q = (f - 0.72) / 0.28;
          donut(
            MACHINE.x + (p.x - 18 * p.face - MACHINE.x) * q,
            (MACHINE.y + 28) * (1 - q) + (p.y - 31) * q - 54 * Math.sin(PI * q),
            0.44 - 0.12 * q,
            q * 6
          );
        }
      }
    }
    const x = cover ? 423 : k.x,
      y = cover ? 581 : k.y;
    oval(x, y, 26, 5, '#94345322');
    cat(
      x,
      y - Math.abs(Math.sin(t * 13)) * Number(!!k.walking) * 3,
      0.59,
      t,
      k.walking,
      k.face,
      cover ? pink : ink
    );
    if (r.activity === 'play') heart(x + 12, y - 66, 0.72, pink, 0.15);
    if (r.hurt > 0) {
      const hx = Math.min(W - 38, Math.max(38, x));
      const hy = y < 95 ? y + 34 : y - 65 - 12 * (1.7 - r.hurt);
      fade(r.hurt * 3, () => {
        oval(hx, hy, 38, 21, paper, red, 2.8);
        heart(hx - 16, hy, 0.92, red);
        text('−1', hx + 12, hy, 25, red, 32, true);
      });
    }
    const b = r.burger;
    if (b) {
      const s = Math.min(1, 0.35 + 4 * b.age);
      oval(b.x, b.y + 19, 26, 6, '#94345333');
      burger(b.x, b.y + 3 * Math.sin(t * 8), s * 0.49, 0.13 * Math.sin(t * 7));
      if (b.age < 1.3) text('!', b.x, b.y - 41, 38, red, 34, true, 'center', 6);
    }
    for (const shot of r.shots) {
      oval(shot.x - shot.vx * 0.018, shot.y - shot.vy * 0.018, 5, 5, pink);
      oval(shot.x, shot.y, 8, 8, gold, ink, 2.5);
    }
    for (const f of r.fx)
      fade(f.time * 3, () => {
        if (f.kind === 'heart' && f.i % 3 === 0) heart(f.x, f.y, 0.68, pink, f.time);
        else star(f.x, f.y, 0.43, [pink, mint, gold][f.i % 3], f.time * 6);
      });
    if (g.home && r.activity === 'sleep') fade(0.16, () => box(0, 0, W, H, 2, plum));
  });
}
