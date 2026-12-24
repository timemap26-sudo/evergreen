// 線上就能做的服務，全部免費：拜拜、念經、禱告、求籤、每日問候。
// 內容都在這台裝置上播放，不會記下或傳出客人選了什麼。
import { read, say, hush, sfx, music, unlockAudio, share, pickNot } from './kit.js';
import { t, tr } from './i18n.js';

const screen = document.querySelector('#screen');
const $ = (s) => screen.querySelector(s);
// 切到別的 App 時先停住，回來再繼續
const wait = async (ms) => { do await new Promise(r => setTimeout(r, ms)); while (document.hidden); };

// ---------- 內容 ----------
const WHO = {
  自己: ['願我身體健康，吃得好，睡得好。', '願我心裡平靜，每天都有開心的事。'],
  家人: ['願我的家人平安健康，出門順利。', '願一家人和和氣氣，常常相聚。'],
  朋友: ['願我的朋友身體健康，事事順心。', '願我們常常見面，有說有笑。'],
  想念的人: ['願我想念的人，平安自在。', '願這份想念化成溫暖，留在我心裡。'],
};
const GODS = {
  佛祖: '南無本師釋迦牟尼佛。', 觀音: '南無觀世音菩薩。', 媽祖: '天上聖母媽祖娘娘在上。', 土地公: '福德正神土地公在上。',
};
const CHANTS = ['南無阿彌陀佛', '南無觀世音菩薩'];
const ROUNDS = 12;
const DEDICATE = ['願以此功德，莊嚴佛淨土。', '上報四重恩，下濟三途苦。'];
const LOTS = [ // [籤詩上句, 下句, 白話]
  ['春風吹過滿園花', '好事慢慢到你家', '好事不用急。今天先打通電話，跟想念的人聊聊天。'],
  ['雲散月明照大地', '放寬心來好福氣', '煩惱先放一邊。今晚早點休息，睡飽精神就好。'],
  ['小小樹苗慢慢長', '每天一點就健康', '每天動一點就好。今天站起來走一走，記得多喝水。'],
  ['一壺好茶等人來', '笑口常開福自在', '朋友就是福氣。找個人喝杯茶，說說笑話。'],
  ['船到橋頭自然直', '平平安安過一日', '事情會有辦法。一個人想不通，就跟家人商量。'],
  ['老樹開花香滿庭', '你的經驗值千金', '您懂的事很多。今天教晚輩一件拿手的事。'],
  ['雨過天青見彩虹', '心情輕鬆萬事通', '難過的事會過去。看看窗外，深深吸一口氣。'],
  ['燈火一盞暖人心', '一句關心勝黃金', '您的關心很重要。今天對身邊的人說聲謝謝。'],
  ['青山綠水好風光', '出門走走心開朗', '天氣好就出去走走。請穿好走的鞋，慢慢走。'],
  ['細水長流日子甜', '知足常樂似神仙', '平凡的日子最好。今天吃一樣自己喜歡的東西。'],
];
const MOODS = {
  很好: ['😊', '太好了，聽您這麼說，我也很開心。', '把好心情分給別人，打通電話給朋友吧。'],
  有點累: ['😌', '辛苦了，先坐下來，喝口溫開水。', '閉上眼睛，慢慢吸氣，再慢慢吐氣。累了就早點休息。'],
  有點想家人: ['🥹', '想念家人，是因為心裡有愛。', '現在就打通電話給他們吧，他們聽到您的聲音，一定很高興。'],
  身體不舒服: ['🤒', '請先坐下來休息，也告訴身邊的人。', '如果胸口痛、喘不過氣，或手腳突然沒力，請馬上打 119。'],
};

// ---------- 共用畫面 ----------
let my = 0;
const leave = (fn) => () => { my++; hush(); music(false); fn(); };
function show(html) { my++; hush(); screen.innerHTML = html; screen.scrollTop = 0; scrollTo(0, 0); }
const head = (title, back) => `<header class="shead"><button class="pill" id="back">${t(back)}</button><h1>${t(title)}</h1><span class="free">${t('免費')}</span></header>`;

