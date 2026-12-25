// 觀音像：自己畫的白衣觀音，坐在蓮花座上，右手結印，左手捧淨瓶
const both = (inner) => `<g>${inner}</g><g transform="matrix(-1 0 0 1 400 0)">${inner}</g>`;
const petal = (x, y, a, w, h, fill) => `<path d="M0 0C${-w} ${-h * .22} ${-w * .85} ${-h * .72} 0 ${-h}C${w * .85} ${-h * .72} ${w} ${-h * .22} 0 0z" fill="url(#${fill})" stroke="#c4708a" stroke-width="1.2" transform="translate(${x} ${y}) rotate(${a})"/>`;
const row = (n, y, rx, ry, spread, w, h, fill) => Array.from({ length: n }, (_, i) => (i / (n - 1) - .5) * 2)
  .sort((a, b) => Math.abs(b) - Math.abs(a)).map(k => petal(200 + rx * Math.sin(k * 1.45), y - ry * (1 - Math.cos(k * 1.45)), k * spread, w, h, fill)).join('');

const DEFS = `<defs>
  <linearGradient id="g-robe" x2="0" y2="1"><stop offset="0" stop-color="#fffefb"/><stop offset=".55" stop-color="#f3eee6"/><stop offset="1" stop-color="#d8cfc4"/></linearGradient>
  <linearGradient id="g-side" x2="1"><stop offset="0" stop-color="#cfc5ba"/><stop offset=".45" stop-color="#f6f1ea"/><stop offset="1" stop-color="#fffefb"/></linearGradient>
  <linearGradient id="g-in" x2="0" y2="1"><stop offset="0" stop-color="#cdbfb2"/><stop offset="1" stop-color="#b3a496"/></linearGradient>
  <radialGradient id="g-skin" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#fff3e6"/><stop offset=".7" stop-color="#fbe2cd"/><stop offset="1" stop-color="#e9c3a8"/></radialGradient>
  <linearGradient id="g-gold" x2="0" y2="1"><stop offset="0" stop-color="#ffeeb4"/><stop offset=".5" stop-color="#e0ac46"/><stop offset="1" stop-color="#a8752a"/></linearGradient>
  <radialGradient id="g-halo"><stop offset="0" stop-color="#fff6d8"/><stop offset=".62" stop-color="#ffdf94" stop-opacity=".85"/><stop offset="1" stop-color="#f0b54a" stop-opacity=".35"/></radialGradient>
  <linearGradient id="g-petal" x2="0" y2="1"><stop offset="0" stop-color="#f093ad"/><stop offset=".55" stop-color="#fbd0da"/><stop offset="1" stop-color="#fff3f2"/></linearGradient>
  <linearGradient id="g-petal2" x2="0" y2="1"><stop offset="0" stop-color="#d9708e"/><stop offset="1" stop-color="#f3b3c3"/></linearGradient>
  <linearGradient id="g-jade" x2="1"><stop offset="0" stop-color="#7fb7a0"/><stop offset=".4" stop-color="#dff3e8"/><stop offset="1" stop-color="#5f9c85"/></linearGradient></defs>`;

