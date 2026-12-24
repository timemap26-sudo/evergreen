// 遊戲畫面共用的畫法
import { t } from './i18n.js';
export const TAU = Math.PI * 2, PINE = '#0f5c46', RED = '#d63a22', BLUE = '#1f5fc4', SUN = '#ffc53d';
const FONT = '"PingFang TC","Noto Sans TC","Noto Sans CJK TC",system-ui,sans-serif';
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function text(g, s, x, y, size, color = '#fff', weight = 800) {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t(s), x, y);
}
export function ring(g, x, y, r, k, color = SUN) {
  g.lineWidth = Math.max(8, r * .16); g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  if (k > 0) { g.strokeStyle = color; g.beginPath(); g.arc(x, y, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, k)); g.stroke(); }
}
export function handDot(g, p, r, color, label) {
  g.globalAlpha = .85; g.fillStyle = color; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill();
  g.globalAlpha = 1; g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
  if (label) text(g, label, p.x, p.y, r * 1.1);
}
