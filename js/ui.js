import { FOODS, METHODS, SPECIALS, PAIRS, NG_PAIR, CUSTOMERS, RULES, TASTES } from './data.js';
import * as E from './engine.js';
import { food, face, noren, bigFridge } from './art.js';

const $ = s => document.querySelector(s), app = $('#app'), book = $('#book');
const KEY = 'amarimono-shokudo-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
const saved = load();
// found: 発見した大化け・相性 / learned: 条件が判明した要望
const meta = { found: new Set(saved.found), learned: new Set(saved.learned), best: saved.best ?? 0 };
let run = saved.run ?? null, screen = 'title', sel = -1, fresh = -1;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ found: [...meta.found], learned: [...meta.learned], best: meta.best, run })); } catch { /* 保存できない環境でも遊べる */ } };

const TOTAL = Object.keys(SPECIALS).length + PAIRS.length;
const foundCount = () => Object.keys(SPECIALS).filter(k => meta.found.has(k)).length + PAIRS.filter(p => meta.found.has(p.id)).length;
const visit = () => run.visits[run.day - 1];
const left = () => RULES.moves - E.movesUsed(run.plate, run.asked);

function newRun() {
  const whos = E.shuffle(Object.keys(CUSTOMERS)).slice(0, RULES.days);
  run = { day: 1, lives: RULES.lives, total: 0, log: [], phase: 'cook', fridge: E.startFridge(), visits: whos.map(w => E.makeVisit(w)), plate: [], asked: false };
  sel = -1; go('cook');
}
function go(s) { screen = s; if (run && s !== 'title') run.phase = s; save(); render(); scrollTo(0, 0); }

// ---- 部品 ----
const head = () => `<header><b class="day">${run.day}<small>／${RULES.days}日目</small></b>
  <span class="lives" role="img" aria-label="のれん 残り${run.lives}枚">${Array.from({ length: RULES.lives }, (_, i) => noren(i < run.lives)).join('')}</span>
  <span class="total">合計 <b>${run.total}</b>点</span><button class="link" data-a="book">ひらめき帳</button></header>`;

function wishList(v, dish) {
  return `<ul class="wishes">${E.wishesOf(v).map(w => {
    const known = meta.learned.has(w.key) || (v === visit() && run.asked);
    const ok = known && dish && dish.items.length && w.c.test(dish);
    return `<li class="${known ? 'known' : ''} ${ok ? 'ok' : ''}"><span>${w.q}</span>${known ? `<em>${ok ? '✓ ' : ''}${w.c.label}</em>` : ''}</li>`;
  }).join('')}</ul>`;
}
const taste = d => `<div class="tastes" role="group" aria-label="皿の味">${Object.entries(TASTES).map(([k, n]) => {
  const v = d.t[k];
  return `<div class="ta ${k} ${v >= RULES.kudoiAt || (k === 'niga' && v >= RULES.bitterAt) ? 'over' : ''}"><i><u style="height:${Math.min(100, v / RULES.kudoiAt * 100)}%"></u></i><b>${v}</b><span>${n}</span></div>`;
}).join('')}</div>`;
const tagsOf = s => [...s].map(t => `<span class="tag">${t}</span>`).join('');
const itemName = i => i.specials?.length ? SPECIALS[i.specials.at(-1)].name : FOODS[i.id].name;
const tasteText = t => Object.entries(t).filter(([, v]) => v).map(([k, v]) => `${TASTES[k].replace('味', '')}${v}`).join(' ');

