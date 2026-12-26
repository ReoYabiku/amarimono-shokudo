import { FOODS, METHODS, SPECIALS, PAIRS, NG_PAIR, CUSTOMERS, RULES, TASTES } from './data.js';

const add = (t, d = {}) => { for (const k in d) t[k] = Math.max(0, (t[k] ?? 0) + d[k]); };
const zero = () => Object.fromEntries(Object.keys(TASTES).map(k => [k, 0]));

/** 食材1つの状態。known を渡すと、未発見の大化けは反映せず unknown に入れる（予告用） */
export function evalItem(item, known) {
  const f = FOODS[item.id], t = zero(), tags = new Set(), specials = [], unknown = [];
  add(t, f.t);
  if (!item.cooks.length && f.tag) tags.add(f.tag); // 生の食感は加熱すると失われる
  for (const m of item.cooks) {
    add(t, METHODS[m].t); tags.add(METHODS[m].tag);
    const key = `${item.id}:${m}`, s = SPECIALS[key];
    if (!s) continue;
    if (known && !known.has(key)) { unknown.push(key); continue; }
    add(t, s.t); if (s.tag) tags.add(s.tag); specials.push(key);
  }
  return { ...item, t, tags, specials, unknown, isRaw: !!f.raw && !item.cooks.length };
}

export function evalDish(plate, known) {
  const items = plate.map(i => evalItem(i, known));
  const d = { items, t: zero(), tags: new Set(), specials: [], pairs: [], minus: [] };
  for (const i of items) { add(d.t, i.t); i.tags.forEach(x => d.tags.add(x)); d.specials.push(...i.specials); }
  const has = ids => plate.some(i => ids.includes(i.id));
  for (const p of PAIRS) if ((p.items ? p.items.every(has) : p.rule(d)) && (!known || known.has(p.id))) d.pairs.push(p.id);
  for (const i of items) if (i.isRaw) d.minus.push({ text: `${FOODS[i.id].name}が生のまま`, pt: RULES.raw });
  for (const k in TASTES) if (d.t[k] >= RULES.kudoiAt) d.minus.push({ text: `${TASTES[k]}が強すぎてくどい`, pt: RULES.kudoi });
  if (d.t.niga >= RULES.bitterAt) d.minus.push({ text: '苦すぎる', pt: RULES.bitter });
  if (has(['pudding']) && items.some(i => ['野菜', '肉魚'].includes(FOODS[i.id].kind)) && (!known || known.has(NG_PAIR.id)))
    d.minus.push({ id: NG_PAIR.id, text: NG_PAIR.name, pt: RULES.ng });
  return d;
}

export const wishesOf = v => v.wishes.map(i => ({ key: `${v.who}:${i}`, ...CUSTOMERS[v.who].wishes[i] }));

export function judge(plate, visit) {
  const d = evalDish(plate);
  const wishes = wishesOf(visit).map(w => ({ ...w, ok: w.c.test(d), now: w.c.now?.(d) }));
  const texture = Math.max(0, d.tags.size - 1) * RULES.texture;
  const score = Math.max(0, wishes.filter(w => w.ok).length * RULES.wish + d.pairs.length * RULES.pair
    + d.specials.length * RULES.special + texture + d.minus.reduce((a, m) => a + m.pt, 0));
  return { dish: d, wishes, texture, score };
}

export const movesUsed = (plate, asked) => plate.reduce((a, i) => a + 1 + i.cooks.length, 0) + (asked ? 1 : 0);

// ---- 進行 ----
export const shuffle = (a, r = Math.random) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export const makeVisit = (who, r = Math.random) =>
  ({ who, wishes: shuffle([...CUSTOMERS[who].wishes.keys()], r).slice(0, 3).sort() });

/** 最初の冷蔵庫。種類が偏って詰まないよう、各グループから必ず入れる */
export function startFridge(r = Math.random) {
  const of = (...k) => shuffle(Object.keys(FOODS).filter(i => k.includes(FOODS[i].kind)), r);
  const base = [...of('野菜').slice(0, 2), ...of('肉魚').slice(0, 1), ...of('卵乳').slice(0, 1), ...of('主食').slice(0, 1), ...of('調味').slice(0, 1)];
  const rest = shuffle(Object.keys(FOODS).filter(i => !base.includes(i)), r);
  return [...base, ...rest].slice(0, RULES.startFridge);
}

/** 買い出しの品ぞろえ。冷蔵庫にないものを優先する */
export function makeOffers(fridge, r = Math.random) {
  const ids = shuffle(Object.keys(FOODS), r);
  return [...ids.filter(i => !fridge.includes(i)), ...ids.filter(i => fridge.includes(i))].slice(0, RULES.offers);
}

export const rankOf = s => s >= 110 ? '伝説' : s >= 90 ? '絶品' : s >= 70 ? '上出来' : s >= 50 ? 'まずまず' : '残念';

// ---- 料理名 ----
export function dishName(plate, visit) {
  const d = evalDish(plate), { t, tags } = d;
  const kindOf = i => FOODS[i.id].kind;
  const order = ['肉魚', '野菜', '卵乳', '甘味', '主食', '調味'];
  const sorted = [...d.items].sort((a, b) => order.indexOf(kindOf(a)) - order.indexOf(kindOf(b)));
  const staple = sorted.find(i => kindOf(i) === '主食');
  const mains = sorted.filter(i => i !== staple && kindOf(i) !== '調味');
  const sauce = sorted.filter(i => kindOf(i) === '調味').map(i => FOODS[i.id].name).slice(0, 2).join('');
  const label = i => i.specials.length ? SPECIALS[i.specials.at(-1)].name : FOODS[i.id].name;
  const mood = d.pairs.includes('uni') ? '背徳の' : t.niga >= 2 ? '大人の' : t.koku >= 6 ? '罪深き' : t.ama >= 6 ? '甘い誘惑の'
    : t.san >= 4 ? '目の覚める' : t.uma >= 8 ? '旨味あふれる' : tags.size >= 4 ? '百面相の' : tags.has('とろとろ') ? 'とろける'
    : tags.has('ふわふわ') ? '夢見る' : tags.has('カリカリ') ? '小気味よい' : tags.has('シャキシャキ') ? '目覚めの' : '素顔の';
  let body;
  if (!mains.length) body = staple ? `${sauce}${label(staple)}` : `${sauce}そのまんま`;
  else {
    const [a, b] = mains;
    const names = b ? `${label(a)}と${label(b)}` : label(a);
    const last = a.cooks.at(-1);
    const form = staple ? (staple.id === 'rice' ? '丼' : 'サンド')
      : a.specials.length ? '' : { yaku: 'のソテー', niru: 'の煮込み', ageru: 'のフライ', musu: 'の蒸しもの' }[last] ?? (b ? 'のサラダ' : 'の冷製');
    body = sauce ? `${names}${form || 'の'}${form ? '' : `${sauce}仕立て`}` : `${names}${form}`;
    if (sauce && form) body = `${sauce}風味の${body}`;
  }
  return { title: mood + body, sub: `〜${CUSTOMERS[visit.who].sub}〜` };
}
