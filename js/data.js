// ゲームの中身（食材・調理法・発見・お客）はすべてこのファイルで調整できます。

export const TASTES = { ama: '甘味', shio: '塩味', san: '酸味', niga: '苦味', uma: '旨味', koku: 'コク' };
export const TAGS = ['カリカリ', '香ばしい', 'とろとろ', 'ふわふわ', 'シャキシャキ', 'もちもち'];

// kind: 野菜 / 肉魚 / 卵乳 / 主食 / 調味 / 甘味   raw: true は加熱必須
export const FOODS = {
  tomato:   { name: 'トマト',     kind: '野菜', t: { ama: 1, san: 2, uma: 1 } },
  onion:    { name: '玉ねぎ',     kind: '野菜', t: { ama: 1, niga: 1 }, tag: 'シャキシャキ' },
  potato:   { name: 'じゃがいも', kind: '野菜', t: { ama: 1, uma: 1 }, raw: true },
  cabbage:  { name: 'キャベツ',   kind: '野菜', t: { ama: 1 }, tag: 'シャキシャキ' },
  pepper:   { name: 'ピーマン',   kind: '野菜', t: { niga: 2 }, tag: 'シャキシャキ' },
  mushroom: { name: 'きのこ',     kind: '野菜', t: { uma: 2 }, raw: true },
  pork:     { name: '豚バラ',     kind: '肉魚', t: { uma: 2, koku: 2 }, raw: true },
  chicken:  { name: '鶏むね',     kind: '肉魚', t: { uma: 2 }, raw: true },
  salmon:   { name: '塩鮭',       kind: '肉魚', t: { uma: 2, shio: 2 }, raw: true },
  egg:      { name: '卵',         kind: '卵乳', t: { uma: 1, koku: 1 }, tag: 'とろとろ' },
  tofu:     { name: '豆腐',       kind: '卵乳', t: { uma: 1 }, tag: 'ふわふわ' },
  cheese:   { name: 'チーズ',     kind: '卵乳', t: { shio: 1, uma: 1, koku: 2 }, tag: 'もちもち' },
  rice:     { name: 'ごはん',     kind: '主食', t: { ama: 1 }, tag: 'もちもち' },
  bread:    { name: '食パン',     kind: '主食', t: { ama: 1 }, tag: 'ふわふわ' },
  apple:    { name: 'りんご',     kind: '甘味', t: { ama: 2, san: 1 }, tag: 'シャキシャキ' },
  pudding:  { name: 'プリン',     kind: '甘味', t: { ama: 3, koku: 1 }, tag: 'とろとろ' },
  miso:     { name: '味噌',       kind: '調味', t: { shio: 2, uma: 2 } },
  soy:      { name: '醤油',       kind: '調味', t: { shio: 3, uma: 1 } },
  lemon:    { name: 'レモン',     kind: '調味', t: { san: 3, niga: 1 } },
  butter:   { name: 'バター',     kind: '調味', t: { shio: 1, koku: 3 } },
};

export const METHODS = {
  yaku:  { name: '焼く',   short: '焼', t: { uma: 1 }, tag: '香ばしい', text: '旨+1' },
  niru:  { name: '煮る',   short: '煮', t: { shio: -1, san: -1, niga: -1 }, tag: 'とろとろ', text: '塩酸苦−1' },
  ageru: { name: '揚げる', short: '揚', t: { koku: 2 }, tag: 'カリカリ', text: 'コク+2' },
  musu:  { name: '蒸す',   short: '蒸', t: { ama: 1, koku: -1 }, tag: 'ふわふわ', text: '甘+1 コク−1' },
};

