// 共用工具：聲音、語音、紀錄、小人圖
import { setLang, locale, t } from './i18n.js';

// ---------- 紀錄（只存在這台 iPad） ----------
const KEY = 'evergreen-v1';
const fresh = () => ({ days: {}, best: {}, level: 0, sound: true, size: 1, lang: 'zh' });
let data = fresh();
try { data = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* 無法讀取就用預設值 */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 私密瀏覽可能不能存 */ } };
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const store = {
  get level() { return data.level; }, set level(v) { data.level = v; save(); },
  get sound() { return data.sound; }, set sound(v) { data.sound = v; save(); if (!v) { hush(); music(false); } },
  get size() { return data.size; }, set size(v) { data.size = v; save(); applySize(); },
  get lang() { return data.lang; }, set lang(v) { data.lang = v; save(); setLang(v); },
  played: (d) => Object.keys(data.days[dayKey(d)] || {}),
  best: (id, lv) => data.best[id + lv] || 0,
  // 六字真言念了幾次：全部、今天
  get chant() { const c = data.chant || {}; return { total: c.total || 0, today: c.day === dayKey() ? c.today : 0 }; },
  chanted() { const { total, today } = store.chant; data.chant = { total: total + 1, day: dayKey(), today: today + 1 }; save(); },
  // 記下一局，回傳是否破紀錄
  record(id, lv, score) {
    const day = (data.days[dayKey()] ||= {});
    day[id] = (day[id] || 0) + 1;
    const old = data.best[id + lv] || 0;
    if (score > old) data.best[id + lv] = score;
    save();
    return old > 0 && score > old;
  },
};

// 字體大小：標準、大、特大
const applySize = () => document.documentElement.style.setProperty('--fs', [1, 1.15, 1.35][data.size] ?? 1.15);
applySize();
setLang(data.lang);

// ---------- 音效 ----------
let ac;
export function unlockAudio() {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPad 切到靜音模式也聽得到
    loadVoice();
  } catch { /* 沒有音效也能玩 */ }
}
function tone(freq, at, len, vol = 0.22, type = 'triangle') {
  if (!ac || !store.sound) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.05);
}
export const sfx = {
  good: () => { tone(660, 0, .16); tone(880, .09, .28); },
  soft: () => tone(300, 0, .3, .16, 'sine'),
  tick: () => tone(520, 0, .1, .14),
  flip: () => tone(420, 0, .12, .16, 'sine'),
  go: () => { tone(523, 0, .15); tone(659, .12, .15); tone(784, .24, .35); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .14, .4)),
  // 球場上的聲音
  racket: (k = 1) => { noise(0, .09, 1500, 1.2, .5 * k); tone(190, 0, .12, .3 * k, 'sine'); },
  paddle: () => { noise(0, .035, 2600, 3, .4); tone(1050, 0, .05, .16, 'sine'); },
  bounce: (k = 1) => { noise(0, .06, 500, 1, .3 * k); tone(130, 0, .09, .22 * k, 'sine'); },
  table: () => { noise(0, .03, 1900, 3, .3); tone(820, 0, .04, .1, 'sine'); },
  whoosh: () => noise(0, .32, 900, .8, .16),
  club: () => { noise(0, .04, 3200, 2, .6); tone(1450, 0, .06, .16, 'sine'); },
  rolling: (s = 1.6) => { noise(0, s, 130, .7, .5, .12); },
  pins: (n) => { for (let i = 0; i < Math.min(10, n + 1); i++) { const at = i * .035 + Math.random() * .05; noise(at, .13, 1100 + Math.random() * 1300, 4, .5); tone(520 + Math.random() * 520, at, .1, .1); } },
  cup: () => [0, .09, .15].forEach((a, i) => tone(720 - i * 90, a, .07, .2, 'sine')),
  clap: (k = 1) => { for (let i = 0; i < 46 * k; i++) noise(Math.random() * 1.5 * k, .035, 1000 + Math.random() * 1500, 1.4, .1 + Math.random() * .1); },
  splash: (k = 1) => { noise(0, .34, 750, .6, .34 * k, .03); noise(.05, .4, 2100, .7, .14 * k, .05); },
  // 祈福的聲音
  bell: () => [[1, 5, .26], [2.01, 3.6, .13], [2.74, 2.6, .1], [4.1, 1.6, .05]].forEach(([m, len, v]) => tone(196 * m, 0, len, v, 'sine')),
  chapel: () => [0, 1.1].forEach((at, i) => [[.5, 4, .1], [1, 3.4, .16], [1.2, 2.4, .08], [1.5, 2, .06], [2, 1.6, .06]].forEach(([m, len, v]) => tone((i ? 440 : 523) * m, at, len, v, 'sine'))),
  wood: () => { tone(640, 0, .09, .3, 'sine'); tone(320, 0, .12, .2, 'sine'); },
  shake: () => { for (let i = 0; i < 16; i++) noise(i * .085, .04, 1900 + Math.random() * 900, 5, .35); },
};
let hiss;
function noise(at, len, freq, q, vol, rise = .004) {
  if (!ac || !store.sound) return;
  if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), s = ac.currentTime + at;
  n.buffer = hiss; n.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + rise); g.gain.exponentialRampToValueAtTime(.0001, s + rise + len);
  n.connect(f).connect(g).connect(ac.destination); n.start(s, Math.random()); n.stop(s + rise + len + .05);
}
// 祈福時很輕的背景和聲
let pad = null;
export function music(on) {
  if (pad) { const p = pad; pad = null; p.g.gain.setTargetAtTime(0, ac.currentTime, .6); p.list.forEach(o => o.stop(ac.currentTime + 3)); }
  if (!on || !ac || !store.sound) return;
  const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(.028, ac.currentTime, 1.6); g.connect(ac.destination);
  const list = [130.8, 196, 261.6, 329.6, 392].flatMap((f, i) => {
    const o = ac.createOscillator(), v = ac.createGain(), lfo = ac.createOscillator(), d = ac.createGain();
    o.type = 'sine'; o.frequency.value = f; v.gain.value = .6; lfo.frequency.value = .05 + i * .023; d.gain.value = .4;
    lfo.connect(d).connect(v.gain); o.connect(v).connect(g); o.start(); lfo.start(); return [o, lfo];
  });
  pad = { g, list };
}

