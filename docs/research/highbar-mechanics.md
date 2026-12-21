# High-bar action game mechanics (design hypotheses)

Purpose: the mechanics spec for an ORIGINAL high-bar game (`highbar/`, 「あけぞらバー」), an homage to the mobile genre of "swing, release, flip, regrasp, dismount" (e.g. 「Gym High Bar」). No source code, art, audio or names are taken from any existing title. The original's exact numbers were not available, so **everything numeric is a hypothesis to tune** (see `docs/highbar-tuning.md`). Sources: general knowledge of artistic gymnastics (horizontal bar: giant swings, release-and-regrasp elements, dismounts) and of the genre's one-button loop.

## 1. Loop (hypothesis)
hang -> swing (pump) -> release -> air (rotate / twist / pose) -> regrasp **or** land -> score. A run may chain: giant -> release -> regrasp -> giant -> release -> dismount. Modes: practice (guided), challenge (80 s), routine (declared tricks, 100 s). Ranking = best score of a challenge or routine (solo).

## 2. Physics model (implemented)
- Fixed 60 Hz, deterministic (no random), state is plain JSON; rendering interpolates.
- Hang: two links (arms+torso, legs) about the bar pivot, hip angle `phi` driven by a servo; arm length `ell` shrinks on "bend" (pull-up). Equation of motion in angular momentum `H` about the bar: `dH/dt = torque(gravity) - damp*H`, `thd = (H - b)/A(phi, ell)`. Pumping with the hip/arms at the right phase adds energy; the right phase is `atan2(thd/w0, th)` (see `CFG.HINT`).
- Grip load `G = (r*thd^2 + g*cos)/g`; above `gripG` the hands slip (release without control).
- Air: centre of mass ballistic; angular momentum about the COM is conserved; tucking lowers the moment of inertia (faster spin), extending raises it. Twist is a separate angle (only while extended), snapping to the nearest half turn.
- Catch: hands within `radius` of the bar, torso angle within `angle`, hand speed below `speedMax`; momentum about the bar is carried into the next swing. 9-frame early buffer and 5-frame late rewind make the input lenient.
- Landing: tilt of COM->feet, spin rate and sideways speed give stick / step / big step / sit / fall; head or hands first = fall.
- Verified numerically (unit tests): A = Acm + M|c|^2, H vs momentum, COM velocity vs finite differences, energy with no damping, projectile parabola, L conservation, every trick reachable from the drill speed with a release window, bad input fails.

## 3. Tricks (21, data in `CFG.TRICKS`)
| kind | tricks |
|---|---|
| swings | kip-up; back giant; front giant |
| release & regrasp | hop regrasp; back/front 1 flip tuck, pike; back 1 flip layout; back 1 flip + half twist; back/front 2 flips tuck |
| dismounts | back 1 flip tuck/layout/+half twist; front 1 flip tuck; back 2 flips tuck/pike/+half twist; front 2 flips tuck; back 3 flips tuck |
Each trick has: required rotation count, shape (tuck/pike/layout), half-twists, direction, difficulty `diff`, unlock level, a practice start speed and a recommended momentum band. Hypothesis: the original has a similar list; ours is named and tuned independently.

## 4. Scoring (hypothesis)
`total = round((D + E + C) * 1000)`, cap 99999. D = sum of trick difficulties (x0.5 per repeat; routine mode x1.15 declared / x0.7 undeclared). E = 10 - deductions (landing, bar hit, sloppy catch, no dismount) + small bonuses (stuck landing, height), clamped 0..10. C = connection bonus for chained elements.

## 5. Controls
Hold = bend/tuck, release = stretch; second button = release/grab; twist left/right. Keyboard (Space/Z, X/Enter/Shift, arrows), touch (buttons, or left half = bend / right half = release), mouse, gamepad. Landscape-first (`KoboOrient`).

## 6. Open questions (need a real device / the original)
Exact swing feel, window sizes of the release for hard tricks (the hardest ones, back 2 flips + half twist and back 3 flips, have windows of only a few frames), whether the original allows twisting while tucked, and its scoring weights.
