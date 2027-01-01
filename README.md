# 🎳⚽🦖🥊🎿🤸🦎⛸️🍩👁️ המשחקייה של ב׳3 (The Marker Games)

The game roster is at `/` (index.html), with original artwork and links to every game.

Eleven games designed by kids, drawn with markers or pencil, and brought to life. Every
game is a page of the same little kit: cel-shaded "marker on paper" rendering, one
keyboard or a touch pad, one or two players, and a headless test that drives it.

| Game | Page | The kid's rule |
|---|---|---|
| 🎳 **כדור באולינג בורח** (Bowling Escape) | `/bowling` | The world only moves when the ball moves. Every strike is worth ten, the crowd of monsters keeps growing the longer you roll, and the lane twists and turns forever. |
| ⚽ **פנדלים בנגיחה** (Header Penalties) | `/pendel` | Read the keeper's lean, head the lob into the corner he isn't. Five kicks a round; two players can take turns as keeper. |
| 🦖 **דינו במבוך** (Dino Maze) | `/dino` | Eat fifteen little dinos in an endless maze, dodge the dragon's flame, find the exit before the dragons get angry. |
| 🥊 **חתול ביער** (Punch Game) | `/punch` | Stretch-punch the whole forest, dash out of trouble, survive wave after wave. A second cat can join. |
| 🎿 **רוקרוק בשלג** (Kelpie Downhill) | `/ski` | Our real dog, as a 3D model, skis an endless mountain that gets harder zone by zone: follow the groomed lane through the gates (a streak multiplies them), grab the bones, jump the fallen logs, launch off kickers and spin. Three bones, and a golden one now and then. |
| 🤸 **קופצים מעל הרעים** (Jump Over the Bad Guys) | `/jump` | Pick one of three box characters, walk both ways and jump over the bad guys who want to eat you — flipping feet, head, feet, head. Climb the green towers; the cute one double-jumps, the scary one slams down with a roar, the regular one glides on its wing. Once in a while the monster king stomps in and blocks the way: dodge his hands, then climb his sleeping hand and arm and bounce off his head to get over him. A 2D canvas game, not three.js. |
| 🐾 **שחור לבן ביפו** (Jaffa Hop) | `/jaffa` | A black-and-white dog hops along Jerusalem Boulevard in Jaffa, dodging Wolt delivery riders and youths on electric scooters. Collect bones (+10) and rice bags (+50 and five seconds of protection), shelter in ficus plazas, and beat your best score. Original Arabic-inspired music and a completely black-and-white pencil streetscape using the actual characters from the drawing. |
| 🦎 **הזיקית בורחת** (Chameleon Escape) | `/zikit` | By Gabriel and Michaela. A chameleon runs through a forest from a monster that tries to step on it — and it has one heart. She marks the ground with a red scribble and drops on it; she lands where you are going, so a runner has to stop. Jump the wave her landing makes and the poop she throws off her head, and shoot your tongue at the bugs she shakes out of the trees. The chameleon, the monster (in ten moving pieces), the trees and the bug are all cut straight out of the drawing. A 2D canvas game. |
| ⛸️ **מרדף על הקרח** (Ice Chase) | `/ice` | Skate away from the man with the lasso. Dodge the loop and the X-heart for 60 seconds. Grab a plus heart near the man to heal, or swap your ice gun for a flamethrower for ten seconds. |
| 🍩 **הטבח הזריז** (Rushing Cook) | `/cook` | Serve donuts while an alien burger chases the cat that swallowed your recipe. Stop the burger 20 times to win. You have 20 lives. Customers wait while you're home, but the burger can visit there too. |
| 👁️ **העיניים המפלצתיות** (Monster Eyes) | `/eyes` | Pick one of two box monsters and fight the monster eyes in the forest. An eye aims a dashed line at you, locks it into a red stripe, then fires its laser. Number 1 is really strong: her horns ram an eye so hard it flies off like a billiard ball and sends the eyes it hits flying too. Number 2 hypnotizes: a hypnotized eye changes sides and shoots its friends. A laser stops at the first eye in its way. Collect the gold glitter for a super. Five waves, a giant eye at the end, then a harder round. A 2D canvas game, not three.js. |

The drawings the games were built from are in [`drawings/`](drawings/README.md); the
one-page design sheets ("verb sheets") are in [`design/`](design/README.md).

## Chana’s birthday game

