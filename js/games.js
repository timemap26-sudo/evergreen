// 十三個遊戲（運動場的在 sports.js）。每個遊戲的 create(api) 回傳 { update(dt), draw(g) }。
// 難度 lv：0 輕鬆、1 標準、2 挑戰
import { figure, sfx, say, rnd, pick, pickNot, shuffle } from './kit.js';
import { t as tl, tr, num } from './i18n.js';
import { TAU, PINE, RED, BLUE, SUN, dist, text, ring, handDot } from './draw.js';
import { tennis, pingpong, bowling, golf, swim } from './sports.js';

// 記錄「同一件事持續了多久」
class Hold {
  key = null; t = 0;
  step(key, dt) { if (key === this.key) this.t += dt; else { this.key = key; this.t = 0; } return this.t; }
}

const POSES = {
  L: { L: 'up', R: 'down', name: '舉左手' }, R: { L: 'down', R: 'up', name: '舉右手' },
  UU: { L: 'up', R: 'up', name: '雙手舉高' }, SS: { L: 'side', R: 'side', name: '雙手平舉' },
  sL: { L: 'side', R: 'down', name: '左手平舉' }, sR: { L: 'down', R: 'side', name: '右手平舉' },
  CC: { L: 'chest', R: 'chest', name: '雙手放胸前' }, rest: { L: 'down', R: 'down', name: '放下' },
};
function poseOf(b) {
  if (!b) return '';
  for (const k in POSES) if (POSES[k].L === b.L && POSES[k].R === b.R) return k;
  return '';
}
const MIRROR = { L: 'R', R: 'L', sL: 'sR', sR: 'sL' };

// ==================== 1. 長青體操 ====================
const MOVES = [
  { name: '雙手舉高', tip: '慢慢舉高，再放下', a: { L: 'up', R: 'up' }, b: {}, ta: b => poseOf(b) === 'UU', tb: b => poseOf(b) === 'rest' },
  { name: '雙手平舉', tip: '像小鳥張開翅膀，再放下', a: { L: 'side', R: 'side' }, b: {}, ta: b => poseOf(b) === 'SS', tb: b => poseOf(b) === 'rest' },
  { name: '擴胸運動', tip: '手放胸前，再往兩邊打開', a: { L: 'chest', R: 'chest' }, b: { L: 'side', R: 'side' }, ta: b => poseOf(b) === 'CC', tb: b => poseOf(b) === 'SS' },
  { name: '左右輪流舉手', tip: '左手舉高，換右手舉高', a: { L: 'up' }, b: { R: 'up' }, ta: b => b.L === 'up' && b.R !== 'up', tb: b => b.R === 'up' && b.L !== 'up' },
  { name: '身體側彎', tip: '慢慢彎向左邊，再彎向右邊', a: { lean: -14 }, b: { lean: 14 }, ta: b => b.lean < -7, tb: b => b.lean > 7 },
  { name: '左右轉頭', tip: '慢慢看左邊，再看右邊', a: { turn: -1 }, b: { turn: 1 }, ta: b => b.turn < -.13, tb: b => b.turn > .13 },
  { name: '輪流抬腿', tip: '請坐穩，左腿抬一下，換右腿', a: { knee: 'L' }, b: { knee: 'R' }, ta: b => b.knee === 'L', tb: b => b.knee === 'R', knees: true },
];
function exercise(api) {
  const reps = [4, 6, 8][api.lv];
  let i = -1, n = 0, half = false, demo = 0, side = 0, wait = 0, idle = 0, done = 0, total = 0, move;
  const hold = new Hold();
  const show = () => api.panel(`<div class="demo">${figure(side ? move.b : move.a)}</div><h2>${tl(move.name)}</h2><p>${tl(move.tip)}</p>
    <div class="dots">${Array.from({ length: reps }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>
    <button class="skip" data-skip>${tl('跳過這個動作')}</button>`, 'side');
  const next = () => {
    i++;
    if (i < MOVES.length && MOVES[i].knees && !api.body?.kneesOk) i++; // 鏡頭看不到腿就不做抬腿
    if (i >= MOVES.length) {
      return api.finish({ score: total, unit: '下', stars: done >= 4 ? 3 : done >= 2 ? 2 : 1, detail: tr`完成 ${done} 個動作，全身都活動到了` });
    }
    move = MOVES[i]; n = 0; half = false; wait = 0; side = 0; idle = 0; hold.step(null, 0); show(); say(tl(move.name) + tl('。') + tl(move.tip));
  };
  api.onSkip = next;
  next();
  return {
    update(dt) {
      if (wait > 0) { wait -= dt; if (wait <= 0) next(); return; }
      demo += dt; idle += dt;
      if (demo > 1.5) { demo = 0; side ^= 1; show(); }
      if (idle > 14) { idle = 0; say(tr`${move.tip}。做不到可以跳過`); }
      const want = half ? move.tb : move.ta;
      if (hold.step(want(api.body) ? half : null, dt) > .2 && hold.key !== null) {
        hold.step(null, 0); idle = 0;
        if (!half) { half = true; sfx.tick(); return; }
        half = false; n++; total++; api.score(total); sfx.good(); show();
        if (n >= reps) { done++; wait = 2; api.cheer('做得好！'); say('做得好，休息一下'); } else say(String(n));
      }
    },
    draw() {},
  };
}

