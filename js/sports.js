// 四個球類遊戲：網球、桌球、保齡球、高爾夫。坐著、單手也能玩。
// 回傳的 state 給自動測試用。
import { sfx, say, rnd, pick } from './kit.js';
import { tr } from './i18n.js';
import { TAU, SUN, dist, text } from './draw.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const SIDES = [['sL', 'hL'], ['sR', 'hR']];

// 手移動的速度（每秒幾個肩寬），看最近 0.2 秒，鏡頭畫面少也準
class Speed {
  log = []; now = 0;
  step(p, S, dt) {
    this.now += dt; this.log.push({ x: p.x, y: p.y, t: this.now });
    while (this.log.length > 2 && this.now - this.log[0].t > .2) this.log.shift();
    const a = this.log[0], b = this.log.at(-1);
    return b.t > a.t ? dist(a, b) / S / (b.t - a.t) : 0;
  }
}
function ball(g, x, y, r, kind) {
  g.fillStyle = kind === 'tennis' ? '#d6ec3f' : '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  if (kind === 'tennis') {
    g.save(); g.clip(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, r * .13);
    for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 1.25, y, r * .95, 0, TAU); g.stroke(); }
    g.restore();
  }
  g.lineWidth = Math.max(2, r * .07); g.strokeStyle = 'rgba(12,47,37,.55)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
}
// 球拍順著手臂往外伸
function racket(b, [s, h], len) {
  const dx = b[h].x - b[s].x, dy = b[h].y - b[s].y, d = Math.hypot(dx, dy) || 1;
  return { x: b[h].x + dx / d * len, y: b[h].y + dy / d * len, a: Math.atan2(dy, dx) };
}
function drawRacket(g, hand, head, r, kind) {
  g.lineCap = 'round'; g.strokeStyle = kind === 'tennis' ? '#fff' : '#b98452'; g.lineWidth = r * .24;
  g.beginPath(); g.moveTo(hand.x, hand.y); g.lineTo(mix(hand.x, head.x, .7), mix(hand.y, head.y, .7)); g.stroke();
  g.save(); g.translate(head.x, head.y); g.rotate(head.a);
  g.beginPath(); g.ellipse(0, 0, r * 1.15, r * (kind === 'tennis' ? .88 : 1), 0, 0, TAU);
  if (kind === 'tennis') {
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2;
    for (let k = -1; k <= 1; k += .25) { g.beginPath(); g.moveTo(k * r * 1.15, -r); g.lineTo(k * r * 1.15, r); g.moveTo(-r * 1.15, k * r); g.lineTo(r * 1.15, k * r); g.stroke(); }
    g.restore(); g.strokeStyle = '#e5735a'; g.lineWidth = r * .16;
  } else { g.fillStyle = '#d9472f'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * .08; }
  g.beginPath(); g.ellipse(0, 0, r * 1.15, r * (kind === 'tennis' ? .88 : 1), 0, 0, TAU); g.stroke(); g.restore();
}