**חיים בצבע** is at `/chana` (https://matanbob.com/kids/chana). It is hidden: the lobby and the "more games" links leave it out, so it opens only from its link or a QR code. A host creates a room on the main screen; guests sort 52 works on their phones, submit, then review the correct exhibition dates and names together. See [event setup and scoring](design/chana-birthday.md). It shares the existing Railway PostgreSQL service.

## Claude’s page

**אברא כדברא** is at `/abra`. It is the one page here that no child drew: asked to add something of
its own, Claude had no markers, only words. You write a Hebrew word on a notebook line and it
comes alive above the line, built entirely from the letters of its own name: a dog of כ ל ב, a
sea of ים, a rainbow whose bands are written in the names of their colours. 473 nouns, a little
grammar (`שלושה כלבים כחולים`), words that change the whole world (`לילה`, `גשם`, `לרקוד`), and any
word the page does not know, a child's name for instance, gets up and walks as itself. See the
[design sheet](design/abra.md).

## Run it

```bash
npm install
npm run dev
```

`npm run build` builds all pages into `dist/`. `npm run build:artifacts` builds each game
as a single self-contained HTML fragment in `artifacts/`, ready to publish (cross-links
then point at the published artifact URLs in `games.json`). `npm test` runs the headless
balance checks in Chrome.

`npm run test:site` checks the production roster, every game entry point, return
links and asset references after a build. The roster content lives in each game's
`lobby` field in `games.json` and is rendered to static HTML by Vite.

Performance regressions also exercise the real renderer: skiing caps its drawing
buffer at 2× pixel density, including rotation and display changes. The forest
game reuses its six fighter models across waves and restarts so graphics memory
and outline bookkeeping stay bounded; match state and physics bodies still reset.

## Controls

- **Jaffa Hop:** arrows/WASD move one tile; Space hops forward; swipe, tap, or use the direction buttons on touch screens. P/Escape pauses; M toggles sound. Three collisions end a run, with brief protection after each hit.
- **Chameleon Escape:** arrows or A/D run; Space, Enter or ↑ jumps; Shift shoots the tongue. Touch: stick, ⤒ and 👅.
- **One player:** arrows or WASD to move · **Space** = the action (shoot / head / punch) ·
  **Shift** = dash (punch game) · Enter or Space starts and restarts.
- **Rushing Cook:** arrows move, E makes or serves a donut, K fires, Q turns, Space shows the recipe, A goes home and B returns. Tap the scene or the actions on the page. Press Esc to pause. Switch English and Hebrew with the bookmark.
- **Monster Eyes:** arrows or WASD move, Space attacks (hold it to keep attacking), Shift dashes through a laser. A mouse click attacks towards the pointer. Esc or P pauses.
- **Two players** (penalties, punch): player 1 = arrows + Enter + right Shift, player 2 =
  WASD + Space + left Shift.
- **Touch:** drag on the left half of the screen to move, tap the buttons on the right.
- 🔊 in the corner mutes everything, and remembers.

## How it's built

- `games.json` — the one list of games: page, title, colour, published artifact URL. The
  Vite config, the "more games" links on every intro card and the artifact build all read
  it, so adding a game touches one file plus its own page and source. `"hidden": true`
  keeps a game's page built and reachable by its address but out of the lobby and the
  "more games" links.
- Addresses have no `.html` suffix. Each game is still its own HTML file (`page` in
  `games.json`); the server resolves `/chana` to `chana.html`, and `src/kit/clean-url.js`
  shortens an older `.html` link in the address bar without a reload. Links between
  games are relative, so they also work under matanbob.com/kids/.
- `src/kit/` — the shared engine:
  - `app.js` renderer, scene, lights, marker outlines (three's `OutlineEffect`) and the
    frame loop; `?sim` in the URL stops the loop so tests can step it by hand
  - `toon.js` cached cel materials, per-material outline tints, blob shadows, hull
    outlines for instanced props, hand-drawn textures, wobble
  - `input.js` one- or two-player keyboard maps, edge-triggered actions, touch pad
  - `hud.js` badges, the centre flash, overlays, manifest links, best scores, mute
  - `audio.js` beeps, noise bursts, a master mute and a tiny generative music box
  - `juice.js` hitstop, camera shake, floating score numbers, squash-and-stretch
- `src/characters/` — the punch game's fighters, each built from its drawing.
- `src/main.js`, `pendel.js`, `dino.js`, `punch.js` — one file per game; `src/track.js` is
  the bowling game's endless winding lane (straights and bends, lane coordinates, the
  brown edge-line ribbons).
- `src/jump.js` + `src/jump-art.js` — the jump game, a Canvas 2D side-scroller
  whose marker art (wobbly boxes, scribble fills, line boil, the pencil-scribble background) is
  drawn in code from the five `drawings/jump-game-*` pages; it uses the kit's HUD, input and audio
  but not `app.js`/three.js.
- `src/ice.js` + `src/ice-art.js` — the Canvas 2D ice chase. The rink follows marker strokes from
  `drawings/ice-chase.png`. See `design/ice.md` for the lasso timing and controls.
- `src/cook.js` + `src/cook/` — Rushing Cook's Canvas 2D notebook, room simulation and hand-drawn art. The game uses the shared audio kit, local fonts and the same simulation hook as the other games.
- `src/eyes.js` + `src/eyes-sim.js` + `src/eyes-art.js` — Monster Eyes, a Canvas 2D arena. The rules
  (waves, lasers, the ram's billiards, hypnosis, glitter) are a module with no DOM in it,
  `eyes-sim.js`: the page feeds it the controls and it hands back events, which `eyes.js` turns
  into sound, hitstop, shake and pen effects. `eyes-art.js` draws the page's own look in code —
  thin black pen, light green, gold glitter — from `drawings/eyes-monsters.webp`. See `design/eyes.md`.
- `src/ski.js` — the ski game; Babylon.js (`@babylonjs/core`) instead of three.js because the dog
  model (`src/assets/dog.glb`, see `design/ski.md`) was exported for Babylon, but it uses the kit's
  HUD, input, audio and `?sim` hook like every other page.
- `src/jaffa.js`, `jaffa-world.js`, `jaffa-sketch.js`, `jaffa-motion.js`, and `jaffa-music.js` — the Jaffa game: grid hopping, bounded procedural street scenery, original-drawing dog/rider cutouts, animated pencil legs and wheels, and monochrome rendering, and an original synthesized Hijaz-inspired melody and drum rhythm. Its responsive HTML/CSS interface shares the kit's sound effects and mute preference. `?sim` exposes `window.__jaffa` for gameplay and resource checks.
- `src/zikit.js` + `src/zikit-rig.json` + `src/assets/zikit/` — the chameleon game, the other 2D page. Its sprites are
  not drawn in code: `scripts/zikit-cutouts.py` cuts the chameleon, the monster's ten pieces, the four trees and the
  bug out of the four `drawings/zikit-*` photographs and writes three small atlases and the rig (where each piece
  sits and hinges). `design/zikit-parts.webp` shows the page beside every piece. It uses the kit's HUD, input and audio.
- `src/abra.js` + `src/abra/` — אברא כדברא: a WebGL2 page that draws nothing but letters. `glyphs.js` is the
  font atlas and the instanced renderer, `shapes.js` turns a silhouette into a calligram, `world.js` keeps
  the letters alive on springs, `lexicon.js` + `words-data.js` read what a child writes, and `sound.js` gives
  every letter a note. It shares the kit's mute switch and `?sim` hook (`window.__abra`), not three.js.
  `npm run test:abra-lexicon` checks the spelling rules and the dictionary on their own.
- `tests/` — Playwright specs that load each page with `?sim`, drive
  `window.__<game>.step(dt)` and assert the balance rules from the design sheets.

## Publish flow

### Railway website

Bowling has a shared top-ten leaderboard with optional three-letter names in
Hebrew or English. The web service serves the games and a small score API, backed
by Railway PostgreSQL. See [leaderboard setup and behavior](design/leaderboard.md)
for local development, API checks, database configuration, and limitations.

The live website is https://bowling-escape-production.up.railway.app, also served
through https://matanbob.com/kids/. The release branch is `main` in
[`HeyBobChan/bowling`](https://github.com/HeyBobChan/bowling). Upstream game development
continues in [`BobYeger/bowling`](https://github.com/BobYeger/bowling).

In the current local checkout, `origin` points to BobYeger's repository and `fork`
points to HeyBobChan's. To bring in upstream changes, start with a clean checkout,
fetch both remotes, create a new task branch from `fork/main`, and merge
`origin/main`. Keep local changes on their own branch or back them up first.

```bash
git fetch --all
git switch -c codex/sync-games-upstream fork/main
git merge origin/main
npm test -- --workers=1
npm run build
npm run test:site
git push -u fork HEAD
```

Use a fresh task branch name for each sync. Open a pull request targeting
`HeyBobChan/bowling:main` and merge it with a merge commit to preserve upstream
history. This keeps later syncs from presenting already-integrated commits again.

Railway currently receives CLI source uploads; a GitHub push alone does not
publish. Deploy a clean source archive of the tested, merged `fork/main` commit
to project `39d512ee-cd58-40ae-a335-494cb54b2caf`, service
`76d27ee0-de6b-4d82-88ac-0980721a2a24`, production environment
`0b5a2b7c-93e8-491c-9e57-4daefa1e5958`. Verify the deployment reaches `SUCCESS`
and check the roster, games and return links through `/kids/` afterward.

### Standalone artifacts

`npm run build:artifacts -- <id>` writes `artifacts/<id>.html`; publish it with the
Artifact tool using the `artifact` URL from `games.json` to keep the same link.

## Also in this repository

[`trumpagotchi/`](trumpagotchi/README.md) is a separate, self-contained project: a parody
virtual pet with its own page, tests, server and Dockerfile. It is not one of the kids'
games: it is not in `games.json`, the Vite build does not include it, and the games site
does not serve it.

## Credits

אברא כדברא uses [Twemoji](https://github.com/twitter/twemoji) graphics (© Twitter / X Corp and contributors,
CC-BY 4.0) as hidden silhouettes, and the fonts Playpen Sans Hebrew and Fredoka (SIL Open Font License 1.1;
licence texts in `src/abra/fonts/`).

🤖 Built with [Claude Code](https://claude.com/claude-code)
