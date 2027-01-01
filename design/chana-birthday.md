# חיים בצבע — חוגגים לחנה

A Hebrew birthday game for phones and a shared host screen, at `/chana`
(`/kids/chana` through matanbob.com; older `.html` links and QR codes still open).
It is hidden (`"hidden": true` in `games.json`): the main game roster and the other
games' "more games" links leave it out, so guests reach it only by its link or QR code.

## Running the birthday

1. Connect a laptop to the TV/projector, open the game and choose **ניהול המשחק במסך הגדול**.
2. Create a room and save the **private host recovery link**. Share the player QR code or player link only.
3. Everyone enters a name on their phone. Confirm the participant list, then start. Joining closes at that point.
4. Each person gets all 52 dated works in an independent shuffle. Hold a painting briefly and drag it into place on a phone, or drag directly with a mouse. The page scrolls near its edges and numbers update during the move. Undo is available. Tap an image for a larger view or **שינוי מיקום** as a keyboard-accessible alternative.
5. Submit the order to lock it, then enter exhibition-name guesses on the next screen. Every painting has copy/paste buttons; guesses remain optional. Submit the names to finish. The host cannot reveal until every active participant has finished both steps. If someone leaves, explicitly remove that unfinished participant.
6. Review 18 exhibitions together. The host advances by buttons or left/right arrows. Phones follow the host. Under the correct exhibition, the main screen shows every guest as a compact card: where they placed its paintings, what they guessed, and ✦ +2 if they named it. The cards flow with the page, so a whole party fits on a TV. Order scores and totals are not shown, or sent to any browser, until the scoreboard. Click a player's name to inspect all 52 submitted positions and guesses. Close spellings are accepted automatically and marked **התאמה קרובה** in the bonus editor, where the host can approve or revoke any bonus.
7. Reveal the scoreboard, then download the JSON results if desired. Rooms remain accessible for seven days. Rehearse with a few phones on the venue's Wi-Fi before the birthday.

No time limit is imposed. Internet is needed to join, sync, submit and follow review.
Drafts also persist on the same phone/browser, so a failed connection does not lose
work. Failed submissions remain retryable and are never presented as successful.

## Dates and scoring

There are 52 works from 18 exhibitions, spanning 1995–2025. These are **exhibition
years**, not invented painting creation dates. Six undated extras are excluded.
The catalogue includes the official Hebrew names and accepted spelling aliases.

Chronology earns 0–100 points: the percentage of correctly ordered definite
earlier/later pairs, rounded to an integer (1,242 pairs). Same-year and overlapping
ranges impose no internal ordering. Each distinct exhibition correctly named earns
2 points, at most 36. Multiple correct guesses within an exhibition earn one bonus.
Niqqud, punctuation, spaces, final-letter forms, Latin letter case and spelling with
or without ו/י are ignored. Beyond that, a name of six letters or more may contain
one typo (a missing, extra, wrong or swapped letter), and two from twelve letters.
Shorter names must match, because one letter makes another word (אמהות / אמנות).
For a title of four words or more, its first three words are enough. Numbers must
agree, so הסתר פנים and הסתר פנים Take 2 never stand in for each other. The host
can correct bonus judgments during shared review. Equal totals share a rank.

## Implementation and hosting

- `chana.html`, `src/chana/`: client UI and locally bundled MIT-licensed QR generator.
- `public/art/chana/`: optimized full-frame WebPs with opaque filenames, about 2.5 MB total.
- `server/chana-catalogue.json`: private answer catalogue and provenance. Never serve it as a static file.
- `server/chana-game.mjs`: authoritative scoring and catalogue filtering.
- `server/chana-api.mjs`: room lifecycle, authentication, save versions and review gating.
- `server/chana-db.mjs` and `chana-router.mjs`: PostgreSQL prepared statements and Express integration.
- `server/schema.sql`: additive `chana_rooms` and `chana_players` tables, using the existing Railway PostgreSQL service. Per-room transaction advisory locks keep concurrent submissions, joins and reveals consistent.

Player/host capabilities are UUIDs stored hashed server-side. Host recovery uses
URL fragments. Tokens never appear in public room responses. No player accounts or
contact details are required. The browser receives no dates, exhibition names or
chronologically ordered catalogue until shared review starts, and no order scores,
totals or ranks until the host opens the results.

The existing `VITE_LEADERBOARD_API_ORIGIN` build setting points writes directly at
Railway because the matanbob.com `/kids/` proxy forwards reads but rejects POSTs.
Requests use `/api/leaderboards/chana`, the prefix permitted by the existing `/kids/` Content Security Policy. The API's explicit origin allowlist is retained. The Chana route supports CORS
preflights with Authorization and PUT, and uses participant-based limits so guests
sharing Wi-Fi do not exhaust the arcade leaderboard's shared-IP limit.