// ---------- 語音 ----------
// 中文先播錄好的語音（voice/zh.bin，由 tools/make-voice.py 產生），沒錄到的句子才用裝置內建語音。
// 檔案格式：4 bytes 目錄長度 + 目錄 JSON { 句子: [開始, 長度] } + 一段段 mp3
const synth = window.speechSynthesis;
let pack = null, loading = null;
const decoded = new Map();
export function loadVoice() {
  if (locale() !== 'zh-TW' || !store.sound) return;
  loading ||= fetch(new URL('../voice/zh.bin', import.meta.url)).then(async r => {
    if (!r.ok) throw new Error('voice ' + r.status);
    const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true);
    pack = { buf, at: 4 + n, index: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) };
  }).catch(() => { loading = null; });
}
// 句子 → 錄音的名字；整句沒有就看逗號前後有沒有。缺一段就整段改用內建語音，避免一句話兩種聲音
const bare = (s) => s.replace(/[「」『』\s]/g, '').replace(/^[，、：；…]+|[，、：；…。！？]+$/g, '');
const has = (k) => Object.hasOwn(pack.index, k);
function clipsOf(text) {
  if (!pack || !ac || locale() !== 'zh-TW') return null;
  const out = [];
  for (const s of (text.match(/[^。！？]+/g) || []).map(bare).filter(Boolean)) {
    if (has(s)) { out.push([s, .3]); continue; }
    const parts = s.split(/[，、]/).map(bare).filter(Boolean);
    if (!parts.every(has)) return null;
    parts.forEach((p, i) => out.push([p, i < parts.length - 1 ? .02 : .3]));
  }
  return out.length ? out : null;
}
function clip(k) {
  if (!decoded.has(k)) {
    const [from, len] = pack.index[k], bytes = pack.buf.slice(pack.at + from, pack.at + from + len);
    const job = new Promise((ok, no) => ac.decodeAudioData(bytes, ok, no));
    decoded.set(k, job); job.catch(() => decoded.delete(k));
    if (decoded.size > 80) decoded.delete(decoded.keys().next().value);
  }
  return decoded.get(k);
}

// 內建語音：挑最自然的那一個。同一台裝置常有好幾種，第一個往往最像機器人
const ROBOT = /eloquence|\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|espeak)\b/i;
function voice() {
  const want = locale(), base = want.slice(0, 2);
  const score = (v) => {
    const l = v.lang.replace('_', '-').toLowerCase(), id = `${v.name} ${v.voiceURI}`;
    if (!l.startsWith(base) || /hk|yue/.test(l)) return -1; // 不要念成廣東話
    return (l === want.toLowerCase() ? 40 : /tw|hant/.test(l) ? 30 : 0) + (/premium|natural|neural/i.test(id) ? 30 : /enhanced|siri|高音質|優質|增強/i.test(id) ? 20 : /google|online/i.test(id) ? 10 : 0) - (ROBOT.test(id) ? 60 : 0) + 61;
  };
  return synth.getVoices().map(v => [score(v), v]).filter(x => x[0] >= 0).sort((a, b) => b[0] - a[0])[0]?.[1];
}

