// 運動場的五個遊戲：網球、桌球、保齡球、高爾夫、游泳。坐著、單手也能玩。
// 場地和人在 court.js（3D），這裡管規則和球怎麼飛。回傳的 state 給自動測試用。
import { sfx, say, rnd, pick } from './kit.js';
import { tr } from './i18n.js';
import { TAU, SUN, dist } from './draw.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
const SIDES = [['sL', 'hL'], ['sR', 'hR']];
const M = .42; // 一個肩寬在球場上是 0.42 公尺

// 手移動的速度（每秒幾個肩寬），看最近 0.2 秒，鏡頭畫面少也準
class Speed {
  log = []; now = 0; vx = 0;
  step(p, S, dt) {
    this.now += dt; this.log.push({ x: p.x, y: p.y, t: this.now });
    while (this.log.length > 2 && this.now - this.log[0].t > .2) this.log.shift();
    const a = this.log[0], b = this.log.at(-1), t = b.t - a.t;
    this.vx = t > 0 ? (b.x - a.x) / S / t : 0;
    return t > 0 ? dist(a, b) / S / t : 0;
  }
}
// 從 a 飛到 b，中間最高多 h
const arc = (V, a, b, h, k) => V(mix(a.x, b.x, k), mix(a.y, b.y, k) + 4 * h * k * (1 - k), mix(a.z, b.z, k));