## Validation

Run `TEST_DATABASE_URL=... npm run test:server` against a disposable **UTF-8**
PostgreSQL database. It covers scoring/ties/aliases, close spellings, independent shuffles, authorization,
hidden answers, idempotent create/join/submit, chronology locking before name entry, stale-save protection, custom-domain
CORS and large drafts, removals, review gating, bonus corrections and 40 simulated
concurrent participants, as well as existing arcade leaderboard regression tests.
Run `npm run build` and `npm run test:site` for all eight pages.
Run `npm run test:chana-drag` for RTL drop positions, grid gaps, incomplete rows and scrolling offsets.

Browser rehearsal covers a host and two participants, a 390px phone layout, moving,
undo, image zoom, name guesses, refresh recovery, disconnected submission/retry,
shared review, bonus adjustment, results and export. The 40-participant test is a
server simulation, not a physical-device or venue-network load test.

All artwork is © Chana Goldberg, sourced from https://www.chanagoldberg.com/.

## Navigation and order review

Phone sorting and naming use larger two-column cards. Submitted sequences open as
a full, normally scrolling page. On the host screen, the selected participant
appears beside the correct chronology in 52 paired rows; both columns share the
page scroll. Column headings and the participant selector stay visible. Switching
participants keeps the current scroll position. Correct-order-only viewing and
the participant phone view remain available. The host can open a sequence from a
player's name during review or from the results. Participants can inspect their own sequence. Years and
exhibitions are shown without marking shifted slot numbers as incorrect.

Chronology still compares all definitely ordered pairs (0–100), with ties and
overlapping periods ignored. Moving all three works of the earliest exhibition
to the end scores 88/100: only pairs involving those works are lost. Naming
bonuses remain separate.

During the room, Back normally asks **לצאת מהמשחק?**; **להישאר** is focused. Back
closes an enlarged painting or the order review first. Same-tab exit links also
ask. One history guard is reused after cancel/reload, and removed at results.
Refresh/close uses the browser's own warning where available. Horizontal
overscroll is contained while vertical scrolling and pinch zoom stay available.
Browsers may bypass these safeguards (especially OS edge gestures, long-press
history jumps, or forced closure), so local drafts and visibility-change saves
remain the recovery mechanism. Test physical iPhone/Android gestures at the venue.

Run `npm run test:chana-navigation` for cancellation, real exit, direct-entry
fallback, modal dismissal, reload, results cleanup, and link handling.

## Second game: the quiz

A quiz for after the timeline game, on the same page: **משחק שני: החידון** on the
start page, or `/chana?quiz` (`?quiz&host` for the big screen). The host opens a quiz
room; guests scan its QR code or type its seven-digit code. Each question is on the
big screen, everyone answers on their phone, and the host reveals the answer: the
right option lights up, the names under each option show who picked it, and each
phone shows its own points. Guests may join late and may change an answer until the
reveal. There is no time limit and no speed bonus.

Rounds (in `server/chana-quiz.json`, with the source of every question):
**מי אמר?** (her words, critics on her, and famous people), **מאיפה השם?** (where her
exhibition titles come from), **תקריב** (a detail of a painting: which exhibition?),
**באנגלית, בבקשה** (her English titles) and **הכותרת האמיתית** (guests write a headline
for a real article about her, then vote for the real one among everyone's inventions).
The host can skip any round from its title screen. A right answer earns 10 points;
in the headline round, finding the real headline earns 10 and each guest fooled by
your invention earns you 5. The table is shown after every round.

Implementation: `server/chana-quiz-game.mjs` (steps, scoring, what a browser may see),
`server/chana-quiz-api.mjs`, `server/chana-quiz-router.mjs` (mounted under
`/api/leaderboards/chana/quiz`, ahead of the timeline router, so the `/kids/` CSP and
CORS rules already cover it), and `src/chana/quiz.js` + `quiz.css`, bundled with the Chana page and started
only for `?quiz`. Do not turn it into an on-demand chunk: through `/kids/` the proxy
rewrites only the page's own asset paths, and the chunk's stylesheet would 404. The answers stay on the server: a browser receives the correct option,
other guests' picks and scores only after the host's reveal.

No schema change: the quiz uses `chana_rooms` and `chana_players` with the existing
grants. Quiz rooms have seven-digit codes (the timeline only accepts six) and a host
hash prefixed `quiz:`, so neither game opens the other's rooms; `review_index` is the
quiz step and `guesses_json` holds a guest's answers. Host steps carry the step they
were pressed on, so a double tap advances once. `npm run test:server` includes
`server/test/chana-quiz.test.mjs`, which also plays a question as the restricted role.
