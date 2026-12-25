// 從聽到的一串音裡，數出念了幾次「唵嘛呢叭咪吽」。
// 每個人念的音不太一樣（嗡/唵、叭/杯/貝、咪/美、吽/轟/哄），所以只比對大概的音，也容許漏一兩個字。
const TONES = { ā: 'a', á: 'a', ǎ: 'a', à: 'a', ē: 'e', é: 'e', ě: 'e', è: 'e', ī: 'i', í: 'i', ǐ: 'i', ì: 'i', ō: 'o', ó: 'o', ǒ: 'o', ò: 'o', ū: 'u', ú: 'u', ǔ: 'u', ù: 'u', ǖ: 'v', ǘ: 'v', ǚ: 'v', ǜ: 'v', ü: 'v' };
const plain = (s) => [...s].map(c => TONES[c] || c).join('');
const INITIAL = /^(zh|ch|sh|[bpmfdtnlgkhjqxzcsryw])$/;

// 第 2 到第 6 個字：嘛 呢 叭 咪 吽。第 1 個字變化最多，不拿來比
const STRICT = [
  /^m(a|ai|an|ang|en|o|ei)$/,
  /^([nly](i|in|ing|e)|de|di)$/,
  /^[bp](ei|a|ai|an|ang|en|ie|i|ian|o)$/,
  /^[mnlyb](i|ei|in|ing|ie|e)$/,
  /^([hf](ong|e|un|uang|ou|ang|eng|en|uo|u|o)|w[ae]ng)$/,
];
// 剛剛才數到，表示客人正在念：旁邊吵或聲音小，聽得比較模糊也算
const LOOSE = [
  /^[mnwl](a|ai|an|ang|en|e|o|ei|uan)$/,
  /^([nlyjd](i|in|ing|e))$/,
  /^[bpdwl](ei|a|ai|an|ang|en|ie|i|ian|o)$/,
  /^[mnlybdj](i|ei|in|ing|ie|e|v|u)$/,
  /^([hfgk](ong|e|un|uang|ou|ang|eng|en|uo|u|o)|w[ae]ng)$/,
];
const LONGEST = 7, CHANTING = 8; // 秒

export function counter(onCount) {
  let first = '', at = -1, hit = [], miss = 0, done = false, start = 0, last = -99;
  const reset = () => { at = -1; hit = []; miss = 0; done = false; };
  const syllable = (s, now) => {
    if (at >= 0 && now - start > LONGEST) reset();
    const like = now - last < CHANTING ? LOOSE : STRICT;
    let k = like.findIndex((r, i) => i > at && r.test(s));
    if (at >= 2 && k !== 3 && STRICT[0].test(s)) k = -1; // 又聽到「嘛」，是下一次的開頭
    if (k < 0) {
      const again = like.findIndex(r => r.test(s));
      if (again >= 0 && again <= 2 && at >= 2) { reset(); k = again; } else { if (++miss > 1) reset(); return; }
    }
    if (!hit.length) start = now;
    at = k; hit.push(k); miss = 0;
    // 一定要有「叭」，加上前後至少兩個字，而且念到「咪」或「吽」
    if (!done && hit.includes(2) && k >= 3 && (hit.length >= 4 || (hit.length === 3 && k === 4))) { done = true; last = now; onCount(); }
    if (k === 4) reset();
  };
  // 一次給一個音：聲母或韻母
  return (token, now) => {
    const s = plain(token);
    if (INITIAL.test(s)) { if (first) syllable(first, now); first = s; return; }
    syllable(first + s, now); first = '';
  };
}