// ---- 画面 ----
const screens = {
  title: () => `<section class="title"><div class="art">${bigFridge()}</div><div class="copy">
    <h1>あまりもの<br>食堂</h1>
    <p class="lead">冷蔵庫にあるものだけで、今日のお客を満足させる一皿を考えよう。</p>
    <ol><li><b>聞く</b>お客の言葉から、ほしい味と食感を読みとる</li><li><b>作る</b>${RULES.moves}手で食材を選び、焼く・煮る・揚げる・蒸す</li><li><b>残す</b>使わなかった食材は明日へ。${RULES.days}日間のれんを守りきれば閉店</li></ol>
    <div class="btns">${run && run.phase !== 'end' ? `<button class="go" data-a="resume">${run.day}日目から続ける</button><button class="sub" data-a="new">最初から</button>` : '<button class="go" data-a="new">のれんを出す</button>'}</div>
    <p class="rec"><button class="link" data-a="book">ひらめき帳 ${foundCount()}／${TOTAL}</button>${meta.best ? `<span>最高記録 <b>${meta.best}</b>点</span>` : ''}</p></div></section>`,

  cook: () => {
    const v = visit(), k = CUSTOMERS[v.who], d = E.evalDish(run.plate, meta.found), n = left(), it = run.plate[sel];
    const unknownWish = E.wishesOf(v).some(w => !meta.learned.has(w.key));
    const guide = run.day === 1 && !foundCount();
    return `${head()}<div class="cook"><section class="counter">
      <div class="guest">${face(k.look)}<div class="bubble"><h2>${k.name}</h2><p>${k.intro}</p>${wishList(v, d)}
        ${unknownWish && !run.asked ? `<button class="ask" data-a="ask" ${n < 1 ? 'disabled' : ''}>くわしく聞く（1手）</button>` : ''}</div></div>
      <div class="board">
        <div class="plate" aria-label="皿">${d.items.length ? d.items.map((i, x) => `<button class="on ${x === sel ? 'sel' : ''} ${x === fresh ? 'pop' : ''}" data-a="sel" data-i="${x}" aria-pressed="${x === sel}">
          ${food(i.id, i.cooks)}<b>${itemName(i)}</b>${i.isRaw ? '<span class="need">要加熱</span>' : ''}${i.unknown.length ? '<span class="huh" title="何かが起きそう">？</span>' : ''}</button>`).join('') : `<p>${guide ? '冷蔵庫から食材を選んで、皿にのせよう' : '皿はまだ空っぽ'}</p>`}</div>
        <div class="methods">${it ? `<div class="m4">${Object.entries(METHODS).map(([m, q]) => {
          const key = `${it.id}:${m}`, sp = SPECIALS[key], kn = sp && meta.found.has(key), used = it.cooks.includes(m);
          return `<button class="${m} ${used ? 'used' : ''}" data-a="cook" data-m="${m}" ${used || n < 1 || it.cooks.length >= RULES.maxCooks ? 'disabled' : ''}><b>${q.name}${sp && !kn ? '<span class="huh" title="何かが起きそう">？</span>' : ''}</b><span>${kn ? sp.name : q.text}</span><span class="tg">${q.tag}</span></button>`;
        }).join('')}</div><div class="ed"><span>${FOODS[it.id].name}：1手で1回、${RULES.maxCooks}回まで加熱できる</span>${it.cooks.length ? '<button class="link" data-a="uncook">加熱をやり直す</button>' : ''}<button class="link" data-a="back">冷蔵庫に戻す</button></div>`
        : '<p class="tip">皿の食材を選ぶと、加熱できます。「？」は、まだ知らない変化の予感。</p>'}</div>
        <div class="stat">${taste(d)}<div class="tags">${tagsOf(d.tags) || '<span class="none">食感・香りはまだない</span>'}</div>
        ${d.pairs.length ? `<p class="pairs">${d.pairs.map(p => PAIRS.find(q => q.id === p).name).join('・')}</p>` : ''}${d.minus.filter(m => m.pt !== RULES.raw).map(m => `<p class="warn">${m.text}</p>`).join('')}</div>
      </div></section>
      <section class="fridge" aria-label="冷蔵庫"><h2>冷蔵庫<small>${run.fridge.length}品</small></h2><div class="shelf">${fridgeCards(n < 1)}</div></section></div>
      <footer class="bar"><div class="moves"><span>残り</span><b>${n}</b><span>手</span><i>${Array.from({ length: RULES.moves }, (_, i) => `<u class="${i < n ? 'lit' : ''}"></u>`).join('')}</i></div>
      <span class="goal">合格 <b>${RULES.goal(run.day)}</b>点</span><button class="go" data-a="serve" ${run.plate.length ? '' : 'disabled'}>お客に出す</button></footer>`;
  },

  result: () => {
    const v = visit(), k = CUSTOMERS[v.who], R = run.last, r = E.judge(R.plate, v), nm = E.dishName(R.plate, v), pass = r.score >= RULES.goal(run.day);
    const mood = r.score >= 90 ? 'happy' : pass ? 'happy' : 'sad', news = new Set(R.news);
    const say = { 伝説: '……言葉になりません。一生、忘れない味です。', 絶品: 'これが、あまりもの？ 信じられない！', 上出来: 'おいしい！ また来ます。', まずまず: 'うん、ごちそうさま。', 残念: 'ええと……お水、もらえますか。' }[E.rankOf(r.score)];
    let i = 0; const li = (cls, a, b, pt, isNew) => `<li class="${cls}" style="--i:${i++}"><div><b>${a}</b>${isNew ? '<mark>発見</mark>' : ''}${b ? `<span>${b}</span>` : ''}</div><strong>${pt > 0 ? '+' : ''}${pt}</strong></li>`;
    return `${head()}<section class="result"><div class="dish"><div class="served">${r.dish.items.map(x => food(x.id, x.cooks)).join('')}</div>
      <h1>${nm.title}</h1><p class="subt">${nm.sub}</p>
      <div class="react">${face(k.look, mood)}<p>${pass || r.score >= 50 ? say : 'ええと……お水、もらえますか。'}</p></div></div>
      <div class="sheet"><ul class="score">
      ${r.wishes.map(w => li(w.ok ? 'yes' : 'no', w.q, `${w.ok ? '✓' : '✗'} ${w.c.label}${w.now !== undefined ? `（${w.now}）` : ''}`, w.ok ? RULES.wish : 0)).join('')}
      ${r.dish.pairs.map(p => li('pair', PAIRS.find(q => q.id === p).name, '相性', RULES.pair, news.has(p))).join('')}
      ${r.dish.specials.map(s => li('sp', SPECIALS[s].name, SPECIALS[s].text, RULES.special, news.has(s))).join('')}
      ${r.texture ? li('tex', `食感・香り ${r.dish.tags.size}種類`, [...r.dish.tags].join('・'), r.texture) : ''}
      ${r.dish.minus.map(m => li('bad', m.text, m.id === NG_PAIR.id ? NG_PAIR.text : '', m.pt, news.has(m.id))).join('')}</ul>
      <div class="sum" style="--i:${i}"><span class="stamp ${pass ? '' : 'ng'}">${pass ? E.rankOf(r.score) : '不合格'}</span><p><b>${r.score}</b>点<small>合格 ${RULES.goal(run.day)}点</small></p></div>
      ${pass ? '' : '<p class="lost">評判が落ちて、のれんが1枚減った。</p>'}
      <button class="go" data-a="next">${run.lives < 1 ? '店じまい' : run.day >= RULES.days ? '7日間の結果を見る' : '買い出しへ'}</button></div></section>`;
  },

  shop: () => {
    const nv = run.visits[run.day], k = CUSTOMERS[nv.who], need = run.picks - run.chosen.length;
    return `${head()}<section class="shop"><div class="guest">${face(k.look)}<div class="bubble"><h2>明日の予約：${k.name}</h2><p>${k.intro}</p>${wishList(nv)}</div></div>
      <div class="market"><h1>閉店後の買い出し</h1><p>${run.picks > RULES.picks ? `今日の料理が評判で、おまけつき。` : ''}明日のために${run.picks}品選ぼう。</p>
      <div class="shelf">${run.offers.map((id, i) => card(id, `data-a="pick" data-i="${i}" aria-pressed="${run.chosen.includes(i)}" ${!run.chosen.includes(i) && need < 1 ? 'disabled' : ''}`, run.chosen.includes(i) ? 'chosen' : '')).join('')}</div>
      <button class="go" data-a="nextday" ${need ? 'disabled' : ''}>${need ? `あと${need}品` : `${run.day + 1}日目へ`}</button></div>
      <section class="fridge"><h2>冷蔵庫の残り<small>${run.fridge.length}品</small></h2><div class="shelf">${run.fridge.map(id => card(id, 'disabled', 'still')).join('') || '<p>空っぽ</p>'}</div></section></section>`;
  },

  end: () => {
    const win = run.lives > 0, bestDay = [...run.log].sort((a, b) => b.score - a.score)[0];
    return `<section class="end"><h1>${win ? `${RULES.days}日間、完走！` : `${run.day}日目で店じまい`}</h1>
      <p class="big"><b>${run.total}</b>点${run.record ? '<mark>最高記録</mark>' : ''}</p>
      <p>${win ? '最後の皿まで、きれいに空になりました。' : 'のれんは降ろしたけれど、ひらめきは残っています。'}</p>
      <h2>今週のお品書き</h2><ul class="menu">${run.log.map(x => `<li class="${x === bestDay ? 'top' : ''}"><span class="pics">${x.plate.map(q => food(q.id, q.cooks)).join('')}</span><span><b>${x.title}</b><small>${x.day}日目・${CUSTOMERS[x.who].name}</small></span><strong>${x.score}</strong></li>`).join('')}</ul>
      <div class="btns"><button class="go" data-a="new">もう一度のれんを出す</button><button class="sub" data-a="book">ひらめき帳 ${foundCount()}／${TOTAL}</button></div></section>`;
  },
};

