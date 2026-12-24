// 3D 球場：網球場、桌球館、保齡球館、高爾夫球場，和場上的人。單位是公尺。
// 玩家面向 -z，鏡頭在背後，所以畫面左邊就是玩家的左手。
import * as T from '../vendor/three.module.min.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2, UP = V(0, 1, 0);

// ---------- 畫面 ----------
const canvas = document.querySelector('#cv3');
let R;
function renderer() {
  if (R) return R;
  R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  return R;
}
const size = { W: 0, H: 0 };
function fit(cam) {
  const W = innerWidth, H = innerHeight, r = renderer();
  if (size.W !== W || size.H !== H) { size.W = W; size.H = H; r.setPixelRatio(Math.min(1.5, devicePixelRatio || 1)); r.setSize(W, H, false); }
  cam.aspect = W / H;
}

// ---------- 小工具 ----------
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .8, ...o });
const plain = (color, o = {}) => new T.MeshBasicMaterial({ color, ...o });
function add(to, geo, m, x = 0, y = 0, z = 0, shadow = true) {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; to.add(o); return o;
}
const box = (to, w, h, d, m, x, y, z, s) => add(to, new T.BoxGeometry(w, h, d), m, x, y, z, s);
function flat(to, w, d, m, x = 0, y = 0, z = 0) { const o = add(to, new T.PlaneGeometry(w, d), m, x, y, z, false); o.rotation.x = -Math.PI / 2; return o; }
function paint(w, h, fn, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); }
  return t;
}
// 表面的細微深淺，讓地面不會像色紙
const grain = (base, amount, rep, extra) => paint(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < .5 ? `rgba(0,0,0,${Math.random() * amount})` : `rgba(255,255,255,${Math.random() * amount})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  extra?.(g, w, h);
}, rep);
function place(o, a, b) { // 把長度 1 的零件放在兩點之間
  o.position.lerpVectors(a, b, .5); const d = V().subVectors(b, a), l = d.length() || .001;
  o.scale.y = l; o.quaternion.setFromUnitVectors(UP, d.divideScalar(l));
}

function outdoor(scene, { sun = [-14, 26, 12], area = 18, fog = [60, 260] } = {}) {
  const sky = paint(16, 256, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#2f7fd0'); k.addColorStop(.42, '#8cc3ee'); k.addColorStop(.52, '#e4f1f8'); k.addColorStop(1, '#cfe2d2'); g.fillStyle = k; g.fillRect(0, 0, w, h); });
  const dome = new T.Mesh(new T.SphereGeometry(400, 24, 16), new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false, toneMapped: false })); scene.add(dome);
  scene.fog = new T.Fog('#d5e6ee', ...fog);
  const cloud = new T.SpriteMaterial({ fog: false, toneMapped: false, opacity: .9, map: paint(256, 128, (g) => { for (let i = 0; i < 26; i++) { const x = 50 + Math.random() * 156, y = 74 - Math.random() * 30, r = 16 + Math.random() * 24, k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, 'rgba(255,255,255,.7)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); } }) });
  for (const [x, y, w] of [[-170, 74, 110], [-95, 118, 70], [-30, 92, 95], [70, 128, 80], [120, 78, 120], [215, 104, 90]]) { const s = new T.Sprite(cloud); s.position.set(x, y, -300); s.scale.set(w, w * .42, 1); scene.add(s); }
  scene.add(new T.HemisphereLight('#d7ecff', '#7d9a68', 1.5));
  return light(scene, sun, area, 3.1, '#fff3dc');
}
function light(scene, at, area, power, color) {
  const s = new T.DirectionalLight(color, power); s.position.set(...at); s.castShadow = true;
  s.shadow.mapSize.set(1536, 1536); s.shadow.bias = -.0006; s.shadow.normalBias = .03;
  Object.assign(s.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 1, far: 90 }); scene.add(s, s.target); return s;
}

// ---------- 人 ----------
export class Player {
  constructor(scene, { shirt = '#e5735a', pants = '#f4f1ea', skin = '#e8b48c', hair = '#b9b4ae', cap = '', armsOnly = false } = {}) {
    const g = this.g = new T.Group(); scene.add(g); this.armsOnly = armsOnly;
    const M = { shirt: mat(shirt), pants: mat(pants), skin: mat(skin, { roughness: .6 }), hair: mat(hair), shoe: mat('#f7f7f7'), dark: mat('#3a3a40') };
    const cyl = (a, b, m) => add(g, new T.CylinderGeometry(a, b, 1, 14), m), ball = (r, m) => add(g, new T.SphereGeometry(r, 18, 14), m);
    this.arms = [0, 1].map(() => ({ up: cyl(.05, .07, M.shirt), fore: cyl(.028, .044, M.skin), sh: ball(.075, M.shirt), el: ball(.045, M.skin), ha: ball(.043, M.skin) }));
    this.body = new T.Group(); g.add(this.body);
    const chest = add(this.body, new T.CapsuleGeometry(.165, .3, 6, 18), M.shirt, 0, 1.2, 0); chest.scale.set(1.12, 1, .74);
    const yoke = add(this.body, new T.CapsuleGeometry(.082, .24, 6, 16), M.shirt, 0, 1.405, 0); yoke.rotation.z = Math.PI / 2; const collar = add(this.body, new T.TorusGeometry(.062, .016, 8, 20), M.pants, 0, 1.475, 0); collar.rotation.x = Math.PI / 2;
    const hip = add(this.body, new T.SphereGeometry(.17, 18, 14), M.pants, 0, .93, 0); hip.scale.set(1.05, .75, .82);
    add(this.body, new T.CylinderGeometry(.05, .058, .12, 12), M.skin, 0, 1.49, 0);
    this.head = new T.Group(); this.head.position.set(0, 1.55, 0); this.body.add(this.head);
    const face = add(this.head, new T.SphereGeometry(.112, 22, 18), M.skin, 0, .09, 0); face.scale.set(.93, 1.12, 1);
    const back = add(this.head, new T.SphereGeometry(.121, 22, 18, 0, TAU, 0, Math.PI * .56), M.hair, 0, .1, .012); back.rotation.x = .38; back.scale.set(.98, 1.08, 1);
    for (const s of [-1, 1]) { add(this.head, new T.SphereGeometry(.024, 10, 8), M.skin, s * .106, .085, 0); add(this.head, new T.SphereGeometry(.012, 8, 6), M.dark, s * .038, .105, -.103, false); }
    add(this.head, new T.SphereGeometry(.017, 8, 6), M.skin, 0, .075, -.115, false);
    const smile = add(this.head, new T.TorusGeometry(.03, .005, 6, 12, Math.PI), M.dark, 0, .05, -.102, false); smile.rotation.z = Math.PI;
    if (cap) { const c = mat(cap); add(this.head, new T.SphereGeometry(.128, 22, 14, 0, TAU, 0, Math.PI * .46), c, 0, .115, 0); const brim = add(this.head, new T.CylinderGeometry(.1, .1, .012, 18), c, 0, .13, -.1); brim.scale.set(1, 1, 1.05); }
    this.legs = [0, 1].map(() => ({ th: cyl(.062, .085, M.pants), sn: cyl(.042, .056, M.skin), kn: ball(.06, M.pants), shoe: add(g, new T.CapsuleGeometry(.047, .15, 4, 10), M.shoe) }));
    this.legs.forEach(l => { l.shoe.rotation.x = Math.PI / 2; });
    this.phase = 0; this.lastX = 0; this.hands = [V(), V()];
    if (armsOnly) { this.body.visible = false; this.legs.forEach(l => Object.values(l).forEach(o => { o.visible = false; })); this.arms.forEach(a => { a.up.visible = a.sh.visible = false; }); }
  }
  // sh/el/ha：左右肩、肘、手的位置（以腳下為原點）
  set(sh, el, ha, { lean = 0, crouch = .06, dt = 0, step = true, wide = .2 } = {}) {
    for (const q of new Set([...sh, ...el, ...ha])) q.y -= crouch; // 微蹲時，手跟著身體一起低
    this.arms.forEach((a, i) => { sh[i].x = clamp(sh[i].x, -.185, .185); place(a.up, sh[i], el[i]); place(a.fore, el[i], ha[i]); a.sh.position.copy(sh[i]); a.el.position.copy(el[i]); a.ha.position.copy(ha[i]); this.hands[i].copy(ha[i]); });
    if (this.armsOnly) return;
    this.body.rotation.z = lean; this.body.position.y = -crouch;
    const v = dt > 0 ? (this.g.position.x - this.lastX) / dt : 0; this.lastX = this.g.position.x; this.run = mix(this.run || 0, step ? clamp(v, -5, 5) : 0, .2); this.phase += dt * (3 + Math.abs(this.run) * 3.2);
    this.legs.forEach((l, i) => {
      const s = i ? 1 : -1, k = Math.min(1, Math.abs(this.run) / 2), lift = Math.max(0, Math.sin(this.phase + i * Math.PI)) * .16 * k, sway = Math.cos(this.phase + i * Math.PI) * .17 * k * Math.sign(this.run);
      const h = V(s * .09, .9 - crouch, 0), f = V(s * wide + sway, .07 + lift, .02), n = V((h.x + f.x) / 2 + s * .02, (h.y + f.y) / 2 + .02, -.05 - crouch * .9 - lift * .6);
      place(l.th, n, h); place(l.sn, f, n); l.kn.position.copy(n); l.shoe.position.set(f.x + s * .01, f.y - .02, f.z - .05);
    });
  }
  // 照著鏡頭看到的動作擺姿勢。S（肩寬）當作 0.42 公尺；手比較短的時候，代表手往前伸
  follow(b, shY = 1.42, o = {}) {
    const k = .42 / b.S, at = (p) => V((p.x - b.cx) * k, shY - (p.y - b.cy) * k, 0), sh = [at(b.sL), at(b.sR)];
    const el = [13, 14].map((i, n) => { const e = at(b.p[i]), d = e.distanceTo(sh[n]); e.z = -Math.sqrt(Math.max(0, .3 ** 2 - d * d)) * .7; return e; });
    const ha = [b.hL, b.hR].map((p, n) => { const h = at(p), d = Math.hypot(h.x - el[n].x, h.y - el[n].y); h.z = el[n].z - Math.sqrt(Math.max(0, .3 ** 2 - d * d)) * .8 - .04; return h; });
    this.set(sh, el, ha, { lean: clamp(-b.lean * Math.PI / 180, -.3, .3) * .8, ...o });
  }
}

// 球拍：長邊朝 +y，拍面朝 z；手握在原點
function racketOf(scene, kind, color = '#e5735a') {
  const g = new T.Group(); scene.add(g);
  if (kind === 'tennis') {
    add(g, new T.CylinderGeometry(.017, .019, .2, 10), mat('#2c2c30'), 0, .02, 0);
    const f = mat(color, { roughness: .35, metalness: .2 });
    for (const s of [-1, 1]) { const m = add(g, new T.CylinderGeometry(.009, .009, 1, 8), f); place(m, V(0, .11, 0), V(s * .085, .25, 0)); }
    const hoop = add(g, new T.TorusGeometry(.135, .012, 10, 34), f, 0, .37, 0); hoop.scale.y = 1.24;
    const net = paint(128, 128, c => { c.strokeStyle = '#fff'; c.lineWidth = 2; for (let i = 4; i < 128; i += 10) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } });
    const m = add(g, new T.CircleGeometry(.133, 28), new T.MeshBasicMaterial({ map: net, transparent: true, side: T.DoubleSide, opacity: .85, depthWrite: false }), 0, .37, 0, false); m.scale.y = 1.24;
  } else {
    add(g, new T.CylinderGeometry(.014, .017, .11, 10), mat('#c99a5c'), 0, .02, 0);
    for (const [z, c] of [[-.006, color], [.006, '#26262a']]) { const p = add(g, new T.CylinderGeometry(.082, .082, .011, 30), mat(c, { roughness: .6 }), 0, .15, z); p.rotation.x = Math.PI / 2; p.scale.set(1, 1, 1.06); }
  }
  return g;
}
export function hold(r, hand, dir) {
  const y = dir.clone().normalize(), z = V(0, 0, 1).addScaledVector(y, -y.z).normalize(), x = V().crossVectors(y, z);
  r.position.copy(hand); r.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
}

const RACK = [['#d23c3c', '#f1f1ee'], ['#2f6fb5', '#2c3e58'], ['#f1b63b', '#3e3e44'], ['#3f8f5b', '#e8e0d0'], ['#8a5aa8', '#4a4a52'], ['#f2f2f2', '#54606e']];
function crowd(scene, seats) {
  const n = seats.length, body = new T.InstancedMesh(new T.CapsuleGeometry(.2, .32, 3, 8), mat('#fff'), n), head = new T.InstancedMesh(new T.SphereGeometry(.13, 8, 7), mat('#fff'), n), m = new T.Matrix4(), c = new T.Color();
  const skins = ['#e8b48c', '#d9a077', '#f0c6a2', '#c98d66'];
  seats.forEach(([x, y, z], i) => {
    const j = (Math.random() - .5) * .16; m.makeTranslation(x + j, y + .38, z); body.setMatrixAt(i, m); m.makeTranslation(x + j, y + .84, z); head.setMatrixAt(i, m);
    body.setColorAt(i, c.set(RACK[Math.floor(Math.random() * RACK.length)][0])); head.setColorAt(i, c.set(skins[i % 4]));
  });
  scene.add(body, head); return [body, head];
}
function netOf(scene, w, h, z, y0, posts, cell) {
  const t = paint(64, 64, g => { g.strokeStyle = 'rgba(20,24,28,.85)'; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64); }, [w / cell, h / cell]);
  add(scene, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, depthWrite: false }), 0, y0 + h / 2, z, false);
  box(scene, w, h * .07, h * .025, mat('#fff'), 0, y0 + h, z);
  for (const s of [-1, 1]) add(scene, new T.CylinderGeometry(posts, posts, h * 1.08, 12), mat('#31473f'), s * w / 2, y0 + h * .54, z);
}
function makeBall(scene, r, m) { const b = add(scene, new T.SphereGeometry(r, 22, 16), m); b.visible = false; return b; }
const tennisSkin = () => mat('#fff', { roughness: .9, emissive: '#5c6a10', map: paint(128, 64, (g, w, h) => { g.fillStyle = '#d9ee3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= w; x += 2) g.lineTo(x, h / 2 + Math.sin(x / w * TAU * 2) * h * .26); g.stroke(); }) });

// ---------- 四個場地 ----------
const BUILD = {
  tennis(s) {
    outdoor(s.scene, { sun: [-16, 24, 14], area: 19 });
    const W = s.scene, L = 23.77, line = plain('#fff');
    flat(W, 260, 260, mat('#fff', { map: grain('#5f8f4e', .12, [60, 60]) }), 0, -.02);
    flat(W, 22, 42, mat('#fff', { map: grain('#2f7a5b', .07, [9, 16]) }), 0, -.005, 1);
    flat(W, 10.97, L, mat('#fff', { map: grain('#2b62a6', .06, [6, 12]) }), 0, .001);
    const l = (w, d, x, z) => { const m = flat(W, w, d, line, x, .008, z); m.receiveShadow = false; };
    for (const x of [-5.44, 5.44, -4.115, 4.115]) l(.07, L, x, 0);
    for (const z of [-L / 2 + .04, L / 2 - .04]) { l(10.97, .1, 0, z); l(.07, .3, 0, z - Math.sign(z) * .15); }
    for (const z of [-6.4, 6.4]) l(8.23, .07, 0, z); l(.07, 12.8, 0, 0);
    netOf(W, 12.8, .99, 0, 0, .05, .09); box(W, .06, .95, .03, mat('#fff'), 0, .48, .01);
    // 圍牆、看台、觀眾
    const wall = mat('#fff', { map: paint(1024, 64, (g, w, h) => { g.fillStyle = '#1f4f40'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3e3b4'; g.font = '800 34px "PingFang TC","Noto Sans CJK TC",sans-serif'; g.textBaseline = 'middle'; for (let x = 60; x < w; x += 320) g.fillText('長青好日子', x, h / 2 + 2); }) });
    box(W, 24, 1.1, .2, wall, 0, .55, -19.5); for (const x of [-11.6, 11.6]) { const m = box(W, 40, 1.1, .2, wall, x, .55, 0); m.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; }
    const seats = [], step = mat('#b9bec4');
    for (let r = 0; r < 7; r++) {
      box(W, 25, .5, 1, step, 0, 1 + r * .5, -20.6 - r, false); for (let x = -11.6; x <= 11.6; x += .62) if (Math.random() < .86) seats.push([x, 1.25 + r * .5, -20.6 - r]);
      for (const sd of [-1, 1]) { box(W, 1, .5, 32, step, sd * (12.7 + r), 1 + r * .5, -4, false); for (let z = -19; z < 8; z += .66) if (Math.random() < .8) seats.push([sd * (12.7 + r), 1.25 + r * .5, z]); }
    }
    s.crowd = crowd(W, seats);
    trees(W, Array.from({ length: 34 }, (_, i) => [-56 + i * 3.5, -34 - (i * 29 % 9), 1.5 + (i * 17 % 10) / 14]));
    // 裁判椅
    const u = mat('#2d5a86'); for (const [x, z] of [[-7, -.35], [-7, .35], [-7.6, -.35], [-7.6, .35]]) box(W, .06, 1.7, .06, u, x, .85, z); box(W, .8, .08, .8, u, -7.3, 1.7, 0); box(W, .08, .7, .8, u, -7.7, 2.05, 0);
    const ump = new Player(W, { shirt: '#2c3e58', pants: '#d8d2c4', cap: '#fff' }); ump.g.position.set(-7.25, .95, 0); ump.g.rotation.y = -Math.PI / 2; ump.set([V(-.2, 1.4), V(.2, 1.4)], [V(-.25, 1.15, -.05), V(.25, 1.15, -.05)], [V(-.14, 1, -.25), V(.14, 1, -.25)], { step: false }); ump.legs.forEach(q => Object.values(q).forEach(o => { o.visible = false; }));
    s.ball = makeBall(W, 1, tennisSkin()); s.ballR = .062;
    s.me = new Player(W, { shirt: '#e5735a', cap: '#fff' }); s.foe = new Player(W, { shirt: '#f5f5f5', pants: '#28405f', hair: '#8f8a85', cap: '#28405f' });
    s.foe.g.rotation.y = Math.PI; s.racket = racketOf(W, 'tennis'); s.foeRacket = racketOf(s.foe.g, 'tennis', '#3f8fd0');
    s.foe.g.scale.setScalar(1.18); s.cam.fov = 31; s.home = { me: 11.2, foe: -11.6, cam: V(0, 4.1, 21), look: V(0, 1.05, 0) };
  },
  pingpong(s) {
    const W = s.scene; W.background = new T.Color('#26333f'); W.add(new T.HemisphereLight('#f4f8ff', '#8a5a48', 1.7)); light(W, [2.5, 8, 4], 5, 2.3, '#fff8ea');
    flat(W, 30, 30, mat('#fff', { roughness: .55, map: grain('#a8412f', .05, [10, 10]) }), 0, 0, -4);
    const back = mat('#fff', { map: paint(1024, 256, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#22303c'); k.addColorStop(1, '#3d566a'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#f3e3b4'; g.textAlign = 'center'; g.font = '900 66px "PingFang TC","Noto Sans CJK TC",sans-serif'; g.fillText('長青好日子桌球館', w / 2, 92); }) });
    box(W, 24, 6, .3, back, 0, 3, -12.4, false); for (const x of [-9, 9]) box(W, .3, 6, 30, mat('#33485a'), x, 3, -2, false);
    for (let x = -6; x <= 6; x += 3) box(W, 1.6, .06, .5, plain('#fffdf2'), x, 5.4, -7, false);
    const blue = mat('#285a96'); for (let x = -6; x <= 6; x += 2) { box(W, 1.94, .72, .05, blue, x, .36, -5.2); box(W, 1.94, .1, .06, plain('#f3e3b4'), x, .6, -5.19, false); }
    for (const x of [-4.4, 4.4]) for (let z = -4; z <= 2; z += 2) box(W, .05, .72, 1.94, blue, x, .36, z);
    const seats = []; for (let r = 0; r < 4; r++) { box(W, 18, .5, .9, mat('#6c7884'), 0, .25 + r * .5, -7 - r * .9, false); for (let x = -8; x <= 8; x += .66) if (Math.random() < .84) seats.push([x, .5 + r * .5, -7 - r * .9]); } s.crowd = crowd(W, seats);
    // 球桌：2.74 × 1.525，高 0.76
    box(W, 1.525, .03, 2.74, mat('#1c4a86', { roughness: .38 }), 0, .745, 0); const wl = plain('#fff'), l = (w, d, x, z) => flat(W, w, d, wl, x, .7615, z);
    for (const x of [-.752, .752]) l(.02, 2.74, x, 0); for (const z of [-1.36, 1.36]) l(1.525, .02, 0, z); l(.006, 2.74, 0, 0);
    for (const x of [-.6, .6]) for (const z of [-1, 1]) box(W, .05, .73, .05, mat('#2a2e34'), x, .365, z); box(W, 1.3, .06, .04, mat('#2a2e34'), 0, .66, 1); box(W, 1.3, .06, .04, mat('#2a2e34'), 0, .66, -1);
    netOf(W, 1.83, .1525, 0, .76, .012, .018);
    s.ball = makeBall(W, 1, mat('#fff', { emissive: '#8a6a30', roughness: .4 })); s.ballR = .024;
    s.me = new Player(W, { shirt: '#e5735a', armsOnly: true }); s.foe = new Player(W, { shirt: '#2f7a5b', pants: '#2b2f38', hair: '#cfcac4' }); s.foe.g.rotation.y = Math.PI;
    s.racket = racketOf(W, 'pingpong', '#d2382a'); s.foeRacket = racketOf(s.foe.g, 'pingpong', '#d2382a');
    s.cam.fov = 44; s.home = { me: 1.95, foe: -1.95, cam: V(0, 1.74, 3.1), look: V(0, .8, -.2) };
  },
  bowling(s) {
    const W = s.scene; W.background = new T.Color('#1d1a2b'); W.add(new T.HemisphereLight('#e8e4ff', '#8a6440', 1.25)); const sun = light(W, [2.5, 9, 3], 9, 1.9, '#fff1d8'); sun.target.position.set(0, 0, -5);
    const wood = (base, n) => paint(512, 1024, (g, w, h) => { for (let i = 0; i < n; i++) { const x = i * w / n; g.fillStyle = base; g.fillRect(x, 0, w / n, h); g.fillStyle = `rgba(${Math.random() < .5 ? '80,40,10' : '255,230,180'},${Math.random() * .2})`; g.fillRect(x, 0, w / n, h); g.fillStyle = 'rgba(70,35,10,.35)'; g.fillRect(x, 0, 1, h); for (let j = 0; j < 14; j++) { g.fillStyle = `rgba(90,50,20,${Math.random() * .16})`; g.fillRect(x + Math.random() * w / n, Math.random() * h, 1, 60 + Math.random() * 200); } } });
    s.L = 10; s.pinZ = -s.L; s.half = .655; const laneM = mat('#fff', { map: wood('#d9a765', 26), roughness: .16, metalness: .05 }), gut = mat('#3a3640', { roughness: .4 }), sep = mat('#7a4f33', { roughness: .5 });
    for (let i = -2; i <= 2; i++) {
      const x = i * 2.15; flat(W, 1.31, s.L + 2.2, laneM, x, .02, -(s.L + 2.2) / 2);
      for (const d of [-1, 1]) { box(W, .24, .02, s.L + 2.2, gut, x + d * .775, -.02, -(s.L + 2.2) / 2, false); }
      box(W, .36, .1, s.L + 2.2, sep, x + 1.075, .02, -(s.L + 2.2) / 2);
      flat(W, 1.31, .04, plain('#2a2a2a'), x, .026, 0);
      const arrow = new T.Shape([new T.Vector2(0, .22), new T.Vector2(-.045, 0), new T.Vector2(.045, 0)]), am = plain('#7a2f1d');
      for (let k = -3; k <= 3; k++) { const a = add(W, new T.ShapeGeometry(arrow), am, x + k * .165, .027, -3.6 + Math.abs(k) * .26, false); a.rotation.x = -Math.PI / 2; }
      box(W, .12, 1.3, 2.4, sep, x + 1.075, .65, -s.L - .9); // 球瓶間的隔板
    }
    flat(W, 14, 7, mat('#fff', { map: wood('#c08b52', 30), roughness: .3 }), 0, .015, 3.5);
    const pit = mat('#0d0c14'); box(W, 12, 2, .2, pit, 0, 1, -s.L - 2.2, false);
    const sign = plain('#fff', { map: paint(2048, 256, (g, w, h) => { const k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#26407c'); k.addColorStop(.5, '#7a2f6c'); k.addColorStop(1, '#26407c'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd36b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 130px "PingFang TC","Noto Sans CJK TC",sans-serif'; g.fillText('長青好日子保齡球館', w / 2, h / 2 + 6); for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(15 + i * 30, i % 2 ? 18 : h - 18, 6, 0, TAU); g.fill(); } }) });
    box(W, 11.2, 1.35, .2, sign, 0, 2, -s.L + .55, false); box(W, 12, 1.4, .2, mat('#2c2740'), 0, 3.35, -s.L + .55, false);
    for (let i = 0; i < 5; i++) box(W, 9, .05, .16, plain(['#ff8f6b', '#ffd36b', '#8fd0ff'][i % 3]), 0, 3.7, 1 - i * 2.6, false);
    for (const x of [-5.6, 5.6]) box(W, .2, 4, 18, mat('#3a3358'), x, 2, -4, false); box(W, 12, .1, 18, mat('#29243f'), 0, 4, -4, false);
    const prof = [[0, 0], [.028, 0], [.036, .02], [.05, .08], [.0605, .115], [.058, .17], [.043, .22], [.026, .262], [.0235, .285], [.031, .325], [.0325, .345], [.026, .368], [.012, .38], [0, .381]].map(([x, y]) => new T.Vector2(x * 1.25, y * 1.25));
    const pinG = new T.LatheGeometry(prof, 22), pinM = mat('#fdfbf5', { roughness: .25 }), red = mat('#cf2f2a', { roughness: .4 });
    const pin = () => { const o = new T.Group(), p = add(o, pinG, pinM); void p; for (const y of [.265, .29]) { const b = add(o, new T.TorusGeometry(.031, .0055, 6, 20), red, 0, y * 1.25, 0, false); b.rotation.x = Math.PI / 2; } W.add(o); return o; };
    s.pins = Array.from({ length: 10 }, pin);
    for (const i of [-2, -1, 1, 2]) for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) pin().position.set(i * 2.15 + (k - r / 2) * .381, .02, s.pinZ - r * .33);
    s.bar = box(W, 1.4, .34, .06, mat('#d8b04a', { metalness: .3, roughness: .4 }), 0, 2.4, s.pinZ + .5);
    const bm = mat('#fff', { roughness: .12, map: paint(256, 128, (g, w, h) => { const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#1d58a8'); k.addColorStop(.5, '#4f9be0'); k.addColorStop(1, '#173f86'); g.fillStyle = k; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(190,225,255,${Math.random() * .4})`; g.lineWidth = 3; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 24, 0, 3); g.stroke(); } g.fillStyle = '#0b1c3a'; for (const [x, y] of [[60, 40], [74, 40], [67, 56]]) { g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill(); } }) });
    s.ball = makeBall(W, .136, bm); for (let i = 0; i < 4; i++) add(W, new T.SphereGeometry(.13, 18, 14), mat(['#c2402f', '#3f8f5b', '#e0a030', '#7a4fa0'][i], { roughness: .15 }), 1.9 + i * .29, .82, 1.5); box(W, 1.35, .7, .45, mat('#3a3358'), 2.33, .35, 1.5);
    s.me = new Player(W, { shirt: '#e5735a', pants: '#39465c' }); s.me.g.position.set(-.62, 0, .75);
    // 瞄準的箭頭，畫在球道上
    const sh = new T.Shape([[-.05, 0], [-.05, 2.6], [-.17, 2.6], [0, 3.2], [.17, 2.6], [.05, 2.6], [.05, 0]].map(p => new T.Vector2(...p)));
    s.arrow = add(W, new T.ShapeGeometry(sh), plain('#ffc53d', { transparent: true, opacity: .95 }), 0, .035, -.4, false); s.arrow.rotation.order = 'YXZ';
    s.cam.fov = 40; s.home = { cam: V(.35, 2.15, 5), look: V(.05, .3, -6) };
    s.close = new T.PerspectiveCamera(30, 1.5, .1, 40); s.close.position.set(0, 1.25, s.pinZ + 2.7); s.close.lookAt(0, .2, s.pinZ - .55);
  },
  golf(s) {
    const W = s.scene; const sun = outdoor(W, { sun: [-20, 30, 14], area: 9, fog: [120, 420] }); s.sun = sun;
    const rough = flat(W, 700, 700, mat('#fff', { map: grain('#4f8f3e', .14, [140, 140]) }), 0, -.03, -120); void rough;
    const stripes = paint(64, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#6fb555' : '#62a64a'; g.fillRect(0, i * h / 8, w, h / 8); } }, [1, 9]);
    const ribbon = new T.PlaneGeometry(26, 190, 12, 60), p = ribbon.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (.8 + .2 * Math.sin(p.getY(i) * .06)) + Math.sin(p.getY(i) * .035) * 2);
    const fw = add(W, ribbon, mat('#fff', { map: stripes }), 0, -.01, -78, false); fw.rotation.x = -Math.PI / 2;
    flat(W, 3.6, 5, mat('#fff', { map: grain('#79c25c', .06, [2, 3]) }), 0, .004, .6); for (const x of [-1.5, 1.5]) add(W, new T.SphereGeometry(.07, 12, 10), mat('#d9472f'), x, .07, -1.2);
    // 果嶺會跟著旗子移動
    const G = s.green = new T.Group(); W.add(G);
    s.turf = add(G, new T.CircleGeometry(1, 48), mat('#fff', { map: grain('#8fd66c', .05, [6, 6]) }), 0, .012, 0, false); s.turf.rotation.x = -Math.PI / 2;
    s.collar = add(G, new T.CircleGeometry(1, 48), mat('#5da347'), 0, .004, 0, false); s.collar.rotation.x = -Math.PI / 2;
    const cup = add(G, new T.CircleGeometry(.42, 24), plain('#10261a'), 0, .02, 0, false); cup.rotation.x = -Math.PI / 2;
    add(G, new T.CylinderGeometry(.07, .07, 7, 8), mat('#fff'), 0, 3.5, 0); const cloth = new T.PlaneGeometry(3, 1.7, 10, 1); s.flag = add(G, cloth, new T.MeshStandardMaterial({ color: '#e0321f', side: T.DoubleSide, emissive: '#7a1408' }), 1.55, 6.1, 0);
    s.sand = [[-1.25, .3], [1.2, .55]].map(([x, z]) => { const m = add(G, new T.CircleGeometry(1, 28), mat('#fff', { map: grain('#ecd9a4', .08, [3, 3]) }), 0, .014, 0, false); m.rotation.x = -Math.PI / 2; m.userData = { x, z }; return m; });
    const lake = add(W, new T.CircleGeometry(1, 40), mat('#3f8fc4', { roughness: .08, metalness: .25 }), 34, .0, -86, false); lake.rotation.x = -Math.PI / 2; lake.scale.set(15, 30, 1);
    const list = []; for (let i = 0; i < 150; i++) { const sd = i % 2 ? 1 : -1, z = 6 - Math.random() * 215, x = sd * (19 + Math.random() * 46); if (Math.hypot((x - 34) / 18, (z + 86) / 34) > 1) list.push([x, z, 1 + Math.random() * 1.1]); } for (let i = 0; i < 40; i++) list.push([-70 + i * 3.6, -205 - Math.random() * 14, 1.6 + Math.random()]); trees(W, list);
    for (let i = 0; i < 9; i++) { const m = add(W, new T.SphereGeometry(1, 24, 12), mat(['#6f9a7c', '#7fa88c', '#8bb09c'][i % 3]), -240 + i * 60, -8, -290 - (i % 3) * 24, false); m.scale.set(62, 26 + (i * 13 % 26), 24); }
    s.ball = makeBall(W, 1, mat('#fff', { emissive: '#777', roughness: .4 })); s.ballR = .045;
    s.me = new Player(W, { shirt: '#e5735a', pants: '#f1e9d8', cap: '#2f6b57' }); s.me.g.position.set(-.78, 0, 0); s.me.g.rotation.y = -Math.PI / 2;
    const c = s.club = new T.Group(); s.me.g.add(c); add(c, new T.CylinderGeometry(.008, .011, .95, 8), mat('#cfd4da', { metalness: .7, roughness: .25 }), 0, .475, 0); add(c, new T.CylinderGeometry(.015, .013, .24, 8), mat('#26262a'), 0, .02, 0); const hd = add(c, new T.SphereGeometry(.06, 14, 10), mat('#2b2f38', { metalness: .4, roughness: .3 }), -.035, .95, 0); hd.scale.set(1.25, .7, .9);
    s.cam.fov = 40; s.home = { cam: V(1.1, 2.1, 6), look: V(.05, .2, -8) };
  },
};
function leaf() { // 不規則的樹冠
  const g = new T.SphereGeometry(1.7, 14, 10), p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .07 * Math.sin(v.x * 5 + v.y * 3) + .06 * Math.sin(v.z * 6 - v.y * 4) + .05 * Math.sin(v.x * 9 + v.z * 7); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); return g;
}
function trees(scene, list) {
  const n = list.length, trunk = new T.InstancedMesh(new T.CylinderGeometry(.16, .26, 2.4, 7), mat('#6d4c33'), n), a = new T.InstancedMesh(leaf(), mat('#fff', { roughness: .95 }), n * 3), m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
  list.forEach(([x, z, k], i) => {
    m.compose(V(x, 1.2 * k, z), q, V(k, k, k)); trunk.setMatrixAt(i, m);
    [[0, 3.6, 0, 1], [.95, 2.9, .3, .72], [-.9, 3, -.2, .78]].forEach(([dx, dy, dz, r], j) => { m.compose(V(x + dx * k, dy * k, z + dz * k), q, V(r * k, r * k * 1.08, r * k)); a.setMatrixAt(i * 3 + j, m); a.setColorAt(i * 3 + j, c.set(['#3f7d3a', '#4c8f42', '#357036'][(i + j) % 3])); });
  });
  scene.add(trunk, a);
}

