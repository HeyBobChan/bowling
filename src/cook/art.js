// Marker drawings based on drawings/cook-restaurant.png and cook-house.png.
// Each path uses local ink coordinates so the same cat can run, play and pose on the cover.
export const ink = '#572957',
  berry = '#933355',
  pink = '#ed5680',
  light = '#ffacc1',
  paper = '#fffaf0',
  plum = '#773d88',
  gold = '#ffcb4d',
  mint = '#7cdbcb',
  red = '#dd375e';
export const PI = Math.PI;
export let c;
export function use(ctx) {
  c = ctx;
  c.lineCap = 'round';
  c.lineJoin = 'round';
}
const paths = new Map();
export function draw(shape, fill, stroke = ink, w = 4) {
  if (typeof shape === 'string') {
    if (!paths.has(shape)) paths.set(shape, new Path2D(shape));
    shape = paths.get(shape);
  }
  if (fill) {
    c.fillStyle = fill;
    c.fill(shape);
  }
  if (stroke && w) {
    c.lineWidth = w;
    c.strokeStyle = stroke;
    c.stroke(shape);
  }
}
export function line(shape, col = ink, w = 4) {
  draw(shape, null, col, w);
}
export function at(x, y, scale, angle, fn, sy = scale) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, sy);
  fn();
  c.restore();
}
export function fade(alpha, fn) {
  c.save();
  c.globalAlpha *= Math.max(0, Math.min(alpha, 1));
  fn();
  c.restore();
}
export function oval(x, y, rx, ry, fill, stroke = null, w = 3, a = 0) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, a, 0, PI * 2);
  draw(p, fill, stroke, w);
}
export function box(x, y, w, h, r, fill, stroke = null, l = 3) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  draw(p, fill, stroke, l);
}
export function text(s, x, y, size, col = ink, max = 1000, bold = false, align = 'center', outline = 0) {
  const rtl = /[א-ת]/.test(s);
  c.save();
  c.translate(x, y);
  c.font =
    (rtl
      ? '600 ' + size * 0.85 + 'px "Playpen Sans Hebrew"'
      : bold
        ? '700 ' + size + 'px Kalam'
        : '400 ' + size + 'px "Patrick Hand"') + ', "Comic Sans MS", sans-serif';
  c.direction = rtl ? 'rtl' : 'ltr';
  c.textAlign = align;
  c.textBaseline = 'middle';
  const dy = bold && !rtl ? size * 0.09 : 0;
  if (outline) {
    c.lineWidth = outline;
    c.strokeStyle = paper;
    c.strokeText(s, 0, dy, max);
  }
  c.fillStyle = col;
  c.fillText(s, 0, dy, max);
  c.restore();
}
export function star(x, y, s = 1, col = gold, a = 0) {
  at(x, y, s, a, () => draw('M-1 -18 Q2 -3 14 -2 Q3 2 1 17 Q-2 3 -15 2 Q-2 -2 -1 -18Z', col, ink, 2.6));
}
export function heart(x, y, s = 1, col = pink, a = 0) {
  at(x, y, s, a, () => draw('M0 11 C-2 8 -19 -2 -11 -10 Q-6 -15 0 -7 C9 -20 23 -5 0 11Z', col, ink, 2.5));
}
export function rays(x, y, scale = 1, a = 0, col = pink) {
  at(x, y, scale, a, () => line('M4 -15 L18 -31 M12 -4 L39 -10 M10 9 L29 16', col, 6));
}
export function arrow(x, y, angle, scale, col = plum) {
  at(x, y, scale, angle, () => line('M-55 -22 Q-51 6 -3 1 M-18 -9 L-2 1 L-19 11', col, 3.5));
}
export function donut(x, y, s = 1, a = 0, icing = pink) {
  at(x, y, s, a, () => {
    draw(
      'M-44 0 C-44 -54 36 -62 45 -8 C55 47 -25 67 -41 20 Q-44 11 -44 0Z M-12 -1 C-12 17 14 13 11 -3 C8 -17 -10 -19 -12 -1Z',
      '#f6ad53',
      ink,
      5
    );
    line('M-35 16 Q-16 51 23 30', '#df7c42', 4);
    draw(
      'M-41 0 C-42 -30 -17 -46 6 -43 Q37 -42 43 -12 Q48 4 40 8 C31 12 39 24 28 23 C16 21 21 38 8 34 C-1 28 -10 46 -17 30 C-18 21 -37 24 -32 13 Q-43 12 -41 0Z M-13 -3 C-14 14 12 18 13 -3 C14 -19 -11 -21 -13 -3Z',
      icing,
      ink,
      3.4
    );
    line('M-32 -15 Q-29 -24 -21 -28', '#ffdae0', 4);
    const colors = [gold, paper, mint, '#94408a', paper];
    [
      [-22, -16, 0.2],
      [-11, -30, 0.65],
      [7, -33, -0.2],
      [21, -21, 0.45],
      [29, -6, 0.9],
      [22, 11, -0.8],
      [6, 22, 0.55],
      [-9, 23, -0.4],
      [-22, 12, -1],
      [-30, -3, 0.93],
      [3, -24, -0.83],
      [31, -16, -0.6],
      [-16, 3, 0.72],
    ].forEach(([a, b, t], i) => {
      at(a, b, 1, t, () => line('M-3 0 L3 0', colors[i % 5], 4.3));
    });
  });
}
export function burger(x, y, s = 1, a = 0) {
  at(x, y, s, a, () => {
    draw('M-55 13 C-61 48 -32 46 -2 47 Q58 51 56 13Z', '#ed9947', ink, 5.4);
    line('M-44 31 Q-26 39 -7 36', '#ffd27a', 4.5);
    draw('M-55 3 C-67 11 -59 30 -42 29 Q-15 33 43 27 C63 26 66 7 53 0Z', '#924438', ink, 5.2);
    draw('M-54 1 L-31 12 L-12 8 L12 22 L28 9 L54 2 L54 -9 L-54 -6Z', gold, ink, 4);
    draw(
      'M-52 -13 C-69 -7 -65 8 -53 4 C-38 -4 -42 12 -27 5 Q-18 -2 -6 3 C9 14 14 -4 26 3 C40 12 44 -2 53 2 C67 7 65 -11 55 -14Z',
      '#99ce50',
      ink,
      4.6
    );
    draw('M-56 -12 Q-52 -28 -34 -26 L45 -25 Q71 -16 53 -8 Q34 -3 -2 -8 Q-39 -2 -56 -12Z', '#fa6250', ink, 4);
    draw(
      'M-57 -19 C-57 -66 46 -80 57 -22 Q61 -13 48 -13 Q12 -15 -48 -13 Q-59 -12 -57 -19Z',
      '#f8b252',
      ink,
      5.5
    );
    line('M-46 -25 Q-33 -47 -9 -47', '#ffdc8b', 5);
    for (const [x, y, t] of [
      [-35, -27, -0.48],
      [-18, -38, -0.2],
      [-10, -26, 0.62],
      [7, -42, 0.44],
      [20, -29, -0.63],
      [36, -25, 0.48],
    ])
      oval(x, y, 4.7, 2.4, '#fff6cb', '#cc743b', 0.8, t);
  });
}
export function cat(x, y, s = 1, t = 0, running = false, dir = 1, col = ink, big = false) {
  const step = running ? Math.sin(t * 14) : 0;
  at(
    x,
    y,
    dir * s,
    0,
    () => {
      const w = big ? 4.3 : 5;
      // The square body, two peaked ears, four little tube feet and curling tail.
      at(-34, -34, 1, Math.sin(t * 4) * 0.18, () => {
        line('M0 8 C-26 -1 -3 -35 -26 -36 C-38 -37 -40 -22 -31 -23', col, 12);
        line('M0 8 C-26 -1 -3 -35 -26 -36 C-38 -37 -40 -22 -31 -23', light, 5);
      });
      for (const [i, dx] of [-29, -10, 8, 25].entries()) {
        at(dx, -19, 1, (i % 2 ? 1 : -1) * step * 0.63, () =>
          draw('M-5 -7 Q-9 19 -1 18 Q8 21 5 9 L6 -6', i % 2 ? paper : light, col, w)
        );
      }
      draw('M-37 -20 Q-43 -46 -29 -45 Q-3 -49 29 -45 L32 -17 Q6 -13 -33 -16Z', paper, col, w);
      line('M-25 -41 L-24 -34 M-14 -43 L-12 -37 M-3 -42 L-3 -34', pink, 5);
      at(22, -56, 1, 0.04 + step * 0.06, () => {
        draw(
          'M-22 -5 L-25 -29 Q-24 -34 -8 -20 Q-2 -22 7 -20 Q26 -37 24 -25 L22 -7 Q30 22 0 22 Q-32 23 -22 -5Z',
          paper,
          col,
          w
        );
        line('M-17 -19 L-14 -16 M17 -19 L14 -15', pink, 3.6);
        const blink = t % 4.5 > 4.35;
        for (const i of [-1, 1]) {
          oval(10 * i, -3, 2.5, blink ? 0.8 : 3.8, col);
          oval(i * 16, 4, 4, 2, light);
          at(i * 20, 5, i, 0, () => line('M0 0 L13 -4 M1 4 L11 6', col, 2.6), 1);
        }
        line('M-6 5 Q-4 11 0 5 Q4 11 7 5 M-2 1 L2 1 L0 3 Z', col, 2.8);
      });
      if (big) {
        line('M7 -34 Q24 -29 37 -35', pink, 5);
        oval(24, -30, 4, 4, gold, ink, 1.8);
      }
    },
    s
  );
}
export function hat(x, y, s = 1, a = 0) {
  at(x, y, s, a, () => {
    draw(
      'M-27 17 L-27 2 C-52 1 -50 -32 -24 -28 C-24 -54 16 -58 22 -31 C53 -38 55 1 29 1 L29 20 Q2 25 -27 17Z',
      paper,
      ink,
      4
    );
    line('M-26 8 Q-3 13 28 9 M-14 8 L-15 -3 M13 9 L16 -4', ink, 3);
    line('M-22 14 L12 16', '#ffb7be', 3);
  });
}
export function chef(x, y, t, p, gun, aim, carry) {
  const step = p.walking ? Math.sin(t * 16) : 0;
  oval(x, y, 23, 5, '#94345324');
  at(x, y - 3 * Math.abs(step), 0.78, 0, () => {
    for (const side of [-1, 1]) {
      at(side * 5, -24, 1, side * step * 0.65, () => line('M0 0 L0 20 L6 20', ink, 5));
    }
    draw('M-8 -45 L-16 -20 Q4 -15 17 -21 L9 -44Z', pink, ink, 4);
    line('M-5 -31 L5 -31', paper, 3);
    at(0, -54, 1, 0.05 * step, () => {
      oval(0, 0, 19, 18, paper, ink, 4);
      for (const dir of [-1, 1]) {
        oval(dir * 7 + p.face * 2, 0, 1.8, 2.5, ink);
        oval(dir * 12, 5, 3, 2, light);
      }
      line('M-4 6 Q1 11 7 5', ink, 2.7);
      hat(-1, -16, 0.54, -0.07);
    });
    at(0, -35, p.face, 0, () => line('M-12 -3 L-21 6 M10 -3 L23 2', ink, 4.6), 1);
    if (gun > 0)
      at(0, -26, 1, aim, () => {
        line('M0 0 L27 0', ink, 5);
        box(17, -8, 28, 13, 3, mint, ink, 3);
        box(35, -10, 9, 17, 3, gold, ink, 3);
        box(22, -2, 9, 13, 2, pink, ink, 3);
      });
    if (carry) donut(-p.face * 25, -41, 0.38, 0.16);
  });
}
const heads = [
  'M-32 -7 C-30 -40 29 -39 32 -7 C38 33 -18 46 -32 7Z',
  'M-28 -5 Q-18 -40 12 -31 C42 -24 29 26 7 30 Q-33 33 -28 -5Z',
  'M-29 5 C-39 -28 -5 -42 17 -25 C49 -8 24 31 -3 30 Q-25 29 -29 5Z',
  'M-25 -10 Q-15 -42 12 -29 C43 -10 26 33 0 30 Q-30 25 -25 -10Z',
  'M-34 -8 Q-24 -41 2 -31 Q35 -32 34 -1 Q34 32 3 34 Q-33 31 -34 -8Z',
  'M-24 -10 Q-8 -39 14 -26 Q34 -12 19 17 Q12 34 -9 26 Q-29 13 -24 -10Z',
];
export function customer(x, y, i, t, mood) {
  const w = [0.96, 0.73, 0.8, 0.64, 1.05, 0.62][i],
    h = [38, 38, 35, 52, 42, 53][i];
  const col = mood === 'angry' ? red : pink;
  at(x, y, 1, 0, () => {
    const a = Math.sin(2 * t + i) * 0.055;
    line('M-14 0 L0 -17 L15 0', col, 5);
    at(0, -16, 1, a, () => {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-2, 14 - h);
      c.strokeStyle = col;
      c.lineWidth = 5;
      c.stroke();
      at(0, 24 - h, 1, mood === 'happy' ? -0.82 : 0.14, () => line('M-18 8 L0 -2 L18 6', col, 5));
      if (mood === 'happy') donut(-15, 35 - h, 0.34, -0.18);
      at(-2, 17 - h - 30 * w, w, a + 0.03 * i - 0.1, () => {
        draw(heads[i], paper, col, 5.7);
        oval(-11, -6, 3.2, 3.1, col);
        oval(10, -5, 3.6, 3.1, col);
        if (mood === 'angry') line('M-14 -16 L-7 -12 M6 -12 L14 -16 M-14 17 Q0 2 13 15', col, 4.7);
        else line(i % 2 ? 'M-12 8 Q0 19 13 6' : 'M-18 5 Q0 24 18 5', col, 4.8);
        if (mood === 'happy') heart(22, -41, 0.85);
      });
    });
  });
}