// 選一個就往下走
function choose({ title, ask, options, back, then, first = false }) {
  show(`<div class="shop bless-menu">${head(title, first ? '回去' : '上一步')}<h2>${t(ask)}</h2>
    <section class="goods" style="--c:#9a4a5e;--n:${options.length}">${options.map(([k, art, sub]) => `<button class="good" data-k="${k}"><span class="art" aria-hidden="true">${art}</span><span><b>${t(k)}</b>${sub ? `<em>${t(sub)}</em>` : ''}</span></button>`).join('')}</section></div>`);
  $('.goods').classList.toggle('four', options.length === 4);
  $('#back').onclick = leave(back);
  screen.querySelectorAll('.good').forEach(b => { b.onclick = () => { unlockAudio(); then(b.dataset.k); }; });
  say(ask);
}

// ---------- 場景 ----------
const glow = (x, y, r) => `<circle class="glow" cx="${x}" cy="${y}" r="${r}" fill="url(#gl)"/>`;
const flame = (x, y, s = 1) => `<g class="fire" transform="translate(${x} ${y}) scale(${s})">${glow(0, -14, 46)}<path class="flame" d="M0 0C-13-4-12-19 0-38C12-19 13-4 0 0z" fill="#ffb52e"/><path class="flame" d="M0-1C-6-4-6-12 0-22C6-12 6-4 0-1z" fill="#fff3c4"/></g>`;
const candle = (x, y, h, s = 1) => `<rect x="${x - 11 * s}" y="${y - h}" width="${22 * s}" height="${h}" rx="4" fill="url(#wax)"/><path d="M${x} ${y - h}v-8" stroke="#4a3626" stroke-width="3"/>${flame(x, y - h - 6, s)}`;
const DEFS = `<defs><radialGradient id="gl"><stop offset="0" stop-color="#ffd782" stop-opacity=".85"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient>
  <linearGradient id="wax" x2="1"><stop offset="0" stop-color="#f7ead0"/><stop offset=".5" stop-color="#fffaf0"/><stop offset="1" stop-color="#dcc6a0"/></linearGradient>
  <linearGradient id="gold" y2="1" x2="0"><stop offset="0" stop-color="#ffe39a"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#9a6a1e"/></linearGradient>
  <linearGradient id="wood" y2="1" x2="0"><stop offset="0" stop-color="#8a3b24"/><stop offset="1" stop-color="#4c1c12"/></linearGradient>
  <linearGradient id="glass" y2="1" x2="0"><stop offset="0" stop-color="#7fb6e6"/><stop offset=".5" stop-color="#f3c25b"/><stop offset="1" stop-color="#c9573f"/></linearGradient></defs>`;
