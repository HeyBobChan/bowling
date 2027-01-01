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
  hat,
  rays,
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
import { room } from './rooms.js';
import { GOAL, LIVES } from './game.js';
import { isMuted } from '../kit/audio.js';

const deep = '#69336e',
  dark = '#462143',
  sky = '#80c7cc';
const realPaper = '#fffbef';
function pencil(x, y, s, a, color) {
  at(x, y, s, a, () => {
    c.shadowColor = '#563b6266';
    c.shadowBlur = 8;
    c.shadowOffsetY = 6;
    box(-21, -24, 42, 290, 5, color, '#503456', 3);
    c.shadowColor = 'transparent';
    draw('M-21 17 L20 17 L20 -26 L0 -91 L-21 -26Z', '#f9d69e', '#503456', 3);
    draw('M-7 -67 L0 -92 L7 -67Z', ink, ink, 2);
    draw('M-21 230 L-21 -25 Q-15 -33 -8 -21 Q0 -31 8 -22 Q15 -33 20 -25 L20 231Z', color, ink, 2.5);
    line('M-10 -17 L-10 228', '#fff7e987', 7);
    line('M14 -16 L14 225', '#44204645', 9);
    box(-22, 213, 44, 23, 2, '#c0eee1', ink, 3);
    line('M-19 222 L19 222', '#73949e', 2);
  });
}
export function notebook(width, h, single, extent) {
  const n = single ? 1 : 2;
  const outside = extent - width / 2;
  if (!single && outside > 62) {
    pencil(-51, 512, 1, 0.19, '#fa7392');
    pencil(width + 72, 91, 0.95, -0.27, '#ffc74e');
    pencil(width + 74, 534, 1, 0.25, '#ab8edc');
    at(-82, 147, 1, -0.32, () => {
      oval(0, 0, 36, 36, '#5d476132');
      draw('M-23 -11 L9 -42 L45 -8 L8 23Z', light, ink, 3);
      draw('M-23 -11 L8 21 L-18 45 L-48 14Z', paper, ink, 3);
    });
  }
  c.save();
  c.shadowColor = '#35204150';
  c.shadowOffsetX = 3;
  c.shadowOffsetY = 12;
  c.shadowBlur = 20;
  box(-9, -8, width + 18, h + 27, 27, '#903d79', ink, 3);
  c.restore();
  for (const i of [10, 6, 3]) box(-i * 0.44, i * 0.47, width + i, h + i * 0.65, 25, '#f4e3d0', '#c7b4a5', 1.5);
  for (let i = 0; i < n; i++)
    at(i * 620, 0, 1, 0, () => {
      box(0, 0, 620, h, 20, realPaper, '#bfae9b', 1.5);
      c.save();
      c.beginPath();
      c.roundRect(0, 0, 620, h, 20);
      c.clip();
      for (let y = 35; y < h; y += 35) {
        c.fillStyle = '#aecbd38a';
        c.fillRect(0, y, 620, 1.45);
      }
      const m = i === 0 ? 40 : 39;
      c.fillStyle = '#ff76914c';
      c.fillRect(m, 0, 2, h);
      c.fillRect(m + 5, 0, 1.3, h);
      const grad = c.createLinearGradient(0, 0, 620, 0);
      grad.addColorStop(0, i === 1 ? '#52275340' : '#ad61440a');
      grad.addColorStop(0.09, '#fff9e900');
      grad.addColorStop(0.91, '#fff9e900');
      grad.addColorStop(1, i === 0 && !single ? '#52275332' : '#ad614409');
      c.fillStyle = grad;
      c.fillRect(0, 0, 620, h);
      c.restore();
    });
  if (!single) {
    for (let y = 40; y < h - 15; y += 46) {
      at(620, y, 1, 0, () => {
        for (const e of [-18, 18]) {
          oval(e, 0, 7.8, 8, '#f7dfc4');
          oval(e, 1, 6.4, 6.8, '#4e344d');
        }
        line('M-18 4 Q-2 -4 19 5', '#50365537', 9);
        line('M-18 1 Q-3 -11 18 1', '#422e49', 8);
        line('M-17 -1 Q-4 -11 17 -1', '#e4d9ef', 3.2);
      });
    }
  }
}
function outlined(path, width) {
  at(4, 7, 1, 0, () => line(path, gold, width + 3));
  line(path, paper, width + 6);
  line(path, ink, width);
}
function logo(t) {
  at(305, 157, 1, -0.061, () => {
    // Hand-lettered title. Two frosted donuts stand in for the two O's.
    outlined(
      'M-190 -43 Q-191 -21 -196 26 M-193 -45 C-130 -65 -138 -8 -190 -9 Q-161 5 -143 28 M-125 -14 C-134 52 -88 22 -90 -14 L-90 27 M-37 -11 C-60 -28 -91 3 -55 7 C-24 13 -49 41 -71 22 M-12 -45 L-16 29 C-13 -20 28 -30 21 16 L21 29 M44 -12 L43 28 M45 -36 L46 -36 M69 -14 L67 30 C69 -17 113 -37 106 18 L106 29 M166 -10 C131 -34 107 20 140 25 Q162 28 167 -15 C165 15 182 63 133 49',
      17
    );
    at(-7, 92, 1, 0, () => {
      outlined(
        'M-98 -29 C-136 -67 -191 12 -151 37 Q-126 52 -99 28 M120 -53 L115 43 M119 13 L157 -24 M128 6 L164 46',
        23
      );
      donut(-44, 3, 1.12, -0.14 + 0.05 * Math.sin(t * 2), pink);
      donut(62, 4, 1.08, 0.13 - 0.05 * Math.sin(t * 2), mint);
    });
    hat(-195, -65, 0.89, -0.36);
    star(211, -23, 1.07, gold, 0.15);
    star(197, 4, 0.58, pink);
    rays(-200, 91, -0.78, 0.38);
    line('M-154 162 Q4 149 170 160 M-84 172 Q21 162 113 169', pink, 7);
  });
}
function chase(t) {
  at(302, 477, 1, -0.051, () => {
    const jump = Math.sin(t * 6) * 4;
    line('M-225 -25 L-183 -23 M-242 -3 L-195 -3 M-224 16 L-184 14', pink, 5);
    oval(-109, 53, 63, 7, '#dd977e40');
    oval(139, 58, 72, 7, '#dd977e40');
    burger(-112, -2 + jump, 1.13, 0.13 + Math.cos(6 * t) * 0.046);
    line('M-28 -15 Q-15 -22 -1 -13 M-14 3 L17 4 M-19 20 L-2 19', plum, 4);
    cat(156, 54 - jump, 1.58, t, true, 1, ink, true);
    rays(234, -72, 0.77, -0.48, plum);
    star(-30, -60, 0.73, gold, 0.18);
    star(69, 45, 0.71, gold, 0.1);
    heart(120, -92, 0.95, pink, -0.21);
  });
}
function bigButton(cx, y, label, key, button, t, w = 350) {
  const hover = button(key, label, cx - w / 2, y - 42, w, 84);
  at(
    cx,
    y + (hover ? -4 : 0),
    w / 350,
    -0.025,
    () => {
      const shape =
        'M-169 -9 Q-168 -38 -138 -38 Q-25 -43 139 -39 Q174 -38 173 2 Q173 39 138 38 Q-29 42 -140 37 Q-171 37 -169 -9Z';
      at(1, 7, 1, 0, () => draw(shape, ink, ink, 5));
      draw(shape, hover ? '#ff89a4' : '#ff7295', dark, 5);
      line('M-143 -26 Q-94 -30 -47 -28 M-130 25 L-80 27', '#ffadc0', 4);
      draw('M-121 -15 L-121 14 L-99 0Z', paper, dark, 3.5);
      text(label, 18, 2, 39, dark, 218, true);
      rays(185, 0, 0.72, 0, plum);
      rays(-181, 1, -0.67, 0.05, plum);
    },
    1
  );
}
function cover(t, L, button) {
  logo(t);
  chase(t);
  text(L('Make donuts. Protect your cat!', 'מכינים דונאטס ומגינים על החתול!'), 310, 584, 35, ink, 490, true);
  text(
    L('20 lives. Beat the alien burger 20 times!', '20 חיים. עצרו את ההמבורגר החייזרי 20 פעמים!'),
    310,
    627,
    30,
    deep,
    495
  );
  bigButton(310, 709, L('Start cooking', 'מתחילים'), 'start', button, t);
  text(L('or press Enter', 'או לחצו על Enter'), 309, 784, 23, '#916589', 420);
}

