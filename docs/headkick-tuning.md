# ずつきサッカー 調整ノート

`headkick/config.js` の数字を ぜんぶ一覧にしたもの（`node tools/headkick-tuning-doc.js` で作りなおす。古くなると unit テストが知らせる）。

- 物理（ボール・キック・プレイヤー）をかえたら、オンラインが合わなくなるので **`NETV` を1つ上げ**、`HK_GOLDEN_PRINT=1 node tools/tests/unit/headkick-engine.test.js` で正解の指紋を作りなおす。
- `META`（育成・ごほうび）は オンライン対戦に関係ない。かえたら `node tools/tests/unit/headkick-balance.test.js`（序盤のバランス）と `headkick-meta.test.js` を流す。`HK_SIM=1` を付けると ボットの数字（初昇格までの試合数・パック/日・コイン/日 など）が出る。
- 感じをかえるときの目安：ボールが軽い → `BALL.GRAV` を下げる／はずみ → `BALL.REST_*`／キックの強さ → `KICK.*.power` と `STAT.sht`／ジャンプ → `PL.JUMP` `PL.GRAV`／走る → `PL.SPEED` `PL.ACC`／ゴールの高さ → `GOAL.BAR_Y`。

## 試合・ボール・ゴール（物理）

| 場所 | 値 | 説明 |
|---|---|---|
| `MATCH_SECS` | `90` | 1試合の長さ（秒）。元のゲームと同じ 90 秒 |
| `MATCH_OPTIONS` | `[60,90,120,180]` |  |
| `KICKOFF_FRAMES` | `54` | はじまり／ゴールのあとの「よーい」（ボールは空中で止まっている。プレイヤーは動ける） |
| `GOAL_FRAMES` | `96` | ゴール後のお祝い（ボールはそのまま転がる） |
| `START_FRAMES` | `60` | 試合のはじめの「よーい」 |
| `CAP_EXTRA` | `7200` | 時間切れのほかの安全弁（フレーム） |
| `W` | `960` | 画面の大きさ・地面の高さ（y は下向き） |
| `H` | `540` | 画面の大きさ・地面の高さ（y は下向き） |
| `GROUND` | `470` | 画面の大きさ・地面の高さ（y は下向き） |
| `NETV` | `2` | オンラインの版。engine のふるまいが変わったら上げる（ちがう版どうしは対戦できない） |
| `BALL.R` | `20` |  |
| `BALL.GRAV` | `1250` |  |
| `BALL.DRAG` | `0.1` |  |
| `BALL.REST_GROUND` | `0.74` |  |
| `BALL.REST_WALL` | `0.82` |  |
| `BALL.REST_BAR` | `0.7` |  |
| `BALL.REST_NET` | `0.22` |  |
| `BALL.MAXV` | `1450` |  |
| `BALL.ROLL` | `1.5` |  |
| `BALL.STOP_VY` | `55` |  |
| `BALL.CEIL` | `-520` |  |
| `BALL.MU` | `0.35` |  |
| `BALL.MUW` | `0.2` |  |
| `BALL.INERT` | `0.4` |  |
| `BALL.MAG` | `0.006` |  |
| `BALL.WDRAG` | `0.05` |  |
| `BALL.WMAX` | `140` |  |
| `GOAL.DEPTH` | `84` | BAR_Y＝クロスバーの高さ（y）。GROUND-BAR_Y ≒ 208 の高さ |
| `GOAL.BAR_Y` | `282` | BAR_Y＝クロスバーの高さ（y）。GROUND-BAR_Y ≒ 208 の高さ |
| `GOAL.BAR_T` | `9` | BAR_Y＝クロスバーの高さ（y）。GROUND-BAR_Y ≒ 208 の高さ |
| `GOAL.WIDE_UP` | `78` | BAR_Y＝クロスバーの高さ（y）。GROUND-BAR_Y ≒ 208 の高さ |

## プレイヤー・キック・ステータス・ひっさつ（物理）