// ==================== 2. 採水果 ====================
function fruit(api) {
  const life = [6, 4.5, 3.2][api.lv], max = [1, 2, 3][api.lv], bees = [0, .18, .28][api.lv];
  let list = [], time = 60, score = 0, seen = 0, react = [], gap = 0, lastSide = 1;
  api.hint(api.lv ? '伸手摘水果，蜜蜂不要碰' : '伸手摘水果');
  say(api.lv ? '伸手摘水果，蜜蜂不要碰喔' : '伸手把水果摘下來');
  function spawn() {
    const b = api.body, bee = Math.random() < bees && !list.some(f => f.bee), r = Math.max(46, b.S * .36);
    for (let k = 0; k < 24; k++) {
      const dir = lastSide = -lastSide, a = rnd(-.35, 1.25), d = b.S * rnd(.95, 1.5), s = dir < 0 ? b.sL : b.sR;
      const x = Math.min(api.W - r - 10, Math.max(r + 10, s.x + dir * Math.cos(a) * d));
      const y = Math.min(api.H - r - 20, Math.max(r + 110, s.y - Math.sin(a) * d));
      const f = { x, y, r, bee, e: bee ? '🐝' : pick(['🍎', '🍊', '🍑', '🍓', '🍇', '🍋', '🍐']), t: 0 };
      if ([b.hL, b.hR].some(h => dist(h, f) < r * 2.2) || list.some(o => dist(o, f) < r * 2.4)) continue;
      list.push(f); if (!bee) seen++; return;
    }
  }
  return {
    update(dt) {
      time -= dt; api.time(time); gap -= dt;
      if (time <= 0) {
        const avg = react.length ? react.reduce((a, b) => a + b, 0) / react.length : 0;
        const rate = score / Math.max(1, seen);
        return api.finish({ score, unit: '顆', stars: rate > .8 ? 3 : rate > .5 ? 2 : 1, detail: avg ? tr`平均 ${num(avg, 1)} 秒摘到一顆` : '下次把手伸出去碰水果' });
      }
      if (list.length < max && gap <= 0) { spawn(); gap = [.5, .6, .5][api.lv]; }
      list = list.filter(f => {
        f.t += dt;
        if (f.t > .25 && [api.body.hL, api.body.hR].some(h => dist(h, f) < f.r + api.body.S * .16)) {
          if (f.bee) { score = Math.max(0, score - 1); sfx.soft(); api.pop(f.x, f.y, '小心蜜蜂'); }
          else { score++; react.push(f.t); sfx.good(); api.pop(f.x, f.y, '+1'); }
          api.score(score); return false;
        }
        return f.t < (f.bee ? life * .7 : life);
      });
    },
    draw(g) {
      for (const f of list) {
        const k = Math.min(1, f.t * 5), r = f.r * k;
        g.fillStyle = f.bee ? 'rgba(60,40,0,.78)' : 'rgba(255,255,255,.93)';
        g.beginPath(); g.arc(f.x, f.y, r, 0, TAU); g.fill();
        ring(g, f.x, f.y, r + 7, 1 - f.t / (f.bee ? life * .7 : life), f.bee ? '#ff8f6b' : SUN);
        text(g, f.e, f.x, f.y + r * .06, r * 1.2, '#000');
      }
      const r = Math.max(20, api.body.S * .15);
      handDot(g, api.body.hL, r, PINE); handDot(g, api.body.hR, r, PINE);
    },
  };
}

