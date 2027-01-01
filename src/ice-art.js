// Marker paths from drawings/ice-chase.png. Only the ice turns sideways on a
// wide screen. The two red figures stand upright on either version of the page.
const ink = '#064b59', red = '#ed3155', paper = '#fff9e9', teal = '#068392', gold = '#ffcd3c';
const tau = 2 * Math.PI;

function line(c, path, color, width, fill) {
  const p = typeof path === 'string' ? new Path2D(path) : path;
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (width) { c.strokeStyle = color; c.lineWidth = width; c.stroke(p); }
}
function oval(c, x, y, w, h, color, width, fill, angle = 0) {
  const p = new Path2D();
  p.ellipse(x, y, w, h, angle, 0, tau);
  line(c, p, color, width, fill);
}
function points(coords) {
  const path = new Path2D();
  for (let i = 0; i < coords.length; i += 2) path.lineTo(coords[i], coords[i + 1]);
  return path;
}

// The fans, loops and crossing diagonals are in the photo's coordinate system.
const strokes = [
  [190,518,384,511,217,511,447,491,305,513,454,507,206,520,398,502,234,524,413,515,213,513,429,521,337,499,201,512,445,495,256,521,399,509],
  [202,677,197,543,190,657,226,514,199,695,207,573,206,663,230,547,217,682,247,520,219,662,260,538,237,653,266,543,248,660,271,541,267,679,277,565,261,621,259,725],
  [208,699,212,966,212,726,186,897,204,704,181,959,212,718,190,981,228,745,211,1032,239,805,230,986,238,766,247,927,265,699,264,916,275,789,260,962],
  [266,699,296,925,275,687,317,887,297,763,290,799,335,900,322,685,334,587,342,694,360,591,337,670,358,614,355,702,368,634,391,710],
  [441,491,414,686,433,518,416,721,465,512,452,682,472,511,482,605,463,531,482,686,487,581,503,821,475,599,521,856,483,693,517,954],
  [397,684,476,914,439,617,509,861,454,684,552,943,497,729,562,955,517,713,560,978,524,806,579,1076],
  [211,668,326,690,222,661,307,684,399,720,275,687,410,738,261,683,409,731,301,711,419,768,321,728,415,773,270,710,433,791,269,733,409,767,287,729,457,820,274,735,438,828,288,767,471,805,278,762],
  [239,823,470,804,276,795,471,814,279,821,467,827,279,842,469,821,288,879,477,850,281,864,486,870,279,886,468,878,273,923,467,901,239,961,475,875,249,1010,460,915],
  [208,1190,268,917,198,1142,314,861,202,1203,333,844,226,1116,381,808,216,1126,377,822,203,1153,409,815,243,1079,418,810,237,1104,396,880,279,1101,432,851,305,1054],
  [239,1006,520,614,289,980,495,636,267,953,471,683,335,879,492,649,364,892,493,688,394,844,461,728],
  [247,1008,568,965,254,1058,534,986,244,1043,554,971,308,984,600,952,387,947,559,941,347,958,524,954,358,1040,591,1028,276,1101,581,1041,300,1099,571,1074,217,1163,589,1082,297,1177,566,1123,326,1170,544,1147,303,1174,561,1154],
  [518,940,559,1161,547,1004,565,1151,569,984,554,1114,561,986,576,1113,565,973,584,1114,578,984,591,1096,556,1097,583,1089],
];

