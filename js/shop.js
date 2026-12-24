// 生活幫手：挑選 → 清單和聯絡資料 → 用 LINE 或電話送出。
// 沒有伺服器，訂單是一段文字，由客人自己按下傳送；資料只存在這台裝置。
import { SHOP, GROUPS } from './goods.js';
import { say, sfx, unlockAudio, dayKey, share } from './kit.js';
import { openOnline } from './online.js';
import { t, tr, unit, num, locale, inChinese } from './i18n.js';

const screen = document.querySelector('#screen');
const $ = (s) => screen.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ITEMS = GROUPS.flatMap(G => G.items.map(x => ({ asks: [], fields: [], color: G.color, ...x })));
const itemOf = (id) => ITEMS.find(x => x.id === id);
const lineId = SHOP.line.trim().replace(/^@?(?=.)/, '@'), phone = SHOP.phone.trim();
const open = !!(lineId || phone);
const MAX = 20;

// ---------- 存在這台裝置的資料 ----------
const KEY = 'evergreen-shop-v1';
let cart = [], who = { name: '', phone: '', address: '', note: '' }, keep = false;
try {
  const d = JSON.parse(localStorage.getItem(KEY) || '{}');
  // 商品改版後，對不起來的舊資料就不要了
  cart = (d.cart || []).filter(l => itemOf(l.id)?.plans.some(p => p[0] === l.plan));
  if (d.who) { who = { ...who, ...d.who }; keep = true; }
} catch { /* 無法讀取就從空清單開始 */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ cart, who: keep ? who : undefined })); } catch { /* 私密瀏覽可能不能存 */ } };

// ---------- 價錢 ----------
const price = ([, p, per]) => p == null ? t('店家報價') : p === 0 ? t('免費') : per === '週' ? tr`${num(p)} 元／週` : per === '月' ? tr`${num(p)} 元／月` : tr`${num(p)} 元`;
const planOf = (l) => itemOf(l.id).plans.find(p => p[0] === l.plan);
const lineCost = (l) => { const [n, p, per] = planOf(l); return price([n, p && p * l.qty, per]); };
function total() {
  const sum = {}; let ask = 0;
  for (const l of cart) { const [, p, per = ''] = planOf(l); if (p == null) ask++; else sum[per] = (sum[per] || 0) + p * l.qty; }
  const parts = [];
  if (sum['']) parts.push(tr`一次付 ${num(sum[''])} 元`);
  if (sum.週) parts.push(tr`每週 ${num(sum.週)} 元`);
  if (sum.月) parts.push(tr`每月 ${num(sum.月)} 元`);
  if (ask) parts.push(tr`${ask} 項由店家報價`);
  return parts.join(t('，')) || t('免費');
}
const niceDay = (s) => new Date(s + 'T00:00').toLocaleDateString(locale(), { month: 'long', day: 'numeric', weekday: 'short' });
const details = (l) => {
  const x = itemOf(l.id);
  return [...x.fields.map(f => [f.label, f.type === 'date' ? niceDay(l.got[f.label]) : l.got[f.label]]), ...x.asks.map(a => [a[0], t(l.got[a[0]])])].filter(d => d[1]);
};

// ---------- 訂單文字 ----------
const row = (k, v) => t(k) + tr`${''}：${''}` + v; // 客人自己填的字不翻譯
function orderText(no) {
  const lines = cart.flatMap((l, i) => {
    const x = itemOf(l.id);
    return [`${i + 1}. ${tr`${x.name}：${l.plan}`}${x.unit ? ` × ${l.qty} ${unit(l.qty, x.unit)}` : ''} (${lineCost(l)})`, ...details(l).map(([k, v]) => `　${row(k, v)}`)];
  });
  return [no ? `【長青好日子 生活幫手】單號 ${no}` : t('我想訂這些，幫我看看好不好：'), ...lines, `${row('合計', total())}${open ? '' : t('（示範價格）')}`,
    ...(no ? [`姓名：${who.name}`, `電話：${who.phone}`, `地址：${who.address}`, ...(who.note ? [`備註：${who.note}`] : [])] : [])].join('\n');
}
// ---------- 畫面 ----------
let goHome = () => {};
function show(html, spoken) {
  screen.innerHTML = html; screen.scrollTop = 0; scrollTo(0, 0); say(spoken);
}
const notice = () => open ? '' : `<p class="soon"><b>${t('即將開放')}</b>${t('現在還不能訂，畫面上是示範價格。')}</p>`;

