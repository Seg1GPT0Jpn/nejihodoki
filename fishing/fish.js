// のんびり釣り：生きもの250種のデータ（ずかんの中身）。pure（DOM なし）。
// 並び順＝ずかんの番号（ビット位置）。あとから並べ替えない・途中に入れない（末尾にだけ足す）。
// 1行 = key|ja|en|rarity|minCm|maxCm|場所|時間|天気|季節|えさ|あたり|ひき|力|絵|kind|ja解説|en解説
//  場所 P池 R川 S渓流 E河口 H港 T潮だまり K磯 O沖 C さんご礁 D深海 I氷の穴 N夜の湖
//  時間 a朝(5-8) d昼(8-16) e夕(16-19) n夜(19-5) / x=いつでも   天気 c晴れ o くもり r雨 / x
//  季節 S春 U夏 A秋 W冬 / x   えさ o雑食 p肉食 b底 c甲殻・貝 i虫 f プランクトン g深海
//  あたり n つんつん s じわっと d ガツン y 用心深い   ひき a ダッシュ b もぐる c 持久 d 一定 e ジャンプ
//  絵 shape,長さ,高さ,尾,背びれ,飾り,もよう,色1,色2,色3（色は #rgb の # なし）
//  kind r=実在の生きものがモデル（一般に知られた事実だけ） u=実在・解説に「確かでない」点を含む（印あり） f=架空の生きもの（解説に【架空】と書く）
(function (root) {
  'use strict';
  const RAW = `
crucian|フナ|Crucian Carp|1|12|35|PRNI|x|x|x|o|n|d|2|fus,10,7,rnd,mid,-,scale,987,dc8,cb6|r|ヒゲのない、丸みのあるコイの仲間。水草の多い静かな水辺にすみ、なんでも食べる。|A barbel-less, rounded cousin of the carp. It lives in calm, weedy water and eats almost anything.
carp|コイ|Common Carp|2|30|90|PRN|x|x|x|o|n|b|5|fus,13,8,rnd,long,barb,scale,8a5,fe9,c85|r|口に2対のヒゲがあり、底の泥をさぐって食べる。長生きで、数十年生きる個体もいる。|Two pairs of barbels help it root through bottom mud for food. It can live for several decades.
loach|ドジョウ|Pond Loach|1|8|20|PRS|ne|x|x|b|y|c|1|eel,15,3,rnd,low,barb,mott,a96,dc9,963|r|ヒゲで底のえさをさぐる。水中の酸素が少ないと、腸でも空気を吸える。|Barbels sniff out food on the bottom. In oxygen-poor water it can also take in air through its gut.
gudgeon|モツゴ|Topmouth Gudgeon|1|5|10|PR|x|x|x|o|n|a|1|fus,8,4,fork,low,-,line,998,eed,555|r|ため池や水路に群れる、小さな雑食の魚。|A small omnivore that schools in ponds and ditches.
bluegill|ブルーギル|Bluegill|1|10|25|P|ade|c|SUA|o|n|d|2|dee,9,9,rnd,spin,spot,bars,6a8,fd8,235|r|北アメリカ原産で、日本には1960年に持ちこまれた。えらぶたの黒いふちが目印。|Native to North America and brought to Japan in 1960. A dark flap on the gill cover is its mark.
bass|オオクチバス|Largemouth Bass|3|25|60|PN|ae|co|SUA|p|d|e|5|fus,12,7,rnd,two,-,line,486,ed9,243|r|口が大きく、小魚やカエルをのみこむ。ルアーによく食いつく。|A big-mouthed hunter of small fish and frogs. It readily strikes lures.
goldfish|キンギョ|Goldfish|2|8|25|P|d|c|SUA|o|n|d|1|rou,9,9,fan,long,-,none,f93,fc6,e52|r|フナの仲間から人が育てた観賞魚。長い尾びれの品種がたくさんある。|A pet fish bred by people from a crucian-type carp. Many varieties have long, flowing tails.
pondturtle|イシガメ|Japanese Pond Turtle|3|12|21|PR|d|c|SUA|b|y|c|2|tur,9,7,none,low,-,scale,653,db7,431|r|日本にしかいないカメ。川や池のおだやかな場所で、日なたぼっこをする。|A turtle found only in Japan. It basks on sunny banks of calm rivers and ponds.
snakehead|カムルチー|Snakehead|3|40|80|P|ad|c|U|p|s|b|6|lon,17,5,rnd,long,-,mott,564,ba6,342|r|空気呼吸ができる肉食魚。浅いよどみで、親が卵と子どもを守る。|An air-breathing predator of shallow, still water. The parents guard their eggs and young.
crayfish|アメリカザリガニ|Red Swamp Crayfish|1|6|12|P|x|x|SUA|o|n|d|1|cra,10,8,none,none,-,none,d43,e87,a21|r|1927年に日本へ持ちこまれた。水辺の穴や水草のかげにすむ。|Brought to Japan in 1927. It lives in burrows and weed beds along the water.
tench|テンチ|Tench|2|20|50|PN|an|o|SU|b|y|c|3|fus,11,8,rnd,low,barb,none,563,aa7,342|r|緑がかったぬるぬるの体に、小さなヒゲ。ヨーロッパの池の魚。|Olive-green and slimy, with tiny barbels. A classic pond fish of Europe.
lilypuff|ハスフグ|Lily Pufflet|3|10|22|P|ad|ro|U|f|y|a|3|rou,10,10,fan,low,-,spot,9c6,efd,5a4|f|【架空の生きもの】雨の日、ハスの葉かげでぷくっとふくらむ。ふくらむと葉っぱそっくりの色になる。|[Fictional creature] On rainy days it puffs up beneath lily pads, and its colour turns leaf-green.
longarm|テナガエビ|Long-armed Prawn|1|5|12|PRE|en|x|U|b|n|a|1|shr,11,5,fan,none,-,none,a85,dc9,742|r|オスのはさみ脚は体より長くなる。夜に活発に動く。|Males grow claws that can be longer than the body. It is most active at night.
bitterling|タナゴ|Bitterling|1|5|10|PR|d|c|SUA|o|y|a|1|dee,8,7,fork,low,-,line,6ab,fde,e47|r|二枚貝の中に卵を産む小さな魚。春はオスが色あざやかになる。|A small fish that lays its eggs inside living freshwater mussels. Males turn colourful in spring.
nishikigoi|ニシキゴイ|Ornamental Koi|3|30|90|P|d|c|SUA|o|s|b|5|fus,14,8,rnd,long,barb,saddle,fff,fed,e33|r|コイを観賞用に品種改良したもの。赤・白・黒の模様がある。|Koi are carp bred for colour, with patterns of red, white and black.
zacco|オイカワ|Pale Chub|1|8|15|RS|ad|c|SUA|i|n|a|1|fus,9,5,fork,low,-,bars,8bc,efe,e84|r|夏、オスは赤や青の婚姻色になる。流れのゆるい川に群れる。|In summer the males show red and blue breeding colours. It schools in slow rivers.
ugui|ウグイ|Japanese Dace|1|15|40|RES|x|x|x|o|n|d|2|fus,12,6,fork,low,-,line,876,dd9,c53|r|川から河口まで広くすむ。春の産卵期には腹に赤い線が出る。|It lives from rivers down to estuaries. In the spring breeding season, red stripes appear on its sides.
ayu|アユ|Sweetfish (Ayu)|3|10|28|RS|d|c|U|i|s|a|4|fus,11,5,fork,two,spot,none,9b8,eed,fc3|r|石についた藻を、くしのような歯でけずって食べる。寿命はおよそ1年。|It scrapes algae off stones with comb-like teeth. Its life lasts about a year.
catfish|ナマズ|Japanese Catfish|3|30|80|RN|ne|ro|U|p|y|b|4|cat,13,6,rnd,long,barb,mott,543,a97,321|u|夜に動くヒゲの魚。むかしは地震をおこすと言われたが、感じとれるかは確かでない。|A whiskered night prowler. Old folk tales blamed it for earthquakes; whether it senses quakes is not established.
eel|ウナギ|Japanese Eel|3|40|100|RENS|n|ro|UA|b|s|d|5|eel,20,3,rnd,long,-,none,432,bb9,a85|r|海で生まれ、川で育つ。産卵場所がマリアナ諸島の西の海だとわかったのは2009年。|Born at sea and raised in rivers. Its spawning area, west of the Mariana Islands, was pinned down in 2009.
smallmouth|スモールマウスバス|Smallmouth Bass|3|25|50|RS|ad|co|SUA|p|d|e|5|fus,11,6,rnd,two,-,bars,763,dc8,542|r|流れのある岩場を好む北アメリカ原産の魚。引きが強い。|A fish from North America that likes rocky, flowing water. It pulls hard.
iwana|イワナ|Japanese Char|2|15|40|S|ad|x|SUA|i|n|d|3|fus,11,6,rnd,low,-,spot,765,eec,fa4|r|川の最上流など、冷たい水にすむ。白い点がある。|It lives in the coldest, uppermost streams. Pale spots dot its body.
yamame|ヤマメ|Yamame Trout|2|15|30|S|ad|c|SUA|i|n|a|3|fus,10,5,fork,two,-,spot,8a9,eef,567|r|体の横に小判形の模様がある。海へ下ったものはサクラマスになる。|Oval marks run along its sides. Those that go to sea come back as cherry salmon.
rainbowtrout|ニジマス|Rainbow Trout|2|20|60|SRI|ad|co|SUA|i|n|e|4|fus,12,6,rnd,two,-,spot,8a8,efe,e8a|r|北アメリカ原産で、1877年に日本へ。体の横にピンク色の帯がある。|From North America, brought to Japan in 1877. A pink band runs along its side.
browntrout|ブラウントラウト|Brown Trout|3|25|70|SRI|ae|co|SUA|p|d|b|5|fus,12,6,rnd,low,-,spot,865,eed,c43|r|ヨーロッパ原産で、用心深い大きなマス。赤い点が目印。|A wary European trout. Red spots are its mark.
sculpin|カジカ|Sculpin|1|8|15|S|ne|x|x|b|y|c|1|cat,9,5,fan,low,-,mott,653,ca8,432|r|頭が大きく、川底の石のかげにかくれる。きれいな水の魚。|A big-headed fish that hides under stones. It needs clean water.
sawagani|サワガニ|Freshwater Crab|1|2|4|S|d|x|SU|b|y|a|1|cra,8,7,none,none,-,none,e63,fb8,a31|r|山の沢にすむ小さなカニ。子どもは海に下らず、カニの形で生まれる。|A tiny crab of mountain streams. It never goes to sea; the young hatch already looking like crabs.
giantsalamander|オオサンショウウオ|Giant Salamander|5|50|100|SR|n|ro|x|b|s|c|7|eel,15,6,fan,low,-,mott,653,a97,431|u|日本の特別天然記念物。野生で50年以上生きるとも言われる（確かでない）。|A protected natural monument in Japan. It is said to live over 50 years in the wild (not firmly established).
huchen|イトウ|Sakhalin Taimen|5|60|150|RI|ae|c|SUA|p|d|b|8|lon,18,6,rnd,low,-,spot,675,dca,c54|r|日本の淡水魚で最大級。北海道の川にすむ幻の大魚。|One of Japan's largest freshwater fish, a legendary giant of Hokkaido rivers.
mosstrout|コケセビレマス|Moss-back Trout|4|20|45|S|ad|ro|AS|i|s|b|4|fus,11,6,fan,sail,-,mott,5a6,dec,3a8|f|【架空の生きもの】背中にコケが生えたように見える山の主。雨あがりに姿を見せる。|[Fictional creature] A mountain spirit-fish with a mossy-looking back. It shows itself after the rain.
raindace|アメフリハヤ|Rainfall Dace|2|8|16|R|x|r|x|i|n|a|2|fus,9,5,lun,mid,-,line,7bd,dff,36c|f|【架空の生きもの】雨の日だけ水面近くに集まる、青い小さな魚。|[Fictional creature] A small blue fish that gathers near the surface only on rainy days.
cherrysalmon|サクラマス|Cherry Salmon|4|40|70|RE|a|co|SA|p|d|e|6|fus,13,6,fork,two,-,spot,9ab,eef,e9a|r|ヤマメが海で育ったもの。春、桜のころに川へ戻る。|A sea-going yamame. It returns to rivers around cherry-blossom time.
mullet|ボラ|Grey Mullet|1|25|60|EH|d|c|AW|o|n|a|3|fus,13,6,rnd,two,-,line,889,eef,666|r|大きさで名前が変わる出世魚。胃が丈夫で、泥の中の食べものも食べる。|Its name changes as it grows. A tough stomach lets it feed on bottom mud.
seabass|スズキ|Japanese Seabass|2|30|100|EHK|aen|ro|SUA|p|d|e|5|fus,14,6,fork,two,-,none,899,eef,666|r|セイゴ、フッコ、スズキと大きくなるにつれて名前が変わる。|It gets different names as it grows: seigo, fukko, then suzuki.
blackbream|クロダイ|Black Sea Bream|2|25|55|EHK|ae|co|SUA|c|s|d|4|dee,11,9,fork,spin,-,bars,667,cce,888|r|貝やカニを強いあごでかみ砕く。若いうちはオス、のちにメスになる。|It cracks shellfish and crabs with strong jaws. It begins life male and later becomes female.
haze|マハゼ|Yellowfin Goby|1|8|25|EH|d|co|A|b|n|a|1|cat,8,4,fan,two,-,mott,a96,ed9,863|r|秋の河口のハゼ釣りで有名。多くは1年ほどで一生を終える。|Famed for autumn goby fishing in estuaries. Most live only about a year.
flounder|ヒラメ|Bastard Halibut|3|30|80|HO|ae|c|WS|p|d|b|5|fla,13,10,rnd,long,-,mott,987,eed,654|r|左に両目がある。「左ヒラメに右カレイ」で見分ける。|Both eyes sit on the left side. Remember: left-eyed flounder, right-eyed flatfish.
mudskipper|トビハゼ|Mudskipper|2|7|12|E|d|c|SU|i|y|a|2|fus,9,4,rnd,high,-,spot,775,dd9,4a6|r|干潟で、ひれを使って泥の上をはね歩く。皮ふでも息をする。|It hops over tidal mud on its fins and also breathes through its skin.
barramundi|バラマンディ|Barramundi|4|40|150|E|ae|ro|U|p|d|e|7|fus,13,7,rnd,two,hump,scale,998,eef,775|r|オスからメスに性が変わる大きな魚。熱帯の河口にすむ。|A big fish that changes from male to female. It lives in tropical estuaries.
mudcrab|ノコギリガザミ|Mud Crab|3|10|25|E|ne|x|SUA|c|s|b|5|cra,11,9,none,none,-,mott,563,a96,742|r|大きなはさみを持つ河口のカニ。マングローブの泥にすむ。|A big-clawed estuary crab, living in mangrove mud.
archerfish|テッポウウオ|Archerfish|3|10|25|E|d|c|SU|i|d|a|2|dee,9,7,rnd,mid,-,bars,dd9,eed,333|r|口から水を飛ばして、虫を水面に落として食べる。|It spits a jet of water to knock insects into the water and eats them.
horsemackerel|アジ|Horse Mackerel|1|10|30|HK|aen|x|SUA|o|n|a|2|fus,11,5,fork,two,-,line,688,eef,ca4|r|体の横に、かたいトゲのようなうろこ（ぜいご）が並ぶ。|A row of hard, spiny scales (zeigo) runs along each side.
sardine|イワシ|Sardine|1|10|20|HO|ad|x|x|f|n|a|1|fus,10,4,fork,low,-,spot,57a,eef,333|r|大きな群れで泳ぐ。海の食物連鎖を支える、小さな魚。|It swims in huge schools and is a key food for bigger sea animals.
mackerel|サバ|Chub Mackerel|1|20|45|HO|ad|x|AS|p|d|a|3|tor,12,5,fork,two,-,bars,468,eef,223|r|青い背中に波のような模様。泳ぎつづけて群れでくらす。|Wavy marks cover its blue back. It keeps swimming and lives in schools.
mebaru|メバル|Rockfish|2|15|30|HKN|nea|x|WS|p|s|d|3|dee,10,8,fan,spin,-,mott,785,dc9,554|r|海藻の茂る岩場にすむ。子どもを、卵ではなく稚魚のすがたで産む。|It lives among seaweed and rocks. It gives birth to young fish, not eggs.
kisu|シロギス|Japanese Whiting|1|12|25|HE|d|c|SUA|b|n|a|1|lon,13,4,fork,two,-,none,dcb,fff,ca8|r|砂の海底にすむ。おどろくと砂にもぐる。|It lives on sandy bottoms and burrows into the sand when startled.
greenling|アイナメ|Fat Greenling|2|20|45|KH|ad|co|AW|b|s|c|3|fus,11,6,rnd,long,-,mott,874,db7,653|r|オスが卵の番をする。岩のすき間にひそむ。|The male guards the eggs. It lurks in gaps between rocks.
aoriika|アオリイカ|Bigfin Reef Squid|3|20|45|HKN|nea|c|SUA|p|d|a|4|squ,12,6,fan,mid,-,spot,ebd,fed,c87|r|大きなひれが体のふちを一周する。色を変えて気持ちを伝える。|A big fin frames its whole body. It changes colour to signal to others.
octopus|マダコ|Common Octopus|2|20|60|KTH|nad|co|SUA|c|s|d|4|oct,9,9,none,none,-,mott,a64,eb9,732|r|心臓が3つで、血は青い。体はやわらかく、すき間をすり抜ける。|It has three hearts and blue blood. Its soft body squeezes through tiny gaps.
seabream|マダイ|Red Seabream|3|30|90|HKO|ad|c|SUA|c|s|d|5|dee,11,10,fork,spin,-,spot,e87,fdb,39d|r|赤い色は、エビやカニを食べて得た色素による。日本ではおめでたい魚。|Its red comes from pigments in the shrimp and crabs it eats. A lucky fish in Japan.
kusafugu|クサフグ|Grass Puffer|1|10|25|HT|ade|c|SUA|b|y|a|1|rou,8,7,fan,none,-,spot,775,eed,553|r|ふくらむフグ。体に毒がある。釣れても食べない。|A puffer that inflates. It is toxic, so never eat one.
kasago|カサゴ|Marbled Rockfish|2|15|30|KH|ne|x|x|p|s|c|3|fus,9,8,rnd,spin,hump,mott,a54,fca,632|r|ひれのトゲに毒がある。岩のすき間にじっとかくれる。|Venom lies in its fin spines. It hides motionless between rocks.
conger|アナゴ|Conger Eel|2|30|90|HEN|ne|x|SU|b|s|d|4|eel,18,3,fan,long,-,none,a98,fed,654|r|夜、砂の海底を歩きまわるウナギに似た魚。子どもは透明な葉のような形。|An eel-like fish that roams sandy bottoms at night. Its larvae are clear and leaf-shaped.
yellowtail|ブリ|Japanese Amberjack (Buri)|3|50|110|HO|ad|c|WA|p|d|e|6|tor,13,6,fork,two,-,line,568,eef,fc4|r|ワカシ、イナダ、ワラサ、ブリと大きくなるにつれて名前が変わる。|It takes new names as it grows: wakashi, inada, warasa, then buri.
shako|シャコ|Mantis Shrimp|2|10|18|EH|n|x|SU|b|s|b|3|shr,12,4,fan,none,-,bars,986,ddb,a74|r|エビに似るが、たたく前足を持つ。海底に穴を掘ってすむ。|Not a true shrimp: it has striking front claws and digs burrows in the seabed.
lanternmackerel|ランタンサバ|Lantern Mackerel|3|20|40|H|ne|ro|AW|p|d|a|3|tor,12,5,lun,two,-,glow,468,bde,fd6|f|【架空の生きもの】おなかが小さなランタンのように光る港の魚。夜の水面で見つけやすい。|[Fictional creature] A harbour fish whose belly glows like a tiny lantern. Easy to spot on the night surface.
lamplsquid|ミナトトモシイカ|Harbour Lamp Squid|3|15|30|H|ne|x|W|p|s|a|3|squ,10,5,rnd,mid,-,glow,98b,dde,fe8|f|【架空の生きもの】港の灯りに集まる小さなイカ。体の点がまたたく。|[Fictional creature] A small squid that gathers at harbour lights. The dots on its body twinkle.
anchorpuff|イカリフグ|Anchor Pufferfish|3|20|40|HK|d|c|SUA|b|y|b|4|rou,11,9,fork,high,horn,bars,567,dde,b75|f|【架空の生きもの】いかりの形のひれを持つ、のんびり屋のフグ。|[Fictional creature] A laid-back puffer with anchor-shaped fins.
sakurabream|サクラダイ|Blossom Bream|4|25|55|EH|a|c|S|c|s|d|5|dee,10,10,fork,sail,-,spot,fbc,fee,e68|f|【架空の生きもの】春だけ桜色になる、ふしぎな鯛。河口でそっと姿を見せる。|[Fictional creature] A mystery bream that turns cherry-pink only in spring, appearing quietly in estuaries.
hermitcrab|ヤドカリ|Hermit Crab|1|2|6|T|x|x|x|c|y|a|1|cra,7,6,none,none,-,spot,d86,fdb,a53|r|あき貝をおうちにして、大きくなると引っこしする。|It lives in an empty shell and moves house as it grows.
blenny|ギンポ|Blenny|1|6|12|T|ad|x|x|b|y|a|1|eel,12,3,rnd,long,-,mott,874,dc9,653|r|潮だまりの岩のあなから顔を出す、小さな魚。|A small fish that peeks out of holes in tidepool rocks.
shorecrab|イソガニ|Shore Crab|1|3|6|TK|x|x|x|c|n|a|1|cra,9,8,none,none,-,bars,675,ba8,453|r|岩場を横歩きで走りまわる、小さなカニ。|A small crab that scuttles sideways across rocks.
starfish|ヒトデ|Starfish|1|5|15|T|x|x|x|c|s|c|1|jel,8,8,none,none,-,spot,e75,fb9,a43|r|脳がなく、足の先の管足で歩く。|It has no brain and walks on tiny tube feet.
urchin|ムラサキウニ|Purple Sea Urchin|2|4|8|TK|d|c|SU|c|s|c|2|rou,8,8,none,none,horn,spot,636,a8a,314|r|トゲで身を守り、海藻をかじって食べる。|It shields itself with spines and nibbles seaweed.
seacucumber|ナマコ|Sea Cucumber|1|10|25|T|nd|x|W|b|y|c|1|eel,9,5,none,none,-,spot,764,ca8,432|r|おそわれると、内臓を出してのちに再生することがある。|When threatened it can expel some organs and later regrow them.
clingfish|ウバウオ|Clingfish|3|2|4|T|d|co|SU|b|y|a|1|fus,6,3,rnd,low,-,spot,a86,edc,853|r|おなかに吸盤があり、波の中でも岩にはりつく。|A sucker on its belly lets it cling to rock even in crashing waves.
seahorse|タツノオトシゴ|Seahorse|4|8|15|TC|d|c|SU|f|y|a|2|sea,5,12,none,low,-,spot,eb4,fed,c83|r|オスのおなかの袋で、子どもを育てる。立って泳ぐ。|Males carry the young in a belly pouch. It swims upright.
seaslug|ウミウシ|Sea Slug|3|3|8|T|d|c|WS|c|y|c|1|jel,7,5,none,none,horn,spot,69d,fef,f6a|r|貝のなかま。色あざやかで、名前は「裸のえら」の意味の言葉からきている。|A shell-less mollusc with bright colours. Its group name means naked gills.
turban|サザエ|Turban Shell|2|6|12|KT|d|c|SUA|c|y|c|2|rou,7,7,none,none,horn,scale,764,cb8,432|r|トゲのあるうずまきの貝。ふたはかたい石のよう。|A spiny, spiral shell with a stone-hard lid.
abalone|アワビ|Abalone|4|8|18|K|nd|x|SUA|c|y|c|3|rou,10,6,none,none,-,spot,764,ba9,543|r|岩にはりついて海藻を食べる。殻の穴から水を出す。|It clings to rocks and eats seaweed. Water leaves through the holes in its shell.
seachub|メジナ|Opaleye (Mejina)|2|20|50|K|ad|co|WA|o|s|d|4|fus,11,7,rnd,mid,-,none,556,9a9,445|r|磯のかしこい魚。冬に脂がのって味がよいとされる。|A clever fish of rocky shores, considered at its tastiest in winter.
rockbream|イシダイ|Striped Beakfish|4|30|70|K|ad|c|SUA|c|s|b|7|dee,10,9,rnd,spin,beak,bars,889,dde,222|r|強いくちばしのような歯で、貝やウニをかみ砕く。縞は大人になると薄れる。|Beak-like teeth crush shellfish and urchins. The stripes fade as it ages.
wrasse|キュウセン|Wrasse (Kyusen)|1|12|25|KH|d|c|SUA|b|n|a|1|lon,12,4,rnd,long,-,line,9b7,dec,e83|r|砂にもぐって眠る。生まれはメスで、のちにオスになる魚もいる。|It sleeps buried in sand. Some are born female and later become male.
moray|ウツボ|Moray Eel|3|50|150|KTC|n|x|x|p|d|d|6|eel,20,5,rnd,long,-,mott,675,eb6,442|r|のどの奥に、もう1組のあごがある。岩のあなにひそむ。|A second set of jaws sits deep in its throat. It lurks in rock holes.
amberjack|ヒラマサ|Yellowtail Amberjack|4|60|120|KO|ad|c|SUA|p|d|a|7|tor,14,6,fork,two,-,line,468,eef,fc3|r|ブリに似るが、体がやや細く、とても速い。|Like buri but a bit slimmer and very fast.
spinylobster|イセエビ|Japanese Spiny Lobster|5|20|35|K|n|x|AW|c|s|b|6|cra,12,7,none,none,horn,bars,a43,e87,fdb|r|大きなはさみがなく、長い触角で身を守る。|No big claws, but long, spiny antennae for defence.
glasssprite|ガラスエビノコ|Glass Shrimp Sprite|2|3|6|T|ae|c|SU|f|y|a|1|shr,8,4,fan,none,-,glow,9de,eff,fe9|f|【架空の生きもの】体がガラスのように透けて、光を通す潮だまりの妖精。|[Fictional creature] A tidepool sprite whose body is clear as glass and lets light shine through.
kettlecrab|チャガマガニ|Tea-kettle Crab|3|8|16|K|d|c|x|c|s|d|3|cra,9,8,none,none,tube,scale,b86,fda,643|f|【架空の生きもの】甲らが茶がまの形をした、磯の岩のようなカニ。|[Fictional creature] A rocky-shore crab with a shell shaped like a tea kettle.
sunsetsnapper|ユウヤケダイ|Sunset Snapper|4|30|60|K|e|c|SUA|p|d|e|5|dee,11,8,fork,high,-,grad,f74,fdb,f3a|f|【架空の生きもの】夕焼けの時間だけ全身がオレンジ色にかがやく磯の魚。|[Fictional creature] A rocky-shore fish that glows orange all over, but only at sunset.
damselfish|スズメダイ|Damselfish|1|6|12|TKC|d|c|SU|f|n|a|1|dee,7,7,fork,mid,-,bars,468,dde,fd3|r|小さな群れで岩のそばを泳ぐ。なわばり意識が強い。|It swims in small groups near rocks and defends its territory fiercely.
giantoctopus|ミズダコ|Giant Pacific Octopus|4|100|300|K|nd|co|WS|c|s|b|7|oct,14,10,none,none,-,spot,b66,ecb,843|r|世界最大級のタコ。寒い北の海にすむ。|One of the largest octopuses in the world, living in cold northern seas.
bluefintuna|クロマグロ|Pacific Bluefin Tuna|5|100|300|O|ad|c|AW|p|d|b|10|tor,16,8,lun,sail,-,none,246,dde,ec3|r|泳ぎつづけないと息ができない。大きな群れで海を横断する。|It must keep swimming to breathe, and it crosses oceans in big groups.
skipjack|カツオ|Skipjack Tuna|3|40|80|O|ad|c|SUA|p|d|a|6|tor,13,6,lun,two,-,line,358,dde,333|r|かつおぶしの原料。おなかに縦のしま模様がある。|The source of katsuobushi. Dark stripes run along its belly.
mahimahi|シイラ|Mahi-mahi|3|60|150|O|ad|c|SUA|p|d|e|6|lon,14,7,fork,long,hump,grad,3ba,fe8,fc3|r|成長がとても速く、寿命は数年。ジャンプが得意。|It grows very quickly and lives only a few years. A great jumper.
marlin|カジキ|Blue Marlin|5|200|400|O|ad|c|SU|p|d|e|10|tor,19,5,lun,sail,bill,none,358,dde,69f|u|長い上あごのやりを持つ。最高時速は100kmとも言われる（確かでない）。|It has a long spear-like upper jaw. Some claim it reaches 100 km/h (not firmly established).
saury|サンマ|Pacific Saury|2|25|35|O|ad|c|A|f|n|a|2|lon,15,3,fork,low,beak,line,468,dde,fc4|r|秋の味覚。細長く、くちばしの先が黄色い。|A taste of autumn: slim, with a yellow-tipped beak.
sunfish|マンボウ|Ocean Sunfish|5|100|300|O|d|c|SU|f|s|c|8|rou,12,12,none,high,-,mott,889,ddd,556|r|重い硬骨魚の仲間。尾びれがなく、舵びれで泳ぐ。|One of the heaviest bony fishes. It has no true tail and steers with a rudder-like fin.
blueshark|ヨシキリザメ|Blue Shark|4|120|300|O|nae|x|x|p|s|d|7|sha,16,6,fork,high,-,none,358,dde,246|r|青くスマートなサメ。広い海を長く旅する。|A slim blue shark that travels widely across the oceans.
yellowfin|キハダ|Yellowfin Tuna|4|80|200|O|d|c|SU|p|d|b|8|tor,15,7,lun,long,-,line,356,dd9,fd3|r|ひれが長く、黄色くのびる。速く泳ぐマグロ。|Long yellow fins stretch out behind. A fast tuna.
surumeika|スルメイカ|Japanese Flying Squid|2|20|35|O|nae|x|AW|p|d|a|3|squ,14,5,lun,mid,-,spot,c76,fdb,94c|r|夜、灯りに集まる。海の上へとびだすこともある。|It gathers at lights at night and sometimes leaps clear of the water.
greenturtle|アオウミガメ|Green Sea Turtle|5|80|120|OC|d|c|SU|f|s|c|8|tur,13,8,none,none,-,scale,586,dd9,342|r|大人は海藻や海草を食べる。名前は脂肪の緑色から。|Adults eat seagrass and seaweed. Its name comes from its green fat.
manta|オニイトマキエイ|Giant Manta Ray|5|200|500|OC|d|c|SU|f|s|b|9|ray,20,6,fil,none,horn,saddle,235,eef,89b|r|プランクトンをこして食べる大きなエイ。両手を広げると数メートル。|A big plankton-filtering ray whose wings stretch several metres.
cloudray|クモノエイ|Cloud Ray|4|100|200|O|d|c|x|f|s|c|6|ray,18,7,fil,none,-,mott,9bd,fff,5a7|f|【架空の生きもの】雲のようにふわふわ泳ぐ、白いエイ。晴れた日に空とまちがえそう。|[Fictional creature] A white ray that drifts like a cloud, easy to mistake for the sky on clear days.
kitefish|タコアゲウオ|Kite Fish|3|40|80|O|d|co|AS|f|d|e|4|dee,12,12,fil,sail,-,bars,e65,ffd,35a|f|【架空の生きもの】菱形の体で風にのってとびはねる。尾びれがひらひらした凧のよう。|[Fictional creature] A diamond-bodied fish that skips on the wind, its tail fluttering like a kite.
goldenmarlin|ゴールデンアワーカジキ|Golden Hour Marlin|5|200|350|O|e|c|U|p|d|e|9|tor,20,5,lun,sail,bill,grad,fb3,ffd,e52|f|【架空の生きもの】夕暮れの黄金色の海でだけ現れる、伝説のカジキ。|[Fictional creature] A legendary marlin that only appears in the golden sea of evening.
swordfish|メカジキ|Swordfish|4|150|400|ON|n|x|x|p|d|b|9|tor,17,6,lun,high,bill,none,445,cce,ddd|r|平たい剣のような上あご。夜に深いところから浮かんでくる。|A flat, sword-like upper jaw. It rises from the deep at night.
opah|アカマンボウ|Opah|4|60|150|OD|d|x|x|f|s|c|5|rou,13,11,fork,high,-,spot,c35,fbb,fcf|r|体を温めながら泳ぐ、めずらしい魚。赤くて丸い。|A rare fish that keeps its body warm as it swims. Round and red.
clownfish|カクレクマノミ|Clown Anemonefish|2|6|11|C|d|c|x|f|y|a|2|dee,6,6,rnd,mid,-,bars,f73,fe9,fff|r|イソギンチャクの中でくらす。生まれはみんなオスで、のちにメスになる。|It lives among anemone tentacles. All are born male; the biggest becomes female.
bluetang|ナンヨウハギ|Blue Tang|3|15|30|C|d|c|x|f|n|a|3|dee,9,8,fork,long,-,line,36d,fe5,123|r|しっぽの付け根に、小さなメスのようなするどいトゲがある。|A sharp, scalpel-like spine sits at the base of its tail.
parrotfish|ブダイ|Parrotfish|3|30|70|C|d|c|x|o|s|b|5|fus,12,8,rnd,long,hump,scale,4ab,ded,a5d|r|オウムのくちばしのような歯でサンゴをかじり、砂をつくる。|Parrot-beak teeth scrape coral, and the leftover grit becomes sand.
butterflyfish|チョウチョウウオ|Butterflyfish|2|10|20|C|d|c|x|c|y|a|2|dee,8,9,fan,mid,spot,bars,fe4,fff,222|r|ひらひらと泳ぐ、うすい体。目の模様をにせの目にして身を守る。|A thin, fluttering fish with an eye-mark that confuses enemies.
angelfish|キンチャクダイ|Emperor Angelfish|3|15|35|C|d|c|x|c|y|d|3|dee,10,10,fan,sail,horn,line,35a,fe5,fd0|r|大人と子どもで、まったく模様がちがう。|Adults and juveniles look completely different.
lionfish|ミノカサゴ|Lionfish|3|20|35|C|ne|x|x|p|s|c|4|dee,10,9,fan,long,-,bars,a43,fcb,622|r|ひれのトゲに毒がある。ゆったりと泳ぎ、小魚をねらう。|Venom in its fin spines. It drifts slowly while stalking small fish.
moorishidol|ツノダシ|Moorish Idol|3|12|20|C|d|c|x|c|y|d|3|dee,7,10,fan,sail,beak,bars,fe9,fff,222|r|背びれがながくのびた、白・黄・黒の魚。|A white, yellow and black fish with a long trailing dorsal fin.
triggerfish|モンガラカワハギ|Triggerfish|2|20|40|C|d|c|x|c|s|d|3|dee,10,8,rnd,spin,-,spot,5b9,efc,fd4|r|背びれのトゲを立てて、岩のすき間にしっかり固定できる。|It can lock itself into a crevice by raising a dorsal spine.
boxfish|ハコフグ|Boxfish|2|10|25|C|d|c|x|b|y|a|2|rou,8,8,rnd,none,horn,spot,fd3,ffa,333|r|四角い骨の板でおおわれた体。ゆっくり泳ぐ。|Its body is boxed in bony plates. It swims slowly.
grouper|ハタ|Grouper|4|40|150|CK|nad|x|x|p|d|b|8|fus,14,9,rnd,spin,hump,spot,987,dcb,654|r|大きな口で、小魚を丸のみにする。大きくなると性が変わる種もある。|A big mouth swallows small fish whole. Some species change sex as they grow.
napoleon|メガネモチノウオ|Humphead Wrasse|5|80|200|C|d|c|x|c|s|b|9|fus,15,9,rnd,long,hump,line,3a9,9dc,fe6|r|おでこのこぶが目印の大きなベラ。絶滅が心配されている。|A huge wrasse known by the bump on its forehead. It is endangered.
giantkingfish|ロウニンアジ|Giant Trevally|4|60|130|CO|ad|c|x|p|d|a|8|dee,14,8,fork,two,-,none,788,dde,555|r|サンゴ礁で一番強い肉食魚のひとつ。水面の鳥さえおそう。|One of the reef's toughest hunters; it will even snatch birds from the surface.
reefshark|ネムリブカ|Whitetip Reef Shark|4|100|180|C|nd|x|x|p|s|d|6|sha,15,5,fork,high,-,none,889,eef,fff|r|ひれの先が白い。昼は岩のあなで休む。|White-tipped fins. By day it rests in reef caves.
peacockshrimp|シャコガイ|Peacock Mantis Shrimp|3|8|16|C|d|c|x|c|s|b|4|shr,10,5,fan,none,horn,bars,2b6,fe5,e33|r|おそろしく速いパンチで貝のからを割る。目は人よりずっと多くの色を見分ける。|A lightning-fast punch cracks shells. Its eyes sense many more colours than ours.
cleanerwrasse|ホンソメワケベラ|Cleaner Wrasse|2|6|12|C|d|c|x|c|n|a|1|lon,11,3,rnd,long,-,line,58e,dff,222|r|ほかの魚の体についた寄生虫を食べる「そうじや」さん。|A tiny cleaner that eats parasites off bigger fish.
prismray|ニジイロエイ|Prism Lagoon Ray|4|80|150|C|d|c|x|f|s|c|5|ray,14,6,fil,none,-,grad,6bd,fcf,fe8|f|【架空の生きもの】光があたると虹色にかがやく、ラグーンのエイ。|[Fictional creature] A lagoon ray that shimmers with rainbow colours in sunlight.
coraldasher|サンゴダッシュ|Coral Dasher|3|8|16|C|ad|c|x|c|n|a|2|fus,9,5,lun,mid,tube,line,3cb,fef,f7a|f|【架空の生きもの】サンゴのかげを矢のようにすばやく走る、にじ色の魚。|[Fictional creature] A rainbow-coloured fish that darts like an arrow among the coral.
moonjelly|ミズクラゲ|Moon Jellyfish|1|10|30|HTC|x|x|x|f|s|c|1|jel,10,8,none,none,-,spot,bdf,def,cae|r|透きとおったかさに、4つの輪の模様。ほとんどが水でできている。|A clear bell with four ring marks. It is almost all water.
gardeneel|チンアナゴ|Garden Eel|3|30|40|C|d|c|x|f|y|a|2|eel,14,2,none,none,spot,spot,fed,fff,333|r|砂の中に尾をうめて、からだを立てて流れてくる餌を待つ。|It anchors its tail in sand and stands up to catch drifting food.
nautilus|オウムガイ|Nautilus|4|15|25|CD|nd|x|x|c|s|c|3|squ,9,8,none,none,tube,bars,e86,fed,b53|r|3億年以上前から姿が大きく変わっていないとされる、殻を持つイカやタコの仲間。|A shelled cousin of squid and octopus, little changed for hundreds of millions of years.
anglerfish|チョウチンアンコウ|Anglerfish|4|20|60|D|x|x|x|g|s|b|6|ang,10,10,rnd,low,lure,spot,433,765,fe7|r|頭の上の長い突起の先を光らせて、えものをおびきよせる。|A glowing tip on a long spine on its head lures prey close.
gulper|フウセンウナギ|Gulper Eel|5|50|100|D|x|x|x|g|s|c|6|eel,22,5,fil,none,lure,glow,222,534,f94|r|大きな口と、先が光る長いしっぽを持つ深海魚。|A deep-sea fish with a huge mouth and a long tail whose tip glows.
oarfish|リュウグウノツカイ|Oarfish|5|300|800|D|x|x|WS|f|s|c|6|eel,26,4,fil,sail,-,line,ccd,eef,e33|u|世界で最も長い硬骨魚とされる。8mという記録があるが、それ以上の話は確かでない。|Considered the longest bony fish. About 8 m is reported; larger claims are not well established.
giantisopod|ダイオウグソクムシ|Giant Isopod|4|20|40|D|x|x|x|c|s|c|3|cra,12,6,none,none,-,bars,987,dcd,654|r|ダンゴムシの仲間で、深海では大きくなる。長いあいだ食べなくても生きられる。|A cousin of the pill bug that grows huge in the deep. It can go a long time without food.
viperfish|ホウライエソ|Viperfish|4|20|35|D|x|x|x|p|d|a|5|lon,12,4,fork,high,tube,glow,134,566,6fe|r|長いキバと、体の光る点が特徴。昼は深く、夜はやや浅い場所へ上がる。|Long fangs and glowing dots. It rises from deep water at night.
hatchetfish|ムネエソ|Hatchetfish|3|5|10|D|x|x|x|f|n|a|2|dee,6,10,fork,low,-,glow,bcd,fff,8ef|r|銀色のおのの形。おなかを光らせて、影を消して身を守る。|Silver and axe-shaped. It lights its belly to erase its shadow.
lanternfish|ハダカイワシ|Lanternfish|2|5|12|D|x|x|x|f|n|a|2|fus,9,4,fork,low,-,glow,345,789,7ef|r|海でとくに数が多い魚の仲間。毎晩、浅い所へのぼる。|One of the most abundant fish groups in the sea. It rises toward the surface each night.
barreleye|デメニギス|Barreleye|5|10|15|D|x|x|x|g|y|c|5|fus,10,6,fan,low,-,none,9ba,dee,6c8|r|頭がすきとおり、筒のような目が中に見える。|Its head is transparent, with tube-shaped eyes visible inside.
dumbo|ジュウモンジダコ|Dumbo Octopus|4|20|30|D|x|x|x|c|s|c|4|oct,9,8,none,none,-,grad,e9b,fde,c5a|r|耳のような大きなひれで、ひらひら泳ぐ深海のタコ。|A deep-sea octopus that flaps its ear-like fins to swim.
giantsquid|ダイオウイカ|Giant Squid|5|300|1000|D|n|x|x|p|d|b|9|squ,22,5,fan,mid,-,none,c54,eab,832|u|世界最大級の無脊椎動物。13mという話もあるが、確かでない。|One of the largest invertebrates. Stories of 13 m exist but are not well confirmed.
vampiresquid|コウモリダコ|Vampire Squid|4|15|30|D|x|x|x|f|s|c|4|oct,10,9,none,none,-,glow,422,744,e45|r|イカとタコの中間のなかま。おびやかされると光る粘液を出す。|Neither true squid nor octopus. When alarmed it releases glowing mucus.
frilledshark|ラブカ|Frilled Shark|5|100|200|D|n|x|x|p|s|d|7|sha,19,4,rnd,low,-,none,877,bbb,533|r|えらのふちがひらひらした「生きた化石」のようなサメ。歯は約300本。|A shark with frilly gills, like a living fossil. About 300 teeth fill its jaws.
goblinshark|ミツクリザメ|Goblin Shark|5|150|300|D|n|x|x|p|s|b|7|sha,16,5,rnd,low,horn,none,e9a,fdd,b65|r|あごを前に飛びださせて、えものを一瞬でとらえる。|Its jaws shoot forward to snap up prey in an instant.
fangtooth|オニキンメ|Fangtooth|4|10|16|D|x|x|x|p|d|a|4|dee,8,8,rnd,high,-,none,433,866,ddc|r|体の大きさに対して、魚の中でも最大級の牙を持つ。|Its fangs are among the biggest of any fish for its size.
blobfish|ニュードルフィッシュ|Blobfish|4|20|30|D|x|x|x|b|y|c|3|rou,11,8,rnd,low,-,none,eab,fdd,b78|r|ぶよぶよの顔は、水圧のない水面に上がったときの姿。深い海では普通の魚に見える。|The droopy face appears only after it leaves deep water pressure. Down deep it looks like a normal fish.
coelacanth|シーラカンス|Coelacanth|5|100|180|D|n|x|x|p|s|d|7|fus,14,8,fan,two,-,spot,457,99b,ddf|r|絶滅したと思われていたが、1938年に生きた個体が見つかった。|Once thought extinct, a live one was found in 1938.
abysseel|ヤミトモシウナギ|Abyss Lantern Eel|4|60|120|D|x|x|x|g|s|d|7|eel,24,4,fil,low,lure,glow,123,345,6fa|f|【架空の生きもの】深海の暗やみを小さなランタンで照らしながら進む細長いウナギ。|[Fictional creature] A long eel that lights its way through deep darkness with a little lantern.
velvetdragon|ベルベットドラゴン|Velvet Deep Dragon|5|100|250|D|x|x|x|g|d|b|10|lon,22,6,fan,sail,horn,glow,213,546,e7f|f|【架空の生きもの】ビロードのような黒い体に、星のような光が散る深海の主。|[Fictional creature] The lord of the deep, black as velvet and scattered with starlike lights.
wakasagi|ワカサギ|Pond Smelt|1|8|15|IP|ad|x|W|f|n|a|1|lon,11,3,fork,low,-,none,9ab,eef,566|r|冬、氷にあけた穴から釣る「穴釣り」で人気。|A favourite of winter ice fishing through holes in the ice.
arcticchar|アークティックチャー|Arctic Char|3|25|60|I|ad|x|WA|p|d|d|4|fus,12,6,fork,two,-,spot,456,fdb,f84|r|淡水の魚で、いちばん北まで分布するといわれる。|Said to live farther north than any other freshwater fish.
laketrout|レイクトラウト|Lake Trout|4|40|100|IN|nd|x|WA|p|d|b|7|fus,14,7,fork,two,-,spot,567,cdc,889|r|冷たく深い湖の主。ゆっくり育ち、長生きする。|A lord of cold, deep lakes. It grows slowly and lives long.
burbot|カワメンタイ|Burbot|3|30|80|IN|n|x|W|p|s|c|4|cat,15,5,rnd,long,barb,mott,764,cb8,432|r|淡水にすむタラの仲間。冬にさかんに動いて、氷の下で産卵する。|The freshwater member of the cod family. It is active in winter and spawns under ice.
pike|カワカマス|Northern Pike|4|50|120|IPN|ad|co|WA|p|d|a|7|lon,18,5,rnd,low,-,spot,674,cd9,452|r|水草のかげで待ちぶせして、一気にとびだす。|It ambushes from weeds and bursts out in one dash.
sturgeon|チョウザメ|Sturgeon|5|100|300|NR|an|x|x|b|s|c|9|lon,18,6,rnd,low,barb,scale,566,ddc,433|r|骨のよろいのような板が並ぶ。約2億年前から姿が似た仲間がいたとされる。|Rows of bony plates armour its back. Relatives like it are thought to date back some 200 million years.
wels|ヨーロッパオオナマズ|Wels Catfish|4|100|250|N|n|ro|SU|p|s|b|8|cat,17,6,fan,long,barb,mott,543,cb9,321|r|ヨーロッパ最大の淡水魚のひとつ。2mを超えることもある。|One of Europe's largest freshwater fish, sometimes longer than 2 m.
walleye|ウォールアイ|Walleye|3|30|80|NI|ne|co|SA|p|d|b|4|fus,13,7,rnd,two,-,saddle,987,fed,654|r|目の奥で光を反射して、暗いところでもよく見える。|A reflective layer behind its eyes lets it see well in the dark.
freshjelly|マミズクラゲ|Freshwater Jellyfish|3|1|3|NP|n|c|U|f|y|c|1|jel,6,5,none,none,-,spot,cdf,eff,9bd|r|淡水にすむ小さなクラゲ。夏に湖に突然あらわれることがある。|A tiny freshwater jelly that can appear in lakes suddenly in summer.
moonscale|ツキウロコゴイ|Moonscale Carp|4|40|90|N|n|c|AU|o|s|c|5|fus,14,9,rnd,long,barb,scale,aab,eef,fff|f|【架空の生きもの】満月の夜だけ、うろこが月のように白く光るコイ。|[Fictional creature] A carp whose scales shine white like the moon, but only on full-moon nights.
stardusteel|ホシクズウナギ|Stardust Eel|4|40|90|N|n|c|x|p|y|d|6|eel,19,3,fil,long,-,glow,224,446,aaf|f|【架空の生きもの】体のまわりに星くずのような光をまとう、夜の湖のウナギ。|[Fictional creature] A night-lake eel wrapped in glimmers like stardust.
willowwisp|ヤナギノヒウオ|Willow Wisp Fish|3|12|25|N|n|ro|SU|f|y|a|3|fus,8,4,fil,high,-,glow,357,9dc,efa|f|【架空の生きもの】柳の下の水面で、ぽっと小さな火のように光る魚。|[Fictional creature] A fish that glows like a tiny flame on the water under willow trees.
lanterngoby|ランタンハゼ|Lantern Goby|2|5|9|N|n|x|x|b|n|a|1|cat,7,4,fan,two,spot,glow,563,9d8,ff9|f|【架空の生きもの】頭の上に小さなあかりをともす、おとなしいハゼ。|[Fictional creature] A gentle goby that carries a small light on its head.
frostminnow|ガラスコオリウオ|Frost Glass Minnow|3|6|12|I|d|c|W|f|y|a|2|fus,9,3,fork,low,-,none,cef,fff,9cf|f|【架空の生きもの】氷のかけらのように透きとおる、冬の穴のなかの小魚。|[Fictional creature] A winter minnow clear as a shard of ice, found in the ice hole.
auroracharr|オーロラチャー|Aurora Char|5|40|90|I|n|c|W|p|d|e|8|fus,13,7,rnd,sail,-,grad,5c9,bef,c6f|f|【架空の生きもの】冬の夜、オーロラの色に体がゆれて光る氷の下の主。|[Fictional creature] The lord beneath the ice, shimmering with aurora colours on winter nights.
medaka|メダカ|Japanese Rice Fish|1|2|4|PR|d|x|SUA|f|n|a|1|fus,5,2,rnd,low,-,none,cc9,ffd,aa8|r|田んぼや小川の水面近くを群れで泳ぐ、日本でいちばん小さな部類の魚。|One of Japan's smallest fish. It swims in schools near the surface of rice paddies and brooks.
herabuna|ゲンゴロウブナ|Japanese White Crucian Carp|2|20|50|PRN|x|co|x|f|y|d|3|dee,11,9,fork,long,-,scale,abb,eee,788|r|琵琶湖・淀川の水系がもとのすみか。釣り人には「ヘラブナ」の名で親しまれる。|Native to the Lake Biwa and Yodo River system. Anglers in Japan know it as "herabuna".
grasscarp|ソウギョ|Grass Carp|4|60|130|PRN|ad|c|U|o|s|c|7|lon,16,7,fork,low,-,scale,897,dda,675|r|水草をたくさん食べる大きなコイの仲間。中国などから持ちこまれた。|A giant carp relative that eats huge amounts of water plants. It was introduced from mainland Asia.
silvercarp|ハクレン|Silver Carp|4|60|110|RN|ae|x|SU|f|s|e|7|fus,13,9,fork,low,hump,none,abc,eef,99a|r|えらで植物プランクトンをこしとって食べる。いっせいに大ジャンプすることで有名。|It filters plant plankton with its gills and is famous for leaping out of the water in groups.
kamatsuka|カマツカ|Pike Gudgeon|2|12|22|R|ne|c|SUA|b|n|b|2|lon,11,3,fork,mid,barb,saddle,ca8,fed,864|r|砂底にすみ、おどろくと砂にもぐって目だけを出す。|It lives on sandy bottoms and, when startled, dives into the sand leaving only its eyes out.
nigoi|ニゴイ|Barbel Steed|2|30|60|RE|x|x|x|b|n|d|4|lon,14,6,fork,mid,barb,none,998,eed,876|r|コイに似るが体は細長く、口は下向き。底の虫や貝をすいこんで食べる。|It resembles a carp but is slimmer, with a down-turned mouth for sucking up insects and shellfish.
kawamutsu|カワムツ|Dark Chub|1|8|18|RS|d|x|SUA|i|n|a|1|fus,9,4,fork,mid,-,line,a96,fe9,446|r|体の横に太いこい青のすじが走る。木かげのある川の淵が好き。|A thick dark-blue band runs along its side. It likes shaded pools in small rivers.
aburahaya|アブラハヤ|Oily Minnow|1|6|14|RS|x|x|x|o|n|a|1|fus,8,3,fork,low,-,line,a93,ed9,653|r|うろこが細かく、さわるとぬるっとしている。すんだ冷たい流れにすむ。|Its tiny scales make it feel slippery. It lives in clear, cool streams.
hasu|ハス|Three-lips Carp|3|18|30|RN|ad|c|SU|p|d|a|4|lon,13,4,fork,low,hump,none,9ab,eee,c86|r|コイの仲間ではめずらしい魚食性。への字に曲がった口で小魚をとらえる。|A rare fish-eating member of the carp family. Its bent mouth grips small fish firmly.
donko|ドンコ|Dark Sleeper|2|10|25|R|n|x|SUA|p|s|b|3|cat,9,6,fan,two,-,saddle,764,ba8,432|r|頭と口が大きい夜行性の川魚。オスは石の下で卵を守る。|A nocturnal river fish with a big head and mouth. The male guards the eggs under a stone.
yoshinobori|ヨシノボリ|Freshwater Goby|1|4|10|PRS|d|x|x|b|n|a|1|cat,6,3,fan,two,-,mott,a86,dc9,c64|r|腹びれが吸盤になっていて、流れの中の石にぴたっとはりつく。|Its pelvic fins form a sucker that lets it cling to stones in the current.
shimadojo|シマドジョウ|Striped Spined Loach|2|6|12|RS|ne|x|x|b|y|c|1|eel,12,2,rnd,mid,barb,spot,dc9,ffe,764|r|砂から顔だけを出していることが多い。体の横に点がならぶ。|It often rests with only its face out of the sand. A row of spots runs along its side.
gigi|ギギ|Gigi Bagrid Catfish|3|15|30|RN|n|ro|SU|b|d|b|4|cat,12,5,fork,two,barb,none,763,ba6,432|r|胸びれのとげの付け根をこすって「ギーギー」と音を出す。とげに注意。|It makes a creaking sound by rubbing the base of its pectoral spines. Mind those spines.
akaza|アカザ|Reddish Bullhead|3|6|10|S|n|c|SUA|i|y|b|1|cat,8,3,rnd,low,barb,none,b53,d86,832|r|赤い体の小さなナマズの仲間。きれいな渓流の石のすき間にすむ。|A small red catfish relative that hides among stones in clean mountain streams.
suppon|スッポン|Chinese Softshell Turtle|4|15|35|PRN|d|c|UA|c|d|b|6|tur,10,5,none,none,tube,none,785,ddb,563|r|こうらがやわらかいカメ。長い首をのばし、かむ力がとても強い。|A turtle with a soft shell, a long neck and a very strong bite.
kusagame|クサガメ|Reeves' Turtle|2|12|28|PR|d|co|SUA|o|y|c|2|tur,9,8,none,mid,-,scale,543,ba6,cc5|r|こうらに3本のすじがある。危険を感じるとくさいにおいを出す。|Three ridges run along its shell. When threatened it gives off a bad smell.
sujiebi|スジエビ|Lake Prawn|1|3|5|PRN|en|x|x|o|n|a|1|shr,7,3,fan,none,-,bars,cdc,eee,543|r|すきとおった体に黒いすじ。夜になるとさかんに動く。|A see-through prawn with dark stripes. It becomes lively after dark.
mokuzugani|モクズガニ|Japanese Mitten Crab|2|5|9|RE|n|x|A|c|n|d|2|cra,9,9,none,none,-,mott,664,bb9,886|r|はさみに毛がふさふさ生えている。秋に川を下り、海で卵を産む。|Its claws are covered in fluffy hair. In autumn it walks down the river to breed in the sea.
biwamasu|ビワマス|Biwa Trout|4|30|60|N|ae|c|UA|p|d|e|6|fus,15,7,fork,two,-,spot,8ac,eef,667|r|琵琶湖だけがもとのすみかのサケの仲間。産卵のとき湖から川へのぼる。|A salmon relative native only to Lake Biwa. It climbs rivers from the lake to spawn.
himemasu|ヒメマス|Kokanee|3|20|40|NI|ad|c|SUW|f|n|e|4|fus,11,6,fork,two,-,none,7ac,eff,57a|r|海へ下らず湖で一生をおくるベニザケ。産卵のころ体が赤くなる。|A sockeye salmon that spends its whole life in a lake. It turns red when it is time to spawn.
amago|アマゴ|Red-spotted Masu Trout|3|15|30|S|ae|co|SU|i|s|a|3|fus,12,7,fork,two,-,bars,9a8,eed,e53|r|ヤマメによく似るが、体に赤い点がちらばる。西日本の渓流にすむ。|Much like the yamame trout but sprinkled with red dots. It lives in streams of western Japan.
dollyvarden|オショロコマ|Dolly Varden|4|15|35|SI|d|c|UA|i|s|a|4|fus,11,4,fork,two,-,spot,686,edb,e64|r|日本では北海道の冷たい川にすむイワナの仲間。体の横に赤い点がある。|A char found in Japan only in the cold rivers of Hokkaido. Red dots line its sides.
chumsalmon|サケ|Chum Salmon|4|55|85|REO|x|x|A|p|d|c|7|fus,15,7,fork,two,hump,bars,789,dde,a56|r|川で生まれて海で育ち、数年後に生まれた川へ帰ってくる。|Born in a river and raised in the ocean, it returns to its home river after several years.
pinksalmon|カラフトマス|Pink Salmon|3|40|60|RE|d|x|UA|f|d|e|6|fus,13,8,fork,two,hump,spot,8a9,eee,554|r|産卵のころ、オスの背中が大きく盛り上がる。2年で一生を終える。|Breeding males grow a tall hump on the back. Its whole life lasts just two years.
lamprey|カワヤツメ|Arctic Lamprey|4|30|60|RE|n|x|WS|b|s|c|4|eel,18,3,rnd,two,-,none,567,bbc,345|r|あごがなく、吸盤のような丸い口をもつ。目の横にえらの穴が7つならぶ。|It has no jaws, just a round sucker mouth, with seven gill holes behind each eye.
swampeel|タウナギ|Asian Swamp Eel|3|30|80|P|n|x|UA|p|s|b|4|eel,17,4,fil,none,-,mott,a73,ec8,642|r|ひれがほとんどない。口から空気をすって呼吸し、田んぼのあぜに穴をほる。|It has almost no fins, breathes air through its mouth and digs burrows in paddy banks.
tilapia|ナイルティラピア|Nile Tilapia|2|20|50|PE|d|c|UA|o|n|d|4|dee,12,9,rnd,spin,-,bars,998,ddc,665|r|アフリカ原産。母親が口の中で卵と子どもを守る。|From Africa. The mother protects her eggs and babies inside her mouth.
perch|ヨーロピアンパーチ|European Perch|2|15|40|NI|ad|x|x|p|d|d|3|dee,11,7,fork,two,-,bars,794,dd9,e63|r|緑の体に黒いしま、赤いひれ。冬の氷の下でもよくえさを食べる。|Green with dark bars and red fins. It keeps feeding even under winter ice.
marutaugui|マルタ|Maruta Dace|2|30|55|E|x|x|SA|o|n|c|4|fus,14,5,fork,low,-,line,788,eee,e74|r|ウグイの仲間で、ふだんは河口や海にすみ、春に川をのぼって産卵する。|A dace that lives in estuaries and the sea, then climbs rivers in spring to spawn.
sappa|サッパ|Japanese Sardinella|1|8|20|EH|d|c|UA|f|n|a|1|dee,9,5,fork,low,-,none,8ac,eef,468|r|河口や内湾に群れる。岡山では「ママカリ」とよばれる。|It schools in bays and river mouths. In Okayama it is called "mamakari".
konoshiro|コノシロ|Dotted Gizzard Shad|2|15|30|EH|ad|x|x|f|n|a|2|dee,11,6,fork,low,-,spot,79a,eef,345|r|すし屋では若い魚を「コハダ」とよぶ。えらの後ろに黒い点がある。|Sushi shops call the young ones "kohada". A dark spot sits behind the gill cover.
hiiragi|ヒイラギ|Silver Ponyfish|1|6|14|EH|n|x|UA|f|n|a|1|dee,7,8,fork,spin,-,glow,bcc,fff,8ab|r|口がのびちぢみする。体の中に発光する細菌をすまわせている。|Its mouth stretches out like a tube, and it carries glowing bacteria inside its body.
shimaisaki|シマイサキ|Fourstriped Grunter|2|15|30|EH|ad|c|UA|c|d|d|3|dee,10,6,fork,spin,-,line,aaa,eee,333|r|体に黒いたてじま。うきぶくろを使って「グーグー」と鳴く。|Dark stripes run along its body. It grunts using its swim bladder.
kibire|キチヌ|Yellowfin Seabream|3|25|45|E|ne|x|UA|c|n|d|5|dee,12,8,fork,spin,-,scale,9a9,eee,dc4|r|クロダイの仲間で、腹びれと尻びれが黄色い。川の水がまざる場所が好き。|A black-seabream relative with yellow lower fins. It likes brackish water.
magochi|マゴチ|Bartail Flathead|3|30|60|EH|d|c|U|p|s|b|5|cat,15,4,fan,two,-,spot,986,edc,543|r|上からつぶしたように平たい。砂にかくれて小魚を待ちぶせる。|Flat as if pressed from above. It hides in sand and ambushes small fish.
ishigarei|イシガレイ|Stone Flounder|3|25|50|EH|d|x|WS|b|s|b|4|fla,13,8,rnd,long,-,mott,765,eed,a97|r|体に石のようなかたい板がならぶ。冬に岸の近くで産卵する。|Hard, stone-like plates line its body. It spawns near shore in winter.
mutsugoro|ムツゴロウ|Great Blue-spotted Mudskipper|3|10|18|E|d|c|SU|f|y|a|2|cat,10,4,fan,sail,-,spot,665,997,4cf|r|日本では有明海と八代海の干潟にすむ。泥の上をはね、藻を食べる。|In Japan it lives on the mudflats of the Ariake and Yatsushiro Seas, hopping over mud and eating algae.
warasubo|ワラスボ|Eel Goby|4|20|40|E|n|x|UA|p|d|b|3|eel,15,3,fil,long,hump,none,86a,cac,547|r|日本では有明海にすむハゼの仲間。目はほとんどなく、するどい歯がならぶ。|A goby found in Japan in the Ariake Sea. It has tiny eyes and a mouth full of sharp teeth.
shiomaneki|シオマネキ|Fiddler Crab|2|2|4|E|d|c|SU|b|n|a|1|cra,6,6,none,none,horn,none,765,a98,e85|r|オスの片方のはさみだけがとても大きい。それをふってメスをよぶ。|The male has one giant claw, which he waves to attract females.
akame|アカメ|Japanese Barramundi|5|60|130|E|n|ro|U|p|d|e|9|dee,15,8,rnd,two,hump,scale,889,dde,d33|r|高知や宮崎などの河口にすむ大型魚。暗いところで目が赤く光って見える。|A giant of river mouths in Kochi and Miyazaki. Its eyes shine red in the dark.
katakuchi|カタクチイワシ|Japanese Anchovy|1|6|15|HO|x|x|x|f|n|a|1|lon,9,3,fork,low,-,none,57a,eef,346|r|下あごが短く、口が片方だけに見えることが名前の由来。だしの煮干しになる。|Its short lower jaw gives it a one-sided look. Dried, it makes Japanese soup stock.
kawahagi|カワハギ|Thread-sail Filefish|3|15|30|HK|d|c|UA|c|y|d|3|dee,9,8,fan,mid,horn,mott,a96,edb,764|r|えさをとるのがとても上手で、釣り人は「えさ取り名人」とよぶ。|So good at stealing bait that anglers call it the master bait thief.
umazura|ウマヅラハギ|Black Scraper|2|20|35|H|d|x|x|o|y|d|3|dee,13,6,fan,mid,horn,mott,889,bba,478|r|馬のように長い顔をしたカワハギの仲間。クラゲも食べる。|A filefish with a long, horse-like face. It even eats jellyfish.
makogarei|マコガレイ|Marbled Flounder|2|20|45|H|d|x|AWS|b|s|b|3|fla,12,7,rnd,long,-,spot,875,eed,653|r|ヒラメとは逆に、ふつう目が体の右側にある。ゴカイなどを食べる。|Unlike the olive flounder, its eyes are normally on the right side. It eats worms.
ishimochi|シログチ|Silver Croaker|2|20|35|HE|n|o|UA|b|n|d|3|fus,12,8,rnd,two,-,none,bbb,eee,998|r|「イシモチ」とも。頭の中に大きな耳石があり、うきぶくろで鳴く。|Also called "ishimochi" for the large ear stones in its head. It croaks with its swim bladder.
tachiuo|タチウオ|Largehead Hairtail|4|70|130|HO|en|x|UA|p|s|c|6|eel,20,4,none,long,-,none,cde,fff,9ab|r|刀のような銀色の体。水の中で頭を上にして立つように泳ぐ。|Silver and shaped like a sword. It often hovers upright in the water, head up.
sayori|サヨリ|Japanese Halfbeak|2|20|38|H|d|c|WS|f|n|a|2|lon,15,3,fork,low,bill,line,7ab,eff,e64|r|下あごだけが長くつき出る。水面のすぐ下を群れで泳ぐ。|Only its lower jaw sticks out. Schools glide just beneath the surface.
nezumigochi|ネズミゴチ|Richardson's Dragonet|1|10|22|H|d|x|SUA|b|n|b|1|cat,9,3,fil,two,-,mott,ba8,eec,875|r|砂地で口をのばして虫をつまむ。体はぬるぬるで、えらに小さなとげがある。|It picks worms from the sand with a stretchy mouth. Slimy, with small spines by the gills.
okoze|オニオコゼ|Devil Stinger|4|15|28|HK|n|x|UA|p|s|b|4|cat,10,7,rnd,spin,horn,mott,854,ca8,632|r|ごつごつした顔で岩になりきる。背びれのとげに毒があるので、さわらないこと。|Its lumpy face makes it look like a rock. The back spines are venomous: never touch them.
haokoze|ハオコゼ|Redfin Velvetfish|2|5|10|HT|x|x|x|c|n|a|1|rou,7,6,rnd,spin,horn,mott,c64,eb8,732|r|防波堤でよく見る小さな魚。背びれに毒のとげがあるので注意。|A small fish common around piers. Careful: its back fin has venomous spines.
gonzui|ゴンズイ|Striped Eel Catfish|2|10|25|HT|n|x|UA|b|n|c|2|eel,13,4,fil,two,barb,line,432,ddb,ee9|r|若い魚はボールのようにかたまって泳ぐ。ひれのとげに毒がある。|Young ones swim packed in a ball. The spines on its fins are venomous.
kouika|コウイカ|Golden Cuttlefish|3|10|20|H|ne|x|SW|c|s|d|3|squ,9,8,rnd,none,-,bars,a86,ecb,753|r|体の中に船のような形のかたい甲をもつ。どうの長さで大きさをはかる。|It has a hard, boat-shaped cuttlebone inside. Its size is measured along the mantle.
iidako|イイダコ|Ocellated Octopus|2|10|20|H|n|x|AW|c|n|d|2|oct,7,6,none,none,spot,none,a75,db9,ec6|r|卵がごはんつぶに似ることが名前の由来。うでの付け根に金色の輪がある。|Named for eggs that look like rice grains. It has gold rings near the base of its arms.
torafugu|トラフグ|Tiger Puffer|4|30|70|HO|d|x|WS|c|d|d|6|rou,14,9,rnd,mid,-,spot,445,fff,223|r|強い毒をもつので、調理には免許などの資格がいる。えらの後ろの大きな黒い点が目印。|It is highly poisonous, so only qualified cooks may prepare it. A large black spot marks its side.
houbou|ホウボウ|Red Gurnard|3|20|40|HO|d|x|AWS|b|s|d|3|cat,13,6,fork,two,barb,none,d54,fed,3a8|r|羽のような青緑の胸びれを広げ、指のようなひれで海底を歩く。|It spreads wing-like blue-green fins and walks along the seabed on finger-like rays.
sawara|サワラ|Japanese Spanish Mackerel|4|50|100|OH|ad|c|SA|p|d|a|7|lon,17,6,lun,long,-,spot,68a,eef,456|r|成長すると名前がかわる出世魚。するどい歯で糸を切ることもある。|A fish whose Japanese name changes as it grows. Its sharp teeth can cut a line.
kamasu|アカカマス|Red Barracuda|3|20|40|HO|ae|c|UA|p|d|a|4|lon,14,4,fork,two,beak,none,b86,fed,975|r|とがった口とするどい歯。群れで小魚を追いかける。|A pointed mouth with sharp teeth. Schools of them chase small fish.
kaeruuo|カエルウオ|Rockskipper|2|8|15|T|d|x|UA|f|y|a|1|eel,9,4,rnd,long,horn,mott,776,bbb,554|r|岩の藻をこすりとって食べる。おどろくと水たまりから水たまりへはねて逃げる。|It scrapes algae off rocks and hops from pool to pool when startled.
amefurashi|アメフラシ|Sea Hare|2|15|35|TK|x|r|SU|f|s|d|2|jel,12,7,none,none,horn,spot,643,a86,dc9|r|つつくと紫色の汁を出す、貝の仲間。海藻をもりもり食べる。|A shell-less mollusc that squirts purple ink when poked. It munches on seaweed.
umeboshi|ウメボシイソギンチャク|Beadlet Anemone|1|2|4|T|x|x|x|c|n|d|1|jel,5,7,none,none,-,none,c23,e54,f87|r|しおが引くとしょくしゅをしまい、赤い梅ぼしのように見える。|When the tide goes out it pulls in its tentacles and looks like a red pickled plum.
kobudai|コブダイ|Asian Sheepshead Wrasse|4|50|100|K|d|x|x|c|d|b|8|dee,15,9,rnd,long,hump,none,b65,dba,843|r|オスは頭に大きなこぶができる。生まれたときはメスで、のちにオスになる。|Males grow a huge bump on the head. It starts life as a female and later turns male.
ishigakidai|イシガキダイ|Spotted Knifejaw|4|30|70|K|d|c|UA|c|d|b|7|dee,13,9,fork,spin,beak,mott,ddc,eee,333|r|石垣のようなまだらもよう。くちばしのような歯でウニや貝をかみくだく。|Patterned like a stone wall. Its beak-like teeth crush urchins and shellfish.
kue|クエ|Longtooth Grouper|5|60|130|K|n|x|UA|p|s|b|10|dee,16,9,rnd,spin,hump,saddle,765,ba9,543|r|岩穴にすむハタの大物。釣り人のあこがれで、力がとても強い。|A giant grouper of rocky caves. Tremendously strong, it is a dream catch for anglers.
takanohadai|タカノハダイ|Spottedtail Morwong|2|20|40|KT|d|x|x|b|n|d|3|dee,12,7,fork,spin,barb,bars,ba9,eee,864|r|ななめのしまもようがタカの羽に似る。尾びれには白い点がある。|Its slanted stripes resemble a hawk's feather, and its tail has white dots.
hyoumondako|ヒョウモンダコ|Blue-ringed Octopus|4|5|12|TC|n|x|UA|c|y|d|5|oct,6,5,none,none,spot,spot,cb7,ed9,27e|r|青い輪のもようが光るように目立つ。かまれると命にかかわる毒があり、ぜったいにさわらない。|Its blue rings flash as a warning. Its bite is deadly venomous: never, ever touch one.
kanpachi|カンパチ|Greater Amberjack|4|60|150|OK|ad|c|UA|p|d|a|9|tor,15,7,fork,mid,-,line,b97,eed,cb5|r|正面から見ると、目の上に漢字の「八」の字のようなすじがある。|Seen from the front, dark bands above its eyes form the Japanese character for eight.
tobiuo|トビウオ|Japanese Flying Fish|3|20|35|O|d|c|SU|f|n|e|3|fus,12,4,fork,low,horn,none,46a,eef,9cf|r|大きな胸びれを広げ、水面の上を100m以上も飛ぶことがある。|Spreading its huge fins, it can glide over 100 metres above the waves.
binnaga|ビンナガ|Albacore|4|60|120|O|ad|c|SU|p|d|a|8|tor,14,8,lun,mid,bill,none,358,eef,99a|r|とても長い胸びれをもつマグロ。ツナ缶の材料としてよく使われる。|A tuna with extra-long side fins. It is often used for canned tuna.
aozame|アオザメ|Shortfin Mako|5|150|350|O|x|x|UA|p|d|e|10|sha,18,6,lun,mid,-,none,36a,eef,247|r|サメの中でいちばん速く泳ぐといわれ、水面から高くジャンプする。|Said to be the fastest of all sharks, it can leap high out of the water.
shumokuzame|シュモクザメ|Hammerhead Shark|5|150|350|OC|x|c|U|p|d|c|9|sha,17,5,fil,high,horn,none,898,eee,665|r|かなづちのような形の頭のはしに目がある。ときに大きな群れをつくる。|Its eyes sit at the ends of a hammer-shaped head. It sometimes gathers in large schools.
madara|マダラ|Pacific Cod|3|50|100|DO|x|x|WS|p|s|b|6|fus,16,8,rnd,two,barb,mott,a97,eed,765|r|大きな口でなんでも食べる。冬に浅い海へ来て、たくさんの卵を産む。|It eats almost anything with its big mouth. In winter it comes to shallower water to spawn.
nishin|ニシン|Pacific Herring|1|20|35|HO|x|x|WS|f|n|a|2|fus,11,7,fork,low,-,none,57a,eef,346|r|春に海藻へ卵を産みに岸へ来る。その卵が「かずのこ」。|In spring it comes ashore to lay eggs on seaweed. Those eggs are "kazunoko".
hokke|ホッケ|Okhotsk Atka Mackerel|2|25|50|HK|x|x|SA|o|n|d|3|lon,13,6,fork,long,-,bars,876,eec,654|r|アイナメの仲間。若いころは青緑色で、群れをつくって泳ぐ。|A greenling relative. The young are blue-green and swim in schools.
takaashigani|タカアシガニ|Japanese Spider Crab|5|20|40|D|x|x|x|c|s|c|7|cra,14,7,none,none,horn,spot,d64,fc9,a43|r|世界最大のカニ。あしを広げると3mをこえることもある。大きさは甲らの長さ。|The largest crab in the world: its legs can span over 3 metres. Size here is shell length.
gurukun|タカサゴ|Double-lined Fusilier|2|15|30|C|d|x|x|f|n|a|2|fus,10,4,fork,long,-,line,5ac,eef,fd5|r|沖縄では「グルクン」とよばれる県の魚。大きな群れで泳ぐ。|Okinawa's prefectural fish, known there as "gurukun". It swims in big schools.
nishikiteguri|ニシキテグリ|Mandarinfish|4|4|7|C|e|c|x|c|y|a|1|cat,5,4,fan,sail,-,mott,27c,3cc,f73|r|青とオレンジの派手なもよう。体はねばりのある液でおおわれ、うろこがない。|Dressed in vivid blue and orange. It has no scales, just a coat of slime.
aobudai|アオブダイ|Knobsnout Parrotfish|3|40|80|CK|d|x|x|c|d|d|6|dee,14,8,fan,long,hump,scale,38a,6bc,e97|r|かたい歯でサンゴや岩の藻をかじる。毒をもつことがあり、食べない方がよい。|Its hard teeth scrape algae and coral. It can carry a dangerous poison, so it is best not eaten.
herayagara|ヘラヤガラ|Trumpetfish|3|40|80|C|d|x|x|p|y|a|2|lon,18,3,fan,two,tube,line,a75,ec9,543|r|大きな魚の背にぴったりくっついて、かくれながら小魚に近づく。|It hides behind bigger fish and sneaks up on its prey.
oniokoze|オニダルマオコゼ|Reef Stonefish|4|20|40|C|x|x|x|p|s|b|5|rou,12,8,fan,spin,horn,mott,765,a98,b54|r|石とそっくりで、とても強い毒のとげをもつ。海ではぜったいにふまないこと。|A perfect copy of a stone, armed with extremely venomous spines. Never step on one.
hamafuefuki|ハマフエフキ|Spangled Emperor|3|40|80|C|ne|x|x|c|d|b|7|dee,13,8,fork,spin,-,scale,ba7,eec,6be|r|口をとがらせた顔が口ぶえをふくように見える。沖縄では「タマン」とよぶ。|Its pointed lips look as if it is whistling. In Okinawa it is called "taman".
kinmedai|キンメダイ|Splendid Alfonsino|3|25|50|D|x|x|x|p|s|d|4|dee,11,8,lun,mid,-,none,e33,f98,fc5|r|深い海で金色に光る大きな目。体はまっ赤で、水の中では目立ちにくい。|Its big eyes shine gold. Its bright red body is actually hard to see in deep water.
nodoguro|アカムツ|Blackthroat Seaperch|3|20|40|D|x|x|UA|p|s|d|4|dee,10,7,fork,two,-,none,d54,fcb,733|r|口の中が黒いので「ノドグロ」ともよばれる。脂がのった高級魚。|Also called "nodoguro" because the inside of its mouth is black. A rich, prized fish.
mizuuo|ミズウオ|Longnose Lancetfish|4|80|150|D|n|x|x|p|d|c|4|eel,19,4,fork,sail,-,none,99b,cce,557|r|帆のような大きな背びれ。胃の中のものがあまり消化されないので、調査に役立つ。|It has a sail-like fin. Food stays whole in its stomach, which helps scientists study the deep sea.
mendako|メンダコ|Flapjack Octopus|4|10|20|D|x|x|x|c|y|d|2|oct,8,3,none,none,horn,none,e65,fa8,c43|r|うでの間の膜が広く、まるくて平たい。頭の上のひれをぱたぱたさせて泳ぐ。|Round and flat, with webbed arms. It swims by flapping the little fins on its head.
sakuraebi|サクラエビ|Sakura Shrimp|2|3|5|D|n|c|SA|f|n|a|1|shr,6,2,fan,none,-,glow,f9a,fdd,c56|r|日本では駿河湾でとれることで有名。夜になると浅いところへ上がってくる。|Famous in Japan's Suruga Bay. It rises to shallower water at night.
itoyo|イトヨ|Three-spined Stickleback|2|4|9|RI|d|x|WS|i|n|a|1|fus,7,3,fan,spin,-,bars,8a9,ddd,d44|r|背中にとげが3本。春、オスは水草で巣をつくって子育てをする。|It has three spines on its back. In spring the male builds a nest and raises the young.
komai|コマイ|Saffron Cod|2|20|40|IH|x|x|W|b|n|d|2|lon,12,5,fork,two,barb,mott,875,edc,654|r|冬、氷の下で釣れるタラの仲間。北海道では干物にする。|A cod relative caught beneath the winter ice. In Hokkaido it is dried and eaten.
matoudai|マトウダイ|John Dory|3|25|50|DH|x|x|AW|p|s|d|4|dee,12,10,fan,sail,spot,none,997,ddc,333|r|体の横に、弓の的のような黒い丸がある。口を前にのばして小魚をすいこむ。|A round black spot like an archery target marks its side. It shoots its mouth forward to suck in small fish.
nushipond|ハスヌシ|Old Lotus Lord|5|90|160|P|x|x|x|o|s|c|8|dee,17,10,fan,long,barb,scale,574,cd8,e9a|f|【架空の生きもの】ため池のぬし。背中にハスが根をはり、100年ぶんの花を咲かせてきた。|[Fictional creature] Lord of the pond. A lotus has rooted on its back and bloomed for a hundred years.
nushiriver|カワナガレノオオナマズ|Great River Whisker|5|120|220|R|x|x|x|p|d|b|9|cat,18,8,fan,long,barb,bars,654,db8,e84|f|【架空の生きもの】川のぬし。ひげで川上の雨を感じとり、大水の前に小魚を逃がすという。|[Fictional creature] Lord of the river. Its whiskers feel far-off rain, and it leads small fish to safety.
nushistream|ミネノシラヌシ|White Lord of the Peaks|5|70|120|S|x|x|x|p|d|e|9|fus,17,7,fan,sail,-,grad,dee,fff,8cf|f|【架空の生きもの】渓流のぬし。雪どけ水から生まれたといわれる、まっ白な大マス。|[Fictional creature] Lord of the stream. A pure white giant trout said to be born from melting snow.
nushiestuary|シオヒキノミコ|Tide-calling Priestess|5|100|180|E|x|x|x|p|s|e|9|lon,20,7,fan,sail,barb,line,7bb,fee,e66|f|【架空の生きもの】河口のぬし。長いひれをふると、しおが満ちはじめるという。|[Fictional creature] Lord of the river mouth. The tide is said to rise when it waves its long fins.
nushiharbour|オオイカリダイ|Old Anchor Bream|5|80|150|H|x|x|x|c|d|b|9|dee,18,11,lun,spin,horn,scale,456,abc,c84|f|【架空の生きもの】港のぬし。むかし沈んだ船のいかりを、頭にのせたまま泳いでいる。|[Fictional creature] Lord of the harbour. It swims with the anchor of a long-lost ship on its head.
nushitide|シオダマリノタイコウ|Emperor of the Pools|5|40|70|T|x|x|x|c|s|d|7|cra,15,12,none,none,horn,grad,a3c,fbe,fd5|f|【架空の生きもの】潮だまりのぬし。こうらに小さな海をひとつ背負うカニ。|[Fictional creature] Lord of the tide pools. A crab that carries a tiny sea on its shell.
nushirocky|アラナミダイオウ|Storm-wave King|5|100|190|K|x|x|x|p|d|b|10|dee,19,12,rnd,sail,hump,bars,234,89a,eef|f|【架空の生きもの】磯のぬし。体あたりで大波をはね返すという、岩のような大魚。|[Fictional creature] Lord of the rocky shore. This boulder of a fish is said to knock back great waves.
nushiopen|テンカイマグロ|Sky-sea Tuna|5|200|400|O|x|x|x|p|d|a|10|tor,20,10,lun,sail,-,spot,136,bdf,fe8|f|【架空の生きもの】沖のぬし。背中に星空がうつり、夜の海では空と見分けがつかない。|[Fictional creature] Lord of the open sea. Stars mirror on its back until sea and sky look the same.
nushireef|サンゴノオオジョウ|Coral Queen|5|80|140|C|x|x|x|f|s|e|9|ang,16,13,fan,sail,-,grad,f6a,fde,5de|f|【架空の生きもの】さんご礁の女王。ひれのふちに、小さな生きたサンゴがさいている。|[Fictional creature] Queen of the reef. Tiny living corals bloom along the edges of her fins.
nushideep|ワダツミノトモシビ|Lamp of the Abyss|5|150|300|D|x|x|x|g|s|c|10|lon,24,9,fil,sail,lure,glow,124,358,8ff|f|【架空の生きもの】深海のぬし。まよった船を、頭のあかりで港まで送るという。|[Fictional creature] Lord of the deep. Its lamp is said to guide lost ships home.
nushiice|ヒョウガノコキュウ|Glacier's Breath|5|90|170|I|x|x|x|p|s|b|9|sha,16,8,fan,sail,-,grad,9df,fff,69c|f|【架空の生きもの】氷の下のぬし。息をはくたび、湖の氷が大きな音で鳴る。|[Fictional creature] Lord beneath the ice. Each breath it takes makes the lake ice sing.
nushinight|ツキヨミノウロコ|Moonlit Elder|5|100|200|N|n|x|x|f|s|c|9|fus,18,9,fil,sail,barb,glow,225,88c,fea|f|【架空の生きもの】夜の湖のぬし。水にうつった月を食べて、月と同じように満ち欠けする。|[Fictional creature] Lord of the night lake. It eats the moon's reflection and waxes and wanes with it.
`;
  const SEASON = { S: 0, U: 1, A: 2, W: 3 }, TIMES = { a: 0, d: 1, e: 2, n: 3 }, WX = { c: 0, o: 1, r: 2 };
  const LOCS = 'PRSEHTKOCDIN';
  const maskOf = (s, map, n) => { if (s === 'x') return (1 << n) - 1; let m = 0; for (const ch of s) { if (!(ch in map)) throw new Error('bad mask ' + s); m |= 1 << map[ch]; } return m; };
  const SHAPES = ['fus', 'dee', 'lon', 'eel', 'fla', 'rou', 'tor', 'cat', 'ang', 'ray', 'sea', 'squ', 'oct', 'cra', 'shr', 'jel', 'tur', 'sha'];
  const FISH = [];
  RAW.split('\n').forEach(line => {
    line = line.trim(); if (!line) return;
    const f = line.split('|'); if (f.length !== 18) throw new Error('fish line has ' + f.length + ' fields: ' + f[0]);
    const a = f[14].split(',');
    FISH.push({
      i: FISH.length, key: f[0], ja: f[1], en: f[2], r: +f[3], min: +f[4], max: +f[5],
      loc: f[6].split('').map(ch => LOCS.indexOf(ch)), time: maskOf(f[7], TIMES, 4), wx: maskOf(f[8], WX, 3), season: maskOf(f[9], SEASON, 4),
      diet: f[10], bite: f[11], fight: f[12], pow: +f[13],
      art: { shape: a[0], L: +a[1], D: +a[2], tail: a[3], fin: a[4], ext: a[5], pat: a[6], c1: '#' + a[7], c2: '#' + a[8], c3: '#' + a[9] },
      boss: f[0].startsWith('nushi'), kind: f[15], noteJa: f[16], noteEn: f[17],
    });
  });
  const api = { FISH, LOCS, SHAPES, COUNT: FISH.length };
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  root.FishingFish = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