| 場所 | 値 | 説明 |
|---|---|---|
| `PL.SPEED` | `330` |  |
| `PL.ACC` | `3400` |  |
| `PL.AIRACC` | `2600` |  |
| `PL.GRAV` | `2500` |  |
| `PL.JUMP` | `800` |  |
| `PL.HEAD_R` | `37` |  |
| `PL.HEAD_Y` | `88` |  |
| `PL.TORSO_R` | `27` |  |
| `PL.TORSO_Y` | `36` |  |
| `PL.FOOT_R` | `23` |  |
| `PL.MINX` | `36` | 左右のはしの余白・プレイヤーどうしの押しあい |
| `PL.SEP` | `0.8` | 左右のはしの余白・プレイヤーどうしの押しあい |
| `PL.HEAD_REST` | `0.88` |  |
| `PL.HEAD_BOOST` | `40` |  |
| `PL.TORSO_REST` | `0.55` |  |
| `PL.HEAD_PUSH` | `1` | 動いている頭・からだの速さを、そのままボールとの相対速度に入れる（運動量がうつる。1.0＝ぜんぶ） |
| `KICK.LOW.dir` | `[0.9397,-0.342]` |  |
| `KICK.LOW.power` | `1020` |  |
| `KICK.LOW.wind` | `3` |  |
| `KICK.LOW.hit0` | `3` |  |
| `KICK.LOW.hit1` | `9` |  |
| `KICK.LOW.total` | `19` |  |
| `KICK.HIGH.dir` | `[0.6428,-0.766]` |  |
| `KICK.HIGH.power` | `1010` |  |
| `KICK.HIGH.wind` | `4` |  |
| `KICK.HIGH.hit0` | `4` |  |
| `KICK.HIGH.hit1` | `11` |  |
| `KICK.HIGH.total` | `22` |  |
| `KICK.CARRY` | `0.4` | キックのとき、プレイヤーの動きをボールに足す割合 |
| `KICK.AIM` | `0.34` | SPIN＝キックでつくボールの回り（足がボールのどこにあたったかで決まる） |
| `KICK.SPIN` | `0.5` | SPIN＝キックでつくボールの回り（足がボールのどこにあたったかで決まる） |
| `KICK.REACH` | `1` |  |
| `KICK.BALL_CD` | `6` | 同じ人のキックがつづけて当たらないまでのフレーム |
| `STAT.spd` | `[0.8,1.22]` |  |
| `STAT.jmp` | `[0.86,1.16]` |  |
| `STAT.sht` | `[0.8,1.26]` |  |
| `STAT.siz` | `[0.86,1.26]` |  |
| `SUP.GCD` | `150` | どれかを使ってから、次を使えるまで（フレーム） |
| `SUP.LV_DUR` | `0.08` | レベル1ごとにふえる時間の割合 |
| `SUP.slotsDefault` | `2` |  |
| `SUP.slotsMax` | `6` |  |

## M3：リーグ・育成・ごほうび（META）

