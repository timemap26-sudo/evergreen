// 用麥克風聽客人念真言，念完一次就通知一次
import { counter } from './mantra.js';

let worker = null, loading = null;
function engine() {
  return loading ||= new Promise((ok, no) => {
    worker = new Worker(new URL('./listen-worker.js', import.meta.url));
    worker.onmessage = ({ data }) => { if (data.ready) ok(worker); else if (data.error) no(new Error(data.error)); };
    worker.onerror = () => no(new Error('worker'));
  }).catch(e => { worker?.terminate(); worker = loading = null; throw e; });
}
const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* 舊版沒有 */ } };

// 要在按鈕裡直接呼叫。onLevel 收到 0～1 的音量；onEnd 是麥克風被系統收走。回傳停止的函式。
// 失敗會丟出 'mic'（不能用麥克風）或 'load'（下載不到辨識檔）
export async function listen({ onCount, onLevel, onEnd }) {
  let stream = null, ac = null, over = false;
  const stop = () => {
    if (over) return; over = true;
    if (worker) worker.onmessage = null;
    stream?.getTracks().forEach(t => { t.onended = null; t.stop(); });
    ac?.close().catch(() => {}); session('playback');
  };
  const loaded = engine(); loaded.catch(() => {}); // 邊等客人允許麥克風，邊下載
  try {
    session('play-and-record');
    ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    await ac.audioWorklet.addModule(new URL('./mic-worklet.js', import.meta.url));
  } catch (e) { stop(); throw Object.assign(new Error('mic'), { cause: e }); }
  // 辨識還沒準備好就先念的，留著等一下補算
  const count = counter(onCount), mic = new AudioWorkletNode(ac, 'mic'), mute = ac.createGain();
  let w = null, early = [];
  const send = (sound) => w.postMessage({ sound, rate: ac.sampleRate }, [sound.buffer]);
  mic.port.onmessage = ({ data }) => {
    if (over) return;
    let sum = 0; for (const v of data) sum += v * v;
    onLevel(Math.min(1, Math.sqrt(sum / data.length) * 9));
    if (w) send(data); else if (early.push(data) > 300) early.shift();
  };
  mute.gain.value = 0; ac.createMediaStreamSource(stream).connect(mic).connect(mute).connect(ac.destination);
  stream.getTracks().forEach(t => { t.onended = () => { stop(); onEnd(); }; });

  let ready;
  try { ready = await loaded; } catch (e) { stop(); throw Object.assign(new Error('load'), { cause: e }); }
  if (over) return stop;
  ready.onmessage = ({ data }) => { if (!over) data.heard?.forEach(k => count(k, data.time)); };
  ready.postMessage({ begin: true }); w = ready; early.forEach(send); early = [];
  return stop;
}