// ==================== 網球、桌球：球飛過來，打回去 ====================
function rally(api, o) {
  const st = { ball: null, score: 0, seen: 0, run: 0, best: 0 }, speed = [new Speed(), new Speed()];
  let gap = 1.2, time = 60, last = 1, fly = [];
  const origin = () => ({ x: api.W / 2, y: api.H * .2 });
  api.hint(o.hint); say(o.say); api.dim(.3);
  function serve() {
    const b = api.body, side = last = Math.random() < .7 ? -last : last, r = Math.max(34, b.S * o.r);
    st.ball = {
      t: 0, r, side, life: o.life[api.lv] * Math.max(.7, 1 - st.run * .03),
      x: clamp(b.cx + side * b.S * rnd(...o.wide), r + 20, api.W - r - 20), y: clamp(b.cy + b.S * rnd(...o.high), r + 120, api.H - r - 40),
    };
    st.seen++;
  }
  const at = (q) => { const p = q.t / q.life, k = p ** 1.6, a = origin(); return { p, x: mix(a.x, q.x, k), y: mix(a.y, q.y, k) - Math.sin(Math.min(1, p) * Math.PI) * api.H * .1, r: mix(q.r * .2, q.r, k) }; };
  return {
    state: st,
    update(dt) {
      const b = api.body, q = st.ball;
      time -= dt; api.time(time);
      const v = SIDES.map(([, h], i) => speed[i].step(b[h], b.S, dt));
      fly = fly.filter(f => (f.t += dt) < .7);
      if (time <= 0) {
        const rate = st.score / Math.max(1, st.seen);
        return api.finish({ score: st.score, unit: '球', stars: rate > .7 ? 3 : rate > .4 ? 2 : 1, detail: tr`最長連續打回 ${st.best} 球` });
      }
      if (!q) { gap -= dt; if (gap <= 0 && time > 2) serve(); return; }
      q.t += dt; const now = at(q);
      if (now.p > .74) for (const [i, side] of SIDES.entries()) {
        const head = racket(b, side, b.S * o.len);
        if (Math.min(dist(head, now), dist(b[side[1]], now)) > now.r + b.S * o.reach || v[i] < o.swing[api.lv]) continue;
        st.score++; st.run++; st.best = Math.max(st.best, st.run); api.score(st.score); sfx.good();
        api.pop(now.x, now.y - now.r, st.run > 0 && st.run % 5 === 0 ? tr`連續 ${st.run} 球！` : pick(['好球！', '漂亮！', '+1']));
        fly.push({ x: now.x, y: now.y, r: now.r, tx: api.W * rnd(.35, .65), t: 0 }); st.ball = null; gap = o.gap[api.lv]; return;
      }
      if (now.p > 1.18) { st.run = 0; sfx.soft(); api.pop(now.x, now.y, '差一點'); st.ball = null; gap = o.gap[api.lv] + .3; }
    },
    draw(g) {
      const b = api.body, { W, H } = api, q = st.ball, n = H * .2;
      // 球網
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath();
      for (let x = W * .3; x <= W * .7; x += W * .02) { g.moveTo(x, n); g.lineTo(x, n + H * .07); }
      for (let y = 0; y <= 3; y++) { g.moveTo(W * .3, n + y * H * .023); g.lineTo(W * .7, n + y * H * .023); } g.stroke();
      g.lineWidth = 8; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(W * .3, n); g.lineTo(W * .7, n); g.stroke();
      for (const s of SIDES) drawRacket(g, b[s[1]], racket(b, s, b.S * o.len), b.S * o.size, o.kind);
      for (const f of fly) { const k = f.t / .7; ball(g, mix(f.x, f.tx, k), mix(f.y, H * .12, k) - Math.sin(k * Math.PI) * 60, mix(f.r, f.r * .15, k), o.kind); }
      if (!q) return;
      const now = at(q), good = now.p > .74;
      g.lineWidth = 9; g.strokeStyle = good ? SUN : 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(q.x, q.y, q.r * (1.25 + Math.max(0, 1 - now.p) * 1.3), 0, TAU); g.stroke();
      ball(g, now.x, now.y, now.r, o.kind);
    },
  };
}
export const tennis = (api) => rally(api, {
  kind: 'tennis', hint: '圓圈變黃色時，揮拍打球', say: '球飛過來，圓圈變黃色時，揮拍打回去', life: [2.7, 2.1, 1.6], gap: [.9, .7, .5],
  r: .3, wide: [.9, 1.5], high: [-.3, .6], len: .45, size: .3, reach: .32, swing: [.35, .7, 1.1],
});
export const pingpong = (api) => rally(api, {
  kind: 'pingpong', hint: '球拍對準球，把球擋回去', say: '把球拍移到球的前面，把球擋回去', life: [2.1, 1.6, 1.15], gap: [.5, .4, .3],
  r: .17, wide: [.15, 1], high: [0, .7], len: .22, size: .25, reach: .3, swing: [0, 0, 0],
});