const svg = (inner) => `<svg class="scene" viewBox="0 0 400 420" aria-hidden="true">${DEFS}${inner}</svg>`;
const lotus = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#c96a84" stroke-width="1.5">${[-62, -36, 36, 62, -16, 16, 0].map(a => `<path d="M0 0C-17-14-14-40 0-54C14-40 17-14 0 0z" fill="${Math.abs(a) > 40 ? '#e793a9' : '#f9c3d0'}" transform="rotate(${a})"/>`).join('')}</g>`;
function temple(name) {
  const cjk = [...name], size = cjk.length > 2 ? 40 : 50;
  return svg(`<path d="M40 420V120Q200-30 360 120V420z" fill="#5d1f1a"/><path d="M62 420V130Q200 0 338 130V420z" fill="#7a2a20"/>
    ${glow(200, 170, 150)}<circle cx="200" cy="160" r="92" fill="none" stroke="url(#gold)" stroke-width="5" opacity=".8"/>
    <rect x="152" y="82" width="96" height="172" rx="14" fill="url(#gold)"/><rect x="161" y="91" width="78" height="154" rx="9" fill="#8f1f1a"/>
    ${cjk.map((c, i) => `<text x="200" y="${168 + (i - (cjk.length - 1) / 2) * (size + 4)}" font-size="${size}" font-weight="800" fill="#ffe39a" text-anchor="middle" dominant-baseline="central">${c}</text>`).join('')}
    <path d="M128 268h144l12 18H116z" fill="url(#gold)"/>${lotus(96, 300, .8)}${lotus(304, 300, .8)}
    <rect x="20" y="300" width="360" height="26" rx="6" fill="url(#gold)"/><rect x="32" y="326" width="336" height="94" fill="url(#wood)"/>
    ${candle(58, 300, 62)}${candle(342, 300, 62)}
    <g class="incense">${[-13, 0, 13].map(d => `<path d="M${200 + d * .5} 330L${200 + d * 1.5} 236" stroke="#c98b4a" stroke-width="4" stroke-linecap="round"/><circle class="ember" cx="${200 + d * 1.5}" cy="235" r="4.5"/>`).join('')}</g>
    ${[-20, 0, 20].map((d, i) => `<path class="smoke s${i}" d="M${200 + d} 230c-16-26 16-44 0-70s14-40 0-66" />`).join('')}
    <path d="M146 326h108q4 46-22 58h-64q-26-12-22-58z" fill="url(#gold)"/><path d="M138 322h124v12H138z" fill="#ffe39a"/><path d="M166 384l-8 22M234 384l8 22" stroke="#9a6a1e" stroke-width="10" stroke-linecap="round"/>`);
}
const chapel = () => svg(`<rect width="400" height="420" rx="30" fill="#2b2f4a"/><path d="M110 300V130Q200 0 290 130V300z" fill="#171a2e"/><path d="M122 294V134Q200 20 278 134V294z" fill="url(#glass)" opacity=".92"/>
  <path d="M200 62V294M122 150H278M122 222H278M160 88V294M240 88V294" stroke="#171a2e" stroke-width="4"/>${glow(200, 160, 130)}<path d="M200 100V230M160 142H240" stroke="#fffaf0" stroke-width="15" stroke-linecap="round"/>
  <rect x="24" y="352" width="352" height="22" rx="6" fill="#b98452"/><rect x="40" y="374" width="320" height="46" fill="#7d5230"/>
  ${candle(84, 352, 92)}${candle(140, 352, 60)}${candle(260, 352, 60)}${candle(316, 352, 92)}<path d="M152 346q48-20 48 0q0-20 48 0v-18q-48-18-48 0q0-18-48 0z" fill="#fffaf0" stroke="#b98452" stroke-width="3"/>`);
const beads = () => svg(`${glow(200, 200, 190)}${lotus(200, 248, 1.7)}${Array.from({ length: ROUNDS }, (_, i) => { const a = (i / ROUNDS - .25) * Math.PI * 2; return `<circle class="bead" cx="${(200 + Math.cos(a) * 150).toFixed(1)}" cy="${(200 + Math.sin(a) * 150).toFixed(1)}" r="27"/>`; }).join('')}
  <path d="M200 377v18" stroke="#c9573f" stroke-width="5"/><path d="M190 395h20l5 24h-30z" fill="#c9573f"/>`);
const tube = () => svg(`${glow(200, 190, 180)}<g class="tube">${[-52, -34, -17, 0, 17, 34, 52].map((d, i) => `<rect x="${193 + d}" y="${60 + (i * 37 % 34)}" width="14" height="200" rx="5" fill="#e8c88f" stroke="#a97b3c" stroke-width="2" transform="rotate(${d * .16} 200 300)"/><rect x="${193 + d}" y="${60 + (i * 37 % 34)}" width="14" height="24" rx="5" fill="#c9472f" transform="rotate(${d * .16} 200 300)"/>`).join('')}
  <path d="M122 180h156l-12 196q-66 20-132 0z" fill="url(#wood)"/><path d="M122 180h156l-2 18H124z" fill="url(#gold)"/><path d="M130 340h140l-2 16H132z" fill="url(#gold)"/><circle cx="200" cy="266" r="40" fill="#c9472f" stroke="url(#gold)" stroke-width="5"/><text x="200" y="268" font-size="44" font-weight="800" fill="#ffe39a" text-anchor="middle" dominant-baseline="central">福</text></g>`);