// 大化け：食材 × 調理法 の特別な変化。t は通常の変化に「加えて」起こる。
export const SPECIALS = {
  'tomato:yaku':   { name: '焼きトマト',         t: { uma: 2, ama: 1 },  text: '水分が飛んで、旨味がぎゅっと濃くなった' },
  'onion:niru':    { name: '飴色玉ねぎ',         t: { ama: 2, uma: 1 },  text: '辛みが消えて、甘さが顔を出した' },
  'potato:ageru':  { name: 'フライドポテト',     t: { uma: 1, shio: 1 }, text: '誰も手が止められない味になった' },
  'potato:musu':   { name: 'ほっこり芋',         t: { ama: 2 },          text: 'でんぷんがほどけて甘くなった' },
  'cabbage:musu':  { name: '蒸しキャベツ',       t: { ama: 2 },          text: '芯まで甘くなった' },
  'cabbage:yaku':  { name: '焦がしキャベツ',     t: { uma: 2 },          text: '焦げ目がソースのような旨味に' },
  'pepper:ageru':  { name: '素揚げピーマン',     t: { niga: -2, ama: 1 }, text: '油が苦味を包み、すっかり消えた' },
  'mushroom:yaku': { name: '焼ききのこ',         t: { uma: 2 },          text: '香りと旨味が一気に開いた' },
  'pork:niru':     { name: 'とろける角煮',       t: { uma: 2, koku: -1 }, text: '脂が落ち、箸で切れるやわらかさに' },
  'chicken:ageru': { name: '唐揚げ',             t: { uma: 2 },          text: '肉汁が衣の中に閉じ込められた' },
  'chicken:musu':  { name: 'しっとり蒸し鶏',     t: { uma: 1 }, tag: 'とろとろ', text: 'パサつかず、しっとり仕上がった' },
  'salmon:yaku':   { name: '皮パリ焼き鮭',       t: { uma: 1 }, tag: 'カリカリ', text: '皮がパリッと焼けた' },
  'egg:musu':      { name: '茶碗蒸し',           t: { uma: 1 }, tag: 'とろとろ', text: 'ふるふるに固まった' },
  'tofu:ageru':    { name: '厚揚げ',             t: { uma: 2 }, tag: 'ふわふわ', text: '外はカリッ、中はふわふわ' },
  'cheese:yaku':   { name: 'とろけるチーズ',     t: { uma: 1 }, tag: 'とろとろ', text: '糸を引いて溶けだした' },
  'rice:yaku':     { name: 'おこげ',             t: { uma: 1 }, tag: 'カリカリ', text: '鍋底のごちそうが生まれた' },
  'rice:niru':     { name: 'おかゆ',             t: { ama: 1, uma: 1 },  text: '米の甘さがやさしく溶けだした' },
  'bread:yaku':    { name: 'トースト',           t: { ama: 1 }, tag: 'カリカリ', text: 'こんがり、いい音がする' },
  'apple:yaku':    { name: '焼きりんご',         t: { ama: 2 }, tag: 'とろとろ', text: '蜜があふれてきた' },
  'pudding:yaku':  { name: 'ブリュレ',           t: { niga: 1 }, tag: 'カリカリ', text: '表面が飴になって、パリンと割れる' },
  'miso:yaku':     { name: '焼き味噌',           t: { uma: 2 },          text: '香りだけで白飯がすすむ' },
  'soy:yaku':      { name: '焦がし醤油',         t: { uma: 2 },          text: '縁日の匂いがしてきた' },
  'lemon:niru':    { name: 'レモンジャム',       t: { ama: 2 },          text: '皮の苦味が抜け、甘酸っぱくなった' },
  'butter:yaku':   { name: '焦がしバター',       t: { uma: 2 },          text: 'ナッツのような香りが立った' },
};

