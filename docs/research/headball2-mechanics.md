# Head Ball 2 mechanics reference (design research)

Purpose: a mechanics/structure reference for building an ORIGINAL 1v1 head-soccer arcade game with original names, art, audio and code. Only rules, structure and numbers are recorded, paraphrased. Do not reuse the source game's names, characters, art or text.

Research limits: web tools reached only a handful of pages. The official support site (support.masomo.com) returned 403 for every fetch, and no wiki or fandom page for Head Ball 2 surfaced. Most facts come from one 2020-era guide (levelwinner), App Store listings, a third-party review aggregator, and search-result snippets of the support site. Many numbers are therefore unknown. Confidence: H = several sources or official, M = one decent source, L = single/anecdotal.

## 1. Summary
- Free-to-play real-time online 1v1 arcade head-soccer. Each match is 90 seconds, most goals wins, no overtime (H).
- You play one big-headed character. Controls are move left/right, jump, and two kick types (low shot, high shot) (M).
- Meta layers: coins, diamonds, character cards from packs, character upgrades, costumes (accessories), 18 super powers, skill cards, trainers, 10 stadiums unlocked by fans, 5 leagues, Teams (guilds), career milestones, daily missions, season pass, events, daily login (M-H).
- Monetisation: diamonds, bundles, exclusive accessories, ads (video doubling, free packs), pay-to-win complaints.

## 2. (A) Core match rules
| Item | Detail | Conf |
|---|---|---|
| Length | 90 s real time | H |
| Overtime / halftime / referee | None. A tie stays a draw | M |
| Win condition | More goals at the end | H |
| Side | Randomly left or right | M |
| Format | Side-view straight pitch, one goal at each end; you act as keeper, defender and striker | M |
| Controls | Left/right buttons bottom-left; low shot, high shot, jump bottom-right | M |
| Air kick | Kicking mid-air is a recognised counter move after a save (sends ball back at the opponent) | M |
| Defence | Jump to head the ball away; stay between ball and own goal; being passed by the opponent gives them a free chance | M |
| Pacing advice | Guides suggest an early push in the first 10-15 s then mixing attack/defence | L |
| Physics numbers (gravity, ball speed, hit boxes, crossbar behaviour, kick contact angles) | unknown | - |
| Golden goal / penalties | None found; appears absent | M |

Draw handling: draws award no league points; losing a draw costs fewer fans than losing a match (M).

## 3. (B) Characters
- Four stats: Speed, Jump, Shoot, Size (H).
- Rarity tiers: Common, Rare, Legendary, limited Exclusive (often paid), plus a newer top tier called Heroic (unlocked via missions) (M).
- Roster: reported as 125+ characters, each with its own base stats and upgrade path (L).
- Starters: three starting characters exist (names withheld here, not needed) (M).
- Unlock/upgrade: collect enough character cards (from packs earned in play or bought), then pay coins; cost rises each level (M). Per-level costs and stat gains: unknown.
- Energy: each character has its own energy pool that drops per match and refills over time (or via an energy drink / diamonds), which pushes players to rotate characters (M).
- Per-character signature abilities: not found. Powers are shared across characters (see section 4) (M).

## 4. (C) Super powers
- 18 powers total (H). Each can be used once per match; effect is the same regardless of character (M).
- Loadout slots: 2 up to 6, depending on upgrades (M).
- Sources: stadium unlocks, ads, Player of the Match rewards, scratchers; duplicates level a power, increasing strength or duration (M).
- Example effects named in sources: freeze/stun the opponent, clone goalie, giant (enlarge), turn ball into a bomb, enlarge your goal (M). Full list, durations and charge rules (cooldown vs. button): unknown.
- Skill cards (separate): equip on a character (needs character level 2). Types: stat boosts at 1/2/3 stars (example jump +2/+5/+9), more coin or fan gain, or +1 s power duration. Some cost up to 20,000 coins (M).

## 5. (D) Modes
| Mode | Detail | Conf |
|---|---|---|
| Season (quick play) | Standard online match; consumes Season tickets; league points and fans | M |
| Leagues | 5 leagues (Bronze up to Diamond) x 15 brackets; plus a top Ruby League that resets weekly, top 5 teams get a cup | M |
| Career | Milestones on total Team Power (average of your characters); each gives rewards; opponents are human | M |
| Teams (guilds) | Weekly team tournaments, shared rewards, contribute fans | M |
| Events | Time-limited goals (e.g. fan count for packs), daily giveaways | M |
| Player of the Match | 1 free play/day, extra via diamonds, pick 1 of 4 cards across up to 40 rounds; 3 are prizes, 1 is a red card that forfeits winnings unless an ad is watched (once) or diamonds paid; a red card guarantees none next round; jackpot rounds have no red cards | M |
| Friend challenges | Real-time challenges vs friends mentioned in store text | L |
| Season pass | Added in an older update | L |
| Manager | Spend diamonds/money to earn fans | L |
| Practice/training | Not found | - |