// Paint once per resize. Multiple translucent passes leave stripes and darker
// overlaps. Keep contrast strongest near the perimeter so the rope stays legible.
export function iceSheet(w, h, scale) {
  const sheet = document.createElement('canvas');
  sheet.width = Math.ceil(w * scale);
  sheet.height = Math.ceil(h * scale);
  const c = sheet.getContext('2d');
  c.scale(scale, scale);
  c.lineJoin = c.lineCap = 'round';
  if (w > h) { c.transform(0, -1, 1, 0, 0, h); [w, h] = [h, w]; }
  const border = new Path2D();
  border.moveTo(-5, 3);
  border.bezierCurveTo(w * .26, 6, w * .76, -10, w - 2, 2);
  border.quadraticCurveTo(w - 5, h * .51, w + 5, h - 4);
  border.bezierCurveTo(w * .71, h - 6, w * .29, h + 5, 2, h - 1);
  border.quadraticCurveTo(-8, h * .55, 3, -5);
  c.translate(w * .04, h * .034);
  c.scale(.92, .932);
  line(c, border, red, 5, '#c9f2f2');
  // Sides of the original rink spread out towards the bottom of the page.
  const map = (x, y) => {
    const t = (y - 490) / 705;
    return [(x - 180 - 20 * t) / (298 + 122 * t) * w, t * h];
  };
  c.save();
  c.clip(border);
  for (const stroke of strokes) {
    const p = new Path2D();
    for (let i = 0; i < stroke.length; i += 2) p.lineTo(...map(stroke[i], stroke[i + 1]));
    line(c, p, '#009ea80f', 13);
    line(c, p, '#007e927b', 4);
    c.save();
    c.translate(1.6, -1.4);
    line(c, p, '#00748259', 1.2);
    c.restore();
  }
  c.save();
  c.scale(w, h);
  const wash = c.createRadialGradient(.5, .5, .16, .5, .5, .65);
  wash.addColorStop(0, '#e7fcfbb9');
  wash.addColorStop(.54, '#dff9f896');
  wash.addColorStop(1, '#c0ebf40a');
  c.fillStyle = wash;
  c.fillRect(-.05, -.05, 1.1, 1.1);
  c.restore();
  c.restore();
  line(c, border, '#f14266', 5);
  line(c, points([-2,-4,w*.6,3,w+3,-3,w-3,h*.62,w+1,h+2,w*.44,h-3,-10,h+3,3,h*.62,-1,-10]), '#ff5487bf', 2.3);
  line(c, points([w-27,h,w+3,h-5,w-9,h-9,w-6,h,w,h-19,w+1,h+5]), '#ea3764af', 3);
  line(c, points([w*.84,2,w*.94,-4,w*.77,1,w*.86,6]), '#f8396da6', 2.5);
  line(c, points([-2,h*.78,-7,h*.62,3,h*.71,-4,h*.45]), '#0175828c', 2);
  return sheet;
}

export function glint(c, x, y, size, color = '#fff') {
  c.save();
  c.translate(x, y);
  c.scale(size / 15, size / 15);
  line(c, 'M0 -17Q2 -2 13 0Q1 2 0 18Q-2 2 -12 0Q-2 -2 0 -17Z', color === gold ? ink : '#319caa', 2, color);
  c.restore();
}

export function flake(c, x, y, size, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size / 20, size / 20);
  for (let i = 0; i < 6; i++) {
    line(c, 'M0 0L1 20M-5 15L1 10 6 15', ink, 6);
    line(c, 'M0 0L1 20M-5 15L1 10 6 15', '#fff', 3);
    c.rotate(tau / 6);
  }
  c.restore();
}

// The child's thick teal outline, paper showing through, then a red felt-tip
// centre. Ink the whole silhouette in layers so elbows don't get dark seams.
function marker(c, path, width, color = red) {
  const p = new Path2D(path);
  line(c, p, ink, width + 5);
  line(c, p, paper, width + 1.6);
  line(c, p, color, width);
}

export function loop(c, x, y, rx, ry, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const p = new Path2D();
  p.moveTo(0, ry);
  p.bezierCurveTo(-1.2 * rx, .72 * ry, -1.45 * rx, -ry, -.05 * rx, -ry);
  p.bezierCurveTo(1.36 * rx, -ry, 1.18 * rx, .7 * ry, -.12 * rx, ry);
  marker(c, p, 3.6);
  oval(c, 0, ry, 4, 3.1, ink, 2, red);
  c.restore();
}