// ---------- 游泳的人：趴在水面，頭朝 -z ----------
export class Swimmer {
  constructor(scene, { suit = '#e5735a', cap = '#fff', skin = '#e8b48c' } = {}) {
    const g = this.g = new T.Group(), r = this.roll = new T.Group(); scene.add(g); g.add(r);
    const M = { suit: mat(suit, { roughness: .5 }), skin: mat(skin, { roughness: .45 }), cap: mat(cap, { roughness: .35 }), dark: mat('#22303c', { roughness: .2 }) };
    const chest = add(r, new T.CapsuleGeometry(.165, .42, 6, 18), M.suit, 0, 0, .12); chest.rotation.x = Math.PI / 2; chest.scale.set(1.15, 1, .72);
    const yoke = add(r, new T.CapsuleGeometry(.085, .25, 6, 16), M.skin, 0, .01, -.17); yoke.rotation.z = Math.PI / 2;
    const head = this.head = new T.Group(); head.position.set(0, .04, -.42); r.add(head); add(head, new T.SphereGeometry(.118, 20, 16), M.skin).scale.set(.93, 1, 1.1); add(head, new T.SphereGeometry(.126, 20, 14, 0, TAU, 0, Math.PI * .62), M.cap, 0, .012, .01).scale.set(.95, 1, 1.12); const strap = add(head, new T.TorusGeometry(.124, .01, 6, 26), M.dark, 0, 0, 0); strap.scale.set(.95, 1.06, 1);
    const cyl = (a, b, m) => add(g, new T.CylinderGeometry(a, b, 1, 12), m), ball = (q) => add(g, new T.SphereGeometry(q, 14, 12), M.skin);
    this.arms = [0, 1].map(() => ({ up: cyl(.045, .062, M.skin), fore: cyl(.032, .045, M.skin), el: ball(.045), ha: ball(.052) })); this.arms.forEach(a => a.ha.scale.set(1.1, .45, 1.5));
    this.legs = [0, 1].map(() => ({ th: cyl(.055, .082, M.skin), sn: cyl(.035, .055, M.skin), kn: ball(.056), ft: ball(.05) })); this.legs.forEach(l => l.ft.scale.set(.8, .5, 2)); this.t = Math.random() * 6; this.tips = [V(), V()];
  }
  // a：左右手的角度。0 是伸到前面，轉過水下到 π 是貼著大腿，再從空中轉回來到 2π
  set(a, dt, power) {
    this.t += dt * (5 + power * 8); const roll = Math.sin(a[0]) * .2 - Math.sin(a[1]) * .2; this.roll.rotation.z = roll; this.head.rotation.y = roll * .8;
    this.arms.forEach((m, i) => {
      const s = i ? 1 : -1, c = Math.cos(a[i]), n = Math.sin(a[i]), sh = V(s * .2, .02 - s * roll * .4, -.17), air = Math.max(0, -n);
      const e = V(s * (.24 + air * .1), sh.y - n * .27, sh.z - c * .29), h = V(s * (.2 + air * .06), sh.y - n * (n > 0 ? .55 : .38), sh.z - c * .56 - air * .12);
      place(m.up, sh, e); place(m.fore, e, h); m.el.position.copy(e); m.ha.position.copy(h); this.tips[i].copy(h).add(this.g.position);
    });
    this.legs.forEach((l, i) => { const s = i ? 1 : -1, k = Math.sin(this.t + i * Math.PI) * (.06 + power * .06), h = V(s * .085, -.02, .42), n = V(s * .09, -.04 + k * .5, .82), f = V(s * .09, -.03 + k * 1.5, 1.2); place(l.th, n, h); place(l.sn, f, n); l.kn.position.copy(n); l.ft.position.set(f.x, f.y, f.z + .07); });
  }
}
BUILD.swim = (s) => {
  const W = s.scene; s.sun = outdoor(W, { sun: [-14, 24, 8], area: 11, fog: [70, 260] }); const L = s.L = 50, LANE = s.lane = 2.2, half = LANE * 2.5;
  // 池底：磁磚、泳道線、水光
  const tile = paint(128, 128, (g) => { g.fillStyle = '#7fd3ea'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (let i = 0; i <= 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } }, [half * 2 / 2, (L + 4) / 2]);
  flat(W, half * 2, L + 4, mat('#fff', { map: tile }), 0, -1.6, -L / 2 + 2); const mark = mat('#17456e');
  for (let i = -2; i <= 2; i++) { flat(W, .26, L - 3, mark, i * LANE, -1.59, -L / 2); flat(W, .9, .26, mark, i * LANE, -1.59, -L + 1.6); }
  const web = paint(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.4; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const q = (a, b) => [((a + .5 * Math.sin(a * 2.4 + b * 3.9)) * 32), ((b + .5 * Math.cos(a * 3.1 + b * 2.2)) * 32)]; g.beginPath(); g.moveTo(...q(i, j)); g.quadraticCurveTo(...q(i + .6, j + .3), ...q(i + 1, j)); g.moveTo(...q(i, j)); g.quadraticCurveTo(...q(i + .2, j + .6), ...q(i, j + 1)); g.stroke(); } }, [half, L / 2]);
  s.web = [[-1.55, .55, web], [-.012, .4, web.clone()]].map(([y, o, map]) => { const m = flat(W, half * 2, L + 4, new T.MeshBasicMaterial({ map, transparent: true, opacity: o, depthWrite: false }), 0, y, -L / 2 + 2); m.receiveShadow = false; return m; });
  const surf = s.surf = flat(W, half * 2, L + 4, new T.MeshStandardMaterial({ color: '#2a9fd0', transparent: true, opacity: .5, roughness: .12, metalness: .15, depthWrite: false }), 0, 0, -L / 2 + 2); surf.renderOrder = 2; s.web[1].renderOrder = 3;
  // 池邊、水道繩、出發台
  const deck = mat('#fff', { map: grain('#e6ddcc', .06, [10, 20]) }), edge = mat('#fbfbf7'); for (const sd of [-1, 1]) { box(W, 9, 1.9, L + 26, deck, sd * (half + 4.75), -.75, -L / 2, false); box(W, .34, .1, L + 4, edge, sd * (half + .1), .22, -L / 2 + 2); }
  box(W, half * 2 + 18, 1.9, 9, deck, 0, -.75, -L - 4.5, false); box(W, half * 2, .1, .34, edge, 0, .22, -L - .1); box(W, half * 2, 1.5, .06, mat('#fff'), 0, -.6, -L - .02); for (let i = -2; i <= 2; i++) { box(W, .7, .55, .6, mat('#2d5a86'), i * LANE, .45, -L - .8); box(W, 1.6, .5, .05, mat('#f3c25b'), i * LANE, -.12, -L + .02); }
  const n = 4 * 170, rope = new T.InstancedMesh(new T.CylinderGeometry(.065, .065, .27, 10), mat('#fff', { roughness: .4 }), n), m4 = new T.Matrix4(), q = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2), c = new T.Color();
  for (let i = 0, k = 0; i < 4; i++) for (let j = 0; j < 170; j++, k++) { m4.compose(V((i - 1.5) * LANE, .02, 1 - j * .3), q, V(1, 1, 1)); rope.setMatrixAt(k, m4); rope.setColorAt(k, c.set(j < 20 || j > 152 ? '#d8392b' : j % 10 < 5 ? '#f4f4f4' : i === 1 || i === 2 ? '#f0b429' : '#2f78c4')); } W.add(rope);
  // 終點看板、看台
  const sign = plain('#fff', { map: paint(1024, 128, (g, w, h) => { g.fillStyle = '#1f4f6b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe39a'; g.font = '900 78px "PingFang TC","Noto Sans CJK TC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('終點　長青好日子　終點', w / 2, h / 2 + 4); }) }); box(W, 16, 2, .2, sign, 0, 2.7, -L - 3, false); for (const x of [-7.6, 7.6]) box(W, .16, 3.6, .16, mat('#5a6670'), x, 1.8, -L - 3.1);
  for (const z of [-5, -L + 5]) for (let i = 0; i < 22; i++) { const f = add(W, new T.ConeGeometry(.13, .34, 3), mat(['#e5735a', '#f3c25b', '#fff'][i % 3]), -half + i * half * 2 / 21, 2.05, z, false); f.rotation.x = Math.PI; f.scale.z = .15; }
  const seats = [], step = mat('#b9bec4'); for (let r = 0; r < 5; r++) for (const sd of [-1, 1]) { box(W, 1, .5, L + 6, step, sd * (half + 5 + r), .45 + r * .5, -L / 2, false); for (let z = 1; z > -L - 2; z -= .7) if (Math.random() < .72) seats.push([sd * (half + 5 + r), .7 + r * .5, z]); } s.crowd = crowd(W, seats);
  trees(W, Array.from({ length: 30 }, (_, i) => [-44 + i * 3, -L - 14 - (i * 29 % 9), 1.4 + (i * 17 % 10) / 14]).concat(Array.from({ length: 16 }, (_, i) => [(i % 2 ? 1 : -1) * 21, -i * 4, 1.5])));
  s.me = new Swimmer(W, { suit: '#e5735a', cap: '#ffc53d' }); s.others = [['#2f6fb5', '#fff'], ['#3f8f5b', '#d8392b'], ['#6d4fa0', '#8fd0ff'], ['#333', '#f4f4f4']].map(([suit, cap]) => new Swimmer(W, { suit, cap }));
  // 水花
  const N = 420, geo = new T.BufferGeometry(), pos = new Float32Array(N * 3).fill(-9); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); const dot = paint(32, 32, g => { const k = g.createRadialGradient(16, 16, 0, 16, 16, 16); k.addColorStop(0, '#fff'); k.addColorStop(.5, 'rgba(255,255,255,.7)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 32, 32); });
  const pts = new T.Points(geo, new T.PointsMaterial({ map: dot, size: .13, transparent: true, depthWrite: false, opacity: .95 })); pts.frustumCulled = false; pts.renderOrder = 4; W.add(pts);
  const vel = Array.from({ length: N }, () => V()); let at = 0;
  s.splash = (p, k, w = .1) => { for (let i = 0; i < k; i++) { at = (at + 1) % N; pos.set([p.x + (Math.random() - .5) * w, .03, p.z + (Math.random() - .5) * w], at * 3); vel[at].set((Math.random() - .5) * 1.4, .7 + Math.random() * 1.7, (Math.random() - .3) * 1.3); } };
  s.water = (dt, t) => { for (let i = 0; i < N; i++) { if (pos[i * 3 + 1] < -1) continue; vel[i].y -= 7 * dt; pos[i * 3] += vel[i].x * dt; pos[i * 3 + 1] += vel[i].y * dt; pos[i * 3 + 2] += vel[i].z * dt; if (pos[i * 3 + 1] < -.05) pos[i * 3 + 1] = -9; } geo.attributes.position.needsUpdate = true; s.web[0].material.map.offset.set(Math.sin(t * .5) * .06, t * .03); s.web[1].material.map.offset.set(t * .025, Math.cos(t * .4) * .06); };
  s.cam.fov = 44; s.home = { cam: V(.9, 2.5, 4.4), look: V(0, .1, -5) };
};

// ---------- 對外 ----------
const made = {};
export function open(kind) {
  renderer();
  if (made[kind]) return made[kind];
  const s = { kind, scene: new T.Scene(), cam: new T.PerspectiveCamera(45, 1, .05, 900) };
  BUILD[kind](s);
  s.eye = s.home.cam.clone(); s.look = s.home.look.clone();
  s.view = (eye, look, k = 1) => { s.eye.lerp(eye, k); s.look.lerp(look, k); };
  s.render = (small) => {
    fit(s.cam);
    // 直的畫面看得比較窄，就把鏡頭拉廣
    const base = s.base ||= s.cam.fov; s.cam.fov = s.cam.aspect < 1.25 ? 2 * Math.atan(Math.tan(base * Math.PI / 360) * Math.min(1.75, 1.25 / s.cam.aspect)) * 180 / Math.PI : base;
    s.cam.position.copy(s.eye); s.cam.lookAt(s.look); s.cam.updateProjectionMatrix();
    R.setScissorTest(false); R.setViewport(0, 0, size.W, size.H); R.render(s.scene, s.cam);
    if (small) { // 角落的近照，例如保齡球瓶
      const y = size.H - small.y - small.h; R.setScissorTest(true); R.setScissor(small.x, y, small.w, small.h); R.setViewport(small.x, y, small.w, small.h);
      s.close.aspect = small.w / small.h; s.close.updateProjectionMatrix(); R.render(s.scene, s.close); R.setScissorTest(false);
    }
  };
  s.toScreen = (v) => { const p = v.clone().project(s.cam); return { x: (p.x + 1) / 2 * size.W, y: (1 - p.y) / 2 * size.H }; };
  // 遠的球畫大一點，長輩才看得清楚
  s.showBall = (p, r = s.ballR) => { s.ball.visible = !!p; if (!p) return; s.ball.position.copy(p); if (r) s.ball.scale.setScalar(Math.max(r, s.eye.distanceTo(p) * .0062)); };
  return (made[kind] = s);
}
