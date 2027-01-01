# Rushing Cook

[Restaurant](../drawings/cook-restaurant.png) · [House](../drawings/cook-house.png) · [Original rules](../drawings/cook-rules-1.png) · [More rules](../drawings/cook-rules-2.png)

You're the new cook at a donut restaurant. Your cat swallowed the secret recipe. Now an alien that looks just like a normal hamburger is chasing your cat.

## How to play

- **Make donuts.** Put dough in the machine and out pops a donut. Bring it to a waiting customer. Customers wait 60–90 seconds. They look angry for the last eight seconds, then leave.
- **Protect the cat.** Start with 20 lives. The burger can appear in either room. Each time it touches the cat you lose one life and the burger leaves. Run out of lives and the round ends.
- **Win by beating the burger 20 times.** See how many customers you can serve along the way. Customers leaving won't cost you a win.
- **Visit home anytime.** Rest, cook, sleep or play with the cat. Customers and any chase at the restaurant pause until you come back. Watch for visits at home too.
- **Check the recipe.** You can peek inside the cat's tummy anytime, in either place.

## Controls from the notebook

| Key | Action |
| --- | --- |
| Arrow keys | Move |
| Q | Turn in a circle |
| K | Get the gun |
| Space | See the secret recipe |
| A | Go home |
| B | Return to the restaurant |

## What the drawings tell us

Keep the pink marker on ruled paper, the uneven lines and the purple handwriting. Follow the two floor plans. In the restaurant the six oval tables come in two rows, each with a different smiling stick figure. The cook and the little cat with pointy ears and a curled tail start below the counter. At home, the bed, wardrobe and round cat bed sit across the top, with the bathroom on the left and kitchen on the right. Keep the burger ordinary-looking. Its behavior gives it away.

## Playable version

Press E to put dough into the machine. Press it again to deliver to the customer with the least patience. While carrying a donut, tap a waiting customer to give it to them immediately, or walk into them to hand it over. Tapping or walking up to their table also works. K draws and fires a short-range blaster aimed at the burger. Tap the burger or press K to shoot in either room. A tap on Q turns the view a quarter turn. Hold Q to keep turning. Space and Escape freeze play while the recipe or pause page is open.

At home use 1–4 to rest, cook, sleep and play, or tap the drawing. Bring a donut back with you. The burger first appears after 18–28 seconds of play. Shooting it or losing a life starts a fresh 18–28 second break. The break continues when you change rooms. Try to beat your best number of donuts served in a winning shift.

Stopping every burger takes about 8–9 minutes. Tune `SPEED`, `PATIENCE`, `COOK_TIME`, `RANGE` and `visitDelay` in [game.js](../src/cook/game.js). [Browser tests](../tests/cook.spec.js) cover a win, a loss, restarting, burger visits in both rooms, home activities, freezing time, movement, the recipe, rotation, customer turnover and portrait controls.
