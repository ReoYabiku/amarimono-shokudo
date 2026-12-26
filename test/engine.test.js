import test from 'node:test';
import assert from 'node:assert/strict';
import { CUSTOMERS, FOODS, METHODS, SPECIALS, PAIRS, RULES } from '../js/data.js';
import * as E from '../js/engine.js';
import { food, face } from '../js/art.js';

const v = { who: 'cold', wishes: [0, 1, 2] };
const P = s => s.split(' ').map(x => { const [id, ...cooks] = x.split(':'); return { id, cooks }; });

test('データの参照先がすべて存在する', () => {
  for (const k in SPECIALS) { const [f, m] = k.split(':'); assert.ok(FOODS[f] && METHODS[m], k); }
  for (const p of PAIRS) p.items?.flat().forEach(i => assert.ok(FOODS[i], i));
  for (const id in FOODS) assert.ok(!food(id, ['yaku']).includes('undefined'), id);
  for (const k in CUSTOMERS) assert.ok(!/undefined|null/.test(face(CUSTOMERS[k].look, 'happy')), k);
});
test('大化けは素揚げピーマンの苦味を消す', () => {
  assert.equal(E.evalDish(P('pepper:ageru')).t.niga, 0);
});
test('未発見の大化け・相性は予告に出ない', () => {
  const d = E.evalDish(P('pudding soy:yaku'), new Set());
  assert.deepEqual([d.pairs, d.specials, d.items[1].unknown], [[], [], ['soy:yaku']]);
  assert.ok(E.evalDish(P('pudding soy')).pairs.includes('uni'));
});
test('要加熱の食材を生で出すと減点', () => {
  assert.ok(E.judge(P('pork'), v).dish.minus.some(m => m.pt === RULES.raw));
});
test('手数は 食材1＋加熱1回につき1＋質問1', () => assert.equal(E.movesUsed(P('egg rice:yaku:musu'), true), 5));
test('開始時の冷蔵庫と品ぞろえの数', () => {
  for (let i = 0; i < 50; i++) { const f = E.startFridge(); assert.equal(new Set(f).size, RULES.startFridge); assert.equal(new Set(E.makeOffers(f)).size, RULES.offers); }
});
test('どの客のどの要望3つも、6手以内で同時に満たせる', () => {
  const ids = Object.keys(FOODS), M = Object.keys(METHODS);
  for (const who in CUSTOMERS) for (let skip = 0; skip < 4; skip++) {
    const vis = { who, wishes: [0, 1, 2, 3].filter(i => i !== skip) }; let ok = false;
    for (let n = 0; n < 60000 && !ok; n++) {
      const plate = []; let left = RULES.moves;
      for (const id of E.shuffle(ids).slice(0, 1 + Math.floor(Math.random() * 5))) {
        const cooks = E.shuffle(M).slice(0, Math.floor(Math.random() * 3)); if (1 + cooks.length > left) break;
        left -= 1 + cooks.length; plate.push({ id, cooks });
      }
      const r = E.judge(plate, vis); ok = r.wishes.every(w => w.ok) && !r.dish.minus.length;
    }
    assert.ok(ok, `${who} skip ${skip}`);
  }
});
test('料理名が必ず作れる', () => {
  for (let i = 0; i < 2000; i++) {
    const plate = E.shuffle(Object.keys(FOODS)).slice(0, 1 + i % 5).map(id => ({ id, cooks: E.shuffle(Object.keys(METHODS)).slice(0, i % 3) }));
    const n = E.dishName(plate, v); assert.ok(n.title && !/undefined/.test(n.title + n.sub));
  }
});
