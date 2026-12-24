import { store, unlockAudio, sfx, say, hush, music, loadVoice, figure, dayKey } from './kit.js';
import { GAMES } from './games.js';
import { text } from './draw.js';
import * as vision from './vision.js';
import { openShop } from './shop.js';
import { openOnline } from './online.js';
import { t, tr, unit, locale } from './i18n.js';

const $ = (s) => document.querySelector(s);
const screen = $('#screen'), stage = $('#stage'), cv = $('#cv'), g = cv.getContext('2d');
const cover = $('#cover'), panel = $('#panel'), cheer = $('#cheer');
const LEVELS = ['輕鬆', '標準', '挑戰'];
const COMBO = ['exercise', 'tennis', 'moves', 'rps'];
const FIELD = ['球類', '水上']; // 在 3D 場地上玩的
const TABS = [['運動場', FIELD], ['動動身體', ['筋骨', '反應']], ['動動腦', ['記憶', '腦力']]];
const GOAL = { 球類: '全身運動', 水上: '活動肩膀', 筋骨: '活動筋骨', 反應: '練反應', 記憶: '練記憶', 腦力: '練腦力' };
let tab = 0;
let queue = [], run = null, token = 0, after = null;

// ==================== 首頁 ====================
function home() {
  $('#exit').textContent = t('✕ 結束');
  token++; run = null; after = null; queue = [];
  vision.stopCamera(); vision.reset(); unlockScreen(); hush(); music(false);
  stage.hidden = true; screen.hidden = false;
  const today = store.played(new Date());
  let days = 0;
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    const did = store.played(d).length > 0; days += did;
    return `<span class="${did ? 'did' : ''} ${dayKey(d) === dayKey() ? 'today' : ''}">${dayKey(d) === dayKey() ? t('今天') : d.toLocaleDateString(locale(), { weekday: 'narrow' })}<i>${did ? '✓' : ''}</i></span>`;
  }).join('');
  screen.innerHTML = `<div class="home">
    <header class="head"><h1 class="brand">${t('長青好日子')}</h1>
      <div class="sizes langs" role="group" aria-label="${t('語言')}">${[['zh', '中文', '中文'], ['en', 'EN', 'English'], ['de', 'DE', 'Deutsch']].map(([l, s, n]) => `<button data-lang="${l}" lang="${l}" aria-label="${n}" aria-pressed="${store.lang === l}">${s}</button>`).join('')}</div>
      <div class="sizes" role="group" aria-label="${t('字體大小')}">${['標準字體', '大字體', '特大字體'].map((n, i) => `<button data-size="${i}" aria-label="${t(n)}">${store.lang === 'zh' ? '字' : 'A'}</button>`).join('')}</div>
      <button class="pill" id="sound"></button></header>
    <section class="heroes"><button class="hero" id="combo"><span><b>${t('今日運動')}</b><em>${t('4 個遊戲，約 10 分鐘')}</em><span class="week" role="img" aria-label="${tr`最近七天運動了 ${days} 天`}">${week}</span></span></button>
      <button class="hero help" id="shop"><span><b>${t('生活幫手')}</b><em>${t('訂便當、問候、接送')}</em></span><img src="art/couple.svg" alt=""></button>
      <button class="hero pray" id="bless"><span><b>${t('線上祈福')}</b><em>${t('拜拜、念經、禱告')}</em></span><span class="lamp" aria-hidden="true">🪷</span></button></section>
    <nav class="tabs three" aria-label="${t('遊戲')}">${TABS.map(([n], i) => `<button data-tab="${i}">${t(n)}</button>`).join('')}</nav><section class="grid"></section>
    <footer class="foot"><p>${t('請坐在穩固的椅子上玩。頭暈、胸悶或疼痛，請馬上休息。')}</p></footer></div>`;
  screen.scrollTop = 0; scrollTo(0, 0);
  const showTab = (i) => {
    tab = i; screen.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tab === i));
    const list = GAMES.filter(x => TABS[tab][1].includes(x.type)); $('.grid').style.setProperty('--n', Math.max(4, list.length));
    $('.grid').innerHTML = list.map(x => `<button class="tile t${x.type}" data-id="${x.id}">
      ${today.includes(x.id) ? `<span class="ok" aria-label="${t('今天玩過')}">✓</span>` : ''}${x.art}<b>${t(x.name)}</b><em>${t(GOAL[x.type])}</em></button>`).join('');
    screen.querySelectorAll('.tile').forEach(b => { b.onclick = () => { unlockAudio(); queue = []; intro(b.dataset.id); }; });
  };
  showTab(tab);
  screen.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => showTab(+b.dataset.tab); });
  const mark = () => {
    $('#sound').textContent = store.sound ? `🔊 ${t('有聲音')}` : `🔇 ${t('靜音')}`;
    screen.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.size === store.size));
  };
  mark();
  $('#sound').onclick = () => { store.sound = !store.sound; unlockAudio(); mark(); sfx.good(); };
  screen.querySelectorAll('[data-size]').forEach(b => { b.onclick = () => { store.size = +b.dataset.size; mark(); }; });
  screen.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { store.lang = b.dataset.lang; home(); }; });
  $('#shop').onclick = () => { unlockAudio(); openShop(home); };
  $('#bless').onclick = () => { unlockAudio(); openOnline('', home); };
  $('#combo').onclick = () => { unlockAudio(); queue = COMBO.slice(1); intro(COMBO[0]); };
}