// ---------- 祈福：點亮 → 一句一句念 → 結束 ----------
function ritual({ title, scene, light, bell, lines, chant, done, note, again, back }) {
  show(`<div class="bless">${`<button class="pill" id="back">${t('結束')}</button>`}<button class="altar" id="light" aria-label="${t(light)}">${scene}</button>
    <section aria-live="polite"><p class="step">${t(title)}</p><p class="line">${t(light)}</p><p class="count"></p><div class="row"><button class="big" id="go">${t('開始')}</button></div></section></div>`);
  const token = my, on = () => token === my, box = $('.bless'), line = $('.line');
  $('#back').onclick = leave(back);
  say(light);
  const put = async (s) => {
    line.classList.remove('in'); void line.offsetWidth; line.textContent = t(s); line.classList.add('in');
    await read(s); if (on()) await wait(750);
  };
  let started = false;
  const start = async () => {
    if (started) return; started = true;
    unlockAudio(); hush(); $('#light').disabled = true; $('.row').hidden = true; box.classList.add('lit'); line.textContent = '';
    music(true); bell(); await wait(2300);
    if (chant) for (let i = 0; i < ROUNDS && on(); i++) {
      if (i) sfx.wood();
      $('.count').textContent = `${i + 1} / ${ROUNDS}`;
      screen.querySelectorAll('.bead')[i]?.classList.add('on');
      if (line.textContent !== t(chant)) line.textContent = t(chant);
      await wait(260); if (on()) await read(chant);
      if (on()) await wait(900); // 留時間讓客人一起念
    }
    if (on()) $('.count').textContent = '';
    for (const s of lines) { if (!on()) return; await put(s); }
    if (!on()) return;
    bell(); await wait(1500); if (!on()) return;
    music(false);
    $('.step').textContent = t(done); line.classList.remove('in');
    $('.count').textContent = t(note);
    $('.row').hidden = false;
    $('.row').innerHTML = `<button class="big alt" id="send">${t('傳祝福給家人')}</button><button class="big" id="again">${t('再做一次')}</button>`;
    $('#again').onclick = again;
    $('#send').onclick = e => share(t('我剛剛為您祈福，祝您平安健康，天天開心。'), e.currentTarget);
    say(note);
  };
  $('#go').onclick = $('#light').onclick = start;
}
const whoMenu = (title, back, then) => choose({ title, ask: '想為誰祈福？', back, then, options: [['自己', '😊'], ['家人', '👨‍👩‍👧'], ['朋友', '🤝'], ['想念的人', '🕊️']] });

