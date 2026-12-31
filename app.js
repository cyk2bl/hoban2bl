(() => {
'use strict';
const U = window.UNITS, I = window.INFO, D = U.dongs;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'hoban2bl-home:v1';

/* ---------- 기록 (이 휴대폰에만) ---------- */
const S = Object.assign({ home: null, done: {}, hide: {}, read: {}, mine: [], fix: [], memo: '', noins: false, move: '', pay: '', big: false, tax: {} }, (() => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
})());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { toast('저장하지 못했습니다. 휴대폰 저장 공간을 확인하세요.'); return false; } };
const unitOf = (h) => { if (!h || !D[h.d]) return null; const w = D[h.d].w.find((x) => x.l === h.l); return w && h.f >= w.lo && h.f <= w.hi ? { ...h, w, t: w.t, o: w.o, sun: w.s[h.f - w.lo], ho: h.f * 100 + h.l } : null; };
if (!unitOf(S.home)) S.home = null;
const me = () => unitOf(S.home);

/* 하자 사진은 용량이 커서 따로 저장 */
const db = new Promise((ok) => { try { const q = indexedDB.open('hoban2bl-home', 1); q.onupgradeneeded = () => q.result.createObjectStore('ph'); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch { ok(null); } });
const ph = async (mode, fn) => { const d = await db; if (!d) return null; return new Promise((ok, no) => { const t = d.transaction('ph', mode), r = fn(t.objectStore('ph')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
const phGet = (id) => ph('readonly', (s) => s.get(id)), phPut = (id, v) => ph('readwrite', (s) => s.put(v, id)), phDel = (id) => ph('readwrite', (s) => s.delete(id));

/* ---------- 날짜 ---------- */
const day = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return d; };
const left = (d) => Math.round((d - today()) / 864e5);
const kd = (d) => `${d.getFullYear() === today().getFullYear() ? '' : d.getFullYear() + '년 '}${d.getMonth() + 1}월 ${d.getDate()}일(${'일월화수목금토'[d.getDay()]})`;
const hm = (m) => m < 1 ? '없음' : `${Math.floor(m / 60) ? Math.floor(m / 60) + '시간 ' : ''}${m % 60 ? m % 60 + '분' : ''}`.trim();

/* ---------- 아이콘 ---------- */
const ic = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>`;
const IC = {
  home: ic('<path d="M6 21V4h12v17M3 21h18M9.5 8h1.5M13.5 8H15M9.5 12h1.5M13.5 12H15M10.500 21v-5h3v5"/>'),
  my: ic('<path d="M3.500 4h17v16h-17zM3.500 12H10M13 12h7.500M13 4v5M13 12v8"/>'),
  ready: ic('<path d="M5 3.500h14v17H5zM8.500 9l1.500 1.500L12.500 8M8.500 15l1.500 1.500 2.500-2.500M15 9.500h1.500M15 15.500h1.500"/>'),
  complex: ic('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'),
  curtain: ic('<path d="M3 4h18M5 4c0 7 0 11-1 16h5c1-5 1-9 .500-16M19 4c0 7 0 11 1 16h-5c-1-5-1-9-.500-16"/>'),
  closet: ic('<path d="M4 3h16v16H4zM12 3v16M10 10v3M14 10v3M6 19v2M18 19v2"/>'),
  planner: ic('<path d="M4 12V8.500a2 2 0 012-2h12a2 2 0 012 2V12M2.500 12.500a1.800 1.800 0 013.500 0V15h12v-2.500a1.800 1.800 0 013.500 0V19h-19zM12 6.500V15"/>'),
  haja: ic('<path d="M3 7h4l1.500-2.500h7L17 7h4v12H3zM12 9.500l-1.500 3 3 1-1.500 3"/>'),
  loan: ic('<path d="M5 3h14v18H5zM8 6.500h8v3H8zM8.500 13h.01M12 13h.01M15.500 13h.01M8.500 17h.01M12 17h.01M15.500 17h.01"/>'),
  fix: ic('<path d="M14.500 5.500a4 4 0 00-5 5L4 16l4 4 5.500-5.500a4 4 0 005-5L16 12l-3-1-1-3z"/>'),
  rate: ic('<path d="M4 20V4M4 20h16M8 16l4-5 3 2.500L20 7"/>'),
  price: ic('<path d="M3.500 11.500L12 4l8.500 7.500M5.500 10v10.500h13V10M8.500 12.500l1.700 5 1.800-4 1.800 4 1.700-5"/>'),
  finder: ic('<path d="M5 3.500h9l5 5V20.500H5zM14 3.500v5h5M8.500 13l1.500 1.500 3-3M8.500 17.500h7"/>'),
  first: ic('<path d="M5 5v14M20 12H9M13.500 7.500L9 12l4.500 4.500"/>'), bell: ic('<path d="M4 10v4h3l8 4.500v-13L7 10zM18.500 9.500a3.500 3.500 0 010 5"/>'), file: ic('<path d="M5 3.500h9l5 5V20.500H5zM14 3.500v5h5M12 11.500v5.500M9.500 14.500L12 17l2.500-2.500"/>'),
  back: ic('<path d="M15 5l-7 7 7 7"/>'), plus: ic('<path d="M12 5v14M5 12h14"/>'), swap: ic('<path d="M4 9h15l-4-4M20 15H5l4 4"/>'),
  fair: ic('<path d="M4 10h16v10.500H4zM3 6.500h18V10H3zM12 6.500v14M12 6.500C9 6.500 7.300 5.400 7.300 4.200c0-1.900 3.200-2 4.700 2.300 1.500-4.300 4.700-4.200 4.700-2.300 0 1.200-1.700 2.300-4.700 2.300z"/>'),
  gear: ic('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  share: ic('<path d="M12 15V4M8 7.500L12 4l4 3.500M6 11H4.500v9.500h15V11H18"/>'), cam: ic('<path d="M3 7.500h4L8.500 5h7L17 7.500h4V19H3z"/><circle cx="12" cy="13" r="3.500"/>'),
  gym: ic('<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>'), car: ic('<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2.500M17 16v2.500"/>'), pin: ic('<path d="M12 21c4-5 6-8 6-11a6 6 0 00-12 0c0 3 2 6 6 11z"/><circle cx="12" cy="10" r="2"/>'),
  tel: ic('<path d="M6 3.500h3.500l1.500 4.500-2 1.500a12 12 0 005.500 5.500l1.500-2 4.500 1.500V18a2.500 2.500 0 01-2.500 2.500C10.500 20 4 13.500 3.500 6A2.500 2.500 0 016 3.500z"/>'),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>')
};

/* ---------- 홈 메뉴 그림: 회색 선 + 불이 켜진 듯한 주황 한 곳 ---------- */
const mi = (p) => `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>`, LIT = 'class="lt" stroke="none"';
const MI = {
  joint: mi(`<path ${LIT} d="M12.900 3h2.200v9.900H25v2.200h-9.900V25h-2.200v-9.900H3v-2.200h9.900z"/><path d="M4 4h6.500v6.500H4zM17.500 4H24v6.500h-6.500zM4 17.500h6.500V24H4zM17.500 17.500H24V24h-6.500z"/>`),
  clean: mi(`<path ${LIT} d="M11.300 11l7 6.200c-.6 3-1.800 5.500-3.800 7.300H4c3.200-3 5.700-7.500 7.300-13.500z"/><path d="M23.500 4l-7.700 8.600M10.500 10.300l8.600 7.600M21.500 21v3M20 22.500h3"/><path class="wh" d="M9 24l2.300-3.500M13 24l1.700-3"/>`),
  door: mi(`<rect ${LIT} x="16.300" y="7" width="5" height="14"/><path d="M5 24.500V3.500h18v21M3 24.500h22M14.500 3.500v21M11.700 12.500v4"/>`),
  truck: mi(`<path ${LIT} d="M3 6.500h13.500v12H3z"/><path d="M5.200 19.500H3v-13h13.500v13h-6.300M16.500 10.500H21l4 4.500v4.500h-2.300"/><circle cx="7.700" cy="20" r="2.500"/><circle cx="20.200" cy="20" r="2.500"/><path d="M12 19.500h5.700"/>`),
  tax: mi(`<path d="M19 11.200V4H5v19.500l2.350-1.700 2.300 1.700 2.350-1.700 1.800 1.300M8.500 8.500h7M8.500 12.500h4.500"/><circle ${LIT} cx="19" cy="18.500" r="6"/><path class="wh" d="M15.900 16.500l1.300 4.200L19 17l1.800 3.700 1.300-4.200M15.700 18.400h6.600"/>`),
  loan: mi(`<rect x="6" y="3.500" width="16" height="21" rx="2.200"/><path d="M9.500 7.500h9v3.500h-9zM10 15.200h.01M14 15.200h.01M10 20h.01M14 20h.01" /><rect ${LIT} x="16.400" y="13.600" width="3.300" height="8" rx="1.200"/>`),
  rate: mi(`<path d="M4 24h20M5 9.500h3.600V24M5 24V9.500M11.700 13.500h3.600V24M11.700 24V13.500"/><rect ${LIT} x="18.200" y="17" width="4.600" height="7" rx=".8"/><path d="M17.300 10.800L23 4.200"/><circle cx="17.700" cy="5" r="1.500"/><circle cx="22.600" cy="10" r="1.500"/>`),
  price: mi(`<path ${LIT} d="M7 12.200L14 6.300l7 5.900V23H7z"/><path d="M3.500 13L14 4l10.500 9"/><path class="wh" d="M10 14.200l1.700 5.300L14 14.800l2.300 4.700 1.700-5.300M9.700 16.600h8.600"/>`),
  near: mi(`<path d="M12.800 6.700L10 5.500 4 8v15.500L10 21l8 2.500 6-2.500v-3.500M10 5.500V21M18 23.500V20"/><path ${LIT} d="M19 17.500c-3.800-4-5.400-6.300-5.400-8.800a5.400 5.400 0 0110.800 0c0 2.500-1.600 4.800-5.400 8.800z"/><circle cx="19" cy="8.700" r="1.900" fill="#fff" stroke="none"/>`),
  sun: mi(`<circle ${LIT} cx="20.500" cy="7.500" r="3.600"/><path d="M20.500 1.800v.7M26.200 7.500h-.7M24.500 3.500l-.5.500M24.500 11.500l-.5-.5" class="or"/><path d="M4 13.500L10.500 10l6.500 3.500v9L10.500 26 4 22.500zM4 13.500l6.500 3.500 6.500-3.500M10.500 17v9"/>`),
  curtain: mi(`<rect ${LIT} x="9.500" y="7.500" width="9" height="12.500"/><path d="M3 4.500h22M5 4.500V24h4.500c2-5.500 2.600-12 1.800-19.500M23 4.500V24h-4.500c-2-5.500-2.600-12-1.800-19.500"/>`),
  closet: mi(`<path ${LIT} d="M14 4h9v18h-9z"/><path d="M5 4h18v18H5zM14 4v18M7.500 22v2.500M20.500 22v2.500M11.500 11.500v3.500"/><path class="wh" d="M16.500 11.500v3.500"/>`),
  planner: mi(`<path ${LIT} d="M8 12.500h12V16H8z"/><path d="M7 9V7a2.500 2.500 0 012.500-2.500h9A2.500 2.500 0 0121 7v2M8 12.500h12v-1.200a2.200 2.200 0 014.400 0V17H3.600v-5.700a2.200 2.200 0 014.400 0zM3.500 21h21v4h-21zM8 21v1.700M12 21v1.700M16 21v1.700M20 21v1.700"/>`),
  haja: mi(`<path d="M3.500 8.500h5L10.500 5.500h7l2 3h5V23h-21z"/><circle ${LIT} cx="14" cy="15.500" r="5"/><path class="wh" d="M14.800 11.800l-2 3.400 2.800 1.100-1.700 3"/>`)
};

/* ---------- 우리 동 그림: 실제 층수와 호 순서대로 ---------- */
// 휴대폰 시각과 날짜로 천안에서 해가 떠 있는 높이를 셈해, 하늘빛과 밝기를 이어지게 바꾼다. 미리 보기: ?h=17.5
const SKY = [ // 해 높이(도), 하늘 위, 하늘 아래, 그림 창, 그림 나무, 햇빛 색과 세기, 둘레 빛 위·아래와 세기
  [-9, '#45423F', '#7E7770', '#3F3C3A', '#33302E', '#C9D2E6', .34, '#A9B2C6', '#4A423B', .42],
  [-4, '#8A4A1C', '#C99A76', '#45413E', '#4E4946', '#FFB066', .1, '#C9B2A6', '#5E5047', .46],
  [1, '#E06A00', '#FCEBDA', '#4E4B49', '#8A8682', '#FFA552', 1, '#FFE0C2', '#9C8878', .58],
  [8, '#F3B27C', '#FBF0E4', '#8F8B87', '#A5A09A', '#FFCF9C', 1.2, '#FFF1E2', '#B9A896', .68],
  [16, '#FBE3CB', '#FBF8F4', '#BDBAB6', '#B9B5AF', '#FFF1DC', 1.25, '#FFFFFF', '#CDBFAE', .74]];
const mix = (p, q, t) => typeof p === 'number' ? p + (q - p) * t : '#' + [1, 3, 5].map((k) => Math.round(parseInt(p.slice(k, k + 2), 16) * (1 - t) + parseInt(q.slice(k, k + 2), 16) * t).toString(16).padStart(2, '0')).join('');
function sky() {
  const n = new Date(), q = new URLSearchParams(location.search).get('h'), h = q === null || !(+q >= 0 && +q < 24) ? n.getHours() + n.getMinutes() / 60 : +q, R = Math.PI / 180;
  const doy = (Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(n.getFullYear(), 0, 0)) / 864e5, B = 2 * Math.PI * (doy - 81) / 364;
  const st = h + (127.14 - 135) / 15 + (9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B)) / 60, H = (st - 12) * 15 * R, dec = -23.44 * R * Math.cos(2 * Math.PI / 365 * (doy + 10)), lat = 36.79 * R;
  const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)) / R, az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) / R + 180;
  let k = 0; while (k < SKY.length - 2 && alt > SKY[k + 1][0]) k++;
  const p = SKY[k], r = SKY[k + 1], t = Math.min(1, Math.max(0, (alt - p[0]) / (r[0] - p[0]))), v = p.map((x, m) => mix(x, r[m], t));
  return { k: alt > 5 ? 'day' : alt > -3 ? 'dusk' : 'night', a: v[1], b: v[2], win: v[3], tree: v[4], sun: v[5], si: v[6], h1: v[7], h2: v[8], hi: v[9], alt, az, tst: st * 60, late: h < 5 };
}
function paintSky() { // 홈을 켜 둔 채로도 1분마다 하늘을 바꾼다
  const hero = $('.hero'), c = sky(); if (cur !== 'home' || !me() || !hero || document.hidden) return;
  hero.className = 'hero ' + c.k; hero.style.setProperty('--sky', c.a); $('meta[name=theme-color]').content = bar1(c); if (window.Real3D) Real3D.mood(c);
}
const bar1 = (c) => window.Real3D ? (c.alt < -1 ? '#141C29' : '#3E4D65') : c.a; // 휴대폰 맨 윗줄 색을 그림 위쪽과 맞춘다
setInterval(paintSky, 60000); document.addEventListener('visibilitychange', paintSky);
function facade(u) {
  const c = sky(), W = 390, H = 300, G = 276, dong = D[u.d];
  // 남쪽에서 바라볼 때 왼쪽(서쪽)부터
  const mx = (w) => { let s = 0; for (let i = 0; i < w.p.length; i += 2) s += w.p[i]; return s / (w.p.length / 2); };
  const ls = [...dong.w].sort((a, b) => mx(a) - mx(b));
  const top = Math.max(...ls.map((w) => w.hi)), fh = Math.min(7.2, 184 / top);
  const uw = ls.map((w) => ({ 6: 50, 8: 58, 9: 66 }[w.t[0]])), sum = uw.reduce((a, b) => a + b, 0), k = Math.min(1.15, 330 / sum);
  let x = (W - sum * k) / 2, o = '', mine = '';
  const body = ['#6A6865', '#89898A', '#575553', '#7B7A79', '#625F5D'];
  ls.forEach((w, i) => {
    const bw = uw[i] * k, y = G - w.hi * fh - 5, cw = (bw - 8) / 4;
    o += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${(G - y).toFixed(1)}" fill="${body[i % 5]}"/>`;
    let win = '';
    for (let f = w.lo; f <= w.hi; f++) {
      const wy = G - f * fh + fh * .2;
      for (let j = 0; j < 4; j++) win += `M${(x + 4 + j * cw + .9).toFixed(1)} ${wy.toFixed(1)}h${(cw - 1.8).toFixed(1)}v${(fh * .6).toFixed(1)}h-${(cw - 1.8).toFixed(1)}z`;
      if (w.l === u.l && f === u.f) {
        const cx = x + bw / 2, cy = wy + fh * .3;
        mine = `<g class="mine"><ellipse cx="${cx}" cy="${cy}" rx="${bw * .95}" ry="22" fill="url(#gl)"/><rect x="${x + 2}" y="${wy - 1.6}" width="${bw - 4}" height="${fh * .6 + 3.2}" fill="#EE7500"/><path d="M${x + 2 + cw + 2} ${wy - 1.6}v${fh * .6 + 3.2}m${cw} 0v-${fh * .6 + 3.2}m${cw} 0v${fh * .6 + 3.2}" stroke="#A34F00" stroke-width="1"/></g>`;
      }
    }
    o += `<path d="${win}" fill="${c.win}"/>`;
    // 시안의 흰 세로선
    for (const j of [0, 2, 4]) o += `<rect x="${(x + 4 + j * cw - 1).toFixed(1)}" y="${(y + 3).toFixed(1)}" width="2" height="${(G - y - fh * 2.4).toFixed(1)}" fill="#F3F2EF" opacity="${c.k === 'night' ? .55 : .9}"/>`;
    // 1층이 뚫린 줄(필로티)
    if (w.lo > 1) o += `<rect x="${(x + 5).toFixed(1)}" y="${(G - fh * (w.lo - 1)).toFixed(1)}" width="${(bw - 10).toFixed(1)}" height="${(fh * (w.lo - 1)).toFixed(1)}" fill="#2E2D2B"/>`;
    if (I.crown.includes(u.d) && w.hi === top && !o.includes('crown')) o += `<g class="crown"><rect x="${x + 6}" y="${y - 9}" width="${bw - 12}" height="2.500" fill="#F3F2EF"/><path d="M${x + 9} ${y - 7}v7M${x + bw - 9} ${y - 7}v7" stroke="#F3F2EF" stroke-width="1.500"/></g>`;
    x += bw;
  });
  const tree = (tx, r) => `<path d="M${tx} ${G + 6}v-${r}" stroke="${c.tree}" stroke-width="2.500"/><ellipse cx="${tx}" cy="${G - r}" rx="${r * .8}" ry="${r}" fill="${c.tree}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${u.d}동을 남쪽에서 본 그림. ${u.ho}호에 불이 켜져 있습니다.">
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#EE7500" stop-opacity=".75"/><stop offset="1" stop-color="#EE7500" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sk)"/>${o}<path d="M0 ${G}Q195 ${G - 9} 390 ${G}V${H}H0z" fill="${c.tree}"/>${tree(14, 15)}${tree(36, 11)}${tree(352, 12)}${tree(376, 17)}${mine}</svg>`;
}

/* ---------- 조각 ---------- */
const ib = (act, icon, label) => `<button class="ib" data-act="${act}" aria-label="${label}">${IC[icon]}</button>`;
const bar = (t, r = '', back) => `<header class="bar">${back ? ib('back', 'back', '뒤로') : ''}<h1>${t}</h1>${r}</header>`;
const li = (attr, t, d = '', o = {}) => `<li><button class="row" ${attr}>${o.i ? `<i class="ri">${IC[o.i]}</i>` : ''}<span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span>${o.v || ''}${o.end ?? '<i class="chev"></i>'}</button></li>`;
const la = (href, t, d = '') => `<li><a class="row" href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i class="chev"></i></a></li>`;
const grp = (h, body) => `${h ? `<h2 class="gh">${h}</h2>` : ''}<ul class="grp">${body}</ul>`;
const toolLi = (id) => li(`data-tool="${id}"`, I.tools[id].n, I.tools[id].d, { i: id });
const note = (t) => `<p class="note">${t}</p>`;
const allTasks = () => [...I.tasks, ...S.mine];
const dueOf = (t) => { if (!t.due || !S[t.due[0]]) return null; const d = plus(S[t.due[0]], t.due[1]), n = left(d); return `예상 기한 ${kd(d)}${n >= 0 ? `, ${n}일 남음` : ', 지났습니다'}`; };
const taskLi = (t) => { const on = !!S.done[t.id], due = !on && dueOf(t); return `<li class="task ${on ? 'done' : ''}"><button class="win" data-done="${t.id}" role="checkbox" aria-checked="${on}" aria-label="${esc(t.t)} 마침"><i></i></button><button class="row" data-task="${t.id}"><span><b>${esc(t.t)}</b>${due ? `<small class="due">${due}</small>` : ''}</span><i class="chev"></i></button></li>`; };
const FX = ['접수함', '보수 중', '확인할 차례', '다시 요청', '확인 끝'];
const alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const fairN = () => I.fair.g.reduce((n, g) => n + g.l.length, 0); let fairTo = ''; // 입주박람회 업체 수, 홈에서 누른 칸
let carH = 190, seg = 0, phase = -1, nearG = -1, newsG = 0;
const needHome = (t) => ({ bar: bar(t), body: `<div class="blank">${IC.my}<b>우리 집을 먼저 골라 주세요</b><p>평면도와 창 크기, 햇빛이 우리 집에 맞게 나옵니다.</p><button class="btn" data-act="pick">동·호수 고르기</button></div>` });

/* ---------- 화면 ---------- */
const V = {
  home() {
    const u = me(), mv = S.move ? left(day(S.move)) : null, next = allTasks().filter((t) => !S.done[t.id]).sort((a, b) => a.w - b.w)[0], open = S.fix.filter((f) => f.s !== 4).length;
    const dday = mv === null ? '2027년 5월 입주' : mv > 0 ? `이사까지 ${mv}일` : mv === 0 ? '오늘 이사하는 날' : `입주 ${-mv}일째`;
    return { body: `<section class="hero ${u ? sky().k : 'none'}"${u ? ` style="--sky:${sky().a}"` : ''}><div class="hbar"><button class="who" data-act="pick">${u ? `<b>${u.d}동 ${u.ho}호</b><small>${u.t} 타입, ${u.o}향</small>` : '<b>우리 집 고르기</b><small>동과 호수를 정해 주세요</small>'}</button><button class="dday" data-nav="plan">${dday}</button><button class="ib" data-nav="settings" aria-label="설정">${IC.gear}</button></div>
${u ? `<button class="fc d3" data-nav="my" aria-label="우리 집 보기">${facade(u)}</button>` : '<button class="fc pic" data-act="pick" aria-label="동·호수 고르기"></button>'}</section>
${!alone && !S.noins ? `<div class="ins"><button data-act="install"><b>앱으로 설치하기</b><small>홈 화면에 아이콘을 만듭니다. 스토어는 쓰지 않습니다</small></button><button class="x" data-act="noins">닫기</button></div>` : ''}
<div class="pad">${NEWS.length ? `<ul class="grp"><li><button class="row" data-nav="news"><i class="ri">${IC.bell}</i><span><b class="one">${esc(NEWS[0].title)}</b></span>${NEWS.some((q) => !S.read[q.id]) ? '<i class="new">새 글</i>' : ''}<i class="chev"></i></button></li></ul>` : ''}<div class="apps">${I.menu.map((id) => `<button data-${I.tools[id] ? 'tool' : 'nav'}="${id}"><i>${MI[id]}${I.fresh.includes(id) && !S.read['m-' + id] ? '<u aria-label="새 메뉴"></u>' : ''}</i><span>${(I.tools[id] ? I.tools[id].s : SUB[id][0]).replace('·', '·<wbr>')}</span></button>`).join('')}</div>
<section class="fair"><button class="row" data-nav="fair"><span><b>입주박람회</b></span>${fairN() ? '' : '<em>업체 준비 중</em>'}<i class="chev"></i></button><div class="apps four">${I.fair.g.map((g) => `<button data-nav="fair" data-to="${g.k}"><i>${MI[g.k]}</i><span>${g.n.replace('·', '·<wbr>')}</span></button>`).join('')}</div></section>
<ul class="grp">${next ? taskLi(next) : li('data-nav="todo"', '할 일을 모두 마쳤습니다')}${li('data-nav="fix"', '하자 장부', '', { i: 'fix', v: `<em>${!S.fix.length ? '첫 하자 적기' : open ? `${open}건 남음` : '모두 확인'}</em>` })}${li('data-nav="complex"', '우리 단지', '', { i: 'complex', v: '<em>지도, 시설</em>' })}</ul></div>` };
  },
  my() {
    const u = me(); if (!u) return needHome('우리 집');
    const a = I.area[u.t], SEG = ['평면도', '창 크기', '햇빛', '메모'];
    const bits = [...u.sun[2]].map((c) => parseInt(c, 16).toString(2).padStart(4, '0')).join('');
    const body = [() => `<button class="plan" data-act="zoom" aria-label="평면도 크게 보기"><img src="assets/plans/${u.t}.webp" alt="${u.t} 타입 평면도" width="850" height="620"></button>
<div class="pad"><dl class="trio"><div><dt>전용</dt><dd>${a[0].toFixed(1)}㎡</dd></div><div><dt>공급</dt><dd>${(a[1] * .3025).toFixed(1)}평</dd></div><div><dt>계약</dt><dd>${a[2].toFixed(1)}㎡</dd></div></dl>
<ul class="grp">${toolLi('closet')}${toolLi('planner')}</ul>${note('분양 평면도를 보고 새로 그린 그림입니다. 숫자는 mm이고 실제와 조금 다를 수 있습니다. 줄에 따라 좌우가 뒤집힌 집도 있습니다.')}</div>`,
    () => `<div class="pad"><ul class="grp">${I.rooms[u.t].map((r) => li(`data-tool="curtain" data-room="${r}"`, r)).join('')}</ul>${note('방을 누르면 창 크기가 열립니다. 주문하기 전에 꼭 직접 재세요.')}</div>`,
    () => `<div class="pad"><div class="card"><p class="big1">${hm(u.sun[0])}</p><small>동짓날 거실에 해가 드는 시간</small><div class="sunbar" role="img" aria-label="햇빛 합계 ${hm(u.sun[0])}, 이어서 ${hm(u.sun[1])}">${[...bits].map((b) => `<i class="${b === '1' ? 'on' : ''}"></i>`).join('')}</div><div class="sunax"><span>오전 8:30</span><span>낮 12:30</span><span>오후 4:30</span></div><p class="kv"><span>가장 길게 이어서</span><b>${hm(u.sun[1])}</b></p></div>
<ul class="grp">${toolLi('sun')}</ul>${note('1년 가운데 해가 가장 짧은 날의 예상값입니다. 동, 층, 주변 건물을 넣은 3D 모형으로 계산해 실제와 다를 수 있습니다.')}</div>`,
    () => `<div class="pad memo"><textarea data-memo aria-label="우리 집 메모" placeholder="예) 안방 창 폭 3,010&#10;냉장고 자리 폭 920">${esc(S.memo)}</textarea>${note('쓰는 대로 저장됩니다. 현관 비밀번호는 적지 마세요.')}</div>`][seg]();
    return { bar: bar(`${u.d}동 ${u.ho}호`, ib('pick', 'swap', '집 바꾸기')) + `<div class="seg" role="tablist">${SEG.map((s, i) => `<button role="tab" data-seg="${i}" aria-selected="${i === seg}">${s}</button>`).join('')}</div>`, body };
  },
  todo() {
    const ts = allTasks(), n = ts.filter((t) => S.done[t.id]).length, rest = (i) => ts.filter((t) => t.w === i && !S.done[t.id]).length;
    if (phase < 0) phase = Math.max(0, I.phases.findIndex((_, i) => rest(i)));
    return { bar: bar('할 일', ib('addtask', 'plus', '내 할 일 더하기')) + `<div class="prog"><div class="lights" aria-hidden="true">${ts.map((t) => `<i class="${S.done[t.id] ? 'on' : ''}"></i>`).join('')}</div><b>${n}/${ts.length}</b></div><div class="hs">${I.phases.map((p, i) => `<button class="chip" data-phase="${i}" aria-pressed="${i === phase}">${p}${rest(i) ? ` <em>${rest(i)}</em>` : ''}</button>`).join('')}</div>`,
      body: `<div class="pad"><ul class="grp">${ts.filter((t) => t.w === phase).map(taskLi).join('')}</ul>${phase >= 4 ? `<ul class="grp">${li('data-nav="plan"', '이삿날·잔금일 넣기', '넣으면 신고 기한이 나옵니다')}</ul>` : ''}</div>` };
  },
  fix() {
    return { bar: bar('하자 장부', S.fix.length ? ib('sharefix', 'share', '목록 보내기') : ''), fab: `<button class="fab" data-act="addfix">${IC.cam}하자 적기</button>`,
      body: `<div class="pad fabpad">${S.fix.length ? `<ul class="grp">${S.fix.map((f) => `<li><button class="fx" data-fix="${f.id}">${f.p ? `<img data-ph="${f.id}" alt="">` : `<i class="ph0">${IC.cam}</i>`}<span><b>${esc(f.t)}</b><small>${esc(f.r)}, ${kd(day(f.at))}</small></span><em class="tag s${f.s}">${FX[f.s]}</em></button></li>`).join('')}</ul>` : `<div class="blank sm">${IC.fix}<b>아직 적은 하자가 없습니다</b><p>채들 앱에 접수한 하자를 사진과 함께 옮겨 적고, 고쳐졌는지 확인하세요.</p></div>`}
<ul class="grp">${li('data-act="importfix"', 'PDF에서 목록 불러오기', '사전점검 보고서나 전에 받은 하자 파일', { i: 'file' })}${toolLi('haja')}${toolLi('finder')}${li('data-nav="warranty"', '고쳐 달라고 할 수 있는 기간', '2년, 3년, 5년, 10년과 법 근거', { i: 'ready' })}</ul>${note('하자 접수는 채들 앱에서 해야 합니다. 여기는 내가 확인하려고 적는 곳입니다.')}</div>` };
  },
  fair() {
    const F = I.fair;
    return { bar: bar('입주혜택'), body: `<div class="pad">${F.info ? `<div class="card"><p>${F.info}</p></div>` : ''}${fairN() ? '' : `<div class="blank sm">${IC.fair}<b>입주박람회 업체를 준비하고 있습니다</b><p>날짜와 업체가 정해지면 여기에 올립니다.</p></div>`}
${F.g.map((g) => `<section class="fg" id="f-${g.k}"><div class="row"><i class="mi">${MI[g.k]}</i><span><b>${g.n}</b><small>${g.d}</small></span>${g.l.length ? '' : '<em>준비 중</em>'}</div>${g.l.length ? `<ul>${g.l.map(([n, d, tel, url]) => `<li class="pl"><${url ? `a href="${esc(url)}" target="_blank" rel="noopener"` : 'div'} class="row"><span><b>${esc(n)}</b><small>${esc(d)}</small>${tel ? `<small class="num">${esc(tel)}</small>` : ''}</span></${url ? 'a' : 'div'}>${tel ? `<a class="telb" href="tel:${esc(tel)}" aria-label="${esc(n)}에 전화 걸기">${IC.tel}</a>` : ''}</li>`).join('')}</ul>` : ''}</section>`).join('')}</div>` };
  },
  complex() {
    return { bar: bar('우리 단지', '<span class="bs">15개 동, 1,284세대</span>', true), cls: 'cx', body: `${siteMap()}<div class="cxp"><div class="mapinfo" id="mapinfo" aria-live="polite">${mapInfo(S.home ? S.home.d : null)}</div><div class="quick">${[['fac', 'gym', '시설'], ['park', 'car', '주차 높이'], ['near', 'pin', '통학·인프라'], ['call', 'tel', '전화']].map(([r, i, n]) => `<button data-nav="${r}"><i>${IC[i]}</i>${n}</button>`).join('')}</div></div>` };
  },
  plan() {
    const now = today(), cur = I.steps.findIndex((s) => now <= day(s.end));
    return { body: `<div class="pad"><div class="card"><ol class="steps">${I.steps.map((s, i) => `<li class="${cur < 0 || i < cur ? 'done' : i === cur ? 'now' : ''}"><b>${s.n}</b><span>${s.d}</span></li>`).join('')}</ol></div>${note('예정일은 바뀔 수 있습니다. 공식 안내가 나오면 그 날짜를 따르세요.')}
<h2 class="gh">우리 집 날짜</h2><ul class="grp"><li><label class="row"><span><b>이삿날</b></span><input type="date" data-date="move" value="${S.move}"></label></li><li><label class="row"><span><b>잔금 내는 날</b></span><input type="date" data-date="pay" value="${S.pay}"></label></li></ul>
<h2 class="gh">신고와 등기 기한</h2><ul class="grp">${I.tasks.filter((t) => t.due).map((t) => li(`data-task="${t.id}"`, t.t, dueOf(t) || (t.due[0] === 'move' ? '이삿날을 넣으면 나옵니다' : '잔금일을 넣으면 나옵니다'))).join('')}</ul></div>` };
  },
  news() {
    const l = NEWS.filter((q) => !newsG || q.from === FROM[newsG]);
    return { bar: bar('공지사항', '', true) + `<div class="seg three" role="tablist">${['모두', '입예협 소식', '입대위 소식'].map((s, i) => `<button role="tab" data-newsg="${i}" aria-selected="${i === newsG}">${s}</button>`).join('')}</div>`,
      body: `<div class="pad">${l.length ? `<ul class="grp">${l.map((q) => li(`data-news="${esc(q.id)}"`, esc(q.title), `${FROMT[q.from] || '앱 소식'}, ${kd(day(q.date))}`, S.read[q.id] ? {} : { v: '<i class="new">새 글</i>' })).join('')}</ul>` : `<div class="blank sm">${IC.bell}${newsG === 2 ? '<b>아직 입대위 소식이 없습니다</b><p>입주자대표회의는 입주가 시작된 뒤에 꾸려집니다. 꾸려지면 여기에서 알려 드립니다.</p>' : `<b>아직 ${newsG ? '입예협 ' : ''}소식이 없습니다</b><p>새 소식이 올라오면 앱을 열 때 먼저 띄워 드립니다.</p>`}</div>`}${note('입예협은 입주예정자협의회, 입대위는 입주자대표회의입니다.')}</div>` };
  },
  warranty() {
    const src = (l) => `<p class="src"><b>근거</b>${l.map(([n, u]) => `<a href="https://www.law.go.kr/법령/${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</p>`;
    return { body: `<div class="pad"><div class="grp">${I.warranty.map((w) => `<details><summary class="row"><strong class="yr">${w.y}년</strong><span><b>${w.t}</b><small>함께 쓰는 곳은 ${w.end}쯤까지</small></span><i class="chev"></i></summary><div class="dt"><ul class="dot">${w.l.map((x) => `<li>${x}</li>`).join('')}</ul>${src([[w.src, w.y === 10 ? '공동주택관리법시행령/제36조' : '공동주택관리법시행령']])}</div></details>`).join('')}</div>${note('우리 집 안은 집을 넘겨받은 날부터 셉니다. 함께 쓰는 곳의 끝나는 때는 사용검사 예정일(2027년 4월 30일)로 셈한 것이라 바뀔 수 있습니다.')}
<h2 class="gh">법에서 정한 내용</h2><div class="grp">${I.law.map((s) => `<details><summary class="row"><span><b>${s.h}</b></span><i class="chev"></i></summary><div class="dt">${s.p.map((x) => `<p>${x}</p>`).join('')}${src(s.src)}</div></details>`).join('')}</div>
<ul class="grp">${la('https://www.adc.go.kr/', '하자심사·분쟁조정위원회', '하자 판정과 조정 신청')}${toolLi('haja')}</ul>${note(`${I.checked}에 국가법령정보센터의 법령을 확인해 쉬운 말로 옮겼습니다. 법률 자문이 아니니 다툼이 있으면 원문과 전문가를 확인하세요.`)}</div>` };
  },
  fac() { return { body: `<div class="pad"><div class="fac">${I.facilities.map((f) => `<div><img src="assets/fac/${f.img}.webp" alt="" width="418" height="370"><b>${f.n}</b><small>${f.d}</small></div>`).join('')}</div>${note(`그림은 AI로 그려 실제와 다릅니다. 204동과 212동 쪽에 있고, 여는 시간과 이용료는 입주 뒤 정해집니다. 그 밖에 ${I.others}이 있습니다.`)}</div>` }; },
  park() { return { body: `<div class="pad"><div class="card"><label class="carl" for="carh">내 차 높이</label><div class="stepr"><button data-car="-5" aria-label="5센티 낮게">−</button><span><input type="number" id="carh" inputmode="numeric" min="100" max="450" value="${carH}">cm</span><button data-car="5" aria-label="5센티 높게">+</button></div></div><div class="grp park" id="parkout">${parkOut()}</div>${note('2022년 입주자모집공고에 적힌 높이입니다. 배관 때문에 더 낮은 곳이 있을 수 있으니 현장 표지를 확인하세요. 루프박스와 짐 높이도 더하세요.')}</div>` }; },
  near() {
    const km = (m) => m < 1000 ? m + 'm' : (m / 1000).toFixed(1) + 'km', G = I.places, find = (n) => { for (const g of G) for (const q of g.s) for (const p of q.l) if (p[0] === n) return p; };
    const head = bar('통학·인프라', '', true) + `<div class="seg six" role="tablist">${['한눈에', ...G.map((p) => p.g)].map((n, i) => `<button role="tab" data-near="${i - 1}" aria-selected="${i - 1 === nearG}">${n}</button>`).join('')}</div>`;
    if (nearG < 0) {
      const el = find('천안신용초등학교'), mid = find('천안용곡중학교'), hi = find('천안쌍용고등학교');
      const sc = (k, p, t) => `<li><button class="row" data-near="0"><em class="lv">${k}</em><span><b>${p[0].replace('천안', '')}</b><small>${t}</small></span><span class="walk"><b>도보 ${p[4]}분</b><small>${km(p[3])}</small></span></button></li>`;
      const far = [['마트', '천안농협 로컬푸드 용곡점', 4], ['약국', '세종약국', 3], ['큰 병원', '천안충무병원', 2], ['소아과', '연세하임소아청소년과', 2], ['경찰', '일봉지구대', 1], ['주민센터', '신방동 행정복지센터', 1], ['도서관', '청수도서관', 1]].map(([k, n, g]) => [k, find(n), g]).filter((q) => q[1]), top = Math.max(...far.map((q) => q[1][4]));
      return { bar: head, body: `<div class="pad"><h2 class="gh">통학</h2><ul class="grp">${sc('초', el, '우리 단지 통학구역')}${sc('중', mid, '가장 가까운 중학교. 천안 2학군 서남부구역에서 배정')}${sc('고', hi, '가장 가까운 일반고')}</ul>
<h2 class="gh">걸어서 몇 분</h2><div class="grp bars">${far.map(([k, p, g]) => `<button data-near="${g}"><span>${k}</span><i style="--w:${(p[4] / top * 100).toFixed(1)}%"></i><b>${p[4]}분</b><small>${p[0].replace(/^천안(?=충무|농협)/, '')}</small></button>`).join('')}</div>
<h2 class="gh">역과 터미널</h2><ul class="grp">${I.travel.map(([n, d, id, by, t]) => `<li><a class="row" href="https://place.map.kakao.com/${id}" target="_blank" rel="noopener"><span><b>${n}</b><small>${d}</small></span><span class="walk"><b>${t}분</b><small>${by}</small></span><i class="chev"></i></a></li>`).join('')}</ul>
${note(`${G[0].note}<br>시간은 카카오맵으로 우리 단지에서 잰 것이고, 동과 버스 시간에 따라 다릅니다. 역과 터미널은 2026년 12월 31일에 확인했습니다.`)}</div>` };
    }
    const g = G[nearG];
    return { bar: head,
      body: `<div class="pad"><p class="tip">이름을 누르면 주소가 복사됩니다.</p>${g.s.map((s) => grp(s.h, s.l.map(([n, d, id, m, t, tel, addr]) => `<li class="pl"><button class="row" data-copy="${addr}" aria-label="${n} 주소 복사, ${addr}"><span><b>${n}</b><small>${d}</small>${tel ? `<small class="num">${tel}</small>` : ""}</span></button><a class="walk" href="https://place.map.kakao.com/${id}" target="_blank" rel="noopener" aria-label="${n} 지도 보기, 걸어서 ${t}분"><b>도보 ${t}분</b><small>${km(m)}</small><u>지도</u></a>${tel ? `<a class="telb" href="tel:${tel}" aria-label="${n}에 전화 걸기">${IC.tel}</a>` : '<i class="telb"></i>'}</li>`).join(''))).join('')}${note(`${g.note}<br>걸어서 4km 안에 있는 곳을 골랐습니다. 시간과 거리는 카카오맵 걷는 길 기준(${I.checked})이고, 동에 따라 조금 다릅니다. 전화번호는 카카오맵에 등록된 대표번호이고, 등록이 없는 곳은 비워 두었습니다. 지도를 누르면 카카오맵이, 전화기를 누르면 전화가 열립니다.`)}</div>` };
  },
  tax() { return Tax.view(me(), S, { bar, li, la, grp, note, toolLi, kd, day, plus, checked: '2026년 12월 31일' }); },
  price() { Price.load().then((q) => { if (q && cur === 'price') render(true); }); return Price.view(me(), { bar, la, grp, note }); },
  call() { return { body: `<div class="pad">${grp('전화 걸기', I.calls.map(([n, t, d]) => la(`tel:${t}`, `${n} ${t}`, d)).join(''))}${grp('누리집', I.links.map(([n, h]) => la(h, n)).join(''))}</div>` }; },
  settings() {
    const u = me();
    return { body: `<div class="pad"><ul class="grp">${li('data-act="pick"', '우리 집', '', { v: `<em>${u ? `${u.d}동 ${u.ho}호` : '고르기'}</em>` })}${li(`data-act="big" role="switch" aria-checked="${!!S.big}"`, '글자 크게', '', { end: '<i class="sw"></i>' })}${alone ? '' : li('data-act="install"', '앱으로 설치하기', '홈 화면에 아이콘을 만듭니다')}${li('data-act="howto"', '설치하는 법', '안드로이드와 아이폰, 그림으로 봅니다')}${li('data-act="share"', '이웃에게 앱 알리기', '주소만 갑니다. 내 기록은 가지 않습니다')}</ul>
${grp('내 기록', li('data-act="backup"', '파일로 받기', '휴대폰을 바꾸기 전에 받아 두세요') + li('data-act="restore"', '파일 불러오기', '가족 휴대폰에서도 볼 수 있습니다') + li('data-act="wipe"', '<span class="red">모두 지우기</span>'))}<input type="file" id="rf" accept=".json,application/json" hidden><ul class="grp">${li('data-nav="start"', '첫 화면 보기')}${li('data-nav="news"', '공지사항')}${li('data-nav="about"', '앱 정보')}</ul>${note('기록은 이 휴대폰에만 저장됩니다.<br>만든 곳: 입주예정자 협의회')}</div>` };
  },
  about() { return { body: `<div class="pad"><div class="card txt"><img src="assets/icon-192.png" alt="" width="72" height="72"><b>용곡호반 2블럭</b><p class="by">입주예정자 협의회에서 제작한 앱으로 우리 입주예정자를 위해 만든 앱이며, 호반건설의 공식 앱은 아닙니다.</p><p>일정과 시설은 바뀔 수 있으니 중요한 일은 공식 안내로 다시 확인하세요. 내용 확인일은 ${I.checked}입니다.</p><p>첫 화면 사진은 2026년 10월 31일 우리 단지 점등식 영상의 한 장면입니다. 시설 그림은 AI(Gemini)로 그려 실제와 다르고, 홈의 실사 단지는 공개된 배치도와 층수로 만든 3D 그림이라 벽 색, 조경, 불 켜진 집은 실제와 다를 수 있습니다. 3D는 three.js로 그렸고, 주변 건물과 길은 OpenStreetMap 자료(© OpenStreetMap contributors)를 썼습니다.</p><p>이 앱은 스토어 앱이 아니라 인터넷 주소로 여는 웹앱입니다. 설치하면 홈 화면에 아이콘이 생기고 전체 화면으로 열립니다.</p><p>HOBAN SUMMIT 로고는 호반건설의 상표이며, 단지 이름을 알리려고 썼습니다.</p></div></div>` }; }
};

/* ---------- 단지 지도 ---------- */
const pts = (p) => { let s = ''; for (let i = 0; i < p.length; i += 2) s += p[i] + ',' + p[i + 1] + ' '; return s; };
function siteMap() {
  const m = S.home && S.home.d;
  const mid = (d) => { let x = 0, y = 0, n = 0; D[d].w.forEach((w) => { for (let i = 0; i < w.p.length; i += 2) { x += w.p[i]; y += w.p[i + 1]; n++; } }); return [x / n, y / n]; };
  return `<svg class="map" viewBox="-96 -140 326 440" role="group" aria-label="단지 배치도. 위쪽이 북쪽입니다.">
<rect x="-96" y="-140" width="326" height="440" fill="#E6E4E0"/>
${U.out.map((o) => `<polygon points="${pts(o.p)}" fill="#CFCCC7"/>`).join('')}
<polygon points="${pts(U.site)}" fill="#F6F6F2" stroke="#fff" stroke-width="3"/>
<polygon points="144,138.200 193.400,138.200 192.700,151.400 144,151.400" fill="#D6D3CE"/><text x="168" y="147" font-size="7.500" fill="#575553" text-anchor="middle">동쪽 출입구</text>
${U.fac.map((f) => `<polygon points="${pts(f.p)}" fill="#DCD5CB"/>`).join('')}
${Object.keys(D).map((d) => { const [x, y] = mid(d), on = d === m; return `<g class="d" data-dong="${d}" tabindex="0" role="button" aria-label="${d}동">${D[d].w.map((w) => `<polygon points="${pts(w.p)}" fill="${on ? '#D25F00' : '#575553'}" stroke="${on ? '#D25F00' : '#575553'}" stroke-width=".8"/>`).join('')}<circle cx="${x}" cy="${y}" r="19" fill="transparent"/><text x="${x}" y="${y + 4.500}" font-size="13" font-weight="800" text-anchor="middle" fill="${'#fff'}" stroke="${on ? '#D25F00' : '#575553'}" stroke-width="4.500" paint-order="stroke">${d}</text></g>`; }).join('')}
<g font-size="8" fill="#575553" font-weight="700" text-anchor="middle"><text x="-31" y="32" text-anchor="end">돌봄센터</text><text x="126" y="57" text-anchor="start">어린이집</text><text x="48" y="-22">경로당</text><text x="80" y="246" text-anchor="end">상가</text></g>
<g font-size="9" fill="#575553" text-anchor="middle"><text x="70" y="262" text-anchor="end">주출입구</text><path d="M72 259h8m-3-3l3 3-3 3" stroke="#575553" fill="none"/><text x="-93" y="70" text-anchor="start">두레현대</text><text x="-93" y="112" text-anchor="start">신용초 방향</text><text x="120" y="289">용곡중 방향</text><text x="226" y="6" text-anchor="end">동일하이빌</text></g>
<g transform="translate(212 -118)"><path d="M0-12l5 14-5-3.500-5 3.500z" fill="#575553"/><text y="14" font-size="9" font-weight="700" text-anchor="middle" fill="#575553">북</text></g></svg>`;
}
function mapInfo(d) {
  if (!d) return '<b>동을 눌러 보세요</b><p class="sub">층수와 타입을 알려 드립니다.</p>';
  const w = D[d].w, n = w.reduce((a, x) => a + x.s.length, 0), my = S.home && S.home.d === d;
  return `<b>${d}동${my ? ', 우리 동' : ''}</b><p>${Math.max(...w.map((x) => x.hi))}층, ${n}세대, ${[...new Set(w.map((x) => x.t))].sort().join('·')} 타입${I.crown.includes(d) ? ', 밤에 옥상 조명' : ''}</p>`;
}
function parkOut() {
  if (!(carH >= 100 && carH <= 450)) return '<p>차 높이를 100에서 450 사이로 넣어 주세요.</p>';
  const row = (n, h) => { const g = h - carH; return `<div><span>${n} <small>${(h / 100).toFixed(1)}m</small></span><span class="${g < 10 ? 'no' : ''}">${g < 0 ? `${-g}cm 넘쳐서 못 갑니다` : g < 10 ? `${g}cm뿐이라 위험합니다` : `${g}cm 여유`}</span></div>`; };
  return I.park.lanes.map(([n, h]) => row(n + ' 찻길 높이', h)).join('') + row('주차칸 높이', I.park.bay).replace('못 갑니다', '못 댑니다');
}

/* ---------- 이동: 위 막대와 아래 메뉴는 그대로, 가운데만 넘어간다 ---------- */
const TAB = [['start', '처음으로'], ['home', '홈'], ['my', '우리 집'], ['todo', '할 일'], ['fix', '하자'], ['fair', '입주혜택']];
const TICON = { todo: 'ready', start: 'first' };
const SUB = { news: ['공지사항', 'home'], complex: ['우리 단지', 'home'], price: ['실거래가', 'home'], plan: ['일정', 'home'], settings: ['설정', 'home'], about: ['앱 정보', 'settings'], warranty: ['고쳐 달라고 할 수 있는 기간', 'fix'], fac: ['함께 쓰는 시설', 'complex'], park: ['주차 높이', 'complex'], near: ['통학·인프라', 'home'], tax: ['취득세·세금', 'home'], call: ['전화와 누리집', 'complex'] };
const tabOf = (r) => { while (SUB[r]) r = SUB[r][1]; return r; };
const route = () => { const h = location.hash.slice(1), r = h === 'ready' ? 'todo' : h; return V[r] || r === 'start' ? r : 'home'; };
const still = matchMedia('(prefers-reduced-motion: reduce)');
let cur = route(), seen = !!S.home || !!S.seen;
const kept = {};
if (!history.state || history.state.n === undefined) history.replaceState({ n: 0 }, '');

function render(keep) {
  document.documentElement.classList.toggle('big', !!S.big);
  if (!seen || cur === 'start') return welcome();
  const y = keep && $('#view') ? $('#view').scrollTop : 0, x = keep && $('#page .hs') ? $('#page .hs').scrollLeft : 0, v = V[cur]();
  $('#pg').innerHTML = `${v.bar || (SUB[cur] ? bar(SUB[cur][0], '', true) : '')}<div id="view" class="${v.cls || ''}">${v.body}</div>${v.fab || ''}`;
  drawNav();
  document.title = cur === 'home' ? '용곡호반 2블럭' : `${SUB[cur] ? SUB[cur][0] : TAB.find((t) => t[0] === cur)[1]} - 용곡호반 2블럭`;
  $('meta[name=theme-color]').content = cur === 'home' && me() ? bar1(sky()) : '#F3F2EF';
  $('#view').scrollTop = y; if (fairTo && cur === 'fair') { const f = $('#f-' + fairTo); if (f && fairN()) $('#view').scrollTop = f.offsetTop - 12; } fairTo = '';
  if (window.Real3D) { if (cur === 'home' && me()) Real3D.mount(me(), sky()); else Real3D.hide(); }
  const hs = $('#page .hs'); if (hs) { hs.scrollLeft = x; const on = $('[aria-pressed=true]', hs); if (on && (on.offsetLeft < hs.scrollLeft || on.offsetLeft + on.offsetWidth > hs.scrollLeft + hs.clientWidth)) hs.scrollLeft = on.offsetLeft - 20; }
  $$('[data-ph]').forEach(async (im) => { const p = await phGet(im.dataset.ph).catch(() => null); if (p) im.src = p; else im.remove(); });
}
function drawNav() { const fresh = NEWS.some((q) => !S.read[q.id]); $('#nav').innerHTML = TAB.map(([k, n]) => `<button data-tab="${k}" ${k === tabOf(cur) ? 'aria-current="page"' : ''}>${IC[TICON[k] || k]}${n}${k === 'home' && fresh ? '<i class="dotn" aria-label="새 공지"></i>' : ''}</button>`).join(''); }
function show(r, dir) {
  if ($('#view')) kept[cur] = $('#view').scrollTop;
  cur = r;
  const go = () => { render(); if (dir === 'pop' && $('#view')) $('#view').scrollTop = kept[r] || 0; };
  document.documentElement.dataset.dir = dir || '';
  if (!dir || still.matches || document.hidden) return go();
  if (document.startViewTransition) { const t = document.startViewTransition(go); t.ready.catch(() => {}); t.finished.catch(() => {}); return; }
  go(); const p = $('#page'); p.classList.remove('in'); void p.offsetWidth; p.classList.add('in');
}
const n0 = () => (history.state && history.state.n) || 0;
function nav(r) { if (r === cur) return; if (I.fresh.includes(r) && !S.read['m-' + r]) { S.read['m-' + r] = 1; save(); } if (!SUB[r]) return tab(r); history.pushState({ n: n0() + 1 }, '', '#' + r); show(r, 'push'); }
function tab(r) {
  if (r === cur) { $('#view').scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (cur === 'home' || r === 'start') history.pushState({ n: n0() + 1 }, '', '#' + r); else history.replaceState({ n: n0() }, '', '#' + r);
  show(r, r === 'start' ? 'pop' : 'tab');
}
/* 첫 화면에서 앱 안으로 */
function enter() { seen = S.seen = true; save(); if (cur === 'start') history.replaceState({ n: n0() }, '', '#home'); show(cur === 'start' ? 'home' : cur, 'push'); }
function back() { if (n0() > 0) return history.back(); const p = SUB[cur] ? SUB[cur][1] : 'home'; history.replaceState({ n: 0 }, '', '#' + p); show(p, 'pop'); }
addEventListener('popstate', (e) => {
  closeTool(); if (sh.open) sh.close();
  const r = route(); if (r !== cur) show(r, e.hasUAVisualTransition ? '' : 'pop');
});
function welcome() {
  document.title = '용곡호반 2블럭'; $('meta[name=theme-color]').content = '#10151D';
  $('#nav').innerHTML = ''; if (window.Real3D) Real3D.hide();
  $('#pg').innerHTML = `<div class="welcome"><div class="top"><img src="assets/logo.webp" alt="HOBAN SUMMIT" width="520" height="208"><h1>천안 일봉공원 호반써밋<br>센트럴파크 2블럭</h1><a class="addr" href="https://map.kakao.com/link/search/${encodeURIComponent('천안시 동남구 용곡동 474-18')}" target="_blank" rel="noopener">${IC.pin}충남 천안시 동남구 용곡동 474-18 일원</a></div><div class="foot">${me() ? `<button class="btn" data-act="skip">${me().d}동 ${me().ho}호로 들어가기</button><button class="skip" data-act="pick">다른 집 고르기</button>` : '<button class="btn" data-act="pick">동·호수 고르기</button><button class="skip" data-act="skip">먼저 둘러보기</button>'}${!alone && !S.noins ? `<button class="skip put" data-act="install">홈 화면에 앱 아이콘 만들기</button><button class="skip" data-act="howto">그림으로 설치하는 법 보기</button>` : ''}<small>입주예정자 협의회에서 제작한 앱으로 우리 입주예정자를 위해 만든 앱이며, 호반건설의 공식 앱은 아닙니다.</small></div></div>`;
}

/* ---------- 도구 열기 ---------- */
function openTool(id, room) {
  const t = I.tools[id], u = me(); let url = I.base + t.path;
  if (u && id === 'curtain') url += '#' + encodeURIComponent(u.t) + '/' + encodeURIComponent(room || '거실');
  if (u && id === 'closet') url += '#' + encodeURIComponent(u.t) + '/' + encodeURIComponent('안방+드레스룸');
  // 같은 주소(cyk2bl.github.io)에 있을 때만: 아직 고른 적 없는 도구에 우리 집 타입을 넣어 둔다
  if (u) try {
    if (id === 'planner') localStorage.setItem('hoban2bl-v2:last', u.t);
    if (id === 'curtain') { const k = 'hoban2bl-curtain:3d2', o = JSON.parse(localStorage.getItem(k) || '{}'); if (!o.dong || !S.cd || S.cd === o.dong + '-' + o.line) { localStorage.setItem(k, JSON.stringify({ ...o, dong: u.d, line: u.l, floor: u.f })); S.cd = u.d + '-' + u.l; save(); } } // 3D 커튼의 햇빛도 우리 집 자리로
    if (id === 'finder') { const k = '2bl-defect-finder-v1', o = JSON.parse(localStorage.getItem(k) || '{}'); if (!o.dong || S.fd === o.dong + '-' + o.ho || Object.keys(o).every((q) => ['type', 'dong', 'ho'].includes(q))) { localStorage.setItem(k, JSON.stringify({ ...o, type: u.t, dong: u.d, ho: String(u.ho) })); S.fd = u.d + '-' + u.ho; save(); } }
  } catch { /* 저장이 막힌 브라우저 */ }
  if (!navigator.onLine) return toast('인터넷에 연결한 뒤 열어 주세요.');
  if (window.Real3D) Real3D.drop();
  const b = $('#tool'); b.className = t.wide ? 'wide' : ''; // 넓은 화면(아이패드)에서는 화면을 다 쓴다
  b.innerHTML = `<header class="bar">${ib('closetool', 'back', '앱으로 돌아가기')}<h1>${t.n}</h1><a class="ib txt" href="${url}" target="_blank" rel="noopener">새 창</a></header><div class="load"><i></i>여는 중입니다</div><iframe src="${url}" title="${t.n}" allow="clipboard-write; web-share; camera; fullscreen; gyroscope; accelerometer"></iframe>`;
  $('iframe', b).addEventListener('load', (e) => { if (window.dressTool) window.dressTool(id, e.target, u); const l = $('.load', b); if (l) l.remove(); });
  b.hidden = false; history.pushState({ tool: 1, n: n0() + 1 }, '', location.href); $('button', b).focus({ preventScroll: true });
}
function closeTool() { const b = $('#tool'); if (b.hidden) return; b.hidden = true; b.innerHTML = ''; }

/* ---------- 아래에서 올라오는 창 ---------- */
const sh = $('#sheet');
function sheet(title, body, cls = '') { sh.style.transform = ''; sh.innerHTML = `<div class="sh"><h2>${title}</h2><button class="x" data-act="close">닫기</button></div><div class="sb ${cls}">${body}</div>`; if (!sh.open) sh.showModal(); sh.scrollTop = 0; }
sh.addEventListener('click', (e) => { if (e.target === sh) sh.close(); });
{ // 손잡이를 잡고 내리면 닫힌다
  let y0 = null, dy = 0;
  sh.addEventListener('pointerdown', (e) => { if (e.target.closest('.sh') && !e.target.closest('.x')) { y0 = e.clientY; dy = 0; sh.style.transition = 'none'; sh.setPointerCapture(e.pointerId); } });
  sh.addEventListener('pointermove', (e) => { if (y0 !== null) { dy = Math.max(0, e.clientY - y0); sh.style.transform = `translateY(${dy}px)`; } });
  const end = () => { if (y0 === null) return; y0 = null; sh.style.transition = ''; sh.style.transform = ''; if (dy > 90) sh.close(); };
  sh.addEventListener('pointerup', end); sh.addEventListener('pointercancel', end);
}

let P = {};
function pick() {
  const u = me(); P = u ? { d: u.d, l: u.l, f: u.f } : {}; drawPick();
}
function drawPick() {
  const w = P.d && D[P.d].w.find((x) => x.l === P.l), y = sh.open ? sh.scrollTop : 0;
  sheet('우리 집 고르기', `<h3>동</h3><div class="dongs">${Object.keys(D).map((d) => `<button class="chip" data-pd="${d}" aria-pressed="${d === P.d}">${d}</button>`).join('')}</div>
${P.d ? `<h3>호수 끝자리</h3><div class="chips">${D[P.d].w.map((x) => `<button class="chip" data-pl="${x.l}" aria-pressed="${x.l === P.l}">${x.l}호<small>${x.t}</small></button>`).join('')}</div>` : ''}
${w ? `<h3><label for="pf">층</label></h3><select id="pf"><option value="">층을 고르세요</option>${Array.from({ length: w.hi - w.lo + 1 }, (_, i) => w.lo + i).map((f) => `<option value="${f}" ${f === P.f ? 'selected' : ''}>${f}층 (${f * 100 + w.l}호)</option>`).join('')}</select>` : ''}
<p class="ans" aria-live="polite">${w && P.f ? `${P.d}동 ${P.f * 100 + P.l}호, ${w.t} 타입, ${w.o}향` : !P.d ? '동을 눌러 주세요.' : !w ? '호수 끝자리를 눌러 주세요. 1204호면 4호입니다.' : '층을 골라 주세요.'}</p>
<div class="btns"><button class="btn" data-act="setpick" ${w && P.f ? '' : 'disabled'}>우리 집으로 정하기</button></div>`, 'pick');
  sh.scrollTop = y;
}

function taskSheet(id) {
  const t = allTasks().find((x) => x.id === id); if (!t) return;
  const on = !!S.done[id], due = dueOf(t);
  sheet(esc(t.t), `<p>${t.d ? esc(t.d) : `${I.phases[t.w]} 할 일로 적어 두었습니다.`}</p>${due ? `<p class="due" style="margin-top:8px">${due}</p>` : ''}
<div class="btns col">${t.tool ? `<button class="btn line" data-tool="${t.tool}">${I.tools[t.tool].n} 열기</button>` : ''}${t.go ? `<button class="btn line" data-nav="${t.go}">${{ fix: '하자 장부 열기', park: '주차 높이 보기', tax: '얼마인지 보기' }[t.go]}</button>` : ''}${t.due && !due ? '<button class="btn line" data-nav="plan">날짜 넣기</button>' : ''}<button class="btn" data-done="${id}">${on ? '다시 할 일로 돌리기' : '마쳤습니다'}</button>${id.startsWith('m') ? `<button class="btn warn" data-deltask="${id}">지우기</button>` : ''}</div>`);
}
let FXD = null;
async function fixForm(id) {
  const f = S.fix.find((x) => x.id === id), get = (k) => phGet(k).catch(() => null), img = f && f.p ? await get(id) : null, img2 = f && f.p2 ? await get(id + 'b') : null; FXD = { id, fp: img, fp2: img2, ch: {} };
  const pic = (k, n, v) => `<label class="shot">${IC.cam}<span>${n}</span><img id="${k}v" alt="${n}" ${v ? `src="${v}"` : 'hidden'}><input type="file" id="${k}" accept="image/*"></label>`;
  const rooms = ['거실', '주방', '안방', '침실1', '침실2', '침실3', '알파룸', '드레스룸', '욕실', '현관', '발코니', '다용도실', '공용부', '기타'];
  sheet(f ? '하자 고치기' : '하자 적기', `<div class="shots">${pic('fp', '하자 사진', img)}${pic('fp2', '고친 뒤 사진', img2)}</div>
<label class="f">무엇이 문제인가요<input type="text" id="ft" maxlength="160" value="${esc(f ? f.t : '')}" placeholder="예) 창문 옆 벽지가 들떴음"></label>
<h3>어디</h3><div class="hs in">${rooms.map((r, i) => `<button class="chip" data-fr="${r}" aria-pressed="${f ? f.r === r : !i}">${r}</button>`).join('')}</div>
<h3>지금 상태</h3><div class="hs in">${FX.map((n, i) => `<button class="chip" data-fs="${i}" aria-pressed="${(f ? f.s : 0) === i}">${n}</button>`).join('')}</div>
<label class="f">채들 접수번호 (있으면)<input type="text" id="fn" maxlength="30" value="${esc(f ? f.no : '')}"></label>
${f && f.log && f.log.length ? `<h3>지난 기록</h3>${f.log.map(([d, s]) => `<p class="sub">${kd(day(d))} ${FX[s]}</p>`).join('')}` : ''}
<div class="btns stick">${f ? '<button class="btn warn" data-act="delfix">지우기</button>' : ''}<button class="btn" data-act="savefix">저장</button></div>`, 'form');
  $$('.hs [aria-pressed=true]', sh).forEach((c) => { c.parentNode.scrollLeft = c.offsetLeft - 24; });
}
const shrink = (file) => new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); }; im.onerror = no; im.src = u; });
// 설치가 무엇인지 먼저 알린다: 스토어 앱이 아니라 인터넷 주소로 여는 웹앱
const HOW = `<div class="nb">플레이스토어나 앱스토어에서 받는 앱이 아닙니다. 인터넷 주소로 여는 앱을 홈 화면에 아이콘으로 두는 방식이라 바로가기와 비슷합니다.</div><ul class="dots"><li>주소창 없이 전체 화면으로 열립니다.</li><li>한 번 연 화면은 인터넷이 끊겨도 대부분 열립니다.</li><li>새 내용은 앱을 열 때 저절로 바뀝니다. 따로 업데이트하지 않습니다.</li><li>회원가입이 없고 연락처나 위치를 요구하지 않습니다. 적은 내용은 이 휴대폰에만 남습니다.</li><li>지울 때는 다른 앱처럼 아이콘을 길게 눌러 지웁니다. 기록도 지워질 수 있으니 설정에서 파일로 먼저 받아 두세요.</li><li>아이폰은 사파리에서 적은 기록이 설치한 앱으로 넘어가지 않습니다. 설치한 다음에 적거나, 설정에서 파일로 옮기세요.</li></ul>`;
const inKakao = /KAKAOTALK/i.test(navigator.userAgent), outUrl = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(I.base + 'hoban2bl/?install=1');
let hos = /iPhone|iPad/.test(navigator.userAgent) ? 'iphone' : 'android';
const insTop = () => inKakao ? `<p>카카오톡 안에서는 설치할 수 없습니다. 휴대폰 브라우저로 먼저 여세요.</p><div class="btns"><a class="btn" href="${outUrl}">브라우저로 열기</a></div>` : window.__ins && !alone ? '<div class="btns"><button class="btn" data-act="insgo">설치하기</button></div>' : '';
function installSheet() { sheet('설치하는 법', `<div class="insh">${insTop()}</div><div id="hw">${Howto(hos)}</div><h3>어떤 앱인가요</h3>${HOW}`); }
const ask = (t, d, act, label) => sheet(t, `<p>${d}</p><div class="btns"><button class="btn line" data-act="close">그대로 두기</button><button class="btn warn" data-act="${act}">${label}</button></div>`);
async function copyAddr(a) { // 붙여 넣기 좋게 전체 주소만
  try { await navigator.clipboard.writeText(a); toast(`주소를 복사했습니다\n${a}`); } catch { sheet('주소', `<textarea readonly style="min-height:90px">${esc(a)}</textarea><p class="sub">길게 눌러 복사하세요.</p>`); }
}
async function send(title, text, url) {
  try { if (navigator.share) return await navigator.share(url ? { title, text, url } : { title, text }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + (url ? '\n' + url : '')); toast('복사했습니다. 카카오톡에 붙여 넣으세요.'); } catch { sheet(title, `<textarea readonly style="min-height:220px">${esc(text + (url ? '\n' + url : ''))}</textarea><p class="sub">길게 눌러 복사하세요.</p>`); }
}
function toast(m) { const t = $('#toast'); t.textContent = m; (sh.open ? sh : document.body).append(t); t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
sh.addEventListener('close', () => document.body.append($('#toast')));

/* ---------- 공지사항: notice.json 을 고쳐 올리면 새로 열 때 뜬다 ---------- */
const FROM = ['', '입예협', '입대위'], FROMT = { 입예협: '입예협 소식', 입대위: '입대위 소식' };
let NEWS = [], shown = new Set(), newsAt = 0;
const pop = $('#pop');
async function loadNews() {
  newsAt = Date.now(); let a; try { a = await (await fetch('notice.json?t=' + newsAt, { cache: 'no-store' })).json(); } catch { return; }
  NEWS = (Array.isArray(a) ? a : []).filter((q) => q && q.id && q.title && /^\d{4}-\d\d-\d\d$/.test(q.date) && day(q.date) <= today()).sort((p, q) => q.date.localeCompare(p.date));
  if (seen && cur !== 'start') { if (['home', 'news'].includes(cur) && $('#tool').hidden) render(true); else drawNav(); }
  popNews();
}
function newsBody(q) { return `<div class="nb">${esc(q.body || '')}</div>${/^https:\/\//.test(q.link || '') ? `<a class="btn line" href="${esc(q.link)}" target="_blank" rel="noopener">${esc(q.linkText || '자세히 보기')}</a>` : ''}`; }
function popNews() {
  if (pop.open || sh.open || !$('#tool').hidden) return;
  const q = NEWS.find((n) => n.popup !== false && !(n.until && day(n.until) < today()) && !shown.has(n.id) && !(S.hide[n.id] > Date.now())); if (!q) return;
  shown.add(q.id); S.read[q.id] = 1; save();
  pop.innerHTML = `<div class="ph"><small>${FROMT[q.from] || '앱 소식'}</small><h2 id="popt">${esc(q.title)}</h2></div><div class="pb">${newsBody(q)}</div><div class="pf"><label><input type="checkbox" data-hide="1" data-id="${esc(q.id)}">오늘 하루 안 보기</label><label><input type="checkbox" data-hide="7" data-id="${esc(q.id)}">7일간 안 보기</label></div><button class="btn" data-act="closepop">닫기</button>`;
  pop.showModal(); $('.btn[data-act]', pop).focus({ preventScroll: true });
}
pop.addEventListener('close', () => { if (seen && cur !== 'start') render(true); popNews(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - newsAt > 60000) loadNews(); });

/* ---------- 하자 PDF 불러오기: 파일은 휴대폰 밖으로 나가지 않는다 ---------- */
let IMP = null;
function importSheet(msg = '') {
  IMP = null;
  sheet('하자 목록 불러오기', `${msg ? `<p class="due" style="margin-bottom:10px">${msg}</p>` : ''}<p>사전점검 업체 보고서나 전에 받은 하자 PDF를 고르면 위치와 내용, 사진을 읽어 장부에 옮깁니다. 파일은 이 휴대폰 안에서만 읽습니다.</p>
<div class="btns"><label class="btn pickf">PDF 파일 고르기<input type="file" id="pdff" accept="application/pdf,.pdf"></label></div>
<label class="f">PDF가 없으면 글로 붙여 넣기<textarea id="ptxt" rows="4" placeholder="한 줄에 하나씩&#10;거실: 창문 옆 벽지 들뜸&#10;욕실: 타일 줄눈 누락"></textarea></label><div class="btns"><button class="btn line" data-act="readtxt">붙여 넣은 글 읽기</button></div>`);
}
async function importPdf(file) {
  const run = IMP = { list: [] };
  sheet('읽는 중입니다', '<p id="ptick" aria-live="polite">파일을 여는 중입니다</p><div class="pbar"><i></i></div><p class="sub">사진이 많은 파일은 조금 걸립니다. 이 창을 닫으면 멈춥니다.</p>');
  const go = () => IMP === run && sh.open;
  try {
    const m = await import('./pdfin.js?v=19'), r = await m.readPdf(file, (n, all) => { if (go()) { $('#ptick').textContent = `${all}쪽 가운데 ${n}쪽을 읽고 있습니다`; $('.pbar i').style.width = n / all * 100 + '%'; } }, go);
    if (!r || !go()) return; if (!r.list.length) return importSheet('이 PDF에서는 하자 목록을 찾지 못했습니다. 아래에 글로 붙여 넣어 보세요.');
    reviewSheet(r.list, r.scan ? '글자를 읽을 수 없는 PDF라 쪽마다 사진으로 가져왔습니다. 담은 뒤 하나씩 눌러 내용을 적어 주세요.' : '');
  } catch (e) { if (go()) importSheet(e && e.name === 'PasswordException' ? '비밀번호가 걸린 PDF입니다. 비밀번호를 푼 파일로 다시 골라 주세요.' : '파일을 열지 못했습니다. PDF 파일이 맞는지 확인하세요.'); }
}
const same = (a, b) => a.replace(/\s/g, '') === b.replace(/\s/g, '');
function reviewSheet(list, msg) {
  IMP = { list: list.map((q) => { const dup = S.fix.some((f) => f.r === q.r && same(f.t, q.t)); return { ...q, dup, on: !dup && q.ok !== false }; }) };
  sheet(`${list.length}건을 찾았습니다`, `<p class="sub">${msg || '맞는지 보고 필요 없는 것은 체크를 빼세요. 담은 뒤에도 고칠 수 있습니다.'}</p><button class="allp" data-act="impall">모두 빼기</button>
<ul class="imp">${IMP.list.map((q, i) => `<li><label><input type="checkbox" data-imp="${i}" ${q.on ? 'checked' : ''}>${q.p ? `<img src="${q.p}" alt="">` : ''}<span><b>${esc(q.t)}</b><small>${q.r}${q.dup ? ', 이미 장부에 있음' : q.ok === false ? ', 양호로 적힌 항목' : ''}</small></span></label></li>`).join('')}</ul><div class="btns stick"><button class="btn" data-act="impsave"></button></div>`, 'form');
  impCount();
}
function impCount() { const n = IMP.list.filter((q) => q.on).length, b = $('[data-act=impsave]'); b.textContent = n ? `${n}건 장부에 담기` : '담을 것을 고르세요'; b.disabled = !n; $('[data-act=impall]').textContent = n ? '모두 빼기' : '모두 고르기'; }

/* ---------- 단추 ---------- */
const A = {
  pick, back, close: () => sh.close(),
  skip: enter,
  setpick() { S.home = { d: P.d, l: P.l, f: P.f }; save(); sh.close(); if (!seen || cur === 'start') enter(); else if (SUB[cur]) render(true); else show(cur, 'tab'); toast(`${P.d}동 ${P.f * 100 + P.l}호로 정했습니다`); },
  zoom() { const u = me(); sheet(`${u.t} 평면도`, `<div class="zoom"><img src="assets/plans/${u.t}.webp" alt="${u.t} 타입 평면도 확대"></div><p class="sub">손가락으로 밀어서 보세요.</p>`); },
  closetool() { closeTool(); if (history.state && history.state.tool) history.back(); },
  big() { S.big = !S.big; save(); render(true); },
  noins() { S.noins = true; save(); render(true); toast('설정에서 언제든 설치할 수 있습니다'); },
  addtask() { sheet('내 할 일 더하기', `<label class="f">할 일<input type="text" id="mt" maxlength="40" placeholder="예) 에어컨 청소"></label><label class="f">언제<select id="mw">${I.phases.map((p, i) => `<option value="${i}" ${i === phase ? 'selected' : ''}>${p}</option>`).join('')}</select></label><div class="btns"><button class="btn" data-act="savetask">저장</button></div>`); },
  savetask() { const t = $('#mt').value.trim(); if (!t) return toast('할 일을 적어 주세요.'); const w = +$('#mw').value; S.mine.push({ id: 'm' + Date.now(), w, t, d: '' }); phase = w; save(); sh.close(); render(true); toast('할 일을 저장했습니다'); },
  addfix: () => fixForm(null),
  closepop: () => pop.close(),
  async price() { // 국토부 자료는 깃허브가 날마다 받아 두고, 앱은 그 가운데 가장 새것을 가져온다
    const was = Price.count(), at = Price.S.data && Price.S.data.checked, b = $('.upd [data-act=price]'); if (b) { b.disabled = true; b.textContent = '받는 중'; }
    try { await Price.load(true); } catch { render(true); return toast('자료를 받지 못했습니다. 인터넷 연결을 확인하세요.'); }
    render(true); const n = Price.count() - was, c = Price.S.data.checked; toast(was && n > 0 ? `새 거래 ${n}건이 올라왔습니다` : at !== c ? `${kd(day(c))}에 확인한 자료로 바꿨습니다` : '앱에 올라온 가장 최근 자료입니다');
  },
  pmore() { Price.S.n += 12; render(true); },
  importfix: () => importSheet(),
  async readtxt() { const v = $('#ptxt').value.trim(); if (!v) { $('#ptxt').focus(); return toast('하자 내용을 붙여 넣어 주세요.'); } const l = (await import('./pdfin.js?v=19')).parseText(v); if (!l.length) return toast('하자 내용을 찾지 못했습니다.'); reviewSheet(l); },
  impall() { const on = !IMP.list.some((q) => q.on); IMP.list.forEach((q) => { q.on = on; }); $$('[data-imp]').forEach((c) => { c.checked = on; }); impCount(); },
  async impsave() {
    const b = $('[data-act=impsave]'), n = new Date(), at = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`, add = []; b.disabled = true; b.textContent = '담는 중입니다';
    try { for (const [i, q] of IMP.list.entries()) if (q.on) { const id = 'f' + (Date.now() * 1000 + i); if (q.p) await phPut(id, q.p); add.push({ id, r: q.r, t: q.t, s: q.s || 0, no: q.no || '', p: !!q.p, p2: false, log: [[at, q.s || 0]], at }); } } catch { add.forEach((f) => phDel(f.id).catch(() => {})); impCount(); return toast('사진을 저장하지 못했습니다. 휴대폰 저장 공간을 확인하세요.'); }
    const old = S.fix; S.fix = [...add, ...S.fix]; if (!save()) { S.fix = old; add.forEach((f) => phDel(f.id).catch(() => {})); return impCount(); }
    IMP = null; sh.close(); render(true); toast(`${add.length}건을 장부에 담았습니다`);
  },
  async savefix() {
    const t = $('#ft').value.trim(); if (!t) { $('#ft').focus(); return toast('무엇이 문제인지 적어 주세요.'); }
    const n = new Date(), id = FXD.id || 'f' + Date.now(), old = S.fix.find((x) => x.id === id);
    try { if (FXD.ch.fp) await phPut(id, FXD.fp); if (FXD.ch.fp2) await phPut(id + 'b', FXD.fp2); } catch { return toast('사진을 저장하지 못했습니다. 저장 공간을 확인하세요.'); }
    const now = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`, st = +$('[data-fs][aria-pressed=true]').dataset.fs, log = old ? old.log || [] : [];
    if (!old || old.s !== st) log.push([now, st]);
    const v = { id, r: $('[data-fr][aria-pressed=true]').dataset.fr, t, s: st, no: $('#fn').value.trim(), p: !!FXD.fp, p2: !!FXD.fp2, log, at: old ? old.at : now };
    if (old) Object.assign(old, v); else S.fix.unshift(v);
    save(); sh.close(); render(true); toast('장부에 저장했습니다');
  },
  delfix() { ask('이 하자를 지울까요?', '사진도 함께 지워지고 되돌릴 수 없습니다.', 'delfix2', '지우기'); },
  delfix2() { S.fix = S.fix.filter((x) => x.id !== FXD.id); phDel(FXD.id).catch(() => {}); phDel(FXD.id + 'b').catch(() => {}); save(); sh.close(); render(true); toast('지웠습니다'); },
  sharefix() { const u = me(); send('하자 보수 장부', `[하자 보수 장부]${u ? ` ${u.d}동 ${u.ho}호` : ''}\n` + S.fix.map((f, i) => `${i + 1}. ${f.r}: ${f.t} (${FX[f.s]}${f.no ? ', 접수번호 ' + f.no : ''})`).join('\n')); },
  share: () => send('용곡호반 2블럭', '용곡 2블럭 입주예정자용 앱입니다. 동·호수만 고르면 평면도, 창 크기, 할 일이 우리 집에 맞게 열려요. (비공식)', I.base + 'hoban2bl/'),
  async backup() {
    const photos = {}; for (const f of S.fix) for (const k of [f.p && f.id, f.p2 && f.id + 'b']) if (k) photos[k] = await phGet(k).catch(() => null);
    const a = document.createElement('a'), n = new Date(); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'hoban2bl', v: 1, state: S, photos })], { type: 'application/json' }));
    a.download = `용곡호반2블럭_기록_${n.getMonth() + 1}월${n.getDate()}일.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('기록 파일을 받았습니다');
  },
  restore: () => $('#rf').click(),
  taxreset() { S.tax = Tax.reset(S); save(); render(true); toast('처음 값으로 돌렸습니다'); },
  wipe() { ask('기록을 모두 지울까요?', '되돌릴 수 없습니다. 필요하면 먼저 설정에서 파일로 받아 두세요.', 'wipe2', '모두 지우기'); },
  async wipe2() { localStorage.removeItem(KEY); await ph('readwrite', (s) => s.clear()).catch(() => {}); location.hash = ''; location.reload(); },
  async install() { // 한 번 눌러 바로 설치 창. 안 되는 브라우저만 방법을 보여 준다
    if (inKakao) { location.href = outUrl; setTimeout(() => { if (!document.hidden) installSheet(); }, 1500); return; }
    const p = window.__ins; if (!p) return installSheet(); window.__ins = null; p.prompt(); const c = await p.userChoice.catch(() => null); if (c && c.outcome !== 'accepted') toast('설정에서 언제든 설치할 수 있습니다');
  }, howto() { installSheet(); }, insgo() { sh.close(); A.install(); }
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-copy],[data-os],[data-video],[data-act],[data-tool],[data-nav],[data-tab],[data-done],[data-task],[data-deltask],[data-phase],[data-seg],[data-newsg],[data-near],[data-pb],[data-psize],[data-tt],[data-tn],[data-tc],[data-tw],[data-fix],[data-news],[data-dong],[data-pd],[data-pl],[data-fs],[data-fr],[data-car]'); if (!b) return;
  if (b.dataset.copy) return copyAddr(b.dataset.copy);
  if (b.dataset.video) { const v = document.createElement('video'); Object.assign(v, { controls: true, playsInline: true, src: `assets/video/${b.dataset.video}.mp4`, poster: `assets/video/${b.dataset.video}.webp`, className: 'vv' }); v.onerror = () => toast('영상을 열지 못했습니다. 인터넷 연결을 확인하세요.'); b.replaceWith(v); v.focus({ preventScroll: true }); v.scrollIntoView({ block: 'end' }); return v.play().catch(() => {}); }
  if (b.dataset.os) { hos = b.dataset.os; $('#hw').innerHTML = Howto(hos); return $(`#hw [data-os=${hos}]`).focus({ preventScroll: true }); }
  const x = b.dataset, press = (sel) => $$(sel).forEach((q) => q.setAttribute('aria-pressed', q === b));
  if (x.act) return A[x.act]();
  if (x.tab) return tab(x.tab);
  if (x.nav) { if (sh.open) sh.close(); fairTo = x.to || ''; return nav(x.nav); }
  if (x.tool) { if (sh.open) sh.close(); return openTool(x.tool, x.room); }
  if (x.task) return taskSheet(x.task);
  if (x.done) {
    const t = allTasks().find((q) => q.id === x.done), was = !!S.done[x.done]; if (was) delete S.done[x.done]; else S.done[x.done] = 1;
    save(); if (sh.open) sh.close(); if (!was && navigator.vibrate) navigator.vibrate(12);
    render(true); const f = $(`.win[data-done="${x.done}"]`); if (f) { f.focus({ preventScroll: true }); if (!was) f.classList.add('lit'); }
    return toast(was ? `"${t.t}" 다시 할 일로 돌렸습니다` : `"${t.t}" 마쳤습니다`);
  }
  if (x.deltask) { S.mine = S.mine.filter((t) => t.id !== x.deltask); delete S.done[x.deltask]; save(); sh.close(); render(true); return toast('할 일을 지웠습니다'); }
  if (x.phase) { phase = +x.phase; render(true); $('#view').scrollTop = 0; return; }
  if (x.seg) { seg = +x.seg; return render(); }
  if (x.newsg) { newsG = +x.newsg; return render(); }
  if (x.near) { nearG = +x.near; return render(); }
  if (x.pb) { Object.assign(Price.S, { b: +x.pb, size: 0, n: 12 }); render(); return $(`[data-pb="${x.pb}"]`).focus({ preventScroll: true }); }
  if (x.psize) { Object.assign(Price.S, { size: +x.psize, n: 12 }); render(true); return $(`[data-psize="${x.psize}"]`).focus({ preventScroll: true }); }
  if (x.tt) { Tax.T.tab = +x.tt; render(); return $(`[data-tt="${x.tt}"]`).focus({ preventScroll: true }); }
  if (x.tn || x.tc || x.tw) { S.tax = { ...S.tax, ...(x.tn ? { n: +x.tn } : x.tc ? { c: x.tc } : { w: x.tw }) }; save(); render(true); return $(x.tn ? `[data-tn="${x.tn}"]` : x.tc ? `[data-tc="${x.tc}"]` : `[data-tw="${x.tw}"]`).focus({ preventScroll: true }); }
  if (x.fix) return fixForm(x.fix);
  if (x.news) { const q = NEWS.find((n) => n.id === x.news); if (q) { S.read[q.id] = 1; save(); render(true); sheet(esc(q.title), `<p class="sub" style="margin-bottom:10px">${FROMT[q.from] || '앱 소식'}, ${kd(day(q.date))}</p>` + newsBody(q)); } return; }
  if (x.dong) { $('#mapinfo').innerHTML = mapInfo(x.dong); $$('.map .d').forEach((g) => g.style.opacity = g.dataset.dong === x.dong || S.home && g.dataset.dong === S.home.d ? 1 : .5); return; }
  if (x.pd) { P = { d: x.pd }; return drawPick(); }
  if (x.pl) { const w = D[P.d].w.find((q) => q.l === +x.pl); P.l = +x.pl; if (P.f && (P.f < w.lo || P.f > w.hi)) P.f = null; return drawPick(); }
  if (x.fs) return press('[data-fs]');
  if (x.fr) return press('[data-fr]');
  if (x.car) { carH = Math.min(450, Math.max(100, (carH || 190) + +x.car)); $('#carh').value = carH; $('#parkout').innerHTML = parkOut(); }
});
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.map .d')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
document.addEventListener('input', (e) => {
  if (e.target.matches('[data-memo]')) { S.memo = e.target.value; clearTimeout(save.t); save.t = setTimeout(() => { save.t = 0; save(); }, 300); }
  if (e.target.dataset.tx) { Tax.type(e.target, me(), S); clearTimeout(save.t); save.t = setTimeout(() => { save.t = 0; save(); }, 300); }
  if (e.target.id === 'carh') { carH = +e.target.value; $('#parkout').innerHTML = parkOut(); }
});
document.addEventListener('change', async (e) => {
  if (e.target.dataset.tx) return Tax.done(e.target, me(), S); // 빈칸은 0으로
  if (e.target.id === 'pdff' && e.target.files[0]) return importPdf(e.target.files[0]);
  if (e.target.dataset.imp) { IMP.list[+e.target.dataset.imp].on = e.target.checked; return impCount(); }
  if (e.target.dataset.hide) { // 누르면 바로 닫힌다. 하루는 오늘 밤 12시까지
    const n = +e.target.dataset.hide; S.hide[e.target.dataset.id] = n === 1 ? today().getTime() + 864e5 : Date.now() + n * 864e5; save(); setTimeout(() => pop.close(), 180); return;
  }
  if (e.target.id === 'pf') { P.f = +e.target.value || null; drawPick(); }
  if (/^fp2?$/.test(e.target.id) && e.target.files[0]) try { const k = e.target.id; FXD[k] = await shrink(e.target.files[0]); FXD.ch[k] = true; const v = $(`#${k}v`); v.src = FXD[k]; v.hidden = false; } catch { toast('이 사진은 열 수 없습니다. 다른 사진을 골라 주세요.'); }
  if (e.target.id === 'rf' && e.target.files[0]) try {
    const o = JSON.parse(await e.target.files[0].text()); if (o.app !== 'hoban2bl' || !o.state) throw 0;
    const s = o.state, arr = (v) => Array.isArray(v) ? v : [], str = (v) => typeof v === 'string' ? v : '', dt = (v) => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '', idOk = (v) => /^[fm]\d+$/.test(v);
    Object.assign(S, { hide: S.hide, home: unitOf(s.home) ? { d: s.home.d, l: s.home.l, f: s.home.f } : null, done: s.done && typeof s.done === 'object' ? s.done : {}, memo: str(s.memo), move: dt(s.move), pay: dt(s.pay), big: !!s.big, tax: Tax.clean(s.tax), seen: true,
      mine: arr(s.mine).filter((t) => idOk(t.id) && I.phases[t.w]).map((t) => ({ id: t.id, w: t.w, t: str(t.t), d: '' })),
      fix: arr(s.fix).filter((f) => idOk(f.id) && FX[f.s] && dt(f.at)).map((f) => ({ id: f.id, r: str(f.r), t: str(f.t), s: f.s, no: str(f.no), p: !!f.p, p2: !!f.p2, at: f.at, log: arr(f.log).filter((l) => Array.isArray(l) && dt(l[0]) && FX[l[1]]) })) });
    for (const k in o.photos || {}) if (/^f\d+b?$/.test(k) && /^data:image\/jpeg;base64,[\w+/=]+$/.test(o.photos[k] || '')) await phPut(k, o.photos[k]);
    save(); sh.close(); render(); toast('기록을 불러왔습니다');
  } catch { toast('이 앱에서 받은 기록 파일이 아닙니다.'); }
});
document.addEventListener('change', (e) => { const k = e.target.dataset.date; if (k) { S[k] = e.target.value; save(); render(true); toast('날짜를 저장했습니다'); } });
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__ins = e; const t = sh.open && $('.insh', sh); if (t) t.innerHTML = insTop(); });
addEventListener('appinstalled', () => { S.noins = true; save(); if (sh.open) sh.close(); render(true); toast('홈 화면에 아이콘이 생겼습니다'); });
addEventListener('pagehide', () => { if (save.t) save(); }); // 쓰다 만 메모만 마저 저장
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
render(); if (new URLSearchParams(location.search).has('install')) { history.replaceState(history.state, '', location.pathname + location.hash); installSheet(); } // 카카오톡에서 넘어온 경우
loadNews();
if (seen && new URLSearchParams(location.search).get('do') === 'fix') { history.replaceState({ n: 0 }, '', './#fix'); show('fix'); fixForm(null); }
})();