| 場所 | 値 | 説明 |
|---|---|---|
| `META.START.coin` | `1500` |  |
| `META.START.gem` | `20` |  |
| `META.START.emer` | `0` |  |
| `META.START.tix` | `5` |  |
| `META.ENERGY.max` | `6` | げんき：1しあいで1へる・10分で1もどる（ゆるめ）・キラ石で まんたん |
| `META.ENERGY.regenMin` | `10` | げんき：1しあいで1へる・10分で1もどる（ゆるめ）・キラ石で まんたん |
| `META.ENERGY.cost` | `1` | げんき：1しあいで1へる・10分で1もどる（ゆるめ）・キラ石で まんたん |
| `META.ENERGY.gemRefill` | `3` | げんき：1しあいで1へる・10分で1もどる（ゆるめ）・キラ石で まんたん |
| `META.TICKET.max` | `10` | げんき：1しあいで1へる・10分で1もどる（ゆるめ）・キラ石で まんたん |
| `META.TICKET.regenMin` | `30` | げんき：1しあいで1へる・10分で1もどる（ゆるめ）・キラ石で まんたん |
| `META.BRACKETS` | `15` |  |
| `META.LP.win` | `4` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.LP.draw` | `1` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.LP.loss` | `-2` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.LP.need` | `[12,5,2]` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.FANS.win` | `20` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.FANS.winLeague` | `10` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.FANS.winOpp` | `3` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.FANS.draw` | `4` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.FANS.loss` | `-12` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.FANS.goal` | `1` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.DREAM.unlockLeague` | `3` | ゆめリーグ：たかリーグから。週のLPで ごほうび。毎週リセット |
| `META.DREAM.tiers` | `[30,80,150]` | ゆめリーグ：たかリーグから。週のLPで ごほうび。毎週リセット |
| `META.MATCH_COIN.win` | `[60,30,10]` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.MATCH_COIN.draw` | `0.4` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.MATCH_COIN.loss` | `0.25` | LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック |
| `META.UP.max` | `10` | げんき：1しあいで1へる・10分で1もどる（ゆるめ）・キラ石で まんたん |
| `META.UP.cards` | `[2,3,5,8,12,18,26,36,50]` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.UP.coins` | `[100,250,500,1000,2000,4000,8000,16000,32000]` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.UP.rarMul` | `[1,1.5,2.5,4,6]` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.UP.gain` | `[2,2.5,3,3.5,4]` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.SUPUP.max` | `5` | げんき：1しあいで1へる・10分で1もどる（ゆるめ）・キラ石で まんたん |
| `META.SUPUP.dup` | `[1,2,3,5,8]` |  |
| `META.SUPUP.coins` | `[200,500,1000,2000,4000]` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.SLOT_AT` | `[2,4,6,8]` | この番号のスタジアムをひらくと スロット+1（2〜6） |
| `META.COS.slots[jersey].st` | `1` |  |
| `META.COS.slots[shoes].st` | `2` |  |
| `META.COS.slots[hat].st` | `3` |  |
| `META.COS.slots[eye].st` | `-1` |  |
| `META.COS.slots[tail].st` | `0` |  |
| `META.COS.sets[sun].v` | `3` |  |
| `META.COS.sets[star].v` | `4` |  |
| `META.COS.sets[candy].v` | `5` |  |
| `META.COS.sets[snow].v` | `6` |  |
| `META.COS.sets[fire].v` | `7` |  |
| `META.COS.setBonus` | `3` |  |
| `META.COS.shopCoin` | `3500` |  |
| `META.SKILL.stat` | `[2,5,9]` |  |
| `META.SKILL.pct` | `[5,10,20]` |  |
| `META.SKILL.dur` | `[1,2,3]` |  |
| `META.SKILL.needLv` | `2` |  |
| `META.SKILL.slot2Lv` | `6` |  |
| `META.SKILL.mergeN` | `3` |  |
| `META.SKILL.coins` | `[0,600,2400]` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.CHEST_SLOTS` | `4` |  |
| `META.FREE_PACK_H` | `4` |  |
| `META.SKIP_GEM_PER_H` | `3` |  |
| `META.CHESTS.free.h` | `0` |  |
| `META.CHESTS.free.coin` | `[100,300]` |  |
| `META.CHESTS.free.cards` | `1` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.CHESTS.free.cardP` | `0.6` |  |
| `META.CHESTS.free.rar` | `[70,25,5,0,0]` |  |
| `META.CHESTS.free.skill` | `0.1` |  |
| `META.CHESTS.free.cos` | `0` |  |
| `META.CHESTS.free.sup` | `0` |  |
| `META.CHESTS.free.gem` | `0` |  |
| `META.CHESTS.small.h` | `0.5` |  |
| `META.CHESTS.small.coin` | `[60,140]` |  |
| `META.CHESTS.small.cards` | `1` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.CHESTS.small.cardP` | `0.6` |  |
| `META.CHESTS.small.rar` | `[78,20,2,0,0]` |  |
| `META.CHESTS.small.skill` | `0.25` |  |
| `META.CHESTS.small.cos` | `0.1` |  |
| `META.CHESTS.small.sup` | `0` |  |
| `META.CHESTS.small.gem` | `0` |  |
| `META.CHESTS.mid.h` | `2` |  |
| `META.CHESTS.mid.coin` | `[200,450]` |  |
| `META.CHESTS.mid.cards` | `2` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.CHESTS.mid.rar` | `[60,32,7,1,0]` |  |
| `META.CHESTS.mid.skill` | `0.35` |  |
| `META.CHESTS.mid.cos` | `0.25` |  |
| `META.CHESTS.mid.sup` | `0.2` |  |
| `META.CHESTS.mid.gem` | `[2,5,0.1]` |  |
| `META.CHESTS.big.h` | `6` |  |
| `META.CHESTS.big.coin` | `[500,1000]` |  |
| `META.CHESTS.big.cards` | `4` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.CHESTS.big.rar` | `[40,40,16,3.5,0.5]` |  |
| `META.CHESTS.big.skill` | `0.6` |  |
| `META.CHESTS.big.cos` | `0.45` |  |
| `META.CHESTS.big.sup` | `0.4` |  |
| `META.CHESTS.big.gem` | `[5,10,0.25]` |  |
| `META.CHESTS.mega.h` | `0` |  |
| `META.CHESTS.mega.coin` | `[1500,2500]` |  |
| `META.CHESTS.mega.cards` | `8` | gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと） |
| `META.CHESTS.mega.rar` | `[25,40,26,7,2]` |  |
| `META.CHESTS.mega.skill` | `1` |  |
| `META.CHESTS.mega.cos` | `0.9` |  |
| `META.CHESTS.mega.sup` | `0.8` |  |
| `META.CHESTS.mega.gem` | `[10,20,0.6]` |  |
| `META.CHEST_DROP.win.small` | `0.18` | かちで ちいさい18%・ふつう3%。5連勝で ふつう。ブロックが上がると ちいさい・リーグが上がると おおきい |
| `META.CHEST_DROP.win.mid` | `0.03` | かちで ちいさい18%・ふつう3%。5連勝で ふつう。ブロックが上がると ちいさい・リーグが上がると おおきい |
| `META.CHEST_DROP.streak` | `5` | かちで ちいさい18%・ふつう3%。5連勝で ふつう。ブロックが上がると ちいさい・リーグが上がると おおきい |
| `META.MISSIONS[0].goal` | `2` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[0].r.coin` | `200` |  |
| `META.MISSIONS[1].goal` | `5` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[1].r.coin` | `450` |  |
| `META.MISSIONS[1].r.gem` | `2` |  |
| `META.MISSIONS[2].goal` | `1` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[2].r.coin` | `250` |  |
| `META.MISSIONS[3].goal` | `3` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[3].r.coin` | `500` |  |
| `META.MISSIONS[3].r.tix` | `1` |  |
| `META.MISSIONS[4].goal` | `5` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[4].r.coin` | `300` |  |
| `META.MISSIONS[5].goal` | `12` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[5].r.coin` | `600` |  |
| `META.MISSIONS[5].r.gem` | `3` |  |
| `META.MISSIONS[6].goal` | `3` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[6].r.coin` | `300` |  |
| `META.MISSIONS[7].goal` | `1` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[7].r.coin` | `400` |  |
| `META.MISSIONS[7].r.gem` | `2` |  |
| `META.MISSIONS[7].r.emer` | `1` |  |
| `META.MISSIONS[8].goal` | `2` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[8].r.coin` | `350` |  |
| `META.MISSIONS[9].goal` | `1` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[9].r.coin` | `300` |  |
| `META.MISSIONS[9].r.tix` | `1` |  |
| `META.MISSIONS[10].goal` | `30` | ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない） |
| `META.MISSIONS[10].r.coin` | `250` |  |
| `META.MISSION_BONUS.gem` | `5` |  |
| `META.MISSION_BONUS.emer` | `1` |  |
| `META.CALENDAR[0].coin` | `300` |  |
| `META.CALENDAR[1].coin` | `400` |  |
| `META.CALENDAR[2].gem` | `3` |  |
| `META.CALENDAR[3].coin` | `600` |  |
| `META.CALENDAR[4].tix` | `2` |  |
| `META.CALENDAR[5].gem` | `5` |  |
| `META.CALENDAR[7].coin` | `700` |  |
| `META.CALENDAR[8].coin` | `800` |  |
| `META.CALENDAR[9].gem` | `5` |  |
| `META.CALENDAR[10].coin` | `900` |  |
| `META.CALENDAR[11].tix` | `3` |  |
| `META.CALENDAR[12].gem` | `8` |  |
| `META.CALENDAR[14].coin` | `1000` |  |
| `META.CALENDAR[15].coin` | `1100` |  |
| `META.CALENDAR[16].gem` | `8` |  |
| `META.CALENDAR[17].coin` | `1200` |  |
| `META.CALENDAR[18].tix` | `3` |  |
| `META.CALENDAR[19].gem` | `10` |  |
| `META.CALENDAR[19].emer` | `3` |  |
| `META.CALENDAR[21].coin` | `1500` |  |
| `META.CALENDAR[22].coin` | `1600` |  |
| `META.CALENDAR[23].gem` | `10` |  |
| `META.CALENDAR[24].coin` | `1800` |  |
| `META.CALENDAR[25].tix` | `5` |  |
| `META.CALENDAR[26].gem` | `15` |  |
| `META.CALENDAR[26].emer` | `3` |  |
| `META.CALENDAR[27].emer` | `6` |  |
| `META.CAREER.stages` | `30` |  |
| `META.CAREER.firstCoin` | `[300,50]` |  |
| `META.CAREER.gemEvery` | `5` |  |
| `META.CAREER.gem` | `4` |  |
| `META.CAREER.emerEvery` | `5` |  |
| `META.CAREER.emer` | `1` |  |
| `META.CAREER.milestones` | `[160,175,190,205,220,235,250,265]` |  |
| `META.CAREER.msReward[0].coin` | `500` |  |
| `META.CAREER.msReward[1].gem` | `5` |  |
| `META.CAREER.msReward[2].coin` | `1000` |  |
| `META.CAREER.msReward[2].tix` | `2` |  |
| `META.CAREER.msReward[4].gem` | `10` |  |
| `META.CAREER.msReward[6].gem` | `15` |  |
| `META.CAREER.msReward[6].coin` | `3000` |  |
| `META.POTM.rounds` | `40` |  |
| `META.POTM.jackpotEvery` | `5` |  |
| `META.POTM.redSaveGem` | `5` |  |
| `META.POTM.extraGem` | `5` |  |
| `META.POTM.prizeCoin` | `[60,35]` |  |
| `META.POTM.prizeGemEvery` | `4` |  |
| `META.POTM.prizeCardEvery` | `7` |  |
| `META.EVENT.goalCapPerMatch` | `10` |  |
| `META.EVENT.tiers` | `[20,60,120]` | ゆめリーグ：たかリーグから。週のLPで ごほうび。毎週リセット |
| `META.EVENT.rewards[1].gem` | `10` |  |
| `META.EVENT.rewards[1].emer` | `3` |  |
| `META.EVENT.rewards[2].gem` | `20` |  |
| `META.EVENT.rewards[2].emer` | `6` |  |
| `META.SHOP.cosEmer` | `[6,8,10,12,14]` | コスチューム1つ（セットごと。えらべる） |
| `META.SHOP.items[0].emer` | `3` |  |
| `META.SHOP.items[1].emer` | `4` |  |
| `META.SHOP.items[2].coin` | `600` |  |
| `META.SHOP.items[3].emer` | `12` |  |
| `META.SHOP.items[4].emer` | `5` |  |
| `META.SHOP.items[4].coinGet` | `4000` |  |