const RUN = {
  worship(back, first) {
    const gods = () => choose({ title: '線上拜拜', ask: '今天想拜哪一位？', first, back, options: [['佛祖', '🪷'], ['觀音', '🙏'], ['媽祖', '🌊'], ['土地公', '🏮']], then: who });
    const who = (god) => whoMenu('線上拜拜', gods, w => go(god, w));
    const go = (god, w) => ritual({ title: '線上拜拜', scene: temple(god), light: '按一下，點三炷香', bell: sfx.bell, lines: [GODS[god], '今天誠心向您請安。', ...WHO[w], '感謝您的保佑。'], done: '拜好了', note: '心誠就好，祝您平安喜樂。', again: () => go(god, w), back });
    gods();
  },
  chant(back, first) {
    const pickOne = () => choose({ title: '線上念經', ask: '今天想念哪一句？', first, back, options: [[CHANTS[0], '🪷', '一共十二遍'], [CHANTS[1], '🙏', '一共十二遍']], then: go });
    const go = (c) => ritual({ title: '線上念經', scene: beads(), light: '跟著聲音，一起慢慢念', bell: sfx.bell, chant: c, lines: DEDICATE, done: '念好了', note: '辛苦了，喝口水，心裡靜一靜。', again: () => go(c), back });
    pickOne();
  },
  pray(back, first) {
    const who = () => choose({ title: '線上禱告', ask: '想為誰禱告？', first, back, options: [['自己', '😊'], ['家人', '👨‍👩‍👧'], ['朋友', '🤝'], ['想念的人', '🕊️']], then: go });
    const go = (w) => ritual({ title: '線上禱告', scene: chapel(), light: '按一下，點亮蠟燭', bell: sfx.chapel, lines: ['親愛的天父，謝謝您今天的陪伴。', ...WHO[w], '求您賜下平安，安慰我們的心。', '奉主耶穌的名禱告，阿們。'], done: '禱告好了', note: '願平安常常與您同在。', again: () => go(w), back });
    who();
  },
  lot(back) {
    let last;
    const go = () => {
      show(`<div class="bless lots"><button class="pill" id="back">${t('結束')}</button><button class="altar" id="light" aria-label="${t('按一下籤筒，抽一支籤')}">${tube()}</button>
        <section aria-live="polite"><p class="step">${t('線上求籤')}</p><p class="line">${t('心裡想一件事，再按一下籤筒')}</p><p class="count">${t('籤詩參考就好，求籤不用錢。')}</p><div class="row"><button class="big" id="go">${t('抽一支籤')}</button></div></section></div>`);
      const token = my; let started = false;
      $('#back').onclick = leave(back); say('心裡想一件事，再按一下籤筒');
      $('#go').onclick = $('#light').onclick = async () => {
        if (started) return; started = true;
        unlockAudio(); hush(); $('#light').disabled = true; $('.row').hidden = true; $('.bless').classList.add('lit', 'shaking'); sfx.shake(); await wait(1600);
        if (token !== my) return;
        $('.bless').classList.remove('shaking'); sfx.bell();
        const lot = last = pickNot(LOTS, last), [a, b, plain] = lot;
        $('.bless section').innerHTML = `<div class="paper"><small>${tr`第 ${LOTS.indexOf(lot) + 1} 籤`}</small><p>${t(a)}</p><p>${t(b)}</p></div><p class="plain">${t(plain)}</p>
          <div class="row"><button class="big alt" id="send">${t('傳給家人看')}</button><button class="big" id="again">${t('再抽一次')}</button></div>`;
        $('#again').onclick = go;
        $('#send').onclick = e => share([a, b, plain].map(t).join('\n'), e.currentTarget);
        await wait(900); if (token !== my) return;
        for (const s of [a, b, plain]) { if (token !== my) return; await read(s); if (token === my) await wait(450); }
      };
    };
    go();
  },
  greet(back) {
    const h = new Date().getHours(), hi = h < 11 ? '早安' : h < 18 ? '午安' : '晚安';
    choose({ title: '今天的問候', ask: `${hi}，今天覺得怎麼樣？`, first: true, back, options: Object.entries(MOODS).map(([k, [art]]) => [k, art]), then: async (k) => {
      const [art, ...lines] = MOODS[k];
      show(`<div class="shop empty greet"><span class="art" style="--c:#9a4a5e" aria-hidden="true">${art}</span>${lines.map(s => `<p>${t(s)}</p>`).join('')}<div class="row"><button class="big alt" id="back">${t('回去')}</button><button class="big" id="bless">${t('線上祈福')}</button></div></div>`);
      const token = my;
      $('#back').onclick = leave(back); $('#bless').onclick = leave(() => openOnline('', back));
      for (const s of lines) { if (token !== my) return; await read(s); if (token === my) await wait(350); }
    } });
  },
};
const MENU = { 拜拜: ['🙏', 'worship'], 念經: ['📿', 'chant'], 禱告: ['⛪', 'pray'], 求籤: ['🔮', 'lot'] };

// kind 空白就先選要做什麼
export function openOnline(kind, back) {
  if (kind) return RUN[kind](back, true);
  const menu = () => choose({ title: '線上祈福', ask: '想做什麼？在這裡就能做，不用錢。', first: true, back, options: Object.entries(MENU).map(([k, [art]]) => [k, art]), then: k => RUN[MENU[k][1]](menu, true) });
  menu();
}