## 6. (E) Economy
Currencies: coins (basic, upgrades), diamonds (premium: boosts, extra plays, energy refills, power upgrades), emeralds (super-premium store items), money (manager contracts, reportedly paid only), energy (per character), Career and Season tickets (earned or bought with diamonds) (M).
Match rewards: coins every match; win payout grows with stadium; a video can double coins, fans or league points after a win. Exact formulas: unknown.
Fans: rise on win, fall on loss; thresholds unlock the 10 stadiums, each with higher prizes and new powers (H count, M rest).
Free sources:
- Daily missions (expire at local midnight) with a big reward on completion (M).
- Login calendar: up to about 5,000 coins or 75 diamonds, emeralds some days; 7th consecutive day gives a mega pack, 28th gives two (M).
- Achievements (families like goals, matches played, etc.; bronze to platinum; give stars that raise player level) (M).
- Free pack every 4 h (video); free scratcher every 4 h; ball baskets once a day after 30 cumulative season goals (goals past 10 per match uncounted); wheel of fortune; referral and social link bonuses (M).
Costumes: slots for jersey, shoes, hat, eyewear, tail. Each slot leans to one stat (tail Speed, shoes Shoot, hat Size, jersey Jump, eyewear mixed). Example set bonuses like +2 Size for a hat, +6 Shoot for a full shoe set (M). Costume pack costs 3,500 coins in an older guide (L).
Packs/chests: card packs give characters, costumes and powers; tiers, timers and drop rates: unknown.
Trainer system: exists (new trainer system article); details unknown.
IAP categories: diamond packs (about $1.99 and $4.99 tiers), exclusive accessory ($0.99), bundle offers ($0.99-$9.99), ad removal/subscription (L) (H for store list).
Earn-only replacements for our version: replace video bonuses with timed claims or mission rewards, replace paid diamonds with achievement and login drip, no paid exclusives.

## 7. (F) AI and matchmaking
- Matchmaking pairs similar level, mostly by league rank, partly by character stats (M, from official guide snippet).
- Players report level mismatches and suspected bot-like or rigged losing streaks (L, anecdotal). Bot behaviour specifics: unknown.
- Our offline version needs AI tiers; no data here, design from scratch.

## 8. (G) UI flow
Home screen (revamped in a later update) with play button, character select, powers menu with upgrade arrow icons, store, missions, inbox of temporary boosts, team tab. Pre-match: pick character and powers. Post-match: coins, fans, league points, optional double-via-video, then pack/POTM prompts (M-L). Tutorial: exists, details unknown.

## 9. (H) Netcode
Reviewers mention occasional lag spikes costing a goal, frozen characters, ball position jumping after a reconnect, and region differences (L).

## 10. Confidence and gaps
Solid: 90 s matches, 4 stats, 18 powers, 10 stadiums, 5 leagues x 15 brackets, currencies, login/daily reward shape. Unknown: physics numbers, character list and signature stats, upgrade cost tables, pack tiers and drop rates, league point amounts, AI behaviour, exact power effects and durations.

## 11. Open questions
1. Gravity, jump height, ball speed and bounce values, hit box sizes.
2. Do kicks need contact and what angles do low/high shots use?
3. Full list of the 18 powers with durations and how they are triggered.
4. Character roster stats and per-level stat gains and costs.
5. Pack tiers, timers, contents, drop rates.
6. League points per win/loss and promotion rules per bracket.
7. Tie-break handling and goal shape/crossbar behaviour.
8. Bot/AI difficulty scaling.

## 12. Sources
- https://www.levelwinner.com/head-ball-2-guide-2020-update-14-tips-tricks-strategies-to-win-more-matches/
- https://www.levelwinner.com/head-ball-2-cheats-tips-tricks-win-all-matches/
- https://gamingonphone.com/guides/head-ball-2-guide-tips-and-tricks
- https://apps.apple.com/us/app/id1193933380?l=en-us
- https://apps.apple.com/ph/app/head-ball-2/id1193933380
- https://appireview.pages.dev/com.masomo.headball2
- https://support.masomo.com/hc/en-gb/articles/29608187289361-How-to-Progress-Quickly (snippet only, fetch 403)
- https://support.masomo.com/hc/en-gb/articles/30830150982801-Ruby-League (snippet only)
- https://support.masomo.com/hc/en-gb/articles/28803549267345-New-Trainer-System (title only)
- https://games.appmatch.jp/gamewiki/headball2soccergame/1193933380-3/ (snippet only)