// ==================== 網球、桌球：和對面的人對打 ====================
function rally(api, o) {
  const { V, hold } = api.court, C = api.court.open(o.kind), { me, foe } = C, pp = o.kind === 'pingpong', shY = pp ? 1.38 : 1.42;
  const st = { ball: null, score: 0, seen: 0, run: 0, best: 0, won: 0 }, speed = [new Speed(), new Speed()];
  let gap = 1.4, time = 60, last = 1, out = null, past = null, foeX = 0, foeTo = 0, foeSwing = 1, mySwing = 1, hand = 1, idle = 0, busy = 0, meX = 0, meTo = 0, clock = 0;
  me.g.position.set(0, 0, C.home.me); foe.g.position.set(0, 0, C.home.foe); C.eye.copy(C.home.cam); C.look.copy(C.home.look); C.showBall(null);
  api.hint(o.hint); say(o.say);
  const foeHit = () => V(foeX - o.foeArm, o.foeY, C.home.foe + o.foeArm);
  function serve() {
    const b = api.body, side = last = Math.random() < .62 ? (hand ? 1 : -1) : (hand ? -1 : 1), S = b.S, wide = side === (hand ? 1 : -1) ? o.wide : o.cross;
    // 球要落在鏡頭看得到的地方，手才打得到
    const u = (clamp(b.cx + side * S * rnd(...wide), S * o.r + 20, api.W - S * o.r - 20) - b.cx) / S, v = (clamp(b.cy + S * rnd(...o.high), S * .4 + 60, api.H - S * o.r - 40) - b.cy) / S;
    meTo = pp ? 0 : clamp(foeX * .3 + rnd(-2.6, 2.6), -2.9, 2.9);
    const life = o.life[api.lv] * Math.max(.72, 1 - st.run * .025), to = V(meTo + u * M, shY - .09 - v * M, C.home.me - .5), from = foeHit();
    st.ball = { t: 0, side, u, v, life, from, to, land: V(mix(from.x, to.x, .8), o.floor, o.bounceZ), swung: -1, hopped: false };
    st.seen++; foeSwing = 0; (pp ? sfx.paddle : sfx.racket)(.5);
  }
  const at = (q) => {
    const p = q.t / q.life, f = o.split;
    if (p < f) return arc(V, q.from, q.land, o.high1, p / f);
    if (p <= 1) return arc(V, q.land, q.to, o.high2, (p - f) / (1 - f));
    const k = (p - 1) * q.life; return V(q.to.x + (q.to.x - q.land.x) * k * .5, Math.max(o.floor + .03, q.to.y - k * k * 3), q.to.z + k * o.pass);
  };
  function strike(q, power, vx) {
    const p = at(q), hard = clamp(power / 4, 0, 1), dur = mix(o.back[0], o.back[1], hard), x = clamp(vx * o.steer + p.x * .15 + rnd(-1, 1) * o.spread, -o.edge, o.edge);
    st.score++; st.run++; st.best = Math.max(st.best, st.run); api.score(st.score); mySwing = 0;
    (pp ? sfx.paddle : sfx.racket)(.7 + hard * .3);
    const ace = Math.abs(x - foeX) > o.foeRun[api.lv] * dur + o.foeReach;
    out = { t: 0, dur, from: p, land: V(mix(p.x, x, .82), o.floor, -o.bounceZ), to: V(x, o.foeY, C.home.foe + o.foeArm), ace, hopped: false };
    foeTo = ace ? foeX + Math.sign(x - foeX) * o.foeRun[api.lv] * dur * .7 : x + o.foeArm; st.ball = null; meTo = 0;
    api.pop(...Object.values(C.toScreen(p)), st.run > 0 && st.run % 5 === 0 ? tr`連續 ${st.run} 球！` : pick(['好球！', '漂亮！', '+1']));
    if (st.run % 5 === 0) sfx.clap(.8);
  }
  return {
    state: st,
    update(dt) {
      const b = api.body, q = st.ball; clock += dt; time -= dt; api.time(time);
      const v = SIDES.map(([, h], i) => speed[i].step(b[h], b.S, dt));
      foeSwing = Math.min(1, foeSwing + dt * 2.6); mySwing = Math.min(1, mySwing + dt * 3.2);
      // 只有一支球拍：一直用另一隻手揮，球拍就換到那隻手
      idle = v[hand] > .5 ? 0 : idle + dt; busy = v[1 - hand] > .9 ? busy + dt : Math.max(0, busy - dt * .3);
      if (idle > 1 && busy > .25) { hand = st.hand = 1 - hand; idle = busy = 0; }
      foeX += clamp(foeTo - foeX, -o.foeRun[api.lv] * dt * 1.1, o.foeRun[api.lv] * dt * 1.1); meX += clamp(meTo - meX, -3.4 * dt, 3.4 * dt);
      if (past && (past.t += dt) > past.end) past = null;
      if (time <= 0) {
        const rate = st.score / Math.max(1, st.seen);
        return api.finish({ score: st.score, unit: '球', stars: rate > .7 ? 3 : rate > .4 ? 2 : 1, detail: tr`最長連續打回 ${st.best} 球` });
      }
      if (out) {
        out.t += dt; const k = out.t / out.dur;
        if (!out.hopped && k > .66) { out.hopped = true; (pp ? sfx.table : sfx.bounce)(.6); }
        if (k >= 1) {
          if (out.ace) { st.won++; api.cheer('對方沒接到，贏一分！'); sfx.clap(1); past = { t: 0, end: .8, from: out.to, dir: V(out.to.x - out.land.x, 0, -o.pass * 2) }; gap = 1.9; foeTo = 0; out = null; } else { out = null; if (time > 2) serve(); }
        }
        return;
      }
      if (!q) { gap -= dt; if (gap <= 0 && time > 2) serve(); return; }
      q.t += dt; const p = q.t / q.life;
      if (!q.hopped && p > o.split) { q.hopped = true; (pp ? sfx.table : sfx.bounce)(1); }
      // 揮拍揮早一點也算，等球到了才打出去，看起來才像真的
      if (p > o.early && q.swung < 0) {
        const [s, h] = SIDES[hand], dx = b[h].x - b[s].x, dy = b[h].y - b[s].y, d = Math.hypot(dx, dy) || 1, head = { x: b[h].x + dx / d * b.S * o.len, y: b[h].y + dy / d * b.S * o.len }, to = { x: b.cx + q.u * b.S, y: b.cy + q.v * b.S };
        if (!(Math.min(dist(head, to), dist(b[h], to)) > b.S * (o.r + o.reach) || v[hand] < o.swing[api.lv])) { q.swung = hand; q.power = v[hand]; q.vx = speed[hand].vx; }
      }
      if (q.swung >= 0) { q.power = Math.max(q.power, v[q.swung]); if (p > .97) return strike(q, q.power, q.vx); }
      if (p > 1.16) { st.run = 0; sfx.soft(); api.pop(...Object.values(C.toScreen(at(q))), '差一點'); past = { t: 0, end: .5, q }; st.ball = null; gap = o.gap[api.lv]; meTo = 0; foeTo = 0; }
    },
    draw(g) {
      const b = api.body, dt = api.dt, q = st.ball;
      me.g.position.x = meX; me.follow(b, shY, { dt, crouch: .09 });
      const [sK, hK] = SIDES[hand], grip = me.hands[hand].clone().add(me.g.position), kick = Math.sin(mySwing * Math.PI);
      if (pp) { me.arms.forEach((x, i) => { x.fore.visible = x.el.visible = x.ha.visible = i === hand; }); }
      hold(C.racket, grip, V((b[hK].x - b[sK].x) / b.S * M, Math.max(pp ? .3 : .12, -(b[hK].y - b[sK].y) / b.S * M + .1), -.12 - kick * .5));
      // 對面的人：平常拿好拍子等球，打球時揮拍
      foe.g.position.x = foeX; const w = Math.sin(foeSwing * Math.PI), sway = Math.sin(clock * 3) * .02, hx = mix(.24, -.1, ease(foeSwing)) + w * .24, fist = V(hx, 1.08 + w * .16 + sway, -.32 - w * .22);
      foe.set([V(-.2, 1.42), V(.2, 1.42)], [V(-.27, 1.17 + sway, -.1), V(.32, 1.17 + sway, -.08)], [V(-.12, 1.1 + sway, -.3), fist], { dt, crouch: .1, wide: .24 });
      hold(C.foeRacket, foe.hands[1], V(.35 - w * .5, .5 + w * .1, -.35 - w * .3));
      let p = null;
      if (out) { const k = out.t / out.dur; p = k < .66 ? arc(V, out.from, out.land, o.high1 * .75, k / .66) : arc(V, out.land, out.to, o.high2 * .7, (k - .66) / .34); }
      else if (q) p = at(q);
      else if (past?.q) { past.q.t += dt; p = at(past.q); } else if (past) p = past.from.clone().addScaledVector(past.dir, past.t);
      C.showBall(p); C.ball.rotation.x -= dt * 9;
      const h = C.home; C.view(V(meX * .75 + h.cam.x, h.cam.y, h.cam.z), V(meX * .45, h.look.y, h.look.z), .12); C.render();
      if (!q) return;
      // 圓圈標出球會到的位置，變黃色就可以打
      const k = q.t / q.life, good = k > o.early, c = C.toScreen(q.to), e = C.toScreen(q.to.clone().add(V(o.r * M * 1.1, 0, 0))), r = Math.max(30, e.x - c.x);
      g.lineWidth = good ? 10 : 6; g.strokeStyle = good ? SUN : 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(c.x, c.y, r * (1.1 + Math.max(0, 1 - k) * 1.1), 0, TAU); g.stroke();
      if (good) { g.fillStyle = 'rgba(255,197,61,.22)'; g.beginPath(); g.arc(c.x, c.y, r * 1.1, 0, TAU); g.fill(); }
    },
  };
}
export const tennis = (api) => rally(api, {
  kind: 'tennis', hint: '圓圈變黃色時，揮拍打球', say: '球飛過來，圓圈變黃色時，揮拍打回去', life: [2.7, 2.15, 1.7], gap: [1.3, 1.1, .9],
  r: .3, wide: [.8, 1.4], cross: [.1, .75], high: [-.3, .6], len: .8, reach: .34, swing: [.35, .7, 1.1], early: .78,
  floor: .06, bounceZ: 6.6, split: .7, high1: 2.3, high2: .4, pass: 6, back: [1.6, 1.05], steer: .5, spread: 1.6, edge: 3.7, foeRun: [2.1, 2.6, 3.2], foeReach: .9, foeArm: .45, foeY: 1,
});
export const pingpong = (api) => rally(api, {
  kind: 'pingpong', hint: '球拍對準球，把球擋回去', say: '把球拍移到球的前面，把球擋回去', life: [1.9, 1.45, 1.1], gap: [1.1, .9, .7],
  r: .17, wide: [.3, 1.1], cross: [0, .5], high: [.2, .9], len: .35, reach: .32, swing: [0, 0, 0], early: .74,
  floor: .785, bounceZ: .72, split: .62, high1: .3, high2: .12, pass: 1.6, back: [.95, .65], steer: .1, spread: .4, edge: .62, foeRun: [.55, .7, .9], foeReach: .25, foeArm: .3, foeY: 1,
});