// ==================== 3. 左右拍氣球 ====================
function balloon(api) {
  const speed = [.17, .24, .33][api.lv], every = [2.3, 1.7, 1.2][api.lv], cross = [0, .3, .5][api.lv];
  let list = [], time = 60, score = 0, seen = 0, gap = 0, last = 1;
  api.hint('左手拍紅色，右手拍藍色'); say('左手拍紅色氣球，右手拍藍色氣球');
  return {
    update(dt) {
      const b = api.body;
      time -= dt; gap -= dt; api.time(time);
      if (time <= 0) {
        const rate = score / Math.max(1, seen);
        return api.finish({ score, unit: '顆', stars: rate > .75 ? 3 : rate > .45 ? 2 : 1, detail: '左右手分工，手腦一起動' });
      }
      if (gap <= 0 && time > 3) {
        gap = every; const side = last = Math.random() < .7 ? -last : last, r = Math.max(50, b.S * .4);
        const lane = Math.random() < cross ? -side * rnd(.25, .5) : side * rnd(.6, 1.45);
        list.push({ side, r, x: Math.min(api.W - r, Math.max(r, b.cx + lane * b.S)), y: 60, w: rnd(0, 6), warn: 0 }); seen++;
      }
      list = list.filter(o => {
        o.y += speed * api.H * dt; o.w += dt * 2; o.warn -= dt;
        const p = { x: o.x + Math.sin(o.w) * 10, y: o.y }, [mine, other] = o.side < 0 ? [b.hL, b.hR] : [b.hR, b.hL];
        const reach = o.r + b.S * .15;
        if (o.y > 130 && dist(p, mine) < reach) { score++; api.score(score); sfx.good(); api.pop(p.x, p.y, '+1'); return false; }
        if (o.y > 130 && o.warn <= 0 && dist(p, other) < reach * .8) { o.warn = 1.5; sfx.soft(); api.pop(p.x, p.y, '換另一隻手'); }
        return o.y < Math.min(api.H + o.r, b.cy + b.S * 1.7);
      });
    },
    draw(g) {
      for (const o of list) {
        const x = o.x + Math.sin(o.w) * 10;
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(x, o.y + o.r * 1.1); g.quadraticCurveTo(x + 14, o.y + o.r * 1.6, x, o.y + o.r * 2.1); g.stroke();
        g.fillStyle = o.side < 0 ? RED : BLUE;
        g.beginPath(); g.ellipse(x, o.y, o.r * .92, o.r * 1.1, 0, 0, TAU); g.fill();
        g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
        text(g, o.side < 0 ? '左' : '右', x, o.y, o.r * .95);
      }
      const r = Math.max(26, api.body.S * .19);
      handDot(g, api.body.hL, r, RED, '左'); handDot(g, api.body.hR, r, BLUE, '右');
    },
  };
}

// ==================== 4. 聽口令 ====================
function command(api) {
  const limit = [8, 5.5, 4][api.lv], odds = [.3, .5, .6][api.lv], rounds = 12;
  let i = 0, ok = 0, react = [], cur = null, t = 0, wait = .1, restT = 0, nag = 0;
  const hold = new Hold();
  const draw = () => {
    const c = cur; api.panel(`<div class="order ${c.flip ? 'flip' : ''}"><b>${tl(c.flip ? '相反做' : '照著做')}</b><h2>${tl(POSES[c.k].name)}</h2></div>`, 'top');
  };
  return {
    update(dt) {
      const b = api.body, now = poseOf(b);
      if (wait > 0) { wait -= dt; return; }
      if (!cur) {
        if (i >= rounds) {
          const avg = react.length ? react.reduce((a, b) => a + b, 0) / react.length : 0;
          return api.finish({ score: ok, unit: '題', of: rounds, stars: ok >= 10 ? 3 : ok >= 6 ? 2 : 1, detail: avg ? tr`平均反應 ${num(avg, 1)} 秒` : '慢慢來，多玩幾次就會更順' });
        }
        // 先把手放下，才出下一題
        restT = now === 'rest' ? restT + dt : 0; nag += dt;
        if (nag > .8 && nag - dt <= .8) api.panel(`<div class="order calm"><h2>${tl('手放下')}</h2></div>`, 'top');
        if (nag > 5) { nag = 1; say('請把手放下'); }
        if (restT < .35) return;
        const k = pick(api.lv ? ['L', 'R', 'sL', 'sR'] : ['L', 'R']), flip = i > 1 && Math.random() < odds;
        cur = { k, flip, want: flip ? MIRROR[k] : k }; i++; t = 0; restT = 0; nag = 0; hold.step(null, 0);
        api.progress(i, rounds); draw(); say(flip ? tr`相反，${POSES[k].name}` : POSES[k].name); return;
      }
      t += dt; api.bar(1 - t / limit);
      const h = hold.step(now, dt);
      const answer = (good, msg) => {
        if (good) { ok++; react.push(t); api.score(ok); sfx.good(); } else sfx.soft();
        api.cheer(msg, !good); cur = null; wait = good ? .9 : 1.6; api.bar(0);
      };
      const right = tr`要${POSES[cur.want].name}`;
      if (now === cur.want && h > .22) answer(true, pick(['答對了！', '好反應！', '真厲害！']));
      else if (now === MIRROR[cur.want] && h > .6) answer(false, right);
      else if (t > limit) answer(false, right);
    },
    draw(g) {
      const r = Math.max(24, api.body.S * .17);
      handDot(g, api.body.hL, r, RED, '左'); handDot(g, api.body.hR, r, BLUE, '右');
    },
  };
}