export function openShop(home) { goHome = home; tab = 0; list(); }
// 線上祈福結束後，回到原本的商品
const goOnline = (x) => openOnline(x.online, () => detail(x));

let tab = 0;
function list() {
  show(`<div class="shop"><header class="shead"><button class="pill" id="home">${t('回首頁')}</button><h1 class="brand">${t('生活幫手')}</h1>
      <button class="pill" id="cart">${t('我的清單')}${cart.length ? ` (${cart.length})` : ''}</button></header>${notice()}
    <nav class="tabs" aria-label="${t('分類')}">${GROUPS.map((G, i) => `<button data-tab="${i}" style="--c:${G.color}">${t(G.name)}</button>`).join('')}</nav><section class="goods"></section>
    <footer class="foot"><p>${t('想問政府補助，請打長照專線 1966。有人要您的提款卡或密碼，請先打 165。')}</p></footer></div>`, '生活幫手。需要什麼，按一下看看。');
  const pickTab = (i) => {
    const G = GROUPS[tab = i]; $('.goods').style.cssText = `--c:${G.color};--n:${G.items.length}`; $('.goods').classList.toggle('four', G.items.length === 4);
    screen.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tab === i));
    $('.goods').innerHTML = G.items.map(x => `<button class="good" data-id="${x.id}"><span class="art" aria-hidden="true">${x.art}</span><span><b>${t(x.name)}</b><em>${from(x)}</em></span></button>`).join('');
    screen.querySelectorAll('.good').forEach(b => { b.onclick = () => { unlockAudio(); detail(itemOf(b.dataset.id)); }; });
  };
  pickTab(tab);
  screen.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { pickTab(+b.dataset.tab); say(GROUPS[tab].name); }; });
  $('#home').onclick = goHome; $('#cart').onclick = basket;
}
function from(x) {
  if (x.online) return t('線上做，免費');
  if (x.plans.length === 1) return x.plans[0][1] ? price(x.plans[0]) : t(x.plans[0][0]);
  const min = x.plans.filter(p => p[1]).sort((a, b) => a[1] - b[1])[0];
  return min ? tr`${price(min)}起` : price(x.plans[0]);
}

const stepper = (n, u, name) => `<div class="qty" role="group" aria-label="${tr`${name}數量`}"><button type="button" data-d="-1" aria-label="${tr`少一${u}`}">−</button><output>${n} ${unit(n, u)}</output><button type="button" data-d="1" aria-label="${tr`多一${u}`}">＋</button></div>`;
const radios = (name, opts, plan) => `<fieldset><legend>${t(name)}</legend><div class="opts${plan ? ' plans' : ''}">${opts.map((o, i) => `<label><input type="radio" name="${name}" value="${o[0]}"${i ? '' : ' checked'}><span>${t(o[0])}${plan ? `<b>${price(o)}</b>` : ''}</span></label>`).join('')}</div></fieldset>`;
const field = (f, extra = '') => `<label class="field"><span>${t(f.label)}</span><input name="${f.label}" type="${f.type}" placeholder="${t(f.hint || '')}" maxlength="100" autocomplete="off" ${extra}><em role="alert"></em></label>`;

// 明天的日期，給日期欄位當最早可以選的日子
function tomorrow() {
  const d = new Date(); d.setDate(d.getDate() + 1);
  return dayKey(d).replace(/-(\d)(?!\d)/g, '-0$1');
}
// 在欄位下面說明哪裡要補，並移到第一個要補的地方
function check(form, rules) {
  let bad;
  for (const [name, test] of rules) {
    const el = form.elements[name], msg = test(el.value.trim());
    el.closest('.field').querySelector('em').textContent = t(msg); el.setAttribute('aria-invalid', !!msg);
    el.oninput = () => { el.closest('.field').querySelector('em').textContent = ''; el.removeAttribute('aria-invalid'); };
    if (msg) bad ||= [el, msg];
  }
  if (bad) { bad[0].focus(); bad[0].scrollIntoView({ block: 'center' }); say(bad[1]); }
  return !bad;
}