// ==================== 保齡球：箭頭左右擺，手往上甩就把球丟出去 ====================
export function bowling(api) {
  const { V } = api.court, C = api.court.open('bowling'), period = [5.5, 4.2, 3.2][api.lv], fat = [.22, .175, .14][api.lv], frames = 5;
  const st = { aim: 0, phase: 'aim', armed: false, pins: [] }, GAP = .381, ROLL = 1.7, REACH = .56;
  let t = 0, frame = 1, shot = 1, total = 0, strikes = 0, spares = 0, down = [9, 9], aimed = 0, fell = 0, before = 0, idle = 0, ball = null, spin = 0, arm = 1, told = false, crash = false;
  const rack = () => { st.pins = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) st.pins.push({ r, x: (i - r / 2) * GAP, z: C.pinZ - r * GAP * .866, vx: 0, vz: 0, tilt: 0, dir: 0, down: false, gone: false }); };
  const ask = () => { api.progress(frame, frames); api.hint('手先放下，再往上甩，把球丟出去'); };
  // 球瓶碰撞：站著的當圓柱，倒下的瓶身也會掃到旁邊的瓶子
  function hit(p, nx, nz, speed) {
    p.vx += nx * speed; p.vz += nz * speed;
    if (!p.down) { p.down = true; p.dir = Math.atan2(p.vx, p.vz); if (!crash) { crash = true; sfx.pins(6); } }
  }
  function physics(dt) {
    for (let n = 0; n < 4; n++) {
      const h = dt / 4;
      ball.x += ball.vx * h; ball.z += ball.vz * h;
      for (const p of st.pins) {
        if (p.gone) continue;
        const dx = p.x - ball.x, dz = p.z - ball.z, d = Math.hypot(dx, dz) || .001;
        if (d < fat + .07 && ball.z > C.pinZ - 1.9) { const nx = dx / d, nz = dz / d, v = (ball.vx - p.vx) * nx + (ball.vz - p.vz) * nz; if (v > 0) { hit(p, nx, nz, v * 1.35); ball.vx -= nx * v * .16; ball.vz -= nz * v * .1; } }
        if (!p.down) continue;
        p.tilt = Math.min(1, p.tilt + h * 3.4); const f = Math.max(0, 1 - h * 1.5); p.vx *= f; p.vz *= f; p.x += p.vx * h; p.z += p.vz * h;
        if (Math.abs(p.x) > .86) { p.x = Math.sign(p.x) * .86; p.vx *= -.4; }
        const len = .46 * Math.sin(p.tilt * Math.PI / 2), ux = Math.sin(p.dir), uz = Math.cos(p.dir);
        for (const q of st.pins) {
          if (q === p || q.gone || q.down && q.tilt > .5) continue;
          const k = clamp((q.x - p.x) * ux + (q.z - p.z) * uz, 0, len), ex = q.x - p.x - ux * k, ez = q.z - p.z - uz * k, e = Math.hypot(ex, ez) || .001;
          if (e > .15) continue;
          const v = p.vx * ex / e + p.vz * ez / e, w = Math.max(v, 0) * .7; if (w > .25) { hit(q, ex / e, ez / e, w); p.vx -= ex / e * w * .5; p.vz -= ez / e * w * .5; }
        }
      }
    }
  }
  C.eye.copy(C.home.cam); C.look.copy(C.home.look);
  rack(); ask(); say('箭頭對準球瓶的時候，手從下面往上甩，把球丟出去');
  return {
    state: st,
    update(dt) {
      const b = api.body; t += dt;
      if (st.phase === 'aim') {
        idle += dt; st.aim = Math.sin(t / period * TAU) * .95;
        SIDES.forEach(([, h], i) => {
          down[i] = b[h].y > b.cy + b.S * .8 ? 0 : down[i] + dt;
          if (down[i] === 0) { st.armed = true; arm = i; }
          else if (st.armed && down[i] < 1.5 && b[h].y < b.cy + b.S * .15 && st.phase === 'aim') { st.phase = 'roll'; arm = i; aimed = st.aim; t = 0; idle = 0; told = crash = false; before = st.pins.filter(p => p.down).length; sfx.whoosh(); sfx.bounce(1); sfx.rolling(ROLL); const vz = -(C.L - .5) / ROLL; ball = { x: 0, z: -.4, vx: aimed * REACH / ROLL, vz }; }
        });
        if (idle > 14) { idle = 0; say('手先放下，再往上甩，把球丟出去'); }
      } else if (st.phase === 'roll') {
        physics(dt); if (t > ROLL + 1.9) { st.phase = 'fall'; t = 0; }
      } else {
        if (!told) {
          told = true; const all = st.pins.filter(p => p.down).length; fell = all - before; total += fell; api.score(total);
          const msg = all === 10 ? (shot === 1 ? '全倒！' : '補全倒！') : fell ? tr`倒了 ${fell} 瓶` : '差一點，再來一球';
          if (all === 10) { if (shot === 1) strikes++; else spares++; sfx.clap(1); }
          (fell ? sfx.good : sfx.soft)(); api.cheer(msg, !fell); say(msg);
        }
        if (t > .5) { const z = mix(C.pinZ + .5, C.pinZ - 1.8, clamp((t - .7) / .9, 0, 1)); st.pins.forEach(p => { if (p.down && p.z > z - .1) p.gone = true; }); }
        if (t < 2.4) return;
        if (shot === 1 && st.pins.some(p => !p.down)) { shot = 2; st.pins.forEach(p => { if (p.down) p.gone = true; }); }
        else if (frame >= frames) return api.finish({ score: total, unit: '瓶', stars: total >= 38 ? 3 : total >= 22 ? 2 : 1, detail: tr`全倒 ${strikes} 次，補全倒 ${spares} 次` });
        else { frame++; shot = 1; rack(); }
        st.phase = 'aim'; st.armed = false; down = [9, 9]; t = 0; ball = null; ask();
      }
    },
    draw(g) {
      const b = api.body, dt = api.dt, { me } = C, aim = st.phase === 'aim';
      me.follow(b, 1.42, { dt, crouch: .12, step: false });
      st.pins.forEach((p, i) => {
        const o = C.pins[i]; o.visible = !p.gone; o.position.set(p.x, .02 + p.tilt * .06, p.z);
        o.rotation.set(0, 0, 0); if (p.tilt) o.quaternion.setFromAxisAngle(V(Math.cos(p.dir), 0, -Math.sin(p.dir)), p.tilt * Math.PI / 2);
      });
      const sweep = st.phase === 'fall' ? t : 9; C.bar.position.set(0, sweep < .7 ? mix(1.4, .22, clamp((sweep - .2) / .5, 0, 1)) : sweep < 1.8 ? .22 : mix(.22, 1.4, clamp((sweep - 1.8) / .5, 0, 1)), C.pinZ + (sweep < .7 ? .5 : mix(.5, -1.8, clamp((sweep - .7) / .9, 0, 1)))); C.bar.visible = sweep < 2.4;
      C.arrow.visible = aim; C.arrow.rotation.set(-Math.PI / 2, -Math.atan2(st.aim * REACH, C.L), 0);
      if (aim) { const h = me.hands[arm].clone().add(me.g.position); h.y = Math.max(.16, h.y - .1); C.showBall(h, 0); C.ball.rotation.set(0, 0, 0); spin = 0; }
      else if (ball && ball.z > C.pinZ - 2) { spin -= dt * 34; const k = clamp(t / .25, 0, 1), from = V(-.35, .75, .3); C.showBall(V(mix(from.x, ball.x, k), mix(from.y, .156, k * k), ball.z), 0); C.ball.rotation.set(spin, 0, .3); } else C.showBall(null);
      // 球滾出去後，鏡頭跟著往前
      const f = aim ? 0 : clamp(t / ROLL + (st.phase === 'fall' ? 1 : 0), 0, 1), e = C.home;
      C.view(V(mix(e.cam.x, 0, f), mix(e.cam.y, 1.55, f), mix(e.cam.z, C.pinZ + 4.2, ease(f))), V(mix(e.look.x, 0, f), e.look.y, mix(e.look.z, C.pinZ - .4, f)), aim ? .09 : .14);
      const w = Math.min(300, api.W * .28), small = aim && { x: api.W - w - 18, y: api.H * .2, w, h: w * .66 };
      C.render(small);
      if (small) { g.lineWidth = 6; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(small.x - 2, small.y - 2, small.w + 4, small.h + 4, 10); g.stroke(); }
    },
  };
}