const card = (id, attr, cls = '') => {
  const f = FOODS[id];
  return `<button class="card ${cls}" ${attr}>${food(id)}<b>${f.name}</b><span>${tasteText(f.t)}</span><span class="tg ${f.raw ? 'raw' : ''}">${f.raw ? '要加熱' : f.tag ?? '　'}</span></button>`;
};
const fridgeCards = off => run.fridge.map((id, i) => card(id, `data-a="add" data-i="${i}" ${off ? 'disabled' : ''}`)).join('') || '<p>空っぽ</p>';

function renderBook() {
  book.innerHTML = `<div class="bk"><header><h2>ひらめき帳 <small>${foundCount()}／${TOTAL}</small></h2><button class="sub" data-a="close">閉じる</button></header>
    <p>審査で起きた発見が、ここに残ります。一度見つけたものは、調理中にも表示されます。</p>
    <h3>相性</h3><ul>${PAIRS.map(p => meta.found.has(p.id)
      ? `<li><b>${p.name}</b><span>${p.items ? p.items.map(g => g.map(i => FOODS[i].name).join('か')).join(' × ') : p.hint.replace(/と$/, '')}</span></li>` : `<li class="yet"><b>？？？</b><span>${p.hint}</span></li>`).join('')}</ul>
    <h3>大化け</h3><ul class="two">${Object.entries(SPECIALS).map(([k, s]) => {
      const [id, m] = k.split(':'), kn = meta.found.has(k);
      return `<li class="${kn ? '' : 'yet'}">${food(id, kn ? [m] : [])}<div><b>${kn ? s.name : '？？？'}</b><span>${FOODS[id].name} × ${kn ? METHODS[m].name : '？'}</span></div></li>`;
    }).join('')}</ul></div>`;
}

