// 生活幫手的店家資料與商品。要改價錢、加商品，只要改這個檔案。

// 店家聯絡方式。兩個都空白時，畫面會顯示「即將開放」，不收訂單。
export const SHOP = {
  line: '',   // LINE 官方帳號 ID，例如 '@abc1234x'
  phone: '',  // 訂購電話，例如 '02-1234-5678'
};

// plans：方案 [名稱, 價錢, 週期]。價錢 0 = 免費，null = 由店家報價；週期可以是 '週'、'月' 或不寫
// asks ：要客人選的項目 [名稱, [選項…]]，第一個是預設
// fields：要客人填的資料 { label, type: 'date' | 'time' | 'text', hint }
// online：可以在線上免費做的服務，內容在 online.js；onlineName 是按鈕上的字
// unit ：可以選數量時的單位；不寫就固定是 1
const day = { label: '哪一天', type: 'date' };
const PART = ['時段', ['上午', '下午']];
const WHEEL = ['輪椅', ['沒有輪椅', '有帶輪椅']];
const TRIP = ['單程或來回', ['來回', '單程']];

export const GROUPS = [
  { name: '吃的用的', color: '#a3512f', items: [
    { id: 'meal', name: '營養便當', art: '🍱', desc: '做好送到家，不用自己開伙。', unit: '份',
      plans: [['單次', 120], ['一週 5 天', 575, '週'], ['一週 7 天', 790, '週']],
      asks: [['口味', ['一般', '軟的好咬', '少鹽', '吃素']], ['哪一餐', ['午餐', '晚餐']]], fields: [{ label: '從哪一天開始', type: 'date' }] },
    { id: 'fresh', name: '蔬菜水果箱', art: '🥬', desc: '當季蔬菜和水果，一箱送到家。', unit: '箱',
      plans: [['單次', 450], ['每週一箱', 420, '週']], asks: [['大小', ['1 到 2 人吃', '3 到 4 人吃']]] },
    { id: 'errand', name: '代買日用品', art: '🧺', desc: '米、油、衛生紙太重，幫您買好送來。',
      plans: [['跑腿一趟（東西的錢另計）', 150]], fields: [{ label: '要買什麼', type: 'text', hint: '例如：白米一包、衛生紙一串' }] },
  ] },
  { name: '問候陪伴', color: '#85507a', items: [
    { id: 'call', online: 'greet', onlineName: '聽今天的問候', name: '定期電話問候', art: '☎️', desc: '固定時間打電話來，聊聊天、問問平安。',
      plans: [['每週 1 次', 400, '月'], ['每週 3 次', 1100, '月'], ['每天 1 次', 2400, '月']], asks: [PART] },
    { id: 'visit', name: '到府探望', art: '🏠', desc: '到家裡坐坐，陪您說話、散步。',
      plans: [['單次 1 小時', 500], ['每週 1 次', 1900, '月']], asks: [PART] },
    { id: 'clinic', name: '陪同看醫生', art: '🩺', desc: '陪您掛號、看診、拿藥，再送您回家。',
      plans: [['半天', 1200], ['一整天', 2200]], asks: [WHEEL], fields: [{ label: '哪一家醫院或診所', type: 'text' }, day, { label: '看診時間', type: 'time' }] },
  ] },
  { name: '預約接送', color: '#3a6795', items: [
    { id: 'tour', name: '參觀養老中心', art: '🏡', desc: '先去看看環境、問問費用，再慢慢決定。', unit: '人',
      plans: [['預約參觀', 0]], asks: [PART, ['怎麼去', ['需要接送', '自己去']]],
      fields: [{ label: '想看哪一區或哪一家', type: 'text', hint: '例如：板橋區，還沒決定哪一家' }, day] },
    { id: 'car', name: '專車接送', art: '🚕', desc: '到門口接您，送您到要去的地方。',
      plans: [['依路程報價', null]], asks: [TRIP, WHEEL],
      fields: [{ label: '在哪裡上車', type: 'text' }, { label: '要去哪裡', type: 'text' }, day, { label: '幾點上車', type: 'time' }] },
    { id: 'checkup', name: '健檢接送', art: '🚐', desc: '接您去做健康檢查，做完送您回家。要不要空腹，請先問醫院。',
      plans: [['只要接送', null], ['接送，加專人陪同', null]], asks: [TRIP, WHEEL],
      fields: [{ label: '在哪裡上車', type: 'text' }, { label: '哪一家醫院或診所', type: 'text' }, day, { label: '幾點報到', type: 'time' }] },
  ] },
  // 輔具多半是醫療器材，網路販售有品項和執照限制，所以這裡只收「預約」，不直接賣
  { name: '行動輔具', color: '#2f6b57', items: [
    { id: 'scooter', name: '電動代步車', art: '🛵', desc: '先試乘，坐起來合適再決定要租還是要買。',
      plans: [['預約試乘', 0]], asks: [['想要', ['還沒決定', '用租的', '用買的']], PART], fields: [day] },
    { id: 'walker', name: '助行車', art: '🦯', desc: '走路時可以扶、累了可以坐。先試走看看。',
      plans: [['預約試用', 0]], asks: [PART], fields: [day] },
    { id: 'chair', name: '輪椅', art: '🦽', desc: '請專人量好尺寸，挑一台坐得舒服的。',
      plans: [['預約試坐', 0]], asks: [['想要', ['還沒決定', '用租的', '用買的']], PART], fields: [day] },
  ] },
  { name: '居家安全', color: '#6f5a24', items: [
    { id: 'rail', name: '裝浴室扶手', art: '🛁', desc: '師傅先到家裡看，再告訴您要多少錢。',
      plans: [['到府估價', 0]], asks: [PART], fields: [day] },
    { id: 'mat', name: '浴室止滑墊', art: '🧽', desc: '鋪在浴室地上，洗澡時比較不會滑。', unit: '片', plans: [['一片', 350]] },
    { id: 'clean', name: '居家打掃', art: '🧹', desc: '掃地、拖地、洗浴室，高的地方也幫您擦。',
      plans: [['單次 3 小時', 1500], ['每週 1 次', 5600, '月']], asks: [PART] },
  ] },
  { name: '心靈祈福', color: '#9a4a5e', items: [
    { id: 'worship', online: 'worship', onlineName: '線上拜拜', name: '拜佛拜神', art: '🙏', desc: '陪您去廟裡拜拜。不方便出門，也可以請人代拜。',
      plans: [['陪同參拜，半天', 1200], ['請人代拜', 500]], asks: [['想拜', ['佛祖', '觀音', '媽祖', '土地公', '其他']]], fields: [{ label: '哪一間廟', type: 'text', hint: '例如：龍山寺，或寫「還沒決定」' }, day] },
    { id: 'chant', online: 'chant', onlineName: '線上念經', name: '念經祈福', art: '📿', desc: '用電話一起念，或請人到家裡念。',
      plans: [['電話，30 分鐘', 300], ['到府，1 小時', 1500]], asks: [['為了', ['平安健康', '想念親人', '讓心安靜']], PART], fields: [day] },
    { id: 'pray', online: 'pray', onlineName: '線上禱告', name: '禱告陪伴', art: '⛪', desc: '聽您說說心事，陪您一起禱告。',
      plans: [['電話禱告', 0], ['到府禱告', 0]], asks: [['信仰', ['基督教', '天主教', '其他']], PART], fields: [day] },
    { id: 'fortune', online: 'lot', onlineName: '線上求籤', name: '算命聊聊', art: '🔮', desc: '聊聊運勢和心事，結果參考就好。有人要您花大錢改運，請先問家人。',
      plans: [['電話，30 分鐘', 600], ['到府，1 小時', 1500]], asks: [['想問', ['整體運勢', '家人', '平安順利']], PART], fields: [day] },
  ] },
];
