// 自動プレイでバランスを確認する: node tools/simulate.js [回数] [達人|初見|適当]
import { FOODS, METHODS, RULES, CUSTOMERS, SPECIALS } from '../js/data.js';
import * as E from '../js/engine.js';
const M = Object.keys(METHODS), COOKS = [[], ...M.map(m => [m])];
for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j) COOKS.push([M[i], M[j]]);

export function* plates(fridge, moves, from = 0, cur = []) {
  if (cur.length) yield cur;
  for (let i = from; i < fridge.length; i++) for (const c of COOKS)
    if (1 + c.length <= moves) yield* plates(fridge, moves - 1 - c.length, i + 1, [...cur, { id: fridge[i], cooks: c }]);
}
// 達人: 全知識。初見: 大化けも相性も知らず、要望だけを見て選ぶ。適当: ランダム
const none = new Set();
const bots = {
  達人: (f, v) => best(f, p => E.judge(p, v).score - p.length * 5),
  初見: (f, v) => best(f, p => { const d = E.evalDish(p, none); return E.wishesOf(v).filter(w => w.c.test(d)).length * 20 + d.minus.length * -20 - p.length * 3 + Math.random() * 5; }),
  適当: f => { const n = 2 + Math.floor(Math.random() * 2); return E.shuffle(f).slice(0, n).map(id => ({ id, cooks: Math.random() < .8 ? [M[Math.floor(Math.random() * 4)]] : [] })); },
};
function best(f, val) { let b, bs = -1e9; for (const p of plates(f, RULES.moves)) { const s = val(p); if (s > bs) { bs = s; b = p; } } return b; }

if (process.argv[1].endsWith('simulate.js')) {
  const N = +process.argv[2] || 30;
  for (const [name, bot] of Object.entries(bots)) {
    if (process.argv[3] && process.argv[3] !== name) continue;
    const days = Array.from({ length: RULES.days }, () => []); let clear = 0, tot = 0, left = 0, w3 = 0, n = 0; const by = {};
    for (let g = 0; g < N; g++) {
      let fridge = E.startFridge(), lives = RULES.lives; const vis = E.shuffle(Object.keys(CUSTOMERS)).map(w => E.makeVisit(w));
      for (let d = 1; d <= RULES.days; d++) {
        const p = bot(fridge, vis[d]), r = E.judge(p, vis[d]);
        days[d - 1].push(r.score); tot += r.score; if (r.score < RULES.goal(d)) lives--;
        n++; const ok = r.wishes.filter(w => w.ok).length; if (ok === 3) w3++; (by[vis[d].who] ??= []).push(r.score);
        for (const i of p) fridge.splice(fridge.indexOf(i.id), 1);
        const picks = r.score >= RULES.bonusScore ? RULES.bonusPicks : RULES.picks;
        fridge.push(...E.makeOffers(fridge).slice(0, picks));
      }
      left += fridge.length; if (lives > 0) clear++;
    }
    const avg = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
    console.log(name, 'クリア率', Math.round(clear / N * 100) + '%', '平均合計', Math.round(tot / N), '日別', days.map(avg).join(' '), '要望3つ達成', Math.round(w3 / n * 100) + '%', '最終在庫', (left / N).toFixed(1));
    if (name === '達人') console.log('  客別', Object.entries(by).map(([k, v]) => `${k}:${avg(v)}`).join(' '));
  }
}