function detail(x) {
  let qty = 1;
  const one = x.plans.length === 1 && x.plans[0]; // 只有一種方案就不用選
  show(`<form class="shop item" style="--c:${x.color}" novalidate><div class="face"><span class="art" aria-hidden="true">${x.art}</span><h1>${t(x.name)}</h1><p>${t(x.desc)}</p>${one ? `<p class="only">${t(one[0])}${one[1] ? `<br>${price(one)}` : ''}</p>` : ''}</div>
    <div class="ask">${x.online ? `<section class="now"><div><b>${t('現在就能在線上做')}</b><p>${t('不用錢，也不用填資料。')}</p></div><button type="button" class="big" id="online">${t(x.onlineName)}</button></section><h2 class="or">${t('想請人陪您，再選這裡')}</h2>` : ''}${one ? '' : radios('方案', x.plans, true)}${x.fields.map(f => field(f, f.type === 'date' ? `min="${tomorrow()}"` : '')).join('')}${x.asks.map(a => radios(a[0], a[1].map(o => [o]))).join('')}
    ${x.unit ? `<fieldset><legend>${t('數量')}</legend>${stepper(1, x.unit, x.name)}</fieldset>` : ''}
    <div class="row"><button type="button" class="big alt" id="back">${t('回去')}</button><button class="big">${t('放進清單')}</button></div></div></form>`, t(x.name) + t('。') + t(x.desc));
  $('#back').onclick = list;
  if (x.online) $('#online').onclick = () => { unlockAudio(); goOnline(x); };
  screen.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { qty = Math.max(1, Math.min(MAX, qty + +b.dataset.d)); $('output').textContent = `${qty} ${unit(qty, x.unit)}`; }; });
  const form = $('form');
  form.onsubmit = e => {
    e.preventDefault();
    if (!check(form, x.fields.map(f => [f.label, v => !v ? (f.type === 'text' ? tr`請填「${f.label}」` : tr`請選「${f.label}」`) : f.type === 'date' && v < tomorrow() ? '請選明天以後的日子' : '']))) return;
    const { 方案: plan = one[0], ...got } = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
    cart.push({ id: x.id, plan, qty, got }); save(); sfx.good(); basket();
  };
}