// Local origin is the middle of the torso. Each foot pushes out in turn.
export function skater(c, { x, y, face, stride, glide, boy, aim = 0, kick = 0, frozen = false, hand, caught = false, startled = false, fire = false, jet = 0, t }) {
  c.save();
  c.translate(x, y);
  c.scale(face, 1);
  const shadow = boy ? 48 : 55;
  const color = frozen ? '#129fc6' : red;
  const wave = Math.sin(stride) * glide;
  const bob = Math.abs(wave) * 3 + Math.sin(t * 4) * 1.1;
  oval(c, 0, shadow, 34, 5, null, 0, '#00758638');
  line(c, points([-39,shadow+1,20,shadow-3,-28,shadow+4,32,shadow+1]), '#17778666', 1.6);
  if (glide > .15) {
    line(c, 'M-96 42Q-66 46 -28 44M-80 51L-10 50M-63 54L-31 54', '#fff', 2.3);
    line(c, 'M-69 47L-32 46M-52 52L-29 51', '#288f9d', 1.2);
  }
  c.translate(0, -bob);
  if (caught) c.rotate(-.19 + .1 * Math.sin(t * 27));
  const foot = shadow + bob - 5;
  const body = new Path2D();
  for (const side of [-1, 1]) {
    const bend = caught ? .55 + .45 * Math.sin(t * 22) * side : Math.max(0, wave * side);
    const fx = side * (13 + wave * 9) - bend * 13;
    const fy = foot - bend * 10;
    body.moveTo(-1, 12);
    body.quadraticCurveTo(side * 6 + 5, 24, fx, fy - 2);
    body.lineTo(fx + 4, fy - 1);
    line(c, points([fx-5,fy+4,fx+9,fy+4,fx+12,fy+1]), ink, 2.5);
  }
  body.moveTo(0, 16);
  body.quadraticCurveTo(-2, 2, 1, -17);
  body.moveTo(1, -4);
  body.quadraticCurveTo(-12, -3, -23, boy ? -1 - wave * 4 : -8);
  body.lineTo(-24, boy ? -4 - wave * 4 : -11);
  if (boy) {
    body.moveTo(0, -4);
    body.lineTo(12, 1);
    body.lineTo(22 - kick, -5);
  } else {
    body.moveTo(0, -5);
    body.lineTo(14, -7);
    body.lineTo(hand?.x ?? 27, hand ? hand.y + bob : -24);
  }
  marker(c, body, 7, color);
  line(c, 'M1 11L-1 -13M-21 -5L-3 -4', '#ffafab99', 1.4);
  if (boy) {
    c.save();
    c.translate(16 - kick, -6);
    c.rotate(aim);
    if (fire) burner(c, jet);
    else {
      const gun = 'M-2 -5L24 -7Q30 -6 27 4L12 5L10 14L2 14L3 4L-2 4Z';
      line(c, gun, ink, 6.5, paper);
      line(c, gun, red, 3.3, '#fc7580');
      line(c, 'M4 0L22 -2M5 10L6 4', '#d4274c', 2.2);
      oval(c, 26, -1, 3, 5, ink, 2, '#71f5ff');
    }
    c.restore();
  } else if (!hand) {
    const turn = Math.sin(t * 5);
    marker(c, 'M27 -23Q31 -28 29 -32', 4, color);
    loop(c, 34 + turn * 3, -46, 13 + turn * 3, 16, .3 + turn * .32);
    line(c, 'M51 -59Q56 -51 54 -43M48 -64L52 -61', ink, 1.7);
  }

  c.translate(1 + wave * 2, boy ? -30 : -37);
  c.rotate(boy ? -.09 : .07);
  const head = boy
    ? 'M-5 19Q-24 17 -15 -4Q-10 -21 0 -20Q15 -21 16 2Q16 22 -5 19Z'
    : 'M-2 23Q-13 24 -12 4Q-13 -22 1 -21Q14 -21 13 5Q13 24 -2 23Z';
  line(c, head, ink, 10, paper);
  line(c, head, paper, 4.5);
  line(c, head, color, 3.5);
  if (frozen || caught || startled) {
    oval(c, 2, 8, 3.4, 4, color, 2.7);
    line(c, 'M-7 -7L-1 -1M-7 -1L-1 -7M5 -7L11 -1M5 -1L11 -7', color, 2);
  } else {
    oval(c, -3, -4, 2, 2.7, null, 0, color);
    oval(c, 7, -4, 2, 2.5, null, 0, color);
    line(c, boy ? 'M-4 4Q-1 14 8 5' : 'M-4 10Q0 3 7 8M-7 -11L-2 -9M5 -9L9 -12', color, 2.8);
  }
  c.restore();
}

export function frozenBlock(c, x, y, t) {
  c.save();
  c.translate(x, y);
  line(c, 'M-31 -60L16 -68 41 -47 39 47 25 59 -36 57 -45 36Z', '#09788f', 3.5, '#65dafe66');
  line(c, 'M-31 -60L-21 -44 39 -47M-21 -44L-23 43 25 59M-34 -19L-37 21M9 -53L-5 -51M25 38L34 13', 'white', 3.2);
  flake(c, 2, 5, 16, t);
  glint(c, 36, -42, 10 + Math.sin(t * 9) * 3);
  c.restore();
}