// ==================== 高爾夫：雙手往旁邊舉，看準力量再揮過去 ====================
export function golf(api) {
  const { V } = api.court, C = api.court.open('golf'), period = [3.8, 2.9, 2.2][api.lv], zone = [.13, .1, .075][api.lv], holes = 6, FAR = 150, FLY = 2.7;
  const st = { phase: 'ready', flag: .6, power: 0, side: 0 };
  let t = 0, hole = 0, score = 0, aces = 0, held = 0, hit = 0, idle = 0, u = 0, m = { x: 0, y: 0 }, turn = 0, wide = 0, pts = 0, told = false, dropped = false, clock = 0;
  const next = () => {
    if (hole >= holes) return api.finish({ score, unit: '分', stars: score >= 11 ? 3 : score >= 6 ? 2 : 1, detail: tr`一桿進洞 ${aces} 次` });
    hole++; st.flag = rnd(.35, .88); st.phase = 'ready'; held = 0; idle = 0; st.power = 0; turn = 0; api.progress(hole, holes); api.hint('雙手往旁邊舉起來');
    const r = zone * FAR; C.green.position.set(rnd(-3, 3), 0, -st.flag * FAR); C.turf.scale.set(r * 1.1, r, 1); C.collar.scale.set(r * 1.1 + 2, r + 2, 1); C.sand.forEach(s => { s.position.set(s.userData.x * r * 1.1, .016, s.userData.z * r); s.scale.set(r * .34, r * .24, 1); });
    C.eye.copy(C.home.cam); C.look.copy(C.home.look);
  };
  next(); say('雙手往旁邊舉起來，力量到旗子的時候，再往另一邊揮過去');
  // 球的位置：飛 → 彈兩下 → 滾；一桿進洞會滾進洞裡
  const path = (k) => {
    const g = C.green.position, z = -hit * FAR, end = pts === 3 ? g : V(g.x + wide, 0, z - 2.5), land = pts === 3 ? V(g.x + wide * .5, 0, z) : V(g.x + wide, 0, z), high = 9 + hit * 17;
    if (k < 1) return V(land.x * k, .05 + 4 * high * k * (1 - k), land.z * k);
    const s = clamp((k - 1) / .5, 0, 1), e = 1 - (1 - s) ** 2; return V(mix(land.x, end.x, e), .1 + Math.abs(Math.sin(s * Math.PI * 2)) * 1.5 * (1 - s), mix(land.z, end.z, e));
  };
  return {
    state: st, zone,
    update(dt) {
      const b = api.body; t += dt; idle += dt; clock += dt;
      m = { x: (b.hL.x + b.hR.x) / 2, y: (b.hL.y + b.hR.y) / 2 }; u = (m.x - b.cx) / b.S;
      if (st.phase === 'ready') {
        held = Math.abs(u) > .45 ? held + dt : 0;
        if (held > .15) { st.phase = 'back'; st.side = Math.sign(u); t = 0; idle = 0; api.hint('力量到旗子時，往另一邊揮'); sfx.tick(); }
      } else if (st.phase === 'back') {
        const k = t / period % 1; st.power = k < .5 ? k * 2 : 2 - k * 2;
        if (u * st.side < .35) { st.phase = 'swing'; t = 0; }
      } else if (st.phase === 'swing') { // 力量停在手離開旁邊的那一刻
        if (u * st.side < -.12) {
          st.phase = 'fly'; t = 0; hit = st.power; told = dropped = false; const miss = Math.abs(hit - st.flag);
          pts = miss < zone * .4 ? 3 : miss < zone ? 2 : miss < zone * 2.2 ? 1 : 0; wide = rnd(-1, 1) * zone * FAR * .3; sfx.whoosh(); sfx.club();
        } else if (u * st.side > .5) { st.phase = 'back'; t = st.power * period / 2; }
        else if (t > 1.3) { st.phase = 'ready'; held = 0; api.hint('雙手往旁邊舉起來'); }
      } else if (st.phase === 'fly') {
        if (pts === 3 && !dropped && t > FLY * 1.48) { dropped = true; sfx.cup(); sfx.clap(1); }
        if (t > FLY * 1.55) {
          const msg = ['', '很接近！', '上果嶺了！', '一桿進洞！'][pts] || (hit < st.flag ? '太近了，再久一點' : '太遠了，輕一點');
          score += pts; if (pts === 3) aces++; api.score(score); (pts ? sfx.good : sfx.soft)(); api.cheer(msg, !pts); say(msg); st.phase = 'rest'; t = 0;
        }
      } else if (st.phase === 'rest' && t > 2.2) next();
      if (st.phase === 'ready' && idle > 12) { idle = 0; say('雙手往旁邊舉起來'); }
    },
    draw(g) {
      const { W, H } = api, dt = api.dt, { me } = C, flying = st.phase === 'fly' || st.phase === 'rest';
      // 手往旁邊舉多少，場上的人就把球桿往後拉多少；揮過去後把動作做完
      const want = flying ? -2.5 : st.phase === 'ready' ? clamp(Math.abs(u) * .9, 0, .5) : clamp(u * st.side * 2.3, -.2, 2.3);
      turn += (want - turn) * Math.min(1, dt * (flying ? 13 : 9)); if (flying && turn > .5 && t > .05) turn = .5;
      const a = turn * .82, c = turn * 1.12, tw = a * .32, hands = V(Math.sin(a) * .58, 1.41 - Math.cos(a) * .56, -.2 - Math.max(0, Math.cos(a)) * .2), dir = V(Math.sin(c), -Math.cos(c) * .87, -.42 * Math.max(.1, Math.cos(c)));
      const sh = [-1, 1].map(s => V(s * .2 * Math.cos(tw) + a * .02, 1.42, -.06 + s * Math.sin(tw) * .2)), el = sh.map((s, i) => V(mix(s.x, hands.x, .5) + (i ? .05 : -.05), mix(s.y, hands.y, .5) - .04, mix(s.z, hands.z, .5) - .03));
      me.set(sh, el, [hands.clone().add(V(-.02, .03, 0)), hands.clone().add(V(.02, -.03, 0))], { dt, crouch: .07, step: false, wide: .22 }); me.body.rotation.x = -.16; me.body.position.z = .08;
      const y = dir.normalize(); C.club.position.copy(hands).y -= .07; C.club.quaternion.setFromUnitVectors(V(0, 1, 0), y);
      const f = C.flag.geometry.attributes.position; for (let i = 0; i < f.count; i++) f.setZ(i, Math.sin(clock * 5 + f.getX(i) * 2.2) * .22 * (f.getX(i) + 1.5) / 3); f.needsUpdate = true;
      const k = st.phase === 'fly' ? t / FLY : 1.5, p = flying ? path(k) : V(0, .05, 0);
      C.showBall(pts === 3 && dropped && flying ? null : p); if (flying) C.ball.scale.multiplyScalar(1.25);
      // 鏡頭跟著球飛到果嶺
      if (flying) { const s = ease(clamp((k - .08) / .85, 0, 1)), z = C.green.position.z; C.view(V(mix(C.home.cam.x, C.green.position.x * .6 + 3, s), mix(2, 7 + zone * 30, s), mix(C.home.cam.z, z + 13 + zone * 80, s)), k < .75 ? p : V(mix(p.x, C.green.position.x, .6), 1, mix(p.z, z, .6)), .11); }
      C.sun.position.set(-20, 30, flying ? p.z + 14 : 14); C.sun.target.position.set(0, 0, flying ? p.z : 0);
      C.render();
      if (flying) return;
      // 球道就是力量表：黃色指針是力量，旗子是目標
      const w = Math.min(W * .84, 1000), x0 = (W - w) / 2, by = H - 62, X = (n) => x0 + 40 + n * (w - 80);
      g.fillStyle = 'rgba(30,92,58,.94)'; g.beginPath(); g.roundRect(x0, by - 34, w, 72, 36); g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
      g.fillStyle = '#9be27d'; g.beginPath(); g.ellipse(X(st.flag), by, zone * (w - 80), 24, 0, 0, TAU); g.fill();
      g.fillStyle = '#123a27'; g.beginPath(); g.ellipse(X(st.flag), by, 15, 7, 0, 0, TAU); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(X(st.flag), by); g.lineTo(X(st.flag), by - 88); g.stroke();
      g.fillStyle = '#e24a33'; g.beginPath(); g.moveTo(X(st.flag), by - 90); g.lineTo(X(st.flag) + 50, by - 70); g.lineTo(X(st.flag), by - 50); g.fill();
      if (st.phase === 'back' || st.phase === 'swing') { g.fillStyle = SUN; g.beginPath(); g.moveTo(X(st.power), by - 12); g.lineTo(X(st.power) - 24, by - 56); g.lineTo(X(st.power) + 24, by - 56); g.fill(); g.lineWidth = 3; g.strokeStyle = '#3d2f29'; g.stroke(); }
    },
  };
}