export function utilities(width, playing, L, button) {
  function tab(x, id, label, paint) {
    const over = button(id, label, x - 28, 2, 56, 59);
    at(x, over ? 33 : 26, 1, 0, () => {
      draw(
        'M-22 -39 L22 -39 L22 22 L0 14 L-22 22Z',
        id === 'sound' ? mint : id === 'lang' ? gold : light,
        ink,
        2.4
      );
      at(0, -6, 1, 0, paint);
    });
  }
  tab(width - 45, 'sound', isMuted() ? L('Sound on', 'הפעלת קול') : L('Mute', 'השתקה'), () => {
    draw('M-14 -4 H-9 L-3 -10 V10 L-9 4 H-14Z', ink, ink, 2);
    line(isMuted() ? 'M3 -5 L12 5 M3 5 L12 -5' : 'M3 -5 Q8 0 3 5 M8 -9 Q17 1 8 9', ink, 3);
  });
  tab(width - 99, 'lang', L('עברית', 'English'), () => text(L('עב', 'EN'), 0, 0, 19, ink, 35, true));
  if (playing)
    tab(62, 'pause', L('Pause or resume', 'הפסקה או המשך'), () => line('M-5 -8 L-5 8 M5 -8 L5 8', ink, 6));
}
function heading(title, y = 57, size = 46) {
  at(310, y, 1, -0.035, () => {
    text(title, 0, 1, size, red, 315, true);
    line('M-91 28 Q20 20 112 25', pink, 4);
    star(-180, -4, 0.76);
    star(170, 10, 0.59, gold, 0.23);
  });
}
function keycap(x, y, label, wide = false) {
  const w = wide ? 82 : 46;
  at(x, y, 1, -0.035, () => {
    box(-w / 2, -20, w, 44, 10, light, ink, 3);
    box(-w / 2, -23, w, 42, 10, paper, ink, 2.8);
    text(label, 0, 0, wide ? 23 : 26, ink, w - 5, true);
  });
}
function action(x, y, key, label, id, button, col = null, w = 239) {
  const over = button(id, label, x - w / 2, y - 31, w, 62);
  at(x, y, 1, -0.01, () => {
    if (col || over) {
      box(-w / 2, -30, w, 62, 18, ink);
      box(-w / 2, -33, w, 60, 18, over ? '#ffda88' : col, ink, 3);
    }
    const wide = key.length > 2;
    keycap(-w / 2 + (wide ? 51 : 36), -2, key, wide);
    text(label, wide ? 43 : 27, 0, 27, ink, w - (wide ? 106 : 82), true);
  });
}
function scores(g, L) {
  const s = g.shop;
  at(93, 157, 1, 0, () => {
    burger(12, 0, 0.55, -0.09);
    text(L('Burgers beaten', 'ניצחונות'), 197, -4, 32, ink, 230, true);
    text(s.defeats + ' / ' + GOAL, 396, -3, 37, plum, 121, true);
    for (let i = 0; i < GOAL; i++) {
      const x = 1 + i * 22.6;
      oval(x, 52, 8.3, 8.3, i < s.defeats ? pink : paper, i < s.defeats ? ink : '#bc8ba6', 2.4);
      if (i < s.defeats) at(x, 52, 0.55, 0, () => line('M-7 1 L-1 6 L9 -6', paper, 4));
    }
    donut(12, 116, 0.52, 0.21);
    text(L('Served', 'הוגשו'), 92, 116, 27, ink, 89, true);
    text(String(s.served), 173, 116, 33, plum, 64, true);
    line('M219 96 L217 134', light, 3);
    heart(261, 116, g.r.hurt > 0 ? 1.95 : 1.56, red, -0.13);
    text(L('Lives', 'חיים'), 329, 116, 27, ink, 72, true);
    text(String(g.lives), 409, 116, 37, g.r.hurt > 0 || g.lives <= 5 ? red : plum, 65, true);
  });
}
function controlPage(g, t, L, button) {
  heading(L('Rushing Cook', 'הטבח הזריז'), 64, 43);
  scores(g, L);
  if (!g.home) {
    action(181, 370, 'E', g.donut ? L('Serve', 'להגיש') : L('Make donut', 'להכין'), 'KeyE', button, '#96ead8');
    action(442, 370, 'K', L('Shoot', 'לירות'), 'KeyK', button, '#ff9cb4');
    text(L('Move with the arrow keys or tap the page.', 'זוזו בחצים או געו בדף.'), 310, 449, 27, deep, 488);
    text(
      L('Tap a customer to hand them a donut.', 'געו בלקוח כדי לתת לו דונאט.'),
      310,
      486,
      27,
      deep,
      486
    );
  } else {
    action(181, 370, '1', L('Rest', 'לנוח'), 'rest', button, '#ffd796');
    action(442, 370, '2', L('Cook', 'לבשל'), 'bake', button, '#96ead8');
    action(181, 460, '3', L('Sleep', 'לישון'), 'sleep', button, '#dfb4ea');
    action(442, 460, '4', L('Play', 'לשחק'), 'play', button, '#ff9cb4');
  }
  action(181, 560, 'Q', L('Turn', 'לסובב'), 'KeyQ', button);
  action(442, 560, 'Space', L('Recipe', 'מתכון'), 'Space', button);
  action(181, 637, 'A', L('House', 'הביתה'), 'KeyA', button, g.home ? '#ffedb1' : null);
  action(442, 637, 'B', L('Restaurant', 'מסעדה'), 'KeyB', button, g.home ? null : '#ffedb1');
  if (g.home) {
    action(181, 735, 'K', L('Shoot', 'לירות'), 'KeyK', button, '#ff9cb4');
    text(L('Customers can wait!', 'הלקוחות מחכים!'), 441, 735, 25, deep, 229, true);
    return;
  }
  at(314, 735, 1, -0.022, () => {
    draw('M-235 -39 L235 -42 L239 36 L-232 43Z', '#fff0b7', null);
    cat(-173, 26, 0.63, t, false, 1, ink);
    text(
      g.r.burger
        ? L('Shoot the burger near your cat!', 'ירו בהמבורגר שליד החתול!')
        : L('The recipe is in my tummy!', 'המתכון בבטן שלי!'),
      47,
      1,
      26,
      ink,
      341,
      true
    );
  });
}
function recipe(g, t, L, button) {
  heading(L('Secret recipe', 'המתכון הסודי'));
  cat(305, 344, 2.49, t, false, 1, ink, true);
  oval(284, 268, 48, 43, '#ffedf5', ink, 3);
  donut(284, 268, 0.67, 0.28);
  star(109, 213, 1.2);
  star(478, 293, 1);
  heart(262, 151, 1.28, pink, -0.26);
  text(L('Safe in my tummy!', 'שמור בבטן שלי!'), 309, 397, 36, ink, 460, true);
  for (const [i, label] of [
    L('Put dough in the machine.', 'הכניסו בצק למכונה.'),
    L('Pop! Out comes a donut.', 'הופ! יוצא דונאט.'),
    L('Tap or walk up to a customer.', 'געו בלקוח או גשו אליו.'),
  ].entries()) {
    oval(115, 479 + i * 59, 20, 20, [light, mint, gold][i], ink, 3);
    text(String(i + 1), 115, 480 + i * 59, 25, ink, 32, true);
    text(label, 346, 480 + i * 59, 30, deep, 378);
  }
  bigButton(310, 710, L('Close recipe', 'סגירה'), 'Space', button, t);
}
function result(g, t, L, button, best) {
  const won = g.mode === 'won',
    s = g.shop;
  const lost = g.mode === 'lost';
  heading(
    won ? L('You won!', 'ניצחתם!') : lost ? L('Out of lives', 'נגמרו החיים') : L('Paused', 'הפסקה'),
    78,
    55
  );
  if (won) {
    cat(309, 370, 2.11, t, true, 1, ink, true);
    hat(352, 187, 1.27, 0.18);
    for (let i = 0; i < 14; i++)
      star(
        310 + 225 * Math.cos(i * 2.4),
        167 + ((i * 79) % 220),
        0.45 + (i % 3) / 4,
        [mint, gold, pink][i % 3],
        i + t * 0.4
      );
    text(L('The recipe is safe!', 'המתכון בטוח!'), 310, 439, 40, deep, 475, true);
    text(L('20 burgers beaten', '20 ניצחונות על ההמבורגר'), 310, 505, 32, ink, 476);
    text(L('Donuts served', 'דונאטס שהוגשו') + '  ' + s.served, 310, 551, 32, ink, 470);
    text(L('Best', 'שיא') + '  ' + best, 310, 605, 29, plum, 440, true);
  } else if (lost) {
    cat(310, 348, 2.05, t, false, 1, ink, true);
    heart(303, 148, 1.52, pink, -0.12);
    text(L('Give it another go!', 'בואו ננסה שוב!'), 310, 420, 38, deep, 480, true);
    text(L('Burgers beaten', 'ניצחונות') + '  ' + s.defeats + '/' + GOAL, 310, 496, 32, ink, 474);
    text(L('Donuts served', 'דונאטס שהוגשו') + '  ' + s.served, 310, 546, 31, ink, 474);
    text(
      L('Tap the burger or press K to save your cat.', 'געו בהמבורגר או לחצו על K כדי להגן על החתול.'),
      310,
      609,
      26,
      deep,
      486
    );
  } else {
    donut(310, 294, 2.33, t * 0.36);
    star(145, 247);
    star(465, 363);
    text(
      L('If the burger tags your cat, you lose a life.', 'כל נגיעה של ההמבורגר בחתול עולה בלב אחד.'),
      310,
      451,
      32,
      ink,
      492,
      true
    );
    text(
      L('Tap the burger or press K to shoot.', 'געו בהמבורגר או לחצו על K כדי לירות.'),
      310,
      510,
      29,
      ink,
      494
    );
    text(L('Beat it 20 times to win!', 'עצרו אותו 20 פעמים כדי לנצח!'), 310, 569, 29, ink, 486);
  }
  bigButton(
    310,
    703,
    won || lost ? L('Play again', 'שוב') : L('Resume', 'המשך'),
    won || lost ? 'start' : 'pause',
    button,
    t
  );
}
function hint(g, L) {
  if (g.mode === 'won') return L('20 / 20  •  Nice shooting!', '20 / 20  •  כל הכבוד!');
  if (g.mode === 'lost') return L('Play again with ' + LIVES + ' lives.', 'התחילו מחדש עם 20 חיים.');
  const r = g.r;
  if (r.hurt > 0) return L('The burger touched your cat!  −1 life', 'ההמבורגר נגע בחתול! איבדתם לב');
  if (r.burger && r.noticeTime > 0 && r.notice === 'closer')
    return L('Get closer or let it come to you!', 'התקרבו או חכו שיתקרב!');
  if (r.burger) return L('Tap the burger or press K to shoot!', 'געו בהמבורגר או לחצו על K כדי לירות!');
  if (r.activity)
    return {
      sleep: L('Zzz…', 'זזז…'),
      rest: L('Taking a break…', 'קצת מנוחה…'),
      play: L('Chase the yarn!', 'תפוס את הצמר!'),
      bake: L('Dough in…', 'בצק נכנס…'),
    }[r.activity];
  if (r.noticeTime > 0)
    return {
      need: L('Make a donut at the machine first.', 'קודם הכינו דונאט במכונה.'),
      served: L('Yum! +1 donut served', 'טעים! עוד דונאט הוגש'),
      empty: L('New customers coming soon!', 'עוד לקוחות בדרך!'),
      emptyTable: L('Try a table with a customer.', 'נסו שולחן עם לקוח.'),
      pending: g.home
        ? L('Finish the donut in the restaurant.', 'סיימו להכין את הדונאט במסעדה.')
        : L('Finish the donut at home.', 'סיימו להכין את הדונאט בבית.'),
      soon: L('Your cat is safe for now.', 'החתול בטוח בינתיים.'),
      hit: L('Got it!  ', 'פגיעה!  ') + g.shop.defeats + '/' + GOAL,
      happy: L('Happy cat, happy cook!', 'חתול שמח, טבח שמח!'),
      packed: L('Donut ready for the restaurant!', 'דונאט מוכן למסעדה!'),
      carrying: L('You already have a donut.', 'יש לכם דונאט.'),
      deliver: L('Pop! Take it to a customer.', 'הופ! הגישו ללקוח.'),
    }[r.notice];
  if (g.home) return L('Rest, cook, sleep or play with your cat.', 'נוחו, בשלו, לכו לישון או שחקו עם החתול.');
  return g.donut
    ? L('Tap or walk up to a customer.', 'געו בלקוח או גשו אליו.')
    : L('Put dough in the donut machine.', 'הכניסו בצק למכונת הדונאטס.');
}
function mobile(g, L, button) {
  const s = g.shop;
  burger(127, 49, 0.35);
  text(s.defeats + '/' + GOAL, 193, 49, 29, ink, 78, true);
  donut(273, 47, 0.43);
  text(String(s.served), 326, 50, 30, ink, 58, true);
  heart(400, 49, g.r.hurt > 0 ? 1.65 : 1.37, red, -0.13);
  text(String(g.lives), 449, 50, 32, g.r.hurt > 0 || g.lives <= 5 ? red : ink, 52, true);
  const commands = g.home
    ? [
        ['KeyB', L('Back', 'חזרה')],
        ['rest', L('Rest', 'לנוח')],
        ['bake', L('Cook', 'לבשל')],
        ['sleep', L('Sleep', 'לישון')],
        ['play', L('Play', 'לשחק')],
        ['KeyK', L('Shoot', 'לירות')],
      ]
    : [
        ['KeyA', L('House', 'בית')],
        ['KeyE', g.donut ? L('Serve', 'להגיש') : L('Make', 'להכין')],
        ['KeyK', L('Shoot', 'לירות')],
      ];
  commands.push(['KeyQ', L('Turn', 'לסובב')], ['Space', L('Recipe', 'מתכון')]);
  const w = 582 / commands.length;
  commands.forEach(([id, label], i) => {
    const x = 19 + w * i;
    button(id, label, x, 811, w, 83);
    box(x + 4, 820, w - 8, 66, 15, ink);
    box(
      x + 4,
      815,
      w - 8,
      65,
      15,
      id === 'KeyK' ? '#ff9cb4' : ['#ffe5a2', mint, light, '#e4cafa', '#ffe5a2'][i % 5],
      ink,
      3
    );
    text(label, x + w / 2, 852, 26, ink, w - 16, true);
  });
}
export function paint(g, t, single, L, button, best) {
  const playing = g.mode === 'play',
    coverMode = g.mode === 'intro';
  if (!single || !playing) {
    if (coverMode) cover(t, L, button);
    else if (g.mode === 'recipe') recipe(g, t, L, button);
    else if (playing) controlPage(g, t, L, button);
    else result(g, t, L, button, best);
  }
  if (!single || playing)
    at(single ? 0 : 620, 0, 1, 0, () => {
      if (single) mobile(g, L, button);
      else heading(g.home ? L('house', 'בית') : L('restaurant', 'מסעדה'), 46, 43);
      room(g, t, coverMode, L);
      if (!coverMode) text(hint(g, L), 310, 776, 26, ink, 522, true);
      else {
        star(246, 779, 0.46, gold);
        heart(309, 778, 0.6, pink, 0.14);
        star(366, 779, 0.46, gold);
      }
    });
  utilities(single ? 620 : 1240, playing || g.mode === 'pause', L, button);
}
