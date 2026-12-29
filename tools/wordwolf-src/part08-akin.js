// tools/wordwolf-from-akin.js が あてっこの お題から 作った ペア（直接は 編集しない）
'use strict';
module.exports = {
  cats2: [["wchar","アニメ・ゲームのキャラ","Anime & game characters","char"],["wanime","まんが・アニメ","Manga & anime","work"],["wwork","映画・ゲーム・本","Movies, games & books","work"],["winst","楽器","Instruments","inst"],["wperson","れきしの人・有名人","People of the past","person"],["wworld","世界の場所・国","Places & countries","world"]],
  gen: `
gen.char.1|お話の中に出てきます。|They appear in a story.
gen.char.2|絵や映像で見ることができます。|You can see them in pictures or on screen.
gen.char.3|見た目に特徴があります。|They have a look of their own.
gen.char.4|性格が話題になります。|People talk about their personality.
gen.char.5|まねをする人がいます。|Some people imitate them.
gen.char.6|グッズになることがあります。|They can be turned into goods.
gen.char.7|好きな人がたくさんいます。|They have many fans.
gen.char.8|名前を聞くと顔がうかびます。|The name brings a face to mind.
gen.char.9|考えた作者がいます。|Someone created them.
gen.char.10|仲間やライバルがいます。|They have friends or rivals.
gen.char.11|見せ場があります。|They have their big moments.
gen.char.12|実際に会うことはむずかしいです。|It is hard to meet them for real.
gen.char.13|せりふや動きが思い出されます。|People remember their lines or moves.
gen.work.1|作った人がいます。|Someone made it.
gen.work.2|物語や世界があります。|It has a story or a world.
gen.work.3|題名があります。|It has a title.
gen.work.4|友だちと感想を話せます。|You can talk about it with friends.
gen.work.5|ひまなときに楽しめます。|You can enjoy it in your free time.
gen.work.6|最後まで見たくなります。|You want to get to the end.
gen.work.7|登場する人やものがあります。|There are people or things in it.
gen.work.8|好きな場面がある人もいます。|Some people have a favorite scene.
gen.work.9|ファンがいます。|It has fans.
gen.work.10|くり返し楽しむ人もいます。|Some enjoy it again and again.
gen.work.11|気分が変わります。|It can change your mood.
gen.work.12|国をこえて知られています。|It is known across borders.
gen.work.13|新しい発見があります。|You may discover something new.
gen.inst.1|音が出ます。|It makes sound.
gen.inst.2|練習すると上手になります。|You get better with practice.
gen.inst.3|曲の中で使われます。|It is used in tunes.
gen.inst.4|人前で使うことがあります。|It may be used in front of people.
gen.inst.5|大きさや形に種類があります。|It comes in sizes and shapes.
gen.inst.6|ていねいにあつかいます。|You handle it with care.
gen.inst.7|作る職人がいます。|There are makers who craft it.
gen.inst.8|聞いて楽しむ人がいます。|People enjoy listening to it.
gen.inst.9|音楽の時間に話題になります。|It may come up in music class.
gen.inst.10|ほかのものと合わせることもあります。|It can be used together with others.
gen.inst.11|手や体を使います。|You use your hands or body.
gen.inst.12|お店で見かけます。|You may see it in a shop.
gen.inst.13|リズムやメロディーに関わります。|It has to do with rhythm or melody.
gen.person.1|本にのっています。|You can read about them in books.
gen.person.2|名前がのこっています。|Their name lives on.
gen.person.3|今はもういません。|They are no longer alive.
gen.person.4|くわしく調べる人がいます。|Some people study them closely.
gen.person.5|写真や絵で見ることができます。|You can see them in photos or pictures.
gen.person.6|生まれた国や町があります。|They have a home country or town.
gen.person.7|仕事や活動で知られています。|They are known for their work.
gen.person.8|語りつがれています。|Their story is still told.
gen.person.9|テレビで取り上げられることがあります。|They may be featured on TV.
gen.person.10|学校で習うこともあります。|You may learn about them at school.
gen.person.11|あこがれる人がいます。|Some people look up to them.
gen.person.12|その時代に生きていました。|They lived in their own time.
gen.person.13|ゆかりの場所があります。|There are places linked to them.
gen.world.1|地図で探せます。|You can find it on a map.
gen.world.2|旅行で行く人がいます。|Some people travel there.
gen.world.3|写真で見ることができます。|You can see it in photos.
gen.world.4|名前を聞いたことがある人が多いです。|Many people have heard its name.
gen.world.5|そこでしか見られないものがあります。|There are things only seen there.
gen.world.6|近くに住む人がいます。|People live nearby.
gen.world.7|行き方を調べます。|You look up how to get there.
gen.world.8|思い出になります。|It makes memories.
gen.world.9|ニュースに出ることがあります。|It can be in the news.
gen.world.10|天気や季節で様子が変わります。|It changes with the weather or season.
gen.world.11|本やテレビで紹介されます。|Books and TV introduce it.
gen.world.12|おみやげがあることも多いです。|There are often souvenirs.
gen.world.13|日本から行くこともできます。|You can go there from Japan.`,
  vocab: `
ak0|動く絵のキャラクターです。|“Are they from a cartoon?” — yes.
ak1|ゲームのキャラクターです。|“Are they a video game character?” — yes.
ak2|映画のキャラクターです。|“Are they a film character?” — yes.
ak3|アメコミのキャラクターです。|“Are they an American comics character?” — yes.
ak4|テレビドラマのキャラクターです。|“Are they a TV series character?” — yes.
ak5|「キングダム」に出てきます。|“Do they appear in “Kingdom”?” — yes.
ak6|「ハウス・オブ・マウス」に出てきます。|“Do they appear in “Disney's House of Mouse”?” — yes.
ak7|「ロジャー・ラビット」に出てきます。|“Do they appear in “Who Framed Roger Rabbit”?” — yes.
ak8|「ミッキーマウス」に出てきます。|“Do they appear in “Mickey Mouse universe”?” — yes.
ak9|「ワンス・アポン・ア・スタジオ」に出てきます。|“Do they appear in “Once Upon a Studio”?” — yes.
ak10|「ミッキーのクリスマスの贈りもの」に出てきます。|“Do they appear in “Mickey's Once Upon a Christmas”?” — yes.
ak11|出てくる作品のジャンルに「ファンタジー」が入ります。|“Is “fantasy” a genre of their story?” — yes.
ak12|出てくる作品のジャンルに「冒険」が入ります。|“Is “adventure” a genre of their story?” — yes.
ak13|出てくる作品のジャンルに「コメディ」が入ります。|“Is “comedy” a genre of their story?” — yes.
ak14|出てくる作品のジャンルに「ロールプレイング」が入ります。|“Is “role-playing” a genre of their story?” — yes.
ak15|出てくる作品のジャンルに「SF」が入ります。|“Is “science fiction” a genre of their story?” — yes.
ak16|出てくる作品のジャンルに「子供向け」が入ります。|“Is “children's” a genre of their story?” — yes.
ak17|出てくる作品のジャンルに「ファミリー」が入ります。|“Is “family” a genre of their story?” — yes.
ak18|日本の作品に出てきます。|“Are they from a story made in Japan?” — yes.
ak19|アメリカの作品に出てきます。|“Are they from a story made in the United States?” — yes.
ak20|イギリスの作品に出てきます。|“Are they from a story made in the UK?” — yes.
ak21|カナダの作品に出てきます。|“Are they from a story made in Canada?” — yes.
ak22|イタリアの作品に出てきます。|“Are they from a story made in Italy?” — yes.
ak23|オーストラリアの作品に出てきます。|“Are they from a story made in Australia?” — yes.
ak24|小説や物語のキャラクターです。|“Are they from a novel or tale?” — yes.
ak25|「人間？」には「はい」です。|“Are they human?” — yes.
ak26|「ドクター・フー」に出てきます。|“Do they appear in “Doctor Who”?” — yes.
ak27|「トムとジェリー」に出てきます。|“Do they appear in “Tom and Jerry”?” — yes.
ak28|「シャーロック・ホームズ」に出てきます。|“Do they appear in “canon of Sherlock Holmes”?” — yes.
ak29|出てくる作品のジャンルに「アクション」が入ります。|“Is “action” a genre of their story?” — yes.
ak30|出てくる作品のジャンルに「ドラマ」が入ります。|“Is “drama” a genre of their story?” — yes.
ak31|出てくる作品のジャンルに「スリラー」が入ります。|“Is “thriller” a genre of their story?” — yes.
ak32|フランスの作品に出てきます。|“Are they from a story made in France?” — yes.
ak33|ドイツの作品に出てきます。|“Are they from a story made in Germany?” — yes.
ak34|ロシアの作品に出てきます。|“Are they from a story made in Russia?” — yes.
ak35|日本のアニメのキャラクターです。|“Are they a Japanese anime character?” — yes.
ak36|「スクービー・ドゥー」に出てきます。|“Do they appear in “Scooby-Doo”?” — yes.
ak37|「メリー・メロディーズ」に出てきます。|“Do they appear in “Merrie Melodies”?” — yes.
ak38|「オズ」に出てきます。|“Do they appear in “Oz universe”?” — yes.
ak39|「アース616」に出てきます。|“Do they appear in “Earth-616”?” — yes.
ak40|「MARVEL オールスターバトル」に出てきます。|“Do they appear in “Marvel Contest of Champions”?” — yes.
ak41|「アンキャニィX-MEN」に出てきます。|“Do they appear in “Uncanny X-Men”?” — yes.
ak42|「マーベル・」に出てきます。|“Do they appear in “Marvel Universe”?” — yes.
ak43|「スパイダーマン」に出てきます。|“Do they appear in “Spider-Man”?” — yes.
ak44|「シークレット・ウォーズ」に出てきます。|“Do they appear in “Secret Wars”?” — yes.
ak45|「ザ・インフィニティー・サーガ」に出てきます。|“Do they appear in “The Infinity Saga”?” — yes.
ak46|「アメイジング・スパイダーマン」に出てきます。|“Do they appear in “The Amazing Spider-Man”?” — yes.
ak47|「マーヴル・スーパーヒーローズ」に出てきます。|“Do they appear in “Marvel Super Heroes”?” — yes.
ak49|出てくる作品のジャンルに「ガチャ」が入ります。|“Is “gacha game” a genre of their story?” — yes.
ak50|出てくる作品のジャンルに「対戦型格闘」が入ります。|“Is “fighting game” a genre of their story?” — yes.
ak51|出てくる作品のジャンルに「スーパーヒーロー」が入ります。|“Is “superhero comics” a genre of their story?” — yes.
ak52|中国の作品に出てきます。|“Are they from a story made in China?” — yes.
ak53|髪の毛は「茶髪」です。|“Is their hair “brown hair”?” — yes.
ak54|していることのひとつが「スーパーヒーロー」です。|“Is one of their roles “superhero”?” — yes.
ak55|していることのひとつが「科学者」です。|“Is one of their roles “scientist”?” — yes.
ak56|「DC」に出てきます。|“Do they appear in “DC Universe”?” — yes.
ak57|「バットマン」に出てきます。|“Do they appear in “Batman”?” — yes.
ak58|「ジャスティス・リーグ」に出てきます。|“Do they appear in “Justice League”?” — yes.
ak59|「スーパーマン」に出てきます。|“Do they appear in “Superman: The Animated Series”?” — yes.
ak60|「スペース・ジャム」に出てきます。|“Do they appear in “Space Jam”?” — yes.
ak61|「DCアニメイテッド・」に出てきます。|“Do they appear in “DC Animated Universe”?” — yes.
ak63|「インジャスティス」に出てきます。|“Do they appear in “Injustice”?” — yes.
ak64|「レゴバットマン」に出てきます。|“Do they appear in “Lego Batman”?” — yes.
ak65|「レゴ」に出てきます。|“Do they appear in “Lego”?” — yes.
ak66|「レゴ・ディメンション」に出てきます。|“Do they appear in “Lego Dimensions”?” — yes.
ak68|「モータルコンバット」に出てきます。|“Do they appear in “Mortal Kombat”?” — yes.
ak69|「MultiVersus」に出てきます。|“Do they appear in “MultiVersus”?” — yes.
ak71|「LEGOムービー」に出てきます。|“Do they appear in “The LEGO Movie”?” — yes.
ak75|「ファイナル・クライシス」に出てきます。|“Do they appear in “Final Crisis”?” — yes.
ak76|していることのひとつが「自警団」です。|“Is one of their roles “vigilante”?” — yes.
ak77|していることのひとつが「格闘家」です。|“Is one of their roles “martial artist”?” — yes.
ak78|「ドナルド・ダック」に出てきます。|“Do they appear in “Donald Duck universe”?” — yes.
ak80|していることのひとつが「冒険者」です。|“Is one of their roles “adventurer”?” — yes.
ak83|「ヤング・スーパーマン」に出てきます。|“Do they appear in “Smallville”?” — yes.
ak85|「アクション・コミックス」に出てきます。|“Do they appear in “Action Comics”?” — yes.
ak93|性別は女性です。|“Are they female?” — yes.
ak94|髪の毛は「黒髪」です。|“Is their hair “black hair”?” — yes.
ak95|していることのひとつが「剣士」です。|“Is one of their roles “swordfighter”?” — yes.
ak96|「Kaamelott」に出てきます。|“Do they appear in “Kaamelott”?” — yes.
ak97|出てくる作品のジャンルに「海賊」が入ります。|“Is “pirate” a genre of their story?” — yes.
ak98|まんがのキャラクターです。|“Are they a manga character?” — yes.
ak99|「大乱闘スマッシュブラザーズ」に出てきます。|“Do they appear in “Super Smash Bros.”?” — yes.
ak100|「ザ・シンプソンズ」に出てきます。|“Do they appear in “The Simpsons”?” — yes.
ak101|「スーパーマリオ」に出てきます。|“Do they appear in “Super Mario universe”?” — yes.
ak102|「マリオ」に出てきます。|“Do they appear in “Mario”?” — yes.
ak103|「マリオパーティ」に出てきます。|“Do they appear in “Mario Party”?” — yes.
ak104|「スーパー マリオパーティ」に出てきます。|“Do they appear in “Super Mario Party”?” — yes.
ak105|「マリオ&ルイージRPG」に出てきます。|“Do they appear in “Mario & Luigi: Superstar Saga”?” — yes.
ak106|「ドクターマリオ」に出てきます。|“Do they appear in “Dr. Mario”?” — yes.
ak109|「魔法ワールド」に出てきます。|“Do they appear in “Wizarding World”?” — yes.
ak110|していることのひとつが「生徒」です。|“Is one of their roles “student”?” — yes.
ak111|「ハロウィン」に出てきます。|“Do they appear in “Halloween”?” — yes.
ak112|「ファミリー・ガイ」に出てきます。|“Do they appear in “Family Guy”?” — yes.
ak113|「スター・ウォーズ」に出てきます。|“Do they appear in “Star Wars”?” — yes.
ak114|「新三部作」に出てきます。|“Do they appear in “Star Wars prequel trilogy”?” — yes.
ak115|「レゴ スター・ウォーズ」に出てきます。|“Do they appear in “Lego Star Wars”?” — yes.
ak116|していることのひとつが「士官」です。|“Is one of their roles “military officer”?” — yes.
ak117|「ポケットモンスター」に出てきます。|“Do they appear in “Pokémon”?” — yes.
ak118|「名探偵ピカチュウ」に出てきます。|“Do they appear in “Detective Pikachu”?” — yes.
ak119|「テールズ・オブ・サスペンス」に出てきます。|“Do they appear in “Tales of Suspense”?” — yes.
ak120|「マハーバーラタ」に出てきます。|“Do they appear in “Mahabharata”?” — yes.
ak121|髪の毛は「赤毛」です。|“Is their hair “red hair”?” — yes.
ak122|していることのひとつが「魔法使い」です。|“Is one of their roles “magician”?” — yes.
ak123|していることのひとつが「海賊」です。|“Is one of their roles “pirate”?” — yes.
ak124|していることのひとつが「スパイ」です。|“Is one of their roles “spy”?” — yes.
ak125|「トールキンのレジェンダリウム」に出てきます。|“Do they appear in “Tolkien's legendarium”?” — yes.
ak126|「指輪物語」に出てきます。|“Do they appear in “The Lord of the Rings”?” — yes.
ak127|「ホビットの冒険」に出てきます。|“Do they appear in “The Hobbit”?” — yes.
ak128|「シルマリルの物語」に出てきます。|“Do they appear in “The Silmarillion”?” — yes.
ak129|「ティーン・タイタンズ」に出てきます。|“Do they appear in “Teen Titans”?” — yes.
ak130|「ルーニー・テューンズ」に出てきます。|“Do they appear in “Looney Tunes”?” — yes.
ak131|髪の毛は「金髪」です。|“Is their hair “blond hair”?” — yes.
ak132|「西遊記」に出てきます。|“Do they appear in “Journey to the West”?” — yes.
ak134|していることのひとつが「犯罪者」です。|“Is one of their roles “criminal”?” — yes.
ak135|「ソウルキャリバー」に出てきます。|“Do they appear in “Soulcalibur”?” — yes.
ak136|「ワンス・アポン・ア・タイム」に出てきます。|“Do they appear in “Once Upon a Time”?” — yes.
ak137|「ザ・マンダロリアン」に出てきます。|“Do they appear in “The Mandalorian”?” — yes.
ak138|「他のメディアに拡大したスター・ウォーズ」に出てきます。|“Do they appear in “Star Wars Legends”?” — yes.
ak139|していることのひとつが「政治家」です。|“Is one of their roles “politician”?” — yes.
ak140|「ジャーニー・イントゥ・ミステリー」に出てきます。|“Do they appear in “Journey into Mystery”?” — yes.
ak141|「スタートレック」に出てきます。|“Do they appear in “Star Trek”?” — yes.
ak142|「X-MEN」に出てきます。|“Do they appear in “X-Men”?” — yes.
ak143|「ウルヴァリン」に出てきます。|“Do they appear in “Wolverine”?” — yes.
ak144|「アルティメット・スパイダーマン」に出てきます。|“Do they appear in “Ultimate Spider-Man”?” — yes.
ak145|「スーパーヒーロー・スクワッド・ショー」に出てきます。|“Do they appear in “The Super Hero Squad Show”?” — yes.
ak146|していることのひとつが「傭兵」です。|“Is one of their roles “mercenary”?” — yes.
ak147|「NARUTO -ナルト-」に出てきます。|“Do they appear in “Naruto”?” — yes.
ak148|「JUMP FORCE」に出てきます。|“Do they appear in “Jump Force”?” — yes.
ak149|「ジェイスターズ ビクトリーバーサス」に出てきます。|“Do they appear in “J-Stars Victory Vs”?” — yes.
ak150|「バトルスタジアム D.O.N」に出てきます。|“Do they appear in “Battle Stadium D.O.N”?” — yes.
ak151|「参上! うずまきナルト」に出てきます。|“Do they appear in “Enter: Naruto Uzumaki!”?” — yes.
ak152|していることのひとつが「架空の忍者」です。|“Is one of their roles “fictional ninja”?” — yes.
ak153|していることのひとつが「兵士」です。|“Is one of their roles “soldier”?” — yes.
ak154|していることのひとつが「警察官」です。|“Is one of their roles “police officer”?” — yes.
ak155|「ホビット」に出てきます。|“Do they appear in “The Hobbit trilogy”?” — yes.
ak156|「ゴジラ」に出てきます。|“Do they appear in “Godzilla”?” — yes.
ak157|「アーサー王」に出てきます。|“Do they appear in “Arthurian universe”?” — yes.
ak158|「ドラゴンボール」に出てきます。|“Do they appear in “Dragon Ball”?” — yes.
ak159|していることのひとつが「戦士」です。|“Is one of their roles “warrior”?” — yes.
ak161|「ディフェンダーズ」に出てきます。|“Do they appear in “The Defenders”?” — yes.
ak162|「ハンニバル」に出てきます。|“Do they appear in “Hannibal”?” — yes.
ak163|「邪神ちゃんドロップキック」に出てきます。|“Do they appear in “Dropkick on My Devil!”?” — yes.
ak164|「初音ミク -Project DIVA-」に出てきます。|“Do they appear in “Hatsune Miku: Project DIVA”?” — yes.
ak165|「プロジェクトセカイ」に出てきます。|“Do they appear in “Hatsune Miku: Colorful Stage!”?” — yes.
ak166|「ＶＯＣＡＬＯＩＤ」に出てきます。|“Do they appear in “Vocaloid”?” — yes.
ak167|「Dead by Daylight」に出てきます。|“Do they appear in “Dead by Daylight”?” — yes.
ak169|髪の毛は「青髪」です。|“Is their hair “blue hair”?” — yes.
ak170|「ピーナッツ」に出てきます。|“Do they appear in “Peanuts”?” — yes.
ak172|髪の毛は「桃色の髪」です。|“Is their hair “pink hair”?” — yes.
ak173|していることのひとつが「医師」です。|“Is one of their roles “physician”?” — yes.
ak174|「ゴッドファーザー」に出てきます。|“Do they appear in “The Godfather”?” — yes.
ak175|「カービィシリーズ」に出てきます。|“Do they appear in “Kirby universe”?” — yes.
ak176|「星のカービィ」に出てきます。|“Do they appear in “Kirby”?” — yes.
ak178|「新スタートレック」に出てきます。|“Do they appear in “Star Trek: The Next Generation”?” — yes.
ak179|「ジェームズ・ボンド」に出てきます。|“Do they appear in “James Bond”?” — yes.
ak180|「ジェームス・ボンド」に出てきます。|“Do they appear in “James Bond”?” — yes.
ak181|「007」に出てきます。|“Do they appear in “James Bond”?” — yes.
ak182|「ルパン三世」に出てきます。|“Do they appear in “Lupin III”?” — yes.
ak183|「ゲーム・オブ・スローンズ」に出てきます。|“Do they appear in “Game of Thrones”?” — yes.
ak184|「氷と炎の歌」に出てきます。|“Do they appear in “World of Ice and Fire”?” — yes.
ak185|「王の乱立」に出てきます。|“Do they appear in “The North Remembers”?” — yes.
ak186|「竜との舞踏」に出てきます。|“Do they appear in “A Dance with Dragons”?” — yes.
ak187|「義なき男」に出てきます。|“Do they appear in “A Man Without Honor”?” — yes.
ak188|「シャー・ナーメ」に出てきます。|“Do they appear in “Shahnameh”?” — yes.
ak189|「タンタンの冒険」に出てきます。|“Do they appear in “The Adventures of Tintin”?” — yes.
ak190|「ハレンの巨城」に出てきます。|“Do they appear in “The Ghost of Harrenhal”?” — yes.
ak192|「スポンジ・ボブ」に出てきます。|“Do they appear in “SpongeBob SquarePants”?” — yes.
ak193|「ニコロデオン オールスター大乱闘」に出てきます。|“Do they appear in “Nickelodeon All-Star Brawl”?” — yes.
ak194|していることのひとつが「高校生」です。|“Is one of their roles “high school student”?” — yes.
ak195|「スター・トレック」に出てきます。|“Do they appear in “Star Trek”?” — yes.
ak196|「Star Trek Online」に出てきます。|“Do they appear in “Star Trek Online”?” — yes.
ak197|「フェデレーション」に出てきます。|“Do they appear in “Federation”?” — yes.
ak198|「宇宙大作戦」に出てきます。|“Do they appear in “Star Trek: The Original Series”?” — yes.
ak202|「セサミストリート」に出てきます。|“Do they appear in “Sesame Street”?” — yes.
ak203|「セサミ・ストリート」に出てきます。|“Do they appear in “Sesame Street”?” — yes.
ak204|「マペット・ショー」に出てきます。|“Do they appear in “The Muppet Show”?” — yes.
ak205|「15.ai」に出てきます。|“Do they appear in “15.ai”?” — yes.
ak206|「トランスフォーマー」に出てきます。|“Do they appear in “Transformers”?” — yes.
ak207|「戦え!超ロボット生命体トランスフォーマー」に出てきます。|“Do they appear in “The Transformers”?” — yes.
ak208|出てくる作品のジャンルに「ロボット」が入ります。|“Is “mecha” a genre of their story?” — yes.
ak209|「フーニヴァース」に出てきます。|“Do they appear in “Whoniverse”?” — yes.
ak210|「秘密情報部トーチウッド」に出てきます。|“Do they appear in “Torchwood”?” — yes.
ak213|「グランド・セフト・オート」に出てきます。|“Do they appear in “Grand Theft Auto”?” — yes.
ak214|「BLEACH」に出てきます。|“Do they appear in “Bleach”?” — yes.
ak215|「ソニック」に出てきます。|“Do they appear in “Sonic the Hedgehog”?” — yes.
ak216|「ソニックランナーズ」に出てきます。|“Do they appear in “Sonic Runners”?” — yes.
ak217|「シュガー・ラッシュ」に出てきます。|“Do they appear in “Wreck-It Ralph”?” — yes.
ak218|「シャドウ・ザ・ヘッジホッグ」に出てきます。|“Do they appear in “Shadow the Hedgehog”?” — yes.
ak219|「ソニックフォース」に出てきます。|“Do they appear in “Sonic Forces”?” — yes.
ak220|「ソニックアドベンチャー」に出てきます。|“Do they appear in “Sonic Adventure”?” — yes.
ak223|「ロッキー」に出てきます。|“Do they appear in “Rocky”?” — yes.
ak224|「ベター・コール・ソウル」に出てきます。|“Do they appear in “Better Call Saul”?” — yes.
ak225|「ブレイキング・バッド」に出てきます。|“Do they appear in “Breaking Bad”?” — yes.
ak226|「アバター」に出てきます。|“Do they appear in “World of Avatar”?” — yes.
ak227|「ザ・レジェンド・オブ・コーラ」に出てきます。|“Do they appear in “The Legend of Korra”?” — yes.
ak228|「ゼルダ無双」に出てきます。|“Do they appear in “Hyrule Warriors”?” — yes.
ak229|「鏡の国のアリス」に出てきます。|“Do they appear in “Through the Looking-Glass”?” — yes.
ak230|「プリズン・ブレイク」に出てきます。|“Do they appear in “Prison Break”?” — yes.
ak231|「DEATH NOTE」に出てきます。|“Do they appear in “Death Note”?” — yes.
ak232|「ONE PIECE」に出てきます。|“Do they appear in “One Piece”?” — yes.
ak235|「ジャングルブック」に出てきます。|“Do they appear in “The Jungle Book”?” — yes.
ak236|出てくる作品のジャンルに「ダーク・ファンタジー」が入ります。|“Is “dark fantasy” a genre of their story?” — yes.
ak237|「劇場版 NARUTO -ナルト- 疾風伝」に出てきます。|“Do they appear in “Naruto Shippuden the Movie”?” — yes.
ak240|「アリス・イン・ワンダーランド」に出てきます。|“Do they appear in “Alice in Wonderland”?” — yes.
ak241|「カーズ」に出てきます。|“Do they appear in “Cars”?” — yes.
ak242|「ライオン・キング」に出てきます。|“Do they appear in “The Lion King”?” — yes.
ak243|「ナルニア国物語」に出てきます。|“Do they appear in “The Chronicles of Narnia”?” — yes.
ak244|「ナルニア地方」に出てきます。|“Do they appear in “Narnia universe”?” — yes.
ak245|「さいごの戦い」に出てきます。|“Do they appear in “The Last Battle”?” — yes.
ak246|「カスピアン王子のつのぶえ」に出てきます。|“Do they appear in “Prince Caspian”?” — yes.
ak248|「美少女戦士セーラームーン」に出てきます。|“Do they appear in “Sailor Moon”?” — yes.
ak249|「セーラームーン」に出てきます。|“Do they appear in “Sailor Moon universe”?” — yes.
ak250|「劇場版美少女戦士セーラームーンS」に出てきます。|“Do they appear in “Sailor Moon S: The Movie”?” — yes.
ak252|していることのひとつが「中学生」です。|“Is one of their roles “middle school student”?” — yes.
ak255|「アサシンクリード」に出てきます。|“Do they appear in “Assassin's Creed universe”?” — yes.
ak257|「夏の夜の夢」に出てきます。|“Do they appear in “A Midsummer Night's Dream”?” — yes.
ak258|アニメ映画です。|“Is it an anime film?” — yes.
ak259|ジャンルに「ファンタジー」が入ります。|“Is “fantasy” one of its genres?” — yes.
ak260|1979年以降に世に出ました。|“Did it come out in 1979 or later?” — yes.
ak261|1987年以降に世に出ました。|“Did it come out in 1987 or later?” — yes.
ak262|1994年以降に世に出ました。|“Did it come out in 1994 or later?” — yes.
ak263|1999年以降に世に出ました。|“Did it come out in 1999 or later?” — yes.
ak264|「まんが？」には「はい」です。|“Is it a manga?” — yes.
ak265|ジャンルに「アクション」が入ります。|“Is “action” one of its genres?” — yes.
ak266|ジャンルに「冒険」が入ります。|“Is “adventure” one of its genres?” — yes.
ak267|ジャンルに「ダーク・ファンタジー」が入ります。|“Is “dark fantasy” one of its genres?” — yes.
ak268|2002年以降に世に出ました。|“Did it come out in 2002 or later?” — yes.
ak269|2004年以降に世に出ました。|“Did it come out in 2004 or later?” — yes.
ak270|2006年以降に世に出ました。|“Did it come out in 2006 or later?” — yes.
ak271|2009年以降に世に出ました。|“Did it come out in 2009 or later?” — yes.
ak272|「テレビアニメ？」には「はい」です。|“Is it a TV anime series?” — yes.
ak273|ジャンルに「ドラマ」が入ります。|“Is “drama” one of its genres?” — yes.
ak274|ジャンルに「ロボット」が入ります。|“Is “mecha” one of its genres?” — yes.
ak275|2011年以降に世に出ました。|“Did it come out in 2011 or later?” — yes.
ak276|2013年以降に世に出ました。|“Did it come out in 2013 or later?” — yes.
ak277|2015年以降に世に出ました。|“Did it come out in 2015 or later?” — yes.
ak278|ジャンルに「SF」が入ります。|“Is “science fiction” one of its genres?” — yes.
ak279|ジャンルに「魔法少女」が入ります。|“Is “magical girl” one of its genres?” — yes.
ak280|ジャンルに「コメディ」が入ります。|“Is “comedy” one of its genres?” — yes.
ak281|ジャンルに「ミステリー」が入ります。|“Is “mystery” one of its genres?” — yes.
ak282|ジャンルに「ホラー」が入ります。|“Is “horror” one of its genres?” — yes.
ak283|2017年以降に世に出ました。|“Did it come out in 2017 or later?” — yes.
ak284|2019年以降に世に出ました。|“Did it come out in 2019 or later?” — yes.
ak285|2021年以降に世に出ました。|“Did it come out in 2021 or later?” — yes.
ak286|2023年以降に世に出ました。|“Did it come out in 2023 or later?” — yes.
ak287|ジャンルに「学園」が入ります。|“Is “school” one of its genres?” — yes.
ak288|ジャンルに「恋愛」が入ります。|“Is “romance” one of its genres?” — yes.
ak289|ジャンルに「日常」が入ります。|“Is “slice of life” one of its genres?” — yes.
ak290|ジャンルに「ラブコメ」が入ります。|“Is “romantic comedy” one of its genres?” — yes.
ak291|ジャンルに「ハーレム」が入ります。|“Is “harem” one of its genres?” — yes.
ak292|ジャンルに「歴史」が入ります。|“Is “historical” one of its genres?” — yes.
ak293|ジャンルに「スリラー」が入ります。|“Is “thriller” one of its genres?” — yes.
ak294|ジャンルに「クライム」が入ります。|“Is “crime” one of its genres?” — yes.
ak295|ジャンルに「クライム・スリラー」が入ります。|“Is “crime thriller” one of its genres?” — yes.
ak296|ジャンルに「サスペンス」が入ります。|“Is “suspense” one of its genres?” — yes.
ak297|アメリカの作品です。|“Is it from the United States?” — yes.
ak298|イタリアの作品です。|“Is it from Italy?” — yes.
ak299|1960年以降に世に出ました。|“Did it come out in 1960 or later?” — yes.
ak300|1969年以降に世に出ました。|“Did it come out in 1969 or later?” — yes.
ak301|ジャンルに「フィルム・ノワール」が入ります。|“Is “film noir” one of its genres?” — yes.
ak302|1980年以降に世に出ました。|“Did it come out in 1980 or later?” — yes.
ak303|1988年以降に世に出ました。|“Did it come out in 1988 or later?” — yes.
ak304|ジャンルに「伝記」が入ります。|“Is “biographical” one of its genres?” — yes.
ak305|ジャンルに「ディストピア」が入ります。|“Is “dystopian” one of its genres?” — yes.
ak306|イギリスの作品です。|“Is it from the UK?” — yes.
ak307|1998年以降に世に出ました。|“Did it come out in 1998 or later?” — yes.
ak308|2005年以降に世に出ました。|“Did it come out in 2005 or later?” — yes.
ak309|2007年以降に世に出ました。|“Did it come out in 2007 or later?” — yes.
ak310|2010年以降に世に出ました。|“Did it come out in 2010 or later?” — yes.
ak311|2012年以降に世に出ました。|“Did it come out in 2012 or later?” — yes.
ak312|2014年以降に世に出ました。|“Did it come out in 2014 or later?” — yes.
ak313|ジャンルに「ミステリ」が入ります。|“Is “mystery” one of its genres?” — yes.
ak314|ジャンルに「強盗」が入ります。|“Is “heist” one of its genres?” — yes.
ak315|ジャンルに「ネオ・ノワール」が入ります。|“Is “neo-noir” one of its genres?” — yes.
ak316|香港の作品です。|“Is it from Hong Kong?” — yes.
ak317|2016年以降に世に出ました。|“Did it come out in 2016 or later?” — yes.
ak318|ジャンルに「ミュージカル」が入ります。|“Is “musical” one of its genres?” — yes.
ak319|フランスの作品です。|“Is it from France?” — yes.
ak320|ドイツの作品です。|“Is it from Germany?” — yes.
ak321|ポーランドの作品です。|“Is it from Poland?” — yes.
ak322|ジャンルに「青春」が入ります。|“Is “teen” one of its genres?” — yes.
ak323|日本の作品です。|“Is it from Japan?” — yes.
ak324|ジャンルに「西部劇」が入ります。|“Is “Western” one of its genres?” — yes.
ak325|ジャンルに「バディフィルム」が入ります。|“Is “buddy” one of its genres?” — yes.
ak326|ジャンルに「ファミリー」が入ります。|“Is “family” one of its genres?” — yes.
ak327|ロシアの作品です。|“Is it from Russia?” — yes.
ak328|ジャンルに「子供向け」が入ります。|“Is “children's” one of its genres?” — yes.
ak329|ジャンルに「クリスマス」が入ります。|“Is “Christmas” one of its genres?” — yes.
ak330|メキシコの作品です。|“Is it from Mexico?” — yes.
ak331|中国の作品です。|“Is it from China?” — yes.
ak332|スウェーデンの作品です。|“Is it from Sweden?” — yes.
ak333|スペインの作品です。|“Is it from Spain?” — yes.
ak334|インドの作品です。|“Is it from India?” — yes.
ak335|ジャンルに「スーパーヒーロー」が入ります。|“Is “superhero” one of its genres?” — yes.
ak336|ジャンルに「終末もの」が入ります。|“Is “post-apocalyptic” one of its genres?” — yes.
ak337|ジャンルに「ロマンティック・コメディ」が入ります。|“Is “romantic comedy” one of its genres?” — yes.
ak338|ジャンルに「スパイ」が入ります。|“Is “spy” one of its genres?” — yes.
ak339|オーストラリアの作品です。|“Is it from Australia?” — yes.
ak340|ベルギーの作品です。|“Is it from Belgium?” — yes.
ak341|1986年以降に世に出ました。|“Did it come out in 1986 or later?” — yes.
ak342|1990年以降に世に出ました。|“Did it come out in 1990 or later?” — yes.
ak343|1993年以降に世に出ました。|“Did it come out in 1993 or later?” — yes.
ak344|1996年以降に世に出ました。|“Did it come out in 1996 or later?” — yes.
ak345|ジャンルに「迷路」が入ります。|“Is “maze” one of its genres?” — yes.
ak346|ジャンルに「ファーストパーソン・シューティング」が入ります。|“Is “first-person shooter” one of its genres?” — yes.
ak347|ジャンルに「スポーツ」が入ります。|“Is “sports” one of its genres?” — yes.
ak348|ジャンルに「アクションアドベンチャー」が入ります。|“Is “action-adventure game” one of its genres?” — yes.
ak349|カナダの作品です。|“Is it from Canada?” — yes.
ak350|ジャンルに「ストラテジー」が入ります。|“Is “strategy” one of its genres?” — yes.
ak351|ジャンルに「リアルタイム・ストラテジー」が入ります。|“Is “real-time strategy” one of its genres?” — yes.
ak352|ジャンルに「シューティング」が入ります。|“Is “shoot 'em up” one of its genres?” — yes.
ak353|ジャンルに「サードパーソン・シューティング」が入ります。|“Is “third-person shooter” one of its genres?” — yes.
ak354|ジャンルに「ステルス」が入ります。|“Is “stealth game” one of its genres?” — yes.
ak355|ジャンルに「パズル」が入ります。|“Is “puzzle” one of its genres?” — yes.
ak356|ジャンルに「ロールプレイング」が入ります。|“Is “role-playing” one of its genres?” — yes.
ak357|ジャンルに「アクションロールプレイング」が入ります。|“Is “action role-playing game” one of its genres?” — yes.
ak358|ジャンルに「プラットフォーム・」が入ります。|“Is “platform game” one of its genres?” — yes.
ak359|ジャンルに「サバイバル・ホラー」が入ります。|“Is “survival horror” one of its genres?” — yes.
ak360|ジャンルに「サイコロジカルホラー」が入ります。|“Is “psychological horror” one of its genres?” — yes.
ak361|ジャンルに「サイバーパンク」が入ります。|“Is “cyberpunk” one of its genres?” — yes.
ak362|ジャンルに「サッカー」が入ります。|“Is “association football” one of its genres?” — yes.
ak363|ジャンルに「ハックアンドスラッシュ」が入ります。|“Is “hack and slash” one of its genres?” — yes.
ak364|ジャンルに「ビジュアルノベル」が入ります。|“Is “visual novel” one of its genres?” — yes.
ak365|ジャンルに「文明崩壊後の世界が描かれた」が入ります。|“Is “post-apocalyptic” one of its genres?” — yes.
ak366|大韓民国の作品です。|“Is it from South Korea?” — yes.
ak367|ジャンルに「音楽」が入ります。|“Is “music” one of its genres?” — yes.
ak368|ジャンルに「メトロイドヴァニア」が入ります。|“Is “Metroidvania” one of its genres?” — yes.
ak369|ジャンルに「レース」が入ります。|“Is “racing” one of its genres?” — yes.
ak370|ジャンルに「パーティ」が入ります。|“Is “party” one of its genres?” — yes.
ak371|ジャンルに「シミュレーションロールプレイング」が入ります。|“Is “tactical role-playing game” one of its genres?” — yes.
ak372|ジャンルに「ガチャ」が入ります。|“Is “gacha game” one of its genres?” — yes.
ak373|2020年以降に世に出ました。|“Did it come out in 2020 or later?” — yes.
ak374|ジャンルに「対戦型格闘」が入ります。|“Is “fighting game” one of its genres?” — yes.
ak375|ジャンルに「ベルトスクロールアクション」が入ります。|“Is “beat 'em up” one of its genres?” — yes.
ak376|種類は「聖典」です。|“Is it a religious text?” — yes.
ak377|種類は「著作物」です。|“Is it a written work?” — yes.
ak378|ジャンルに「叙事詩」が入ります。|“Is “epic poem” one of its genres?” — yes.
ak379|古代ギリシアの作品です。|“Is it from Ancient Greece?” — yes.
ak380|ジャンルに「児童向け」が入ります。|“Is “children's” one of its genres?” — yes.
ak381|ジャンルに「哲学」が入ります。|“Is “philosophical” one of its genres?” — yes.
ak382|1500年以降に世に出ました。|“Did it come out in 1500 or later?” — yes.
ak383|1720年以降に世に出ました。|“Did it come out in 1720 or later?” — yes.
ak384|1810年以降に世に出ました。|“Did it come out in 1810 or later?” — yes.
ak385|1840年以降に世に出ました。|“Did it come out in 1840 or later?” — yes.
ak386|1880年以降に世に出ました。|“Did it come out in 1880 or later?” — yes.
ak387|1890年以降に世に出ました。|“Did it come out in 1890 or later?” — yes.
ak388|1910年以降に世に出ました。|“Did it come out in 1910 or later?” — yes.
ak389|1930年以降に世に出ました。|“Did it come out in 1930 or later?” — yes.
ak390|1940年以降に世に出ました。|“Did it come out in 1940 or later?” — yes.
ak391|1950年以降に世に出ました。|“Did it come out in 1950 or later?” — yes.
ak393|ジャンルに「専門書」が入ります。|“Is “treatise” one of its genres?” — yes.
ak394|ジャンルに「ディストピアン」が入ります。|“Is “dystopian” one of its genres?” — yes.
ak395|ジャンルに「寓話」が入ります。|“Is “fable” one of its genres?” — yes.
ak396|ジャンルに「犯罪」が入ります。|“Is “crime” one of its genres?” — yes.
ak397|デンマークの作品です。|“Is it from Denmark?” — yes.
ak399|ジャンルに「自伝」が入ります。|“Is “autobiography” one of its genres?” — yes.
ak400|ジャンルに「随筆」が入ります。|“Is “essay” one of its genres?” — yes.
ak401|ジャンルに「メルヘン」が入ります。|“Is “fairy tale” one of its genres?” — yes.
ak402|ジャンルに「教養小説」が入ります。|“Is “Bildungsroman” one of its genres?” — yes.
ak403|ジャンルに「推理・探偵」が入ります。|“Is “detective” one of its genres?” — yes.
ak404|1982年以降に世に出ました。|“Did it come out in 1982 or later?” — yes.
ak405|オーストリアの作品です。|“Is it from Austria?” — yes.
ak406|ジャンルに「ゴシック」が入ります。|“Is “Gothic” one of its genres?” — yes.
ak407|「弦楽器？」には「はい」です。|“Is it a string instrument?” — yes.
ak408|「オーケストラでよく使う？」には「はい」です。|“Is it often used in orchestras?” — yes.
ak409|「ロックやジャズでよく使う？」には「はい」です。|“Is it often used in rock or jazz?” — yes.
ak410|「弦楽器」のなかまです。|“Is it a kind of string instrument?” — yes.
ak411|「擦弦楽器」のなかまです。|“Is it a kind of bowed string instrument?” — yes.
ak412|「けんばんがある？」には「はい」です。|“Does it have a keyboard?” — yes.
ak413|「鍵盤楽器」のなかまです。|“Is it a kind of keyboard instrument?” — yes.
ak414|「電気や電子で音を出す？」には「はい」です。|“Is it electric or electronic?” — yes.
ak415|「打楽器？」には「はい」です。|“Is it a percussion instrument?” — yes.
ak416|「打楽器」のなかまです。|“Is it a kind of percussion instrument?” — yes.
ak417|「鐘」のなかまです。|“Is it a kind of bell?” — yes.
ak418|「木管楽器？」には「はい」です。|“Is it a woodwind instrument?” — yes.
ak419|「口で吹く？」には「はい」です。|“Do you blow into it with your mouth?” — yes.
ak420|「吹奏楽でよく使う？」には「はい」です。|“Is it often used in wind bands?” — yes.
ak421|「管楽器」のなかまです。|“Is it a kind of wind instrument?” — yes.
ak422|「木管楽器」のなかまです。|“Is it a kind of woodwind instrument?” — yes.
ak423|「リード楽器」のなかまです。|“Is it a kind of reed instrument?” — yes.
ak424|「単簧楽器」のなかまです。|“Is it a kind of single-reed instrument?” — yes.
ak425|「移調楽器」のなかまです。|“Is it a kind of transposing instrument?” — yes.
ak426|「古楽器？」には「はい」です。|“Is it an early-music instrument?” — yes.
ak427|「笛」のなかまです。|“Is it a kind of flute?” — yes.
ak428|「ダブルリード」のなかまです。|“Is it a kind of double reed instrument?” — yes.
ak429|「オルガン」のなかまです。|“Is it a kind of organ?” — yes.
ak430|「ラメラフォン」のなかまです。|“Is it a kind of lamellophone?” — yes.
ak431|「撥弦楽器」のなかまです。|“Is it a kind of plucked string instrument?” — yes.
ak432|「金管楽器？」には「はい」です。|“Is it a brass instrument?” — yes.
ak433|「金管楽器」のなかまです。|“Is it a kind of brass instrument?” — yes.
ak434|「ギター」のなかまです。|“Is it a kind of guitar?” — yes.
ak435|「エレクトリック・ギター」のなかまです。|“Is it a kind of electric guitar?” — yes.
ak436|アメリカで生まれました。|“Is it from the United States?” — yes.
ak437|「ベース」のなかまです。|“Is it a kind of bass instrument?” — yes.
ak438|「ベース・ギター」のなかまです。|“Is it a kind of bass guitar?” — yes.
ak441|「バグパイプ」のなかまです。|“Is it a kind of bagpipe?” — yes.
ak442|「電子楽器」のなかまです。|“Is it a kind of electronic musical instrument?” — yes.
ak443|「シンセサイザー」のなかまです。|“Is it a kind of synthesizer?” — yes.
ak445|インドで生まれました。|“Is it from India?” — yes.
ak446|「横笛」のなかまです。|“Is it a kind of transverse flute?” — yes.
ak447|「日本のむかしからの楽器？」には「はい」です。|“Is it a traditional Japanese instrument?” — yes.
ak448|「スパイクリュート」のなかまです。|“Is it a kind of spike lute?” — yes.
ak449|日本で生まれました。|“Is it from Japan?” — yes.
ak450|「太鼓」のなかまです。|“Is it a kind of drum?” — yes.
ak451|「アコースティック・ギター」のなかまです。|“Is it a kind of acoustic guitar?” — yes.
ak452|「ラトル」のなかまです。|“Is it a kind of rattle?” — yes.
ak453|中国で生まれました。|“Is it from China?” — yes.
ak454|「フレームドラム」のなかまです。|“Is it a kind of frame drum?” — yes.
ak455|「ピアノ」のなかまです。|“Is it a kind of piano?” — yes.
ak456|仕事や活動のひとつが「作曲家」です。|“Was one of their roles “composer”?” — yes.
ak457|仕事や活動のひとつが「音楽家」です。|“Was one of their roles “musician”?” — yes.
ak458|仕事や活動のひとつが「歌手」です。|“Was one of their roles “singer”?” — yes.
ak459|仕事や活動のひとつが「ソングライター」です。|“Was one of their roles “songwriter”?” — yes.
ak460|アメリカの人です。|“Were they from the United States?” — yes.
ak461|750年以降に生まれました。|“Were they born in 750 or later?” — yes.
ak462|1350年以降に生まれました。|“Were they born in 1350 or later?” — yes.
ak463|1570年以降に生まれました。|“Were they born in 1570 or later?” — yes.
ak464|1720年以降に生まれました。|“Were they born in 1720 or later?” — yes.
ak465|1790年以降に生まれました。|“Were they born in 1790 or later?” — yes.
ak466|1830年以降に生まれました。|“Were they born in 1830 or later?” — yes.
ak467|1860年以降に生まれました。|“Were they born in 1860 or later?” — yes.
ak468|1880年以降に生まれました。|“Were they born in 1880 or later?” — yes.
ak469|1890年以降に生まれました。|“Were they born in 1890 or later?” — yes.
ak470|1900年以降に生まれました。|“Were they born in 1900 or later?” — yes.
ak471|1910年以降に生まれました。|“Were they born in 1910 or later?” — yes.
ak472|1920年以降に生まれました。|“Were they born in 1920 or later?” — yes.
ak473|1930年以降に生まれました。|“Were they born in 1930 or later?” — yes.
ak474|1940年以降に生まれました。|“Were they born in 1940 or later?” — yes.
ak475|仕事や活動のひとつが「哲学者」です。|“Was one of their roles “philosopher”?” — yes.
ak476|仕事や活動のひとつが「著作家」です。|“Was one of their roles “writer”?” — yes.
ak477|仕事や活動のひとつが「教員」です。|“Was one of their roles “teacher”?” — yes.
ak478|仕事や活動のひとつが「政治家」です。|“Was one of their roles “politician”?” — yes.
ak479|仕事や活動のひとつが「詩人」です。|“Was one of their roles “poet”?” — yes.
ak480|仕事や活動のひとつが「ジャーナリスト」です。|“Was one of their roles “journalist”?” — yes.
ak481|仕事や活動のひとつが「歴史家」です。|“Was one of their roles “historian”?” — yes.
ak482|仕事や活動のひとつが「経済学者」です。|“Was one of their roles “economist”?” — yes.
ak483|ドイツの人です。|“Were they from Germany?” — yes.
ak484|仕事や活動のひとつが「画家」です。|“Was one of their roles “painter”?” — yes.
ak485|仕事や活動のひとつが「外交官」です。|“Was one of their roles “diplomat”?” — yes.
ak486|仕事や活動のひとつが「数学者」です。|“Was one of their roles “mathematician”?” — yes.
ak487|仕事や活動のひとつが「物理学者」です。|“Was one of their roles “physicist”?” — yes.
ak488|仕事や活動のひとつが「芸術家」です。|“Was one of their roles “artist”?” — yes.
ak489|仕事や活動のひとつが「エンジニア」です。|“Was one of their roles “engineer”?” — yes.
ak490|仕事や活動のひとつが「天文学者」です。|“Was one of their roles “astronomer”?” — yes.
ak491|仕事や活動のひとつが「発明家」です。|“Was one of their roles “inventor”?” — yes.
ak492|仕事や活動のひとつが「化学者」です。|“Was one of their roles “chemist”?” — yes.
ak493|仕事や活動のひとつが「植物学者」です。|“Was one of their roles “botanist”?” — yes.
ak494|仕事や活動のひとつが「彫刻家」です。|“Was one of their roles “sculptor”?” — yes.
ak495|仕事や活動のひとつが「建築家」です。|“Was one of their roles “architect”?” — yes.
ak496|仕事や活動のひとつが「グラフィック・アーティスト」です。|“Was one of their roles “graphic artist”?” — yes.
ak497|仕事や活動のひとつが「俳優」です。|“Was one of their roles “actor”?” — yes.
ak498|仕事や活動のひとつが「映画俳優」です。|“Was one of their roles “film actor”?” — yes.
ak499|仕事や活動のひとつが「脚本家」です。|“Was one of their roles “screenwriter”?” — yes.
ak500|仕事や活動のひとつが「士官」です。|“Was one of their roles “military officer”?” — yes.
ak501|仕事や活動のひとつが「テレビ俳優」です。|“Was one of their roles “television actor”?” — yes.
ak502|イギリスの人です。|“Were they from the UK?” — yes.
ak503|仕事や活動のひとつが「弁護士」です。|“Was one of their roles “lawyer”?” — yes.
ak504|仕事や活動のひとつが「ジュリスト」です。|“Was one of their roles “jurist”?” — yes.
ak505|仕事や活動のひとつが「自伝作家」です。|“Was one of their roles “autobiographer”?” — yes.
ak506|ロシアの人です。|“Were they from Russia?” — yes.
ak507|仕事や活動のひとつが「随筆家」です。|“Was one of their roles “essayist”?” — yes.
ak508|インドの人です。|“Were they from India?” — yes.
ak509|フランスの人です。|“Were they from France?” — yes.
ak510|仕事や活動のひとつが「小説家」です。|“Was one of their roles “novelist”?” — yes.
ak511|仕事や活動のひとつが「劇作家」です。|“Was one of their roles “playwright”?” — yes.
ak512|仕事や活動のひとつが「探検家」です。|“Was one of their roles “explorer”?” — yes.
ak513|仕事や活動のひとつが「神学者」です。|“Was one of their roles “theologian”?” — yes.
ak514|仕事や活動のひとつが「大学教員」です。|“Was one of their roles “university teacher”?” — yes.
ak515|仕事や活動のひとつが「挿画家」です。|“Was one of their roles “draftsperson”?” — yes.
ak516|仕事や活動のひとつが「イラストレーター」です。|“Was one of their roles “illustrator”?” — yes.
ak517|仕事や活動のひとつが「写真家」です。|“Was one of their roles “photographer”?” — yes.
ak518|仕事や活動のひとつが「版画家」です。|“Was one of their roles “printmaker”?” — yes.
ak519|スペインの人です。|“Were they from Spain?” — yes.
ak520|仕事や活動のひとつが「映画監督」です。|“Was one of their roles “film director”?” — yes.
ak521|仕事や活動のひとつが「監督」です。|“Was one of their roles “director”?” — yes.
ak522|仕事や活動のひとつが「舞台俳優」です。|“Was one of their roles “stage actor”?” — yes.
ak523|仕事や活動のひとつが「映画プロデューサー」です。|“Was one of their roles “film producer”?” — yes.
ak524|仕事や活動のひとつが「軍人」です。|“Was one of their roles “military personnel”?” — yes.
ak525|仕事や活動のひとつが「医師」です。|“Was one of their roles “physician”?” — yes.
ak526|オーストリアの人です。|“Were they from Austria?” — yes.
ak527|ツィスライタニエンの人です。|“Were they from Cisleithania?” — yes.
ak528|古代ローマの人です。|“Were they from Ancient Rome?” — yes.
ak529|仕事や活動のひとつが「統治者」です。|“Was one of their roles “ruler”?” — yes.
ak530|仕事や活動のひとつが「翻訳家」です。|“Was one of their roles “translator”?” — yes.
ak531|チェコスロバキアの人です。|“Were they from Czechoslovakia?” — yes.
ak532|アルゼンチンの人です。|“Were they from Argentina?” — yes.
ak533|中国の人です。|“Were they from China?” — yes.
ak534|仕事や活動のひとつが「文芸評論家」です。|“Was one of their roles “literary critic”?” — yes.
ak535|アイルランドの人です。|“Were they from Republic of Ireland?” — yes.
ak536|ハンガリーの人です。|“Were they from Hungary?” — yes.
ak537|イタリアの人です。|“Were they from Italy?” — yes.
ak538|仕事や活動のひとつが「君主」です。|“Was one of their roles “monarch”?” — yes.
ak539|仕事や活動のひとつが「指揮者」です。|“Was one of their roles “conductor”?” — yes.
ak540|仕事や活動のひとつが「ピアニスト」です。|“Was one of their roles “pianist”?” — yes.
ak541|日本の人です。|“Were they from Japan?” — yes.
ak542|トルコの人です。|“Were they from Turkey?” — yes.
ak543|スイスの人です。|“Were they from Switzerland?” — yes.
ak544|イギリス領インド帝国の人です。|“Were they from British Raj?” — yes.
ak545|スウェーデンの人です。|“Were they from Sweden?” — yes.
ak546|ノルウェー王国の人です。|“Were they from Norway?” — yes.
ak547|神聖ローマ帝国の人です。|“Were they from Holy Roman Empire?” — yes.
ak548|デンマークの人です。|“Were they from Denmark?” — yes.
ak549|ブラジルの人です。|“Were they from Brazil?” — yes.
ak550|オランダの人です。|“Were they from the Netherlands?” — yes.
ak551|仕事や活動のひとつが「教授」です。|“Was one of their roles “professor”?” — yes.
ak552|ポーランドの人です。|“Were they from Poland?” — yes.
ak554|仕事や活動のひとつが「音楽教育者」です。|“Was one of their roles “music educator”?” — yes.
ak555|カナダの人です。|“Were they from Canada?” — yes.
ak556|都市です。|“Is it a city?” — yes.
ak557|種類のひとつが「都市」です。|“Is it a city?” — yes.
ak558|イギリスにあります。|“Is it in the UK?” — yes.
ak559|種類のひとつが「10万都市」です。|“Is it a big city?” — yes.
ak560|イタリアにあります。|“Is it in Italy?” — yes.
ak561|種類のひとつが「都市・街」です。|“Is it a city or town?” — yes.
ak562|ロシアにあります。|“Is it in Russia?” — yes.
ak563|種類のひとつが「港湾都市」です。|“Is it a port city?” — yes.
ak564|種類のひとつが「アメリカ合衆国の市」です。|“Is it a city in the United States?” — yes.
ak565|アメリカにあります。|“Is it in the United States?” — yes.
ak566|中国にあります。|“Is it in China?” — yes.
ak567|スペインにあります。|“Is it in Spain?” — yes.
ak568|日本にあります。|“Is it in Japan?” — yes.
ak569|種類のひとつが「ブラジルの都市」です。|“Is it a municipality of Brazil?” — yes.
ak570|ブラジルにあります。|“Is it in Brazil?” — yes.
ak571|イスラエルにあります。|“Is it in Israel?” — yes.
ak572|フィンランドにあります。|“Is it in Finland?” — yes.
ak573|トルコにあります。|“Is it in Turkey?” — yes.
ak574|ポーランドにあります。|“Is it in Poland?” — yes.
ak575|ギリシャにあります。|“Is it in Greece?” — yes.
ak576|種類のひとつが「集落」です。|“Is it a human settlement?” — yes.
ak577|コロンビアにあります。|“Is it in Colombia?” — yes.
ak578|オランダにあります。|“Is it in the Netherlands?” — yes.
ak579|スウェーデンにあります。|“Is it in Sweden?” — yes.
ak580|チリにあります。|“Is it in Chile?” — yes.
ak582|チェコ共和国にあります。|“Is it in Czech Republic?” — yes.
ak583|オーストラリアにあります。|“Is it in Australia?” — yes.
ak584|タイ王国にあります。|“Is it in Thailand?” — yes.
ak585|種類のひとつが「古代都市」です。|“Is it a ancient city?” — yes.
ak586|エジプトにあります。|“Is it in Egypt?” — yes.
ak587|メキシコにあります。|“Is it in Mexico?” — yes.
ak588|種類のひとつが「日本の市」です。|“Is it a city of Japan?” — yes.
ak589|大韓民国にあります。|“Is it in South Korea?” — yes.
ak590|ベトナムにあります。|“Is it in Vietnam?” — yes.
ak591|イラクにあります。|“Is it in Iraq?” — yes.
ak592|川です。|“Is it a river?” — yes.
ak593|種類のひとつが「川」です。|“Is it a river?” — yes.
ak594|デンマークにあります。|“Is it in Denmark?” — yes.
ak595|ノルウェー王国にあります。|“Is it in Norway?” — yes.
ak596|シリアにあります。|“Is it in Syria?” — yes.
ak597|ドイツにあります。|“Is it in Germany?” — yes.
ak598|アイルランドにあります。|“Is it in Republic of Ireland?” — yes.
ak599|ルーマニアにあります。|“Is it in Romania?” — yes.
ak600|山です。|“Is it a mountain?” — yes.
ak601|種類のひとつが「山」です。|“Is it a mountain?” — yes.
ak602|ネパールにあります。|“Is it in Nepal?” — yes.
ak603|カナダにあります。|“Is it in Canada?” — yes.
ak604|インドにあります。|“Is it in India?” — yes.
ak605|ジョージアにあります。|“Is it in Georgia?” — yes.
ak606|南アフリカ共和国にあります。|“Is it in South Africa?” — yes.
ak607|ペルーにあります。|“Is it in Peru?” — yes.
ak608|カザフスタンにあります。|“Is it in Kazakhstan?” — yes.
ak609|アイスランドにあります。|“Is it in Iceland?” — yes.
ak610|クロアチアにあります。|“Is it in Croatia?” — yes.
ak611|マレーシアにあります。|“Is it in Malaysia?” — yes.
ak612|フィリピンにあります。|“Is it in Philippines?” — yes.
ak613|種類のひとつが「郡庁所在地」です。|“Is it a county seat?” — yes.
ak614|パキスタンにあります。|“Is it in Pakistan?” — yes.
ak615|スイスにあります。|“Is it in Switzerland?” — yes.
ak616|湖です。|“Is it a lake?” — yes.
ak617|種類のひとつが「湖」です。|“Is it a lake?” — yes.
ak618|イランにあります。|“Is it in Iran?” — yes.
ak619|オーストリアにあります。|“Is it in Austria?” — yes.
ak620|中華民国にあります。|“Is it in Taiwan?” — yes.
ak621|フランスにあります。|“Is it in France?” — yes.
ak622|島です。|“Is it an island?” — yes.
ak623|種類のひとつが「島」です。|“Is it a island?” — yes.
ak624|ウズベキスタンにあります。|“Is it in Uzbekistan?” — yes.
ak625|ニュージーランドにあります。|“Is it in New Zealand?” — yes.
ak626|種類のひとつが「地級市」です。|“Is it a prefecture-level city of China?” — yes.
ak627|ウクライナにあります。|“Is it in Ukraine?” — yes.
ak631|アジアにあります。|“Is it in Asia?” — yes.
ak632|「まわりを海にかこまれた島国？」には「はい」です。|“Is it an island country?” — yes.
ak633|「G7のメンバー？」には「はい」です。|“Is it a G7 member?” — yes.
ak634|「王さま・女王さまがいる国？」には「はい」です。|“Does it have a king or queen?” — yes.
ak635|「車は道路の左側を走る？」には「はい」です。|“Do cars drive on the left?” — yes.
ak636|「火山や地震が多い？」には「はい」です。|“Does it have many volcanoes or earthquakes?” — yes.
ak637|「夏のオリンピックを開いたことがある？」には「はい」です。|“Has it hosted a summer Olympics?” — yes.
ak638|「国旗に赤が使われている？」には「はい」です。|“Does its flag have red?” — yes.
ak639|「国旗に星やお日さま・月の形がある？」には「はい」です。|“Does its flag have a star, sun or moon shape?” — yes.
ak640|「日本の2倍以上の広さがある？」には「はい」です。|“Is it more than twice the size of Japan?” — yes.
ak641|「人口が1億人以上？」には「はい」です。|“Does it have over 100 million people?” — yes.
ak642|「広い砂漠がある？」には「はい」です。|“Does it have a big desert?” — yes.
ak643|「高い山脈や有名な高い山がある？」には「はい」です。|“Does it have a famous mountain range or high peak?” — yes.
ak644|「農業や牧畜がさかん？」には「はい」です。|“Is farming or herding a big industry?” — yes.
ak645|「古代の遺跡や文明で有名？」には「はい」です。|“Is it famous for ancient ruins or civilizations?” — yes.
ak646|「国旗に黄色やオレンジが使われている？」には「はい」です。|“Is there yellow or orange on its flag?” — yes.
ak647|「国旗に青が使われている？」には「はい」です。|“Does its flag have blue?” — yes.
ak648|「英語が公用語の1つ？」には「はい」です。|“Is English an official language?” — yes.
ak649|「一年中あつい地域が多い？」には「はい」です。|“Is it hot most of the year?” — yes.
ak650|「国旗に緑が使われている？」には「はい」です。|“Is there green on its flag?” — yes.
ak651|「熱帯雨林がある？」には「はい」です。|“Does it have rainforest?” — yes.
ak652|「海に面していない？」には「はい」です。|“Is it landlocked?” — yes.
ak653|「冬がとても寒く、雪や氷が多い？」には「はい」です。|“Does it have very cold, snowy winters?” — yes.
ak654|「アラビア語が公用語？」には「はい」です。|“Is Arabic an official language?” — yes.
ak655|「石油や天然ガスが大きな産業？」には「はい」です。|“Are oil or gas big industries?” — yes.
ak656|ヨーロッパにあります。|“Is it in Europe?” — yes.
ak657|「地中海に面している？」には「はい」です。|“Is it on the Mediterranean Sea?” — yes.
ak658|「北海道より小さい？」には「はい」です。|“Is it smaller than Hokkaido?” — yes.
ak659|アフリカにあります。|“Is it in Africa?” — yes.
ak660|「フランス語が公用語の1つ？」には「はい」です。|“Is French an official language?” — yes.
ak661|「お金はユーロ？」には「はい」です。|“Does it use the euro?” — yes.
ak662|「スペイン語が公用語？」には「はい」です。|“Is Spanish an official language?” — yes.
ak663|「国旗に十字がある？」には「はい」です。|“Does its flag have a cross?” — yes.
ak664|北アメリカにあります。|“Is it in North or Central America or the Caribbean?” — yes.
ak665|南アメリカにあります。|“Is it in South America?” — yes.
ak666|オセアニアにあります。|“Is it in Oceania?” — yes.
ak667|「ほにゅうるい？」には「はい」です。|“Is it a mammal?” — yes.
ak668|「足が4本？」には「はい」です。|“Does it have four legs?” — yes.
ak669|「牧場や農場で飼われる？」には「はい」です。|“Is it kept on farms?” — yes.
ak670|「鳴き声や音で有名？」には「はい」です。|“Is it famous for its voice or sound?” — yes.
ak671|「体に毛が生えている？」には「はい」です。|“Does it have hair or fur?” — yes.
ak672|「草・葉・木の実など、植物を食べる？」には「はい」です。|“Does it eat plants?” — yes.
ak673|「群れやなかまで暮らす？」には「はい」です。|“Does it live in groups?” — yes.
ak674|「ペットとして飼われることが多い？」には「はい」です。|“Is it often kept as a pet?” — yes.
ak675|「ぴょんぴょんはねる？」には「はい」です。|“Does it hop or jump around?” — yes.
ak676|「動物園や水族館の人気者？」には「はい」です。|“Is it a zoo or aquarium favorite?” — yes.
ak677|「人間よりずっと大きい？」には「はい」です。|“Is it much bigger than a person?” — yes.
ak678|「ほかの動物を食べる？」には「はい」です。|“Does it eat other animals?” — yes.
ak679|「とても寒い地方にもすむ？」には「はい」です。|“Does it live in very cold regions?” — yes.
ak680|「泳ぐのがとくい？」には「はい」です。|“Is it good at swimming?” — yes.
ak681|「空を飛べる？」には「はい」です。|“Can it fly?” — yes.
ak682|「手のひらにのるくらい小さい？」には「はい」です。|“Is it small enough to sit on your palm?” — yes.
ak683|「夜に活動することが多い？」には「はい」です。|“Is it mostly active at night?” — yes.
ak684|「木の上や木の幹で暮らす？」には「はい」です。|“Does it spend its time in trees?” — yes.
ak685|鳥のなかまです。|“Is it a bird?” — yes.
ak686|「あざやかな色がある？」には「はい」です。|“Does it have bright colors?” — yes.
ak687|「卵を産む？」には「はい」です。|“Does it lay eggs?” — yes.
ak688|魚のなかまです。|“Is it a fish?” — yes.
ak689|「ほとんど水の中で生活する？」には「はい」です。|“Does it live mostly in water?” — yes.
ak690|「しま模様やまだら模様がある？」には「はい」です。|“Does it have stripes or spots?” — yes.
ak691|「海にすむ？」には「はい」です。|“Does it live in the sea?” — yes.
ak692|「日本の野山・川・海で、野生で見られる？」には「はい」です。|“Can it be seen wild in Japan?” — yes.
ak693|「どくやするどい針を持つ？」には「はい」です。|“Is it venomous or does it have a sharp sting?” — yes.
ak694|は虫類です。|“Is it a reptile?” — yes.
ak695|「貝がらやこうらを背負っている？」には「はい」です。|“Does it carry a shell on its back?” — yes.
ak696|両生類です。|“Is it an amphibian?” — yes.
ak697|ネコのなかまです。|“Is it in the cat family?” — yes.
ak698|「走るのや泳ぐのがとても速い？」には「はい」です。|“Is it very fast?” — yes.
ak699|「アフリカにすんでいる？」には「はい」です。|“Does it live in Africa?” — yes.
ak700|「足がない？」には「はい」です。|“Does it have no legs?” — yes.
ak701|「背骨がない生きもの？」には「はい」です。|“Is it an animal without a backbone?” — yes.
ak702|「昆虫？」には「はい」です。|“Is it an insect?” — yes.
ak703|「大むかしに生きていて、今はもういない？」には「はい」です。|“Did it die out long ago?” — yes.
ak704|「お米を使っている？」には「はい」です。|“Is it made with rice?” — yes.
ak705|「あつあつで食べることが多い？」には「はい」です。|“Is it often eaten hot?” — yes.
ak706|「日本生まれ、または和食？」には「はい」です。|“Is it Japanese food?” — yes.
ak707|「朝ごはんによく食べる？」には「はい」です。|“Is it a common breakfast food?” — yes.
ak708|「お弁当や給食によく入っている？」には「はい」です。|“Is it common in lunch boxes or school lunches?” — yes.
ak709|「子どもに人気？」には「はい」です。|“Is it popular with kids?” — yes.
ak710|「白っぽい色？」には「はい」です。|“Is it whitish?” — yes.
ak711|「はしで食べることが多い？」には「はい」です。|“Is it usually eaten with chopsticks?” — yes.
ak712|「ねばねば・もちもちしている？」には「はい」です。|“Is it sticky or chewy?” — yes.
ak713|「魚・貝・えびなどを使っている？」には「はい」です。|“Does it contain fish or seafood?” — yes.
ak714|「冷たくして食べることが多い？」には「はい」です。|“Is it often eaten cold?” — yes.
ak715|「なまのまま食べられる？」には「はい」です。|“Can it be eaten raw?” — yes.
ak716|「野菜？」には「はい」です。|“Is it a vegetable?” — yes.
ak717|「お肉を使っている？」には「はい」です。|“Does it contain meat?” — yes.
ak718|「洋食？」には「はい」です。|“Is it Western food?” — yes.
ak719|「茶色っぽい色？」には「はい」です。|“Is it brownish?” — yes.
ak720|めん類です。|“Is it noodles?” — yes.
ak721|「しょっぱい？」には「はい」です。|“Is it salty?” — yes.
ak722|「油であげたり、油で炒めたりする？」には「はい」です。|“Is it fried?” — yes.
ak723|「お祭りの屋台で売っている？」には「はい」です。|“Is it sold at festival stalls?” — yes.
ak724|「オーブン・鉄板・あみなどで焼いて作る？」には「はい」です。|“Is it baked or grilled?” — yes.
ak725|「小麦粉の生地を使っている？」には「はい」です。|“Is it made with flour dough?” — yes.
ak726|「中華料理？」には「はい」です。|“Is it Chinese-style food?” — yes.
ak727|「丸い形？」には「はい」です。|“Is it round?” — yes.
ak728|「たまごを使っている？」には「はい」です。|“Does it contain egg?” — yes.
ak729|「豆から作られている？」には「はい」です。|“Is it made from beans?” — yes.
ak730|「汁が入っている？」には「はい」です。|“Is it a soup, or does it come in broth?” — yes.
ak731|「黄色っぽい色？」には「はい」です。|“Is it yellowish?” — yes.
ak732|「やわらかい？」には「はい」です。|“Is it soft?” — yes.
ak733|「手でつかんで食べる？」には「はい」です。|“Do you eat it with your hands?” — yes.
ak734|「緑色？」には「はい」です。|“Is it green?” — yes.
ak735|「夏によく食べる？」には「はい」です。|“Is it a summer food?” — yes.
ak736|「皮をむいて食べる？」には「はい」です。|“Do you peel it to eat?” — yes.
ak737|「土の中で育つ？」には「はい」です。|“Does it grow underground?” — yes.
ak738|「冬によく食べる？」には「はい」です。|“Is it a winter food?” — yes.
ak739|「あまい？」には「はい」です。|“Is it sweet?” — yes.
ak740|「くだもの？」には「はい」です。|“Is it a fruit?” — yes.
ak741|「赤っぽい色？」には「はい」です。|“Is it reddish?” — yes.
ak742|「木になる実？」には「はい」です。|“Does it grow on a tree?” — yes.
ak743|「おやつやデザート？」には「はい」です。|“Is it a snack or a dessert?” — yes.
ak744|「飲みもの？」には「はい」です。|“Is it a drink?” — yes.
ak745|「すっぱい？」には「はい」です。|“Is it sour?” — yes.
ak746|「からい？」には「はい」です。|“Is it spicy?” — yes.
ak747|「ボールを使う？」には「はい」です。|“Does it use a ball?” — yes.
ak748|「大きめのボールを使う？」には「はい」です。|“Does it use a big ball?” — yes.
ak749|「チームで戦う？」には「はい」です。|“Is it played as a team?” — yes.
ak750|「相手と直接たたかう？」には「はい」です。|“Do you fight or play directly against opponents?” — yes.
ak751|「2人で組んでやることがある？」には「はい」です。|“Can it be played in pairs?” — yes.
ak752|「ふつう屋外でやる？」には「はい」です。|“Is it usually played outdoors?” — yes.
ak753|「オリンピックの種目？」には「はい」です。|“Is it an Olympic sport?” — yes.
ak754|「ネットをはさんで向かい合う？」には「はい」です。|“Is it played across a net?” — yes.
ak755|「手でボールをあつかう？」には「はい」です。|“Do you handle the ball with your hands?” — yes.
ak756|「ジャンプする場面がある？」には「はい」です。|“Does it involve jumping?” — yes.
ak757|「夏のスポーツというイメージ？」には「はい」です。|“Is it seen as a summer sport?” — yes.
ak758|「点数を取り合う？」には「はい」です。|“Do you score points against each other?” — yes.
ak759|「1チームが5人以上？」には「はい」です。|“Does a team have five or more people?” — yes.
ak760|「走る場面が多い？」には「はい」です。|“Is there a lot of running?” — yes.
ak761|「投げる場面がある？」には「はい」です。|“Do you throw something?” — yes.
ak762|「力・パワーがとても大事？」には「はい」です。|“Is strength very important?” — yes.
ak763|「ひとりで競う？」には「はい」です。|“Can you compete on your own?” — yes.
ak764|「学校の体育や運動会でやることがある？」には「はい」です。|“Is it done in school PE or sports day?” — yes.
ak765|「子どものあそびや、昔あそび？」には「はい」です。|“Is it a playground or traditional game?” — yes.
ak766|「水の中や水の上でやる？」には「はい」です。|“Is it done in or on water?” — yes.
ak767|「タイムや距離などの記録をきそう？」には「はい」です。|“Do you compete for a time or a distance?” — yes.
ak768|「乗りもの・動物・ボードなどの上に乗る？」には「はい」です。|“Do you ride something?” — yes.
ak769|「長い時間がんばる持久力が大事？」には「はい」です。|“Does it need lots of stamina?” — yes.
ak770|「雪や氷の上でやる？」には「はい」です。|“Is it done on snow or ice?” — yes.
ak771|「冬のスポーツというイメージ？」には「はい」です。|“Is it seen as a winter sport?” — yes.
ak772|「ふつう屋内でやる？」には「はい」です。|“Is it usually played indoors?” — yes.
ak773|「バランス感覚がとても大事？」には「はい」です。|“Is balance very important?” — yes.
ak774|「音楽に合わせて動く？」には「はい」です。|“Is it done to music?” — yes.
ak775|「ねらいを正確に決めるのが大事？」には「はい」です。|“Is precise aiming important?” — yes.
ak776|「足でボールをける？」には「はい」です。|“Do you kick the ball?” — yes.
ak777|「制服や決まった作業服を着る？」には「はい」です。|“Does it come with a uniform or work clothes?” — yes.
ak778|「人の安全や命を守る？」には「はい」です。|“Does it keep people safe?” — yes.
ak779|「国や町のために働くことが多い？」には「はい」です。|“Is it often a public-service job?” — yes.
ak780|「夜やおやすみの日にも働くことがある？」には「はい」です。|“Can it involve night or holiday shifts?” — yes.
ak781|「体力が必要？」には「はい」です。|“Does it need strength and stamina?” — yes.
ak782|「チームの仲間で力を合わせる？」には「はい」です。|“Do you work closely in a team?” — yes.
ak783|「たくさんの人と直接話す・接する？」には「はい」です。|“Do you deal with lots of people face to face?” — yes.
ak784|「病気やけがの人を助ける？」には「はい」です。|“Does it help sick or injured people?” — yes.
ak785|「乗りものを運転・操縦する？」には「はい」です。|“Do you drive or pilot a vehicle?” — yes.
ak786|「国家資格や免許が必要？」には「はい」です。|“Does it need a national license or certification?” — yes.
ak787|「法律やルールに深く関わる？」には「はい」です。|“Is it closely tied to laws or rules?” — yes.
ak788|「遠くへ行くことが多い？」には「はい」です。|“Does it involve a lot of travel?” — yes.
ak789|「テレビやネットで有名な人が多い？」には「はい」です。|“Are there lots of famous people in it?” — yes.
ak790|「文章を書くことが多い？」には「はい」です。|“Do you write a lot?” — yes.
ak791|「江戸時代より前からある仕事？」には「はい」です。|“Has this job existed for hundreds of years?” — yes.
ak792|「オフィスや事務所の中で働くことが多い？」には「はい」です。|“Does it mostly happen in an office?” — yes.
ak793|「パソコンを使うことが多い？」には「はい」です。|“Is a computer used a lot?” — yes.
ak794|「ものを売る？」には「はい」です。|“Do you sell things?” — yes.
ak795|「料理や食べものをあつかう？」には「はい」です。|“Does it involve cooking or food?” — yes.
ak796|「手先の器用さがとても大事？」には「はい」です。|“Does it need skilled hands?” — yes.
ak797|「ひとりで技をみがく職人タイプ？」には「はい」です。|“Is it a craftsperson who hones a skill?” — yes.
ak798|「外で働くことが多い？」には「はい」です。|“Is it mostly done outdoors?” — yes.
ak799|「建物や道路をつくる？」には「はい」です。|“Does it build buildings or roads?” — yes.
ak800|「ものや人を運ぶ・届ける？」には「はい」です。|“Do you carry or deliver things or people?” — yes.
ak801|「空・海・宇宙で働くことがある？」には「はい」です。|“Can it take place in the sky, at sea or in space?” — yes.
ak802|「人前やカメラの前で見せる・演じる？」には「はい」です。|“Do you perform in front of people or cameras?” — yes.
ak803|「動物や植物を相手にする？」には「はい」です。|“Do you work with animals or plants?” — yes.
ak804|「研究や実験をする？」には「はい」です。|“Do you do research or experiments?” — yes.
ak805|「教える・育てる？」には「はい」です。|“Does it involve teaching or caring for children?” — yes.
ak806|「学校で使う？」には「はい」です。|“Is it used at school?” — yes.
ak807|「おもに金属でできている？」には「はい」です。|“Is it mostly metal?” — yes.
ak808|「おもにプラスチックでできている？」には「はい」です。|“Is it mostly plastic?” — yes.
ak809|「開けたり閉じたりできる？」には「はい」です。|“Does it open and close?” — yes.
ak810|「ポケットに入るくらい小さい？」には「はい」です。|“Is it small enough for a pocket?” — yes.
ak811|「ガラスが使われている？」には「はい」です。|“Does it have glass in it?” — yes.
ak812|「外で使うことが多い？」には「はい」です。|“Is it used mostly outdoors?” — yes.
ak813|「のぞいたり、すかして見たりする？」には「はい」です。|“Do you look through it?” — yes.
ak814|「自分の部屋やリビングに置いてある？」には「はい」です。|“Is it found in a bedroom or living room?” — yes.
ak815|「電池が入っている？」には「はい」です。|“Does it use batteries?” — yes.
ak816|「音が出る？」には「はい」です。|“Does it make sound?” — yes.
ak817|「ほとんど毎日使う？」には「はい」です。|“Do most people use it nearly every day?” — yes.
ak818|「時間・長さ・温度などをはかる？」には「はい」です。|“Does it measure time, length or temperature?” — yes.
ak819|「電気で動く？」には「はい」です。|“Does it run on electricity?” — yes.
ak820|「光る・明るくする？」には「はい」です。|“Does it give light?” — yes.
ak821|「画面がある？」には「はい」です。|“Does it have a screen?” — yes.
ak822|「あそびやおもちゃ、ゲームに使う？」には「はい」です。|“Is it used for play or games?” — yes.
ak823|「台所で使う？」には「はい」です。|“Is it used in the kitchen?” — yes.
ak824|「木が使われている？」には「はい」です。|“Does it have wood in it?” — yes.
ak825|「食べたり飲んだりするときに使う？」には「はい」です。|“Do you use it for eating or drinking?” — yes.
ak826|「細長い棒のような形？」には「はい」です。|“Is it long and thin like a stick?” — yes.
ak827|「熱くなる？」には「はい」です。|“Does it get hot?” — yes.
ak828|「おふろ・洗面所・トイレで使う？」には「はい」です。|“Is it used in the bathroom?” — yes.
ak829|「そうじやあらうのに使う？」には「はい」です。|“Is it used for cleaning or washing?” — yes.
ak830|「水を使う・水に関わる？」には「はい」です。|“Does it involve water?” — yes.
ak831|「布や糸でできている？」には「はい」です。|“Is it made of cloth or thread?” — yes.
ak832|「うすくて平たい？」には「はい」です。|“Is it thin and flat?” — yes.
ak833|「身につける？」には「はい」です。|“Do you wear it?” — yes.
ak834|「腰から下につける？」には「はい」です。|“Is it worn from the waist down?” — yes.
ak835|「ものを入れて持ち運ぶ？」には「はい」です。|“Is it for carrying things?” — yes.
ak836|「おもに紙でできている？」には「はい」です。|“Is it mostly paper?” — yes.
ak837|「読んだり、調べたりするもの？」には「はい」です。|“Do you read or look things up in it?” — yes.
ak838|「書いたり、かいたり、はったりする？」には「はい」です。|“Do you write, draw or stick things with it?” — yes.
ak839|「工具や、手作り・修理に使う道具？」には「はい」です。|“Is it a tool for making or fixing things?” — yes.
ak840|「きせつの行事や、ある季節だけに使う？」には「はい」です。|“Is it only for a season or a special event?” — yes.
ak841|「たたいたり、ふったりして使う？」には「はい」です。|“Do you hit it or shake it?” — yes.
ak842|「切る・けずる？」には「はい」です。|“Does it cut?” — yes.
ak843|「音楽に使う？」には「はい」です。|“Is it used for music?” — yes.
ak844|「口で吹いたり、息をかけたりして使う？」には「はい」です。|“Do you blow into it or on it?” — yes.`,
  pairs: {
    0: `
ごはん|Rice|ak704 ak705 ak706 ak707 ak708 ak709 ak710 ak711 ak712 || たまごやき|Rolled omelet|ak728 ak705 ak706 ak707 ak708 ak709 ak731 ak711 ak732 ak724
すし|Sushi|ak713 ak704 ak714 ak715 ak706 ak709 ak711 || さしみ|Sashimi|ak713 ak721 ak714 ak715 ak711
カレーライス|Curry rice|ak716 ak717 ak704 ak705 ak718 ak708 ak709 ak719 || からあげ|Fried chicken|ak717 ak705 ak722 ak706 ak708 ak709 ak719
やきそば|Fried noodles|ak716 ak717 ak720 ak721 ak705 ak722 ak709 ak723 ak719 ak711 ak724 || やきにく|Grilled meat|ak717 ak721 ak705 ak719 ak711 ak724
スパゲッティ|Spaghetti|ak720 ak705 ak718 ak709 || マカロニグラタン|Macaroni gratin|ak720 ak725 ak705 ak718 ak709 ak724
てんぷら|Tempura|ak716 ak713 ak705 ak722 ak706 ak711 || しいたけ|Shiitake mushroom|ak716 ak705 ak706 ak719 ak711 ak732
ぎょうざ|Gyoza|ak716 ak717 ak725 ak705 ak706 ak726 ak709 ak724 || しゅうまい|Shumai|ak717 ak725 ak705 ak726 ak708 ak711
たこやき|Takoyaki|ak713 ak725 ak705 ak706 ak723 ak719 ak727 ak711 ak724 || おこのみやき|Okonomiyaki|ak716 ak725 ak728 ak705 ak706 ak723 ak719 ak727 ak711 ak724
みそしる|Miso soup|ak729 ak721 ak705 ak730 ak706 ak707 ak719 ak711 || なっとう|Natto|ak729 ak706 ak707 ak719 ak711 ak712 ak732
やきとり|Yakitori|ak717 ak721 ak705 ak706 ak723 ak719 ak733 ak724 || しょうがやき|Ginger pork|ak717 ak721 ak746 ak705 ak706 ak708 ak719 ak711 ak724
とうふ|Tofu|ak729 ak706 ak710 ak711 ak732 || おもち|Rice cake|ak704 ak706 ak710 ak711 ak712 ak738 ak732
きゅうり|Cucumber|ak716 ak715 ak734 ak735 || ねぎ|Green onion|ak716 ak746 ak715 ak706 ak734 ak710 ak738
にんじん|Carrot|ak716 ak736 ak737 || じゃがいも|Potato|ak716 ak736 ak737 ak732
たまねぎ|Onion|ak716 ak727 ak736 ak737 || れんこん|Lotus root|ak716 ak705 ak706 ak710 ak727 ak736 ak737
かぼちゃ|Pumpkin|ak716 ak705 ak727 ak736 ak738 ak732 || ほうれんそう|Spinach|ak716 ak705 ak734 ak738 ak732
とうもろこし|Corn|ak716 ak739 ak709 ak723 ak731 ak736 ak733 ak735 || かきごおり|Shaved ice|ak739 ak714 ak743 ak709 ak723 ak735
さつまいも|Sweet potato|ak716 ak739 ak705 ak706 ak709 ak736 ak737 ak738 ak732 || ごぼう|Burdock root|ak716 ak705 ak706 ak719 ak736 ak737
だいこん|Daikon radish|ak716 ak706 ak710 ak737 ak738 || にんにく|Garlic|ak716 ak746 ak705 ak710 ak736 ak737
りんご|Apple|ak740 ak739 ak715 ak741 ak727 ak742 || かき|Persimmon|ak740 ak739 ak715 ak706 ak741 ak731 ak727 ak736 ak742
みかん|Mandarin orange|ak740 ak739 ak715 ak706 ak709 ak727 ak736 ak733 ak738 ak742 || くり|Chestnut|ak740 ak739 ak706 ak719 ak727 ak736 ak742
ぶどう|Grapes|ak740 ak739 ak715 ak733 || さくらんぼ|Cherry|ak740 ak739 ak745 ak715 ak741 ak727 ak733 ak735 ak742
いちご|Strawberry|ak740 ak739 ak715 ak709 ak741 ak732 || すいか|Watermelon|ak740 ak739 ak714 ak715 ak741 ak734 ak727 ak735
もも|Peach|ak740 ak739 ak715 ak727 ak736 ak735 ak732 ak742 || びわ|Loquat|ak740 ak739 ak715 ak731 ak727 ak736 ak733 ak735 ak732 ak742
ようかん|Yokan|ak729 ak739 ak743 ak706 ak719 ak732 || もなか|Monaka|ak704 ak729 ak739 ak743 ak706 ak719 ak733
だんご|Dango|ak704 ak739 ak743 ak706 ak709 ak710 ak727 ak712 ak732 || だいふく|Daifuku|ak704 ak729 ak739 ak743 ak706 ak710 ak727 ak733 ak712 ak732
たいやき|Taiyaki|ak725 ak729 ak739 ak705 ak743 ak706 ak709 ak723 ak719 ak733 ak724 || どらやき|Dorayaki|ak725 ak728 ak729 ak739 ak743 ak706 ak719 ak727 ak733 ak732 ak724
わたあめ|Cotton candy|ak739 ak743 ak709 ak723 ak710 ak733 ak732 || キャンディー|Hard candy|ak739 ak743 ak709 ak727 ak733
チーズ|Cheese|ak721 ak718 ak732 || バター|Butter|ak721 ak714 ak718 ak707 ak731 ak732
パン|Bread|ak725 ak718 ak707 ak709 ak733 ak732 ak724 || オムレツ|Omelet|ak728 ak705 ak718 ak707 ak731 ak732 ak724
ぎゅうにゅう|Milk|ak744 ak707 ak708 ak709 ak710 || オレンジジュース|Orange juice|ak740 ak739 ak744 ak707 ak709
おちゃ|Green tea|ak744 ak706 ak734 || ラムネ|Ramune soda|ak739 ak714 ak744 ak706 ak709 ak723 ak735
コーラ|Cola|ak739 ak714 ak744 ak709 ak719 ak735 || りんごジュース|Apple juice|ak740 ak739 ak714 ak744 ak709 ak731 ak742
ぞうに|Rice cake soup|ak704 ak705 ak730 ak706 ak710 ak711 ak712 ak738 || なべ|Hot pot|ak716 ak717 ak705 ak730 ak706 ak711 ak738
かつどん|Pork cutlet bowl|ak717 ak704 ak728 ak705 ak722 ak706 ak719 ak711 || ぎゅうどん|Beef bowl|ak717 ak704 ak739 ak721 ak705 ak706 ak719 ak711
やきざかな|Grilled fish|ak713 ak721 ak705 ak706 ak707 ak708 ak711 ak724 || うなじゅう|Eel over rice|ak713 ak704 ak739 ak705 ak706 ak719 ak711 ak735 ak724
ふりかけごはん|Rice with furikake|ak704 ak706 ak708 ak709 ak710 || チキンライス|Chicken rice|ak717 ak704 ak705 ak706 ak718 ak709 ak741
なし|Japanese pear|ak740 ak739 ak714 ak715 ak731 ak727 ak736 ak742 || ココナッツ|Coconut|ak740 ak739 ak715 ak719 ak710 ak727 ak735 ak742
うめぼし|Pickled plum|ak740 ak721 ak745 ak706 ak708 ak741 ak727 ak711 ak732 ak742 || せきはん|Red bean rice|ak704 ak729 ak721 ak706 ak741 ak711 ak712
アボカド|Avocado|ak740 ak715 ak734 ak736 ak732 ak742 || はくさい|Napa cabbage|ak716 ak705 ak726 ak734 ak710 ak738 ak732
なす|Eggplant|ak716 ak705 ak711 ak735 ak732 || おやこどん|Chicken and egg bowl|ak717 ak704 ak728 ak705 ak706 ak731 ak711 ak732
しょうが|Ginger|ak716 ak746 ak715 ak706 ak731 ak736 ak737 || たけのこ|Bamboo shoot|ak716 ak705 ak706 ak731 ak736 ak737
もやし|Bean sprouts|ak716 ak729 ak722 ak710 ak711 || てんどん|Tempura bowl|ak716 ak713 ak704 ak728 ak705 ak722 ak706 ak711
アスパラガス|Asparagus|ak716 ak705 ak718 ak734 || コーンスープ|Corn soup|ak716 ak739 ak705 ak744 ak730 ak718 ak707 ak709 ak731
えだまめ|Edamame|ak716 ak729 ak721 ak714 ak706 ak734 ak736 ak733 ak735 || いなりずし|Inari sushi|ak704 ak729 ak739 ak745 ak714 ak706 ak708 ak719 ak733
チキンナゲット|Chicken nuggets|ak717 ak705 ak722 ak743 ak718 ak709 ak719 ak733 || チュロス|Churros|ak725 ak739 ak722 ak743 ak718 ak723 ak719 ak733
エビフライ|Fried shrimp|ak713 ak725 ak728 ak705 ak722 ak718 ak708 ak709 ak719 || はるまき|Spring roll|ak716 ak717 ak725 ak705 ak722 ak726 ak708 ak719 ak711
ローストチキン|Roast chicken|ak717 ak721 ak705 ak718 ak719 ak738 ak724 || ベーコン|Bacon|ak717 ak721 ak705 ak718 ak707 ak741 ak724
すきやき|Sukiyaki|ak716 ak717 ak728 ak739 ak721 ak705 ak730 ak706 ak711 ak738 || とんじる|Pork miso soup|ak716 ak717 ak729 ak705 ak730 ak706 ak719 ak711 ak738
ちらしずし|Scattered sushi|ak713 ak704 ak728 ak745 ak714 ak715 ak706 ak711 || かまぼこ|Fish cake|ak713 ak714 ak706 ak741 ak710 ak711 ak732
おちゃづけ|Rice with tea|ak704 ak721 ak705 ak730 ak706 ak734 ak711 || フォー|Pho|ak717 ak704 ak720 ak705 ak730 ak710 ak711
キムチ|Kimchi|ak716 ak721 ak746 ak745 ak714 ak741 ak711 || すぶた|Sweet and sour pork|ak716 ak717 ak739 ak745 ak705 ak722 ak726 ak741 ak711
トムヤムクン|Tom yum soup|ak713 ak746 ak745 ak705 ak730 ak741 || マーボーどうふ|Mapo tofu|ak717 ak729 ak746 ak705 ak726 ak741 ak732
なまはるまき|Fresh spring rolls|ak716 ak713 ak714 ak715 ak710 ak733 ak732 || ポテトサラダ|Potato salad|ak716 ak728 ak714 ak706 ak718 ak708 ak710 ak732
ナン|Naan bread|ak725 ak705 ak710 ak733 ak732 ak724 || にくまん|Steamed pork bun|ak717 ak725 ak705 ak743 ak726 ak710 ak727 ak733 ak738 ak732
ひやしちゅうか|Chilled ramen|ak716 ak717 ak720 ak728 ak745 ak714 ak706 ak726 ak731 ak711 ak735 || ちゃわんむし|Savory egg custard|ak713 ak728 ak705 ak730 ak706 ak731 ak732
タコス|Tacos|ak716 ak717 ak746 ak718 ak733 || ウインナー|Sausage|ak717 ak705 ak718 ak707 ak708 ak709 ak741 ak724
パエリア|Paella|ak713 ak704 ak705 ak718 ak731 ak724 || めだまやき|Fried egg|ak728 ak705 ak707 ak731 ak710 ak727 ak724
ゆでたまご|Boiled egg|ak728 ak707 ak708 ak710 ak727 ak736 ak732 || とうにゅう|Soy milk|ak729 ak714 ak744 ak710
わらびもち|Bracken jelly|ak739 ak714 ak743 ak706 ak719 ak712 ak735 ak732 || ガム|Chewing gum|ak739 ak743 ak733 ak712 ak732
おしるこ|Sweet red bean soup|ak729 ak739 ak705 ak730 ak743 ak706 ak712 ak738 || あまざけ|Amazake|ak704 ak739 ak705 ak744 ak706 ak710 ak738
りんごあめ|Candy apple|ak740 ak739 ak743 ak723 ak741 ak727 || こうちゃ|Black tea|ak705 ak744 ak718 ak741 ak719`,
    2: `
ぶた|Pig|ak667 ak668 ak669 ak670 || やぎ|Goat|ak667 ak668 ak671 ak669 ak672 ak670 ak673
うさぎ|Rabbit|ak667 ak668 ak671 ak674 ak672 ak675 || フェレット|Ferret|ak667 ak668 ak671 ak674 ak678
ホッキョクグマ|Polar bear|ak667 ak668 ak671 ak676 ak677 ak678 ak679 ak680 || ヘラジカ|Moose|ak667 ak668 ak671 ak677 ak672 ak679 ak680
コウモリ|Bat|ak667 ak681 ak671 ak682 ak678 ak683 ak673 || ハイエナ|Hyena|ak667 ak668 ak671 ak678 ak683 ak699 ak690 ak670 ak673
ナマケモノ|Sloth|ak667 ak671 ak676 ak672 ak684 || オランウータン|Orangutan|ak667 ak671 ak676 ak677 ak672 ak684
オウム|Parrot|ak685 ak681 ak674 ak672 ak686 ak670 ak673 ak687 ak684 || ジュウシマツ|Society finch|ak685 ak681 ak674 ak682 ak672 ak670 ak673 ak687
キンギョ|Goldfish|ak688 ak689 ak674 ak682 ak672 ak690 ak686 ak687 ak680 || アカハライモリ|Fire-bellied newt|ak696 ak689 ak668 ak674 ak682 ak692 ak690 ak686 ak687 ak693 ak680
フグ|Pufferfish|ak688 ak689 ak691 ak692 ak687 ak693 ak680 || アンコウ|Anglerfish|ak688 ak689 ak691 ak700 ak678 ak692 ak687 ak680
ピラニア|Piranha|ak688 ak689 ak676 ak678 ak673 ak687 ak680 || マンボウ|Ocean sunfish|ak688 ak689 ak691 ak700 ak676 ak677 ak678 ak687 ak680
ウミガメ|Sea turtle|ak694 ak689 ak691 ak676 ak677 ak687 ak680 ak695 || オウムガイ|Nautilus|ak701 ak689 ak691 ak676 ak678 ak690 ak687 ak680 ak695
ヤモリ|Gecko|ak694 ak668 ak682 ak678 ak683 ak692 ak687 || スッポン|Softshell turtle|ak694 ak689 ak668 ak678 ak683 ak692 ak687 ak680 ak695
イモリ|Newt|ak696 ak668 ak682 ak692 ak687 ak693 ak680 || アマガエル|Tree frog|ak696 ak668 ak682 ak678 ak683 ak692 ak686 ak670 ak687 ak680 ak675 ak684
サンショウウオ|Salamander|ak696 ak689 ak668 ak678 ak683 ak692 ak687 || ウシガエル|Bullfrog|ak696 ak689 ak668 ak678 ak683 ak670 ak687 ak680 ak675
ジャガー|Jaguar|ak667 ak668 ak671 ak676 ak678 ak683 ak690 ak680 ak697 || ユキヒョウ|Snow leopard|ak667 ak668 ak671 ak676 ak678 ak679 ak690 ak675 ak697
ピューマ|Puma|ak667 ak668 ak671 ak678 ak683 ak675 ak698 ak697 || イタチ|Weasel|ak667 ak668 ak671 ak678 ak683 ak692 ak680 ak698
アルマジロ|Armadillo|ak667 ak668 ak676 ak683 || アリクイ|Anteater|ak667 ak668 ak671 ak676 ak678
バク|Tapir|ak667 ak668 ak671 ak676 ak677 ak672 ak683 ak680 || カピバラ|Capybara|ak667 ak668 ak671 ak676 ak672 ak673 ak680
モモンガ|Flying squirrel|ak667 ak668 ak671 ak682 ak672 ak683 ak692 ak675 ak684 || カモシカ|Japanese serow|ak667 ak668 ak671 ak672 ak692
プレーリードッグ|Prairie dog|ak667 ak668 ak671 ak676 ak672 ak670 ak673 || マントヒヒ|Baboon|ak667 ak668 ak671 ak676 ak672 ak699 ak670 ak673
チンパンジー|Chimpanzee|ak667 ak671 ak676 ak672 ak699 ak670 ak673 ak684 || ガゼル|Gazelle|ak667 ak668 ak671 ak672 ak699 ak673 ak675 ak698
ワラビー|Wallaby|ak667 ak671 ak676 ak672 ak675 || ラマ|Llama|ak667 ak668 ak671 ak669 ak677 ak672 ak673
バイソン|Bison|ak667 ak668 ak671 ak677 ak672 ak673 ak698 || マンモス|Mammoth|ak667 ak668 ak671 ak677 ak672 ak679 ak673 ak703
シャチ|Orca|ak667 ak689 ak691 ak700 ak676 ak677 ak678 ak679 ak690 ak673 ak680 ak698 || イッカク|Narwhal|ak667 ak689 ak691 ak700 ak677 ak678 ak679 ak673 ak680
ジュゴン|Dugong|ak667 ak689 ak691 ak700 ak677 ak672 ak680 || シーラカンス|Coelacanth|ak688 ak689 ak691 ak700 ak677 ak678 ak680
メジロ|White-eye|ak685 ak681 ak682 ak672 ak692 ak686 ak670 ak687 ak684 || キジ|Pheasant|ak685 ak672 ak692 ak686 ak670 ak687
カワセミ|Kingfisher|ak685 ak681 ak682 ak678 ak692 ak686 ak687 ak698 || タカ|Hawk|ak685 ak681 ak678 ak692 ak687 ak698
カモ|Wild duck|ak685 ak681 ak672 ak692 ak670 ak673 ak687 ak680 || ハエ|Fly|ak702 ak701 ak681 ak682 ak678 ak672 ak692 ak670 ak687 ak698
ハチドリ|Hummingbird|ak685 ak681 ak682 ak672 ak686 ak687 ak698 || エミュー|Emu|ak685 ak676 ak677 ak672 ak687 ak680 ak698
ジンベエザメ|Whale shark|ak688 ak689 ak691 ak700 ak676 ak677 ak678 ak690 ak680 || チョウチンアンコウ|Deep-sea anglerfish|ak688 ak689 ak691 ak700 ak678 ak683 ak687 ak680
アユ|Sweetfish|ak688 ak689 ak700 ak672 ak692 ak687 ak680 ak698 || イワシ|Sardine|ak688 ak689 ak691 ak700 ak692 ak673 ak687 ak680 ak698
サンマ|Pacific saury|ak688 ak689 ak691 ak700 ak692 ak673 ak687 ak680 ak698 || トビウオ|Flying fish|ak688 ak689 ak691 ak700 ak692 ak673 ak687 ak680 ak675 ak698
サザエ|Turban shell|ak701 ak689 ak691 ak700 ak682 ak672 ak692 ak687 ak695 || ナマコ|Sea cucumber|ak701 ak689 ak691 ak700 ak692 ak687
イソギンチャク|Sea anemone|ak701 ak689 ak691 ak700 ak678 ak692 ak686 ak687 ak693 || カブトガニ|Horseshoe crab|ak701 ak689 ak691 ak692 ak687 ak695
ダンゴウオ|Lumpsucker|ak688 ak689 ak691 ak700 ak676 ak682 ak692 ak679 ak686 ak687 ak680 || アノマロカリス|Anomalocaris|ak701 ak689 ak691 ak678 ak687 ak680 ak703
コモドオオトカゲ|Komodo dragon|ak694 ak668 ak676 ak677 ak678 ak687 ak693 || ティラノサウルス|Tyrannosaurus|ak694 ak677 ak678 ak670 ak687 ak703
ウーパールーパー|Axolotl|ak696 ak689 ak668 ak674 ak678 ak687 ak680 || アンモナイト|Ammonite|ak701 ak689 ak691 ak678 ak687 ak680 ak703 ak695
スズメバチ|Hornet|ak702 ak701 ak681 ak682 ak678 ak692 ak690 ak686 ak670 ak673 ak687 ak693 || カ|Mosquito|ak702 ak701 ak681 ak682 ak678 ak683 ak692 ak670 ak687
スズムシ|Bell cricket|ak702 ak701 ak674 ak682 ak672 ak683 ak692 ak670 ak687 || ゴキブリ|Cockroach|ak702 ak701 ak682 ak678 ak672 ak683 ak692 ak687 ak698
カイコ|Silkworm|ak702 ak701 ak669 ak682 ak672 ak687 || アメンボ|Water strider|ak702 ak701 ak689 ak681 ak682 ak678 ak692 ak687
トリケラトプス|Triceratops|ak694 ak668 ak677 ak672 ak687 ak703 || ブラキオサウルス|Brachiosaurus|ak694 ak668 ak677 ak672 ak673 ak687 ak703
ステゴサウルス|Stegosaurus|ak694 ak668 ak677 ak672 ak687 ak703 || プテラノドン|Pteranodon|ak694 ak691 ak681 ak677 ak678 ak687 ak703`,
    6: `
自衛官|Self-Defense Force member|ak777 ak778 ak779 ak780 ak781 ak782 || 救急救命士|Paramedic|ak777 ak783 ak784 ak778 ak785 ak779 ak780 ak786 ak781 ak782
政治家|Politician|ak783 ak787 ak779 ak788 ak789 ak790 ak791 || 外交官|Diplomat|ak792 ak783 ak787 ak779 ak788 ak790
市役所の職員|City hall worker|ak792 ak783 ak779 ak790 || 図書館司書|Librarian|ak792 ak783 ak779 ak786 ak790
会社員|Office worker|ak792 ak783 ak793 ak790 || 社会福祉士|Social worker|ak792 ak783 ak786 ak790
レジ係|Cashier|ak777 ak783 ak794 || 車の販売員|Car salesperson|ak792 ak777 ak783 ak794
寿司職人|Sushi chef|ak783 ak795 ak796 ak797 ak791 || 着物の職人|Kimono maker|ak796 ak797 ak791
電気工事士|Electrician|ak798 ak799 ak786 ak796 || 左官|Plasterer|ak798 ak799 ak786 ak781 ak796 ak797 ak791
建築家|Architect|ak792 ak799 ak793 ak786 || 税理士|Tax accountant|ak792 ak793 ak787 ak786 ak790
バスの運転手|Bus driver|ak798 ak777 ak783 ak785 ak800 ak779 ak780 ak786 || タクシー運転手|Taxi driver|ak777 ak783 ak785 ak800 ak780 ak786
電車の運転士|Train driver|ak777 ak785 ak800 ak780 ak786 || トラック運転手|Truck driver|ak785 ak800 ak780 ak786 ak788 ak781
船長|Ship captain|ak777 ak785 ak800 ak780 ak786 ak788 ak781 ak782 ak801 ak791 || 航空整備士|Aircraft mechanic|ak777 ak780 ak786 ak796 ak782 ak801
漫画家|Manga artist|ak790 ak796 ak797 || イラストレーター|Illustrator|ak793 ak796 ak797
力士|Sumo wrestler|ak788 ak789 ak781 ak791 || 陸上選手|Track athlete|ak777 ak788 ak789 ak781
ゲームクリエイター|Game creator|ak792 ak793 ak782 || アニメーター|Animator|ak792 ak793 ak796 ak782
栄養士|Dietitian|ak792 ak783 ak795 ak786 || 臨床心理士|Psychologist|ak792 ak783 ak784 ak786
動物園の飼育員|Zookeeper|ak798 ak777 ak803 ak781 || 騎手|Jockey|ak798 ak777 ak803 ak786 ak789 ak781
学芸員|Museum curator|ak792 ak783 ak804 ak779 ak786 ak790 || 検察官|Prosecutor|ak792 ak783 ak793 ak787 ak779 ak786 ak790
建設作業員|Construction worker|ak798 ak799 ak781 ak782 || とび職|Scaffolding worker|ak798 ak799 ak781 ak782 ak791
自動車整備士|Car mechanic|ak786 ak781 ak796 || 刀鍛冶|Swordsmith|ak786 ak781 ak796 ak797 ak791
駅員|Station staff|ak777 ak783 ak779 || スポーツインストラクター|Fitness instructor|ak777 ak783 ak805 ak781
研究者|Researcher|ak793 ak804 ak790 || 天文学者|Astronomer|ak793 ak804 ak780 ak790 ak791
理学療法士|Physical therapist|ak777 ak783 ak784 ak805 ak786 ak781 || 介護福祉士|Care worker|ak777 ak783 ak784 ak780 ak786 ak781 ak782
歯科衛生士|Dental hygienist|ak777 ak783 ak784 ak786 ak796 ak782 || 理容師|Barber|ak777 ak783 ak786 ak796 ak791
公認会計士|Certified accountant|ak792 ak793 ak787 ak786 ak788 ak790 ak782 || 編集者|Editor|ak792 ak793 ak780 ak790 ak782
総理大臣|Prime minister|ak792 ak783 ak787 ak779 ak789 ak782 || スポーツの監督|Sports coach|ak783 ak805 ak788 ak789 ak782
塾の先生|Cram school teacher|ak783 ak805 ak780 || ピアノの先生|Piano teacher|ak783 ak805 ak796
プロゴルファー|Professional golfer|ak798 ak788 ak789 || モデル|Model|ak802 ak788 ak789
レーサー|Racing driver|ak798 ak785 ak786 ak789 ak782 || 海上保安官|Coast guard officer|ak798 ak777 ak778 ak779 ak786 ak781 ak782 ak801
プロ棋士|Professional shogi player|ak789 ak797 ak791 || 落語家|Rakugo storyteller|ak777 ak783 ak802 ak789 ak797 ak791
ダンサー|Dancer|ak802 ak781 ak782 || サーカスの団員|Circus performer|ak802 ak803 ak788 ak781 ak782
バイオリニスト|Violinist|ak802 ak788 ak789 ak796 ak797 || ファッションデザイナー|Fashion designer|ak792 ak789 ak796
陶芸家|Potter|ak796 ak797 ak791 || 庭師|Gardener|ak798 ak803 ak781 ak796 ak797 ak791
時計職人|Watchmaker|ak796 ak797 ak791 || 占い師|Fortune-teller|ak783 ak797 ak791
宮大工|Temple carpenter|ak798 ak799 ak781 ak796 ak782 ak797 ak791 || 林業の作業員|Forestry worker|ak798 ak803 ak781 ak791
酪農家|Dairy farmer|ak798 ak795 ak803 ak781 || 潜水士|Commercial diver|ak798 ak786 ak781 ak801
豆腐屋|Tofu maker|ak795 ak794 ak797 ak791 || 魚屋|Fishmonger|ak783 ak795 ak794 ak780 ak791
バリスタ|Barista|ak777 ak783 ak795 ak794 ak796 || ウェイター|Waiter|ak777 ak783 ak795 ak780
ホテルのフロント係|Hotel receptionist|ak777 ak783 ak793 ak780 || 電車の車掌|Train conductor|ak777 ak783 ak778 ak800 ak780 ak788
引っ越し作業員|Mover|ak777 ak783 ak800 ak781 ak782 || コンビニの店長|Convenience store manager|ak792 ak777 ak783 ak794 ak780 ak782
航空管制官|Air traffic controller|ak792 ak778 ak793 ak779 ak780 ak782 ak801 || ロボット工学者|Robotics engineer|ak793 ak804 ak782
品出しスタッフ|Shelf stocker|ak777 ak794 ak781 || 僧侶|Buddhist monk|ak777 ak783 ak805 ak788 ak791
神主|Shinto priest|ak798 ak777 ak783 ak778 ak791 || 忍者|Ninja|ak798 ak778 ak780 ak788 ak781 ak791
考古学者|Archaeologist|ak798 ak804 ak788 ak790 ak796 || 探偵|Detective|ak798 ak783 ak780 ak788 ak790
数学者|Mathematician|ak804 ak790 ak797 ak791 || データサイエンティスト|Data scientist|ak792 ak793 ak804`,
    8: `
ビーチバレー|Beach volleyball|ak747 ak748 ak749 ak750 ak751 ak752 ak753 ak754 ak755 ak756 ak757 ak758 || パデル|Padel|ak747 ak750 ak751 ak752 ak754 ak758
アメリカンフットボール|American football|ak747 ak749 ak750 ak759 ak752 ak755 ak760 ak761 ak758 ak762 || ラクロス|Lacrosse|ak747 ak749 ak750 ak759 ak752 ak760 ak761 ak758
ホッケー|Field hockey|ak747 ak749 ak750 ak759 ak752 ak753 ak760 ak758 || クリケット|Cricket|ak747 ak749 ak750 ak759 ak752 ak760 ak761 ak757 ak758
ソフトテニス|Soft tennis|ak747 ak763 ak750 ak751 ak752 ak754 ak764 ak758 || ペタンク|Petanque|ak747 ak750 ak751 ak752 ak755 ak761 ak758 ak775
ドッジボール|Dodgeball|ak747 ak748 ak749 ak750 ak759 ak752 ak761 ak764 ak765 || キックベース|Kickball|ak747 ak748 ak749 ak750 ak759 ak752 ak776 ak760 ak764 ak758 ak765
ボート|Rowing|ak749 ak766 ak752 ak753 ak767 ak768 ak757 ak762 ak769 || ラフティング|Rafting|ak749 ak759 ak766 ak752 ak768 ak757 ak762
スキージャンプ|Ski jumping|ak763 ak770 ak752 ak753 ak767 ak756 ak768 ak771 || モーグル|Moguls|ak763 ak770 ak752 ak753 ak767 ak756 ak768 ak771 ak773 ak762
スピードスケート|Speed skating|ak763 ak770 ak753 ak767 ak760 ak771 ak769 || クロスカントリースキー|Cross-country skiing|ak763 ak770 ak752 ak753 ak767 ak768 ak771 ak769
フィギュアスケート|Figure skating|ak763 ak770 ak772 ak753 ak756 ak771 ak773 ak774 || 新体操|Rhythmic gymnastics|ak763 ak772 ak753 ak756 ak773 ak774
ボブスレー|Bobsled|ak770 ak752 ak753 ak767 ak768 ak771 || リュージュ|Luge|ak763 ak751 ak770 ak752 ak753 ak767 ak768 ak771
射撃|Shooting|ak763 ak753 ak775 || カヌースラローム|Canoe slalom|ak763 ak766 ak752 ak753 ak767 ak768 ak775
棒高跳び|Pole vault|ak763 ak752 ak753 ak756 ak773 ak762 || スポーツクライミング|Sport climbing|ak763 ak772 ak753 ak767 ak756 ak773 ak762
ハードル走|Hurdles|ak763 ak752 ak753 ak767 ak760 ak756 ak764 || 三段跳び|Triple jump|ak763 ak752 ak753 ak767 ak760 ak756
自転車ロードレース|Road cycling|ak752 ak753 ak767 ak768 ak769 || 競輪|Keirin cycling|ak763 ak752 ak753 ak767 ak768 ak769
馬術|Equestrian|ak752 ak753 ak756 ak768 || モトクロス|Motocross|ak763 ak752 ak767 ak756 ak768 ak773
重量挙げ|Weightlifting|ak763 ak772 ak753 ak762 || ブレイクダンス|Breaking|ak763 ak750 ak772 ak753 ak773 ak762 ak774
ビリヤード|Billiards|ak747 ak763 ak750 ak772 ak758 ak775 || スカッシュ|Squash|ak747 ak763 ak750 ak772 ak760 ak758
大縄跳び|Group jump rope|ak749 ak759 ak752 ak767 ak756 ak764 ak765 || パン食い競走|Bun-eating race|ak763 ak752 ak767 ak760 ak756 ak764 ak765
フットサル|Futsal|ak747 ak749 ak750 ak759 ak772 ak776 ak760 ak758 || セパタクロー|Sepak takraw|ak747 ak749 ak750 ak772 ak754 ak776 ak756 ak758
フリスビー|Flying disc|ak752 ak755 ak760 ak761 ak775 ak765 || だるまさんがころんだ|Red light, green light|ak759 ak752 ak760 ak773 ak765
ゲートボール|Gateball|ak747 ak749 ak759 ak752 ak775 || ポロ|Polo|ak747 ak749 ak750 ak752 ak768 ak758
ボッチャ|Boccia|ak747 ak750 ak751 ak772 ak755 ak761 ak758 ak775 || こま回し|Spinning tops|ak763 ak750 ak772 ak755 ak761 ak771 ak765
競歩|Race walking|ak763 ak752 ak753 ak767 ak769 || 円盤投げ|Discus throw|ak763 ak752 ak753 ak767 ak761 ak773 ak762
ハンマー投げ|Hammer throw|ak763 ak752 ak753 ak767 ak761 ak773 ak762 || ウインドサーフィン|Windsurfing|ak763 ak766 ak752 ak753 ak767 ak768 ak757 ak773
スケルトン|Skeleton|ak763 ak770 ak752 ak753 ak767 ak760 ak768 ak771 || カーレース|Car racing|ak763 ak752 ak767 ak768
スキューバダイビング|Scuba diving|ak763 ak766 ak752 ak757 ak769 || シュノーケリング|Snorkeling|ak763 ak766 ak752 ak757 ak765
水上スキー|Water skiing|ak763 ak766 ak752 ak768 ak757 ak773 || 水上バイク|Jet skiing|ak763 ak766 ak752 ak768 ak757
チアリーディング|Cheerleading|ak749 ak759 ak772 ak756 ak773 ak774 || とび箱|Vaulting box|ak763 ak772 ak760 ak756 ak764 ak773
社交ダンス|Ballroom dancing|ak751 ak772 ak774 || フラダンス|Hula|ak759 ak757 ak774
テコンドー|Taekwondo|ak763 ak750 ak772 ak753 ak776 ak756 ak758 || なぎなた|Naginata|ak763 ak750 ak772 ak758
アームレスリング|Arm wrestling|ak763 ak750 ak772 ak755 ak762 || なわとび|Jump rope|ak763 ak772 ak752 ak756 ak764 ak769 ak765
オートバイレース|Motorcycle racing|ak763 ak752 ak767 ak768 ak773 || 竹馬|Stilts|ak763 ak752 ak771 ak764 ak773 ak765
スカイダイビング|Skydiving|ak763 ak752 ak756 || たこあげ|Kite flying|ak763 ak752 ak760 ak771 ak765
バンジージャンプ|Bungee jumping|ak763 ak752 ak756 || すいかわり|Watermelon splitting|ak763 ak752 ak757 ak775 ak765
おにごっこ|Tag|ak750 ak759 ak752 ak760 ak764 ak765 || 騎馬戦|Cavalry battle|ak749 ak750 ak759 ak752 ak768 ak764`,
    14: `
ホチキス|Stapler|ak806 ak807 ak808 ak809 ak810 || ドライバー（ねじ回し）|Screwdriver|ak807 ak809 ak810 ak839 ak826
虫めがね|Magnifying glass|ak806 ak811 ak808 ak810 ak812 ak813 || 顕微鏡|Microscope|ak806 ak811 ak813
壁かけ時計|Wall clock|ak806 ak814 ak815 ak811 ak808 ak816 ak727 ak817 ak818 || ロボット掃除機|Robot vacuum|ak814 ak815 ak829 ak816 ak727
ゲーム機|Game console|ak814 ak819 ak820 ak816 ak821 ak822 || 花火|Fireworks|ak820 ak816 ak827 ak822 ak812 ak840 ak826
リモコン|Remote control|ak814 ak819 ak815 ak808 ak810 ak817 || ルービック式の立体パズル|Twisty cube puzzle|ak808 ak810 ak822
はし|Chopsticks|ak823 ak824 ak825 ak810 ak817 ak826 || お茶わん|Rice bowl|ak823 ak825 ak727 ak827 ak817
せっけん|Soap|ak828 ak829 ak727 ak810 ak830 ak817 || 歯みがき粉|Toothpaste|ak828 ak829 ak810 ak817
ぞうきん|Cleaning cloth|ak806 ak831 ak829 ak830 ak832 ak732 || ゆかのじゅうたん|Carpet|ak814 ak831 ak832 ak732
くつ|Shoes|ak806 ak808 ak831 ak833 ak812 ak817 ak834 || ぼうし|Hat|ak806 ak831 ak833 ak812 ak817 ak732
リュックサック|Backpack|ak806 ak831 ak833 ak809 ak812 ak817 ak835 || テント|Tent|ak831 ak809 ak812 ak840
まくら|Pillow|ak814 ak831 ak817 ak732 || もうふ|Blanket|ak814 ak831 ak827 ak817 ak832 ak732
いす|Chair|ak806 ak814 ak807 ak824 ak817 || 本|Book|ak806 ak814 ak836 ak809 ak837 ak817
つくえ|Desk|ak806 ak814 ak807 ak824 ak817 || かさ立て|Umbrella stand|ak814 ak807 ak835
ボール|Ball|ak806 ak727 ak822 ak812 || けん玉（おもちゃ）|Kendama toy|ak824 ak727 ak822
ぬいぐるみ|Stuffed toy|ak814 ak831 ak727 ak822 ak732 || ひな人形|Hina dolls|ak814 ak831 ak840
シャワー|Shower|ak828 ak807 ak829 ak830 ak817 || 食器用スポンジ|Dish sponge|ak823 ak829 ak830 ak817 ak732
電池|Battery|ak815 ak807 ak727 ak810 || お金（硬貨）|Coin|ak807 ak727 ak810 ak812 ak817 ak832
色えんぴつ|Colored pencils|ak806 ak824 ak838 ak826 || かなづち|Hammer|ak807 ak824 ak816 ak839 ak826 ak841
筆|Paintbrush|ak806 ak824 ak838 ak826 || フルート|Flute|ak806 ak807 ak816 ak843 ak826 ak844
手紙|Letter|ak836 ak838 ak837 ak832 || 切手|Postage stamp|ak836 ak838 ak810 ak832
ミシン|Sewing machine|ak819 ak831 ak816 ak839 || はり|Sewing needle|ak807 ak831 ak810 ak839 ak826
トースター|Toaster|ak823 ak819 ak807 ak825 ak827 || 電気ケトル|Electric kettle|ak823 ak819 ak830 ak827 ak817
せんたくばさみ|Clothespin|ak808 ak831 ak809 ak829 ak810 ak812 || 手ぶくろ|Gloves|ak831 ak833 ak829 ak810 ak812 ak840 ak732
くつ下|Socks|ak831 ak833 ak810 ak817 ak732 ak834 || ばんそうこう|Adhesive bandage|ak808 ak833 ak810 ak832 ak732
本だな|Bookshelf|ak814 ak824 ak837 || 将棋盤|Shogi board|ak814 ak824 ak822 ak832
ごみ袋|Garbage bag|ak808 ak809 ak829 ak817 ak835 ak832 ak732 || こいのぼり|Carp streamers|ak831 ak812 ak840 ak832 ak732
くぎ|Nail|ak807 ak810 ak839 ak826 ak841 || スコップ|Shovel|ak807 ak842 ak812 ak839 ak826
ペンチ|Pliers|ak807 ak842 ak809 ak839 || はしご|Ladder|ak807 ak812 ak839
ヨーヨー|Yo-yo|ak808 ak727 ak810 ak822 || 砂時計|Hourglass|ak811 ak727 ak822 ak818
クリスマスツリー|Christmas tree|ak814 ak808 ak820 ak840 || キャンプ用ランタン|Camping lantern|ak815 ak820 ak812
信号機|Traffic light|ak819 ak807 ak820 ak812 || 郵便ポスト|Mailbox|ak807 ak838 ak812
薬|Medicine|ak825 ak810 || 香水|Perfume|ak811 ak810
双眼鏡|Binoculars|ak811 ak809 ak812 ak835 ak813 || 方位磁石|Magnetic compass|ak811 ak727 ak810 ak812 ak818`,
    19: `
ミッキーマウス|Mickey Mouse|ak0 ak1 ak2 ak3 ak4 ak5 ak6 ak17 ak18 ak19 ak20 ak21 ak22 ak23 || ドナルドダック|Donald Duck|ak0 ak1 ak2 ak3 ak4 ak5 ak6 ak17 ak18 ak19 ak20 ak21 ak22 ak80
シャーロック・ホームズ|Sherlock Holmes|ak2 ak24 ak4 ak25 ak26 ak27 ak28 ak17 ak19 ak20 ak21 ak32 ak33 ak34 || マイクロフト・ホームズ|Mycroft Holmes|ak2 ak24 ak4 ak25 ak28 ak19 ak20 ak34
サンタクロース|Santa Claus|ak35 ak0 ak2 ak3 ak24 ak4 ak25 ak13 ak15 ak30 ak16 ak17 ak19 ak21 || ポパイ|Popeye|ak0 ak2 ak3 ak25 ak11 ak12 ak13 ak16 ak17 ak19
スパイダーマン|Spider-Man|ak2 ak3 ak39 ak40 ak41 ak42 ak43 ak52 ak21 ak32 ak33 ak53 ak54 ak55 || ジーン・グレイ|Jean Grey|ak0 ak2 ak3 ak39 ak41 ak42 ak141 ak52 ak21 ak32 ak93 ak121 ak110 ak54
バットマン|Batman|ak35 ak0 ak2 ak3 ak4 ak25 ak56 ak19 ak20 ak21 ak23 ak54 ak76 ak77 || キャットウーマン|Catwoman|ak35 ak0 ak1 ak2 ak3 ak4 ak25 ak19 ak20 ak23 ak93 ak54 ak76 ak77
スーパーマン|Superman|ak0 ak2 ak3 ak24 ak4 ak56 ak57 ak18 ak19 ak20 ak21 ak32 ak23 ak54 || レックス・ルーサー|Lex Luthor|ak0 ak2 ak3 ak4 ak25 ak56 ak57 ak51 ak16 ak17 ak18 ak19 ak32 ak54
ワンダーウーマン|Wonder Woman|ak0 ak2 ak3 ak4 ak56 ak57 ak58 ak20 ak23 ak93 ak94 ak54 ak95 ak77 || アクアマン|Aquaman|ak0 ak2 ak3 ak4 ak56 ak57 ak58 ak30 ak51 ak16 ak17 ak19 ak20 ak54
ギルガメシュ|Gilgamesh|ak24 ak19 || イースター・バニー|Easter Bunny|ak3 ak24 ak12 ak17 ak19
ロビン・フッド|Robin Hood|ak35 ak2 ak25 ak96 ak11 ak29 ak12 ak20 ak32 ak33 ak22 ak34 ak95 ak76 || マーリン|Merlin|ak2 ak157 ak96 ak11 ak29 ak12 ak13 ak19 ak20 ak21 ak32 ak33 ak22 ak122
マリオ|Mario|ak98 ak35 ak0 ak1 ak2 ak4 ak25 ak50 ak18 ak19 ak21 ak23 ak94 ak53 || ルイージ|Luigi|ak0 ak1 ak2 ak3 ak25 ak99 ak101 ak49 ak50 ak18 ak19 ak21 ak23 ak53
ハルク|Hulk|ak2 ak3 ak39 ak40 ak41 ak42 ak44 ak50 ak51 ak18 ak19 ak20 ak52 ak55 || マイティ・ソー|Thor|ak3 ak39 ak40 ak41 ak42 ak44 ak140 ak49 ak51 ak18 ak19 ak52 ak131
クマのプーさん|Winnie the Pooh|ak0 ak24 ak6 ak12 ak13 ak16 ak19 ak20 ak34 || チェブラーシカ|Cheburashka|ak0 ak24 ak11 ak13 ak16 ak18 ak34
ハリー・ポッター|Harry Potter|ak2 ak24 ak109 ak60 ak65 ak66 ak11 ak30 ak16 ak17 ak19 ak20 ak94 ak110 || アルバス・ダンブルドア|Albus Dumbledore|ak2 ak24 ak109 ak11 ak29 ak12 ak30 ak16 ak17 ak19 ak20
ホーマー・シンプソン|Homer Simpson|ak0 ak2 ak4 ak25 ak100 ak65 ak66 ak111 ak112 ak29 ak12 ak13 ak19 ak20 || バート・シンプソン|Bart Simpson|ak0 ak2 ak4 ak25 ak100 ak65 ak66 ak112 ak29 ak12 ak13 ak19 ak20 ak131
ダース・ベイダー|Darth Vader|ak0 ak1 ak2 ak3 ak24 ak4 ak25 ak12 ak14 ak15 ak19 ak20 ak95 ak116 || ルーク・スカイウォーカー|Luke Skywalker|ak1 ak2 ak3 ak24 ak4 ak25 ak113 ak12 ak13 ak14 ak15 ak19 ak20 ak131
ピカチュウ|Pikachu|ak117 ak99 ak118 ak11 ak29 ak12 ak13 ak15 ak50 ak17 ak18 ak19 || クリーパー|Creeper|ak1 ak99 ak100 ak11 ak29 ak12 ak13 ak14 ak50 ak17 ak18 ak19 ak20 ak21
アイアンマン|Iron Man|ak2 ak3 ak25 ak39 ak40 ak41 ak42 ak30 ak51 ak18 ak19 ak52 ak94 ak54 || ドクター・ストレンジ|Doctor Strange|ak2 ak3 ak25 ak39 ak40 ak41 ak42 ak12 ak49 ak15 ak51 ak18 ak19 ak122
ミニーマウス|Minnie Mouse|ak0 ak1 ak2 ak3 ak4 ak6 ak7 ak15 ak17 ak18 ak19 ak20 ak21 ak22 || グーフィー|Goofy|ak0 ak1 ak2 ak3 ak4 ak5 ak6 ak17 ak18 ak19 ak20 ak21 ak22 ak23
エウローペー|Europa|ak25 ak93 || アハリヤー|Ahalyā|ak24 ak25 ak93
アルジュナ|Arjuna|ak24 ak120 || シャーンタヌ|Śāntanu|ak24 ak25 ak120
ターザン|Tarzan|ak2 ak24 ak25 ak11 ak29 ak12 ak13 ak51 ak17 ak19 ak80 || 英雄コナン|Conan the Barbarian|ak0 ak2 ak24 ak4 ak25 ak11 ak29 ak51 ak19 ak94 ak123 ak95 ak146 ak80
ロン・ウィーズリー|Ron Weasley|ak2 ak24 ak109 ak60 ak11 ak29 ak12 ak16 ak17 ak19 ak20 ak121 ak110 ak122 || ネビル・ロングボトム|Neville Longbottom|ak2 ak24 ak109 ak11 ak29 ak12 ak16 ak17 ak19 ak20 ak110
ヴォルデモート|Lord Voldemort|ak2 ak24 ak57 ak109 ak60 ak64 ak65 ak16 ak17 ak19 ak20 ak32 ak22 ak23 || キングコング|King Kong|ak0 ak2 ak24 ak57 ak60 ak64 ak156 ak51 ak31 ak16 ak17 ak18 ak19 ak23
ネッシー|Loch Ness Monster|ak3 ak19 || スヌーピー|Snoopy|ak3 ak170 ak12 ak16 ak19
パンドーラー|Pandora|ak24 ak93 || メリュジーヌ|Melusine|ak24 ak32 ak93
ピーター・パン|Peter Pan|ak2 ak24 ak4 ak25 ak11 ak12 ak97 ak16 ak19 ak20 ak23 || フック船長|Captain Hook|ak2 ak24 ak4 ak25 ak11 ak12 ak97 ak18 ak19 ak20 ak23 ak94 ak123 ak95
ジャック・スパロウ|Captain Jack Sparrow|ak2 ak25 ak5 ak11 ak29 ak12 ak13 ak14 ak18 ak19 ak20 ak123 ak95 || アラゴルン|Aragorn|ak2 ak24 ak25 ak125 ak126 ak128 ak11 ak29 ak12 ak19 ak20 ak95
セブルス・スネイプ|Severus Snape|ak2 ak24 ak109 ak11 ak29 ak12 ak14 ak16 ak17 ak19 ak20 ak124 || ドラコ・マルフォイ|Draco Malfoy|ak2 ak24 ak109 ak11 ak29 ak12 ak14 ak16 ak17 ak19 ak20 ak110
ガンダルフ|Gandalf|ak2 ak24 ak125 ak126 ak65 ak66 ak127 ak12 ak19 ak20 ak33 ak122 ak95 ak116 || ゴクリ|Gollum|ak2 ak24 ak125 ak126 ak65 ak66 ak127 ak155 ak11 ak29 ak12 ak19 ak20 ak33
バッグス・バニー|Bugs Bunny|ak0 ak60 ak129 ak69 ak130 ak7 ak37 ak30 ak16 ak17 ak18 ak19 ak21 ak33 || ダフィー・ダック|Daffy Duck|ak0 ak60 ak129 ak130 ak7 ak37 ak11 ak51 ak16 ak17 ak18 ak19 ak21 ak33
弥勒菩薩|Maitreya|ak24 ak132 ak11 ak12 ak52 || 観音菩薩|Guan Yin|ak24 ak4 ak132 ak11 ak12 ak52 ak93
ジョーカー|The Joker|ak35 ak0 ak1 ak2 ak3 ak4 ak25 ak31 ak16 ak17 ak18 ak19 ak20 ak134 || トゥーフェイス|Two-Face|ak0 ak1 ak2 ak3 ak4 ak25 ak56 ak31 ak16 ak17 ak18 ak19 ak20 ak23
ヨーダ|Yoda|ak0 ak1 ak2 ak3 ak24 ak4 ak113 ak11 ak29 ak12 ak15 ak18 ak19 ak20 || ダース・モール|Darth Maul|ak0 ak1 ak2 ak3 ak24 ak4 ak113 ak11 ak29 ak12 ak15 ak19 ak20 ak33
エルキュール・ポアロ|Hercule Poirot|ak2 ak24 ak4 ak25 ak13 ak30 ak31 ak19 ak20 ak32 ak22 || ハンニバル・レクター|Hannibal Lecter|ak2 ak24 ak4 ak25 ak162 ak29 ak30 ak31 ak19 ak20 ak32 ak22
ピノッキオ|Pinocchio|ak24 ak7 ak136 ak11 ak12 ak13 ak15 ak30 ak16 ak17 ak19 ak32 ak33 ak22 || ランスロット|Lancelot|ak24 ak157 ak96 ak11 ak29 ak12 ak13 ak15 ak30 ak19 ak20 ak32 ak33 ak22
ルビウス・ハグリッド|Rubeus Hagrid|ak2 ak24 ak109 ak60 ak11 ak29 ak12 ak15 ak30 ak16 ak17 ak19 ak20 ak76 || リーマス・ルーピン|Remus Lupin|ak2 ak24 ak109 ak11 ak29 ak12 ak14 ak16 ak17 ak19 ak20 ak76
ハガル|Hagar|ak2 ak30 ak19 ak33 ak22 ak93 || ヴィトー・コルレオーネ|Vito Corleone|ak2 ak24 ak25 ak174 ak29 ak30 ak31 ak19 ak22
レイア・オーガナ|Princess Leia|ak0 ak1 ak2 ak3 ak24 ak4 ak25 ak15 ak19 ak20 ak93 ak53 ak124 ak139 || ダース・シディアス|Palpatine|ak0 ak1 ak2 ak3 ak24 ak4 ak25 ak14 ak15 ak19 ak20 ak53 ak122 ak139
ウルヴァリン|Wolverine|ak35 ak0 ak1 ak2 ak3 ak24 ak39 ak20 ak52 ak21 ak94 ak54 ak146 ak124 || デッドプール|Deadpool|ak0 ak1 ak2 ak39 ak40 ak142 ak43 ak18 ak19 ak20 ak52 ak21 ak153 ak146
うずまきナルト|Naruto Uzumaki|ak98 ak35 ak1 ak25 ak147 ak148 ak149 ak13 ak14 ak15 ak50 ak18 ak131 ak152 || うちはサスケ|Sasuke Uchiha|ak98 ak35 ak25 ak147 ak148 ak149 ak150 ak13 ak14 ak15 ak50 ak18 ak152 ak95
オビ＝ワン・ケノービ|Obi-Wan Kenobi|ak0 ak1 ak2 ak3 ak25 ak113 ak114 ak11 ak29 ak12 ak13 ak15 ak19 ak20 || メイス・ウィンドゥ|Mace Windu|ak0 ak1 ak2 ak3 ak24 ak4 ak25 ak113 ak114 ak11 ak29 ak12 ak15 ak19
ビルボ・バギンズ|Bilbo Baggins|ak2 ak24 ak125 ak126 ak127 ak11 ak29 ak12 ak19 ak20 || デネソール|Denethor|ak2 ak24 ak125 ak126 ak11 ak29 ak12 ak19 ak20
アンクル・サム|Uncle Sam|ak3 ak24 || 母なる自然|Mother Nature|ak3 ak24 ak20 ak93
インディアナ・ジョーンズ|Indiana Jones|ak25 ak11 ak29 ak12 ak14 ak19 ak20 ak33 ak80 ak124 || フィン|Finn|ak2 ak25 ak113 ak11 ak29 ak12 ak15 ak19 ak20
長くつ下のピッピ|Pippi Longstocking|ak0 ak2 ak24 ak4 ak25 ak11 ak12 ak17 ak19 ak21 ak33 ak34 ak93 ak121 || ジニー・ウィーズリー|Ginny Weasley|ak2 ak24 ak109 ak11 ak29 ak12 ak16 ak17 ak19 ak20 ak93 ak121
ドラキュラ伯爵|Count Dracula|ak0 ak1 ak2 ak24 ak4 ak57 ak141 ak32 ak33 ak22 ak23 ak94 ak122 ak153 || ヴァン・ヘルシング|Abraham Van Helsing|ak2 ak24 ak4 ak25 ak11 ak12 ak15 ak32 ak33 ak22 ak23 ak121 ak55 ak173
タックス|Tux|ak1 ak14 ak19 ak21 ak33 || スレンダー・マン|Slender Man|ak1 ak2 ak19
サウロン|Sauron|ak2 ak57 ak125 ak126 ak64 ak71 ak127 ak11 ak12 ak13 ak51 ak19 ak20 ak23 || スランドゥイル|Thranduil|ak2 ak125 ak126 ak127 ak155 ak11 ak12 ak19 ak20
プルート|Pluto|ak0 ak3 ak6 ak8 ak9 ak10 ak11 ak12 ak13 ak15 ak17 ak19 ak20 ak22 || クララベル・カウ|Clarabelle Cow|ak0 ak3 ak6 ak8 ak9 ak11 ak12 ak13 ak17 ak19 ak22
マージ・シンプソン|Marge Simpson|ak0 ak2 ak4 ak25 ak100 ak111 ak112 ak29 ak12 ak13 ak19 ak93 ak154 || リサ・シンプソン|Lisa Simpson|ak0 ak2 ak4 ak25 ak100 ak111 ak112 ak29 ak12 ak13 ak19 ak20 ak93 ak131
フロド・バギンズ|Frodo Baggins|ak2 ak24 ak125 ak126 ak128 ak155 ak11 ak29 ak12 ak16 ak19 ak20 ak95 || サルマン|Saruman|ak2 ak24 ak125 ak126 ak128 ak155 ak11 ak29 ak12 ak19 ak20
ゴジラ|Godzilla|ak2 ak57 ak60 ak64 ak156 ak71 ak11 ak17 ak18 ak19 ak20 ak52 ak21 ak23 || スクービー・ドゥー|Scooby-Doo|ak0 ak1 ak2 ak4 ak57 ak60 ak130 ak17 ak18 ak19 ak20 ak21 ak33 ak23
デイジーダック|Daisy Duck|ak0 ak1 ak2 ak3 ak4 ak6 ak8 ak12 ak13 ak17 ak18 ak19 ak20 ak22 || スクルージ・マクダック|Scrooge McDuck|ak0 ak1 ak2 ak3 ak4 ak8 ak78 ak13 ak51 ak18 ak19 ak21 ak22 ak80
ドン・ファン|Don Juan|ak2 ak24 ak25 ak29 ak13 ak19 ak20 ak32 ak33 ak22 ak34 || ジェームズ・ボンド|James Bond|ak2 ak24 ak25 ak179 ak180 ak181 ak29 ak19 ak20 ak32 ak33 ak22 ak23 ak124
サノス|Thanos|ak3 ak39 ak40 ak47 ak29 ak12 ak13 ak49 ak15 ak50 ak51 ak18 ak19 || ビジョン|Vision|ak3 ak39 ak40 ak29 ak12 ak49 ak15 ak51 ak19 ak54
ジェド・マロース|Ded Moroz|ak25 ak12 ak13 ak34 || アルレッキーノ|Harlequin|ak25 ak11 ak34
孫悟空|Goku|ak98 ak35 ak2 ak147 ak158 ak148 ak149 ak50 ak18 ak19 ak20 ak94 ak77 ak159 || ベジータ|Vegeta|ak98 ak35 ak147 ak158 ak148 ak149 ak150 ak12 ak13 ak14 ak15 ak50 ak18 ak94
デアデビル|Daredevil|ak0 ak2 ak4 ak39 ak40 ak41 ak42 ak30 ak51 ak31 ak19 ak54 ak76 ak77 || クイックシルバー|Quicksilver|ak0 ak2 ak3 ak39 ak40 ak41 ak42 ak15 ak51 ak31 ak19 ak20 ak21 ak54
シェヘラザード|Scheherazade|ak24 ak25 ak11 ak21 ak93 || スネグーラチカ|Snegurochka|ak0 ak24 ak25 ak11 ak16 ak34 ak93
ハン・ソロ|Han Solo|ak1 ak2 ak3 ak24 ak4 ak25 ak113 ak13 ak14 ak15 ak19 ak20 ak53 ak116 || チューバッカ|Chewbacca|ak0 ak1 ak2 ak3 ak24 ak4 ak113 ak12 ak13 ak15 ak19 ak20 ak53 ak159
シンドバッド|Sinbad the Sailor|ak2 ak24 ak25 ak11 ak18 ak19 || サンチョ・パンサ|Sancho Panza|ak2 ak24 ak25 ak12 ak19 ak20
ミネルバ・マクゴナガル|Minerva McGonagall|ak2 ak24 ak109 ak11 ak12 ak14 ak30 ak16 ak17 ak19 ak20 ak93 || リリー・ポッター|Lily Potter|ak2 ak24 ak109 ak11 ak12 ak30 ak16 ak17 ak19 ak20 ak32 ak93
マギー・シンプソン|Maggie Simpson|ak0 ak2 ak4 ak100 ak111 ak112 ak29 ak12 ak13 ak19 ak20 ak93 || エイブラハム・シンプソン|Grampa Simpson|ak0 ak4 ak25 ak100 ak29 ak12 ak13 ak19
ベティ・ブープ|Betty Boop|ak0 ak25 ak7 ak11 ak13 ak16 ak17 ak19 ak93 || ポーキー・ピッグ|Porky Pig|ak0 ak60 ak130 ak7 ak37 ak11 ak29 ak12 ak13 ak15 ak30 ak16 ak17 ak19
パドメ・アミダラ|Padmé Amidala|ak0 ak1 ak2 ak3 ak24 ak4 ak25 ak29 ak12 ak15 ak19 ak20 ak93 ak139 || クワイ＝ガン・ジン|Qui-Gon Jinn|ak0 ak1 ak2 ak3 ak24 ak4 ak25 ak115 ak11 ak29 ak12 ak15 ak19 ak20
シリウス・ブラック|Sirius Black|ak2 ak24 ak109 ak11 ak12 ak16 ak17 ak19 ak20 ak76 || アラスター・ムーディ|Alastor Moody|ak2 ak24 ak109 ak11 ak29 ak12 ak16 ak17 ak19 ak20 ak76
ミス・マープル|Miss Marple|ak2 ak24 ak4 ak25 ak13 ak17 ak19 ak20 ak32 ak93 || ボラット・サグディエフ|Borat Margaret Sagdiyev|ak2 ak4 ak25 ak13 ak19 ak20
レゴラス|Legolas|ak2 ak125 ak126 ak65 ak66 ak155 ak11 ak29 ak12 ak19 ak20 || ギムリ|Gimli|ak2 ak24 ak125 ak126 ak65 ak66 ak11 ak29 ak12 ak19 ak20
初音ミク|Hatsune Miku|ak163 ak164 ak165 ak166 ak29 ak13 ak49 ak15 ak18 ak52 ak32 ak93 || ウィキペたん|Wikipe-tan|ak98 ak25 ak18 ak32 ak93 ak169
ファウスト|Faust|ak24 ak25 ak20 || ウトナピシュティム|Utnapishtim|ak24 ak25
ララ・クロフト|Lara Croft|ak1 ak2 ak3 ak25 ak167 ak11 ak29 ak20 ak21 ak32 ak33 ak93 ak53 ak77 || ハーレイ・クイン|Harley Quinn|ak35 ak0 ak1 ak2 ak3 ak4 ak25 ak20 ak21 ak23 ak93 ak54 ak76 ak77
スマウグ|Smaug|ak1 ak2 ak24 ak125 ak127 ak155 ak11 ak14 ak16 ak17 ak19 ak20 ak23 ak34 || セドリック・ディゴリー|Cedric Diggory|ak2 ak24 ak109 ak11 ak12 ak16 ak17 ak19 ak20 ak110
ピーチ|Princess Peach|ak1 ak99 ak101 ak102 ak103 ak104 ak105 ak18 ak19 ak21 ak23 ak93 ak131 ak121 || クッパ|Bowser|ak1 ak99 ak101 ak102 ak103 ak104 ak105 ak13 ak14 ak49 ak50 ak18 ak19 ak23
ガラドリエル|Galadriel|ak2 ak4 ak125 ak126 ak128 ak155 ak11 ak29 ak12 ak19 ak20 ak93 || イシルドゥル|Isildur|ak2 ak4 ak125 ak126 ak128 ak11 ak29 ak12 ak19 ak20 ak95
フシギダネ|Bulbasaur|ak117 ak18 || けつばん|MissingNo.|ak117 ak14 ak18 ak19
サトシ|Ash Ketchum|ak98 ak35 ak2 ak25 ak117 ak11 ak29 ak12 ak13 ak18 || セレナ|Serena|ak98 ak35 ak1 ak2 ak25 ak117 ak11 ak29 ak12 ak14 ak16 ak18 ak93
怪傑ゾロ|Zorro|ak0 ak2 ak24 ak4 ak25 ak29 ak12 ak51 ak18 ak19 ak32 ak22 ak95 ak76 || アルセーヌ・ルパン|Arsène Lupin|ak24 ak4 ak25 ak182 ak29 ak12 ak13 ak18 ak19 ak20 ak21 ak32 ak33 ak22
フレディ・クルーガー|Freddy Krueger|ak2 ak25 ak167 ak11 ak30 ak31 ak19 ak21 || ブギーマン|Michael Myers|ak2 ak25 ak167 ak111 ak31 ak19 ak21
春野サクラ|Sakura Haruno|ak98 ak35 ak25 ak147 ak150 ak151 ak11 ak13 ak50 ak18 ak93 ak172 ak152 ak173 || はたけカカシ|Kakashi Hatake|ak98 ak35 ak25 ak147 ak150 ak11 ak29 ak12 ak13 ak50 ak18 ak152
ルーナ・ラブグッド|Luna Lovegood|ak2 ak24 ak109 ak11 ak29 ak12 ak17 ak19 ak20 ak93 ak110 || ニンファドーラ・トンクス|Nymphadora Tonks|ak2 ak24 ak109 ak11 ak29 ak12 ak17 ak19 ak20 ak93
ブラックパンサー|Black Panther|ak3 ak39 ak40 ak41 ak49 ak51 ak18 ak19 ak54 || ギャラクタス|Galactus|ak3 ak39 ak40 ak44 ak49 ak51 ak18 ak19
グレンデル|Grendel|ak24 ak11 ak29 ak12 ak30 ak19 ak20 ak21 ak23 || ベディヴィア|Bedivere|ak24 ak157 ak11 ak29 ak12 ak30 ak19 ak20
カービィ|Kirby|ak35 ak1 ak99 ak175 ak176 ak11 ak29 ak13 ak50 ak18 || うちはイタチ|Itachi Uchiha|ak98 ak35 ak25 ak147 ak11 ak29 ak12 ak13 ak50 ak18 ak152 ak95
グリーンアロー|Green Arrow|ak0 ak3 ak4 ak25 ak56 ak57 ak58 ak51 ak19 ak20 ak54 ak76 ak77 ak139 || ロビン|Robin|ak0 ak2 ak3 ak4 ak56 ak57 ak60 ak17 ak18 ak19 ak20 ak93 ak54 ak76
ドンキーコング|Donkey Kong|ak1 ak99 ak101 ak102 ak103 ak104 ak11 ak50 ak18 ak19 ak20 ak52 ak21 ak32 || キノピオ|Toad|ak1 ak101 ak102 ak103 ak104 ak105 ak106 ak13 ak14 ak49 ak18 ak19 ak21 ak23
オベリックス|Obelix|ak2 ak3 ak25 ak11 ak12 ak13 ak16 ak32 ak33 ak22 ak159 || アステリックス|Asterix|ak2 ak3 ak25 ak11 ak29 ak12 ak13 ak16 ak18 ak20 ak32 ak33 ak22 ak159
アルウェン|Arwen|ak2 ak24 ak125 ak126 ak11 ak29 ak12 ak19 ak20 ak93 || エーオウィン|Éowyn|ak2 ak24 ak125 ak126 ak11 ak29 ak12 ak19 ak20 ak93 ak95
ジェームズ・モリアーティ|Professor Moriarty|ak2 ak24 ak4 ak25 ak141 ak178 ak27 ak13 ak15 ak16 ak19 ak20 ak34 ak134 || ロバート・ラングドン|Robert Langdon|ak1 ak2 ak24 ak4 ak25 ak15 ak30 ak19 ak20 ak22
ヴェノム|Venom|ak0 ak3 ak39 ak40 ak43 ak29 ak49 ak50 ak30 ak51 ak31 ak18 ak19 ak52 || ドクター・オクトパス|Doctor Octopus|ak3 ak39 ak40 ak43 ak44 ak29 ak49 ak15 ak30 ak51 ak19
パニッシャー|Punisher|ak2 ak3 ak4 ak25 ak39 ak40 ak42 ak20 ak52 ak21 ak33 ak23 ak153 ak76 || ブレイド|Blade|ak0 ak2 ak3 ak4 ak39 ak40 ak42 ak18 ak19 ak52 ak21 ak33 ak95 ak77
ビッグ・ブラザー|Big Brother|ak2 ak24 ak25 ak15 ak20 || オシアン|Ossian|ak24 ak25 ak20
エルロンド|Elrond|ak2 ak24 ak4 ak125 ak126 ak127 ak128 ak11 ak29 ak12 ak19 ak20 || サムワイズ・ギャムジー|Samwise Gamgee|ak2 ak24 ak125 ak126 ak11 ak29 ak12 ak19 ak20 ak95
嫦娥|Chang'e|ak24 ak4 ak25 ak132 ak11 ak12 ak52 ak93 || 地蔵菩薩|Kṣitigarbha|ak24 ak132 ak11 ak12 ak52
ジョン・スノウ|Jon Snow|ak25 ak183 ak184 ak185 ak186 ak187 ak11 ak19 ak20 ak95 ak153 ak124 || デナーリス・ターガリエン|Daenerys Targaryen|ak4 ak25 ak183 ak184 ak185 ak186 ak187 ak190 ak11 ak19 ak20 ak93
ロスタム|Rostam|ak25 ak188 ak159 || ジャムシード|Jamshid|ak25 ak188 ak16
ブラック・ウィドウ|Black Widow|ak3 ak25 ak39 ak40 ak119 ak29 ak49 ak51 ak18 ak19 ak93 ak54 ak124 || ニック・フューリー|Nick Fury|ak3 ak25 ak39 ak40 ak41 ak29 ak49 ak51 ak19 ak153 ak124
タンタン|Tintin|ak3 ak25 ak189 ak12 ak13 ak30 ak21 ak32 ak131 ak121 || ハドック船長|Captain Haddock|ak3 ak4 ak25 ak189 ak12 ak13 ak30 ak21 ak32 ak94
桃太郎|Momotarō|ak24 ak25 ak12 ak18 || アリババ|Ali Baba|ak24 ak25
バットガール|Batgirl|ak0 ak3 ak56 ak57 ak61 ak64 ak65 ak29 ak30 ak51 ak19 ak20 ak93 ak54 || ロイス・レイン|Lois Lane|ak0 ak2 ak3 ak4 ak25 ak56 ak57 ak29 ak15 ak30 ak51 ak19 ak20 ak93
パトリック・スター|Patrick Star|ak0 ak192 ak193 ak12 ak13 ak17 ak19 || イカルド・テンタクルズ|Squidward Tentacles|ak0 ak4 ak192 ak12 ak13 ak17 ak19
ドローレス・アンブリッジ|Dolores Umbridge|ak2 ak24 ak109 ak11 ak17 ak19 ak20 ak93 || チョウ・チャン|Cho Chang|ak2 ak24 ak109 ak11 ak12 ak16 ak17 ak19 ak20 ak93 ak110
エドワード・カレン|Edward Cullen|ak2 ak24 ak11 ak29 ak30 ak19 ak194 || ベラ・スワン|Bella Swan|ak2 ak24 ak25 ak11 ak29 ak30 ak19 ak93 ak53 ak194
スポック|Spock|ak2 ak3 ak24 ak4 ak141 ak195 ak178 ak29 ak12 ak14 ak15 ak19 ak20 ak21 || レナード・マッコイ|Leonard McCoy|ak24 ak4 ak25 ak141 ak195 ak178 ak196 ak12 ak14 ak15 ak19 ak20 ak21 ak173
チャーリー・ブラウン|Charlie Brown|ak3 ak170 ak12 ak16 ak19 || ティンカー・ベル|Tinker Bell|ak3 ak24 ak5 ak11 ak12 ak14 ak97 ak16 ak18 ak19 ak20 ak93
ホークアイ|Hawkeye|ak3 ak25 ak39 ak40 ak41 ak44 ak119 ak49 ak51 ak18 ak19 ak52 || ヒューマン・トーチ|Human Torch|ak0 ak2 ak25 ak39 ak40 ak41 ak42 ak44 ak49 ak51 ak19 ak52 ak54
ワリオ|Wario|ak98 ak25 ak99 ak101 ak102 ak103 ak104 ak12 ak14 ak49 ak50 ak18 ak94 ak53 || ワルイージ|Waluigi|ak98 ak25 ak99 ak101 ak102 ak103 ak104 ak14 ak49 ak50 ak18 ak21 ak94 ak53
ドクター・ドゥーム|Doctor Doom|ak0 ak1 ak2 ak3 ak25 ak39 ak40 ak18 ak19 ak20 ak33 ak53 ak122 ak80 || サイクロップス|Cyclops|ak35 ak0 ak2 ak3 ak39 ak40 ak41 ak18 ak19 ak20 ak21 ak53 ak110 ak54
ドゥークー伯爵|Count Dooku|ak0 ak1 ak2 ak3 ak4 ak25 ak113 ak115 ak11 ak29 ak12 ak15 ak19 ak20 || ジャー・ジャー・ビンクス|Jar Jar Binks|ak0 ak1 ak2 ak3 ak24 ak4 ak113 ak115 ak11 ak29 ak12 ak15 ak19 ak20
エリック・カートマン|Eric Cartman|ak0 ak25 ak19 ak53 ak76 || ケニー・マコーミック|Kenny McCormick|ak0 ak19 ak131 ak76
カーミット|Kermit the Frog|ak1 ak2 ak4 ak202 ak203 ak204 ak11 ak13 ak15 ak30 ak16 ak19 ak20 || バズ・ライトイヤー|Buzz Lightyear|ak0 ak2 ak4 ak217 ak241 ak11 ak29 ak13 ak15 ak16 ak17 ak19 ak20 ak21
ゴードン・フリーマン|Gordon Freeman|ak1 ak25 ak205 ak13 ak15 ak19 ak53 || ピーター・グリフィン|Peter Griffin|ak0 ak4 ak25 ak113 ak100 ak112 ak15 ak19 ak53
ボロミル|Boromir|ak2 ak24 ak125 ak126 ak11 ak29 ak12 ak19 ak20 ak95 || ペレグリン・トゥック|Peregrin Took|ak2 ak24 ak125 ak126 ak11 ak29 ak12 ak16 ak19 ak20 ak95
ヒトカゲ|Charmander|ak117 ak18 || リザードン|Charizard|ak117 ak99 ak29 ak50 ak18
フィービー・ブッフェ|Phoebe Buffay|ak4 ak25 ak19 ak93 || チャンドラー・ビング|Chandler Bing|ak4 ak25 ak19
グレゴリー・ハウス|Gregory House|ak4 ak25 ak19 ak173 || ジョーイ・トリビアーニ|Joey Tribbiani|ak4 ak25 ak19
コンボイ|Optimus Prime|ak98 ak35 ak2 ak4 ak206 ak207 ak29 ak12 ak13 ak15 ak208 ak18 ak19 ak153 || メガトロン|Megatron|ak35 ak0 ak2 ak3 ak4 ak206 ak207 ak29 ak12 ak13 ak15 ak208 ak18 ak19
ダニカ・パトリック|Danica Patrick|ak1 ak20 ak93 || カール・ジョンソン|Carl Johnson|ak1 ak25 ak213 ak20
ジョン・ランボー|John Rambo|ak2 ak24 ak25 ak68 ak29 ak50 ak30 ak19 ak33 ak153 ak76 ak146 || ジェイソン・ボーン|Jason Bourne|ak2 ak24 ak25 ak29 ak12 ak31 ak19 ak32 ak33 ak153 ak124
ガウェイン|Gawain|ak2 ak24 ak157 ak96 ak11 ak29 ak12 ak18 ak19 ak20 ak21 ak32 ak33 ak22 || パーシヴァル|Percival|ak24 ak157 ak96 ak11 ak29 ak12 ak30 ak19 ak20 ak32 ak33 ak22
カイロ・レン|Kylo Ren|ak2 ak3 ak25 ak113 ak115 ak11 ak29 ak12 ak15 ak19 ak20 || レイ|Rey|ak2 ak3 ak25 ak113 ak115 ak11 ak29 ak12 ak15 ak19 ak20 ak93
ターディス|TARDIS|ak4 ak141 ak26 ak209 ak210 ak15 ak19 ak20 ak93 || ドクター|The Doctor|ak4 ak141 ak26 ak209 ak65 ak66 ak15 ak19 ak20 ak93 ak55
ロージー・ザ・リベッター|Rosie the Riveter|ak25 ak93 || モニカ・ゲラー|Monica Geller|ak4 ak25 ak19 ak93
我愛羅|Gaara|ak98 ak35 ak25 ak147 ak150 ak11 ak29 ak12 ak13 ak50 ak18 ak121 ak152 || うちはマダラ|Madara Uchiha|ak98 ak35 ak25 ak147 ak149 ak11 ak29 ak12 ak13 ak50 ak18 ak152 ak95
くまのパディントン|Paddington Bear|ak0 ak2 ak24 ak12 ak13 ak17 ak18 ak19 ak20 ak21 ak32 || ウッディ・プライド|Woody|ak0 ak2 ak5 ak241 ak11 ak29 ak12 ak30 ak16 ak17 ak18 ak19 ak20 ak21
マグニートー|Magneto|ak0 ak2 ak3 ak39 ak40 ak41 ak142 ak18 ak19 ak20 ak52 ak21 ak32 ak124 || ローグ|Rogue|ak0 ak2 ak39 ak40 ak41 ak142 ak143 ak18 ak19 ak20 ak52 ak21 ak93 ak54
リドラー|Riddler|ak0 ak1 ak2 ak3 ak4 ak25 ak56 ak31 ak16 ak17 ak19 ak20 ak23 ak134 || ベイン|Bane|ak0 ak1 ak2 ak3 ak4 ak25 ak56 ak18 ak19 ak20 ak21 ak23 ak77 ak134
ボバ・フェット|Boba Fett|ak0 ak1 ak3 ak24 ak4 ak25 ak113 ak137 ak11 ak29 ak12 ak15 ak19 ak20 || グリーヴァス将軍|General Grievous|ak0 ak1 ak2 ak3 ak24 ak4 ak113 ak11 ak29 ak12 ak15 ak19 ak20 ak116
ニコ・ベリック|Niko Bellic|ak1 ak25 ak213 ak20 ak53 ak76 ak134 || トミー・ベルセッティ|Tommy Vercetti|ak1 ak25 ak213 ak20 ak153
グリーンゴブリン|Green Goblin|ak2 ak39 ak43 ak46 ak29 ak15 ak30 ak51 ak31 ak19 ak21 || リザード|Lizard|ak0 ak2 ak39 ak43 ak44 ak46 ak29 ak15 ak30 ak51 ak31 ak19
レイチェル・グリーン|Rachel Green|ak4 ak25 ak19 ak93 || ロス・ゲラー|Ross Geller|ak4 ak25 ak19
黒崎一護|Ichigo Kurosaki|ak98 ak35 ak25 ak147 ak214 ak148 ak149 ak13 ak14 ak15 ak50 ak18 ak194 ak95 || 大蛇丸|Orochimaru|ak98 ak35 ak25 ak147 ak237 ak11 ak29 ak12 ak13 ak50 ak18 ak152 ak95
ドクター・エッグマン|Dr. Eggman|ak0 ak1 ak3 ak25 ak215 ak216 ak217 ak50 ak17 ak18 ak19 ak20 ak21 ak32 || ジェームズ・ゴードン|Jim Gordon|ak0 ak1 ak2 ak3 ak4 ak25 ak56 ak51 ak31 ak18 ak19 ak20 ak21 ak23
トゥイティー|Tweety|ak0 ak60 ak130 ak7 ak37 ak11 ak29 ak12 ak13 ak15 ak30 ak16 ak17 ak19 || シルベスター・キャット|Sylvester|ak0 ak60 ak130 ak7 ak37 ak11 ak29 ak13 ak15 ak30 ak16 ak17 ak19
キャプテン・マーベル|Captain Marvel|ak0 ak1 ak2 ak3 ak4 ak25 ak56 ak13 ak15 ak50 ak51 ak19 ak110 ak54 || バリー・アレン|Barry Allen|ak0 ak2 ak4 ak25 ak56 ak57 ak58 ak12 ak15 ak50 ak51 ak19 ak54 ak154
アソーカ・タノ|Ahsoka Tano|ak0 ak3 ak24 ak4 ak113 ak138 ak137 ak29 ak12 ak15 ak19 ak93 || ジャバ・ザ・ハット|Jabba the Hutt|ak0 ak1 ak2 ak3 ak24 ak4 ak113 ak115 ak11 ak29 ak12 ak15 ak19 ak20
シルバーサーファー|Silver Surfer|ak3 ak39 ak40 ak41 ak11 ak29 ak49 ak15 ak51 ak19 ak20 ak33 ak54 || エンジェル|Warren Worthington III|ak0 ak2 ak39 ak40 ak41 ak49 ak51 ak19 ak54
スーパーガール|Supergirl|ak3 ak56 ak59 ak65 ak66 ak85 ak75 ak51 ak19 ak20 ak93 ak54 || ポイズン・アイビー|Poison Ivy|ak0 ak1 ak2 ak3 ak24 ak4 ak56 ak30 ak51 ak18 ak19 ak20 ak23 ak93
雪女|Yuki-onna|ak24 ak93 || スバドラー|Subhadrā|ak24 ak25 ak120 ak93
アビマニユ|Abhimanyu|ak25 ak120 || カンサ|Kamsa|ak24 ak25 ak120
ネモ船長|Captain Nemo|ak35 ak2 ak24 ak4 ak25 ak141 ak195 ak31 ak18 ak19 ak20 ak21 ak32 ak22 || フィリップ・マーロウ|Philip Marlowe|ak2 ak24 ak4 ak25 ak30 ak31 ak19 ak20
スタン・マーシュ|Stan Marsh|ak0 ak19 ak94 || カイル・ブロフロフスキー|Kyle Broflovski|ak0 ak19 ak121
エルサ|Elsa|ak0 ak25 ak217 ak11 ak29 ak12 ak13 ak15 ak30 ak17 ak19 ak21 ak93 ak131 || エルマー・ファッド|Elmer Fudd|ak0 ak60 ak130 ak37 ak11 ak29 ak12 ak13 ak15 ak30 ak16 ak17 ak19 ak21
ファラミル|Faramir|ak2 ak24 ak125 ak126 ak11 ak29 ak12 ak19 ak20 ak95 || エレンディル|Elendil|ak2 ak24 ak125 ak126 ak128 ak11 ak29 ak12 ak19 ak20 ak95
シェルドン・クーパー|Sheldon Cooper|ak4 ak25 ak19 ak20 || ロミオ・モンタギュー|Romeo|ak25 ak19 ak20
ジュール・メグレ|Jules Maigret|ak24 ak25 ak30 ak31 ak19 ak20 ak32 ak33 ak22 ak154 || カジモド|Quasimodo|ak24 ak25 ak11 ak13 ak30 ak19 ak32 ak22 ak121
ティリオン・ラニスター|Tyrion Lannister|ak25 ak183 ak184 ak185 ak186 ak187 ak190 ak11 ak19 ak20 ak131 ak139 || サンサ・スターク|Sansa Stark|ak25 ak183 ak184 ak185 ak187 ak11 ak19 ak20 ak93
ストーム|Storm|ak35 ak0 ak2 ak39 ak40 ak41 ak42 ak19 ak20 ak52 ak21 ak93 ak110 ak54 || アイスマン|Iceman|ak0 ak2 ak39 ak40 ak41 ak42 ak142 ak31 ak18 ak19 ak20 ak21 ak110 ak54
サンディチークス|Sandy Cheeks|ak0 ak4 ak192 ak193 ak11 ak12 ak13 ak17 ak19 ak93 ak55 || カーニ|Mr. Krabs|ak0 ak4 ak192 ak29 ak12 ak13 ak17 ak19 ak23
ラーズ・アル・グール|Ra's al Ghul|ak0 ak1 ak2 ak3 ak4 ak25 ak56 ak51 ak31 ak19 ak20 ak152 ak95 ak77 || デッドショット|Deadshot|ak0 ak1 ak2 ak3 ak4 ak25 ak56 ak30 ak51 ak31 ak18 ak19 ak20 ak21
ピート|Pete|ak0 ak3 ak5 ak6 ak7 ak8 ak9 ak14 ak15 ak16 ak17 ak18 ak19 ak22 || シンバ|Simba|ak0 ak5 ak6 ak242 ak12 ak13 ak14 ak30 ak17 ak18 ak19 ak21 ak23
ガンビット|Gambit|ak0 ak39 ak40 ak14 ak49 ak50 ak51 ak18 ak19 ak52 ak53 ak54 || ロキ|Loki|ak3 ak39 ak40 ak140 ak49 ak51 ak19 ak52
セーオデン|Théoden|ak2 ak125 ak126 ak11 ak29 ak12 ak19 ak20 || ケレボルン|Celeborn|ak2 ak125 ak126 ak128 ak11 ak29 ak12 ak19 ak20
ルシウス・マルフォイ|Lucius Malfoy|ak2 ak24 ak109 ak11 ak29 ak12 ak16 ak17 ak19 ak20 || アーガス・フィルチ|Argus Filch|ak2 ak24 ak109 ak11 ak12 ak16 ak17 ak19 ak20
ジェイソン・ボーヒーズ|Jason Voorhees|ak2 ak25 ak69 ak11 ak15 ak30 ak31 ak19 || ロッキー・バルボア|Rocky Balboa|ak2 ak25 ak223 ak30 ak19
ジェームズ・ポッター|James Potter|ak2 ak24 ak109 ak11 ak12 ak30 ak16 ak17 ak19 ak20 ak32 ak76 || ギルデロイ・ロックハート|Gilderoy Lockhart|ak2 ak24 ak109 ak11 ak12 ak16 ak19 ak20
ウォルター・ホワイト|Walter White|ak2 ak4 ak25 ak224 ak225 ak30 ak19 ak53 || トム・ソーヤー|Tom Sawyer|ak2 ak24 ak25 ak12 ak13 ak30 ak16 ak19 ak33
モリー・ウィーズリー|Molly Weasley|ak2 ak24 ak109 ak11 ak29 ak12 ak14 ak16 ak17 ak19 ak20 ak93 ak121 || アーサー・ウィーズリー|Arthur Weasley|ak2 ak24 ak109 ak11 ak12 ak14 ak16 ak17 ak19 ak20 ak121
ゼニガメ|Squirtle|ak117 ak99 ak29 ak50 ak18 || ミュウ|Mew|ak117 ak18
ガラハッド|Galahad|ak24 ak157 ak11 ak29 ak12 ak13 ak15 ak30 ak19 ak20 ak95 || エーオメル|Éomer|ak2 ak24 ak125 ak126 ak11 ak29 ak12 ak19 ak20 ak95
ベファーナ|Befana|ak25 ak93 || サティヤヴァティー|Satyavatī|ak24 ak25 ak120 ak93
エダード・スターク|Eddard Stark|ak25 ak183 ak184 ak11 ak19 ak95 ak139 || アリア・スターク|Arya Stark|ak25 ak69 ak183 ak184 ak185 ak187 ak190 ak11 ak19 ak20 ak93 ak76 ak159
アン|Aang|ak0 ak3 ak4 ak25 ak192 ak226 ak227 ak13 ak51 ak16 ak18 ak19 ak23 ak159 || サイボーグ|Cyborg|ak0 ak2 ak3 ak4 ak25 ak56 ak57 ak16 ak17 ak19 ak20 ak23 ak194 ak54
リンク|Link|ak1 ak99 ak228 ak135 ak29 ak14 ak50 ak18 ak19 ak23 ak131 ak95 || ゼルダ|Princess Zelda|ak1 ak99 ak228 ak29 ak14 ak50 ak18 ak19 ak23 ak93 ak123 ak95 ak139
アイリーン・アドラー|Irene Adler|ak2 ak24 ak4 ak25 ak28 ak29 ak12 ak20 ak21 ak33 ak23 ak34 ak93 ak80 || アン・シャーリー|Anne Shirley|ak2 ak24 ak4 ak25 ak12 ak30 ak18 ak21 ak93 ak121
ハンプティ・ダンプティ|Humpty Dumpty|ak3 ak24 ak25 ak229 ak11 ak29 ak12 ak13 ak18 ak19 ak20 ak23 || ランド・カルリシアン|Lando Calrissian|ak0 ak1 ak2 ak3 ak24 ak4 ak25 ak11 ak29 ak12 ak15 ak19 ak20 ak94
マイケル・スコフィールド|Michael Scofield|ak4 ak25 ak230 ak19 ak134 || バーニー・ガンベル|Barney Gumble|ak0 ak4 ak25 ak100 ak29 ak12 ak13 ak19
ビースト|Beast|ak35 ak0 ak1 ak2 ak39 ak40 ak41 ak51 ak31 ak18 ak19 ak20 ak21 ak54 || コロッサス|Colossus|ak0 ak2 ak39 ak40 ak41 ak142 ak43 ak31 ak18 ak19 ak20 ak21 ak110 ak54
夜神月|Light Yagami|ak98 ak35 ak25 ak147 ak148 ak231 ak29 ak15 ak50 ak30 ak18 ak53 ak110 ak76 || ロロノア・ゾロ|Roronoa Zoro|ak98 ak35 ak1 ak4 ak25 ak232 ak147 ak15 ak50 ak97 ak31 ak18 ak123 ak95
アリエル|Ariel|ak0 ak5 ak11 ak12 ak14 ak16 ak17 ak18 ak19 ak20 ak21 ak23 ak93 ak121 || パーシー・ウィーズリー|Percy Weasley|ak2 ak109 ak11 ak12 ak16 ak17 ak19 ak20 ak121 ak110
モーグリ|Mowgli|ak0 ak2 ak24 ak4 ak25 ak235 ak11 ak12 ak30 ak16 ak18 ak19 ak20 ak34 || アリス|Alice|ak0 ak2 ak24 ak4 ak25 ak141 ak136 ak11 ak15 ak18 ak19 ak20 ak93 ak131
キングピン|Kingpin|ak0 ak1 ak2 ak3 ak4 ak25 ak39 ak49 ak15 ak30 ak51 ak31 ak19 ak134 || グウェン・ステイシー|Gwen Stacy|ak0 ak2 ak3 ak25 ak39 ak43 ak46 ak15 ak30 ak51 ak31 ak19 ak93 ak110
ネッド・フランダース|Ned Flanders|ak0 ak1 ak2 ak4 ak25 ak100 ak29 ak12 ak13 ak19 || モー・シズラック|Moe Szyslak|ak0 ak1 ak4 ak25 ak100 ak29 ak12 ak13 ak19
リヴィアのゲラルト|Geralt of Rivia|ak0 ak1 ak2 ak24 ak4 ak11 ak29 ak12 ak236 ak30 ak19 ak95 || ジャンゴ・フェット|Jango Fett|ak0 ak1 ak2 ak3 ak24 ak4 ak25 ak113 ak114 ak11 ak29 ak12 ak15 ak19
ホラス・スラグホーン|Horace Slughorn|ak2 ak24 ak109 ak11 ak19 ak20 || クィリナス・クィレル|Quirinus Quirrell|ak2 ak24 ak109 ak11 ak12 ak16 ak19 ak20
ビル・ウィーズリー|Bill Weasley|ak2 ak24 ak109 ak11 ak29 ak12 ak19 ak20 ak121 || ナルシッサ・マルフォイ|Narcissa Malfoy|ak2 ak24 ak109 ak11 ak29 ak12 ak19 ak20 ak93
ルーナ|Luna|ak24 ak93 || ブリグ族|Bhrigu|ak24 ak25
フェリドゥーン|Fereydun|ak25 ak188 ak16 || チャーリー|The Tramp|ak2 ak25
オフィーリア|Ophelia|ak25 ak13 ak30 ak19 ak20 ak21 ak32 ak33 ak22 ak23 ak34 ak93 || フォルスタッフ|Falstaff|ak2 ak24 ak25 ak257 ak29 ak13 ak30 ak20 ak32 ak22 ak23
マーシャン・マンハンター|Martian Manhunter|ak0 ak3 ak4 ak56 ak57 ak58 ak59 ak83 ak63 ak50 ak51 ak19 ak54 || ダークサイド|Darkseid|ak2 ak3 ak24 ak4 ak56 ak57 ak59 ak29 ak15 ak50 ak51 ak19 ak20 ak21
ミスティーク|Mystique|ak0 ak2 ak39 ak41 ak142 ak143 ak145 ak19 ak20 ak21 ak93 ak121 ak54 ak146 || セイバートゥース|Sabretooth|ak0 ak2 ak39 ak40 ak142 ak143 ak144 ak50 ak51 ak18 ak19 ak20 ak21 ak146
マイケル・コルレオーネ|Michael Corleone|ak2 ak24 ak25 ak174 ak29 ak30 ak31 ak19 ak22 || ジェイコブ・ブラック|Jacob Black|ak2 ak24 ak25 ak11 ak29 ak30 ak19 ak94 ak110
シンタクラース|Sinterklaas|ak2 ak24 ak4 ak25 ak12 ak16 ak17 || 少女探偵ナンシー|Nancy Drew|ak2 ak24 ak4 ak25 ak29 ak13 ak19 ak93
スター・ロード|Star-Lord|ak3 ak39 ak40 ak42 ak49 ak18 ak19 ak52 ak21 || グルート|Groot|ak3 ak39 ak40 ak49 ak18 ak52
ザントマン|Sandman|ak24 ak38 ak11 ak19 ak33 || それ|Pennywise|ak2 ak24 ak4 ak11 ak15 ak31 ak19 ak21
スケアクロウ|Scarecrow|ak0 ak2 ak3 ak4 ak25 ak56 ak57 ak12 ak50 ak30 ak51 ak31 ak19 ak20 || フラッシュ・ゴードン|Flash Gordon|ak0 ak2 ak3 ak4 ak25 ak161 ak11 ak29 ak12 ak13 ak15 ak19 ak20 ak54
ファントマ|Fantômas|ak2 ak3 ak24 ak25 ak12 ak13 ak32 ak33 ak22 || マルスピラミ|Marsupilami|ak2 ak3 ak11 ak12 ak13 ak16 ak32
ラダガスト|Radagast|ak2 ak24 ak125 ak126 ak155 ak11 ak29 ak12 ak19 ak20 || 木の髭|Treebeard|ak2 ak24 ak125 ak126 ak11 ak29 ak12 ak19 ak20
ポモーナ・スプラウト|Pomona Sprout|ak2 ak24 ak109 ak11 ak12 ak16 ak19 ak20 ak93 || フラー・デラクール|Fleur Delacour|ak2 ak24 ak109 ak11 ak29 ak12 ak16 ak19 ak20 ak93 ak110
アスラン|Aslan|ak2 ak24 ak243 ak244 ak245 ak246 ak11 ak29 ak19 ak20 || チェシャ猫|Cheshire Cat|ak0 ak2 ak24 ak240 ak11 ak19 ak20 ak52
ミュウツー|Mewtwo|ak117 ak99 ak29 ak50 ak18 || デイジー|Princess Daisy|ak2 ak25 ak99 ak101 ak102 ak103 ak104 ak29 ak14 ak49 ak50 ak18 ak19 ak93
シー・ハルク|She-Hulk|ak3 ak39 ak40 ak44 ak49 ak18 ak19 ak93 ak54 || ブラックキャット|Black Cat|ak0 ak2 ak3 ak39 ak40 ak49 ak51 ak19 ak93 ak54 ak134
トム・ボンバディル|Tom Bombadil|ak4 ak125 ak126 ak11 ak29 ak12 ak19 ak20 || ギル＝ガラド|Gil-galad|ak2 ak125 ak126 ak128 ak11 ak29 ak12 ak19 ak20
サラザール・スリザリン|Salazar Slytherin|ak24 ak109 ak11 ak20 || ビクトール・クラム|Viktor Krum|ak2 ak24 ak109 ak11 ak12 ak16 ak19 ak20 ak110
ナミ|Nami|ak98 ak35 ak1 ak4 ak25 ak232 ak147 ak50 ak97 ak31 ak18 ak19 ak93 ak123 || 奈良シカマル|Shikamaru Nara|ak98 ak35 ak25 ak147 ak151 ak11 ak29 ak12 ak13 ak50 ak18 ak94 ak152
リード・リチャーズ|Mister Fantastic|ak0 ak2 ak3 ak39 ak40 ak41 ak42 ak44 ak49 ak51 ak19 ak110 ak80 || シング|Thing|ak0 ak2 ak3 ak39 ak40 ak41 ak42 ak44 ak49 ak51 ak19 ak52 ak110 ak54
ナイトクローラー|Nightcrawler|ak0 ak2 ak39 ak40 ak41 ak142 ak43 ak49 ak15 ak30 ak51 ak19 ak21 ak54 || レッドスカル|Red Skull|ak2 ak3 ak39 ak40 ak42 ak142 ak43 ak49 ak15 ak30 ak51 ak31 ak19 ak21
カスミ|Misty|ak1 ak25 ak117 ak11 ak29 ak12 ak13 ak14 ak49 ak18 ak93 || タケシ|Brock|ak1 ak25 ak117 ak14 ak18
ゴーストフェイス|Ghostface|ak2 ak167 ak13 ak31 ak19 ak21 || シュレック|Shrek|ak0 ak2 ak11 ak29 ak12 ak13 ak50 ak31 ak16 ak17 ak19 ak23
チャーリー・ウィーズリー|Charlie Weasley|ak2 ak24 ak109 ak11 ak12 ak16 ak19 ak20 ak121 || ジャスミン|Jasmine|ak0 ak2 ak25 ak11 ak29 ak12 ak17 ak19 ak20 ak93 ak94
スノーウィ|Snowy|ak3 ak189 ak13 ak21 ak32 || ウェンズデー・アダムス|Wednesday Addams|ak0 ak2 ak3 ak4 ak25 ak11 ak13 ak17 ak19 ak21 ak93 ak94 ak110
ウォーマシン|War Machine|ak3 ak25 ak39 ak40 ak42 ak44 ak45 ak13 ak49 ak15 ak50 ak51 ak18 ak19 || インヴィジブル・ガール|Invisible Woman|ak0 ak2 ak39 ak40 ak41 ak44 ak11 ak19 ak20 ak33 ak93 ak110 ak54 ak80
チャイルド|Grogu|ak4 ak113 ak137 ak18 ak19 || ポー・ダメロン|Poe Dameron|ak2 ak25 ak113 ak138 ak11 ak29 ak12 ak15 ak19 ak116
月野うさぎ|Usagi Tsukino|ak98 ak35 ak25 ak248 ak249 ak250 ak11 ak18 ak93 ak131 ak121 ak194 ak159 ak252 || エツィオ・アウディトーレ|Ezio Auditore da Firenze|ak1 ak25 ak255 ak11 ak15 ak19 ak21 ak32 ak95 ak76
ヨギ・ベア|Yogi Bear|ak0 ak2 ak60 ak36 ak11 ak29 ak12 ak13 ak15 ak30 ak16 ak17 ak19 || マーティー・マクフライ|Marty McFly|ak2 ak65 ak66 ak12 ak13 ak14 ak15 ak19 ak20 ak32 ak194
ヘルボーイ|Hellboy|ak0 ak1 ak2 ak3 ak63 ak11 ak29 ak31 ak19 ak33 ak23 ak54 ak95 ak124 || スコーピオン|Scorpion|ak0 ak1 ak4 ak63 ak68 ak11 ak29 ak19 ak20 ak152 ak76 ak146 ak77 ak159
ミスター・フリーズ|Mr. Freeze|ak0 ak1 ak2 ak3 ak4 ak25 ak56 ak16 ak17 ak19 ak20 ak21 ak55 ak173 || アーサー・モーガン|Arthur Morgan|ak1 ak25 ak19 ak20
エミー・ローズ|Amy Rose|ak1 ak215 ak216 ak218 ak219 ak220 ak29 ak15 ak50 ak18 ak19 ak20 ak32 ak93 || ヒカル・スールー|Hikaru Sulu|ak24 ak4 ak25 ak141 ak195 ak197 ak198 ak12 ak14 ak15 ak19 ak20 ak21 ak95`,
    20: `
千と千尋の神隠し|Spirited Away|ak258 ak259 ak260 ak261 ak262 ak263 || 平成狸合戦ぽんぽこ|Pom Poko|ak258 ak259 ak260 ak261 ak262
進撃の巨人|Attack on Titan|ak264 ak259 ak265 ak266 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || 七つの大罪|The Seven Deadly Sins|ak264 ak259 ak265 ak266 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
新世紀エヴァンゲリオン|Neon Genesis Evangelion|ak272 ak265 ak273 ak274 ak260 ak261 ak262 || ロミオの青い空|Romeo and the Black Brothers|ak272 ak273 ak260 ak261 ak262
もののけ姫|Princess Mononoke|ak258 ak259 ak265 ak260 ak261 ak262 || 千年女優|Millennium Actress|ak258 ak259 ak260 ak261 ak262 ak263
君の名は。|Your Name|ak258 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || 映画 聲の形|A Silent Voice|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
となりのトトロ|My Neighbor Totoro|ak258 ak259 ak260 ak261 || 紅の豚|Porco Rosso|ak258 ak259 ak266 ak260 ak261
ハウルの動く城|Howl's Moving Castle|ak258 ak259 ak278 ak266 ak260 ak261 ak262 ak263 ak268 ak269 || スチームボーイ|Steamboy|ak258 ak278 ak266 ak260 ak261 ak262 ak263 ak268 ak269
美少女戦士セーラームーン|Sailor Moon|ak264 ak279 ak260 ak261 || カードキャプターさくら|Cardcaptor Sakura|ak264 ak288 ak279 ak260 ak261 ak262
犬夜叉|Inuyasha|ak264 ak280 ak259 ak266 ak260 ak261 ak262 || 金色のガッシュ!!|Zatch Bell!|ak264 ak280 ak259 ak266 ak260 ak261 ak262 ak263
火垂るの墓|Grave of the Fireflies|ak258 ak273 ak260 ak261 || おもひでぽろぽろ|Only Yesterday|ak258 ak260 ak261
天空の城ラピュタ|Castle in the Sky|ak258 ak259 ak265 ak278 ak266 ak274 ak260 || 天空のエスカフローネ|The Vision of Escaflowne|ak272 ak259 ak265 ak278 ak266 ak288 ak274 ak260 ak261 ak262
鋼の錬金術師|Fullmetal Alchemist|ak264 ak259 ak266 ak267 ak260 ak261 ak262 ak263 || 最遊記シリーズ|Saiyuki|ak264 ak259 ak266 ak260 ak261 ak262 ak263
崖の上のポニョ|Ponyo|ak258 ak259 ak266 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || ゲド戦記|Tales from Earthsea|ak258 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270
カウボーイビバップ|Cowboy Bebop|ak272 ak280 ak260 ak261 ak262 || げらげらブース物語|Ox Tales|ak272 ak280 ak260 ak261
魔女の宅急便|Kiki's Delivery Service|ak258 ak259 ak260 ak261 || 海がきこえる|Ocean Waves|ak258 ak260 ak261
名探偵コナン|Case Closed|ak264 ak280 ak281 ak260 ak261 ak262 || クレヨンしんちゃん|Crayon Shin-chan|ak264 ak280 ak260 ak261
風立ちぬ|The Wind Rises|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || この世界の片隅に|In This Corner of the World|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
ジョジョの奇妙な冒険|JoJo's Bizarre Adventure|ak264 ak265 ak282 ak260 ak261 || グラップラー刃牙|Baki the Grappler|ak264 ak265 ak260 ak261
僕のヒーローアカデミア|My Hero Academia|ak264 ak259 ak266 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || ブラッククローバー|Black Clover|ak264 ak259 ak266 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
借りぐらしのアリエッティ|Arrietty|ak258 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || おおかみこどもの雨と雪|Wolf Children Ame and Yuki|ak258 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
猫の恩返し|The Cat Returns|ak258 ak259 ak266 ak273 ak260 ak261 ak262 ak263 ak268 || 東京ゴッドファーザーズ|Tokyo Godfathers|ak258 ak280 ak266 ak260 ak261 ak262 ak263 ak268
東京喰種|Tokyo Ghoul|ak264 ak282 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || がっこうぐらし!|School-Live!|ak264 ak282 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
ベルセルク|Berserk|ak264 ak259 ak265 ak267 ak260 ak261 || うしおととら|Ushio & Tora|ak264 ak259 ak266 ak267 ak260 ak261
ポケットモンスター|Pokémon|ak272 ak280 ak259 ak265 ak266 ak260 ak261 ak262 || デジモンテイマーズ|Digimon Tamers|ak272 ak280 ak265 ak266 ak260 ak261 ak262 ak263
君たちはどう生きるか|The Boy and the Heron|ak258 ak259 ak266 ak260 ak261 ak262 ak263 ak275 ak276 ak277 ak283 ak284 ak285 ak286 || すずめの戸締まり|Suzume|ak258 ak259 ak266 ak260 ak261 ak262 ak263 ak271 ak275 ak276 ak277 ak283 ak284 ak285
天気の子|Weathering with You|ak258 ak259 ak260 ak261 ak262 ak263 ak268 ak270 ak271 ak275 ak276 ak277 ak283 ak284 || メアリと魔女の花|Mary and the Witch's Flower|ak258 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283
シャーマンキング|Shaman King|ak264 ak280 ak265 ak266 ak260 ak261 ak262 || まじっく快斗|Magic Kaito|ak264 ak280 ak265 ak260 ak261
呪術廻戦|Jujutsu Kaisen|ak264 ak266 ak287 ak267 ak260 ak261 ak262 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || 彼女、お借りします|Rent-A-Girlfriend|ak264 ak287 ak290 ak260 ak261 ak262 ak263 ak269 ak270 ak271 ak275 ak276 ak277 ak283
聖闘士星矢|Saint Seiya|ak264 ak259 ak260 || キャプテン翼|Captain Tsubasa|ak264 ak260
ソウルイーター|Soul Eater|ak264 ak259 ak265 ak267 ak260 ak261 ak262 ak263 ak268 ak269 || 黒執事|Black Butler|ak264 ak259 ak265 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270
ドラゴンボール超|Dragon Ball Super|ak272 ak259 ak265 ak278 ak266 ak260 ak261 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || キルラキル|Kill la Kill|ak272 ak280 ak259 ak265 ak279 ak260 ak261 ak263 ak268 ak269 ak270 ak271 ak275 ak276
あずまんが大王|Azumanga Daioh|ak264 ak280 ak287 ak289 ak260 ak261 ak262 ak263 || ごくせん|Gokusen|ak264 ak280 ak287 ak260 ak261 ak262 ak263
フルーツバスケット|Fruits Basket|ak264 ak290 ak289 ak260 ak261 ak262 || 花ざかりの君たちへ|Hana-Kimi|ak264 ak290 ak260 ak261 ak262
銀魂|Gintama|ak264 ak280 ak278 || サザエさん|Sazae-san|ak264 ak280
デジモンアドベンチャー|Digimon Adventure|ak272 ak280 ak265 ak278 ak266 ak260 ak261 ak262 ak263 || デジモンフロンティア|Digimon Frontier|ak272 ak280 ak265 ak266 ak260 ak261 ak262 ak263 ak268
チェンソーマン|Chainsaw Man|ak264 ak265 ak290 ak282 ak267 ak260 ak261 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || 地獄楽|Hell's Paradise: Jigokuraku|ak264 ak259 ak265 ak267 ak260 ak261 ak262 ak269 ak270 ak271 ak275 ak276 ak277 ak283
魔法少女まどか☆マギカ|Puella Magi Madoka Magica|ak272 ak273 ak279 ak282 ak281 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || スマイルプリキュア!|Smile PreCure!|ak272 ak279 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
耳をすませば|Whisper of the Heart|ak258 ak266 ak273 ak260 ak261 ak262 || パーフェクトブルー|Perfect Blue|ak258 ak260 ak261 ak262
幽☆遊☆白書|Yu Yu Hakusho|ak264 ak266 ak287 ak260 ak261 || ファントムブラッド|Phantom Blood|ak264 ak266 ak260 ak261
思い出のマーニー|When Marnie Was There|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || 心が叫びたがってるんだ。|The Anthem of the Heart|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
ラブひな|Love Hina|ak264 ak280 ak288 ak273 ak290 ak291 ak260 ak261 ak262 || 藍より青し|Ai Yori Aoshi|ak264 ak288 ak291 ak260 ak261 ak262
東京ミュウミュウ|Tokyo Mew Mew|ak264 ak280 ak259 ak265 ak273 ak279 ak260 ak261 ak262 ak263 || うえきの法則|The Law of Ueki|ak264 ak280 ak259 ak260 ak261 ak262 ak263
北斗の拳|Fist of the North Star|ak264 ak278 ak260 || 寄生獣|Parasyte|ak264 ak278 ak282 ak260 ak261
ヘタリア|Hetalia: Axis Powers|ak272 ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || デジモンクロスウォーズ|Digimon Fusion|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
ヴァンパイア騎士|Vampire Knight|ak264 ak265 ak288 ak273 ak287 ak282 ak260 ak261 ak262 ak263 ak268 ak269 || スクールランブル|School Rumble|ak264 ak288 ak273 ak287 ak290 ak260 ak261 ak262 ak263 ak268
四月は君の嘘|Your Lie in April|ak264 ak288 ak273 ak287 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || ちはやふる|Chihayafuru|ak264 ak288 ak273 ak287 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270
サムライチャンプルー|Samurai Champloo|ak272 ak265 ak266 ak292 ak260 ak261 ak262 ak263 ak268 ak269 || ヴィンランド・サガ|Vinland Saga|ak264 ak265 ak266 ak292 ak260 ak261 ak262 ak263 ak268 ak269
言の葉の庭|The Garden of Words|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || 未来のミライ|Mirai of the Future|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283
約束のネバーランド|The Promised Neverland|ak264 ak278 ak282 ak281 ak260 ak261 ak262 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || ゆるキャン△|Laid-Back Camp|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
桜蘭高校ホスト部|Ouran High School Host Club|ak264 ak280 ak287 ak291 ak260 ak261 ak262 ak263 ak268 || 学園アリス|Gakuen Alice|ak264 ak280 ak287 ak260 ak261 ak262 ak263 ak268
ああっ女神さまっ|Oh My Goddess!|ak264 ak259 ak290 ak291 ak260 ak261 || きまぐれオレンジ☆ロード|Kimagure Orange Road|ak264 ak259 ak290 ak291 ak260
黒子のバスケ|Kuroko's Basketball|ak264 ak280 ak287 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || けいおん!|K-On!|ak264 ak280 ak287 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270
未来日記|Future Diary|ak264 ak288 ak282 ak281 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || 君に届け|Kimi ni Todoke|ak264 ak288 ak287 ak260 ak261 ak262 ak263 ak268 ak269 ak270
ヒカルの碁|Hikaru no Go|ak264 ak259 ak287 ak260 ak261 ak262 ak263 || ローゼンメイデン|Rozen Maiden|ak264 ak259 ak260 ak261 ak262 ak263 ak268
バクマン。|Bakuman|ak264 ak280 ak288 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || ばらかもん|Barakamon|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270
キャンディ♡キャンディ|Candy Candy|ak264 ak288 ak273 || ブラック・ジャック|Black Jack|ak264 ak273
葬送のフリーレン|Frieren|ak264 ak259 ak266 ak273 ak289 ak260 ak261 ak270 ak271 ak275 ak276 ak277 ak283 ak284 || 君は放課後インソムニア|Insomniacs After School|ak264 ak288 ak273 ak289 ak260 ak261 ak262 ak270 ak271 ak275 ak276 ak277 ak283 ak284
ドラゴンボール|Dragon Ball|ak272 ak259 ak278 ak266 ak260 || アニメ親子劇場|Superbook|ak272 ak280 ak259 ak266 ak260
未来少年コナン|Future Boy Conan|ak272 ak278 ak266 ak273 || ミームいろいろ夢の旅|Mīmu Iro Iro Yume no Tabi|ak272 ak278 ak266 ak273 ak260
うる星やつら|Urusei Yatsura|ak264 ak278 ak290 ak291 || めぞん一刻|Maison Ikkoku|ak264 ak290 ak260
らき☆すた|Lucky Star|ak264 ak287 ak289 ak260 ak261 ak262 ak263 ak268 || ひだまりスケッチ|Hidamari Sketch|ak264 ak287 ak289 ak260 ak261 ak262 ak263 ak268 ak269
東京卍リベンジャーズ|Tokyo Revengers|ak264 ak265 ak278 ak260 ak261 ak262 ak263 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || 天国大魔境|Heavenly Delusion|ak264 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283
【推しの子】|Oshi no Ko|ak264 ak273 ak281 ak260 ak261 ak262 ak263 ak270 ak271 ak275 ak276 ak277 ak283 ak284 || ゆびさきと恋々|A Sign of Affection|ak264 ak288 ak273 ak260 ak261 ak262 ak263 ak270 ak271 ak275 ak276 ak277 ak283 ak284
ケロロ軍曹|Sgt. Frog|ak264 ak280 ak278 ak287 ak274 ak260 ak261 ak262 ak263 || 焼きたて!!ジャぱん|Yakitate!! Japan|ak264 ak280 ak260 ak261 ak262 ak263
ベルサイユのばら|The Rose of Versailles|ak264 ak288 ak273 || ジョージィ!|Georgie!|ak264 ak288 ak273 ak260
はじめの一歩|Hajime no Ippo|ak264 ak280 ak260 ak261 || ヤマトナデシコ七変化♡|The Wallflower|ak264 ak280 ak260 ak261 ak262 ak263
バガボンド|Vagabond|ak264 ak265 ak266 ak292 || コブラ|Cobra|ak264 ak265 ak278 ak266
ダンダダン|Dandadan|ak264 ak265 ak290 ak260 ak261 ak262 ak263 ak271 ak275 ak276 ak277 ak283 ak284 ak285 || ウィッチウォッチ|Witch Watch|ak264 ak259 ak290 ak260 ak261 ak262 ak263 ak271 ak275 ak276 ak277 ak283 ak284 ak285
シティーハンター|City Hunter|ak264 ak280 ak265 ak260 || アフロサムライ|Afro Samurai|ak264 ak280 ak265
アカメが斬る!|Akame ga Kill!|ak264 ak265 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || ノラガミ|Noragami|ak264 ak259 ak265 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
忍者ハットリくん|Ninja Hattori-kun|ak264 ak280 ak266 || トリコ|Toriko|ak264 ak280 ak259 ak266
ブルーロック|Blue Lock|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || トニカクカワイイ|Fly Me to the Moon|ak264 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283
アルプスの少女ハイジ|Heidi, Girl of the Alps|ak272 ak273 || トム・ソーヤーの冒険|The Adventures of Tom Sawyer|ak272 ak273 ak260
サマーウォーズ|Summer Wars|ak258 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || カラフル|Colorful|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
バケモノの子|The Boy and the Beast|ak258 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || とんがり帽子のアトリエ|Witch Hat Atelier|ak264 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
よつばと!|Yotsuba&!|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak268 || うさぎドロップ|Bunny Drop|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak268 ak269
マギ|Magi: The Labyrinth of Magic|ak264 ak259 ak266 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || 今際の国のアリス|Alice in Borderland|ak264 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
のだめカンタービレ|Nodame Cantabile|ak264 ak288 ak260 ak261 ak262 ak263 || テニスの王子様|The Prince of Tennis|ak264 ak260 ak261 ak262 ak263
竜とそばかすの姫|Belle|ak258 ak278 ak266 ak260 ak261 ak262 ak263 ak271 ak275 ak276 ak277 ak283 ak284 ak285 || 雨を告げる漂流団地|Drifting Home|ak258 ak259 ak266 ak260 ak261 ak262 ak263 ak271 ak275 ak276 ak277 ak283 ak284 ak285
プラネテス|Planetes|ak264 ak278 ak273 ak260 ak261 ak262 ak263 || 最終兵器彼女|Saikano|ak264 ak278 ak288 ak273 ak260 ak261 ak262 ak263
ふしぎ遊戯|Fushigi Yûgi|ak264 ak259 ak288 ak291 ak260 ak261 || 魔法騎士レイアース|Magic Knight Rayearth|ak264 ak259 ak288 ak274 ak279 ak260 ak261
とっとこハム太郎|Hamtaro|ak264 ak280 ak266 || パーマン|Perman|ak264 ak280 ak266 ak287
さよなら絶望先生|Sayonara, Zetsubou-Sensei|ak264 ak280 ak273 ak287 ak289 || タッチ|Touch|ak264 ak280 ak273 ak287 ak260
うずまき|Uzumaki|ak264 ak282 || アイアムアヒーロー|I Am a Hero|ak264 ak265 ak289 ak282
文豪ストレイドッグス|Bungo Stray Dogs|ak264 ak265 ak281 || テラフォーマーズ|Terra Formars|ak264 ak265
メイドインアビス|Made in Abyss|ak264 ak259 ak278 ak266 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || 終わりのセラフ|Seraph of the End|ak264 ak278 ak266 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
はたらく細胞|Cells at Work!|ak264 ak280 ak265 ak278 ak288 ak260 ak261 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || 佐々木と宮野|Sasaki and Miyano|ak264 ak280 ak288 ak289 ak260 ak261 ak262 ak268 ak269 ak270 ak271 ak275 ak276 ak277
おジャ魔女どれみ|Ojamajo Doremi|ak272 ak280 ak279 ak260 ak261 ak262 ak263 || 星のカービィ|Kirby: Right Back at Ya!|ak272 ak280 ak259 ak260 ak261 ak262 ak263
少女革命ウテナ|Revolutionary Girl Utena|ak272 ak259 ak288 ak287 ak279 ak260 ak261 ak262 || 神風怪盗ジャンヌ|Phantom Thief Jeanne|ak264 ak259 ak288 ak273 ak279 ak260 ak261 ak262
地獄少女|Hell Girl|ak272 ak259 ak282 ak281 ak267 ak260 ak261 ak262 ak263 ak268 ak269 || 妄想代理人|Paranoia Agent|ak272 ak282 ak260 ak261 ak262 ak263 ak268 ak269
楽しいムーミン一家|Moomin|ak272 ak260 ak261 || 私のあしながおじさん|My Daddy Long Legs|ak272 ak273 ak260 ak261
デス・ビリヤード|Death Parade|ak272 ak273 ak281 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || ベイブレードバースト|Beyblade Burst|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
青の祓魔師|Blue Exorcist|ak264 ak259 ak265 ak287 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || 血界戦線|Blood Blockade Battlefront|ak264 ak259 ak265 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
ハチミツとクローバー|Honey and Clover|ak264 ak288 ak287 ak289 || 坂道のアポロン|Kids on the Slope|ak264 ak287 ak289
ちびまる子ちゃん|Chibi Maruko-chan|ak264 ak289 ak260 || アップルシード|Appleseed|ak264 ak260
蟲師|Mushishi|ak264 ak266 ak260 ak261 ak262 ak263 || ドロヘドロ|Dorohedoro|ak264 ak266 ak282 ak260 ak261 ak262 ak263
キングダム|Kingdom|ak264 ak292 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || テルマエ・ロマエ|Thermae Romae|ak264 ak280 ak292 ak260 ak261 ak262 ak263 ak268 ak269 ak270
ダンジョン飯|Delicious in Dungeon|ak264 ak266 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || 憂国のモリアーティ|Moriarty the Patriot|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
はだしのゲン|Barefoot Gen|ak264 ak273 ak292 || アドルフに告ぐ|Message to Adolf|ak264 ak273 ak292 ak260
ギルティクラウン|Guilty Crown|ak272 ak265 ak274 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || 獣旋バトル モンスーノ|Monsuno|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
残響のテロル|Terror in Resonance|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || ドキドキ!プリキュア|Dokidoki! PreCure|ak272 ak279 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276
ゾンビランドサガ|Zombie Land Saga|ak272 ak280 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || アグレッシブ烈子|Aggretsuko|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283
リコリス・リコイル|Lycoris Recoil|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak271 ak275 ak276 ak277 ak283 ak284 ak285 || 半妖の夜叉姫|Yashahime|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 ak284
メトロポリス|Metropolis|ak258 ak278 ak260 ak261 ak262 ak263 || 銀色の髪のアギト|Origin: Spirits of the Past|ak258 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270
日常|Nichijou|ak264 ak280 ak287 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || みなみけ|Minami-ke|ak264 ak280 ak287 ak289 ak260 ak261 ak262 ak263 ak268 ak269
夏目友人帳|Natsume's Book of Friends|ak264 ak273 ak260 ak261 ak262 ak263 ak268 || こばと。|Kobato|ak264 ak273 ak260 ak261 ak262 ak263 ak268 ak269
花より男子|Boys Over Flowers|ak264 ak287 ak290 ak260 ak261 || 会長はメイド様!|Maid Sama!|ak264 ak287 ak290 ak260 ak261 ak262 ak263 ak268 ak269
クロノクルセイド|Chrono Crusade|ak264 ak259 ak265 ak266 ak288 ak273 ak260 ak261 ak262 || 烈火の炎|Flame of Recca|ak264 ak259 ak265 ak266 ak260 ak261 ak262
無限の住人|Blade of the Immortal|ak264 ak292 ak267 ak260 ak261 || どろろ|Dororo|ak264 ak259 ak292 ak267
僕だけがいない街|Erased|ak264 ak281 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || クズの本懐|Scum's Wish|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
小林さんちのメイドラゴン|Miss Kobayashi's Dragon Maid|ak264 ak280 ak259 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || ぐらんぶる|Grand Blue Dreaming|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276
ぼっち・ざ・ろっく！|Bocchi the Rock!|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak270 ak271 ak275 ak276 ak277 ak283 ak284 || お兄ちゃんはおしまい！|Onimai|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak269 ak270 ak271 ak275 ak276 ak277 ak283
小さなバイキングビッケ|Vicky the Viking|ak272 ak280 ak266 || 宇宙戦艦ヤマト|Space Battleship Yamato|ak272 ak278 ak266
ほしのこえ|Voices of a Distant Star|ak258 ak278 ak288 ak273 ak274 ak260 ak261 ak262 ak263 ak268 || ラーゼフォン|RahXephon|ak272 ak278 ak288 ak273 ak274 ak281 ak260 ak261 ak262 ak263 ak268
ハヤテのごとく!|Hayate the Combat Butler|ak264 ak280 ak265 ak291 ak260 ak261 ak262 ak263 ak268 ak269 || べるぜバブ|Beelzebub|ak264 ak280 ak265 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
スキップ・ビート!|Skip Beat!|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak268 || 侵略!イカ娘|Squid Girl|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270
干物妹!うまるちゃん|Himouto! Umaru-chan|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || ダーウィンズゲーム|Darwin's Game|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
地縛少年花子くん|Toilet-Bound Hanako-kun|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || 無能なナナ|Talentless Nana|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
赤毛のアン|Anne of Green Gables|ak272 ak266 ak273 ak292 ak260 || 小公女セーラ|Princess Sara|ak272 ak273 ak292 ak260
東のエデン|Eden of the East|ak272 ak280 ak288 ak281 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || 花咲くいろは|Hanasaku Iroha|ak272 ak288 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
名探偵ホームズ|Sherlock Hound|ak272 ak260 || スプーンおばさん|Mrs. Pepper Pot|ak272 ak259 ak260
獣兵衛忍風帖|Ninja Scroll|ak258 ak259 ak266 ak282 ak260 ak261 || 世界名作童話 白鳥の湖|Swan Lake|ak258 ak259 ak266 ak260
アーヤと魔女|Earwig and the Witch|ak258 ak259 ak260 ak261 ak262 ak263 ak268 ak270 ak271 ak275 ak276 ak277 ak283 ak284 || 泣きたい私は猫をかぶる|A Whisker Away|ak258 ak259 ak273 ak260 ak261 ak262 ak263 ak270 ak271 ak275 ak276 ak277 ak283 ak284
武装錬金|Buso Renkin|ak264 ak265 ak266 ak260 ak261 ak262 ak263 ak268 || 結界師|Kekkaishi|ak264 ak266 ak260 ak261 ak262 ak263 ak268
しゅごキャラ!|Shugo Chara!|ak264 ak279 ak291 ak260 ak261 ak262 ak263 ak268 ak269 || 電車男|Densha Otoko|ak264 ak260 ak261 ak262 ak263 ak268 ak269
あしたのジョー|Ashita no Joe|ak264 ak273 || ガラスの仮面|Glass Mask|ak264 ak288 ak273
シュガシュガルーン|Sugar Sugar Rune|ak264 ak290 ak279 ak260 ak261 ak262 ak263 ak268 || かりん|Chibi Vampire|ak264 ak290 ak260 ak261 ak262 ak263 ak268
蛍火の杜へ|Hotarubi no Mori e|ak264 ak288 || 惡の華|The Flowers of Evil|ak264 ak288 ak287
堀さんと宮村くん|Hori-san to Miyamura-kun|ak264 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || クロスゲーム|Cross Game|ak264 ak290 ak260 ak261 ak262 ak263 ak268 ak269
亜人|Ajin|ak264 ak259 ak265 ak278 ak266 ak267 ak260 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || ドリフターズ|Drifters|ak264 ak259 ak265 ak266 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
炎炎ノ消防隊|Fire Force|ak264 ak280 ak259 ak265 ak266 ak267 ak260 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || ヴァニタスの手記|The Case Study of Vanitas|ak264 ak259 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
エデンズゼロ|Edens Zero|ak264 ak280 ak259 ak265 ak278 ak266 ak260 ak271 ak275 ak276 ak277 ak283 ak284 ak285 || ガチアクタ|Gachiakuta|ak264 ak259 ak265 ak267 ak260 ak261 ak262 ak271 ak275 ak276 ak277 ak283 ak284 ak285
たまこまーけっと|Tamako Market|ak272 ak280 ak290 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || からかい上手の高木さん|Teasing Master Takagi-san|ak264 ak290 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276
ふたりはプリキュア|Pretty Cure|ak272 ak279 ak260 ak261 ak262 ak263 ak268 ak269 || 魔法少女リリカルなのは|Magical Girl Lyrical Nanoha|ak272 ak280 ak266 ak273 ak279 ak260 ak261 ak262 ak263 ak268 ak269
天使禁猟区|Angel Sanctuary|ak264 ak259 ak288 ak267 ak260 ak261 ak262 || グラビテーション|Gravitation|ak264 ak288 ak260 ak261 ak262
ラブ★コン|Love Com|ak264 ak288 ak287 ak289 ak260 ak261 ak262 ak263 || 彼氏彼女の事情|Kare Kano|ak264 ak280 ak288 ak287 ak260 ak261 ak262
のんのんびより|Non Non Biyori|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || ご注文はうさぎですか?|Is the Order a Rabbit?|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
魔法使いの嫁|The Ancient Magus' Bride|ak264 ak281 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || ギヴン|Given|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276
ゴールデンカムイ|Golden Kamuy|ak264 ak266 ak292 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || ガヴリールドロップアウト|Gabriel DropOut|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276
ブルーピリオド|Blue Period|ak264 ak273 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || サマータイムレンダ|Summer Time Rendering|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283
よふかしのうた|Call of the Night|ak264 ak288 ak260 ak261 ak262 ak263 ak268 ak270 ak271 ak275 ak276 ak277 ak283 ak284 || 九龍ジェネリックロマンス|Kowloon Generic Romance|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 ak284
超かぐや姫!|Cosmic Princess Kaguya!|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak275 ak276 ak277 ak283 ak284 ak285 ak286 || バブル|Bubble|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak271 ak275 ak276 ak277 ak283 ak284 ak285
とある科学の超電磁砲|A Certain Scientific Railgun|ak264 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || 宇宙兄弟|Space Brothers|ak264 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270
天上天下|Tenjho Tenge|ak264 ak265 ak260 ak261 ak262 || 中華一番!|Chūka Ichiban!|ak264 ak260 ak261 ak262
ゆるゆり|YuruYuri|ak264 ak280 ak287 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || 生徒会役員共|Seitokai Yakuindomo|ak264 ak280 ak287 ak289 ak291 ak260 ak261 ak262 ak263 ak268 ak269 ak270
チーズスイートホーム|Chi's Sweet Home|ak264 ak280 || 王様ランキング|Ranking of Kings|ak264 ak280 ak259
ニセコイ|Nisekoi|ak264 ak290 ak291 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || 月刊少女野崎くん|Monthly Girls' Nozaki-kun|ak264 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
ハロー!サンディベル|Hello! Sandybell|ak272 ak266 ak273 ak289 ak260 || 牧場の少女カトリ|Katri, Girl of the Meadows|ak272 ak273 ak260
ペリーヌ物語|The Story of Perrine|ak272 ak273 || 家なき子|Nobody's Boy: Remi|ak272 ak266 ak273
交響詩篇エウレカセブン|Eureka Seven|ak272 ak266 ak288 ak274 ak260 ak261 ak262 ak263 ak268 ak269 || 神無月の巫女|Kannazuki no Miko|ak264 ak259 ak288 ak274 ak260 ak261 ak262 ak263 ak268 ak269
デュエル・マスターズ|Duel Masters|ak272 ak264 ak259 ak260 ak261 ak262 ak263 ak268 || カレイドスター|Kaleido Star|ak272 ak280 ak259 ak260 ak261 ak262 ak263 ak268
不滅のあなたへ|To Your Eternity|ak264 ak259 ak266 ak273 ak260 ak261 ak262 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || 終末のイゼッタ|Izetta: The Last Witch|ak272 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
少女終末旅行|Girls' Last Tour|ak264 ak278 ak273 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || いぬやしき|Inuyashiki|ak264 ak265 ak278 ak273 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276
僕の心のヤバイやつ|The Dangers in My Heart|ak264 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || スキップとローファー|Skip and Loafer|ak264 ak290 ak289 ak260 ak261 ak262 ak263 ak269 ak270 ak271 ak275 ak276 ak277 ak283
逃げ上手の若君|The Elusive Samurai|ak264 ak292 ak260 ak261 ak262 ak263 ak268 ak271 ak275 ak276 ak277 ak283 ak284 ak285 || タコピーの原罪|Takopi's Original Sin|ak264 ak278 ak273 ak260 ak261 ak262 ak263 ak271 ak275 ak276 ak277 ak283 ak284 ak285
カグラバチ|Kagurabachi|ak264 ak259 ak265 ak267 ak260 ak261 ak262 ak275 ak276 ak277 ak283 ak284 ak285 ak286 || きみの色|The Colors Within|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak275 ak276 ak277 ak283 ak284 ak285 ak286
デジモンセイバーズ|Digimon Data Squad|ak272 ak265 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || ヨルムンガンド|Jormungand|ak264 ak265 ak260 ak261 ak262 ak263 ak268 ak269 ak270
花の子ルンルン|Hana no Ko Lunlun|ak272 ak279 ak260 || ピーターパンの冒険|The Adventures of Peter Pan|ak272 ak266 ak260 ak261
エマ|Emma|ak264 ak288 ak273 ak292 ak260 ak261 ak262 ak263 ak268 || 僕等がいた|We Were There|ak264 ak288 ak273 ak287 ak260 ak261 ak262 ak263 ak268
ゴン|Gon|ak264 ak280 ak259 ak266 || 逮捕しちゃうぞ|You're Under Arrest!|ak264 ak280
俺物語!!|My Love Story!!|ak264 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || 政宗くんのリベンジ|Masamune-kun's Revenge|ak264 ak287 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
暁のヨナ|Yona of the Dawn|ak264 ak266 ak288 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || となりの関くん|My Neighbor Seki|ak264 ak280 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
阿波連さんははかれない|Aharen-san Is Indecipherable|ak264 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || アンデッドアンラック|Undead Unluck|ak264 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 ak284
極主夫道|The Way of the Househusband|ak264 ak280 ak265 ak289 ak260 ak261 ak262 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || 見える子ちゃん|Mieruko-chan|ak264 ak282 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283
快傑ゾロ|The Legend of Zorro|ak272 ak265 ak266 ak260 ak261 ak262 || モンタナ・ジョーンズ|Montana Jones|ak272 ak280 ak266 ak260 ak261 ak262
スティッチ!|Stitch!|ak272 ak280 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || フラクタル|Fractale|ak272 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
灰羽連盟|Haibane Renmei|ak272 ak259 ak273 ak281 ak260 ak261 ak262 ak263 ak268 || ロミオ×ジュリエット|Romeo × Juliet|ak272 ak259 ak288 ak273 ak260 ak261 ak262 ak263 ak268 ak269 ak270
異世界かるてっと|Isekai Quartet|ak272 ak280 ak259 ak260 ak261 ak262 ak263 ak270 ak271 ak275 ak276 ak277 ak283 ak284 || きみと、波にのれたら|Ride Your Wave|ak258 ak259 ak288 ak260 ak261 ak262 ak263 ak270 ak271 ak275 ak276 ak277 ak283 ak284
ストレンヂア 無皇刃譚|Sword of the Stranger|ak258 ak259 ak265 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || ぬらりひょんの孫|Nura: Rise of the Yokai Clan|ak264 ak265 ak260 ak261 ak262 ak263 ak268 ak269 ak270
絶対彼氏。|Absolute Boyfriend|ak264 ak280 ak288 ak273 ak287 ak290 || 好きっていいなよ。|Say I Love You|ak264 ak280 ak288 ak273 ak287 ak290 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270
神のみぞ知るセカイ|The World God Only Knows|ak264 ak259 ak291 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || テガミバチ|Tegami Bachi|ak264 ak280 ak259 ak260 ak261 ak262 ak263 ak268 ak269 ak270
満月をさがして|Full Moon o Sagashite|ak264 ak288 ak279 ak260 ak261 ak262 ak263 ak268 || ソラニン|Solanin|ak264 ak288 ak289 ak260 ak261 ak262 ak263 ak268 ak269
クッキングパパ|Cooking Papa|ak264 ak289 || 富江|Tomie|ak264 ak282
キャッツ・アイ|Cat's Eye|ak264 ak265 ak260 || 戦闘潮流|Battle Tendency|ak264 ak266 ak260 ak261
アオハライド|Ao Haru Ride|ak264 ak287 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || ハイスコアガール|Hi Score Girl|ak264 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
金田一少年の事件簿|The Kindaichi Case Files|ak264 ak281 || 闇の末裔|Descendants of Darkness|ak264 ak282 ak281 ak260 ak261 ak262
となりの怪物くん|My Little Monster|ak264 ak280 ak288 ak287 ak290 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || 神様はじめました|Kamisama Kiss|ak264 ak280 ak259 ak288 ak260 ak261 ak262 ak263 ak268 ak269 ak270
絶園のテンペスト|Blast of Tempest|ak264 ak259 ak281 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || 宝石の国|Land of the Lustrous|ak264 ak259 ak265 ak273 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
おやすみプンプン|Goodnight Punpun|ak264 ak273 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 || キルミーベイベー|Kill Me Baby|ak264 ak280 ak260 ak261 ak262 ak263 ak268 ak269 ak270
やがて君になる|Bloom Into You|ak264 ak288 ak273 ak287 ak289 ak260 ak261 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || 恋は雨上がりのように|After the Rain|ak264 ak288 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276
トモちゃんは女の子!|Tomo-chan Is a Girl!|ak264 ak290 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || 彼方のアストラ|Astra Lost in Space|ak264 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
カノジョも彼女|Girlfriend, Girlfriend|ak264 ak287 ak290 ak260 ak261 ak262 ak263 ak270 ak271 ak275 ak276 ak277 ak283 ak284 || パリピ孔明|Ya Boy Kongming!|ak264 ak280 ak292 ak260 ak261 ak262 ak263 ak270 ak271 ak275 ak276 ak277 ak283 ak284
学校の怪談|Ghost Stories|ak272 ak280 ak259 ak282 ak260 ak261 ak262 ak263 || 牙|Kiba|ak272 ak259 ak266 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270
愛の若草物語|Tales of Little Women|ak272 ak288 ak273 ak292 ak260 ak261 || トラップ一家物語|Trapp Family Story|ak272 ak273 ak260 ak261
スイートプリキュア♪|Suite PreCure|ak272 ak279 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || 輪るピングドラム|Penguindrum|ak272 ak280 ak279 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
凪のあすから|Nagi-Asu: A Lull in the Sea|ak272 ak280 ak259 ak288 ak273 ak260 ak261 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || 結城友奈は勇者である|Yuki Yuna is a Hero|ak272 ak259 ak279 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276
月がきれい|Tsuki ga Kirei|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 || キャロル＆チューズデイ|Carole & Tuesday|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 ak283 ak284
ももへの手紙|A Letter to Momo|ak258 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || あらしのよるに|Arashi no Yoru ni|ak258 ak260 ak261 ak262 ak263 ak268 ak269
極黒のブリュンヒルデ|Brynhildr in the Darkness|ak264 ak278 ak282 ak291 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || ハナヤマタ|Hanayamata|ak264 ak280 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
火の鳥|Phoenix|ak264 ak278 ak266 || ゲゲゲの鬼太郎|GeGeGe no Kitarō|ak264 ak282
ピアノの森|Forest of Piano|ak264 ak273 ak260 ak261 ak262 || ぴたテン|Pita-Ten|ak264 ak259 ak288 ak273 ak260 ak261 ak262 ak263
シドニアの騎士|Knights of Sidonia|ak264 ak265 ak278 ak266 ak274 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 || フレッシュプリキュア!|Fresh Pretty Cure!|ak272 ak265 ak279 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271
一週間フレンズ。|One Week Friends|ak264 ak280 ak288 ak273 ak287 ak290 ak260 ak262 ak263 ak268 ak269 ak270 ak271 ak275 || ふらいんぐうぃっち|Flying Witch|ak264 ak280 ak259 ak289 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275
魔法少女サイト|Magical Girl Site|ak264 ak279 ak267 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 || ハニーレモンソーダ|Honey Lemon Soda|ak264 ak288 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
アルテ|Arte|ak264 ak292 || じょしらく|Joshiraku|ak264 ak280
はめつのおうこく|The Kingdoms of Ruin|ak264 ak259 ak267 || グリム名作劇場|Grimm's Fairy Tale Classics|ak272 ak259 ak266 ak260 ak261
メダリスト|Medalist|ak264 ak273 ak260 ak261 ak262 ak263 ak268 ak270 ak271 ak275 ak276 ak277 ak283 ak284 || プロメア|Promare|ak258 ak278 ak260 ak261 ak262 ak263 ak268 ak270 ak271 ak275 ak276 ak277 ak283 ak284
あらいぐまラスカル|Rascal the Raccoon|ak272 ak273 || 色づく世界の明日から|Iroduku: The World in Colors|ak272 ak288 ak273 ak260 ak261 ak262 ak263 ak269 ak270 ak271 ak275 ak276 ak277 ak283
ハイスクール・フリート|High School Fleet|ak272 ak265 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || おそ松さん|Mr. Osomatsu|ak272 ak280 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277
宇宙パトロールルル子|Space Patrol Luluco|ak272 ak280 ak278 ak260 ak261 ak262 ak263 ak268 ak269 ak270 ak271 ak275 ak276 ak277 || オッドタクシー|Odd Taxi|ak272 ak260 ak261 ak262 ak263 ak268 ak269 ak271 ak275 ak276 ak277 ak283 ak284 ak285
パンダコパンダ|Panda! Go, Panda!|ak258 ak280 || ニンジャバットマン|Batman Ninja|ak258 ak265 ak278 ak260 ak261 ak262 ak263 ak269 ak270 ak271 ak275 ak276 ak277 ak283`,
    21: `
ゴッドファーザー|The Godfather|ak273 ak293 ak294 ak295 ak292 ak296 ak297 ak298 ak299 ak300 || スカーフェイス|Scarface|ak273 ak265 ak293 ak294 ak295 ak296 ak315 ak297 ak299 ak300 ak302
カサブランカ|Casablanca|ak273 ak288 ak301 ak297 || 地上より永遠に|From Here to Eternity|ak273 ak288 ak297
羊たちの沈黙|The Silence of the Lambs|ak273 ak293 ak294 ak282 ak295 ak297 ak299 ak300 ak302 ak303 || マルホランド・ドライブ|Mulholland Drive|ak273 ak293 ak294 ak259 ak288 ak282 ak313 ak297 ak299 ak300 ak302 ak303 ak262 ak307
シンドラーのリスト|Schindler's List|ak273 ak304 ak292 ak297 ak299 ak300 ak302 ak303 || パッション|The Passion of the Christ|ak273 ak304 ak292 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268
インターステラー|Interstellar|ak273 ak293 ak278 ak266 ak305 ak297 ak306 ak307 ak268 ak308 ak309 ak310 ak311 ak312 || メッセージ|Arrival|ak273 ak293 ak278 ak313 ak297 ak299 ak300 ak268 ak308 ak309 ak310 ak311 ak312 ak317
風と共に去りぬ|Gone with the Wind|ak273 ak288 ak292 ak297 || 國民の創生|The Birth of a Nation|ak273 ak292 ak297
インセプション|Inception|ak273 ak265 ak293 ak278 ak266 ak313 ak314 ak303 ak262 ak307 ak268 ak308 ak309 ak310 || シャッター アイランド|Shutter Island|ak273 ak265 ak293 ak294 ak266 ak282 ak313 ak303 ak262 ak307 ak268 ak308 ak309 ak310
プライベート・ライアン|Saving Private Ryan|ak273 ak265 ak297 ak299 ak300 ak302 ak303 ak262 ak307 || キャスト・アウェイ|Cast Away|ak273 ak266 ak297 ak299 ak300 ak302 ak303 ak262 ak307
ブレードランナー|Blade Runner|ak273 ak265 ak293 ak294 ak278 ak295 ak305 ak315 ak301 ak297 ak316 ak299 ak300 ak302 || フレンチ・コネクション|The French Connection|ak273 ak265 ak293 ak294 ak313 ak295 ak296 ak315 ak297 ak299 ak300
パラサイト 半地下の家族|Parasite|ak280 ak293 ak299 ak300 ak302 ak303 ak262 ak308 ak309 ak310 ak311 ak312 ak317 ak284 || ブラック・スワン|Black Swan|ak273 ak293 ak282 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309 ak310
独裁者|The Great Dictator|ak273 ak280 ak297 || 卒業|The Graduate|ak273 ak280 ak297 ak299
戦場のピアニスト|The Pianist|ak273 ak304 ak318 ak292 ak297 ak306 ak319 ak299 ak300 ak302 ak303 ak262 ak307 ak268 || ホテル・ルワンダ|Hotel Rwanda|ak273 ak304 ak297 ak306 ak298 ak299 ak300 ak302 ak303 ak262 ak307 ak268
サイコ|Psycho|ak273 ak293 ak294 ak282 ak313 ak295 ak296 ak301 ak297 ak299 || チャイナタウン|Chinatown|ak273 ak313 ak295 ak315 ak301 ak297 ak299 ak300
アラビアのロレンス|Lawrence of Arabia|ak273 ak266 ak304 ak297 ak306 ak299 || バリー・リンドン|Barry Lyndon|ak273 ak280 ak266 ak292 ak297 ak306 ak299 ak300
アメリ|Amélie|ak273 ak280 ak319 ak299 ak300 ak302 ak303 ak262 ak307 || シティ・オブ・ゴッド|City of God|ak273 ak294 ak319 ak299 ak300 ak302 ak303 ak262 ak307 ak268
トワイライト〜初恋〜|Twilight|ak273 ak265 ak259 ak288 ak322 ak297 ak299 ak302 ak303 ak262 ak307 ak268 ak308 ak309 || 愛を読むひと|The Reader|ak273 ak288 ak297 ak320 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309
ソーシャル・ネットワーク|The Social Network|ak273 ak304 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309 ak310 || イントゥ・ザ・ワイルド|Into the Wild|ak273 ak304 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309
七人の侍|Seven Samurai|ak273 ak265 ak266 ak323 || 羅生門|Rashomon|ak273 ak294 ak323
ジャンゴ 繋がれざる者|Django Unchained|ak273 ak265 ak280 ak292 ak324 ak297 ak299 ak262 ak307 ak268 ak308 ak309 ak310 ak311 || 華麗なるギャツビー|The Great Gatsby|ak273 ak288 ak292 ak297 ak339 ak299 ak300 ak262 ak307 ak268 ak308 ak309 ak310 ak311
ラテン・アメリカの旅|Saludos Amigos|ak259 ak318 ak297 || 巴里のアメリカ人|An American in Paris|ak318 ak297
レオン|Léon: The Professional|ak273 ak265 ak294 ak313 ak295 ak325 ak297 ak319 ak299 ak300 ak302 ak303 ak262 || ユージュアル・サスペクツ|The Usual Suspects|ak273 ak265 ak293 ak313 ak295 ak296 ak315 ak314 ak297 ak299 ak300 ak302 ak303 ak262
戦場にかける橋|The Bridge on the River Kwai|ak273 ak297 ak306 || わが谷は緑なりき|How Green Was My Valley|ak273 ak297
ジョーズ|Jaws|ak293 ak278 ak266 ak282 ak296 ak297 ak299 ak300 || シックス・センス|The Sixth Sense|ak273 ak293 ak282 ak313 ak296 ak297 ak299 ak300 ak302 ak303 ak262 ak307
バービー|Barbie|ak280 ak266 ak259 ak288 ak318 ak322 ak326 ak309 ak310 ak311 ak312 ak317 ak284 ak286 || アラジン|Aladdin|ak265 ak266 ak259 ak288 ak318 ak326 ak297 ak308 ak309 ak310 ak311 ak312 ak317 ak284
戦艦ポチョムキン|Battleship Potemkin|ak273 ak327 || ストーカー|Stalker|ak273 ak278 ak327 ak299 ak300
三人の騎士|The Three Caballeros|ak280 ak259 ak318 ak326 ak328 ak297 || メロディ・タイム|Melody Time|ak318 ak328 ak297
素晴らしき哉、人生!|It's a Wonderful Life|ak273 ak280 ak259 ak329 ak297 || ローマの休日|Roman Holiday|ak273 ak280 ak297
ラブ・アクチュアリー|Love Actually|ak329 ak297 ak306 ak319 ak299 ak300 ak302 ak303 ak262 ak307 ak268 || めぐりあう時間たち|The Hours|ak273 ak297 ak306 ak299 ak300 ak302 ak303 ak262 ak307 ak268
イヴの総て|All About Eve|ak273 ak280 ak297 || モダン・タイムス|Modern Times|ak280 ak297
スパルタカス|Spartacus|ak273 ak265 ak288 ak304 ak292 ak297 ak299 || マイ・フェア・レディ|My Fair Lady|ak273 ak288 ak318 ak297 ak299
ワイルド・スピード|The Fast and the Furious|ak265 ak293 ak294 ak297 ak299 ak300 ak302 ak303 ak262 ak307 || ボーン・スプレマシー|The Bourne Supremacy|ak265 ak293 ak338 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268
アポカリプト|Apocalypto|ak273 ak297 ak330 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 || 幸せのちから|The Pursuit of Happyness|ak273 ak304 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308
ソウ|Saw|ak294 ak282 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268 || ミーン・ガールズ|Mean Girls|ak280 ak322 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268
めまい|Vertigo|ak273 ak293 ak288 ak313 ak297 || 波止場|On the Waterfront|ak273 ak293 ak294 ak297
ラストエンペラー|The Last Emperor|ak273 ak304 ak292 ak306 ak319 ak298 ak331 ak299 ak300 ak302 || 甘い生活|La Dolce Vita|ak273 ak280 ak319 ak298 ak299
第七の封印|The Seventh Seal|ak273 ak259 ak292 ak332 || 野いちご|Wild Strawberries|ak273 ak332
自転車泥棒|Bicycle Thieves|ak273 ak298 || 吸血鬼ノスフェラトゥ|Nosferatu|ak273 ak282 ak320
荒野の用心棒|A Fistful of Dollars|ak265 ak324 ak297 ak320 ak298 ak333 ak299 || 夕陽のガンマン|For a Few Dollars More|ak265 ak324 ak320 ak298 ak333 ak299
博士と彼女のセオリー|The Theory of Everything|ak273 ak288 ak304 ak292 ak297 ak306 ak323 ak307 ak268 ak308 ak309 ak310 ak311 ak312 || ボヘミアン・ラプソディ|Bohemian Rhapsody|ak273 ak304 ak318 ak297 ak306 ak299 ak300 ak268 ak308 ak309 ak310 ak311 ak312 ak317
ラスト サムライ|The Last Samurai|ak273 ak265 ak266 ak292 ak297 ak323 ak299 ak300 ak302 ak303 ak262 ak307 ak268 || アルマゲドン|Armageddon|ak273 ak265 ak278 ak266 ak297 ak299 ak300 ak302 ak303 ak262 ak307
きっと、うまくいく|3 Idiots|ak273 ak280 ak288 ak318 ak325 ak334 ak299 ak302 ak303 ak262 ak307 ak268 ak308 ak309 || 最強のふたり|The Intouchables|ak273 ak280 ak304 ak319 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309 ak310
ミッドナイト・イン・パリ|Midnight in Paris|ak278 ak259 ak297 ak333 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309 ak310 || エクスペンダブルズ|The Expendables|ak265 ak293 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309 ak310
アントマン&ワスプ|Ant-Man and the Wasp|ak265 ak280 ak278 ak266 ak335 ak297 ak299 ak268 ak308 ak309 ak310 ak311 ak312 ak317 || ソニック・ザ・ムービー|Sonic the Hedgehog|ak265 ak280 ak278 ak266 ak259 ak326 ak297 ak308 ak309 ak310 ak311 ak312 ak317 ak284
君の名前で僕を呼んで|Call Me by Your Name|ak273 ak288 ak297 ak319 ak298 ak299 ak300 ak268 ak308 ak309 ak310 ak311 ak312 ak317 || ハクソー・リッジ|Hacksaw Ridge|ak273 ak304 ak297 ak339 ak299 ak300 ak302 ak268 ak308 ak309 ak310 ak311 ak312 ak317
ブラッド・ダイヤモンド|Blood Diamond|ak273 ak265 ak293 ak266 ak297 ak320 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 || 善き人のためのソナタ|The Lives of Others|ak273 ak293 ak320 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308
フィフス・エレメント|The Fifth Element|ak265 ak280 ak278 ak266 ak259 ak305 ak319 ak299 ak300 ak302 ak303 ak262 || スピード|Speed|ak265 ak294 ak266 ak297 ak299 ak300 ak302 ak303 ak262
マレフィセント|Maleficent|ak273 ak265 ak266 ak259 ak288 ak322 ak326 ak307 ak268 ak308 ak309 ak310 ak311 ak312 || ノア 約束の舟|Noah|ak273 ak266 ak259 ak297 ak299 ak300 ak302 ak307 ak268 ak308 ak309 ak310 ak311 ak312
クレイマー、クレイマー|Kramer vs. Kramer|ak273 ak297 ak299 ak300 || 真夜中のカーボーイ|Midnight Cowboy|ak273 ak325 ak297 ak299 ak300
第三の男|The Third Man|ak273 ak293 ak266 ak313 ak301 ak306 || 北北西に進路を取れ|North by Northwest|ak273 ak265 ak293 ak294 ak266 ak313 ak295 ak338 ak297
アイ・アム・レジェンド|I Am Legend|ak273 ak265 ak282 ak336 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309 || スター・トレック|Star Trek|ak273 ak265 ak278 ak266 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309
ランボー|First Blood|ak273 ak265 ak297 ak299 ak300 ak302 || デューン/砂の惑星|Dune|ak265 ak297 ak299 ak300 ak302
オールド・ボーイ|Oldboy|ak273 ak265 ak293 ak313 ak323 ak299 ak300 ak302 ak303 ak262 ak307 ak268 || きみに読む物語|The Notebook|ak273 ak288 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268
セッション|Whiplash|ak273 ak318 ak297 ak299 ak300 ak302 ak303 ak307 ak268 ak308 ak309 ak310 ak311 ak312 || アメリカン・スナイパー|American Sniper|ak273 ak265 ak304 ak297 ak299 ak300 ak302 ak307 ak268 ak308 ak309 ak310 ak311 ak312
荒野の七人|The Magnificent Seven|ak273 ak265 ak324 ak297 ak299 || アパートの鍵貸します|The Apartment|ak273 ak329 ak297 ak299
恋はデジャ・ブ|Groundhog Day|ak280 ak278 ak259 ak288 ak337 ak297 ak299 ak300 ak302 ak303 || ロジャー・ラビット|Who Framed Roger Rabbit|ak280 ak259 ak325 ak315 ak297 ak299 ak300 ak302 ak303
スクリーム|Scream|ak280 ak282 ak313 ak322 ak297 ak299 ak300 ak302 ak303 ak262 || 恋愛小説家|As Good as It Gets|ak273 ak280 ak288 ak297 ak299 ak300 ak302 ak303 ak262
ゴーン・ガール|Gone Girl|ak273 ak293 ak294 ak313 ak295 ak297 ak299 ak307 ak268 ak308 ak309 ak310 ak311 ak312 || ヘイトフル・エイト|The Hateful Eight|ak265 ak293 ak294 ak313 ak295 ak296 ak324 ak307 ak268 ak308 ak309 ak310 ak311 ak312
街の灯|City Lights|ak280 ak297 || ダーティハリー|Dirty Harry|ak265 ak295 ak297 ak299 ak300
アイ,ロボット|I, Robot|ak265 ak278 ak305 ak315 ak297 ak299 ak300 ak302 ak303 ak262 ak307 ak268 || バイオハザード|Resident Evil|ak265 ak278 ak282 ak306 ak319 ak320 ak299 ak300 ak302 ak303 ak262 ak307 ak268
プライドと偏見|Pride & Prejudice|ak273 ak288 ak297 ak306 ak319 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 || マンマ・ミーア!|Mamma Mia!|ak318 ak337 ak297 ak306 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309
シザーハンズ|Edward Scissorhands|ak273 ak259 ak288 ak329 ak297 ak299 ak300 ak302 ak303 || ウエスト・サイド物語|West Side Story|ak273 ak294 ak288 ak318 ak297 ak299
惑星ソラリス|Solaris|ak273 ak278 ak266 ak327 ak299 ak300 || キャプテン・フィリップス|Captain Phillips|ak273 ak265 ak293 ak304 ak297 ak299 ak300 ak262 ak307 ak268 ak308 ak309 ak310 ak311
スマーフ|The Smurfs|ak280 ak259 ak328 ak297 ak340 ak299 ak300 ak303 ak262 ak307 ak268 ak308 ak309 ak310 || グラン・トリノ|Gran Torino|ak273 ak294 ak297 ak320 ak339 ak299 ak300 ak302 ak303 ak262 ak307 ak268 ak308 ak309
キングスマン|Kingsman: The Secret Service|ak265 ak280 ak294 ak338 ak297 ak306 ak299 ak307 ak268 ak308 ak309 ak310 ak311 ak312 || ハッピー フィート|Happy Feet|ak280 ak266 ak318 ak325 ak326 ak297 ak339 ak300 ak302 ak303 ak262 ak307 ak268 ak308
フォートナイト|Fortnite|ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak270 ak309 ak271 ak275 ak276 ak277 ak283 || スターデューバレー|Stardew Valley|ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275 ak276 ak277
パックマン|Pac-Man|ak345 ak323 || スペースインベーダー|Space Invaders|ak352 ak323
ハーフライフ|Half-Life|ak278 ak346 ak297 ak341 ak342 ak343 ak344 || クラッシュ・バンディクー|Crash Bandicoot|ak297 ak341 ak342 ak343 ak344
シムピープル|The Sims|ak297 ak341 ak342 ak343 ak344 ak263 || ウルティマオンライン|Ultima Online|ak297 ak341 ak342 ak343 ak344
ポン|Pong|ak347 ak297 || アステロイド|Asteroids|ak278 ak297
アサシン クリード|Assassin's Creed|ak348 ak349 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 || エンド ウォー|Tom Clancy's EndWar|ak320 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309
マックスペイン|Max Payne|ak353 ak341 ak342 ak343 ak344 ak263 || フリーダム・ファイターズ|Freedom Fighters|ak353 ak341 ak342 ak343 ak344 ak263 ak268
エイジ オブ エンパイア|Age of Empires|ak351 ak297 ak341 ak342 ak343 ak344 || エイブ・ア・ゴーゴー|Oddworld: Abe's Oddysee|ak297 ak341 ak342 ak343 ak344
メタルギアソリッド|Metal Gear Solid|ak348 ak354 ak323 ak341 ak342 ak343 ak344 || デビルメイクライ|Devil May Cry|ak348 ak323 ak341 ak342 ak343 ak344 ak263
キャンディークラッシュ|Candy Crush Saga|ak355 ak306 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275 || マシナリウム|Machinarium|ak355 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271
たまごっち|Tamagotchi|ak323 ak341 ak342 ak343 ak344 || マリオカートアドバンス|Mario Kart: Super Circuit|ak323 ak341 ak342 ak343 ak344 ak263
ゴッド・オブ・ウォー|God of War|ak348 ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak269 || 大神|Ōkami|ak348 ak323 ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270
エイジ オブ ミソロジー|Age of Mythology|ak351 ak297 ak341 ak342 ak343 ak344 ak263 ak268 || エンパイア・アース|Empire Earth|ak350 ak351 ak297 ak341 ak342 ak343 ak344 ak263
エーペックスレジェンズ|Apex Legends|ak346 ak297 ak341 ak342 ak343 ak344 ak263 ak270 ak309 ak271 ak275 ak276 ak277 ak283 || ドキドキ文芸部!|Doki Doki Literature Club!|ak364 ak297 ak341 ak342 ak343 ak344 ak263 ak270 ak309 ak271 ak275 ak276 ak277 ak283
トゥームレイダー|Tomb Raider|ak348 ak306 ak341 ak342 ak343 ak344 || スーパードンキーコング|Donkey Kong Country|ak306 ak341 ak342 ak343
ディアブロ|Diablo|ak356 ak357 ak297 ak341 ak342 ak343 ak344 || バルダーズ・ゲート|Baldur's Gate|ak356 ak349 ak341 ak342 ak343 ak344
スペースウォー!|Spacewar!|ak278 ak352 ak297 || コンピュータースペース|Computer Space|ak352 ak297
ファイナルファンタジー|Final Fantasy|ak356 ak323 ak341 || スーパーマリオランド|Super Mario Land|ak323 ak341
カップヘッド|Cuphead|ak358 ak349 ak341 ak342 ak343 ak344 ak263 ak270 ak309 ak271 ak275 ak276 ak277 ak283 || ソニックマニア|Sonic Mania|ak358 ak297 ak341 ak342 ak343 ak344 ak263 ak270 ak309 ak271 ak275 ak276 ak277 ak283
マインスイーパ|Minesweeper|ak355 ak297 ak341 || マニアックマンション|Maniac Mansion|ak266 ak297 ak341
ライフ イズ ストレンジ|Life Is Strange|ak278 ak319 ak341 ak342 ak343 ak344 ak263 ak269 ak270 ak309 ak271 ak275 ak276 ak277 || ロケットリーグ|Rocket League|ak362 ak297 ak341 ak342 ak343 ak344 ak263 ak269 ak270 ak309 ak271 ak275 ak276 ak277
サイレントヒル|Silent Hill|ak359 ak360 ak323 ak341 ak342 ak343 ak344 ak263 || どうぶつの森+|Animal Crossing|ak323 ak341 ak342 ak343 ak344 ak263
ジオメトリーダッシュ|Geometry Dash|ak358 ak332 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275 ak276 || 恐竜ゲーム|Dinosaur Game|ak265 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275 ak276
クロノ・トリガー|Chrono Trigger|ak356 ak323 ak341 ak342 ak343 || 鉄拳|Tekken|ak323 ak341 ak342 ak343
ウォッチドッグス|Watch Dogs|ak348 ak278 ak361 ak349 ak341 ak342 ak343 ak268 ak269 ak270 ak309 ak271 ak275 ak276 || ファークライ プライマル|Far Cry Primal|ak348 ak349 ak341 ak342 ak343 ak344 ak263 ak269 ak270 ak309 ak271 ak275 ak276 ak277
ウォーキング・デッド|The Walking Dead: Season One|ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275 || 風ノ旅ビト|Journey|ak348 ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275
キングダム ハーツ|Kingdom Hearts|ak356 ak358 ak357 ak363 ak323 ak341 ak342 ak343 ak344 ak263 ak268 || マリオストーリー|Paper Mario|ak356 ak358 ak323 ak341 ak342 ak343 ak344 ak263
マリオブラザーズ|Mario Bros.|ak358 ak323 || バブルボブル|Bubble Bobble|ak358 ak323 ak341
スーパーマリオカート|Super Mario Kart|ak323 ak341 ak342 || ドクターマリオ|Dr. Mario|ak355 ak323 ak341 ak342
メトロ ラストライト|Metro: Last Light|ak346 ak365 ak359 ak341 ak342 ak343 ak344 ak268 ak269 ak270 ak309 ak271 ak275 ak276 || スプラトゥーン|Splatoon|ak353 ak365 ak323 ak341 ak342 ak343 ak344 ak269 ak270 ak309 ak271 ak275 ak276 ak277
ラグナロクオンライン|Ragnarok Online|ak366 ak341 ak342 ak343 ak344 ak263 ak268 || メイプルストーリー|MapleStory|ak259 ak366 ak341 ak342 ak343 ak344 ak263 ak268
倉庫番|Sokoban|ak355 ak323 || ギャラガ|Galaga|ak352 ak323
ハーツオブアイアン|Hearts of Iron|ak351 ak332 ak341 ak342 ak343 ak344 ak263 ak268 || ネイバーズ・フロム・ヘル|Neighbours from Hell|ak350 ak341 ak342 ak343 ak344 ak263 ak268
ソニックアドベンチャー|Sonic Adventure|ak358 ak323 ak297 ak341 ak342 ak343 ak344 || ソニック&ナックルズ|Sonic & Knuckles|ak358 ak323 ak297 ak341 ak342 ak343
スーパーマリオメーカー|Super Mario Maker|ak358 ak323 ak341 ak342 ak343 ak344 ak263 ak269 ak270 ak309 ak271 ak275 ak276 ak277 || スーパー マリオパーティ|Super Mario Party|ak370 ak323 ak341 ak342 ak343 ak344 ak263 ak270 ak309 ak271 ak275 ak276 ak277 ak283
ワンダと巨像|Shadow of the Colossus|ak348 ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269 || おいでよ どうぶつの森|Animal Crossing: Wild World|ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269
魂斗羅|Contra|ak352 ak323 ak341 || アルカノイド|Arkanoid|ak323 ak341
フェイブル|Fable|ak356 ak265 ak357 ak259 ak306 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 || サイレントヒル ゼロ|Silent Hill: Origins|ak360 ak306 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309
ディビジョン|Tom Clancy's The Division|ak357 ak353 ak365 ak332 ak341 ak342 ak343 ak269 ak270 ak309 ak271 ak275 ak276 ak277 || ニーア オートマタ|NieR: Automata|ak357 ak365 ak363 ak323 ak341 ak342 ak343 ak270 ak309 ak271 ak275 ak276 ak277 ak283
フロッガー|Frogger|ak265 ak323 || ロックマン|Mega Man|ak358 ak265 ak323 ak341
デウスエクス|Deus Ex: Human Revolution|ak357 ak361 ak349 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275 || トゥ・ザ・ムーン|To the Moon|ak356 ak266 ak349 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275
ベヨネッタ|Bayonetta|ak348 ak265 ak353 ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 || とびだせ どうぶつの森|Animal Crossing: New Leaf|ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275
ギターヒーロー|Guitar Hero|ak367 ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak269 || メトロイドプライム|Metroid Prime|ak346 ak297 ak341 ak342 ak343 ak344 ak263 ak268
マンハント|Manhunt|ak360 ak297 ak306 ak341 ak342 ak343 ak344 ak263 ak268 || アリス イン ナイトメア|American McGee's Alice|ak353 ak360 ak297 ak341 ak342 ak343 ak344 ak263
水菓忍者|Fruit Ninja|ak339 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 || メダル・オブ・オナー|Medal of Honor|ak346 ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271
モンキーアイランド|The Secret of Monkey Island|ak266 ak297 ak341 ak342 || エバークエスト|EverQuest|ak297 ak341 ak342 ak343 ak344 ak263
シベリア|Syberia|ak266 ak319 ak341 ak342 ak343 ak344 ak263 ak268 || ファーレンハイト|Fahrenheit|ak348 ak360 ak319 ak341 ak342 ak343 ak344 ak263 ak268 ak269
デッドライジング|Dead Rising|ak359 ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 || すばらしきこのせかい|The World Ends with You|ak356 ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309
スーパーメトロイド|Super Metroid|ak348 ak368 ak323 ak341 ak342 ak343 || マリオパーティ|Mario Party|ak370 ak323 ak341 ak342 ak343 ak344
逆転裁判|Phoenix Wright: Ace Attorney|ak266 ak364 ak323 ak341 ak342 ak343 ak344 ak263 || クロノ・クロス|Chrono Cross|ak356 ak323 ak341 ak342 ak343 ak344 ak263
ヤンデレシミュレーター|Yandere Simulator|ak265 ak354 ak297 || ブレイクアウト|Breakout|ak265 ak297
スプリンターセル|Tom Clancy's Splinter Cell|ak348 ak354 ak349 ak341 ak342 ak343 ak344 ak263 ak268 || ソニック ヒーローズ|Sonic Heroes|ak358 ak323 ak341 ak342 ak343 ak344 ak263 ak268
レイマン レジェンド|Rayman Legends|ak266 ak319 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275 ak276 || サブノーティカ|Subnautica|ak348 ak266 ak297 ak341 ak342 ak343 ak344 ak268 ak269 ak270 ak309 ak271 ak275 ak276
フォーオナー|For Honor|ak265 ak363 ak320 ak341 ak342 ak343 ak344 ak270 ak309 ak271 ak275 ak276 ak277 ak283 || ソニックフォース|Sonic Forces|ak348 ak358 ak297 ak341 ak342 ak343 ak344 ak270 ak309 ak271 ak275 ak276 ak277 ak283
メトロイド|Metroid|ak368 ak323 ak341 || ストリートファイター|Street Fighter|ak374 ak323 ak341
エキサイトバイク|Excitebike|ak369 ak323 || アイスクライマー|Ice Climber|ak358 ak323
リネージュ|Lineage|ak366 ak341 ak342 ak343 ak344 || ネオペット|Neopets|ak259 ak306 ak341 ak342 ak343 ak344 ak263
グーの惑星|World of Goo|ak355 ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 || ぼくとシムのまち|MySims|ak323 ak297 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309
ダイイングライト|Dying Light|ak356 ak348 ak265 ak359 ak321 ak341 ak342 ak269 ak270 ak309 ak271 ak275 ak276 ak277 || ホットライン・マイアミ|Hotline Miami|ak265 ak332 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275
ギャラクシアン|Galaxian|ak352 ak323 || ディグダグ|Dig Dug|ak265 ak323
ラチェット&クランク|Ratchet & Clank|ak358 ak353 ak297 ak341 ak342 ak343 ak344 ak263 ak268 || スーパープリンセスピーチ|Super Princess Peach|ak358 ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269
アウターワールド|Another World|ak348 ak278 ak319 ak341 ak342 || ゼノギアス|Xenogears|ak356 ak278 ak323 ak341 ak342 ak343 ak344
キャサリン|Catherine|ak348 ak358 ak355 ak359 ak360 ak323 ak341 ak263 ak268 ak269 ak270 ak309 ak271 ak275 || スーパーペーパーマリオ|Super Paper Mario|ak356 ak358 ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309
ミズ・パックマン|Ms. Pac-Man|ak345 ak297 || スター・シチズン|Star Citizen|ak278 ak346 ak297 ak306 ak320
崩壊:スターレイル|Honkai: Star Rail|ak371 ak372 ak331 ak341 ak342 ak343 ak344 ak309 ak271 ak275 ak276 ak277 ak283 ak373 || 鳴潮|Wuthering Waves|ak357 ak372 ak331 ak341 ak342 ak343 ak344 ak309 ak271 ak275 ak276 ak277 ak283 ak373
ザ・シンプソンズ・ゲーム|The Simpsons Game|ak348 ak358 ak297 ak306 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 || バーンアウト パラダイス|Burnout Paradise|ak369 ak306 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309
パルワールド|Palworld|ak348 ak323 ak341 ak342 ak343 ak344 ak263 ak309 ak271 ak275 ak276 ak277 ak283 ak373 || マリオカート ワールド|Mario Kart World|ak369 ak323 ak341 ak342 ak343 ak344 ak263 ak309 ak271 ak275 ak276 ak277 ak283 ak373
バレットストーム|Bulletstorm|ak278 ak346 ak321 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271 ak275 || ゼノブレイド|Xenoblade Chronicles|ak278 ak357 ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269 ak270 ak309 ak271
バトルシティー|Battle City|ak352 ak323 || 悪魔城ドラキュラ|Castlevania|ak348 ak323 ak341
洞窟物語|Cave Story|ak358 ak278 ak368 ak323 ak341 ak342 ak343 ak344 ak263 ak268 ak269 || ソニックアドバンス|Sonic Advance|ak358 ak323 ak341 ak342 ak343 ak344 ak263
ザ・クルー|The Crew|ak369 ak306 ak319 ak341 ak342 ak343 ak344 ak268 ak269 ak270 ak309 ak271 ak275 ak276 || プラネット ズー|Planet Zoo|ak306 ak341 ak342 ak343 ak344 ak263 ak268 ak270 ak309 ak271 ak275 ak276 ak277 ak283
ファイナルファイト|Final Fight|ak375 ak323 ak341 || ドラゴンクエスト|Dragon Quest|ak356 ak323 ak341
新約聖書|New Testament|ak377 ak376 || マハーバーラタ|Mahabharata|ak378 ak376
イーリアス|Iliad|ak378 ak379 || オデュッセイア|Odyssey|ak266 ak378 ak379
星の王子さま|The Little Prince|ak380 ak381 ak297 ak319 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 || 異邦人|The Stranger|ak319 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390
指輪物語|The Lord of the Rings|ak259 ak266 ak306 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391 || 旅の仲間|The Fellowship of the Ring|ak259 ak306 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391
ドン・キホーテ|Don Quixote|ak266 ak333 ak382 || ロビンソン・クルーソー|Robinson Crusoe|ak266 ak306 ak382
共産党宣言|The Communist Manifesto|ak306 ak320 ak382 ak383 ak384 ak385 || クリスマス・キャロル|A Christmas Carol|ak306 ak382 ak383 ak384 ak385
孫子|The Art of War|ak393 ak331 ak377 || ユークリッド原論|Elements|ak393 ak377
モルモン書|Book of Mormon|ak297 ak377 ak376 ak382 ak383 ak384 || ブリタニカ百科事典|Encyclopædia Britannica|ak297 ak306 ak377 ak382 ak383
動物農場|Animal Farm|ak394 ak395 ak306 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 || ギネス世界記録|Guinness World Records|ak306 ak377 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391
紅楼夢|Dream of the Red Chamber|ak331 ak382 ak383 || 若きウェルテルの悩み|The Sorrows of Young Werther|ak320 ak382 ak383
アンナ・カレーニナ|Anna Karenina|ak327 ak382 ak383 ak384 ak385 || エヴゲーニイ・オネーギン|Eugene Onegin|ak327 ak382 ak383 ak384
罪と罰|Crime and Punishment|ak396 ak381 ak327 ak382 ak383 ak384 ak385 || カラマーゾフの兄弟|The Brothers Karamazov|ak381 ak327 ak382 ak383 ak384 ak385 ak386
人魚姫|The Little Mermaid|ak397 ak382 ak383 ak384 || みにくいアヒルの子|The Ugly Duckling|ak401 ak397 ak382 ak383 ak384 ak385
我が闘争|Mein Kampf|ak399 ak320 ak382 ak383 ak384 ak385 ak386 ak387 ak388 || シッダールタ|Siddhartha|ak320 ak382 ak383 ak384 ak385 ak386 ak387 ak388
君主論|The Prince|ak400 ak298 ak382 || 国富論|The Wealth of Nations|ak400 ak306 ak382 ak383
高慢と偏見|Pride and Prejudice|ak288 ak306 ak382 ak383 ak384 || 嵐が丘|Wuthering Heights|ak288 ak406 ak306 ak382 ak383 ak384 ak385
カレワラ|Kalevala|ak378 ak327 ak382 ak383 ak384 || 白痴|The Idiot|ak327 ak382 ak383 ak384 ak385
レ・ミゼラブル|Les Misérables|ak292 ak319 ak382 ak383 ak384 ak385 || ボヴァリー夫人|Madame Bovary|ak319 ak382 ak383 ak384 ak385
白雪姫|Snow White|ak401 ak320 ak382 ak383 ak384 || ヘンゼルとグレーテル|Hansel and Gretel|ak401 ak382 ak383 ak384
老子道徳経|Tao Te Ching|ak377 ak376 || リヴァイアサン|Leviathan|ak306 ak377 ak382
老人と海|The Old Man and the Sea|ak297 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391 || ライ麦畑でつかまえて|The Catcher in the Rye|ak402 ak297 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391
白鯨|Moby-Dick|ak266 ak297 ak382 ak383 ak384 ak385 || 大鴉|The Raven|ak297 ak382 ak383 ak384 ak385
ピノッキオの冒険|The Adventures of Pinocchio|ak266 ak380 ak298 ak382 ak383 ak384 ak385 ak386 || 宝島|Treasure Island|ak266 ak306 ak382 ak383 ak384 ak385 ak386
種の起源|On the Origin of Species|ak393 ak306 ak377 ak382 ak383 ak384 ak385 || 大いなる遺産|Great Expectations|ak402 ak306 ak382 ak383 ak384 ak385
ダ・ヴィンチ・コード|The Da Vinci Code|ak396 ak403 ak293 ak297 ak306 ak382 ak383 ak389 ak390 ak391 ak299 ak300 ak404 ak262 || 天使と悪魔|Angels & Demons|ak278 ak396 ak282 ak293 ak313 ak297 ak306 ak389 ak390 ak391 ak299 ak300 ak404 ak262
ガリヴァー旅行記|Gulliver's Travels|ak259 ak306 ak382 ak383 || 鏡の国のアリス|Through the Looking-Glass|ak259 ak306 ak382 ak383 ak384 ak385
変身|The Metamorphosis|ak405 ak382 ak383 ak384 ak385 ak386 ak387 ak388 || 審判|The Trial|ak394 ak320 ak405 ak382 ak383 ak384 ak385 ak386 ak387 ak388
シャーロットのおくりもの|Charlotte's Web|ak259 ak401 ak380 ak297 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391 || 誰がために鐘は鳴る|For Whom the Bell Tolls|ak297 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390
ユリシーズ|Ulysses|ak402 ak399 ak297 ak306 ak319 ak382 ak383 ak384 ak385 ak386 ak387 ak388 || 二十日鼠と人間|Of Mice and Men|ak297 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389
オリバー・ツイスト|Oliver Twist|ak402 ak306 ak382 ak383 ak384 || ジェーン・エア|Jane Eyre|ak402 ak406 ak306 ak382 ak383 ak384 ak385
ドリアン・グレイの肖像|The Picture of Dorian Gray|ak306 ak382 ak383 ak384 ak385 ak386 ak387 || ドラキュラ|Dracula|ak282 ak288 ak406 ak306 ak382 ak383 ak384 ak385 ak386 ak387
西遊記|Journey to the West|ak259 ak266 ak331 ak382 || 水滸伝|Water Margin|ak292 ak266 ak331
巨匠とマルガリータ|The Master and Margarita|ak327 ak382 ak383 ak384 ak385 ak386 ak387 ak388 || ジャングル・ブック|The Jungle Book|ak306 ak382 ak383 ak384 ak385 ak386 ak387
ゴドーを待ちながら|Waiting for Godot|ak319 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391 || ペスト|The Plague|ak319 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390
ノートルダム・ド・パリ|The Hunchback of Notre Dame|ak292 ak406 ak319 ak382 ak383 ak384 || ゴリオ爺さん|Père Goriot|ak292 ak319 ak382 ak383 ak384
すばらしい新世界|Brave New World|ak278 ak394 ak381 ak306 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 || インド憲法|Constitution of India|ak377 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390
失楽園|Paradise Lost|ak306 ak382 || 二都物語|A Tale of Two Cities|ak292 ak306 ak382 ak383 ak384 ak385
法句経|Dhammapada|ak377 ak376 || 百科全書|Encyclopédie|ak319 ak377 ak382 ak383
アンクル・トムの小屋|Uncle Tom's Cabin|ak297 ak382 ak383 ak384 ak385 || ディダケー|Didache|ak382 ak383 ak384 ak385
アラバマ物語|To Kill a Mockingbird|ak402 ak297 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391 ak299 || シルマリルの物語|The Silmarillion|ak259 ak306 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391 ak299 ak300
オズの魔法使い|The Wonderful Wizard of Oz|ak259 ak297 ak382 ak383 ak384 ak385 ak386 ak387 || 怒りの葡萄|The Grapes of Wrath|ak292 ak297 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389
ラプンツェル|Rapunzel|ak401 ak382 ak383 ak384 || 雪の女王|The Snow Queen|ak401 ak397 ak382 ak383 ak384 ak385
薔薇の名前|The Name of the Rose|ak396 ak292 ak293 ak298 ak382 ak383 ak384 ak387 ak388 ak389 ak390 ak391 ak299 ak300 || 悪魔の詩|The Satanic Verses|ak306 ak382 ak383 ak384 ak385 ak386 ak387 ak388 ak389 ak390 ak391 ak299 ak300 ak404
カンディード|Candide|ak402 ak319 ak382 ak383 || 純粋理性批判|Critique of Pure Reason|ak400 ak320 ak377 ak382 ak383
七王国の玉座|A Game of Thrones|ak259 ak297 ak382 ak383 ak384 ak385 ak386 ak389 ak390 ak391 ak299 ak300 ak404 ak262 || 君のためなら千回でも|The Kite Runner|ak297 ak382 ak383 ak384 ak385 ak386 ak387 ak389 ak390 ak391 ak299 ak300 ak404 ak262
緋色の研究|A Study in Scarlet|ak396 ak403 ak313 ak297 ak306 ak382 ak383 ak384 ak385 ak386 || ホーキング、宇宙を語る|A Brief History of Time|ak400 ak306 ak382 ak383 ak384 ak385 ak386 ak388 ak389 ak390 ak391 ak299 ak300 ak404`,
    22: `
ヴァイオリン|violin|ak407 ak408 ak409 ak410 ak411 || コントラバス|double bass|ak407 ak408 ak420 ak409 ak410 ak411
アコーディオン|accordion|ak412 ak409 ak413 || メロトロン|Mellotron|ak412 ak414 ak409
サクソフォーン|saxophone|ak418 ak419 ak420 ak409 ak421 ak422 ak423 ak424 || クラリネット|clarinet|ak418 ak419 ak408 ak420 ak409 ak421 ak422 ak423 ak424 ak425
パイプオルガン|pipe organ|ak412 ak408 ak426 ak421 ak422 ak423 ak427 ak413 ak428 ak429 || 鍵盤ハーモニカ|melodica|ak412 ak419 ak421 ak422 ak423 ak413
ヴィオラ|viola|ak407 ak408 ak410 ak411 || グスレ|lahuta|ak407 ak410 ak411
チェンバロ|harpsichord|ak407 ak412 ak426 ak410 ak430 ak431 ak413 || リュート|lute|ak407 ak426 ak410 ak430 ak431
トロンボーン|trombone|ak432 ak419 ak408 ak420 ak409 ak421 ak433 || ホルン|French horn|ak432 ak419 ak408 ak420 ak421 ak433
オーボエ|oboe|ak418 ak419 ak408 ak420 ak421 ak422 ak423 ak428 || イングリッシュホルン|cor anglais|ak418 ak419 ak408 ak420 ak421 ak422 ak423 ak428 ak425
エレキギター|electric guitar|ak407 ak414 ak409 ak410 ak430 ak431 ak434 ak435 ak436 || ギブソン・レスポール|Gibson Les Paul|ak415 ak407 ak414 ak410 ak430 ak431 ak434 ak435
ベース・ギター|bass guitar|ak415 ak407 ak410 ak430 ak431 ak434 ak437 ak438 || リラ|lyre|ak415 ak407 ak410 ak430 ak431
シロフォン|xylophone|ak415 ak408 ak420 ak416 || スレイベル|sleigh bells|ak415 ak408 ak420 ak416 ak417
マンドリン|mandolin|ak407 ak410 ak430 ak431 || バンジョー|banjo|ak407 ak409 ak410 ak430 ak431
チューバ|tuba|ak432 ak419 ak408 ak420 ak421 ak433 ak437 || ユーフォニアム|euphonium|ak432 ak419 ak420 ak421 ak433 ak437
ドラムセット|drum kit|ak415 ak420 ak409 ak416 || ボンゴ|bongo drum|ak415 ak420 ak409
シンセサイザー|synthesizer|ak412 ak414 ak409 ak442 ak443 || ミュージックシーケンサー|music sequencer|ak414 ak442 ak443
口琴|Jew's harp|ak415 ak407 ak410 ak430 || サズ|bağlama|ak415 ak407 ak410 ak430 ak431
ファゴット|bassoon|ak418 ak419 ak408 ak420 ak421 ak422 ak423 ak428 || ドゥドゥク|duduk|ak418 ak419 ak421 ak422 ak423 ak428
ウクレレ|ukulele|ak407 ak409 ak410 ak430 ak431 || アコースティックギター|acoustic guitar|ak407 ak409 ak410 ak430 ak431 ak434 ak451
ティンパニ|timpani|ak415 ak408 ak420 ak416 || マリンバ|marimba|ak415 ak408 ak420
ブブゼラ|vuvuzela|ak432 ak421 ak433 || アルプホルン|alphorn|ak432 ak419 ak421 ak433
音叉|tuning fork|ak415 ak416 || バウロン|bodhrán|ak415 ak416 ak454
ウード|oud|ak407 ak426 ak410 ak430 ak431 || スピネット|spinet|ak407 ak412 ak426 ak410 ak430 ak431 ak413
シタール|sitar|ak407 ak410 ak430 ak431 ak445 || 箏|koto|ak407 ak447 ak410 ak430 ak431
リードオルガン|reed organ|ak412 ak421 ak413 ak429 || ハモンドオルガン|Hammond organ|ak412 ak414 ak413 ak429
タブラ|tabla|ak415 ak445 || オルゴール|music box|ak415 ak430
リコーダー|recorder|ak418 ak419 ak426 ak421 ak422 ak427 || オカリナ|ocarina|ak418 ak419 ak421 ak422 ak427
ピッコロ|piccolo|ak418 ak419 ak408 ak420 ak421 ak422 ak427 ak446 || パンパイプ|pan flute|ak418 ak419 ak421 ak422 ak427
ディジュリドゥ|didgeridoo|ak432 ak421 ak433 || スーザフォン|sousaphone|ak432 ak419 ak420 ak421 ak433
ホイッスル|whistle|ak418 ak421 ak422 ak427 || バーンスリー|bansuri|ak418 ak421 ak422 ak427 ak446 ak445
トライアングル|triangle|ak415 ak408 ak420 ak416 || スネアドラム|snare drum|ak415 ak408 ak420 ak409 ak416 ak450
クラヴィコード|clavichord|ak407 ak412 ak426 ak410 ak416 ak413 || ハーディ・ガーディ|hurdy-gurdy|ak407 ak412 ak426 ak410 ak411
コルネット|cornet|ak432 ak419 ak408 ak420 || フリューゲルホルン|flugelhorn|ak432 ak419 ak420 ak409 ak421 ak433
三味線|shamisen|ak407 ak447 ak448 ak449 || 尺八|shakuhachi|ak418 ak419 ak447 ak421 ak422 ak427 ak449
ドンブラ|dombra|ak415 ak407 ak410 ak430 ak431 || ラバーブ|rebab|ak415 ak407 ak410 ak430 ak431 ak411
カリヨン|carillon|ak415 ak412 ak416 ak413 || チェレスタ|celesta|ak415 ak412 ak408 ak420 ak416 ak413
バスドラム|bass drum|ak415 ak408 ak420 ak409 ak416 ak450 || ビブラフォン|vibraphone|ak415 ak408 ak420 ak409
マラカス|maraca|ak415 ak420 ak416 ak452 || シストラム|sistrum|ak415 ak416 ak452
ヴィオラ・ダ・ガンバ|viola da gamba|ak407 ak426 ak410 ak411 || 馬頭琴|morin khuur|ak407 ak410 ak411
クラシックギター|classical guitar|ak407 ak410 ak430 ak431 ak434 ak451 || バンドゥーラ|bandura|ak415 ak407 ak410 ak430 ak431
ズルナ|zurna|ak418 ak419 ak421 ak422 ak423 ak428 || アウロス|aulos|ak418 ak421 ak422 ak423 ak428
二胡|erhu|ak407 ak410 ak411 ak453 || サーランギー|sarangi|ak407 ak410 ak411 ak445
琵琶|pipa|ak415 ak407 ak410 ak430 ak431 || 古琴|guqin|ak415 ak407 ak410 ak430 ak431 ak453
キタラ|kithara|ak407 ak426 || テオルボ|theorbo|ak407 ak426 ak410 ak430 ak431
ショファー|shofar|ak432 ak421 ak433 || セルパン|serpent|ak432 ak419 ak426 ak421 ak433
ジャンベ|djembe|ak415 ak409 ak416 ak450 || カホン|cajón|ak415 ak409 ak416
手回しオルガン|barrel organ|ak418 ak421 ak422 ak427 || ティン・ホイッスル|tin whistle|ak418 ak419 ak421 ak422 ak427
ツィンバロム|cimbalom|ak407 ak408 ak416 || グロッケンシュピール|glockenspiel|ak415 ak408 ak420 ak416
ヴィーナ|veena|ak407 ak445 || サロード|sarod|ak407 ak410 ak430 ak431 ak445
コントラファゴット|contrabassoon|ak418 ak419 ak408 ak420 ak421 ak422 ak423 ak428 || シェーナイ|shehnai|ak418 ak421 ak422 ak423 ak428
サントゥール|santur|ak415 ak407 ak410 ak416 || カンテレ|kantele|ak415 ak407 ak410 ak430 ak431
カリンバ|kalimba|ak415 ak430 || カーヌーン|qanun|ak415 ak407 ak410 ak430 ak431
コンガ|conga|ak415 ak420 ak409 ak416 || ラチェット|ratchet|ak415 ak408 ak420 ak416
号鐘|ship's bell|ak415 ak416 ak417 || ダラブッカ|goblet drum|ak415 ak416
笙|shō|ak419 ak447 || 和太鼓|taiko|ak415 ak447 ak416 ak450
ダフ|daf|ak415 ak416 ak454 || バラフォン|balafon|ak415 ak416
アンクルン|angklung|ak415 ak416 ak452 || ハングドラム|Hang|ak415 ak416 ak450
ナーイ|ney|ak418 ak421 ak422 ak427 || イリアン・パイプス|uilleann pipes|ak418 ak421 ak422 ak423 ak428 ak441
オルガン|organ|ak412 ak413 ak429 || 自動ピアノ|player piano|ak412 ak413 ak455
ビューグル|bugle|ak432 ak421 ak433 || アルトサクソフォーン|alto saxophone|ak418 ak419 ak420 ak409 ak421 ak422 ak423 ak424
ムリダンガム|mridangam|ak415 ak445 || タール|tar|ak415 ak407 ak410 ak430 ak431`,
    23: `
マイケル・ジャクソン|Michael Jackson|ak456 ak457 ak458 ak459 ak460 ak461 ak462 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || ジミ・ヘンドリックス|Jimi Hendrix|ak456 ak458 ak459 ak460 ak461 ak462 ak463 ak468 ak469 ak470 ak471 ak472 ak473 ak474
孔子|Confucius|ak476 ak475 ak477 || 釈迦|The Buddha|ak476 ak475
カール・マルクス|Karl Marx|ak476 ak478 ak479 ak475 ak480 ak481 ak482 ak483 ak461 ak462 ak463 ak464 ak465 || フリードリヒ・エンゲルス|Friedrich Engels|ak476 ak475 ak480 ak481 ak482 ak502 ak483 ak461 ak462 ak463 ak464 ak465
レオナルド・ダ・ヴィンチ|Leonardo da Vinci|ak476 ak456 ak484 ak457 ak485 ak486 ak487 ak492 ak493 ak494 ak495 ak496 ak461 ak462 || ニコラウス・コペルニクス|Nicolaus Copernicus|ak476 ak479 ak484 ak475 ak485 ak486 ak487 ak525 ak530 ak490 ak504 ak482 ak461 ak462
ロナルド・レーガン|Ronald Reagan|ak478 ak497 ak498 ak499 ak500 ak501 ak460 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || フランク・シナトラ|Frank Sinatra|ak497 ak498 ak458 ak501 ak521 ak523 ak460 ak465 ak466 ak467 ak468 ak469 ak470 ak471
アイザック・ニュートン|Isaac Newton|ak475 ak486 ak502 ak461 ak462 ak463 || ジョン・ロック|John Locke|ak476 ak478 ak475 ak525 ak502 ak461 ak462 ak463
プラトン|Plato|ak476 ak479 ak475 || 李白|Li Bai|ak476 ak479 ak475 ak533
エイブラハム・リンカーン|Abraham Lincoln|ak476 ak478 ak500 ak503 ak460 ak461 ak462 ak463 ak464 ak465 || ラザフォード・ヘイズ|Rutherford B. Hayes|ak478 ak500 ak503 ak460 ak461 ak462 ak463 ak464 ak465
ネルソン・マンデラ|Nelson Mandela|ak478 ak499 ak503 ak504 ak505 ak461 ak462 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || リチャード・ニクソン|Richard Nixon|ak476 ak478 ak503 ak504 ak460 ak461 ak462 ak465 ak466 ak467 ak468 ak469 ak470 ak471
ウラジーミル・レーニン|Vladimir Lenin|ak478 ak506 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || ウィンストン・チャーチル|Winston Churchill|ak478 ak481 ak502 ak461 ak462 ak463 ak464 ak465 ak466 ak467
マハトマ・ガンディー|Mahatma Gandhi|ak476 ak478 ak475 ak480 ak503 ak504 ak507 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || バートランド・ラッセル|Bertrand Russell|ak476 ak478 ak514 ak475 ak480 ak486 ak507 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ナポレオン・ボナパルト|Napoleon Bonaparte|ak478 ak509 ak461 ak462 ak463 ak464 || ジョゼフ・フーリエ|Joseph Fourier|ak486 ak509 ak461 ak462 ak463 ak464
レフ・トルストイ|Leo Tolstoy|ak476 ak479 ak475 ak510 ak511 ak507 ak506 ak461 ak462 ak463 ak464 ak465 || イワン・ツルゲーネフ|Ivan Turgenev|ak476 ak479 ak510 ak530 ak511 ak506 ak461 ak462 ak463 ak464 ak465
チャールズ・ダーウィン|Charles Darwin|ak476 ak475 ak512 ak493 ak502 ak461 ak462 ak463 ak464 ak465 || チャールズ・ディケンズ|Charles Dickens|ak476 ak480 ak510 ak511 ak493 ak502 ak461 ak462 ak463 ak464 ak465
ヨシフ・スターリン|Joseph Stalin|ak478 ak506 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || ウォレン・ハーディング|Warren G. Harding|ak478 ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ソクラテス|Socrates|ak476 ak475 ak477 || 老子|Laozi|ak476 ak475
ジョージ・ワシントン|George Washington|ak476 ak478 ak489 ak460 ak502 ak461 ak462 ak463 ak464 || トマス・ペイン|Thomas Paine|ak476 ak478 ak475 ak460 ak509 ak502 ak461 ak462 ak463 ak464
ホメーロス|Homer|ak476 ak479 || ウェルギリウス|Virgil|ak476 ak479 ak528
ダンテ・アリギエーリ|Dante Alighieri|ak476 ak478 ak479 ak475 ak513 ak461 || イブン・ハルドゥーン|Ibn Khaldun|ak476 ak478 ak479 ak475 ak481 ak505 ak482 ak513 ak461
ガリレオ・ガリレイ|Galileo Galilei|ak478 ak514 ak475 ak486 ak487 ak489 ak490 ak491 ak461 ak462 || アルキメデス|Archimedes|ak475 ak486 ak487 ak489 ak490 ak491
ヴィクトル・ユーゴー|Victor Hugo|ak476 ak478 ak479 ak510 ak511 ak515 ak516 ak496 ak509 ak461 ak462 ak463 ak464 ak465 || ジュール・ヴェルヌ|Jules Verne|ak476 ak479 ak510 ak511 ak509 ak461 ak462 ak463 ak464 ak465
パブロ・ピカソ|Pablo Picasso|ak476 ak479 ak484 ak498 ak499 ak488 ak515 ak462 ak463 ak464 ak465 ak466 ak467 ak468 || チャールズ・チャップリン|Charlie Chaplin|ak476 ak497 ak456 ak498 ak499 ak457 ak520 ak462 ak463 ak464 ak465 ak466 ak467 ak468
ヴォルテール|Voltaire|ak476 ak479 ak475 ak481 ak511 ak507 ak505 ak509 ak461 ak462 ak463 || ドゥニ・ディドロ|Denis Diderot|ak476 ak479 ak475 ak510 ak481 ak530 ak511 ak507 ak534 ak509 ak461 ak462 ak463
ルネ・デカルト|René Descartes|ak476 ak475 ak524 ak486 ak487 ak490 ak509 ak461 ak462 ak463 || ブレーズ・パスカル|Blaise Pascal|ak476 ak475 ak486 ak487 ak513 ak509 ak461 ak462 ak463
トーマス・エジソン|Thomas Edison|ak499 ak520 ak486 ak487 ak489 ak523 ak491 ak460 ak461 ak462 ak463 ak464 ak465 ak466 || ニコラ・テスラ|Nikola Tesla|ak487 ak491 ak460 ak526 ak536 ak461 ak462 ak463 ak464 ak465 ak466
イマヌエル・カント|Immanuel Kant|ak476 ak514 ak475 ak486 ak487 ak483 ak461 ak462 ak463 ak464 || ダフィット・ヒルベルト|David Hilbert|ak514 ak475 ak486 ak487 ak483 ak461 ak462 ak463 ak464 ak465 ak466 ak467
フリードリヒ・ニーチェ|Friedrich Nietzsche|ak476 ak479 ak456 ak475 ak511 ak483 ak461 ak462 ak463 ak464 ak465 ak466 || ハインリヒ・ハイネ|Heinrich Heine|ak476 ak479 ak456 ak480 ak511 ak504 ak507 ak534 ak483 ak461 ak462 ak463 ak464 ak465
ジークムント・フロイト|Sigmund Freud|ak525 ak507 ak483 ak526 ak527 ak461 ak462 ak463 ak464 ak465 ak466 || グスタフ・マーラー|Gustav Mahler|ak456 ak539 ak526 ak527 ak461 ak462 ak463 ak464 ak465 ak466 ak467
マーク・トウェイン|Mark Twain|ak476 ak480 ak510 ak477 ak505 ak460 ak461 ak462 ak463 ak464 ak465 ak466 || ウォルト・ホイットマン|Walt Whitman|ak476 ak479 ak480 ak510 ak477 ak507 ak460 ak461 ak462 ak463 ak464 ak465
ミゲル・デ・セルバンテス|Miguel de Cervantes|ak476 ak479 ak510 ak511 ak461 ak462 || ジョナサン・スウィフト|Jonathan Swift|ak476 ak479 ak475 ak510 ak507 ak461 ak462 ak463
アウグストゥス|Augustus|ak478 ak524 ak529 ak528 || ネロ|Nero|ak478 ak479 ak457 ak524 ak528
マリリン・モンロー|Marilyn Monroe|ak497 ak498 ak457 ak458 ak523 ak505 ak460 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || ジュディ・ガーランド|Judy Garland|ak497 ak498 ak457 ak458 ak501 ak522 ak460 ak466 ak467 ak468 ak469 ak470 ak471 ak472
フランツ・カフカ|Franz Kafka|ak476 ak479 ak510 ak530 ak503 ak504 ak527 ak462 ak463 ak464 ak465 ak466 ak467 ak468 || ライナー・マリア・リルケ|Rainer Maria Rilke|ak476 ak479 ak510 ak530 ak511 ak527 ak531 ak461 ak462 ak463 ak464 ak465 ak466 ak467
アントン・チェーホフ|Anton Chekhov|ak476 ak480 ak525 ak511 ak506 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || マクシム・ゴーリキー|Maxim Gorky|ak476 ak478 ak479 ak480 ak510 ak511 ak505 ak461 ak462 ak463 ak464 ak465 ak466 ak467
フランシスコ|Pope Francis|ak476 ak478 ak514 ak498 ak475 ak505 ak532 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || マリオ・バルガス・リョサ|Mario Vargas Llosa|ak476 ak478 ak514 ak475 ak480 ak520 ak510 ak467 ak468 ak469 ak470 ak471 ak472 ak473
毛沢東|Mao Zedong|ak476 ak478 ak479 ak475 ak533 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || ルーホッラー・ホメイニー|Ruhollah Khomeini|ak478 ak479 ak475 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470
ジャン＝ジャック・ルソー|Jean-Jacques Rousseau|ak476 ak456 ak475 ak510 ak511 ak493 ak507 ak505 ak461 ak462 ak463 || リヒャルト・ワーグナー|Richard Wagner|ak476 ak479 ak456 ak539 ak540 ak507 ak505 ak461 ak462 ak463 ak464 ak465
スティーブ・ジョブズ|Steve Jobs|ak523 ak491 ak460 ak461 ak462 ak463 ak464 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || モハメド・アリ|Muhammad Ali|ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak468 ak469 ak470 ak471 ak472 ak473 ak474
ニッコロ・マキャヴェッリ|Niccolò Machiavelli|ak476 ak478 ak479 ak475 ak485 ak481 ak530 ak511 ak461 ak462 || ジェフリー・チョーサー|Geoffrey Chaucer|ak476 ak478 ak479 ak475 ak530 ak502 ak461
アウグスティヌス|Augustine of Hippo|ak476 ak479 ak475 ak481 ak505 ak513 ak528 || ホラティウス|Horace|ak476 ak479 ak475 ak528
モリエール|Molière|ak476 ak497 ak479 ak522 ak511 ak509 ak461 ak462 ak463 || ギ・ド・モーパッサン|Guy de Maupassant|ak476 ak479 ak480 ak510 ak511 ak509 ak461 ak462 ak463 ak464 ak465 ak466
アダム・スミス|Adam Smith|ak476 ak514 ak475 ak482 ak502 ak461 ak462 ak463 ak464 || デイヴィッド・ヒューム|David Hume|ak476 ak475 ak481 ak507 ak482 ak502 ak461 ak462 ak463
チェ・ゲバラ|Che Guevara|ak525 ak532 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || ヤーセル・アラファート|Yasser Arafat|ak478 ak489 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 ak471 ak472
トーマス・ジェファーソン|Thomas Jefferson|ak476 ak478 ak475 ak485 ak515 ak503 ak491 ak477 ak495 ak460 ak461 ak462 ak463 ak464 || ジェームズ・マディスン|James Madison|ak476 ak478 ak475 ak485 ak503 ak460 ak461 ak462 ak463 ak464
エドガー・アラン・ポー|Edgar Allan Poe|ak476 ak479 ak510 ak507 ak534 ak460 ak461 ak462 ak463 ak464 ak465 || ハーマン・メルヴィル|Herman Melville|ak476 ak479 ak510 ak477 ak507 ak534 ak460 ak461 ak462 ak463 ak464 ak465
オスカー・ワイルド|Oscar Wilde|ak476 ak479 ak499 ak510 ak511 ak507 ak509 ak535 ak461 ak462 ak463 ak464 ak465 ak466 || エミール・ゾラ|Émile Zola|ak476 ak479 ak480 ak510 ak511 ak507 ak517 ak509 ak461 ak462 ak463 ak464 ak465 ak466
シャルル・ド・ゴール|Charles de Gaulle|ak478 ak500 ak509 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || ホー・チ・ミン|Ho Chi Minh|ak478 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469
ニール・アームストロング|Neil Armstrong|ak514 ak460 ak461 ak462 ak463 ak464 ak465 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || エルヴィス・プレスリー|Elvis Presley|ak458 ak460 ak461 ak462 ak463 ak464 ak465 ak467 ak468 ak469 ak470 ak471 ak472 ak473
ソポクレス|Sophocles|ak476 ak478 ak475 ak511 || ピタゴラス|Pythagoras|ak476 ak478 ak475 ak486
ルイ・パスツール|Louis Pasteur|ak514 ak492 ak493 ak509 ak461 ak462 ak463 ak464 ak465 || マイケル・ファラデー|Michael Faraday|ak476 ak514 ak487 ak491 ak492 ak502 ak461 ak462 ak463 ak464 ak465
マルコ・ポーロ|Marco Polo|ak476 ak485 ak512 ak537 ak461 || イブン・バットゥータ|Ibn Battuta|ak476 ak512 ak461
ジョージ・オーウェル|George Orwell|ak476 ak502 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || アガサ・クリスティ|Agatha Christie|ak476 ak510 ak502 ak93 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469
チンギス・カン|Genghis Khan|ak538 ak461 || アクバル|Akbar|ak538 ak461 ak462
マーガレット・サッチャー|Margaret Thatcher|ak478 ak492 ak505 ak502 ak93 ak461 ak462 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || フィデル・カストロ|Fidel Castro|ak478 ak498 ak480 ak503 ak504 ak461 ak462 ak466 ak467 ak468 ak469 ak470 ak471 ak472
ジェイムズ・ジョイス|James Joyce|ak476 ak479 ak480 ak510 ak477 ak534 ak509 ak462 ak463 ak464 ak465 ak466 ak467 ak468 || アナトール・フランス|Anatole France|ak476 ak479 ak480 ak510 ak534 ak509 ak461 ak462 ak463 ak464 ak465 ak466
トマス・アクィナス|Thomas Aquinas|ak476 ak514 ak475 ak513 ak461 || デジデリウス・エラスムス|Erasmus|ak476 ak514 ak475 ak530 ak507 ak513 ak461 ak462
ユーリイ・ガガーリン|Yuri Gagarin|ak478 ak500 ak512 ak506 ak461 ak462 ak463 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || ボリス・エリツィン|Boris Yeltsin|ak478 ak489 ak506 ak461 ak462 ak463 ak464 ak467 ak468 ak469 ak470 ak471 ak472 ak473
ヘンリー・フォード|Henry Ford|ak476 ak478 ak480 ak489 ak491 ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || ハーバート・フーヴァー|Herbert Hoover|ak476 ak478 ak489 ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak467
アルベール・カミュ|Albert Camus|ak476 ak497 ak479 ak475 ak480 ak510 ak511 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || ジョゼ・サラマーゴ|José Saramago|ak476 ak479 ak499 ak480 ak510 ak530 ak511 ak466 ak467 ak468 ak469 ak470 ak471 ak472
スティーヴン・ホーキング|Stephen Hawking|ak476 ak502 ak461 ak462 ak463 ak464 ak465 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || ウゴ・チャベス|Hugo Chávez|ak478 ak500 ak461 ak462 ak463 ak464 ak465 ak468 ak469 ak470 ak471 ak472 ak473 ak474
オウィディウス|Ovid|ak479 ak528 || ティトゥス・リウィウス|Titus Livius|ak476 ak479 ak481 ak528
エウクレイデス|Euclid|ak476 ak486 ak490 || ブラーマグプタ|Brahmagupta|ak486 ak490
マレーネ・ディートリッヒ|Marlene Dietrich|ak497 ak498 ak457 ak458 ak501 ak522 ak505 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || キャサリン・ヘプバーン|Katharine Hepburn|ak497 ak498 ak501 ak522 ak505 ak460 ak93 ak464 ak465 ak466 ak467 ak468 ak469 ak470
ジャン＝ポール・サルトル|Jean-Paul Sartre|ak476 ak499 ak475 ak510 ak511 ak507 ak534 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || アイン・ランド|Ayn Rand|ak476 ak499 ak475 ak480 ak510 ak511 ak507 ak464 ak465 ak466 ak467 ak468 ak469 ak470
ミハイル・ゴルバチョフ|Mikhail Gorbachev|ak478 ak498 ak503 ak504 ak482 ak506 ak461 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || コフィー・アナン|Kofi Annan|ak478 ak485 ak482 ak461 ak462 ak463 ak464 ak467 ak468 ak469 ak470 ak471 ak472 ak473
松尾芭蕉|Matsuo Bashō|ak479 ak484 ak541 ak461 ak462 ak463 || ジョン・ミルトン|John Milton|ak479 ak502 ak461 ak462 ak463
フリーダ・カーロ|Frida Kahlo|ak484 ak93 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || スカルノ|Sukarno|ak478 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470
ジミー・カーター|Jimmy Carter|ak476 ak478 ak485 ak510 ak489 ak505 ak460 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || アイザック・アシモフ|Isaac Asimov|ak476 ak514 ak499 ak480 ak510 ak505 ak460 ak466 ak467 ak468 ak469 ak470 ak471 ak472
始皇帝|Qin Shi Huang|ak478 ak538 ak529 || ダビデ|David|ak479 ak538 ak529
フレデリック・ショパン|Frédéric Chopin|ak456 ak457 ak540 ak509 ak506 ak461 ak462 ak463 ak464 ak465 || クロード・ドビュッシー|Claude Debussy|ak456 ak540 ak509 ak461 ak462 ak463 ak464 ak465 ak466 ak467
マザー・テレサ|Mother Teresa|ak457 ak542 ak508 ak93 ak461 ak462 ak463 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || インディラ・ガンディー|Indira Gandhi|ak476 ak478 ak508 ak544 ak93 ak461 ak462 ak465 ak466 ak467 ak468 ak469 ak470 ak471
ル・コルビュジエ|Le Corbusier|ak476 ak484 ak515 ak494 ak495 ak517 ak509 ak462 ak463 ak464 ak465 ak466 ak467 ak468 || アンリ・マティス|Henri Matisse|ak484 ak488 ak515 ak494 ak518 ak509 ak461 ak462 ak463 ak464 ak465 ak466 ak467
パウロ|Paul the Apostle|ak476 ak513 ak528 || アッシジのフランチェスコ|Francis of Assisi|ak476 ak479 ak513 ak461
セオドア・ルーズベルト|Theodore Roosevelt|ak476 ak478 ak481 ak504 ak512 ak507 ak505 ak460 ak461 ak462 ak463 ak464 ak465 ak466 || ウッドロウ・ウィルソン|Woodrow Wilson|ak476 ak478 ak514 ak481 ak503 ak504 ak477 ak460 ak461 ak462 ak463 ak464 ak465 ak466
ホルヘ・ルイス・ボルヘス|Jorge Luis Borges|ak476 ak479 ak499 ak530 ak507 ak534 ak532 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || ウラジーミル・ナボコフ|Vladimir Nabokov|ak476 ak514 ak479 ak499 ak480 ak510 ak530 ak463 ak464 ak465 ak466 ak467 ak468 ak469
ジャワハルラール・ネルー|Jawaharlal Nehru|ak476 ak478 ak505 ak508 ak544 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 || ヘレン・ケラー|Helen Keller|ak476 ak507 ak505 ak460 ak93 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468
サラ・ベルナール|Sarah Bernhardt|ak476 ak497 ak484 ak498 ak522 ak494 ak509 ak93 ak461 ak462 ak463 ak464 ak465 ak466 || クロード・モネ|Claude Monet|ak484 ak496 ak509 ak461 ak462 ak463 ak464 ak465 ak466
イブン・スィーナー|Avicenna|ak476 ak479 ak475 ak486 ak487 ak525 ak490 ak492 ak461 || ウマル・ハイヤーム|Omar Khayyám|ak476 ak479 ak475 ak457 ak486 ak487 ak490 ak461
ローザ・ルクセンブルク|Rosa Luxemburg|ak478 ak475 ak482 ak483 ak506 ak93 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || マックス・ヴェーバー|Max Weber|ak478 ak514 ak475 ak481 ak503 ak504 ak482 ak461 ak462 ak463 ak464 ak465 ak466 ak467
マルセル・プルースト|Marcel Proust|ak476 ak479 ak510 ak507 ak534 ak509 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || オクターヴ・ミルボー|Octave Mirbeau|ak476 ak480 ak510 ak511 ak507 ak534 ak509 ak461 ak462 ak463 ak464 ak465 ak466
アルフレッド・ノーベル|Alfred Nobel|ak491 ak492 ak517 ak545 ak461 ak462 ak463 ak464 ak465 ak466 || ロベルト・コッホ|Robert Koch|ak514 ak525 ak491 ak492 ak517 ak483 ak461 ak462 ak463 ak464 ak465 ak466
レオンハルト・オイラー|Leonhard Euler|ak476 ak514 ak486 ak487 ak525 ak490 ak491 ak483 ak506 ak461 ak462 ak463 || ヨハネス・ケプラー|Johannes Kepler|ak476 ak475 ak486 ak487 ak490 ak491 ak477 ak547 ak461 ak462 ak463
ロアール・アムンセン|Roald Amundsen|ak476 ak520 ak512 ak546 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || フランク・ロイド・ライト|Frank Lloyd Wright|ak476 ak495 ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak467
フランシスコ・デ・ゴヤ|Francisco Goya|ak484 ak488 ak515 ak518 ak519 ak461 ak462 ak463 ak464 || 葛飾北斎|Katsushika Hokusai|ak484 ak488 ak515 ak516 ak496 ak518 ak541 ak461 ak462 ak463 ak464
ニールス・ボーア|Niels Bohr|ak514 ak487 ak492 ak548 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 || アーネスト・ラザフォード|Ernest Rutherford|ak478 ak514 ak487 ak492 ak551 ak461 ak462 ak463 ak464 ak465 ak466 ak467
フランシス・ベーコン|Francis Bacon|ak476 ak478 ak475 ak481 ak503 ak504 ak502 ak461 ak462 || トマス・モア|Thomas More|ak476 ak478 ak479 ak475 ak485 ak510 ak481 ak504 ak513 ak502 ak461 ak462
レフ・トロツキー|Leon Trotsky|ak476 ak478 ak475 ak480 ak485 ak524 ak481 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || エマ・ゴールドマン|Emma Goldman|ak476 ak478 ak475 ak480 ak505 ak460 ak509 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ジョン・アダムズ|John Adams|ak476 ak478 ak485 ak503 ak460 ak461 ak462 ak463 ak464 || アンドルー・ジャクソン|Andrew Jackson|ak478 ak503 ak460 ak461 ak462 ak463 ak464
ジェームズ・クック|James Cook|ak512 ak502 ak461 ak462 ak463 ak464 || ウィリアム・ワーズワース|William Wordsworth|ak476 ak479 ak502 ak461 ak462 ak463 ak464
ヴァスコ・ダ・ガマ|Vasco da Gama|ak512 ak461 ak462 || エルナン・コルテス|Hernán Cortés|ak476 ak512 ak519 ak461 ak462
ジョン・レノン|John Lennon|ak476 ak497 ak479 ak456 ak498 ak457 ak520 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || ジョージ・ハリスン|George Harrison|ak497 ak479 ak456 ak498 ak457 ak520 ak458 ak468 ak469 ak470 ak471 ak472 ak473 ak474
マックス・プランク|Max Planck|ak514 ak475 ak487 ak483 ak461 ak462 ak463 ak464 ak465 ak466 || ドミトリ・メンデレーエフ|Dmitri Mendeleev|ak514 ak487 ak492 ak482 ak506 ak461 ak462 ak463 ak464 ak465 ak466
アーサー・コナン・ドイル|Arthur Conan Doyle|ak476 ak499 ak510 ak481 ak525 ak511 ak507 ak502 ak461 ak462 ak463 ak464 ak465 ak466 || ロマン・ロラン|Romain Rolland|ak476 ak457 ak510 ak481 ak511 ak477 ak507 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ヨハネス・グーテンベルク|Johannes Gutenberg|ak489 ak491 ak547 ak461 ak462 || ジャック・カルティエ|Jacques Cartier|ak478 ak491 ak512 ak509 ak461 ak462
ペレ|Pelé|ak478 ak497 ak456 ak498 ak457 ak549 ak461 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || クリント・イーストウッド|Clint Eastwood|ak476 ak478 ak497 ak456 ak498 ak499 ak457 ak467 ak468 ak469 ak470 ak471 ak472 ak473
ルイ・アームストロング|Louis Armstrong|ak476 ak497 ak498 ak457 ak458 ak539 ak459 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || ビング・クロスビー|Bing Crosby|ak476 ak497 ak456 ak498 ak499 ak457 ak458 ak464 ak465 ak466 ak467 ak468 ak469 ak470
アンディ・ウォーホル|Andy Warhol|ak484 ak499 ak520 ak521 ak488 ak523 ak515 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || 黒澤明|Akira Kurosawa|ak476 ak484 ak499 ak520 ak521 ak523 ak541 ak465 ak466 ak467 ak468 ak469 ak470 ak471
ジュゼッペ・ヴェルディ|Giuseppe Verdi|ak476 ak478 ak456 ak539 ak537 ak461 ak462 ak463 ak464 ak465 || ジャコモ・プッチーニ|Giacomo Puccini|ak478 ak456 ak539 ak537 ak461 ak462 ak463 ak464 ak465 ak466
シャルル・ボードレール|Charles Baudelaire|ak476 ak479 ak530 ak515 ak507 ak534 ak509 ak461 ak462 ak463 ak464 ak465 || オノレ・ド・バルザック|Honoré de Balzac|ak476 ak480 ak510 ak507 ak534 ak509 ak461 ak462 ak463 ak464 ak465
バールーフ・デ・スピノザ|Benedictus de Spinoza|ak475 ak513 ak550 ak461 ak462 ak463 || セーレン・キェルケゴール|Søren Kierkegaard|ak479 ak475 ak510 ak534 ak513 ak548 ak461 ak462 ak463 ak464 ak465
ヴィクトリア|Victoria|ak538 ak502 ak93 ak461 ak462 ak463 ak464 ak465 || シャーロット・ブロンテ|Charlotte Brontë|ak476 ak479 ak510 ak477 ak502 ak93 ak461 ak462 ak463 ak464 ak465
ヴァージニア・ウルフ|Virginia Woolf|ak476 ak510 ak507 ak505 ak534 ak502 ak93 ak462 ak463 ak464 ak465 ak466 ak467 ak468 || 魯迅|Lu Xun|ak476 ak479 ak510 ak530 ak507 ak534 ak533 ak462 ak463 ak464 ak465 ak466 ak467 ak468
シモン・ボリバル|Simón Bolívar|ak478 ak500 ak519 ak461 ak462 ak463 ak464 || ザカリー・テイラー|Zachary Taylor|ak478 ak500 ak460 ak461 ak462 ak463 ak464
カーリダーサ|Kalidasa|ak476 ak479 ak511 || エウリピデス|Euripides|ak476 ak479 ak475 ak511
ヒポクラテス|Hippocrates|ak475 ak525 || ガレノス|Galen|ak475 ak525 ak528
ディエゴ・マラドーナ|Diego Maradona|ak497 ak532 ak461 ak462 ak463 ak464 ak465 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || ボブ・マーリー|Bob Marley|ak456 ak458 ak461 ak462 ak463 ak464 ak465 ak468 ak469 ak470 ak471 ak472 ak473 ak474
リンドン・ジョンソン|Lyndon B. Johnson|ak478 ak477 ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || ゴルダ・メイア|Golda Meir|ak478 ak477 ak93 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469
ナギーブ・マフフーズ|Naguib Mahfouz|ak476 ak499 ak510 ak511 ak461 ak462 ak463 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || ジョン・スタインベック|John Steinbeck|ak476 ak499 ak510 ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470
フランツ・シューベルト|Franz Schubert|ak456 ak540 ak477 ak526 ak461 ak462 ak463 ak464 ak465 || ヨハネス・ブラームス|Johannes Brahms|ak456 ak539 ak540 ak483 ak461 ak462 ak463 ak464 ak465 ak466
エンリコ・フェルミ|Enrico Fermi|ak514 ak486 ak487 ak491 ak460 ak537 ak461 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || ポール・ディラック|Paul Dirac|ak486 ak487 ak489 ak477 ak551 ak502 ak461 ak464 ak465 ak466 ak467 ak468 ak469 ak470
黄現璠|Huang Xianfan|ak478 ak514 ak481 ak533 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || 蔣介石|Chiang Kai-shek|ak478 ak524 ak533 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468
サッダーム・フセイン|Saddam Hussein|ak476 ak478 ak524 ak510 ak461 ak462 ak463 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || アリー・ハーメネイー|Ali Khamenei|ak476 ak478 ak479 ak530 ak461 ak462 ak463 ak467 ak468 ak469 ak470 ak471 ak472 ak473
ヘンリック・イプセン|Henrik Ibsen|ak476 ak479 ak521 ak511 ak546 ak461 ak462 ak463 ak464 ak465 || クヌート・ハムスン|Knut Hamsun|ak476 ak479 ak510 ak511 ak546 ak461 ak462 ak463 ak464 ak465 ak466
ニキータ・フルシチョフ|Nikita Khrushchev|ak478 ak524 ak506 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || 金日成|Kim Il-sung|ak478 ak506 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 ak471
ディエゴ・ベラスケス|Diego Velázquez|ak484 ak488 ak519 ak461 ak462 ak463 || ポール・セザンヌ|Paul Cézanne|ak484 ak488 ak515 ak518 ak509 ak461 ak462 ak463 ak464 ak465 ak466
ブルース・リー|Bruce Lee|ak476 ak497 ak498 ak499 ak475 ak520 ak501 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || ショーン・コネリー|Sean Connery|ak476 ak497 ak498 ak499 ak520 ak501 ak522 ak467 ak468 ak469 ak470 ak471 ak472 ak473
アイソーポス|Aesop|ak476 ak475 || 孫武|Sun Tzu|ak476 ak475 ak524
パブロ・ネルーダ|Pablo Neruda|ak476 ak478 ak479 ak485 ak505 ak461 ak462 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || 鄧小平|Deng Xiaoping|ak478 ak480 ak485 ak533 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470
イングマール・ベルイマン|Ingmar Bergman|ak476 ak497 ak498 ak499 ak520 ak521 ak511 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || フェデリコ・フェリーニ|Federico Fellini|ak476 ak499 ak480 ak520 ak521 ak515 ak537 ak466 ak467 ak468 ak469 ak470 ak471 ak472
トーマス・マン|Thomas Mann|ak476 ak514 ak479 ak499 ak457 ak510 ak507 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || ジャック・ロンドン|Jack London|ak476 ak479 ak499 ak480 ak510 ak507 ak505 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ペトラルカ|Petrarch|ak476 ak479 ak475 ak530 ak505 ak461 || ハーフェズ|Hafez|ak476 ak479 ak461
安倍晋三|Shinzō Abe|ak478 ak541 ak461 ak462 ak463 ak464 ak465 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || ベーナズィール・ブットー|Benazir Bhutto|ak478 ak93 ak461 ak462 ak463 ak464 ak465 ak468 ak469 ak470 ak471 ak472 ak473 ak474
ヘルマン・ヘッセ|Hermann Hesse|ak476 ak479 ak484 ak475 ak510 ak516 ak483 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || ハリール・ジブラーン|Kahlil Gibran|ak476 ak479 ak484 ak475 ak542 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468
アブー・ヌワース|Abu Nuwas|ak476 ak479 ak461 || ザラスシュトラ|Zoroaster|ak476 ak479
ウィリアム・ブレイク|William Blake|ak476 ak479 ak484 ak475 ak488 ak515 ak494 ak513 ak518 ak502 ak461 ak462 ak463 ak464 || タラス・シェウチェンコ|Taras Shevchenko|ak476 ak479 ak484 ak475 ak488 ak511 ak506 ak461 ak462 ak463 ak464 ak465
クワメ・エンクルマ|Kwame Nkrumah|ak476 ak478 ak514 ak475 ak485 ak482 ak513 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || ダグ・ハマーショルド|Dag Hammarskjöld|ak476 ak478 ak479 ak475 ak485 ak482 ak545 ak464 ak465 ak466 ak467 ak468 ak469 ak470
プルタルコス|Plutarch|ak476 ak475 ak481 ak507 ak528 || クセノポン|Xenophon|ak476 ak475 ak524 ak481
ロビン・ウィリアムズ|Robin Williams|ak497 ak498 ak499 ak457 ak501 ak522 ak523 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || エリザベス・テイラー|Elizabeth Taylor|ak476 ak497 ak498 ak501 ak522 ak523 ak505 ak467 ak468 ak469 ak470 ak471 ak472 ak473
紫式部|Murasaki Shikibu|ak476 ak479 ak475 ak510 ak541 ak93 ak461 || フェルドウスィー|Ferdowsi|ak476 ak479 ak461
ジェームズ・ワット|James Watt|ak486 ak487 ak489 ak491 ak492 ak502 ak461 ak462 ak463 ak464 || エイダ・ラブレス|Ada Lovelace|ak476 ak479 ak486 ak530 ak489 ak491 ak502 ak93 ak461 ak462 ak463 ak464 ak465
カルビン・クーリッジ|Calvin Coolidge|ak478 ak503 ak504 ak505 ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || コンラート・アデナウアー|Konrad Adenauer|ak478 ak503 ak504 ak505 ak483 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ユリシーズ・グラント|Ulysses S. Grant|ak476 ak478 ak524 ak512 ak460 ak461 ak462 ak463 ak464 ak465 || アンドルー・ジョンソン|Andrew Johnson|ak478 ak500 ak460 ak461 ak462 ak463 ak464 ak465
トマス・ホッブズ|Thomas Hobbes|ak476 ak478 ak475 ak486 ak481 ak530 ak482 ak502 ak461 ak462 ak463 || アレキサンダー・ポープ|Alexander Pope|ak476 ak479 ak475 ak530 ak502 ak461 ak462 ak463
昭和天皇|Hirohito|ak485 ak524 ak538 ak541 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || エドモンド・ヒラリー|Edmund Hillary|ak485 ak512 ak505 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 ak471
ジェームズ・モンロー|James Monroe|ak476 ak478 ak485 ak503 ak460 ak461 ak462 ak463 ak464 || ジェームズ・ブキャナン|James Buchanan|ak478 ak485 ak503 ak460 ak461 ak462 ak463 ak464 ak465
マーロン・ブランド|Marlon Brando|ak476 ak497 ak498 ak501 ak521 ak522 ak460 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || グレース・ケリー|Grace Kelly|ak497 ak498 ak457 ak501 ak522 ak460 ak93 ak466 ak467 ak468 ak469 ak470 ak471 ak472
孫文|Sun Yat-sen|ak478 ak475 ak525 ak533 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || サルバドール・アジェンデ|Salvador Allende|ak478 ak525 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470
ヴィルヘルム・レントゲン|Wilhelm Röntgen|ak487 ak489 ak517 ak551 ak483 ak461 ak462 ak463 ak464 ak465 ak466 || グリエルモ・マルコーニ|Guglielmo Marconi|ak478 ak487 ak489 ak491 ak537 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ニコライ・ゴーゴリ|Nikolai Gogol|ak476 ak479 ak481 ak511 ak477 ak534 ak506 ak461 ak462 ak463 ak464 ak465 || ミハイル・レールモントフ|Mikhail Lermontov|ak476 ak479 ak484 ak500 ak510 ak530 ak511 ak506 ak461 ak462 ak463 ak464 ak465
ルイス・キャロル|Lewis Carroll|ak476 ak479 ak475 ak510 ak486 ak517 ak505 ak502 ak461 ak462 ak463 ak464 ak465 ak466 || セルマ・ラーゲルレーヴ|Selma Lagerlöf|ak476 ak479 ak510 ak530 ak477 ak505 ak545 ak93 ak461 ak462 ak463 ak464 ak465 ak466
ベルトルト・ブレヒト|Bertolt Brecht|ak476 ak497 ak479 ak499 ak457 ak520 ak521 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || ジャン・コクトー|Jean Cocteau|ak476 ak497 ak479 ak456 ak484 ak499 ak520 ak462 ak463 ak464 ak465 ak466 ak467 ak468
カール・グスタフ・ユング|Carl Jung|ak514 ak484 ak507 ak543 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || マルティン・ハイデッガー|Martin Heidegger|ak514 ak479 ak475 ak551 ak483 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468
鄭和|Zheng He|ak485 ak512 ak533 ak461 ak462 || ウィリアム・ハリソン|William Henry Harrison|ak478 ak500 ak485 ak460 ak461 ak462 ak463 ak464
デモクリトス|Democritus|ak475 ak486 || エピクロス|Epicurus|ak476 ak475
オードリー・ヘプバーン|Audrey Hepburn|ak497 ak498 ak458 ak522 ak502 ak93 ak461 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || ヘーペ・カマルゴ|Hebe Camargo|ak498 ak458 ak501 ak549 ak93 ak461 ak462 ak466 ak467 ak468 ak469 ak470 ak471 ak472
アイスキュロス|Aeschylus|ak476 ak511 || アリストパネス|Aristophanes|ak476 ak479 ak511
ブリジット・バルドー|Brigitte Bardot|ak476 ak497 ak498 ak458 ak505 ak509 ak93 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || アラン・ドロン|Alain Delon|ak476 ak497 ak498 ak499 ak457 ak520 ak458 ak467 ak468 ak469 ak470 ak471 ak472 ak473
サッポー|Sappho|ak476 ak479 ak456 ak93 || ヘーシオドス|Hesiod|ak476 ak479
ジョルダーノ・ブルーノ|Giordano Bruno|ak476 ak514 ak479 ak475 ak486 ak490 ak513 ak461 ak462 || 司馬遷|Sima Qian|ak476 ak479 ak475 ak486 ak481 ak490
エレノア・ルーズベルト|Eleanor Roosevelt|ak476 ak478 ak480 ak485 ak477 ak505 ak460 ak462 ak463 ak464 ak465 ak466 ak467 ak468 || ガブリエラ・ミストラル|Gabriela Mistral|ak476 ak479 ak485 ak477 ak93 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468
ウンベルト・エーコ|Umberto Eco|ak476 ak514 ak499 ak475 ak510 ak481 ak530 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || カール・セーガン|Carl Sagan|ak476 ak514 ak499 ak510 ak490 ak460 ak461 ak467 ak468 ak469 ak470 ak471 ak472 ak473
ジム・モリソン|Jim Morrison|ak497 ak479 ak456 ak457 ak458 ak521 ak460 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || デヴィッド・ボウイ|David Bowie|ak497 ak456 ak484 ak498 ak457 ak458 ak523 ak468 ak469 ak470 ak471 ak472 ak473 ak474
ガザーリー|Al-Ghazali|ak479 ak475 ak480 ak505 ak513 ak461 || 朱熹|Zhu Xi|ak476 ak479 ak456 ak475 ak481 ak533 ak461
ウィリアム・タフト|William Howard Taft|ak476 ak478 ak514 ak503 ak504 ak460 ak461 ak462 ak463 ak464 ak465 ak466 || ベンジャミン・ハリソン|Benjamin Harrison|ak476 ak478 ak500 ak503 ak504 ak460 ak461 ak462 ak463 ak464 ak465 ak466
ウィリアム・フォークナー|William Faulkner|ak476 ak479 ak499 ak510 ak511 ak460 ak461 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || ボリス・パステルナーク|Boris Pasternak|ak476 ak479 ak456 ak499 ak510 ak530 ak511 ak463 ak464 ak465 ak466 ak467 ak468 ak469
マヤ・アンジェロウ|Maya Angelou|ak476 ak479 ak499 ak480 ak520 ak458 ak510 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || サタジット・レイ|Satyajit Ray|ak476 ak479 ak456 ak484 ak499 ak480 ak520 ak466 ak467 ak468 ak469 ak470 ak471 ak472
ヘラクレイトス|Heraclitus|ak476 ak475 ak487 || 龍樹|Nagarjuna|ak476 ak475
エディット・ピアフ|Édith Piaf|ak497 ak458 ak459 ak509 ak93 ak461 ak462 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || ジョルジュ・ポンピドゥー|Georges Pompidou|ak478 ak509 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 ak471
エミリー・ディキンソン|Emily Dickinson|ak476 ak479 ak460 ak93 ak461 ak462 ak463 ak464 ak465 ak466 || ロバート・フロスト|Robert Frost|ak476 ak479 ak511 ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ダニエル・デフォー|Daniel Defoe|ak476 ak479 ak480 ak510 ak502 ak461 ak462 ak463 || ジョージ・エリオット|George Eliot|ak476 ak479 ak475 ak480 ak510 ak530 ak507 ak502 ak93 ak461 ak462 ak463 ak464 ak465
タキトゥス|Tacitus|ak476 ak478 ak479 ak524 ak481 ak504 ak528 || トゥキディデス|Thucydides|ak476 ak478 ak481
ジョン・キーツ|John Keats|ak476 ak479 ak525 ak502 ak461 ak462 ak463 ak464 ak465 || ロバート・バーンズ|Robert Burns|ak476 ak479 ak459 ak502 ak461 ak462 ak463 ak464
カウティリヤ|Chanakya|ak476 ak478 ak475 ak477 ak482 || イブン・ルシュド|Averroes|ak476 ak475 ak525 ak490 ak477 ak461
ジェームズ・ポーク|James K. Polk|ak478 ak503 ak504 ak460 ak461 ak462 ak463 ak464 ak465 || フランクリン・ピアース|Franklin Pierce|ak478 ak500 ak503 ak504 ak460 ak461 ak462 ak463 ak464 ak465
アンドレ・ジッド|André Gide|ak476 ak479 ak499 ak480 ak510 ak530 ak511 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || ルイジ・ピランデルロ|Luigi Pirandello|ak476 ak479 ak499 ak510 ak521 ak511 ak537 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ヴァーツラフ・ハヴェル|Václav Havel|ak476 ak478 ak479 ak475 ak520 ak521 ak511 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || ギュンター・グラス|Günter Grass|ak476 ak479 ak484 ak499 ak510 ak488 ak511 ak466 ak467 ak468 ak469 ak470 ak471 ak472
アルチュール・ランボー|Arthur Rimbaud|ak476 ak479 ak524 ak509 ak461 ak462 ak463 ak464 ak465 ak466 || フレデリック・ミストラル|Frédéric Mistral|ak476 ak479 ak509 ak461 ak462 ak463 ak464 ak465 ak466
オルダス・ハクスリー|Aldous Huxley|ak476 ak514 ak479 ak499 ak475 ak480 ak510 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || シュテファン・ツヴァイク|Stefan Zweig|ak476 ak479 ak499 ak457 ak480 ak510 ak481 ak462 ak463 ak464 ak465 ak466 ak467 ak468
ミハイル・バクーニン|Mikhail Bakunin|ak476 ak478 ak475 ak509 ak506 ak461 ak462 ak463 ak464 ak465 || オーギュスト・コント|Auguste Comte|ak476 ak475 ak486 ak509 ak461 ak462 ak463 ak464 ak465
ジョン・タイラー|John Tyler|ak478 ak503 ak460 ak461 ak462 ak463 ak464 ak465 || ウィリアム・マッキンリー|William McKinley|ak478 ak503 ak460 ak461 ak462 ak463 ak464 ak465 ak466
ルドヴィコ・ザメンホフ|L. L. Zamenhof|ak479 ak525 ak530 ak491 ak506 ak461 ak462 ak463 ak464 ak465 ak466 || イヴァン・ブーニン|Ivan Bunin|ak476 ak479 ak530 ak511 ak509 ak506 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ミラード・フィルモア|Millard Fillmore|ak478 ak503 ak504 ak460 ak461 ak462 ak463 ak464 ak465 || テオドール・モムゼン|Theodor Mommsen|ak476 ak478 ak514 ak480 ak481 ak504 ak483 ak461 ak462 ak463 ak464 ak465
ヴィヴェーカーナンダ|Swami Vivekananda|ak476 ak479 ak475 ak458 ak477 ak507 ak544 ak461 ak462 ak463 ak464 ak465 ak466 ak467 || シュリ・プリュドム|Sully Prudhomme|ak476 ak479 ak475 ak507 ak509 ak461 ak462 ak463 ak464 ak465 ak466
サミュエル・ベケット|Samuel Beckett|ak476 ak479 ak499 ak520 ak510 ak530 ak511 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || ドリス・レッシング|Doris Lessing|ak476 ak479 ak499 ak510 ak511 ak507 ak505 ak465 ak466 ak467 ak468 ak469 ak470 ak471
杜甫|Du Fu|ak476 ak479 ak533 || ルクレティウス|Lucretius|ak476 ak479 ak475 ak528
ミマール・スィナン|Mimar Sinan|ak495 ak542 ak461 ak462 || アントニ・ガウディ|Antoni Gaudí|ak495 ak519 ak461 ak462 ak463 ak464 ak465 ak466
レオニード・ブレジネフ|Leonid Brezhnev|ak478 ak498 ak524 ak489 ak506 ak461 ak462 ak464 ak465 ak466 ak467 ak468 ak469 ak470 || ダヴィド・ベン＝グリオン|David Ben-Gurion|ak478 ak506 ak542 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468
ジョルジュ・サンド|George Sand|ak476 ak456 ak480 ak510 ak511 ak509 ak93 ak461 ak462 ak463 ak464 ak465 || エクトル・ベルリオーズ|Hector Berlioz|ak476 ak456 ak539 ak505 ak509 ak461 ak462 ak463 ak464 ak465
ウォルター・スコット|Walter Scott|ak476 ak479 ak510 ak481 ak530 ak511 ak503 ak504 ak534 ak502 ak461 ak462 ak463 ak464 || メアリー・シェリー|Mary Shelley|ak476 ak479 ak510 ak530 ak511 ak507 ak502 ak93 ak461 ak462 ak463 ak464 ak465
アンリ・ベルクソン|Henri Bergson|ak476 ak514 ak475 ak551 ak509 ak461 ak462 ak463 ak464 ak465 ak466 || エミール・デュルケーム|Émile Durkheim|ak475 ak551 ak509 ak461 ak462 ak463 ak464 ak465 ak466
ロバート・ムガベ|Robert Mugabe|ak478 ak504 ak477 ak482 ak461 ak462 ak463 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || ホスニー・ムバーラク|Hosni Mubarak|ak478 ak500 ak524 ak461 ak462 ak463 ak464 ak466 ak467 ak468 ak469 ak470 ak471 ak472
ポール・ゴーギャン|Paul Gauguin|ak484 ak488 ak515 ak494 ak516 ak496 ak518 ak509 ak461 ak462 ak463 ak464 ak465 ak466 || オーギュスト・ロダン|Auguste Rodin|ak484 ak488 ak515 ak494 ak517 ak518 ak509 ak461 ak462 ak463 ak464 ak465 ak466
金正日|Kim Jong-il|ak478 ak498 ak524 ak523 ak461 ak462 ak463 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || ワンガリ・マータイ|Wangari Muta Maathai|ak478 ak477 ak93 ak461 ak462 ak463 ak464 ak468 ak469 ak470 ak471 ak472 ak473 ak474
スタンダール|Stendhal|ak476 ak485 ak510 ak505 ak509 ak461 ak462 ak463 ak464 || ジュゼッペ・ガリバルディ|Giuseppe Garibaldi|ak476 ak478 ak524 ak505 ak509 ak537 ak461 ak462 ak463 ak464 ak465
トゥパック・シャクール|Tupac Shakur|ak497 ak479 ak498 ak501 ak459 ak460 ak461 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || カート・コバーン|Kurt Cobain|ak456 ak457 ak458 ak459 ak460 ak461 ak462 ak468 ak469 ak470 ak471 ak472 ak473 ak474
ジャン・カルヴァン|John Calvin|ak476 ak503 ak513 ak509 ak461 ak462 || フランソワ・ラブレー|François Rabelais|ak476 ak510 ak525 ak509 ak461 ak462
フランシスコ・フランコ|Francisco Franco|ak478 ak498 ak499 ak500 ak519 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || ヨシップ・ブロズ・チトー|Josip Broz Tito|ak478 ak536 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469
フランソワ・ミッテラン|François Mitterrand|ak478 ak480 ak503 ak509 ak461 ak462 ak463 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || ヴィリー・ブラント|Willy Brandt|ak478 ak480 ak505 ak483 ak546 ak461 ak462 ak465 ak466 ak467 ak468 ak469 ak470 ak471
サミュエル・ジョンソン|Samuel Johnson|ak476 ak478 ak479 ak530 ak477 ak507 ak534 ak502 ak461 ak462 ak463 || エミリー・ブロンテ|Emily Brontë|ak476 ak479 ak510 ak477 ak502 ak93 ak461 ak462 ak463 ak464 ak465
ジョゼフ・コンラッド|Joseph Conrad|ak476 ak499 ak510 ak507 ak505 ak502 ak506 ak552 ak461 ak462 ak463 ak464 ak465 ak466 || ゲアハルト・ハウプトマン|Gerhart Hauptmann|ak476 ak479 ak499 ak510 ak511 ak505 ak483 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ダグラス・アダムズ|Douglas Adams|ak476 ak499 ak457 ak510 ak511 ak502 ak461 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || アリス・マンロー|Alice Munro|ak476 ak499 ak480 ak510 ak555 ak93 ak461 ak467 ak468 ak469 ak470 ak471 ak472 ak473
アンナ・アフマートヴァ|Anna Akhmatova|ak476 ak479 ak530 ak534 ak506 ak93 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 || モーリス・メーテルリンク|Maurice Maeterlinck|ak476 ak479 ak475 ak530 ak511 ak504 ak507 ak461 ak462 ak463 ak464 ak465 ak466 ak467
ジョン・マケイン|John McCain|ak476 ak478 ak499 ak505 ak460 ak461 ak462 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || ヘルムート・コール|Helmut Kohl|ak478 ak481 ak483 ak461 ak462 ak463 ak464 ak467 ak468 ak469 ak470 ak471 ak472 ak473
カリグラ|Caligula|ak478 ak528 || アブー＝バクル|Abu Bakr|ak478 ak479
アンリ・ポアンカレ|Henri Poincaré|ak476 ak514 ak475 ak486 ak487 ak489 ak490 ak509 ak461 ak462 ak463 ak464 ak465 ak466 || ウィリアム・ジェームズ|William James|ak476 ak514 ak475 ak525 ak460 ak461 ak462 ak463 ak464 ak465 ak466
ロベルト・シューマン|Robert Schumann|ak476 ak456 ak539 ak540 ak554 ak461 ak462 ak463 ak464 ak465 || フランツ・リスト|Franz Liszt|ak476 ak456 ak457 ak539 ak540 ak554 ak526 ak536 ak461 ak462 ak463 ak464 ak465
レナード・コーエン|Leonard Cohen|ak476 ak479 ak498 ak499 ak457 ak458 ak500 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || ナディン・ゴーディマー|Nadine Gordimer|ak476 ak479 ak510 ak511 ak93 ak461 ak462 ak466 ak467 ak468 ak469 ak470 ak471 ak472
明仁|Akihito|ak538 ak529 ak541 ak461 ak462 ak463 ak464 ak467 ak468 ak469 ak470 ak471 ak472 ak473 || ヨハン・クライフ|Johan Cruyff|ak550 ak461 ak462 ak463 ak464 ak465 ak466 ak468 ak469 ak470 ak471 ak472 ak473 ak474
シモン・ペレス|Shimon Peres|ak476 ak478 ak479 ak552 ak461 ak462 ak463 ak466 ak467 ak468 ak469 ak470 ak471 ak472 || カート・ヴォネガット|Kurt Vonnegut|ak476 ak460 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 ak470 ak471 ak472
アントニオ・グラムシ|Antonio Gramsci|ak476 ak478 ak475 ak480 ak481 ak534 ak482 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || ハンナ・アーレント|Hannah Arendt|ak476 ak514 ak475 ak480 ak481 ak507 ak460 ak464 ak465 ak466 ak467 ak468 ak469 ak470
レオナルド・フィボナッチ|Fibonacci|ak486 ak461 || ノストラダムス|Nostradamus|ak476 ak486 ak525 ak490 ak509 ak461 ak462
ドリー・パートン|Dolly Parton|ak497 ak460 ak93 ak461 ak462 ak463 ak464 ak468 ak469 ak470 ak471 ak472 ak473 ak474 || ヨシフ・ブロツキー|Joseph Brodsky|ak476 ak514 ak479 ak530 ak511 ak507 ak460 ak468 ak469 ak470 ak471 ak472 ak473 ak474
イングリッド・バーグマン|Ingrid Bergman|ak497 ak498 ak457 ak522 ak505 ak545 ak93 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || 三船敏郎|Toshirō Mifune|ak497 ak498 ak520 ak501 ak521 ak523 ak541 ak466 ak467 ak468 ak469 ak470 ak471 ak472
川端康成|Yasunari Kawabata|ak476 ak479 ak499 ak510 ak541 ak461 ak462 ak463 ak464 ak465 ak466 ak467 ak468 ak469 || ジョズエ・カルドゥッチ|Giosuè Carducci|ak476 ak478 ak514 ak479 ak480 ak534 ak537 ak461 ak462 ak463 ak464 ak465 ak466
ロペ・デ・ベガ|Lope de Vega|ak476 ak479 ak530 ak511 ak519 ak461 ak462 || ティコ・ブラーエ|Tycho Brahe|ak476 ak479 ak490 ak505 ak548 ak461 ak462
イワン・パブロフ|Ivan Pavlov|ak492 ak506 ak461 ak462 ak463 ak464 ak465 ak466 || ウジェーヌ・ドラクロワ|Eugène Delacroix|ak484 ak515 ak517 ak509 ak461 ak462 ak463 ak464 ak465
オリバー・クロムウェル|Oliver Cromwell|ak478 ak502 ak461 ak462 ak463 || エドマンド・バーク|Edmund Burke|ak476 ak478 ak475 ak461 ak462 ak463 ak464
チェスワフ・ミウォシュ|Czesław Miłosz|ak476 ak514 ak479 ak485 ak530 ak507 ak460 ak465 ak466 ak467 ak468 ak469 ak470 ak471 || リー・クアンユー|Kuan Yew Lee|ak478 ak475 ak503 ak505 ak461 ak462 ak463 ak466 ak467 ak468 ak469 ak470 ak471 ak472`,
    24: `
ロンドン|London|ak556 ak557 ak558 || ジブラルタル|Gibraltar|ak556 ak557 ak563 ak558
ローマ|Rome|ak559 ak560 || ジェノヴァ|Genoa|ak559 ak563 ak560
モスクワ|Moscow|ak559 ak561 ak562 || ミンスク|Minsk|ak559 ak561
シンガポール|Singapore|ak559 ak563 || イスタンブール|Istanbul|ak559 ak563 ak573
ニューヨーク|New York City|ak556 ak559 ak557 ak564 ak563 ak565 || アクラ|Accra|ak556 ak559 ak557 ak563
北京市|Beijing|ak556 ak559 ak557 ak566 || ヴィルニュス|Vilnius|ak556 ak559 ak557
東京都|Tokyo|ak559 ak568 || 京都市|Kyoto|ak559 ak588 ak568
香港|Hong Kong|ak556 ak559 ak557 ak566 || ベオグラード|Belgrade|ak556 ak559 ak557
リオデジャネイロ|Rio de Janeiro|ak559 ak569 ak570 || サンパウロ|São Paulo|ak556 ak559 ak557 ak569 ak570
エルサレム|Jerusalem|ak556 ak557 ak571 || テルアビブ|Tel Aviv|ak556 ak559 ak557 ak571
ヘルシンキ|Helsinki|ak556 ak559 ak557 ak563 ak572 || ラゴス|Lagos|ak556 ak559 ak557 ak563
ワルシャワ|Warsaw|ak556 ak559 ak557 ak574 || ブラチスラヴァ|Bratislava|ak556 ak559 ak557
アテネ|Athens|ak559 ak575 || シカゴ|Chicago|ak559 ak565
ボゴタ|Bogotá|ak559 ak576 ak577 || マカオ|Macau|ak559 ak576 ak566
アムステルダム|Amsterdam|ak556 ak559 ak557 ak563 ak578 || トリポリ|Tripoli|ak556 ak559 ak557 ak563
エディルネ|Edirne|ak556 ak559 ak557 ak573 || アンカラ|Ankara|ak556 ak557 ak573
ティラナ|Tirana|ak556 ak557 ak576 || ドゥラス|Durrës|ak556 ak559 ak557 ak576
ストックホルム|Stockholm|ak556 ak559 ak557 ak563 ak579 || ルアンダ|Luanda|ak556 ak559 ak557 ak563
サンティアゴ|Santiago|ak559 ak580 || バルパライソ|Valparaíso|ak559 ak563 ak580
サンクトペテルブルク|Saint Petersburg|ak559 ak561 ak562 || アスタナ|Astana|ak559 ak561 ak608
プラハ|Prague|ak559 ak582 || ホーチミン市|Ho Chi Minh City|ak559 ak590
シドニー|Sydney|ak556 ak559 ak557 ak583 || ドバイ|Dubai|ak556 ak559 ak557
バンコク|Bangkok|ak556 ak559 ak557 ak584 || サラエヴォ|Sarajevo|ak556 ak559 ak557
カイロ|Cairo|ak559 ak585 ak586 || ダマスカス|Damascus|ak556 ak559 ak557 ak585 ak596
メキシコシティ|Mexico City|ak556 ak559 ak557 ak587 || カラカス|Caracas|ak556 ak559 ak557
ソウル特別市|Seoul|ak556 ak557 ak589 || バクー|Baku|ak556 ak557
クリチバ|Curitiba|ak559 ak569 ak570 || バグダード|Baghdad|ak559 ak591
上海市|Shanghai|ak559 ak563 ak566 || タリン|Tallinn|ak559 ak563
ナイル川|Nile|ak592 ak593 ak586 || ヴォルガ川|Volga|ak592 ak593 ak562
コペンハーゲン|Copenhagen|ak556 ak559 ak557 ak594 || リュブリャナ|Ljubljana|ak556 ak559 ak557
バルセロナ|Barcelona|ak556 ak557 ak567 || ハバナ|Havana|ak556 ak557
オスロ|Oslo|ak559 ak595 || ミュンヘン|Munich|ak559 ak597
サンフランシスコ|San Francisco|ak559 ak564 ak565 || アトランタ|Atlanta|ak559 ak564 ak613 ak565
ダブリン|Dublin|ak559 ak563 ak598 || ダカール|Dakar|ak559 ak563
ブカレスト|Bucharest|ak559 ak599 || オタワ|Ottawa|ak559 ak603
エベレスト|Mount Everest|ak600 ak601 ak566 ak602 || カトマンズ|Kathmandu|ak556 ak559 ak557 ak602
ムンバイ|Mumbai|ak556 ak557 ak604 || アンドラ・ラ・ベリャ|Andorra la Vella|ak556 ak557
ヴェネツィア|Venice|ak556 ak559 ak557 ak563 ak560 || ミラノ|Milan|ak556 ak559 ak557 ak560
ハンブルク|Hamburg|ak559 ak563 ak597 || ケルン|Cologne|ak559 ak597
ドンホイ|Đồng Hới|ak559 ak590 || コンセプシオン|Concepción|ak559 ak580
トビリシ|Tbilisi|ak556 ak559 ak557 ak605 || 平壌市|Pyongyang|ak556 ak559 ak557
カーブル|Kabul|ak556 ak557 ak576 || キト|Quito|ak556 ak557
ブラジリア|Brasília|ak559 ak569 ak570 || ザグレブ|Zagreb|ak559 ak610
トロント|Toronto|ak556 ak559 ak557 ak603 || アブジャ|Abuja|ak556 ak559 ak557
ケープタウン|Cape Town|ak559 ak563 ak606 || プレトリア|Pretoria|ak559 ak606
リマ|Lima|ak556 ak559 ak557 ak607 || アンマン|Amman|ak556 ak559 ak557
ボストン|Boston|ak559 ak564 ak565 || ラスベガス|Las Vegas|ak559 ak564 ak613 ak565
レイキャヴィーク|Reykjavík|ak556 ak559 ak557 ak563 ak609 || アレクサンドリア|Alexandria|ak556 ak559 ak557 ak563 ak586
アルジェ|Algiers|ak556 ak557 ak576 || バレッタ|Valletta|ak556 ak557
アマゾン川|Amazon River|ak592 ak593 ak570 ak577 ak607 || ミシシッピ川|Mississippi River|ak592 ak593 ak565
フィレンツェ|Florence|ak559 ak560 || ナポリ|Naples|ak556 ak559 ak557 ak560
クアラルンプール|Kuala Lumpur|ak556 ak559 ak557 ak611 || キシナウ|Chișinău|ak556 ak559 ak557
キャンベラ|Canberra|ak556 ak559 ak557 ak583 || ポドゴリツァ|Podgorica|ak556 ak559 ak557
メルボルン|Melbourne|ak556 ak559 ak557 ak583 || ラバト|Rabat|ak556 ak559 ak557
マニラ|Manila|ak559 ak612 || ハノイ|Hanoi|ak559 ak590
カラチ|Karachi|ak559 ak561 ak614 || イスラマバード|Islamabad|ak559 ak614
ベルン|Bern|ak556 ak559 ak557 ak615 || ハルツーム|Khartoum|ak556 ak559 ak557
カスピ海|Caspian Sea|ak616 ak617 ak562 ak618 ak608 || バイカル湖|Lake Baikal|ak616 ak617 ak562
ドナウ川|Danube|ak592 ak593 ak597 ak619 ak599 ak610 || ライン川|Rhine|ak592 ak593 ak621 ak597 ak615 ak578 ak619
ジュネーヴ|Geneva|ak559 ak615 || リヨン|Lyon|ak559 ak621
台北市|Taipei|ak556 ak559 ak557 ak620 || カンパラ|Kampala|ak556 ak559 ak557
グアム|Guam|ak622 ak623 ak565 || レユニオン|Réunion|ak622 ak623 ak621
タシュケント|Tashkent|ak556 ak557 ak624 || バマコ|Bamako|ak556 ak557
ストラスブール|Strasbourg|ak559 ak621 || エディンバラ|Edinburgh|ak559 ak558
ホノルル|Honolulu|ak559 ak613 ak565 || シアトル|Seattle|ak559 ak564 ak613 ak565
ヒューストン|Houston|ak559 ak564 ak613 ak563 ak565 || サクラメント|Sacramento|ak559 ak564 ak613 ak565
アブダビ|Abu Dhabi|ak556 ak557 ak576 || ルーベ|Roubaix|ak556 ak557 ak621
ヨハネスブルグ|Johannesburg|ak556 ak559 ak557 ak606 || プノンペン|Phnom Penh|ak556 ak559 ak557
ウェリントン|Wellington|ak559 ak625 || ボルドー|Bordeaux|ak559 ak621
デンバー|Denver|ak559 ak564 ak565 || デトロイト|Detroit|ak559 ak564 ak613 ak565
クラクフ|Kraków|ak559 ak561 ak574 || リヴィウ|Lviv|ak559 ak561 ak627
ドレスデン|Dresden|ak559 ak597 || バンクーバー|Vancouver|ak559 ak603
リヴァプール|Liverpool|ak556 ak559 ak557 ak558 || アスンシオン|Asunción|ak556 ak559 ak557
デン・ハーグ|The Hague|ak556 ak557 ak578 || ハラレ|Harare|ak556 ak559 ak557
グアダラハラ|Guadalajara|ak559 ak587 || シュトゥットガルト|Stuttgart|ak559 ak597
武漢市|Wuhan|ak559 ak626 ak576 ak566 || 広州市|Guangzhou|ak559 ak626 ak566
トリノ|Turin|ak559 ak560 || パレルモ|Palermo|ak556 ak559 ak557 ak560
パース|Perth|ak556 ak559 ak557 ak583 || ルクセンブルク市|Luxembourg|ak556 ak559 ak557
トゥールーズ|Toulouse|ak559 ak621 || デュッセルドルフ|Düsseldorf|ak559 ak597
ダラス|Dallas|ak559 ak564 ak565 || ニース|Nice|ak559 ak621
グラスゴー|Glasgow|ak556 ak559 ak557 ak558 || ウィントフック|Windhoek|ak556 ak559 ak557
ニューオーリンズ|New Orleans|ak559 ak564 ak565 || サヌア|Sanaa|ak556 ak559 ak557
ブラザヴィル|Brazzaville|ak556 ak559 ak557 || モガディシュ|Mogadishu|ak556 ak557 ak563
中国|China|ak631 ak640 ak641 ak642 ak643 ak644 ak637 ak645 ak638 ak639 ak646 || エチオピア|Ethiopia|ak659 ak652 ak640 ak641 ak649 ak643 ak644 ak645 ak638 ak639 ak650 ak646
韓国|South Korea|ak631 ak644 ak637 ak638 ak647 || カンボジア|Cambodia|ak631 ak634 ak649 ak651 ak644 ak645 ak638 ak647
インド|India|ak631 ak640 ak641 ak648 ak635 ak649 ak643 ak644 ak645 ak650 ak646 || パキスタン|Pakistan|ak631 ak640 ak641 ak648 ak635 ak649 ak642 ak643 ak639 ak650
ベトナム|Vietnam|ak631 ak649 ak651 ak644 ak638 ak639 ak646 || ミャンマー|Myanmar|ak631 ak649 ak651 ak643 ak644 ak645 ak638 ak639 ak650 ak646
インドネシア|Indonesia|ak631 ak632 ak640 ak641 ak635 ak649 ak651 ak636 ak638 || バングラデシュ|Bangladesh|ak631 ak641 ak635 ak649 ak651 ak644 ak638 ak650
フィリピン|Philippines|ak631 ak632 ak641 ak648 ak649 ak651 ak636 ak644 ak638 ak647 ak639 ak646 || コンゴ民主共和国|DR Congo|ak659 ak640 ak641 ak660 ak649 ak651 ak636 ak638 ak647 ak639 ak646
マレーシア|Malaysia|ak631 ak634 ak635 ak649 ak651 ak638 ak647 ak639 ak646 || ブルネイ|Brunei|ak631 ak658 ak634 ak635 ak649 ak651 ak655 ak638 ak646
ネパール|Nepal|ak631 ak652 ak635 ak643 ak638 ak647 || ラオス|Laos|ak631 ak652 ak649 ak651 ak643 ak644 ak638 ak647
モンゴル|Mongolia|ak631 ak652 ak640 ak653 ak642 ak644 ak638 ak647 ak639 ak646 || カザフスタン|Kazakhstan|ak631 ak652 ak640 ak653 ak642 ak643 ak655 ak644 ak647 ak639 ak646
サウジアラビア|Saudi Arabia|ak631 ak640 ak634 ak654 ak649 ak642 ak655 ak650 || アラブ首長国連邦|United Arab Emirates|ak631 ak634 ak654 ak649 ak642 ak655 ak638 ak650
トルコ|Turkey|ak631 ak656 ak643 ak636 ak644 ak645 ak638 ak639 ak657 || イタリア|Italy|ak656 ak633 ak661 ak643 ak636 ak637 ak645 ak638 ak650 ak657
イスラエル|Israel|ak631 ak658 ak645 ak647 ak639 ak657 || クロアチア|Croatia|ak656 ak658 ak661 ak645 ak638 ak647 ak657
イラン|Iran|ak631 ak640 ak643 ak655 ak645 ak638 ak650 || イラク|Iraq|ak631 ak654 ak649 ak642 ak655 ak645 ak638 ak650
エジプト|Egypt|ak659 ak640 ak641 ak654 ak649 ak642 ak645 ak638 ak657 || リビア|Libya|ak659 ak640 ak654 ak649 ak642 ak655 ak645 ak638 ak639 ak650 ak657
ケニア|Kenya|ak659 ak648 ak635 ak649 ak643 ak644 ak638 ak650 || ザンビア|Zambia|ak659 ak652 ak648 ak635 ak649 ak644 ak638 ak650 ak646
南アフリカ|South Africa|ak659 ak640 ak648 ak635 ak638 ak647 ak650 ak646 || ナミビア|Namibia|ak659 ak640 ak648 ak635 ak649 ak642 ak638 ak647 ak639 ak650 ak646
ナイジェリア|Nigeria|ak659 ak640 ak641 ak648 ak649 ak651 ak655 ak644 ak650 || カメルーン|Cameroon|ak659 ak648 ak660 ak649 ak651 ak636 ak655 ak644 ak638 ak639 ak650 ak646
モロッコ|Morocco|ak659 ak634 ak660 ak654 ak643 ak638 ak639 ak650 ak657 || アルジェリア|Algeria|ak659 ak640 ak654 ak649 ak642 ak643 ak655 ak644 ak638 ak639 ak650 ak657
マダガスカル|Madagascar|ak659 ak632 ak660 ak649 ak651 ak638 ak650 || コートジボワール|Ivory Coast|ak659 ak660 ak649 ak651 ak644 ak650 ak646
ガーナ|Ghana|ak659 ak648 ak649 ak644 ak638 ak639 ak650 ak646 || セネガル|Senegal|ak659 ak660 ak649 ak644 ak638 ak639 ak650 ak646
フランス|France|ak656 ak633 ak661 ak660 ak643 ak644 ak637 ak638 ak647 ak657 || スロベニア|Slovenia|ak656 ak658 ak661 ak643 ak638 ak647 ak639 ak657
ドイツ|Germany|ak656 ak633 ak661 ak637 ak638 ak646 || ベルギー|Belgium|ak656 ak658 ak634 ak661 ak660 ak637 ak638 ak646
スペイン|Spain|ak656 ak634 ak661 ak662 ak644 ak637 ak638 ak646 ak657 || オランダ|Netherlands|ak656 ak658 ak634 ak661 ak637 ak638 ak647
スイス|Switzerland|ak656 ak652 ak658 ak660 ak643 ak638 ak663 || スロバキア|Slovakia|ak656 ak652 ak658 ak661 ak653 ak643 ak638 ak647 ak663
スウェーデン|Sweden|ak656 ak634 ak653 ak637 ak647 ak663 ak646 || フィンランド|Finland|ak656 ak661 ak653 ak637 ak647 ak663
ノルウェー|Norway|ak656 ak634 ak653 ak643 ak655 ak638 ak647 ak663 || アイスランド|Iceland|ak656 ak632 ak653 ak643 ak636 ak638 ak647 ak663
ギリシャ|Greece|ak656 ak661 ak643 ak636 ak637 ak645 ak647 ak663 ak657 || マルタ|Malta|ak656 ak632 ak658 ak661 ak648 ak635 ak645 ak638 ak663 ak657
ロシア|Russia|ak631 ak656 ak640 ak641 ak653 ak643 ak655 ak637 ak638 ak647 || 北朝鮮|North Korea|ak631 ak653 ak643 ak638 ak647 ak639
ポーランド|Poland|ak656 ak644 ak638 || ハンガリー|Hungary|ak656 ak652 ak644 ak638 ak650
ポルトガル|Portugal|ak656 ak658 ak661 ak638 ak650 ak646 || リトアニア|Lithuania|ak656 ak658 ak661 ak653 ak644 ak638 ak650 ak646
アイルランド|Ireland|ak656 ak632 ak658 ak661 ak648 ak650 ak646 || キプロス|Cyprus|ak656 ak632 ak658 ak661 ak635 ak649 ak645 ak650 ak646 ak657
オーストリア|Austria|ak656 ak652 ak658 ak661 ak653 ak643 ak638 || ラトビア|Latvia|ak656 ak658 ak661 ak653 ak638
デンマーク|Denmark|ak656 ak658 ak634 ak653 ak644 ak638 ak663 || セルビア|Serbia|ak656 ak652 ak644 ak638 ak647
ウクライナ|Ukraine|ak656 ak644 ak647 ak646 || ルーマニア|Romania|ak656 ak643 ak655 ak644 ak638 ak647 ak646
チェコ|Czechia|ak656 ak652 ak638 ak647 || パラグアイ|Paraguay|ak665 ak652 ak662 ak649 ak644 ak638 ak647
アメリカ|United States|ak664 ak640 ak641 ak633 ak648 ak642 ak643 ak636 ak655 ak644 ak637 ak638 ak647 ak639 || カナダ|Canada|ak664 ak640 ak633 ak634 ak648 ak660 ak653 ak643 ak655 ak644 ak637 ak638
メキシコ|Mexico|ak664 ak640 ak641 ak662 ak649 ak642 ak636 ak655 ak637 ak645 ak638 ak650 || スーダン|Sudan|ak659 ak640 ak654 ak649 ak642 ak644 ak645 ak638 ak650
キューバ|Cuba|ak664 ak632 ak662 ak649 ak638 ak647 ak639 || パナマ|Panama|ak664 ak658 ak662 ak649 ak651 ak638 ak647 ak639
ジャマイカ|Jamaica|ak664 ak632 ak658 ak634 ak648 ak635 ak649 ak651 ak650 ak646 || バハマ|Bahamas|ak664 ak632 ak658 ak648 ak635 ak649 ak647 ak646
ブラジル|Brazil|ak665 ak640 ak641 ak649 ak651 ak644 ak637 ak647 ak639 ak650 ak646 || コロンビア|Colombia|ak665 ak640 ak662 ak649 ak651 ak643 ak644 ak638 ak647 ak646
アルゼンチン|Argentina|ak665 ak640 ak662 ak643 ak644 ak647 ak646 || ウルグアイ|Uruguay|ak665 ak658 ak662 ak644 ak647 ak639 ak646
ペルー|Peru|ak665 ak640 ak662 ak642 ak651 ak643 ak645 ak638 || ボリビア|Bolivia|ak665 ak652 ak640 ak662 ak643 ak638 ak650 ak646
チリ|Chile|ak665 ak662 ak653 ak642 ak643 ak636 ak638 ak647 ak639 || エクアドル|Ecuador|ak665 ak662 ak649 ak651 ak643 ak636 ak655 ak644 ak638 ak647 ak646
オーストラリア|Australia|ak666 ak632 ak640 ak634 ak648 ak635 ak649 ak642 ak644 ak637 ak638 ak647 ak639 ak663 || ニュージーランド|New Zealand|ak666 ak632 ak634 ak648 ak635 ak643 ak636 ak644 ak638 ak647 ak639
フィジー|Fiji|ak666 ak632 ak658 ak648 ak635 ak649 ak651 ak638 ak647 ak663 || サモア|Samoa|ak666 ak632 ak658 ak648 ak635 ak649 ak636 ak638 ak647 ak639
スリランカ|Sri Lanka|ak631 ak632 ak658 ak635 ak649 ak651 ak644 ak645 ak638 ak650 ak646 || モルディブ|Maldives|ak631 ak632 ak658 ak635 ak649 ak638 ak639 ak650
ブータン|Bhutan|ak631 ak652 ak658 ak634 ak635 ak643 ak644 ak646 || 東ティモール|Timor-Leste|ak631 ak632 ak658 ak635 ak649 ak643 ak655 ak644 ak638 ak639 ak646
ウズベキスタン|Uzbekistan|ak631 ak652 ak642 ak644 ak645 ak647 ak639 ak650 || シリア|Syria|ak631 ak654 ak642 ak645 ak638 ak639 ak650 ak657
クウェート|Kuwait|ak631 ak658 ak634 ak654 ak649 ak642 ak655 ak638 ak650 || カタール|Qatar|ak631 ak658 ak634 ak654 ak649 ak642 ak655
ヨルダン|Jordan|ak631 ak634 ak654 ak649 ak642 ak645 ak638 ak639 ak650 || チュニジア|Tunisia|ak659 ak654 ak649 ak642 ak644 ak645 ak638 ak639 ak657
レバノン|Lebanon|ak631 ak658 ak654 ak643 ak645 ak638 ak650 ak657 || ブルガリア|Bulgaria|ak656 ak661 ak643 ak644 ak645 ak638 ak650
アフガニスタン|Afghanistan|ak631 ak652 ak642 ak643 ak644 || ボツワナ|Botswana|ak659 ak652 ak648 ak635 ak649 ak642 ak644 ak647
タンザニア|Tanzania|ak659 ak640 ak635 ak649 ak643 ak644 ak647 ak650 ak646 || モーリシャス|Mauritius|ak659 ak632 ak658 ak648 ak635 ak649 ak644 ak638 ak647 ak650 ak646
ウガンダ|Uganda|ak659 ak652 ak648 ak635 ak649 ak651 ak644 ak638 ak646 || ジンバブエ|Zimbabwe|ak659 ak652 ak648 ak635 ak649 ak644 ak645 ak638 ak639 ak650 ak646
ルワンダ|Rwanda|ak659 ak652 ak658 ak648 ak660 ak649 ak643 ak644 ak647 ak639 ak650 ak646 || パラオ|Palau|ak666 ak632 ak658 ak648 ak649 ak647 ak639 ak646
アンゴラ|Angola|ak659 ak640 ak649 ak655 ak638 ak639 ak646 || ベネズエラ|Venezuela|ak665 ak640 ak662 ak649 ak651 ak643 ak655 ak638 ak647 ak639 ak646
エストニア|Estonia|ak656 ak658 ak661 ak653 ak647 || モナコ|Monaco|ak656 ak658 ak661 ak660 ak638 ak657
バチカン市国|Vatican City|ak656 ak652 ak658 ak661 ak645 ak646 || ツバル|Tuvalu|ak666 ak632 ak658 ak648 ak635 ak649 ak647 ak639 ak646
コスタリカ|Costa Rica|ak664 ak658 ak662 ak649 ak651 ak636 ak644 ak638 ak647 || グアテマラ|Guatemala|ak664 ak662 ak649 ak651 ak643 ak636 ak644 ak645 ak647
ハイチ|Haiti|ak664 ak632 ak658 ak660 ak649 ak643 ak638 ak647 || ドミニカ共和国|Dominican Republic|ak664 ak632 ak658 ak662 ak649 ak644 ak638 ak647 ak663
パプアニューギニア|Papua New Guinea|ak666 ak632 ak648 ak635 ak649 ak651 ak643 ak636 ak638 ak639 ak646 || トンガ|Tonga|ak666 ak632 ak658 ak634 ak648 ak635 ak649 ak636 ak638 ak663`,
  },
};
