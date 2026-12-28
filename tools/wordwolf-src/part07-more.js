// AIで下書きして確かめた追加のペア（2026-12-29）。ヒントの部品は part01〜06 のものと、ここの vocab を使う
// ペアの形：  日本語A|English A|key key key || 日本語B|English B|key key key
'use strict';
module.exports = {
  vocab: `
m_lookdown|下を見おろせます。|You can look down from it.
m_lightsea|夜に明かりをつけます。|It is lit up at night.
m_name|名前を書いておく人が多いです。|Many people write their name on it.
m_rare|たまにしかありません。|It only happens now and then.
m_hands|手をしっかり使います。|You need a good grip or firm hands.
m_building|大きな建物で働くことがあります。|They may work in large buildings.
m_calendar|カレンダーにのっています。|It is marked on calendars.
m_look|楽しみに待つ人がいます。|People look forward to it.
m_stackup|重ねてあります。|It is stacked up.
m_many|たくさん集めて作ります。|It takes a great many of them.
m_breeze|風に関わります。|It has to do with a breeze.
m_orbit|地球のまわりを飛ぶことがあります。|It may fly around the Earth.
m_near|山の近くで見かけます。|You see it near mountains.
m_theater|大きなスクリーンでも見られます。|You can see it on a big screen too.
m_wrapleaf|葉っぱで包んであります。|It is wrapped in a leaf.
m_doll|女の子や動物の姿のものがあります。|Some look like girls or animals.
m_block|組み立てて形を作ります。|You put pieces together to make shapes.
m_secret|人に見せないこともあります。|People sometimes keep it private.
m_wait|順番を待つことがあります。|You may have to wait your turn.
m_measureland|高さがあって、遠くまで見えます。|It is tall, and you can see far.
m_cross|向こう側へわたるときに使います。|You use it to get to the other side.
m_underway|土や山の中を通ります。|It goes through earth or a mountain.
m_costume|ふだんとちがう姿になる人がいます。|Some people dress up differently.
m_gift|プレゼントをおくります。|Gifts are given.
m_feb|寒い時期の行事です。|It is an event in the cold season.
m_flash|ピカッと光ります。|It flashes.
m_wall|かべにかけたり、はったりします。|You hang it or stick it on a wall.
m_date|日にちに関わります。|It has to do with dates.
m_spice|料理に少しだけ使います。|You use just a little in cooking.
m_grain|さらさらした粒です。|It is made of fine grains.
m_liquid|とろりとした液体です。|It is a thick liquid.
m_spread|パンにぬることがあります。|You may spread it on toast.
m_ground|地面の近くで見かけます。|You see it near the ground.
`,
  pairs: {
    0: `
春巻き|spring roll|chinese fried crunchy rolled hand dip || 小籠包|soup dumpling|chinese steamed dumpling juicy hotdish
麻婆豆腐|mapo tofu|chinese spicy hotdish rice spoon beans || エビチリ|chili shrimp|chinese spicy hotdish rice seafood ketchup
ビビンバ|bibimbap|bowl riceitself spoon spicy veggie || キムチ鍋|kimchi hot pot|pot share spicy hotdish veggie winter
ステーキ|steak|western meat beef panfried fork juicy || ローストビーフ|roast beef|western meat beef baked sliced coldeat
ホットドッグ|hot dog|bread hand meat ketchup western || トースト|toast|bread hand breakfast crunchy baked m_spread
赤飯|red bean rice|riceitself beans chopsticks japanese steamed || 炊き込みご飯|mixed rice|riceitself chopsticks japanese veggie soysauce
ちらし寿し|scattered sushi|riceitself vinegar seafood colorful share || 手巻き寿し|hand-rolled sushi|riceitself vinegar seafood seaweed hand share rolled
冷やし中華|cold ramen salad|noodle summer coldeat veggie sour chopsticks || つけ麺|dipping noodles|noodle dip thicknoodle slurp chopsticks
もんじゃ|monjayaki|flour panfried share soft || チヂミ|Korean pancake|flour panfried share round dip
茶碗蒸し|savory egg custard|egg steamed soft hotdish spoon japanese || 湯豆腐|simmered tofu|beans pot soft hotdish winter japanese
塩|salt|m_spice m_grain white salty || 砂糖|sugar|m_spice m_grain white sweet
はちみつ|honey|m_liquid sweet m_spread yellow || ジャム|jam|sweet m_spread fruitused colorful
マヨネーズ|mayonnaise|m_spice egg sour soft || マスタード|mustard|m_spice yellow spicy soft
おせち|New Year feast|newyear share japanese colorful sidedish || お子様ランチ|kids' meal|western colorful sidedish small`,
    1: `
マシュマロ|marshmallow|soft white sweet snack small || 綿菓子|cotton candy|soft white sweet snack stick festival melt
シュークリーム|cream puff|cream baked sweet round egg dessert || エクレア|eclair|cream baked sweet chocolate dessert
マカロン|macaron|colorful round small sweet baked layered || フィナンシェ|financier|brown small sweet baked blockshape
柏餅|oak leaf rice cake|m_wrapleaf beanpaste chewy sweet japanese || 桜餅|cherry blossom rice cake|m_wrapleaf beanpaste chewy sweet japanese colorful salty
みたらし団子|sweet soy dumplings|stick chewy sweet soysauce brown || きな粉餅|soy flour rice cake|chewy sweet beans yellow
レモネード|lemonade|drink colddrink sour sweet fruitused cup || スムージー|smoothie|drink colddrink fruitused healthy cup veggie
ソフトクリーム|soft serve|coldeat sweet cream summer melt || シャーベット|sorbet|coldeat sweet summer melt fruitused
ビスケット|biscuit|snack baked flour crunchy sweet || クラッカー|cracker|snack baked flour crunchy salty thin
アップルパイ|apple pie|fruitused baked layered western crunchy || フルーツタルト|fruit tart|fruitused baked western colorful cream
杏仁豆腐|almond jelly|white soft coldeat chinese sweet spoon || ごま団子|sesame ball|chinese sweet fried round beanpaste chewy`,
    2: `
ビーバー|beaver|fur teeth swim rodent || カワウソ|otter|fur swim teeth carnivore smart
ハリネズミ|hedgehog|tiny nightactive pet omnivore || ヤマアラシ|porcupine|rodent nightactive eatsgrass
サイ|rhinoceros|huge horn eatsgrass grey wild || バッファロー|buffalo|huge horn eatsgrass flock wild
アルパカ|alpaca|wool fur longneck farm eatsgrass || トナカイ|reindeer|antlers fur coldplace eatsgrass flock
セイウチ|walrus|tusks fat sea coldplace swim || トド|sea lion|fat sea coldplace swim carnivore
モルモット|guinea pig|rodent tiny pet fur eatsgrass || チンチラ|chinchilla|rodent tiny pet fur grey jump
アライグマ|raccoon|stripes omnivore hands nightactive climb || レッサーパンダ|red panda|stripes bamboo climb bushytail
カメレオン|chameleon|reptile climb slowmove longtail || イグアナ|iguana|reptile climb eatsgrass longtail
カモノハシ|platypus|eggs australia swim mammal fur || ハリモグラ|echidna|eggs australia dig mammal`,
    3: `
キツツキ|woodpecker|bird wings beak nest forest || ウグイス|bush warbler|bird wings beak nest chirp
クジャク|peacock|bird bigbirds colorfulb feathers || フラミンゴ|flamingo|bird longlegs pink flock feathers
ハクチョウ|swan|bird whiteb swimbird migrate bigbirds || ペリカン|pelican|bird swimbird bigbirds beak shore
カマキリ|mantis|insect sixlegs hunt autumnbug || カゲロウ|mayfly|insect sixlegs river transparent
ミツバチ|honeybee|insect flowers sting colony nest || アブ|horsefly|insect flowers sixlegs summerbug
ダンゴムシ|pill bug|manylegs tiny wetbody m_ground || ミミズ|earthworm|nolegs wetbody underground longbody
アジ|horse mackerel|fish seafish eaten scales || ヒラメ|flounder|fish seafish eaten flat
クマノミ|clownfish|fish seafish orange stripes tiny || タツノオトシゴ|seahorse|fish seafish tiny slowmove
アサリ|clam|shell sea eaten tiny || ウニ|sea urchin|sea eaten sting2 black
ザリガニ|crayfish|claws river pond red shell || ヤドカリ|hermit crab|claws shore shell tiny`,
    4: `
橋|bridge|m_cross pl_outdoor pl_big || トンネル|tunnel|m_underway pl_dark pl_car
展望台|observation deck|m_measureland pl_ticket m_lookdown || 灯台|lighthouse|m_measureland pl_sea pl_outdoor m_lightsea
お城|castle|pl_japan pl_history pl_big m_measureland || 宮殿|palace|pl_history pl_big pl_gate
スケート場|ice rink|pl_big pl_kids pl_lively pl_indoor || ボウリング場|bowling alley|pl_big pl_lively pl_indoor pl_game
百貨店|department store|pl_big pl_money pl_indoor pl_food || 商店街|shopping street|pl_money pl_food pl_lively pl_outdoor
市役所|city hall|pl_big pl_indoor m_wait || 裁判所|courthouse|pl_big pl_quiet pl_indoor
幼稚園|kindergarten|pl_kids pl_swing pl_lively || 児童館|children's center|pl_kids pl_game pl_free pl_indoor
植物園|botanical garden|pl_flower pl_ticket pl_big pl_outdoor pl_quiet || 果樹園|orchard|pl_outdoor pl_big pl_vegetable
港|harbor|pl_sea pl_outdoor pl_big pl_morning || 魚市場|fish market|pl_sea pl_food pl_morning pl_lively pl_money
科学館|science museum|pl_kids pl_ticket pl_indoor pl_history || プラネタリウム|planetarium|pl_dark pl_seats pl_ticket pl_screen pl_quiet
雑貨屋|variety shop|pl_small pl_money pl_indoor || おもちゃ屋|toy store|pl_kids pl_money pl_indoor pl_game`,
    5: `
教科書|textbook|sc_read sc_class sc_home || 連絡帳|message notebook|sc_read sc_home sc_paper
うわばき|indoor shoes|sc_indoor sc_class m_name || 体操服|gym clothes|sc_move sc_outdoor m_name
飼育係|animal care helper|sc_duty sc_class sc_committee || 図書係|library helper|sc_duty sc_class sc_committee sc_read
自由研究|summer research project|sc_summer sc_homework sc_experiment sc_make || 読書感想文|book report|sc_summer sc_homework sc_read sc_paper
席替え|seat change|sc_class sc_indoor m_rare || 避難訓練|evacuation drill|sc_class sc_sound sc_outdoor m_rare
跳び箱|vaulting box|sc_move sc_indoor m_hands || 鉄棒|horizontal bar|sc_move sc_outdoor m_hands
合唱コンクール|choir contest|sc_sing sc_team sc_class sc_perform || 学芸会|school play|sc_perform sc_class sc_autumn`,
    6: `
マジシャン|magician|jb_speak jb_tools jb_night || お笑い芸人|comedian|jb_speak jb_team jb_travel
気象予報士|weather forecaster|jb_speak jb_study jb_sky jb_computer || アナウンサー|news anchor|jb_speak jb_indoor jb_photo
車掌|train conductor|jb_uniform jb_travel jb_drive || 客室乗務員|flight attendant|jb_uniform jb_travel jb_sky jb_food
指揮者|conductor|jb_team jb_study jb_speak || 作曲家|composer|jb_create jb_study jb_write
和菓子職人|Japanese sweets maker|jb_food jb_cook jb_create jb_tools || そば職人|soba maker|jb_food jb_cook jb_tools
助産師|midwife|jb_health jb_kids jb_night jb_study || 介護士|care worker|jb_health jb_help jb_night jb_team
警備員|security guard|jb_uniform jb_night jb_help m_building || 清掃員|cleaner|jb_uniform jb_tools m_building`,
    7: `
積み木|building blocks|m_block hb_indoor hb_toy hb_hands || プラモデル|plastic model kit|m_block hb_indoor hb_hands hb_make
編み物|knitting|hb_string hb_hands hb_make hb_indoor || 刺しゅう|embroidery|hb_string hb_hands hb_make hb_color
しりとり|word chain game|hb_group hb_think hb_indoor || なぞなぞ|riddles|hb_group hb_think hb_puzzle
福笑い|funny face game|hb_newyear hb_paper hb_group hb_indoor || 羽根つき|Japanese badminton|hb_newyear hb_outdoor hb_toy
砂遊び|sand play|hb_outdoor hb_make hb_hands hb_playground || 水鉄砲|water gun|hb_outdoor hb_water hb_chase
おままごと|playing house|hb_group hb_indoor hb_toy || 着せ替え人形|dress-up doll|hb_indoor hb_toy m_doll hb_alone
シーソー|seesaw|hb_playground hb_group hb_outdoor || ジャングルジム|jungle gym|hb_playground hb_outdoor hb_group m_measureland
切手集め|stamp collecting|hb_paper hb_alone hb_indoor || 日記|diary|hb_paper hb_alone hb_indoor m_secret
椅子取りゲーム|musical chairs|hb_group hb_indoor hb_run || だるま落とし|daruma tower game|hb_toy hb_hands hb_luck hb_indoor`,
    8: `
リレー|relay race|sp_team sp_run sp_time || 障害物競走|obstacle race|sp_run sp_jump sp_time
綱引き|tug of war|sp_team sp_hand sp_outdoor || 玉入れ|ball toss game|sp_team sp_ball sp_aim sp_outdoor
相撲|sumo|sp_combat sp_japan sp_single || 合気道|aikido|sp_combat sp_japan sp_mat
アイスホッケー|ice hockey|sp_snow sp_team sp_goal sp_pole sp_winter || 雪合戦|snowball fight|sp_snow sp_team sp_aim sp_winter sp_outdoor
砲丸投げ|shot put|sp_ball sp_hand sp_single sp_olympic || やり投げ|javelin throw|sp_hand sp_single sp_olympic sp_run
トライアスロン|triathlon|sp_long sp_stamina sp_time sp_water sp_run || 駅伝|long-distance relay|sp_long sp_stamina sp_time sp_team sp_run`,
    9: `
加湿器|humidifier|tc_electric tc_living tc_noise || 除湿機|dehumidifier|tc_electric tc_noise tc_big
こたつ|heated table|tc_electric tc_heat tc_living tc_share || ストーブ|heater|tc_heat tc_living
懐中電灯|flashlight|tc_portable tc_battery m_flash || ランタン|lantern|tc_portable tc_battery
スピーカー|speaker|tc_sound tc_electric tc_living || マイク|microphone|tc_sound tc_electric tc_portable
自動販売機|vending machine|tc_electric tc_big tc_cool tc_heat || 券売機|ticket machine|tc_electric tc_big tc_print`,
    10: `
クリスマス|Christmas|cu_winter cu_decor m_gift cu_family cu_food || ハロウィン|Halloween|cu_autumn cu_decor cu_spirits m_costume
バレンタインデー|Valentine's Day|m_gift m_feb m_calendar || 敬老の日|Respect for the Aged Day|m_gift cu_autumn cu_family m_calendar
お年玉|New Year's money|cu_newyear cu_children cu_family m_gift m_look || 年賀状|New Year's card|cu_newyear cu_words m_look
獅子舞|lion dance|cu_newyear cu_dance cu_perform cu_festival || 能|Noh theater|cu_perform cu_dance cu_wear
鏡餅|New Year rice cake display|cu_newyear cu_decor cu_food m_stackup || 千羽鶴|thousand paper cranes|cu_decor cu_wish m_many
成人式|coming-of-age day|cu_kimono cu_family cu_winter || 結婚式|wedding|cu_kimono cu_family cu_food
風鈴|wind chime|cu_summer cu_decor m_breeze || うちわ|round paper fan|cu_summer cu_festival m_breeze`,
    11: `
カヤック|kayak|vh_water vh_one vh_balance vh_view || いかだ|raft|vh_water vh_few vh_old vh_slow
馬車|horse carriage|vh_old vh_wheels vh_few vh_road || 犬ぞり|dog sled|vh_old vh_few vh_balance
リフト|ski lift|vh_cable vh_view vh_high vh_few || ゴンドラ|gondola|vh_cable vh_view vh_high vh_ticket
クレーン車|crane truck|vh_work vh_wheels vh_engine vh_high || ダンプカー|dump truck|vh_work vh_wheels vh_engine vh_cargo
宇宙船|spaceship|vh_space vh_engine vh_fast m_orbit || 人工衛星|satellite|vh_space vh_electric m_orbit`,
    12: `
ワンピース|dress|cl_fashion cl_cool cl_loose || オーバーオール|overalls|cl_pocket cl_loose cl_bottom
指輪|ring|cl_hand cl_gift cl_fashion || イヤリング|earrings|cl_two cl_gift cl_fashion
下駄|wooden clogs|cl_foot cl_two cl_summer || 足袋|split-toe socks|cl_foot cl_two cl_formal
カーディガン|cardigan|cl_top cl_warm cl_knit || ベスト|vest|cl_top cl_formal cl_warm
スーツケース|suitcase|cl_carry cl_hold cl_pocket || エコバッグ|reusable bag|cl_carry cl_hold`,
    13: `
流れ星|shooting star|nt_sky nt_night nt_short nt_light nt_fast || 日食|solar eclipse|nt_sky nt_day nt_short nt_dark
砂漠|desert|nt_sand nt_hot nt_big nt_sun || 南極|Antarctica|nt_ice nt_cold nt_big nt_white
地震|earthquake|nt_sound nt_short nt_invisible || 津波|tsunami|nt_wave nt_water nt_big nt_fast
つらら|icicle|nt_ice nt_cold nt_season_winter || 雪だるま|snowman|nt_white nt_cold nt_season_winter nt_round
泉|spring water|nt_water nt_chilly nt_stand || 沼|marsh|nt_water nt_stand nt_fish
谷|valley|nt_big nt_flow nt_trees m_near || 崖|cliff|nt_high nt_big m_near`,
    14: `
カレンダー|calendar|m_wall m_date hm_paper || 壁紙|wallpaper|m_wall hm_paper hm_day
じゅうたん|carpet|hm_soft hm_warm || 畳|tatami mat|hm_japan hm_tatami
花瓶|vase|hm_glass hm_water hm_hold || 写真立て|photo frame|hm_glass hm_hold hm_wood
ハンガー|clothes hanger|hm_hold hm_day hm_metal || 洗濯ばさみ|clothespin|hm_small hm_garden hm_dry
雑巾|cleaning rag|hm_clean hm_water hm_dry || スポンジ|sponge|hm_clean hm_water hm_soap hm_soft`,
    15: `
ハーモニカ|harmonica|en_instr en_blow en_solo || 木琴|xylophone|en_instr en_hit en_band
トランペット|trumpet|en_instr en_blow en_brass en_band || サックス|saxophone|en_instr en_blow en_band en_solo
ドラム|drums|en_instr en_hit en_band en_big || シンバル|cymbals|en_instr en_hit en_band
ハープ|harp|en_instr en_string en_pluck en_big en_classic || 琴|koto|en_instr en_string en_pluck en_solo
バレエ|ballet|en_stage en_story en_audience en_classic || フラメンコ|flamenco|en_stage en_audience en_live
予告編|movie trailer|en_screen en_actors m_theater || エンドロール|end credits|en_screen en_ear m_theater
カスタネット|castanets|en_instr en_hit en_kids || タンバリン|tambourine|en_instr en_hit en_kids en_band`,
    16: `
ストロー|straw|kt_drink kt_plastic kt_cold || 爪楊枝|toothpick|kt_wood kt_eat
急須|Japanese teapot|kt_japan kt_lid kt_handle kt_hot kt_ceramic || 魔法瓶|vacuum flask|kt_lid kt_carry kt_hot kt_metal`,
    17: `
シール|sticker|st_stick st_kids st_paper st_small || スタンプ|rubber stamp|st_ink st_kids st_small
万年筆|fountain pen|st_write st_ink st_sharp || チョーク|chalk|st_write st_kids st_draw
原稿用紙|manuscript paper|st_paper st_write st_kids || 便せん|letter paper|st_paper st_write
しおり|bookmark|st_paper st_read st_small || ブックカバー|book cover|st_paper st_read
単語帳|flash cards|st_words st_pages st_small st_write || 百科事典|encyclopedia|st_words st_pages st_pictures st_read`,
    18: `
セロリ|celery|pt_veg pt_smell pt_salad pt_crunchy pt_green || パセリ|parsley|pt_veg pt_smell pt_green pt_leaf pt_small
グレープフルーツ|grapefruit|pt_fruit pt_round pt_sour pt_vitamin pt_juicy || ユズ|yuzu citrus|pt_fruit pt_round pt_sour pt_smell pt_winter pt_yellow
ライチ|lychee|pt_fruit pt_small pt_tropical pt_peel pt_juicy || ザクロ|pomegranate|pt_fruit pt_red pt_seed pt_autumn
ハクサイ|napa cabbage|pt_veg pt_leaf pt_winter pt_white pt_pickle || シュンギク|chrysanthemum greens|pt_veg pt_leaf pt_winter pt_smell pt_green
オクラ|okra|pt_veg pt_green pt_summer pt_seed || ゴーヤ|bitter melon|pt_veg pt_green pt_summer pt_kids pt_vine
マツタケ|matsutake mushroom|pt_mushroom pt_autumn pt_smell pt_brown || マッシュルーム|button mushroom|pt_mushroom pt_white pt_round pt_salad
サトイモ|taro root|pt_veg pt_underground pt_japan pt_cook || カブ|turnip|pt_veg pt_underground pt_white pt_pickle pt_round`,
  },
};