const fold = (d, w = 1.6) => `<path d="${d}" fill="none" stroke="#b9ab9c" stroke-width="${w}" stroke-linecap="round"/>`;
const gold = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="url(#g-gold)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const GUANYIN = `${DEFS}
  <circle cx="200" cy="112" r="74" fill="url(#g-halo)"/><circle cx="200" cy="112" r="74" fill="none" stroke="url(#g-gold)" stroke-width="4"/><circle cx="200" cy="112" r="66" fill="none" stroke="#fff6d8" stroke-width="1.4" opacity=".8"/>
  ${row(12, 374, 128, 40, 58, 27, 62, 'g-petal2')}
  <ellipse cx="200" cy="322" rx="126" ry="20" fill="#e9a9ba"/>
  ${both(`<path d="M200 46C172 46 158 66 156 94C154 124 146 142 128 160C108 182 100 226 92 292C120 306 160 306 200 304z" fill="url(#g-side)"/>
    ${fold('M150 140C132 170 122 220 114 284')}${fold('M142 160C130 200 128 240 126 280', 1.2)}`)}
  <path d="M176 142H224L238 176L200 214L162 176z" fill="url(#g-skin)"/>
  <path d="M186 138h28v18q-14 10-28 0z" fill="#ecc7ab"/>
  <path d="M200 206L160 166C146 176 142 200 140 232L136 284H264L260 232C258 200 254 176 240 166z" fill="url(#g-robe)"/>
  <path d="M160 166L200 206L240 166" fill="none" stroke="url(#g-gold)" stroke-width="4" stroke-linejoin="round"/>
  ${gold('M170 160Q200 194 230 160', 2.6)}${[[178, 169.5], [189, 175.5], [211, 175.5], [222, 169.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="url(#g-gold)"/>`).join('')}<path d="M200 176l6 8-6 9-6-9z" fill="#c9473a" stroke="url(#g-gold)" stroke-width="2"/>
  <path d="M200 252C152 250 92 268 70 298C60 314 78 328 110 328C150 330 176 322 200 318C224 322 250 330 290 328C322 328 340 314 330 298C308 268 248 250 200 252z" fill="url(#g-robe)"/>
  <path d="M176 262Q200 256 224 262L232 326Q200 340 168 326z" fill="url(#g-robe)"/>
  ${both(`${fold('M174 270C140 272 104 286 84 306')}${fold('M172 286C146 290 118 300 100 316')}${fold('M170 304C154 308 140 314 128 322', 1.3)}${gold('M71 300C62 315 80 327 110 327C146 328 160 325 170 322', 2.6)}`)}
  ${fold('M190 268Q186 298 188 326', 1.3)}${fold('M210 268Q214 298 212 326', 1.3)}${fold('M200 264V330', 1.1)}${gold('M168 326Q200 340 232 326', 2.6)}
  <path d="M246 178C268 190 284 222 286 256C286 274 270 284 250 280L242 246C246 228 244 200 246 178z" fill="url(#g-robe)"/>${fold('M262 204C268 226 268 246 256 262')}${fold('M252 206C256 226 254 240 246 252', 1.2)}
  <path d="M154 178C132 190 118 220 116 250C116 268 130 274 146 266C160 258 168 246 172 232L156 220C152 226 150 228 148 226C150 208 152 194 154 178z" fill="url(#g-robe)"/>${fold('M140 204C130 226 128 244 134 258')}${fold('M148 226C146 240 142 250 136 258', 1.2)}
  <path d="M156 220L172 232C170 240 166 247 162 252C158 242 154 232 156 220z" fill="url(#g-in)"/>${gold('M156 220L172 232', 3)}
  <g fill="url(#g-skin)" stroke="#c99a7d" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round">
    <path d="M158 222C158 212 160 206 162 200L161 180C161 176 166 176 166.5 180L168 194L168 174C168 170 173.5 170 173.5 174L174 194L176 177C176.5 173 181.5 174 181 178L179 197L183 187C185 184 189 186 188 190C186 200 184 208 180 214C176 221 174 226 172 232z"/>
    <path d="M180 212C184 206 190 202 193 200C196 199 198 202 196 204C191 209 187 216 181 221" />
  </g>
  <g transform="translate(224 264)"><path d="M1-46C0-64 10-82 26-90M1-46C-1-62-8-74-16-80M1-46C2-66 2-80 6-96" fill="none" stroke="#4f8a57" stroke-width="2.2" stroke-linecap="round"/>
    ${[[8, -70, 40], [15, -80, 60], [24, -89, 75], [13, -72, 95], [3, -76, -10], [5, -90, 20], [-1, -84, -35], [-6, -68, -40], [-13, -77, -60], [4, -62, 50]].map(([x, y, a]) => `<path d="M0 0Q-4-7 0-15Q4-7 0 0z" fill="#79b56f" stroke="#4f8a57" stroke-width=".7" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')}
    <path d="M-6-48H8L6-40C6-34 15-28 15-14C15-4 9 2 1 2S-13-4-13-14C-13-28-4-34-4-40z" fill="url(#g-jade)" stroke="#4d846f" stroke-width="1.2"/><path d="M-7-49H9M-11-24H13" stroke="url(#g-gold)" stroke-width="3" stroke-linecap="round"/></g>
  <g transform="matrix(-1 0 0 1 432 2)" fill="url(#g-skin)" stroke="#c99a7d" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"><path d="M182 260C190 254 204 252 214 254L240 251C246 251 247 257 242 258L228 261L241 262C246 263 245 268 241 268L228 268L237 270C241 271 240 275 236 275L212 274C200 275 188 274 182 270z"/></g>
  <path d="M242 246C250 252 254 262 250 274" fill="none" stroke="url(#g-gold)" stroke-width="3" stroke-linecap="round"/>
  <path d="M170 82C164 60 178 44 200 44S236 60 230 82L228 110H172z" fill="#2b2430"/>
  ${both('<path d="M171 104C165 102 164 112 167 122C168 130 172 134 174 130z" fill="#f2cdb2" stroke="#c99a7d" stroke-width="1"/><circle cx="170.5" cy="134" r="3" fill="url(#g-gold)"/>')}
  <path d="M171 96C171 74 184 68 200 68S229 74 229 96C229 122 216 145 200 145S171 122 171 96z" fill="url(#g-skin)"/>
  <path d="M170 100C170 74 182 64 200 64S230 74 230 100C226 88 216 80 200 76C184 80 174 88 170 100z" fill="#2b2430"/>
  <circle cx="200" cy="90" r="2.6" fill="#c9473a"/>
  ${both('<path d="M178 100Q185 94.5 194 98.5" fill="none" stroke="#5a4238" stroke-width="1.7" stroke-linecap="round"/><path d="M179.5 108.5Q186.5 113.5 194 109.5" fill="none" stroke="#3f2d28" stroke-width="2" stroke-linecap="round"/><path d="M180.5 105.5Q187 103 193.5 106.5" fill="none" stroke="#d2a48a" stroke-width="1"/><ellipse cx="181" cy="122" rx="6" ry="4" fill="#f0a08f" opacity=".32"/>')}
  <path d="M198 101C198 110 196 116 195 119.5Q200 123.5 205 119.5" fill="none" stroke="#cf9d82" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M192.5 129.5Q196.5 126.8 200 128.3Q203.5 126.8 207.5 129.5Q200 136 192.5 129.5z" fill="#cc5f57"/><path d="M191.5 129.3Q200 132.5 208.5 129.3" fill="none" stroke="#9b3e3a" stroke-width="1" stroke-linecap="round"/>
  ${both('<path d="M200 34C176 36 158 56 157 92C156 118 150 138 136 156C146 162 156 164 162 166C168 150 170 130 169 104C169 82 180 66 200 60z" fill="url(#g-robe)"/><path d="M200 60C180 66 169 82 169 104C170 130 168 150 162 166" fill="none" stroke="url(#g-gold)" stroke-width="2.6"/>' + fold('M190 42C172 52 164 72 164 98C163 122 158 142 148 158', 1.3))}
  <path d="M172 76C178 62 188 58 200 58S222 62 228 76L222 70L217 52L209 62L200 36L191 62L183 52L178 70z" fill="url(#g-gold)" stroke="#96661f" stroke-width="1" stroke-linejoin="round"/>
  <circle cx="200" cy="56" r="4.5" fill="#c9473a" stroke="#ffeeb4" stroke-width="1.2"/><circle cx="184" cy="65" r="2.2" fill="#4fa58a"/><circle cx="216" cy="65" r="2.2" fill="#4fa58a"/>
  ${row(11, 388, 124, 38, 58, 27, 60, 'g-petal')}`;