// ==================== 游泳：左右手輪流往上伸、往下划 ====================
export function swim(api) {
  const { V } = api.court, C = api.court.open('swim'), { me, others } = C, L = C.L - 1.1, push = [1.5, 1.2, .95][api.lv], pace = [.62, .82, 1.05][api.lv], LIMIT = 70;
  const st = { x: 0, v: 0, strokes: 0, up: [false, false], place: 1 }, ang = [Math.PI, Math.PI], was = [0, 0], seen = [0, 0];
  let t = 0, clock = 0, last = -1, idle = 0, count = 0, end = 0, wake = 0, say2 = false;
  const foes = others.map((s, i) => ({ s, lane: [-1, 1, -2, 2][i], x: 0, v: pace * [1, .9, .8, .72][i], a: rnd(0, 6), done: 0 }));
  C.eye.copy(C.home.cam); C.look.copy(C.home.look); foes.forEach(f => { f.s.g.visible = true; });
  api.hint('左右手輪流，往上伸再往下划'); say('左手往上伸，再往下划。換右手，左右輪流游到終點');
  const finish = () => {
    st.place = 1 + foes.filter(f => f.done ? !end || f.done < end : f.x > st.x).length; const m = Math.min(50, Math.round(st.x / L * 50));
    api.finish({ score: m, unit: '公尺', stars: m >= 50 ? 3 : m >= 25 ? 2 : 1, detail: end ? tr`第 ${st.place} 名，用了 ${Math.round(end)} 秒` : st.strokes ? tr`划了 ${st.strokes} 下，全身都活動到了` : '左右手輪流，往上伸再往下划' });
  };
  return {
    state: st,
    update(dt) {
      const b = api.body; clock += dt; if (end) { if ((count += dt) > 2.6) finish(); st.v *= 1 - dt * 3; } else { t += dt; idle += dt; }
      SIDES.forEach(([s, h], i) => {
        const y = (b[h].y - b[s].y) / b.S; // 負的是手比肩膀高
        if (!st.up[i] && y < -.35) st.up[i] = true;
        else if (st.up[i] && y > .45) { // 划完一下
          st.up[i] = false; idle = 0; if (end) return;
          st.strokes++; const good = last !== i; last = i; st.v = Math.min(3.4, st.v + push * (good ? 1 : .45)); sfx.splash(good ? 1 : .5); C.splash(me.tips[i], 26, .3);
          if (st.strokes % 10 === 0) { api.pop(api.W / 2, api.H * .42, tr`划了 ${st.strokes} 下！`); sfx.clap(.5); }
        }
        // 手舉高 = 手臂在前面，放下 = 划到大腿；往上舉走空中，往下划走水裡
        const up = clamp((y + 1.1) / 2, 0, 1), dir = y - was[i]; seen[i] = Math.abs(dir) > .012 ? Math.sign(dir) : seen[i]; was[i] = y;
        const goal = seen[i] >= 0 ? up * Math.PI : TAU - up * Math.PI; let d = (goal - ang[i]) % TAU; if (d < -Math.PI) d += TAU; if (d > Math.PI) d -= TAU; ang[i] += d * Math.min(1, dt * 11);
      });
      st.v *= Math.exp(-dt * .95); if (!end) st.x += (st.v + .12) * dt; api.score(Math.min(50, Math.round(st.x / L * 50)), '公尺');
      foes.forEach(f => { if (f.x < L) { f.x += f.v * (1 + .12 * Math.sin(clock * 1.7 + f.lane)) * dt; f.a += dt * (2 + f.v * 1.6); } else f.done ||= t; });
      if (!end) { api.time(LIMIT - t); if (st.x >= L) { end = t; api.time(null); sfx.splash(1.4); sfx.clap(1); sfx.good(); api.cheer('游到終點了！'); say('游到終點了'); } else if (t >= LIMIT) return finish(); }
      if (!say2 && st.x > L * .8 && !end) { say2 = true; say('加油，快到了'); }
      if (idle > 9 && !end) { idle = 0; say('手往上伸，再往下划'); }
    },
    draw() {
      const dt = api.dt, bob = Math.sin(clock * 2.2) * .02, power = clamp(st.v / 2.4, 0, 1);
      me.g.position.set(0, .015 + bob, -st.x); me.set(ang, dt, power);
      foes.forEach(f => { f.s.g.position.set(f.lane * C.lane, .015 + Math.sin(clock * 2 + f.lane) * .02, -f.x); const m = f.x < L; f.s.set(m ? [f.a, f.a + Math.PI] : [Math.PI * .1, Math.PI], dt, m ? .6 : 0); });
      if ((wake += dt) > .06) { wake = 0; if (power > .12) C.splash(V(0, 0, -st.x + 1.25), Math.ceil(power * 5), .28); foes.forEach(f => { if (f.x < L) C.splash(V(f.lane * C.lane, 0, -f.x + 1.25), 2, .25); }); }
      C.water(dt, clock); C.sun.position.set(-14, 24, 8 - st.x); C.sun.target.position.set(0, 0, -st.x - 3);
      const h = C.home; C.view(V(h.cam.x, h.cam.y, h.cam.z - st.x), V(0, h.look.y, h.look.z - st.x), .2); C.render();
    },
  };
}