// 相性。items は「それぞれの組から1つずつ」含まれていれば成立。rule は味や食感での成立条件。
export const PAIRS = [
  { id: 'italy',   name: 'トマトとチーズの約束', items: [['tomato'], ['cheese']], hint: '赤と黄の、イタリアの定番' },
  { id: 'batasho', name: '禁断のバター醤油',     items: [['butter'], ['soy']], hint: 'コクと塩気の、罪な組み合わせ' },
  { id: 'oyako',   name: '親子の再会',           items: [['chicken'], ['egg']], hint: 'どちらが先だったのか' },
  { id: 'tkg',     name: '黄金のたまごごはん',   items: [['egg'], ['rice']], hint: '朝の茶碗の上で出会う' },
  { id: 'teishoku', name: '定食屋の炒めもの',    items: [['pork'], ['cabbage', 'pepper']], hint: '肉と、炒めておいしい緑の野菜' },
  { id: 'fruit',   name: '肉と果実のソース',     items: [['pork'], ['apple']], hint: '脂の多い肉に、くだもの' },
  { id: 'misoshiru', name: '味噌汁のたましい',   items: [['miso'], ['tofu']], hint: '毎朝のお椀の中身' },
  { id: 'jagabata', name: '屋台のじゃがバター',  items: [['potato'], ['butter']], hint: '縁日の、ほくほくのやつ' },
  { id: 'uni',     name: 'まさかのウニ',         items: [['pudding'], ['soy']], hint: '甘い×しょっぱい＝海の幸？' },
  { id: 'morning', name: '喫茶店のモーニング',   items: [['bread'], ['egg', 'butter']], hint: 'コーヒーが飲みたくなる' },
  { id: 'lemontori', name: 'レモンをしぼった鶏', items: [['chicken'], ['lemon']], hint: '勝手にかけると怒られる' },
  { id: 'hoil',    name: '北の港のホイル焼き',   items: [['salmon'], ['butter', 'mushroom']], hint: '北の魚を、銀紙で包むなら' },
  { id: 'chanchan', name: '漁師のちゃんちゃん焼き', items: [['salmon'], ['miso']], hint: '北の魚と、発酵の力' },
  { id: 'kinoko',  name: '森のバターソテー',     items: [['mushroom'], ['butter']], hint: '森の香りに、乳のコク' },
  { id: 'ringo',   name: 'りんごとチーズの前菜', items: [['apple'], ['cheese']], hint: 'くだものを、ワインの友に' },
  { id: 'gratin',  name: 'いもとチーズの深い仲', items: [['potato'], ['cheese']], hint: 'オーブンの中で溶けあう' },
  { id: 'amakara', name: '甘じょっぱい無限ループ', rule: d => d.t.ama >= 3 && d.t.shio >= 3, hint: '甘味3と塩味3がそろうと' },
  { id: 'amazu',   name: '甘酸っぱい初恋',       rule: d => d.t.ama >= 3 && d.t.san >= 3, hint: '甘味3と酸味3がそろうと' },
  { id: 'sappari', name: 'こってりをさっぱりで', rule: d => d.t.koku >= 4 && d.t.san >= 2, hint: 'コク4を、酸味2が引きしめる' },
  { id: 'sotokari', name: '外カリ中とろの対比',  rule: d => d.tags.has('カリカリ') && d.tags.has('とろとろ'), hint: '正反対の食感がひと皿に' },
];

export const NG_PAIR = { id: 'maigo', name: 'デザートの迷子', text: 'プリンが、おかずの中で居場所をなくしている' };

// ---- お客の要望。c は判定条件、q はお客の言いまわし ----
const min = (k, n) => ({ label: `${TASTES[k]} ${n}以上`, now: d => d.t[k], test: d => d.t[k] >= n });
const max = (k, n) => ({ label: n ? `${TASTES[k]} ${n}以下` : `${TASTES[k]} なし`, now: d => d.t[k], test: d => d.t[k] <= n });
const tag = g => ({ label: `「${g}」がある`, test: d => d.tags.has(g) });
const noTag = (...g) => ({ label: `${g.map(x => `「${x}」`).join('')}がない`, test: d => !g.some(x => d.tags.has(x)) });
const kind = (k, label) => ({ label: `${label ?? k}を使う`, test: d => d.items.some(i => FOODS[i.id].kind === k) });
const use = (...ids) => ({ label: `${ids.map(i => FOODS[i].name).join('か')}を使う`, test: d => d.items.some(i => ids.includes(i.id)) });
const hot = n => ({ label: `加熱した食材が${n}つ以上`, now: d => d.items.filter(i => i.cooks.length).length, test: d => d.items.filter(i => i.cooks.length).length >= n });
const atLeast = n => ({ label: `食材${n}つ以上`, now: d => d.items.length, test: d => d.items.length >= n });
const atMost = n => ({ label: `食材${n}つ以下`, now: d => d.items.length, test: d => d.items.length <= n });
const textures = n => ({ label: `食感・香りが${n}種類以上`, now: d => d.tags.size, test: d => d.tags.size >= n });
const synergy = n => ({ label: '相性をひとつ以上決める', test: d => d.pairs.length >= n });
const unheated = { label: '生のまま使う食材がある', test: d => d.items.some(i => !i.cooks.length) };

