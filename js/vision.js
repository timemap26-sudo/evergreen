// 鏡頭 + MediaPipe 身體／手部辨識。全部在裝置上運算，影像不會離開 iPad。
const V = new URL('../vendor/', import.meta.url).href;
const FILES = {
  wasm: ['vision_wasm_internal.wasm', 13793926],
  pose: ['pose_landmarker_lite.task', 5777746],
  hand: ['hand_landmarker.task', 7819105],
};

// ---------- 鏡頭 ----------
export const video = document.createElement('video');
video.playsInline = true; video.muted = true; video.setAttribute('playsinline', '');
let stream;
export async function startCamera() {
  if (stream?.active && stream.getVideoTracks()[0]?.readyState === 'live') { await video.play(); return; }
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('no camera api'), { name: 'NoCameraApi' });
  stream = await navigator.mediaDevices.getUserMedia({
    audio: false, video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
  });
  video.srcObject = stream;
  await video.play();
}
export function stopCamera() {
  stream?.getTracks().forEach(t => t.stop());
  stream = null; video.srcObject = null;
}

// ---------- 模型 ----------
const blobs = {};
function download(name, onBytes) {
  if (blobs[name]) return blobs[name];
  const job = (async () => {
    const r = await fetch(V + FILES[name][0]);
    if (!r.ok) throw new Error('download ' + r.status);
    const reader = r.body.getReader(), parts = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); onBytes(name, value.length);
    }
    return new Blob(parts, { type: name === 'wasm' ? 'application/wasm' : 'application/octet-stream' });
  })();
  blobs[name] = job;
  job.catch(() => { delete blobs[name]; });
  return job;
}
const models = {};
let fileset;
export function load(kind, onProgress = () => {}) {
  if (models[kind]) return models[kind];
  const got = {}, need = ['wasm', kind], total = need.reduce((s, n) => s + FILES[n][1], 0);
  const job = (async () => {
    const onBytes = (n, b) => {
      got[n] = (got[n] || 0) + b;
      onProgress(Math.min(1, Object.values(got).reduce((a, b) => a + b, 0) / total));
    };
    const [lib, wasm, model] = await Promise.all([
      import('../vendor/vision_bundle.mjs'), download('wasm', onBytes), download(kind, onBytes)]);
    onProgress(1);
    fileset ||= { wasmLoaderPath: V + 'vision_wasm_internal.js', wasmBinaryPath: URL.createObjectURL(wasm) };
    const base = { modelAssetBuffer: new Uint8Array(await model.arrayBuffer()), delegate: 'CPU' };
    return kind === 'pose'
      ? lib.PoseLandmarker.createFromOptions(fileset, { baseOptions: base, runningMode: 'VIDEO', numPoses: 1 })
      : lib.HandLandmarker.createFromOptions(fileset, { baseOptions: base, runningMode: 'VIDEO', numHands: 2 });
  })();
  models[kind] = job;
  job.then(m => { ready[kind] = m; }, () => { delete models[kind]; });
  return job;
}
const ready = {};

// ---------- 辨識 ----------
export const view = { W: 1, H: 1, vw: 4, vh: 3 };
export const seen = { body: null, hands: [] };
let lastFrame = -1, lastTs = 0, smooth = null, S = 0;

export function reset() { seen.body = null; seen.hands = []; smooth = null; S = 0; lastFrame = -1; }

// 正規化座標 → 畫面座標（左右鏡像、填滿畫面）
function toScreen(p) {
  const { W, H, vw, vh } = view, k = Math.max(W / vw, H / vh);
  return { x: W / 2 - (p.x - .5) * vw * k, y: H / 2 + (p.y - .5) * vh * k, v: p.visibility ?? 1 };
}

export function detect(kind) {
  if (!ready[kind] || video.readyState < 2 || video.currentTime === lastFrame) return;
  lastFrame = video.currentTime;
  view.vw = video.videoWidth || 4; view.vh = video.videoHeight || 3;
  lastTs = Math.max(lastTs + 1, performance.now());
  const r = ready[kind].detectForVideo(video, lastTs);
  if (kind === 'pose') setPose(r.landmarks[0]);
  else setHands(r.landmarks, r.worldLandmarks);
}

export function setPose(lm) {
  if (!lm || Math.min(lm[11].visibility, lm[12].visibility) < .5) { seen.body = null; smooth = null; return; }
  const raw = lm.map(toScreen);
  const span = Math.hypot(raw[11].x - raw[12].x, raw[11].y - raw[12].y) || 1;
  S = smooth ? S + (span - S) * .12 : span;
  // 動得慢就多平滑，動得快就緊跟
  smooth = smooth ? raw.map((p, i) => {
    const q = smooth[i], a = Math.min(1, .35 + Math.hypot(p.x - q.x, p.y - q.y) / S * 1.6);
    return { x: q.x + (p.x - q.x) * a, y: q.y + (p.y - q.y) * a, v: p.v };
  }) : raw;
  seen.body = readBody(smooth, S);
}

function readBody(p, S) {
  const palm = (w, a, b) => { // 手掌中心：手腕往指根再延伸一點
    const mx = (p[a].x + p[b].x) / 2, my = (p[a].y + p[b].y) / 2;
    return { x: p[w].x + (mx - p[w].x) * 1.1, y: p[w].y + (my - p[w].y) * 1.1 };
  };
  const arm = (sh, w, dir) => {
    const up = (p[sh].y - p[w].y) / S, out = (p[w].x - p[sh].x) * dir / S;
    if (up > .5) return 'up';
    if (up > -.6 && out > .75) return 'side';
    if (up < -.85) return 'down';
    if (out < .35) return 'chest';
    return '';
  };
  const ears = (p[7].x + p[8].x) / 2;
  const kneesOk = Math.min(p[25].v, p[26].v) > .6 && Math.max(p[25].y, p[26].y) < view.H;
  const kd = (p[26].y - p[25].y) / S; // 正值：左膝比較高
  return {
    p, S, cx: (p[11].x + p[12].x) / 2, cy: (p[11].y + p[12].y) / 2,
    sL: p[11], sR: p[12], hL: palm(15, 17, 19), hR: palm(16, 18, 20),
    L: arm(11, 15, -1), R: arm(12, 16, 1),
    // 正值：往玩家右邊傾／轉
    lean: Math.atan2(p[12].y - p[11].y, p[12].x - p[11].x) * 180 / Math.PI,
    turn: (p[0].x - ears) / S,
    kneesOk, knee: kneesOk ? (kd > .22 ? 'L' : kd < -.22 ? 'R' : '') : '',
  };
}

const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
export function setHands(list, worlds) {
  seen.hands = list.map((lm, i) => {
    const w = worlds[i], pts = lm.map(toScreen);
    const f = [[8, 6], [12, 10], [16, 14], [20, 18]].map(([tip, pip]) => d3(w[tip], w[0]) > d3(w[pip], w[0]) * 1.12);
    const thumb = d3(w[4], w[17]) > d3(w[3], w[17]) * 1.08 && d3(w[4], w[5]) > d3(w[0], w[5]) * .45;
    const n = f.filter(Boolean).length;
    const shape = n === 0 ? 'rock' : (f[0] && f[1] && !f[2] && !f[3]) ? 'scissors' : n === 4 ? 'paper' : '';
    return { pts, count: n + (thumb ? 1 : 0), shape, x: pts[9].x, y: pts[9].y, size: Math.hypot(pts[0].x - pts[9].x, pts[0].y - pts[9].y) };
  });
}