let turn = 0, playing = null, keepRef = [];
const wait = (ms) => new Promise(r => setTimeout(r, ms));
export function hush() {
  turn++; synth?.cancel();
  try { playing?.stop(); } catch { /* 已經播完 */ }
  playing = null;
}
async function playClips(list, my) {
  if (ac.state !== 'running') await Promise.race([ac.resume(), wait(400)]);
  const bufs = await Promise.all(list.map(([k]) => clip(k)));
  for (const [i, buf] of bufs.entries()) {
    if (my !== turn) return;
    await new Promise(done => {
      const n = ac.createBufferSource(); n.buffer = buf; n.connect(ac.destination); n.onended = done; playing = n; n.start();
      setTimeout(done, buf.duration * 1000 + 800); // 沒收到播完的通知也要往下走
    });
    if (my === turn && (i < bufs.length - 1)) await wait(list[i][1] * 1000);
  }
}
// 內建語音一句一句念，句子中間會自然停一下
function speakSynth(text, my) {
  const v = voice();
  keepRef = (text.match(/[^。！？!?]+[。！？!?]*|[^.]+\.?/g) || [text]).filter(s => s.trim()).map(s => {
    const u = new SpeechSynthesisUtterance(s.replaceAll('南無', '拿摩').replaceAll('唵嘛呢叭咪吽', '翁嘛尼杯咪轟')); u.lang = v?.lang || locale(); u.rate = .94; if (v) u.voice = v; return u;
  });
  return new Promise(done => {
    const last = keepRef.at(-1); last.onend = last.onerror = done;
    setTimeout(done, 3000 + text.length * 450);
    const go = () => { if (my === turn) keepRef.forEach(u => synth.speak(u)); };
    // 剛取消就馬上念，有些瀏覽器會漏掉，所以等一下下
    if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(go, 80); } else go();
  });
}
// 念完才回來；被打斷回傳 false。靜音時照字數等待，讓畫面照樣往下走
export async function read(text) {
  hush(); const my = turn, s = t(text);
  if (!s) return true;
  const list = store.sound && clipsOf(s);
  try {
    if (list) await playClips(list, my);
    else if (store.sound && synth) await speakSynth(s, my);
    else await wait(900 + s.length * (locale() === 'zh-TW' ? 230 : 65));
  } catch { /* 念不出來就算了 */ }
  return my === turn;
}
export function say(text) { if (store.sound && text) read(text); }

// ---------- 傳給家人 ----------
export async function share(text, btn) {
  try {
    if (navigator.share) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); btn.textContent = t('已經複製，請貼給家人'); }
  } catch (e) { if (e.name !== 'AbortError') btn.textContent = t('這台裝置不能傳送'); }
}

// ---------- 隨機 ----------
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const pickNot = (a, not) => pick(a.filter(x => x !== not));
export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ---------- 示範小人 ----------
// 像照鏡子：小人畫面左邊的手 = 玩家的左手
const ARMS = { // [手肘, 手掌]，以右手（畫面右邊）為準，相對肩膀
  up: [[13, -20], [10, -52]], side: [[26, 0], [54, 0]],
  chest: [[17, 24], [-14, 16]], down: [[9, 27], [7, 54]],
};
export function figure({ L = 'down', R = 'down', lean = 0, turn = 0, knee = '', extra = '' } = {}) {
  const arm = (s, dir) => {
    const [e, h] = ARMS[s], sx = 100 + dir * 21, sy = 78;
    const ex = sx + dir * e[0], ey = sy + e[1], hx = sx + dir * h[0], hy = sy + h[1];
    return `<path class="limb" d="M${sx} ${sy}L${ex} ${ey}L${hx} ${hy}"/><circle class="skin" cx="${hx}" cy="${hy}" r="8.5"/>`;
  };
  const leg = (dir, up) => {
    const x = 100 + dir * 11;
    return up ? `<path class="leg" d="M${x} 134L${x + dir * 13} 131L${x + dir * 13} 162"/><path class="shoe" d="M${x + dir * 12} 164h${dir * 6}"/>`
      : `<path class="leg" d="M${x} 134L${x + dir * 3} 160L${x + dir * 3} 186"/><path class="shoe" d="M${x + dir * 2} 190h${dir * 7}"/>`;
  };
  const f = turn * 9;
  return `<svg class="fig" viewBox="0 0 200 200" aria-hidden="true">
    ${leg(-1, knee === 'L')}${leg(1, knee === 'R')}
    <g transform="rotate(${lean} 100 136)">
      <path class="torso" d="M100 84L100 128"/>
      <circle class="skin" cx="100" cy="42" r="20"/>
      <path class="hair" d="M78 45Q75 18 100 18T122 45Q119 38 114 32Q98 38 86 32Q80 37 78 45z"/><path class="band" d="M81 32Q100 25 119 32"/>
      <circle class="eye" cx="${93 + f}" cy="43" r="2.3"/><circle class="eye" cx="${107 + f}" cy="43" r="2.3"/>
      <circle class="cheek" cx="${87 + f}" cy="50" r="3.6"/><circle class="cheek" cx="${113 + f}" cy="50" r="3.6"/>
      <path class="smile" d="M${93 + f} 50q7 6 14 0"/>
      ${arm(L, -1)}${arm(R, 1)}
    </g>${extra}</svg>`;
}