// ==================== 遊戲說明 ====================
function intro(id) {
  const G = GAMES.find(x => x.id === id);
  token++; run = null; after = null; stage.hidden = true; screen.hidden = false;
  screen.innerHTML = `<div class="page t${G.type}">${G.art}<div><h1>${t(G.name)}</h1>
    <ol>${G.how.map(h => `<li><span>${t(h)}</span></li>`).join('')}</ol>
    <div class="levels" role="group" aria-label="${t('難度')}">${LEVELS.map((l, i) => `<button data-lv="${i}">${t(l)}</button>`).join('')}</div>
    <div class="row"><button class="big alt" id="back">${t('回首頁')}</button><button class="big" id="go">${t('開始')}</button></div>
    <p class="note">${t('會用到鏡頭看您的動作。影像只在這台 iPad 上處理，不會錄影，也不會傳出去。')}</p></div></div>`;
  scrollTo(0, 0);
  const mark = () => screen.querySelectorAll('[data-lv]').forEach(b => { const on = +b.dataset.lv === store.level; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  mark();
  screen.querySelectorAll('[data-lv]').forEach(b => { b.onclick = () => { store.level = +b.dataset.lv; mark(); }; });
  $('#back').onclick = home;
  $('#go').onclick = () => { unlockAudio(); start(G); };
  say([G.name, ...G.how].map(t).join(t('。')));
}

// ==================== 開始一局 ====================
let court = null; // 3D 球場，玩球類才載入
async function start(G) {
  const my = ++token; after = null; run = null;
  hush(); screen.hidden = true; stage.hidden = false; clearHud(); resize(); vision.reset();
  cover.innerHTML = `<h2>${t('準備中')}</h2><div class="load"><i></i></div><p>${t('第一次會久一點，請稍等')}</p>`;
  lockScreen();
  try {
    await vision.startCamera().catch(e => { e.camera = true; throw e; });
    if (my !== token) { if (stage.hidden) vision.stopCamera(); return; }
    if (FIELD.includes(G.type)) court = await import('./court.js');
    await vision.load(G.kind, p => { const i = cover.querySelector('.load i'); if (i) i.style.width = p * 100 + '%'; });
    if (FIELD.includes(G.type)) court.open(G.id); // 先把場地蓋好，開始時才不會卡一下
  } catch (e) {
    console.error(e);
    if (my === token) fail(e, G);
    return;
  }
  if (my !== token) return;
  run = { G, phase: 'ready', t: 0, okT: 0, tip: '', lost: 0, pops: [], count: 0 };
  last = performance.now();
}

function fail(e, G) {
  vision.stopCamera(); unlockScreen(); stage.hidden = true; screen.hidden = false;
  const denied = e.name === 'NotAllowedError' || e.name === 'SecurityError';
  const cam = e.camera;
  const [title, steps] = denied ? ['鏡頭還沒有打開', ['按網址列左邊的圖示，找到「網站設定」', '把「相機」改成「允許」', '回來按「再試一次」']]
    : e.name === 'NoCameraApi' ? ['這個瀏覽器不能用鏡頭', ['請用 Safari 打開這個網頁', '如果是從 LINE 點進來，請選「用 Safari 開啟」']]
    : cam ? ['鏡頭現在不能用', ['請關掉其他正在用鏡頭的 App', '再按「再試一次」']]
    : ['遊戲沒有準備好', ['請確認 iPad 有連上網路', '請把 iPadOS 更新到 16.4 以上', '再按「再試一次」']];
  screen.innerHTML = `<div class="page err"><div><h1>${t(title)}</h1><ol>${steps.map(s => `<li><span>${t(s)}</span></li>`).join('')}</ol>
    <div class="row"><button class="big alt" id="back">${t('回首頁')}</button><button class="big" id="go">${t('再試一次')}</button></div></div></div>`;
  $('#back').onclick = home; $('#go').onclick = () => start(G);
  say(title);
}

// ==================== 遊戲可以用的功能 ====================
function clearHud() {
  for (const id of ['hint', 'lives', 'prog', 'time', 'score']) $('#' + id).textContent = '';
  panel.innerHTML = ''; panel.className = ''; cover.innerHTML = ''; cheer.className = ''; bar(0);
}
const bar = (k) => { $('#bar i').style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; };
const put = (sel, s) => { const el = $(sel); if (el.textContent !== s) el.textContent = s; };
let cheerTimer;
function makeApi(r) {
  return {
    lv: store.level, dt: 0, court: FIELD.includes(r.G.type) && court, body: vision.seen.body, hands: vision.seen.hands, shade: .12,
    get W() { return vision.view.W; }, get H() { return vision.view.H; },
    hint: s => put('#hint', t(s)), score: (n, u) => put('#score', u ? `${n} ${unit(n, u)}` : tr`${n} 分`),
    time: s => put('#time', s == null ? '' : `⏱ ${Math.max(0, Math.ceil(s))}`),
    progress: (a, b) => put('#prog', `${a} / ${b}`),
    lives: n => put('#lives', '❤️'.repeat(n) + '🤍'.repeat(3 - n)),
    bar, dim(k) { this.shade = k; },
    panel(html, where = 'top') { panel.className = where; panel.innerHTML = html; },
    cheer(msg, no) { cheer.textContent = t(msg); cheer.className = 'on' + (no ? ' no' : ''); clearTimeout(cheerTimer); cheerTimer = setTimeout(() => { cheer.className = ''; }, no ? 1900 : 1200); },
    pop: (x, y, s) => r.pops.push({ x, y, s, t: 0 }),
    finish: res => { r.result ||= res; },
  };
}
panel.addEventListener('click', e => { if (e.target.closest('[data-skip]')) run?.api?.onSkip?.(); });
$('#exit').onclick = home;

function setTip(r, s, spoken = s) {
  if (r.tip === s) return;
  r.tip = s; cover.innerHTML = s ? `<h2>${t(s)}</h2>` : ''; if (s) say(spoken);
}

// 檢查位置是否適合開始
function placeTip(kind) {
  const { body: b, hands } = vision.seen, { W, H } = vision.view;
  if (kind === 'hand') {
    if (!hands.length) return '請把手舉到胸前，張開手掌';
    if (hands[0].size < Math.min(W, H) * .055) return '請靠近一點';
    return '';
  }
  if (!b) return '請坐在 iPad 前面，讓鏡頭看到上半身';
  if (b.S > Math.min(W * .3, H * .36)) return '請往後退一點';
  if (b.S < Math.min(W, H) * .085) return '請靠近一點';
  if (b.cx < W * .3) return '請往右邊移一點';
  if (b.cx > W * .7) return '請往左邊移一點';
  if (b.cy > H * .82) return '請把 iPad 往下斜一點，讓鏡頭看到胸口';
  return '';
}

function step(r, dt) {
  const { seen } = vision;
  if (r.phase === 'ready') {
    const tip = placeTip(r.G.kind); r.t += dt;
    if (tip) { r.okT = 0; r.badT = (r.badT || 0) + dt; if (r.badT > .4 || !r.tip) setTip(r, tip); }
    else { r.badT = 0; r.okT += dt; if (r.okT > .8) { r.phase = 'count'; r.t = 0; r.count = 4; r.tip = ''; } }
  } else if (r.phase === 'count') {
    r.t += dt; const n = 3 - Math.floor(r.t);
    if (n !== r.count) {
      r.count = n;
      if (n > 0) { cover.innerHTML = `<p>${t('位置很好，準備開始')}</p><div class="num">${n}</div>`; sfx.tick(); if (n === 3) say('位置很好，準備開始'); }
      else if (r.G.kind === 'pose' && !seen.body) { r.phase = 'ready'; r.okT = 0; r.tip = ''; }
      else { cover.innerHTML = ''; sfx.go(); r.phase = 'play'; r.api = makeApi(r); r.game = r.G.create(r.api); }
    }
  } else if (r.phase === 'play') {
    const here = r.G.kind === 'pose' ? !!seen.body : seen.hands.length > 0;
    r.lost = here ? 0 : r.lost + dt;
    if (r.lost > (r.G.kind === 'pose' ? 1 : 7)) { setTip(r, r.G.kind === 'pose' ? '看不到您，遊戲先暫停' : '請把手舉到胸前'); return; }
    if (r.tip) setTip(r, '');
    if (seen.body) r.api.body = seen.body;
    r.api.hands = seen.hands;
    if (here || r.G.kind === 'hand') r.game.update(dt);
    if (r.result) showResult(r);
  }
}

// ==================== 結果 ====================
function showResult(r) {
  const { G, result: x } = r, lv = r.api.lv, record = store.record(G.id, lv, x.score);
  run = null; clearHud(); stage.hidden = true; screen.hidden = false; sfx.win();
  const nextId = queue[0], next = GAMES.find(q => q.id === nextId);
  const praise = x.stars === 3 ? '太厲害了！' : x.stars === 2 ? '表現很好！' : '有動就有進步！';
  const pose = G.kind === 'pose';
  const line = `${t(x.prefix || '得到')} ${x.score} ${unit(x.score, x.unit)}`;
  screen.innerHTML = `<div class="page t${G.type}">${figure({ L: 'up', R: 'up' })}<div>
    <p class="stars" role="img" aria-label="${tr`${x.stars} 顆星`}">${'⭐'.repeat(x.stars)}</p><h1>${t(praise)}</h1>
    <ol style="display:block"><p class="result">${line}${x.of ? tr`（共 ${x.of} 題）` : ''}</p><p>${t(x.detail)}</p>
    <p>${record ? t('🎉 打破自己的紀錄！') : tr`${LEVELS[lv]}最佳紀錄：${store.best(G.id, lv)} ${unit(store.best(G.id, lv), x.unit)}`}</p></ol>
    <div class="row"><button class="big alt" id="back">${t('回首頁')}${pose ? `<small>${t('或舉左手 2 秒')}</small>` : ''}<i></i></button>
    <button class="big" id="go">${next ? tr`下一個：${next.name}` : t('再玩一次')}${pose ? `<small>${t('或舉右手 2 秒')}</small>` : ''}<i></i></button></div>
    <p class="note">${t('喝口水，休息一下再繼續。')}</p></div></div>`;
  scrollTo(0, 0);
  const go = () => { unlockAudio(); if (next) { queue.shift(); start(next); } else start(G); };
  $('#back').onclick = home; $('#go').onclick = go;
  say(`${t(praise)} ${line}`);
  after = pose ? { L: 0, R: 0, armed: false, go } : null;
  if (!pose) vision.stopCamera();
}
// 結果畫面用舉手選擇，不必走到 iPad 前面
function stepAfter(a, dt) {
  const b = vision.seen.body;
  if (b?.L === 'down' && b.R === 'down') a.armed = true;
  for (const [s, o, id] of [['L', 'R', '#back'], ['R', 'L', '#go']]) {
    a[s] = a.armed && b?.[s] === 'up' && b[o] !== 'up' ? a[s] + dt : 0;
    const i = $(id + ' i'); if (i) i.style.width = Math.min(100, a[s] * 50) + '%';
    if (a[s] > 2) { after = null; sfx.good(); return s === 'L' ? home() : a.go(); }
  }
}

// ==================== 畫面迴圈 ====================
let dpr = 1, last = 0;
function resize() {
  const v = vision.view; dpr = Math.min(1.5, devicePixelRatio || 1);
  v.W = innerWidth; v.H = innerHeight;
  cv.width = Math.round(v.W * dpr); cv.height = Math.round(v.H * dpr);
}
addEventListener('resize', resize); resize();

// 在球場上打球時，鏡頭畫面縮到角落，讓客人看得到自己
function mirror(W, H, vw, vh, v) {
  const w = Math.min(210, W * .22), h = w * .75, x = 18, y = innerWidth > 600 ? 100 : 74, k = Math.max(w / vw, h / vh);
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, 18); g.fillStyle = '#0a4434'; g.fill(); g.clip();
  if (v.readyState >= 2) { g.translate(x + w, y); g.scale(-1, 1); g.drawImage(v, (w - vw * k) / 2, (h - vh * k) / 2, vw * k, vh * k); }
  g.restore(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(x, y, w, h, 18); g.stroke();
}
function render(r, dt) {
  const { W, H, vw, vh } = vision.view, v = vision.video, field = r?.phase === 'play' && r.api.court;
  $('#cv3').hidden = !field;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (field) { g.clearRect(0, 0, W, H); r.api.dt = dt; if (r.api.body) r.game.draw(g); mirror(W, H, vw, vh, v); return pops(r, dt); }
  g.fillStyle = '#0a4434'; g.fillRect(0, 0, W, H);
  if (v.readyState >= 2) {
    const k = Math.max(W / vw, H / vh), w = vw * k, h = vh * k;
    g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); g.restore();
  }
  if (r?.phase !== 'play') return;
  g.fillStyle = `rgba(9,40,31,${r.api.shade})`; g.fillRect(0, 0, W, H);
  if (r.api.body || r.G.kind === 'hand') r.game.draw(g);
  pops(r, dt);
}
function pops(r, dt) {
  r.pops = r.pops.filter(p => (p.t += dt) < 1);
  for (const p of r.pops) {
    g.globalAlpha = 1 - p.t ** 3; const y = p.y - p.t * 60;
    g.font = '800 54px "PingFang TC","Noto Sans CJK TC",sans-serif'; g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#0c2f25'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeText(p.s, p.x, y); text(g, p.s, p.x, y, 54, '#ffc53d'); g.globalAlpha = 1;
  }
}
let detectErrors = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (!run && !after) { if (!stage.hidden) render(null, dt); return; }
  if (!hooks.sim) {
    try { vision.detect(run ? run.G.kind : 'pose'); detectErrors = 0; }
    catch (e) { if (++detectErrors > 20 && run) { const G = run.G; run = null; token++; fail(e, G); return; } }
  } else hooks.sim(run);
  if (after) return stepAfter(after, dt);
  hooks.run = run;
  if (run) step(run, dt);
  if (run) render(run, dt);
}
const hooks = (window.__evergreen = { sim: null, vision }); // 自動測試用
requestAnimationFrame(frame);

// ==================== 螢幕保持亮著、切換 App ====================
let wake;
async function lockScreen() { try { wake = await navigator.wakeLock?.request('screen'); } catch { /* 不支援就算了 */ } }
function unlockScreen() { wake?.release?.().catch(() => {}); wake = null; }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hush(); music(false); return; }
  last = performance.now();
  if (run || after) { lockScreen(); unlockAudio(); const G = run?.G; vision.startCamera().catch(e => { e.camera = true; if (G && run) { run = null; token++; fail(e, G); } }); }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
home();
loadVoice();
