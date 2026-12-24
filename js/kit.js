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
  get sound() { return data.sound; }, set sound(v) { data.sound = v; save(); if (!v) hush(); },
  get size() { return data.size; }, set size(v) { data.size = v; save(); applySize(); },
  get lang() { return data.lang; }, set lang(v) { data.lang = v; save(); setLang(v); },
  played: (d) => Object.keys(data.days[dayKey(d)] || {}),
  best: (id, lv) => data.best[id + lv] || 0,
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
};

// ---------- 語音 ----------
const synth = window.speechSynthesis;
function voice() {
  const v = synth.getVoices(), want = locale();
  return v.find(x => x.lang.replace('_', '-') === want) || v.find(x => x.lang.startsWith(want.slice(0, 2)));
}
export function hush() { synth?.cancel(); }
export function say(text) {
  if (!synth || !store.sound || !text) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(t(text));
  u.lang = locale(); u.rate = 0.92;
  const v = voice(); if (v) u.voice = v;
  synth.speak(u);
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