// ==================== 保齡球：箭頭左右擺，手往上甩就把球丟出去 ====================
export function bowling(api) {
  const period = [5.5, 4.2, 3.2][api.lv], wide = [.34, .27, .22][api.lv], frames = 5;
  const st = { aim: 0, phase: 'aim', armed: false, pins: [] };
  let t = 0, frame = 1, shot = 1, total = 0, strikes = 0, spares = 0, down = [9, 9], aimed = 0, fell = 0, idle = 0;
  const rack = () => { st.pins = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) st.pins.push({ r, x: (i - r / 2) * .45, fall: 0, down: false, dir: 1 }); };
  const lane = (x, z) => { const k = 1 / (1 + z * 2.6), f = 1 / 3.6, y = mix(api.H * .3, api.H * .96, (k - f) / (1 - f)); return { x: api.W / 2 + x * k * Math.min(api.W * .3, api.H * .42), y, k }; };
  function knock(p, dx) {
    if (p.down) return;
    p.down = true; p.dir = Math.sign(dx) || pick([-1, 1]);
    for (const q of st.pins) if (!q.down && q.r === p.r + 1 && Math.abs(q.x - p.x - dx * .5) < .3 && Math.random() < .9) knock(q, q.x - p.x);
  }
  const ask = () => { api.progress(frame, frames); api.hint('手先放下，再往上甩，把球丟出去'); };
  rack(); ask(); api.dim(.45); say('箭頭對準球瓶的時候，手從下面往上甩，把球丟出去');
  return {
    state: st,
    update(dt) {
      const b = api.body; t += dt;
      if (st.phase === 'aim') {
        idle += dt; st.aim = Math.sin(t / period * TAU) * .95;
        SIDES.forEach(([, h], i) => {
          down[i] = b[h].y > b.cy + b.S * .8 ? 0 : down[i] + dt;
          if (down[i] === 0) st.armed = true;
          else if (st.armed && down[i] < 1.5 && b[h].y < b.cy + b.S * .15 && st.phase === 'aim') { st.phase = 'roll'; aimed = st.aim; t = 0; idle = 0; sfx.go(); }
        });
        if (idle > 14) { idle = 0; say('手先放下，再往上甩，把球丟出去'); }
      } else if (st.phase === 'roll') {
        if (t < 1.35) return;
        const before = st.pins.filter(p => p.down).length;
        for (const p of st.pins) if (!p.down && Math.abs(p.x - aimed) < wide) knock(p, (p.x - aimed) || rnd(-.1, .1));
        const all = st.pins.filter(p => p.down).length; fell = all - before; total += fell; api.score(total);
        const msg = all === 10 ? (shot === 1 ? '全倒！' : '補全倒！') : fell ? tr`倒了 ${fell} 瓶` : '差一點，再來一球';
        if (all === 10) { if (shot === 1) strikes++; else spares++; }
        (fell ? sfx.good : sfx.soft)(); api.cheer(msg, !fell); say(msg); st.phase = 'fall'; t = 0;
      } else {
        st.pins.forEach(p => { if (p.down) p.fall = Math.min(1, p.fall + dt * 3); });
        if (t < 2) return;
        if (shot === 1 && st.pins.some(p => !p.down)) shot = 2;
        else if (frame >= frames) return api.finish({ score: total, unit: '瓶', stars: total >= 38 ? 3 : total >= 22 ? 2 : 1, detail: tr`全倒 ${strikes} 次，補全倒 ${spares} 次` });
        else { frame++; shot = 1; rack(); }
        st.phase = 'aim'; st.armed = false; down = [9, 9]; t = 0; ask();
      }
    },
    draw(g) {
      const quad = (x, color) => { const a = lane(-x, 0), c = lane(x, 0), d = lane(x, 1), e = lane(-x, 1); g.fillStyle = color; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.lineTo(e.x, e.y); g.fill(); };
      quad(1.25, 'rgba(40,30,24,.75)'); quad(1.05, 'rgba(226,176,112,.86)');
      const pins = [...st.pins].sort((a, b) => b.r - a.r);
      for (const p of pins) {
        if (p.fall >= 1) continue;
        const q = lane(p.x, .8 + p.r * .05), h = q.k * Math.min(api.W, api.H) * .34;
        g.save(); g.translate(q.x, q.y); g.rotate(p.dir * p.fall * 1.5); g.globalAlpha = 1 - p.fall * .8;
        g.fillStyle = '#fff'; g.strokeStyle = 'rgba(60,40,30,.5)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(-h * .1, 0); g.bezierCurveTo(-h * .24, -h * .4, -h * .06, -h * .55, -h * .08, -h * .75); g.arc(0, -h * .86, h * .115, Math.PI * .8, Math.PI * .2); g.bezierCurveTo(h * .06, -h * .55, h * .24, -h * .4, h * .1, 0); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#d9472f'; g.fillRect(-h * .075, -h * .68, h * .15, h * .06); g.restore();
      }
      const R = Math.min(api.W, api.H) * .085;
      if (st.phase === 'aim') {
        const a = lane(0, .04), c = lane(st.aim * .75, .5);
        g.strokeStyle = SUN; g.fillStyle = SUN; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.y - R); g.lineTo(c.x, c.y); g.stroke();
        const d = Math.atan2(c.y - a.y + R, c.x - a.x); g.save(); g.translate(c.x, c.y); g.rotate(d); g.beginPath(); g.moveTo(34, 0); g.lineTo(-14, -26); g.lineTo(-14, 26); g.fill(); g.restore();
      }
      const z = st.phase === 'aim' ? 0 : st.phase === 'roll' ? Math.min(1, t / 1.35) * .85 : 2;
      if (z > 1) return;
      const q = lane(aimed * (st.phase === 'aim' ? 0 : z / .85), z), r = R * q.k;
      g.fillStyle = '#3a6ea8'; g.beginPath(); g.arc(q.x, q.y - r, r, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
      g.fillStyle = '#173a5e'; for (const [x, y] of [[-.2, -.35], [.15, -.4], [0, -.05]]) { const s = st.phase === 'aim' ? 0 : t * 9; g.beginPath(); g.arc(q.x + (x * Math.cos(s) - y * Math.sin(s)) * r, q.y - r + (x * Math.sin(s) + y * Math.cos(s)) * r, r * .11, 0, TAU); g.fill(); }
    },
  };
}

