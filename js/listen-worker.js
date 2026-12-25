// 背景執行的聽寫：收到聲音，回傳聽到的音（聲母、韻母）。全部在這台裝置上算，聲音不存也不傳出去。
const HOME = new URL('../vendor/listen/', self.location.href).href;
let rec = null, stream = null, seen = 0, time = 0;
const ready = (async () => {
  importScripts(HOME + 'sherpa.js', HOME + 'sherpa-onnx-asr.js');
  const names = ['encoder.onnx', 'decoder.onnx', 'joiner.onnx', 'tokens.txt'];
  const get = async (f) => { const r = await fetch(HOME + f); if (!r.ok) throw new Error(`${f} ${r.status}`); return new Uint8Array(await r.arrayBuffer()); };
  const [wasmBinary, ...files] = await Promise.all([get('sherpa.wasm'), ...names.map(get)]);
  const wasm = {}; // createOnlineRecognizer 要用的就是這個物件
  await Module(Object.assign(wasm, { wasmBinary, print() {}, printErr() {} }));
  names.forEach((f, i) => wasm.FS.writeFile('/' + f, files[i]));
  rec = createOnlineRecognizer(wasm, {
    featConfig: { sampleRate: 16000, featureDim: 80 },
    modelConfig: { transducer: { encoder: '/encoder.onnx', decoder: '/decoder.onnx', joiner: '/joiner.onnx' }, tokens: '/tokens.txt', numThreads: 1, provider: 'cpu', debug: 0 },
    decodingMethod: 'greedy_search', enableEndpoint: 1, rule1MinTrailingSilence: 1.2, rule2MinTrailingSilence: 1, rule3MinUtteranceLength: 20,
  });
  postMessage({ ready: true });
})();
ready.catch(e => postMessage({ error: String(e) }));

onmessage = async ({ data }) => {
  await ready;
  if (data.begin) { stream?.free(); stream = rec.createStream(); seen = 0; time = 0; return; }
  if (!stream) return;
  stream.acceptWaveform(data.rate, data.sound); time += data.sound.length / data.rate;
  while (rec.isReady(stream)) rec.decode(stream);
  const tokens = rec.getResult(stream).tokens || [];
  if (tokens.length > seen) { postMessage({ heard: tokens.slice(seen), time }); seen = tokens.length; }
  if (rec.isEndpoint(stream)) { rec.reset(stream); seen = 0; }
};
