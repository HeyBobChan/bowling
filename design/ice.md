# Ice Chase — מרדף על הקרח

[The kids' drawing](../drawings/ice-chase.png) shows a smiling boy with a gun
and a taller man with a lasso. The pink line surrounds a whole rink of teal
marker strokes. You play the boy. The chase stays on the ice.

**Move, glide, dodge, shoot.** Push with the arrows or WASD, then let go to
coast. Carve a turn when the pink target appears. Space fires an ice shot
toward the man. On a touchscreen drag to skate and tap the fire button.

**Chase, predict, throw.** The man skates toward the boy and leads his throw
in the direction the boy is gliding. Once the circle appears, the landing spot
is fixed. A hit before release interrupts the throw. A loop already in the air
still lands. If caught, the boy loses a heart as the lasso tightens and pulls
him a short distance. He can skate again as the man reels in the rope.

**Things on the ice**

- A red heart with an X chases the boy for six seconds. The ring around it
  shows the time left. It disappears on contact and costs one heart unless
  the boy is still recovering from a hit. The first chase starts five seconds
  into the round. Another starts every fifteen seconds.
- A green plus heart travels near the man. It restores one missing heart,
  up to three. A new heart appears ten seconds after collection.
- Pick up the flame for ten seconds of flamethrower use. Hold fire for a
  continuous short-range jet that pushes the man back. The countdown shows
  when the ice gun will return. A new flame appears nine seconds later.

**Round rules.** Stay free for 60 seconds. Losing the last heart ends the
round. Each hit counts toward your personal best. The ice gun takes time to
recharge. The man throws more often as time runs out. Pausing stops all clocks.

Tune ROUND, RELOAD, FREEZE, RADIUS, WINDUP, SNARE, MINUS_TIME, FIRE_TIME and
REACH in src/ice.js. Playwright tests live in tests/ice.spec.js.
