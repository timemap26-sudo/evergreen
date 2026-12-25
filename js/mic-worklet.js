// 把麥克風的聲音每 0.1 秒交出來一次
registerProcessor('mic', class extends AudioWorkletProcessor {
  constructor() { super(); this.all = new Float32Array(Math.round(sampleRate / 10)); this.n = 0; }
  process([input]) {
    const x = input[0]; if (!x) return true;
    for (let i = 0; i < x.length; i++) {
      this.all[this.n++] = x[i];
      if (this.n === this.all.length) { const out = this.all.slice(); this.port.postMessage(out, [out.buffer]); this.n = 0; }
    }
    return true;
  }
});
