# 👁️ Monster Eyes — העיניים המפלצתיות

**Drawing:** [`drawings/eyes-monsters.webp`](../drawings/eyes-monsters.webp): the rules in pen
down the left side, the two characters to choose from in numbered boxes, three monster eyes,
and the forest along the bottom.

**Fantasy (the kid's words, from the page):** "There's a character, you can choose a
character, and it has to fight monster eyes, and there's a forest in the background."
Character 1 "attacks with strength". Character 2 "attacks with hypnosis". "The eyes attack
with a laser."

**Player verbs:** move (sharp starts and stops, no sliding) · attack (hold to keep attacking) ·
dash (a short burst that passes straight through a laser) · collect the gold glitter ·
and each character's own attack:

- **1, חזקה ממש** (horns and a funny face): she **rams**. A rammed eye flies off like a
  billiard ball, bounces off the edge of the clearing, and every eye it hits flies too. Each
  eye in the chain is worth more: 10, 20, 30… A lashed eye takes two rams.
- **2, מהפנטת** (the frog-ish face): she shoots a **spiral**. A hypnotized eye changes sides for
  5.5 seconds, floats beside her and shoots the other eyes with its own laser. Three at most:
  a fourth frees the one that has been under longest. When every eye left is hypnotized
  they nod off and pop.

**Enemy verbs:** float in a ring around you · **aim** (a dashed line follows you, 0.75 s) ·
**lock** (the line freezes into a red stripe exactly as wide as the beam, 0.45 s) · **fire**.
From wave 3 they aim a little ahead of a running hero, and a **lashed eye** sweeps its beam
across a wedge it shows you first: run the way the arrow points, or dash through. The
**giant eye** of wave 5 fires a fan of three and keeps sending out little eyes.

**Goal:** clear five waves. Wave 1 opens like the page, with three eyes; the last wave is the
giant eye. A win offers another round with more eyes that rest less, and the score carries on.

**Fail:** four hearts. Only lasers hurt; the eyes themselves just get shoved aside. A cleared
wave gives a heart back.

**Twist:** *the eyes are your weapon.* A laser stops at the first eye in its way, so an eye can
be your shield, and an eye that shoots its friend ("אופס!") is one fewer for you. The strong
one throws eyes at eyes; the hypnotist makes eyes shoot eyes. The giant eye is too heavy to
ram away (1 per ram) and too big to turn (1 per spiral), but a thrown eye takes 4 off it and a
hypnotized eye's laser 2 — so the little eyes it sends out are what beats it.

**The glitter star:** every beaten eye drops gold glitter (3, a lashed eye 5), which flies to you
when you pass close. Thirty fill the star, and the next attack is a super: the horns shake
the clearing and everything near her flies, or one giant spiral hypnotizes every eye there is.
A held button waits to spend it until two eyes are in reach; a fresh press spends it at once.

**Round length:** 60–120 seconds for five waves. The headless player in the test takes about
40; a kid takes longer.

**What was learned from Ice Chase and Rushing Cook** (the verdict on both: boring, and the
controls didn't feel good): nothing here waits on a long recharge (the attack is back in a
third of a second, the dash in about half), the hero stops when you let go, there are two
buttons besides the arrows, and a round is two minutes, not eight.

**Knobs (`src/eyes-sim.js`):** `SPEED` / `ACCEL` / `STOP` (how the hero handles) ·
`RAM_CD`, `LAUNCH_V`, `FLY_T` (the ram and how far an eye flies) · `HYP_TIME`, `PETS`,
`PET_CD` (hypnosis) · `AIM`, `LOCK`, `FIRE` (how much warning a laser gives) · `POWER`
(glitter per super) · `WAVES` (how many eyes, how many at once, how many may aim together)
· `HEROES` (hearts).

**Verified by:** `tests/eyes.spec.js` — the warning comes before every shot and stepping aside
is enough; a dash passes through a beam; a beam stops at the first eye; a ram chain scores
10, 20, 30 and every launched eye pops; a hypnotized eye shoots, three at most, the last nod
off; a full star makes a super for either character; a thrown eye takes 4 off the giant eye and
beating it wins; a careful player wins at least two rounds in three with either character,
each inside three minutes, and one who stands still loses in wave 1; the losing card, "again"
and the picker; pause; phone controls.

## Ask the designer

The page leaves these open. The game guesses; the kid decides.

1. The characters are drawn as a box with a face in it. Is the box the character (that is how
   the game draws them), or a picture frame around a character with a body?
2. What does a hypnotized eye do? Here it changes sides and shoots the others.
3. What colour is the laser? Here it is red, and the page's own colours (black pen, light
   green, gold glitter) are kept for everything else.
4. Do the characters have names? The game calls them by their power.

## Playtest log

Newest first. Not played by the kids yet.

```
date · who played · what they laughed at · where they got stuck · verdict · next change
```