// ==================== 5. 動作記憶 ====================
function moves(api) {
  const pool = api.lv ? ['L', 'R', 'UU', 'SS', 'CC', 'sL', 'sR'].slice(0, api.lv === 1 ? 5 : 7) : ['L', 'R', 'UU', 'SS'];
  const beat = [2, 1.6, 1.2][api.lv], rounds = 7;
  let round = 0, len = 2, seq = [], phase = 'new', k = 0, t = 0, lives = 3, best = 0, ok = 0, idle = 0;
  const hold = new Hold();
  const dots = () => `<div class="dots">${seq.map((_, j) => `<i class="${j < k ? 'on' : ''}"></i>`).join('')}</div>`;
  const showStep = () => { api.panel(`<div class="demo big">${figure(POSES[seq[k]])}</div><h2>${tl(POSES[seq[k]].name)}</h2>`, 'mid'); say(POSES[seq[k]].name); };
  const askStep = () => api.panel(`<h2>${tr`換您做，第 ${k + 1} 個動作`}</h2>${dots()}`, 'top');
  const watch = (msg) => { phase = 'intro'; t = 0; k = 0; api.panel(`<h2>${tl(msg)}</h2><p>${tr`共 ${seq.length} 個動作`}</p>`, 'mid'); say(tr`${msg}，共${seq.length}個動作`); };
  const end = () => api.finish({ score: best, unit: '個', prefix: '最多記住', stars: ok >= 5 ? 3 : ok >= 2 ? 2 : 1, detail: tr`答對 ${ok} 回合` });
  return {
    update(dt) {
      t += dt; api.lives(lives);
      if (phase === 'new') {
        if (round >= rounds || lives <= 0) return end();
        round++; api.progress(round, rounds); seq = [];
        while (seq.length < len) seq.push(pickNot(pool, seq.at(-1)));
        watch('請看我做，記住順序');
      } else if (phase === 'intro') { if (t > 2.8) { phase = 'show'; t = 0; showStep(); }
      } else if (phase === 'show') {
        if (t > beat) { t = 0; k++; if (k < seq.length) showStep(); else { phase = 'do'; k = 0; idle = 0; hold.step(null, 0); askStep(); say('換您做'); } }
      } else if (phase === 'do') {
        const now = poseOf(api.body), h = hold.step(now, dt); idle += dt;
        if (now === seq[k] && h > .35) {
          k++; idle = 0; sfx.good(); hold.step(null, 0); api.pop(api.body.cx, api.body.cy - api.body.S * 1.4, '對！');
          if (k >= seq.length) { ok++; best = Math.max(best, len); api.score(best); if (len < 8) len++; phase = 'rest'; t = 0; api.panel('', 'top'); api.cheer('全部答對！'); say('全部答對'); } else askStep();
        // 剛做完的上一個動作、或手放下休息，不算錯
        } else if ((now && now !== 'rest' && now !== seq[k - 1] && h > 1.5) || idle > 14) {
          lives--; sfx.soft(); phase = 'miss'; t = 0;
          api.panel(`<div class="demo">${figure(POSES[seq[k]])}</div><h2>${tr`是${POSES[seq[k]].name}`}</h2>`, 'mid'); say(tr`沒關係，是${POSES[seq[k]].name}`);
        }
      } else if (phase === 'miss') { if (t > 2.6) { if (lives <= 0) return end(); watch('再看一次'); }
      } else if (phase === 'rest' && t > 2) phase = 'new';
    },
    draw(g) {
      if (phase !== 'do') return;
      const r = Math.max(22, api.body.S * .16);
      handDot(g, api.body.hL, r, PINE); handDot(g, api.body.hR, r, PINE);
    },
  };
}