const render = () => {
  const x = app.className === screen ? app.querySelector('.fridge .shelf')?.scrollLeft ?? 0 : 0;
  app.className = screen; app.innerHTML = screens[screen](); fresh = -1;
  if (x) app.querySelector('.fridge .shelf').scrollLeft = x; // 冷蔵庫の横スクロール位置を保つ
};

// ---- 操作 ----
const acts = {
  new: newRun,
  resume: () => { sel = -1; go(run.phase); },
  book: () => { renderBook(); book.showModal(); book.scrollTop = 0; },
  close: () => book.close(),
  ask: () => { if (left() > 0) run.asked = true; },
  add: d => { if (left() < 1) return; run.plate.push({ id: run.fridge.splice(d.i, 1)[0], cooks: [] }); sel = fresh = run.plate.length - 1; },
  sel: d => { sel = sel === +d.i ? -1 : +d.i; },
  cook: d => { const it = run.plate[sel]; if (it && left() > 0 && it.cooks.length < RULES.maxCooks && !it.cooks.includes(d.m)) { it.cooks.push(d.m); fresh = sel; } },
  uncook: () => { run.plate[sel].cooks = []; },
  back: () => { run.fridge.push(run.plate.splice(sel, 1)[0].id); sel = -1; },
  serve: () => {
    const v = visit(), r = E.judge(run.plate, v);
    const all = [...r.dish.specials, ...r.dish.pairs, ...r.dish.minus.map(m => m.id).filter(Boolean)];
    const news = all.filter(x => !meta.found.has(x));
    news.forEach(x => meta.found.add(x)); r.wishes.forEach(w => meta.learned.add(w.key));
    run.total += r.score; if (r.score < RULES.goal(run.day)) run.lives--;
    run.last = { plate: run.plate, news };
    run.log.push({ day: run.day, who: v.who, plate: run.plate, title: E.dishName(run.plate, v).title, score: r.score });
    run.plate = []; run.asked = false; sel = -1; run.picks = r.score >= RULES.bonusScore ? RULES.bonusPicks : RULES.picks;
    go('result');
  },
  next: () => {
    if (run.lives < 1 || run.day >= RULES.days) {
      run.record = run.total > meta.best; meta.best = Math.max(meta.best, run.total); return go('end');
    }
    run.offers = E.makeOffers(run.fridge); run.chosen = []; go('shop');
  },
  pick: d => { const i = +d.i, at = run.chosen.indexOf(i); if (at >= 0) run.chosen.splice(at, 1); else if (run.chosen.length < run.picks) run.chosen.push(i); },
  nextday: () => { run.fridge.push(...run.chosen.map(i => run.offers[i])); run.day++; go('cook'); },
};
const inPlace = new Set(['ask', 'add', 'sel', 'cook', 'uncook', 'back', 'pick']);

document.addEventListener('click', ev => {
  if (ev.target === book) return book.close();
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  const { a, i, m } = b.dataset; acts[a](b.dataset);
  if (!inPlace.has(a)) return;
  save(); render();
  // 描き直してもキーボード操作の位置を保つ
  const q = `[data-a="${a}"]${i !== undefined ? `[data-i="${i}"]` : ''}${m ? `[data-m="${m}"]` : ''}`;
  (app.querySelector(q + ':not(:disabled)') ?? app.querySelector('.on.sel') ?? app.querySelector('.go:not(:disabled)'))?.focus({ preventScroll: true });
});
render();