// A torn-paper edge and an ink outline keep the signs readable on the ice.
const heart = new Path2D('M0 27C-12 20 -34 2 -26 -16Q-15 -32 0 -15Q16 -32 26 -15C33 0 16 17 0 27Z');
const flame = new Path2D('M-3 -28Q16 -17 13 -4L21 -10C35 23 3 31 -12 22Q-31 13 -17 -11L-13 -2Q-3 -12 -3 -28Z');
export function token(c, p, kind, t, fraction = 1) {
  c.save();
  c.translate(p.x, p.y);
  oval(c, 0, 31, 25, 4, null, 0, '#096d8138');
  c.translate(0, Math.sin(t * 4) * 3);
  const bad = kind === 'minus';
  if (bad) {
    const arc = new Path2D();
    arc.arc(0, 0, 37, -Math.PI / 2, tau * fraction - Math.PI / 2);
    line(c, arc, paper, 8);
    line(c, arc, '#852658', 4);
    c.rotate(.15 * Math.sin(t * 10));
  } else c.rotate(-.09 + .07 * Math.sin(t * 3));
  const path = kind === 'fuel' ? flame : heart;
  line(c, path, '#fffdf4', 11);
  line(c, path, ink, 4.5, kind === 'fuel' ? '#ff6323' : bad ? '#c01b52' : '#05ab7e');
  if (kind === 'fuel') {
    line(c, 'M-5 21Q-17 14 -7 0L-5 7Q4 -2 3 -11Q23 12 8 21Z', '#ffb30c', 3, '#ffe958');
    line(c, 'M-22 -20L-25 -26M16 -20L20 -27M-12 -29L-12 -36', '#e54a1b', 3.5);
  } else {
    line(c, 'M-21 -10Q-19 -17 -13 -17', '#ffffff95', 3);
    const glyph = bad ? 'M-9 -10L9 9M9 -10L-9 9' : 'M-11 -1L11 -1M0 -12V10';
    line(c, glyph, bad ? '#77133d' : '#047264', 10);
    line(c, glyph, '#fff', 6.5);
  }
  if (!bad) glint(c, 27, -20, 7 + 2 * Math.sin(5 * t), gold);
  c.restore();
}

export function impact(c, p, height) {
  const u = 1 - p.life / .85;
  c.save();
  c.translate(p.x, p.y + (p.y < height * .23 ? 1 : -1) * (74 + 42 * u));
  c.rotate(-.12);
  c.globalAlpha = Math.min(1, p.life * 4);
  const k = 1 + .24 * Math.sin(Math.min(1, u * 3) * Math.PI);
  c.scale(k, k);
  c.font = '900 34px Arial';
  c.textAlign = 'center';
  c.direction = 'ltr';
  const good = p.kind === 'plus', label = good ? '+1' : '−1';
  c.strokeStyle = paper;
  c.lineWidth = 8;
  c.strokeText(label, -9, 10);
  c.fillStyle = good ? '#008460' : '#c3174d';
  c.fillText(label, -9, 10);
  c.translate(27, -2);
  c.scale(.48,.48);
  line(c, heart, paper, 12);
  line(c, heart, ink, 4, good ? '#05ab7e' : red);
  c.restore();
}

function burner(c, active) {
  line(c, 'M-4 -8L14 -8L15 -4L28 -5L32 -10L37 -10L37 9L32 9L29 5L11 5L8 15L1 14L1 7L-4 6Z', ink, 4, '#ff9526');
  line(c, 'M2 -6V4M8 -6V4M20 0L33 0', '#ffda49', 3);
  line(c, 'M25 -5L25 5M29 -5L29 5', ink, 2);
  c.translate(39, 0);
  if (!active) {
    line(c, 'M0 -3L8 -5L6 0L12 2Q5 7 0 3Z', '#e5481b', 2, gold);
  }
}

export function fireStream(c, boy, aim, t, reach) {
  c.save();
  c.translate(boy.x, boy.y - 7);
  c.scale(boy.face, 1);
  c.translate(16, 0);
  c.rotate(aim);
  c.translate(36, 0);
  // Offset waves travelling out from the nozzle break up the edges of the jet.
  const len = reach - 52;
  for (let layer = 0; layer < 3; layer++) {
    const path = new Path2D();
    const length = len * (1 - layer * .21);
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 32; i++) {
        const f = side === -1 ? i / 32 : 1 - i / 32;
        const a = f * 21 - t * 22 + layer + side;
        const radius = (5 + 34 * f) * (1 - layer * .24) * Math.min(1, (1 - f) * 4.5);
        const wave = Math.sin(a) * .27 + Math.cos(a * 2.3) * .23;
        path.lineTo(f * length + radius * .5 * Math.sin(2 * a), side * radius * (1 + wave) + Math.sin(f * 11 - t * 15) * 5 * f);
      }
    }
    path.closePath();
    line(c, path, '#c13e20', layer ? 0 : 3, ['#ff5724','#ffb21c','#fff593'][layer]);
  }
  for (let i = 0; i < 13; i++) {
    const f = (t * 1.75 + i * .641) % 1;
    const y = (i % 2 ? 1 : -1) * (10 + f * (28 + i * 2));
    line(c, points([f * len, y, f * len + 6, y - 2]), i % 3 ? '#fc711c' : '#ffd332', 3);
  }
  c.restore();
}

