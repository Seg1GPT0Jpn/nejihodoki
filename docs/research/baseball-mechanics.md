# Pro-baseball game mechanics reference (design research)

Purpose: a paraphrased mechanics/structure reference for an ORIGINAL baseball game (`diamond/`, working title 「ダイヤモンドデイズ」) in the style of console/mobile pro-baseball games. Only rules, structure and generic ideas are recorded. All names, teams, players, art, audio and code in the game are original (a fictional league). Confidence: H high, M medium, L low/inferred.

## Sources used
- gameranbu.jp pro-baseball-game 2019 field-play page (controls summary, fetched, H for that title's button layout only)
- gamer.ne.jp / game.watch.impress.co.jp / App Store story pages (mode overview, search snippets only, M)
- game8 "pro baseball rising" and pro-baseball-game player/ability pages (search snippets; the manual-play page itself returned 403) (M/L)
- pocketgamer.com / bluestacks / gamezebo guides for other mobile baseball games (timing, meters, stamina, swipe pitching) (M)
- Genre general knowledge of baseball rules (NPB/MLB rules, public) (H)

Research limits: the target series' official tutorials were not reachable; exact numbers (hit-box sizes, meter speeds, ability-to-speed formulas, gacha rates) were not found. Anything numeric below is my own design choice, marked "design".

## 1. Core rules (H)
- 9 innings, top/bottom, 3 outs per half. Home team skips the bottom of the 9th if already ahead; walk-off ends the game at once.
- Extra innings if tied after 9. Japanese-style leagues cap extras (12 innings) and call a draw; exhibition options here: 3/5/9 innings, extras up to 12 then draw (design). 
- Mercy (called) game: optional in amateur/mobile modes. Design: from the 5th inning on a 10-run lead (7 from the 7th) ends it; toggle in setup.
- Count: 4 balls = walk, 3 strikes = out, foul with 2 strikes keeps the count (bunt foul with 2 strikes is a strikeout). Hit by pitch, wild pitch, passed ball, balk (skipped in design).
- Designated hitter: the pitcher does not bat (toggle; default on). 
- Force plays, tag plays, tag-up on fly balls, infield fly (skipped), double play, sacrifice fly/bunt, runners advance on hits by hit depth and runner speed.
- Hits: single, double, triple, home run (fence/inside-the-park), errors by fielders.

## 2. Pitching interface (H generic, M for specifics)
- Select pitch type (fastball, a few breaking balls: slider, curve, fork/splitter, changeup, sinker, cutter). Each pitch type has a movement direction and a "level" (how much it bends, 1-7). (M)
- Aim the target within or just outside the strike zone (a 3x3 or 5x5 grid / free cursor). Console versions use a stick; mobile versions use drag/swipe or a tap on the zone. (H)
- Pitch-quality input: a meter / timing step at release (stop a ring at the best point) that tightens the spread of the actual pitch around the target; bad timing makes the ball miss the target ("control"). Some mobile games use a swipe length instead. (M)
- Pitcher stats: stamina (drops with every pitch and with hard pitches; low stamina widens the miss and slows the fastball), control (accuracy), speed (km/h), pitch repertoire with levels. Relievers swap in. (H)
- Pick-off throws to a base, quick-pitch, defensive shifts, catcher calling (console series) (M, planned later).
- CPU-controlled pitching is an option in several mobile games; AI picks type/location. (H)

## 3. Batting interface (H generic)
- A cursor (the contact cursor) can be moved around the zone before the pitch arrives; the swing hits well when the cursor is near the ball location and the swing time is near the ball's arrival. Moving the cursor toward the guessed pitch location = "zone guessing". (M)
- Timing: one tap/press to swing. Early = pulled/foul to the pull side, late = pushed/opposite side or foul; very off = miss. Timing quality (perfect/good/early/late) is the main skill input in simple mobile games. (H)
- Swing types: normal contact swing (bigger sweet spot, lower power) and power swing (smaller sweet spot, more power/distance). Bunt as a separate button. (H)
- Ball physics (design): launch angle from the vertical offset of cursor vs ball and batter trajectory rating; exit speed from power, pitch speed, timing quality. Hit classes: ground ball, line drive, fly ball, pop-up, deep fly, home run. (M)
- Batter ratings: Contact (sweet spot size, miss chance), Power (exit velocity), Speed, Arm, Fielding, Eye (optional), trajectory (1-4: ground-ball hitter to high-arc slugger), plus traits. Meter style grades S/A/B/C/D/E/F/G or 1-100. (H)

## 4. Fielding and baserunning (M)
- Fielding is mostly automatic in mobile games: the nearest fielder runs to the ball, the player (optionally) chooses which base to throw to. Console versions allow manual stick movement, diving catches, relay and cut-off throws. (H)
- Throw choices: tap the base. Fielding ability decides error chance, arm decides throw speed. (M)
- Baserunning: a tap on a runner advances/returns; steal attempts are chosen (offence) and the pitch/catcher/arm decide success. Runners tag up on fly balls; the batter-runner takes extra bases based on speed and fielder distance. (H)
- Defensive shifts: infield in (hold the runner at third), outfield deep, double-play depth. (M)
- Bunt/squeeze, hit-and-run, intentional walk (menu calls). (H)

## 5. Game modes seen in the genre (M)
- Exhibition (one-off game vs CPU): choose teams, innings, difficulty (Level / easy-normal-hard-expert).
- Pennant race / season (e.g., 6 teams x 30-143 games), standings, playoffs, series.
- "Career" (育成) mode: raise a rookie through school/pro with a calendar, training menus, random events and partners; the player is exported to the team.
- Team building: card packs (gacha-like) of players with rarity and ability, upgrades with duplicates, lineup/rotation/bench management. Earn-only here (no real-money).
- Online: real-time PvP, asynchronous ranked leagues, event leagues, ranking.
- Daily missions, login bonuses, achievements, tutorials and a practice/training mode. (H)
- Difficulty levels: CPU gets better pitch mix, tighter control, better swing decisions. (H)

## 6. Original-game design decisions (this repo)
- Fictional league, 6 teams, 15 hitters/9 pitchers per team generated by seed (names from original syllable lists). No real teams/players.
- Engine: deterministic, fixed-step ball flight (60 Hz), seeded RNG (mulberry-style), clonable state, pure functions where possible.
- Pitch aim: a tap/drag target on the zone, then a "release ring" timing that sets accuracy. Batting: a movable cursor zone-guess plus one tap/Space for contact swing (power swing = hold/second button). Keyboard and gamepad supported.
- CPU Level 1-10: scales pitch accuracy, pitch mix, swing discipline, timing noise, power-swing usage (design).
- Sim-vs-sim (CPU vs CPU) is used for AI-ladder and rules tests.
- M1 scope = exhibition only. Season, career, team building, online are deferred.

## 7. Gaps
- Exact timing windows, meter speeds and conversion tables of the target series: unknown; tuned by feel (design).
- Online matchmaking details: not researched.
- Gacha/economy numbers: unknown; earn-only coins will be designed in M2.