// ==================== 6. 翻牌配對 ====================
function cards(api) {
  const pairs = [3, 4, 6][api.lv], dwell = [1.1, 1, .85][api.lv];
  const faces = shuffle(['🍎', '🐟', '🌸', '🚲', '🏠', '⭐', '🐱', '☂️', '🍵']).slice(0, pairs);
  const deck = shuffle([...faces, ...faces]).map(e => ({ e, open: 0, up: false, done: false }));
  let open = [], tries = 0, found = 0, t = 0, wait = 0, cur = null, which = 'R', peek = [4, 3, 3][api.lv];
  const hold = new Hold();
  api.hint('先看清楚位置'); say('先看清楚每張牌的位置'); api.dim(.6);
  deck.forEach(c => { c.up = true; });
  const layout = () => {
    const n = deck.length, wide = api.W > api.H, cols = wide ? (n === 6 ? 3 : 4) : (n === 12 ? 3 : 2), rows = n / cols;
    const top = 120, pad = 22, aw = api.W - 60, ah = api.H - top - 40;
    const s = Math.min((aw - pad * (cols - 1)) / cols, (ah - pad * (rows - 1)) / rows), w = Math.min((aw - pad * (cols - 1)) / cols, s * 1.25);
    const x0 = (api.W - (w * cols + pad * (cols - 1))) / 2, y0 = top + (ah - (s * rows + pad * (rows - 1))) / 2;
    deck.forEach((c, i) => Object.assign(c, { x: x0 + (i % cols) * (w + pad), y: y0 + Math.floor(i / cols) * (s + pad), w, h: s }));
    return { x0, y0, x1: x0 + w * cols + pad * (cols - 1), y1: y0 + s * rows + pad * (rows - 1) };
  };
  return {
    deck, // 自動測試用
    update(dt) {
      const box = layout(), b = api.body;
      deck.forEach(c => { c.open += ((c.up ? 1 : 0) - c.open) * Math.min(1, dt * 10); });
      if (peek > 0) {
        peek -= dt; api.time(peek);
        if (peek <= 0) { deck.forEach(c => { c.up = false; }); api.time(null); api.hint('手停在牌上，就會翻開'); say('開始。手停在牌上，就會翻開'); }
        return;
      }
      t += dt;
      // 用比較高的那隻手當游標；身體前的小範圍對應整個牌桌，不必伸太遠
      const other = which === 'R' ? 'L' : 'R';
      if (b['h' + other].y < b['h' + which].y - b.S * .3) which = other;
      const h = b['h' + which], dir = which === 'R' ? 1 : -1;
      const u = (h.x - b.cx - dir * .3 * b.S) / (2.3 * b.S) + .5, v = (h.y - (b.cy - .95 * b.S)) / (1.6 * b.S);
      cur = v > 1.35 ? null : { x: box.x0 + Math.min(1, Math.max(0, u)) * (box.x1 - box.x0), y: box.y0 + Math.min(1, Math.max(0, v)) * (box.y1 - box.y0) };
      if (wait > 0) {
        wait -= dt;
        if (wait <= 0) { open.forEach(c => { c.up = false; }); open = []; if (found === pairs) return api.finish({ score: Math.max(1, Math.round(100 * pairs / Math.max(pairs, tries))), unit: '分', stars: tries <= pairs * 1.5 ? 3 : tries <= pairs * 2.5 ? 2 : 1, detail: tr`翻了 ${tries} 次，用時 ${Math.round(t)} 秒` }); }
        return;
      }
      const on = cur && deck.findIndex(c => !c.up && cur.x > c.x - 11 && cur.x < c.x + c.w + 11 && cur.y > c.y - 11 && cur.y < c.y + c.h + 11);
      const hot = on != null && on >= 0 ? on : null;
      if (hold.step(hot, dt) > dwell && hot !== null) {
        const c = deck[hot]; c.up = true; open.push(c); hold.step(null, 0); sfx.flip();
        if (open.length === 2) {
          tries++;
          if (open[0].e === open[1].e) { open.forEach(o => { o.done = true; }); open = []; found++; api.progress(found, pairs); sfx.good(); api.cheer('配對成功！'); if (found === pairs) wait = 1.4; } else wait = 1.7;
        }
      }
    },
    draw(g) {
      layout();
      deck.forEach((c, i) => {
        const k = Math.max(.04, Math.abs(c.open * 2 - 1)), face = c.open > .5, cx = c.x + c.w / 2;
        g.save(); g.translate(cx, c.y); g.scale(k, 1);
        g.fillStyle = face ? (c.done ? '#d5f0dc' : '#fff') : '#33439c';
        g.beginPath(); g.roundRect(-c.w / 2, 0, c.w, c.h, 22); g.fill();
        g.lineWidth = 6; g.strokeStyle = c.done ? '#3da766' : '#fff'; g.stroke();
        if (face) text(g, c.e, 0, c.h * .53, Math.min(c.w, c.h) * .58, '#000');
        else text(g, String(i + 1), 0, c.h * .52, c.h * .34, 'rgba(255,255,255,.8)');
        g.restore();
      });
      if (cur && peek <= 0) {
        g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(cur.x, cur.y, 34, 0, TAU); g.fill();
        g.lineWidth = 5; g.strokeStyle = PINE; g.stroke(); text(g, '✋', cur.x, cur.y + 2, 40, '#000');
        if (hold.key !== null) ring(g, cur.x, cur.y, 48, hold.t / dwell);
      }
    },
  };
}