function braid(c, path, width = 4) {
  marker(c, path, width, '#ea3156');
  c.save();
  c.setLineDash([3, 10]);
  line(c, path, '#ffcf76', width * .55);
  c.restore();
}

// Draw the far half before the skaters and return the near half to draw after
// them. The knot on the man's side of the ellipse anchors the trailing rope.
export function lasso(c, man, boy, target, phase, u, radius) {
  const mix = (a,b,f) => a + (b-a) * f;
  const smooth = v => {
    v = Math.max(0, Math.min(1, v));
    return v * v * (3 - 2 * v);
  };
  const dir = man.face;
  const winding = phase === 'windup', caught = phase === 'caught';
  const pull = caught ? Math.sin(Math.PI * smooth((u - .22) / .57)) : 0;
  const lift = winding ? 1 : phase === 'flight' ? 1 - smooth(u * 4) : 0;
  const hand = { x: 27 - 9 * pull - lift * 5, y: -6 - lift * 26 - pull * 4 };
  const hx = man.x + hand.x * dir, hy = man.y + hand.y;
  let x, y, rx, ry, slack, tight = 0;
  if (winding) {
    const spin = u * tau * 2;
    x = man.x + dir * (24 + Math.cos(spin) * 16);
    y = man.y - 82 + Math.sin(spin) * 6;
    rx = 21 + 27 * smooth(u);
    ry = 10 + 5 * Math.sin(spin) + 5 * u;
    slack = 3;
    for (const sign of [-1, 1]) {
      const arc = new Path2D();
      const start = spin + sign * Math.PI / 2;
      arc.ellipse(x, y, rx + 11, ry + 6, 0, start, start + 1.27);
      line(c, arc, ink, 2);
    }
  } else if (caught) {
    tight = smooth(u / .24);
    x = mix(target.x, boy.x, tight);
    y = mix(target.y, boy.y + 4, tight);
    rx = mix(radius, 27 - 4 * pull, tight);
    ry = mix(radius, 10 - 2 * pull, tight);
    slack = 8 + 25 * (1 - tight) + 22 * smooth((u - .75) * 4);
  } else {
    const throwing = phase === 'flight';
    const f = throwing ? u : 1 - smooth(u);
    const release = !throwing && target.released;
    x = mix(man.x + dir * (throwing ? 40 : 32), target.x, f);
    y = mix(man.y - (throwing ? 82 : 28), target.y + (release ? 4 : 0), f) - Math.sin(f * Math.PI) * (throwing ? 65 : 24);
    rx = mix(throwing ? 48 : 12, release ? 27 : radius, f);
    ry = mix(throwing ? 15 : 14, release ? 10 : radius, f * f);
    slack = 33 * f + Math.sin(f * Math.PI) * 34;
    if (throwing) oval(c, x, mix(man.y, target.y, f) + 41, rx * .8, 6, null, 0, '#096d8126');
  }
  const knot = x - dir * rx;
  const tail = new Path2D();
  tail.moveTo(hx, hy);
  tail.bezierCurveTo(mix(hx,knot,.34), hy + slack, mix(hx,knot,.72), y + slack, knot, y);
  if (!winding) braid(c, tail);
  const half = front => {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : tau);
    braid(c, p);
  };
  half(false);
  return { hand, front() {
    if (winding) braid(c, tail);
    half(true);
    oval(c, knot, y, 5, 5, ink, 2.5, gold);
    if (tight > .6) {
      c.save();
      c.globalAlpha = (tight - .6) / .4;
      const wrap = new Path2D();
      wrap.moveTo(knot, y);
      wrap.quadraticCurveTo(x, y - 5, x + dir * rx, y + 7);
      braid(c, wrap, 3);
      for (const side of [-1, 1]) {
        glint(c, x + side * (35 + 6 * Math.sin(u * 18)), y - 26 - 9 * Math.cos(u * 17 + side), 9, gold);
      }
      c.restore();
    }
  }};
}