function basket() {
  if (!cart.length) {
    show(`<div class="shop empty"><img src="art/couple.svg" alt=""><h1>${t('清單是空的')}</h1><p>${t('先去看看需要什麼，選好會放在這裡。')}</p><button class="big" id="back">${t('去看看')}</button></div>`, '清單是空的');
    $('#back').onclick = list; return;
  }
  show(`<div class="shop"><header class="shead"><button class="pill" id="back">${t('再選別的')}</button><h1>${t('我的清單')}</h1></header>
    <div class="two"><section><ul class="lines">${cart.map((l, i) => { const x = itemOf(l.id); return `<li data-i="${i}" style="--c:${x.color}"><span class="art" aria-hidden="true">${x.art}</span>
      <div><h2>${t(x.name)}</h2><p>${t(l.plan)}</p>${details(l).map(([k, v]) => `<p>${esc(row(k, v))}</p>`).join('')}<b class="cost">${lineCost(l)}</b>
      <div class="row">${x.unit ? stepper(l.qty, x.unit, x.name) : ''}<button class="pill" data-del aria-label="${tr`不要${x.name}`}">${t('不要這項')}</button></div></div></li>`; }).join('')}</ul>
      <p class="total">${t('合計')}<b>${total()}</b></p></section>
    ${open ? `<form novalidate><h2>${t('怎麼聯絡您')}</h2>${field({ label: '姓名', type: 'text' })}${field({ label: '電話', type: 'tel', hint: '例如：0912345678' })}${field({ label: '地址', type: 'text' })}${field({ label: '備註', type: 'text', hint: '可以不填' })}
      <label class="keep"><input type="checkbox" id="keep"${keep ? ' checked' : ''}><span>${t('記住我的資料。大家共用的 iPad 請不要勾。')}</span></label>
      <div class="row"><button type="button" class="big alt" id="family">${t('先問家人')}</button><button class="big">${t('下一步')}</button></div>
      <p class="note">${t('現在不用付錢。店家會先跟您確認時間和總價。')}</p></form>`
    : `<section>${notice()}<p class="note">${t('可以先把清單傳給家人，一起商量。')}</p><div class="row"><button class="big" id="family">${t('傳給家人看')}</button></div></section>`}</div></div>`, tr`我的清單。合計${total()}`);
  $('#back').onclick = list;
  $('#family').onclick = e => share(orderText(), e.currentTarget);
  // 改數量只更新這一項和合計，畫面不會跳動
  screen.querySelectorAll('.lines li').forEach(li => {
    const l = cart[li.dataset.i];
    li.querySelector('[data-del]').onclick = () => { cart.splice(cart.indexOf(l), 1); save(); basket(); };
    li.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => {
      l.qty = Math.max(1, Math.min(MAX, l.qty + +b.dataset.d)); save();
      li.querySelector('output').textContent = `${l.qty} ${unit(l.qty, itemOf(l.id).unit)}`; li.querySelector('.cost').textContent = lineCost(l); $('.total b').textContent = total();
    }; });
  });
  const form = $('form'); if (!form) return;
  const names = { 姓名: 'name', 電話: 'phone', 地址: 'address', 備註: 'note' };
  for (const [k, v] of Object.entries(names)) form.elements[k].value = who[v];
  form.oninput = () => { for (const [k, v] of Object.entries(names)) who[v] = form.elements[k].value.trim(); keep = $('#keep').checked; save(); };
  form.onsubmit = e => {
    e.preventDefault();
    if (check(form, [['姓名', v => v ? '' : '請填姓名'], ['電話', v => /^(0\d{8,9}|\+?886\d{8,9})$/.test(v.replace(/[\s()-]/g, '')) ? '' : '請填完整的電話，市話要加區碼'], ['地址', v => v ? '' : '請填地址']])) send();
  };
}

function send() {
  const d = new Date(), two = (n) => String(n).padStart(2, '0');
  const no = `${two(d.getMonth() + 1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`, text = inChinese(() => orderText(no));
  const how = lineId ? t('按「用 LINE 傳給店家」，LINE 打開後，再按一次「傳送」。') : tr`請打 ${phone}，照著下面的內容告訴店家。`;
  show(`<div class="shop"><header class="shead"><button class="pill" id="back">${t('回去修改')}</button><h1>${t('最後一步')}</h1></header>
    <div class="two"><pre class="slip">${esc(text)}</pre><section><p class="how">${how}</p><div class="stack">
      ${lineId ? `<a class="big" href="https://line.me/R/oaMessage/${encodeURIComponent(lineId)}/?${encodeURIComponent(text)}" target="_blank" rel="noopener">${t('用 LINE 傳給店家')}</a>` : ''}
      ${phone ? `<a class="big${lineId ? ' alt' : ''}" href="tel:${phone.replace(/[^\d+]/g, '')}">${tr`打電話 ${esc(phone)}`}</a>` : ''}
      <button class="big alt" id="done">${t(lineId ? '我傳好了' : '我打好了')}</button></div>
      <p class="note">${t('要等店家回覆您，才算訂好。')}</p></section></div></div>`, how);
  $('#back').onclick = basket;
  $('#done').onclick = () => {
    cart = []; if (!keep) who = { name: '', phone: '', address: '', note: '' };
    save(); sfx.win();
    show(`<div class="shop empty"><img src="art/couple.svg" alt=""><h1>${t('好了，請等店家回覆')}</h1><p>${tr`單號 ${no}`}</p><button class="big" id="home">${t('回首頁')}</button></div>`, '好了，請等店家回覆');
    $('#home').onclick = goHome;
  };
}