// ==================== 手部共用畫法 ====================
const BONES = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 10, 11, 12], [9, 13, 14, 15, 16], [13, 17, 18, 19, 20], [0, 17]];
function drawHand(g, h, label) {
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(5, h.size * .09); g.lineCap = g.lineJoin = 'round';
  for (const b of BONES) { g.beginPath(); b.forEach((i, k) => g[k ? 'lineTo' : 'moveTo'](h.pts[i].x, h.pts[i].y)); g.stroke(); }
  g.fillStyle = PINE; h.pts.forEach(p => { g.beginPath(); g.arc(p.x, p.y, Math.max(5, h.size * .07), 0, TAU); g.fill(); });
  const y = Math.min(innerHeight - 50, h.pts[0].y + 62);
  g.fillStyle = PINE; g.beginPath(); g.arc(h.pts[0].x, y, 38, 0, TAU); g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
  text(g, label, h.pts[0].x, y + 2, 42);
}

// ==================== 7. 動腦猜拳 ====================
const RPS = { rock: ['✊', '石頭'], scissors: ['✌️', '剪刀'], paper: ['✋', '布'] };
const WIN = { rock: 'paper', scissors: 'rock', paper: 'scissors' }, LOSE = { rock: 'scissors', scissors: 'paper', paper: 'rock' };
const ASK = { win: '請贏我', lose: '請輸給我', tie: '請跟我一樣' };
function rps(api) {
  const limit = [12, 8, 5.5][api.lv], asks = [['win', 'tie'], ['win', 'lose'], ['win', 'lose', 'tie']][api.lv], rounds = 10;
  let i = 0, ok = 0, react = [], cur = null, t = 0, wait = .1, carry = '', prev = '';
  const hold = new Hold(), shape = () => api.hands.map(h => h.shape).find(Boolean) || '';
  return {
    update(dt) {
      if (wait > 0) { wait -= dt; return; }
      if (!cur) {
        if (i >= rounds) {
          const avg = react.length ? react.reduce((a, b) => a + b, 0) / react.length : 0;
          return api.finish({ score: ok, unit: '題', of: rounds, stars: ok >= 8 ? 3 : ok >= 5 ? 2 : 1, detail: avg ? tr`平均反應 ${num(avg, 1)} 秒` : '手靠近鏡頭一點會更清楚' });
        }
        const want = pickNot(Object.keys(RPS), prev), ask = pick(asks);
        const mine = ask === 'tie' ? want : Object.keys(RPS).find(m => (ask === 'win' ? WIN : LOSE)[m] === want);
        prev = want; cur = { want, ask, mine }; i++; t = 0; carry = shape(); hold.step(null, 0);
        api.progress(i, rounds);
        api.panel(`<div class="rps"><span class="hand">${RPS[mine][0]}</span><div><p>${tr`我出${RPS[mine][1]}`}</p><h2 class="${ask}">${tl(ASK[ask])}</h2></div></div>`, 'top');
        say(tr`我出${RPS[mine][1]}，${ASK[ask]}`); return;
      }
      t += dt; api.bar(1 - t / limit);
      const now = shape(), h = hold.step(now, dt); if (now !== carry) carry = '';
      const answer = (good) => {
        if (good) { ok++; react.push(t); api.score(ok); sfx.good(); } else sfx.soft();
        api.cheer(good ? pick(['答對了！', '好棒！', '真聰明！']) : tr`要出${RPS[cur.want][1]} ${RPS[cur.want][0]}`, !good);
        cur = null; wait = good ? 1.1 : 2.2; api.bar(0);
      };
      if (now === cur.want && h > .4) answer(true);
      else if ((now && !carry && h > 1.5) || t > limit) answer(false);
    },
    draw(g) { for (const h of api.hands) drawHand(g, h, h.shape ? RPS[h.shape][0] : '？'); },
  };
}