export const CUSTOMERS = {
  cold: { name: '風邪気味の会社員', intro: '朝から、どうも寒気がして……。', sub: '風邪に負けるな',
    look: { skin: '#f2c9a5', hair: '#3a2b28', style: 'short', cloth: '#5b6f8f', acc: 'mask' },
    wishes: [
      { q: 'のどを、するっと通るものがいいです', c: tag('とろとろ') },
      { q: '胃にもたれると、つらくて', c: max('koku', 2) },
      { q: '体の芯から温まりたいです', c: hot(2) },
      { q: '薄味でお願いします', c: max('shio', 2) },
    ] },
  student: { name: '給料日前の学生', intro: '給料日まであと3日！ でも心は貴族でいたい！', sub: '財布は空でも心は満腹',
    look: { skin: '#e8b48a', hair: '#7a4a21', style: 'spiky', cloth: '#e2482d' },
    wishes: [
      { q: 'ごちそう感がほしいです、とにかく旨いやつ！', c: min('uma', 6) },
      { q: '明日の昼まで腹がもつやつで！', c: kind('主食', '主食（ごはん・食パン）') },
      { q: '匂いだけでテンションが上がりたい！', c: tag('香ばしい') },
      { q: 'いろいろ入ってると豪華に見えます！', c: atLeast(4) },
    ] },
  kid: { name: '野菜ぎらいの小学生', intro: 'ママが野菜も食べなさいって。……えー。', sub: '野菜なんてこわくない',
    look: { skin: '#f6d2b0', hair: '#2d2422', style: 'bob', cloth: '#ffd23c', small: true },
    wishes: [
      { q: 'しょうがないから、野菜はちょっとだけ入れていいよ', c: kind('野菜') },
      { q: 'にがいのは、ぜったいやだ！', c: max('niga', 0) },
      { q: 'サクサクしてるのは好き！', c: tag('カリカリ') },
      { q: 'あまいと、うれしいな', c: min('ama', 4) },
    ] },
  diet: { name: 'ダイエット中の美容師', intro: '夏までに、って毎年言ってるんですけどね。', sub: '罪悪感ゼロの夜',
    look: { skin: '#f0c4a0', hair: '#d9688a', style: 'long', cloth: '#2f3a3f' },
    wishes: [
      { q: '脂っこいのは、今日はなしで', c: max('koku', 1) },
      { q: 'よく噛んで食べた気になりたいんです', c: tag('シャキシャキ') },
      { q: 'でも、味気ないのはイヤ。旨味はしっかり！', c: min('uma', 5) },
      { q: '甘いのは控えてるので……', c: max('ama', 3) },
    ] },
  nurse: { name: '夜勤明けの看護師', intro: 'やっと終わった……。長い夜でした。', sub: 'おつかれさまの朝',
    look: { skin: '#e9b993', hair: '#4a3328', style: 'bun', cloth: '#8fd0d6' },
    wishes: [
      { q: '疲れに効く、すっぱいものを体が求めてます', c: min('san', 3) },
      { q: '今日は自分を甘やかして、こってりいきます', c: min('koku', 4) },
      { q: 'あったかいごはんを、しばらく食べてなくて', c: hot(2) },
      { q: 'お肉か魚で、力をつけたいです', c: kind('肉魚', '肉か魚') },
    ] },
  carpenter: { name: '仕事あがりの大工', intro: 'おう、今日も暑かったな！ まず一杯！', sub: '一杯目のおともに',
    look: { skin: '#c98c5e', hair: '#241c1a', style: 'headband', cloth: '#31507a', acc: 'beard' },
    wishes: [
      { q: '汗かいたからよ、しょっぱいもんが食いてえ', c: min('shio', 3) },
      { q: '揚げたての、いい音がするやつ頼む', c: tag('カリカリ') },
      { q: 'ちょいと苦いのが、大人の味ってもんよ', c: min('niga', 1) },
      { q: '野郎に甘いもんは出すなよ', c: max('ama', 2) },
    ] },
  writer: { name: '締め切り前の小説家', intro: 'あと30枚……。頭が、頭が動かない……。', sub: '最終章まであと少し',
    look: { skin: '#f3d3b8', hair: '#6d6a75', style: 'messy', cloth: '#7a5a86', acc: 'glasses' },
    wishes: [
      { q: '脳が糖を求めています。とびきり甘く', c: min('ama', 5) },
      { q: '甘いだけでは凡庸です。塩気という伏線を', c: min('shio', 2) },
      { q: '雲をつかむような食感で、現実を忘れたい', c: tag('ふわふわ') },
      { q: '片手で済むよう、品数は少なく', c: atMost(3) },
    ] },
  grandma: { name: '近所のおばあちゃん', intro: 'あらまあ、いい匂いがしたもんだから。', sub: 'あの日の台所',
    look: { skin: '#f0cba8', hair: '#d9d6d2', style: 'bun', cloth: '#9a5f7d', acc: 'glasses' },
    wishes: [
      { q: '歯がねえ、かたいものはもうだめなの', c: noTag('カリカリ', 'シャキシャキ') },
      { q: '昔ながらの、なつかしい味がいいわ', c: use('miso', 'soy') },
      { q: 'ふんわりしたものは、ほっとするわね', c: tag('ふわふわ') },
      { q: '自然な甘みがあると、うれしいわ', c: min('ama', 3) },
    ] },
  critic: { name: '辛口の料理評論家', intro: 'ほう、ここが噂の店ですか。……ふむ。', sub: '黙らせる一皿',
    look: { skin: '#eac3a0', hair: '#1e1a1d', style: 'slick', cloth: '#23202b', acc: 'mustache' },
    wishes: [
      { q: '素材と素材が、響きあっていなければ', c: synergy(1) },
      { q: 'ひと口ごとに、違う表情が見たいですね', c: textures(3) },
      { q: '余計なものは、皿に載せないこと', c: atMost(3) },
      { q: '旨味の弱い皿に、語る価値はありません', c: min('uma', 6) },
    ] },
  runner: { name: 'レース前日のランナー', intro: '明日、初めてのフルマラソンなんです！', sub: '42.195kmの前夜祭',
    look: { skin: '#d79f72', hair: '#2b2320', style: 'pony', cloth: '#ff7a3d' },
    wishes: [
      { q: 'エネルギーになる炭水化物を！', c: kind('主食', '主食（ごはん・食パン）') },
      { q: '筋肉のために、お肉かお魚も！', c: kind('肉魚', '肉か魚') },
      { q: '走ると重くなるので、脂は控えめで！', c: max('koku', 3) },
      { q: '汗で出ていく塩分も、先に入れておきたいです！', c: min('shio', 3) },
    ] },
  heart: { name: '失恋した常連さん', intro: '……いつもの席、空いてる？ ひとりだけど。', sub: '涙はスパイス',
    look: { skin: '#f4cdb0', hair: '#5a3524', style: 'long', cloth: '#4f7fa8' },
    wishes: [
      { q: '涙よりしょっぱいやつ、ちょうだい', c: min('shio', 4) },
      { q: 'とろけて、ぜんぶ忘れたい', c: tag('とろとろ') },
      { q: 'カロリー？ 今日は知らない', c: min('koku', 5) },
      { q: '甘い思い出も……すこしだけ', c: min('ama', 3) },
    ] },
  traveler: { name: '外国からの旅行者', intro: 'コンニチハ！ ニッポン、はじめてデス！', sub: 'はじめてのニッポン',
    look: { skin: '#f7dcc6', hair: '#e0a53a', style: 'curly', cloth: '#3f9a6b' },
    wishes: [
      { q: 'UMAMI！ 本物のウマミ、知りたいデス！', c: min('uma', 6) },
      { q: 'モチモチ、というコトバ、食べてみたいデス', c: tag('もちもち') },
      { q: 'フレッシュな、生の素材も好きデス！', c: unheated },
      { q: 'ミソかショーユ、おねがいシマス！', c: use('miso', 'soy') },
    ] },
};

export const RULES = {
  days: 7, moves: 6, startFridge: 8, offers: 6, picks: 2, bonusPicks: 3, bonusScore: 90, lives: 3, maxCooks: 2,
  wish: 20, special: 5, pair: 10, texture: 5, raw: -20, kudoi: -10, kudoiAt: 9, bitter: -10, bitterAt: 4, ng: -15,
  goal: d => 40 + d * 5, // d日目の合格点（1日目45点 → 7日目75点）
};