// ==================== 高爾夫：雙手往旁邊舉，看準力量再揮過去 ====================
export function golf(api) {
  const period = [3.8, 2.9, 2.2][api.lv], zone = [.13, .1, .075][api.lv], holes = 6;
  const st = { phase: 'ready', flag: .6, power: 0, side: 0 };
  let t = 0, hole = 0, score = 0, aces = 0, held = 0, hit = 0, idle = 0, u = 0, m = { x: 0, y: 0 };
  const next = () => {
    if (hole >= holes) return api.finish({ score, unit: '分', stars: score >= 11 ? 3 : score >= 6 ? 2 : 1, detail: tr`一桿進洞 ${aces} 次` });
    hole++; st.flag = rnd(.35, .88); st.phase = 'ready'; held = 0; idle = 0; st.power = 0; api.progress(hole, holes); api.hint('雙手往旁邊舉起來');
  };
  next(); api.dim(.25); say('雙手往旁邊舉起來，力量到旗子的時候，再往另一邊揮過去');
  return {
    state: st, zone,
    update(dt) {
      const b = api.body; t += dt; idle += dt;
      m = { x: (b.hL.x + b.hR.x) / 2, y: (b.hL.y + b.hR.y) / 2 }; u = (m.x - b.cx) / b.S;
      if (st.phase === 'ready') {
        held = Math.abs(u) > .45 ? held + dt : 0;
        if (held > .15) { st.phase = 'back'; st.side = Math.sign(u); t = 0; idle = 0; api.hint('力量到旗子時，往另一邊揮'); sfx.tick(); }
      } else if (st.phase === 'back') {
        const k = t / period % 1; st.power = k < .5 ? k * 2 : 2 - k * 2;
        if (u * st.side < .35) { st.phase = 'swing'; t = 0; }
      } else if (st.phase === 'swing') { // 力量停在手離開旁邊的那一刻
        if (u * st.side < -.12) { st.phase = 'fly'; t = 0; hit = st.power; sfx.go(); }
        else if (u * st.side > .5) { st.phase = 'back'; t = st.power * period / 2; }
        else if (t > 1.3) { st.phase = 'ready'; held = 0; api.hint('雙手往旁邊舉起來'); }
      } else if (st.phase === 'fly' && t > 1.4) {
        const miss = Math.abs(hit - st.flag), pts = miss < zone * .4 ? 3 : miss < zone ? 2 : miss < zone * 2.2 ? 1 : 0;
        const msg = ['', '很接近！', '上果嶺了！', '一桿進洞！'][pts] || (hit < st.flag ? '太近了，再久一點' : '太遠了，輕一點');
        score += pts; if (pts === 3) aces++; api.score(score); (pts ? sfx.good : sfx.soft)(); api.cheer(msg, !pts); say(msg); st.phase = 'rest'; t = 0;
      } else if (st.phase === 'rest' && t > 2) next();
      if (st.phase === 'ready' && idle > 12) { idle = 0; say('雙手往旁邊舉起來'); }
    },
    draw(g) {
      const { W, H } = api, b = api.body, w = Math.min(W * .84, 1000), x0 = (W - w) / 2, y = H - 62, X = (k) => x0 + 40 + k * (w - 80);
      // 球桿
      const lx = m.x + clamp(u, -1.2, 1.2) * b.S * .9, ly = m.y + b.S * (1.15 - Math.min(1.1, Math.abs(u)) * 1.1);
      g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(lx, ly); g.stroke();
      g.strokeStyle = '#c9ced3'; g.lineWidth = 22; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + (u > 0 ? -1 : 1) * b.S * .16, ly + 4); g.stroke();
      g.fillStyle = SUN; g.beginPath(); g.arc(m.x, m.y, b.S * .13, 0, TAU); g.fill();
      // 球道就是力量表：黃色指針是力量，旗子是目標
      g.fillStyle = 'rgba(30,92,58,.94)'; g.beginPath(); g.roundRect(x0, y - 34, w, 72, 36); g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
      g.fillStyle = '#9be27d'; g.beginPath(); g.ellipse(X(st.flag), y, zone * (w - 80), 24, 0, 0, TAU); g.fill();
      g.fillStyle = '#123a27'; g.beginPath(); g.ellipse(X(st.flag), y, 15, 7, 0, 0, TAU); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(X(st.flag), y); g.lineTo(X(st.flag), y - 118); g.stroke();
      g.fillStyle = '#e24a33'; g.beginPath(); g.moveTo(X(st.flag), y - 120); g.lineTo(X(st.flag) + 58, y - 98); g.lineTo(X(st.flag), y - 76); g.fill();
      const flying = st.phase === 'fly' || st.phase === 'rest', k = st.phase === 'fly' ? Math.min(1, t / 1.2) : 1;
      if (st.phase === 'back' || st.phase === 'swing') { g.fillStyle = SUN; g.beginPath(); g.moveTo(X(st.power), y - 12); g.lineTo(X(st.power) - 24, y - 56); g.lineTo(X(st.power) + 24, y - 56); g.fill(); g.lineWidth = 3; g.strokeStyle = '#3d2f29'; g.stroke(); }
      ball(g, X(flying ? hit * k : 0), y - (flying ? Math.sin(k * Math.PI) * H * .3 : 0), 15, 'golf');
    },
  };
}