// ==================== 8. 手指算數 ====================
function maths(api) {
  const limit = [20, 16, 14][api.lv], rounds = 10;
  let i = 0, ok = 0, react = [], cur = null, t = 0, wait = .1, prev = 0;
  const hold = new Hold(), n = (a, b) => Math.floor(rnd(a, b + 1));
  const make = () => {
    for (;;) {
      let q, a, s;
      if (api.lv === 0) { const x = n(1, 4), y = n(1, 5 - x); a = x + y; q = `${x} + ${y}`; s = tr`${x}加${y}`; }
      else if (api.lv === 1) {
        if (Math.random() < .5) { const x = n(1, 8), y = n(1, 10 - x); a = x + y; q = `${x} + ${y}`; s = tr`${x}加${y}`; }
        else { const x = n(4, 15), y = n(Math.max(1, x - 10), x - 1); a = x - y; q = `${x} − ${y}`; s = tr`${x}減${y}`; }
      } else { const x = n(2, 9), y = n(2, 9), z = n(1, x + y - 1); a = x + y - z; q = `${x} + ${y} − ${z}`; s = tr`${x}加${y}，減${z}`; }
      if (a >= 1 && a <= 10 && a !== prev) return { q, a, s };
    }
  };
  return {
    update(dt) {
      if (wait > 0) { wait -= dt; return; }
      if (!cur) {
        if (i >= rounds) {
          const avg = react.length ? react.reduce((a, b) => a + b, 0) / react.length : 0;
          return api.finish({ score: ok, unit: '題', of: rounds, stars: ok >= 8 ? 3 : ok >= 5 ? 2 : 1, detail: avg ? tr`平均 ${num(avg, 1)} 秒答一題` : '手指張開、面向鏡頭會更清楚' });
        }
        cur = make(); prev = cur.a; i++; t = 0; hold.step(null, 0); api.progress(i, rounds);
        api.panel(`<h2 class="sum">${cur.q} = ？</h2><p>${tl(cur.a > 5 || api.lv ? '用兩隻手的手指比出答案' : '用手指比出答案')}</p>`, 'top'); say(tr`${cur.s}，等於多少`); return;
      }
      t += dt; api.bar(1 - t / limit);
      const sum = api.hands.reduce((s, h) => s + h.count, 0), h = hold.step(sum, dt);
      const good = sum === cur.a && h > .8;
      if (good || t > limit) {
        if (good) { ok++; react.push(t); api.score(ok); sfx.good(); } else sfx.soft();
        api.cheer(good ? tr`答對了，是 ${cur.a}！` : tr`答案是 ${cur.a}`, !good); if (good) say('答對了'); else say(tr`答案是 ${cur.a}`);
        cur = null; wait = good ? 1.3 : 2.4; api.bar(0);
      }
    },
    draw(g) {
      for (const h of api.hands) drawHand(g, h, String(h.count));
      if (api.hands.length) {
        const sum = api.hands.reduce((s, h) => s + h.count, 0), y = api.H - 90;
        g.fillStyle = 'rgba(9,40,31,.85)'; g.beginPath(); g.roundRect(api.W / 2 - 150, y - 50, 300, 100, 26); g.fill();
        text(g, tr`您比 ${sum}`, api.W / 2, y + 2, 54);
      }
    },
  };
}

const em = (e, x, y, s = 34) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle">${e}</text>`;
export const GAMES = [
  { id: 'tennis', name: '網球', type: '球類', kind: 'pose', create: tennis,
    art: figure({ L: 'side', R: 'up', extra: em('🎾', 38, 46, 34) }), how: ['球會飛到您的左邊或右邊', '圓圈變黃色時，揮手打球', '球拍拿一隻手就好，左手右手都可以'] },
  { id: 'pingpong', name: '桌球', type: '球類', kind: 'pose', create: pingpong,
    art: figure({ L: 'down', R: 'side', extra: em('🏓', 166, 66, 46) }), how: ['球會飛到您的面前', '把球拍移過去，把球擋回去', '連續越多球，球會越快'] },
  { id: 'bowling', name: '保齡球', type: '球類', kind: 'pose', create: bowling,
    art: figure({ L: 'side', R: 'down', extra: em('🎳', 160, 186, 58) }), how: ['箭頭會左右移動', '對準球瓶時，手從下往上甩', '一共五局，每局兩球'] },
  { id: 'golf', name: '高爾夫', type: '球類', kind: 'pose', create: golf,
    art: figure({ L: 'chest', R: 'chest', extra: em('⛳', 164, 184, 58) }), how: ['雙手往旁邊舉起來', '指針走到旗子時，往另一邊揮', '一共六洞，越準分數越高'] },
  { id: 'swim', name: '游泳', type: '水上', kind: 'pose', create: swim,
    art: figure({ L: 'up', R: 'side', extra: em('🏊', 164, 186, 54) }), how: ['左手往上伸，再往下划', '換右手，左右輪流划', '跟旁邊的人比賽，游到終點'] },
  { id: 'exercise', name: '長青體操', type: '筋骨', kind: 'pose', create: exercise, mins: 4,
    art: figure({ L: 'up', R: 'up' }), how: ['看示範小人，跟著慢慢做', '做到了會自動幫您數', '不趕時間，做不到就跳過'] },
  { id: 'fruit', name: '採水果', type: '筋骨', kind: 'pose', create: fruit, mins: 1,
    art: figure({ L: 'side', R: 'up', extra: em('🍎', 152, 26) + em('🍊', 25, 60) }), how: ['水果會出現在您身邊', '伸手碰到就摘下來', '標準和挑戰會有蜜蜂，不要碰'] },
  { id: 'balloon', name: '左右拍氣球', type: '反應', kind: 'pose', create: balloon, mins: 1,
    art: figure({ L: 'up', R: 'side', extra: '<ellipse cx="44" cy="22" rx="17" ry="20" fill="#d63a22" stroke="#fff" stroke-width="3"/><ellipse cx="172" cy="44" rx="17" ry="20" fill="#1f5fc4" stroke="#fff" stroke-width="3"/>' }), how: ['紅色氣球，用左手拍', '藍色氣球，用右手拍', '拍錯手沒關係，換手再拍'] },
  { id: 'command', name: '聽口令', type: '反應', kind: 'pose', create: command, mins: 2,
    art: figure({ L: 'up', R: 'down', extra: em('📣', 160, 60, 42) }), how: ['「照著做」：說左手就舉左手', '「相反做」：說左手要舉右手', '每一題做完，手先放下'] },
  { id: 'moves', name: '動作記憶', type: '記憶', kind: 'pose', create: moves, mins: 3,
    art: figure({ L: 'side', R: 'side', extra: em('💭', 158, 44, 40) }), how: ['先看小人做一串動作', '再照順序做出來', '每過一關，多記一個動作'] },
  { id: 'cards', name: '翻牌配對', type: '記憶', kind: 'pose', create: cards, mins: 2,
    art: '<svg class="fig" viewBox="0 0 200 200" aria-hidden="true"><g stroke="#fff" stroke-width="5"><rect x="18" y="38" width="76" height="100" rx="12" fill="#fff" transform="rotate(-7 56 88)"/><rect x="106" y="38" width="76" height="100" rx="12" fill="#fff" transform="rotate(7 144 88)"/></g>' + em('🌸', 56, 106, 48) + em('🌸', 145, 106, 48) + em('✋', 104, 186, 58) + '</svg>', how: ['先記住每張牌的位置', '舉起手，手停在牌上就會翻開', '找出兩張一樣的牌'] },
  { id: 'rps', name: '動腦猜拳', type: '腦力', kind: 'hand', create: rps, mins: 2,
    art: '<svg class="fig" viewBox="0 0 200 200" aria-hidden="true">' + em('✊', 52, 92, 74) + em('✌️', 148, 92, 74) + em('✋', 100, 178, 74) + '</svg>', how: ['我先出拳，再看題目', '有時要贏我，有時要輸給我', '手舉到胸前，面向鏡頭'] },
  { id: 'maths', name: '手指算數', type: '腦力', kind: 'hand', create: maths, mins: 2,
    art: '<svg class="fig" viewBox="0 0 200 200" aria-hidden="true"><text x="100" y="82" font-size="62" font-weight="800" fill="currentColor" text-anchor="middle">3+2</text>' + em('🖐️', 100, 176, 84) + '</svg>', how: ['看題目，心裡算一算', '用手指比出答案', '手指張開，面向鏡頭'] },
];
