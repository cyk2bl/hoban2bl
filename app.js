(() => {
'use strict';
const U = window.UNITS, I = window.INFO, D = U.dongs;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'hoban2bl-home:v1';

/* ---------- 기록 (이 휴대폰에만) ---------- */
const S = Object.assign({ home: null, done: {}, mine: [], fix: [], memo: '', move: '', pay: '', big: false }, (() => {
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
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>')
};

/* ---------- 우리 동 그림: 실제 층수와 호 순서대로 ---------- */
function sky() {
  const h = +(new URLSearchParams(location.search).get('h') ?? new Date().getHours());
  if (h >= 7 && h < 17) return { k: 'day', a: '#A9C3CF', b: '#F2EDEA', win: '#A5BAC5', tree: '#6F8A78' };
  if (h >= 17 && h < 19 || h >= 5 && h < 7) return { k: 'dusk', a: '#4E7182', b: '#E9C9BB', win: '#59646E', tree: '#4A6258' };
  return { k: 'night', a: '#2E4857', b: '#5B7C8C', win: '#4A5963', tree: '#34504A' };
}
function facade(u) {
  const c = sky(), W = 390, H = 440, G = 398, dong = D[u.d];
  // 남쪽에서 바라볼 때 왼쪽(서쪽)부터
  const mx = (w) => { let s = 0; for (let i = 0; i < w.p.length; i += 2) s += w.p[i]; return s / (w.p.length / 2); };
  const ls = [...dong.w].sort((a, b) => mx(a) - mx(b));
  const top = Math.max(...ls.map((w) => w.hi)), fh = Math.min(8.6, 262 / top);
  const uw = ls.map((w) => ({ 6: 50, 8: 58, 9: 66 }[w.t[0]])), sum = uw.reduce((a, b) => a + b, 0), k = Math.min(1.15, 330 / sum);
  let x = (W - sum * k) / 2, o = '', mine = '';
  const body = ['#63676E', '#7C8188', '#565A61', '#74797F', '#5E6269'];
  ls.forEach((w, i) => {
    const bw = uw[i] * k, y = G - w.hi * fh - 5, cw = (bw - 8) / 4;
    o += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${(G - y).toFixed(1)}" fill="${body[i % 5]}"/>`;
    let win = '';
    for (let f = w.lo; f <= w.hi; f++) {
      const wy = G - f * fh + fh * .2;
      for (let j = 0; j < 4; j++) win += `M${(x + 4 + j * cw + .9).toFixed(1)} ${wy.toFixed(1)}h${(cw - 1.8).toFixed(1)}v${(fh * .6).toFixed(1)}h-${(cw - 1.8).toFixed(1)}z`;
      if (w.l === u.l && f === u.f) {
        const cx = x + bw / 2, cy = wy + fh * .3;
        mine = `<g class="mine"><ellipse cx="${cx}" cy="${cy}" rx="${bw * .95}" ry="26" fill="url(#gl)"/><rect x="${x + 2}" y="${wy - 1.6}" width="${bw - 4}" height="${fh * .6 + 3.2}" fill="#FFC95C"/><path d="M${x + 2 + cw + 2} ${wy - 1.6}v${fh * .6 + 3.2}m${cw} 0v-${fh * .6 + 3.2}m${cw} 0v${fh * .6 + 3.2}" stroke="#A97610" stroke-width="1"/></g>`;
      }
    }
    o += `<path d="${win}" fill="${c.win}"/>`;
    // 시안의 흰 세로선
    for (const j of [0, 2, 4]) o += `<rect x="${(x + 4 + j * cw - 1).toFixed(1)}" y="${(y + 3).toFixed(1)}" width="2" height="${(G - y - fh * 2.4).toFixed(1)}" fill="#EDEFF0" opacity="${c.k === 'night' ? .55 : .9}"/>`;
    // 1층이 뚫린 줄(필로티)
    if (w.lo > 1) o += `<rect x="${(x + 5).toFixed(1)}" y="${(G - fh * (w.lo - 1)).toFixed(1)}" width="${(bw - 10).toFixed(1)}" height="${(fh * (w.lo - 1)).toFixed(1)}" fill="#33383E"/>`;
    if (I.crown.includes(u.d) && w.hi === top && !o.includes('crown')) o += `<g class="crown"><rect x="${x + 6}" y="${y - 9}" width="${bw - 12}" height="2.500" fill="#EDEFF0"/><path d="M${x + 9} ${y - 7}v7M${x + bw - 9} ${y - 7}v7" stroke="#EDEFF0" stroke-width="1.500"/></g>`;
    x += bw;
  });
  const tree = (tx, r) => `<path d="M${tx} ${G + 6}v-${r}" stroke="${c.tree}" stroke-width="2.500"/><ellipse cx="${tx}" cy="${G - r}" rx="${r * .8}" ry="${r}" fill="${c.tree}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${u.d}동을 남쪽에서 본 그림. ${u.ho}호에 불이 켜져 있습니다.">
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#FFC95C" stop-opacity=".75"/><stop offset="1" stop-color="#FFC95C" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sk)"/>${o}<path d="M0 ${G}Q195 ${G - 9} 390 ${G}V${H}H0z" fill="${c.tree}"/>${tree(14, 15)}${tree(36, 11)}${tree(352, 12)}${tree(376, 17)}${mine}<text x="195" y="${H - 10}" text-anchor="middle" font-size="12" font-weight="600" fill="#fff">${u.d}동을 남쪽에서 본 위치 그림</text></svg>`;
}

/* ---------- 조각 ---------- */
const toolBtn = (id) => { const t = I.tools[id]; return `<button data-tool="${id}">${IC[id] || ''}<b>${t.n}</b><small>${t.d}</small></button>`; };
const toolRow = (id) => { const t = I.tools[id]; return `<li><button class="row" data-tool="${id}"><span><b>${t.n}</b><small>${t.d}</small></span><i class="chev"></i></button></li>`; };
const allTasks = () => [...I.tasks, ...S.mine];
const dueOf = (t) => { if (!t.due || !S[t.due[0]]) return ''; const d = plus(S[t.due[0]], t.due[1]), n = left(d); return `<p class="due">예상 기한 ${kd(d)}${n >= 0 ? `, ${n}일 남음` : ', 기한이 지났습니다'}</p>`; };
const taskRow = (t) => { const on = !!S.done[t.id]; return `<li class="task ${on ? 'done' : ''}">
<button class="win" data-done="${t.id}" role="checkbox" aria-checked="${on}" aria-label="${esc(t.t)}"><i></i></button>
<div><b>${esc(t.t)}</b>${t.d ? `<p>${esc(t.d)}</p>` : ''}${on ? '' : dueOf(t)}${on ? '' : t.tool ? `<button class="link" data-tool="${t.tool}">${I.tools[t.tool].n} 열기</button>` : t.go ? `<button class="link" data-go="${t.go}">${{ fix: '보수 장부 보기', park: '주차장 높이 보기' }[t.go]}</button>` : ''}${String(t.id).startsWith('m') ? `<button class="link" data-deltask="${t.id}">지우기</button>` : ''}</div></li>`; };
const legal = () => `<footer class="legal"><p>입주예정자가 만든 비공식 앱입니다. 호반건설, 시행사, 관리사무소와 관계없습니다.</p><p>일정과 시설은 바뀔 수 있으니 중요한 일은 공식 안내로 다시 확인하세요. 내용 확인일: ${I.checked}</p><p>첫 화면과 시설 그림은 AI(Gemini)로 그렸고 실제 단지와 다릅니다.</p></footer>`;

/* ---------- 화면 ---------- */
const V = {
  home() {
    const u = me(), now = today(), cur = I.steps.findIndex((s) => now <= day(s.end));
    const next = allTasks().filter((t) => !S.done[t.id]).sort((a, b) => a.w - b.w).slice(0, 3), mv = S.move ? left(day(S.move)) : null;
    const open = S.fix.filter((f) => f.s !== 4).length;
    return `${u ? `<section class="hero ${sky().k}"><div class="hero-txt"><div><h1>${u.d}동 ${u.ho}호</h1><p>${u.t} 타입, ${u.f}층, ${u.o}향</p></div><button class="link" data-act="pick">집 바꾸기</button></div>${facade(u)}</section>`
      : `<div class="band blush"><h1>우리 집을 골라 주세요</h1><p>동과 호수를 고르면 평면도와 창 크기가 우리 집에 맞게 열립니다.</p><div class="btns"><button class="btn" data-act="pick">동·호수 고르기</button></div></div>`}
<section class="band slate"><h2>${mv === null ? '2027년 5월, 입주 예정입니다' : mv > 0 ? `이사까지 ${mv}일 남았습니다` : mv === 0 ? '오늘 이사하는 날입니다' : '새집에서 지낸 지 ' + -mv + '일째입니다'}</h2>
<ol class="steps">${I.steps.map((s, i) => `<li class="${cur < 0 || i < cur ? 'done' : i === cur ? 'now' : ''}"><b>${s.n}</b>${s.d}</li>`).join('')}</ol><p class="sub" style="margin-top:12px">예정일은 바뀔 수 있습니다. 공식 안내가 나오면 그 날짜를 따르세요.</p>
<button class="link" data-act="dates" style="margin-top:14px">${S.move ? `이삿날 ${kd(day(S.move))} 고치기` : '이삿날 넣기'}</button></section>
<section class="band"><h2>이번에 할 일</h2>${next.length ? `<ul class="rows">${next.map(taskRow).join('')}</ul>` : '<p class="empty">할 일을 모두 마쳤습니다.</p>'}
<a class="link" href="#ready" style="margin-top:8px">할 일 모두 보기</a></section>
<section class="band blush"><h2>우리 집에 맞춰 보기</h2><div class="tools">${Object.keys(I.tools).filter((k) => I.tools[k].home).map(toolBtn).join('')}</div></section>
<section class="band"><h2>하자 보수 장부</h2><p class="sub">${S.fix.length ? `적어 둔 ${S.fix.length}건 가운데 ${open}건이 아직 남았습니다.` : '접수한 하자가 제대로 고쳐졌는지 적어 두는 곳입니다.'}</p><div class="btns"><button class="btn line" data-go="fix">${S.fix.length ? '장부 열기' : '첫 하자 적기'}</button></div></section>
<section class="band mist"><ul class="rows"><li><button class="row" data-act="settings"><span><b>설정</b><small>글자 크기, 기록 옮기기, 홈 화면에 추가</small></span><i class="chev"></i></button></li></ul></section>${legal()}`;
  },
  my() {
    const u = me();
    if (!u) return `<div class="top"><h1>우리 집</h1></div><div class="band blush"><p>동과 호수를 먼저 골라 주세요. 평면도, 면적, 햇빛 드는 시간을 보여 드립니다.</p><div class="btns"><button class="btn" data-act="pick">동·호수 고르기</button></div></div>${legal()}`;
    const a = I.area[u.t], bits = [...u.sun[2]].map((c) => parseInt(c, 16).toString(2).padStart(4, '0')).join('');
    return `<div class="top"><div><h1>${u.d}동 ${u.ho}호</h1><p class="sub">${u.t} 타입, ${u.f}층, ${u.o}향</p></div><button class="link" data-act="pick">집 바꾸기</button></div>
<button class="plan" data-act="zoom" aria-label="평면도 크게 보기"><img src="assets/plans/${u.t}.webp" alt="${u.t} 타입 평면도" width="850" height="620"></button>
<section class="band"><p class="sub">평면도를 누르면 크게 볼 수 있습니다. 분양 때 나온 그림이라 실제와 조금 다를 수 있고, 줄에 따라 좌우가 뒤집힌 집도 있습니다.</p>
<dl class="facts" style="margin-top:20px"><dt>전용면적<small>우리 집 안쪽</small></dt><dd>${a[0].toFixed(2)}㎡</dd><dt>공급면적<small>계단·복도까지</small></dt><dd>${a[1].toFixed(2)}㎡ (${(a[1] * .3025).toFixed(1)}평)</dd><dt>계약면적<small>주차장 등까지</small></dt><dd>${a[2].toFixed(2)}㎡</dd><dt>이 줄 층수</dt><dd>${u.w.lo}층부터 ${u.w.hi}층</dd></dl></section>
<section class="band blush"><h2>창마다 커튼 치수</h2><p class="sub">방을 누르면 그 방의 창 크기가 바로 열립니다. 주문하기 전에는 꼭 직접 재세요.</p><div class="chips">${I.rooms[u.t].map((r) => `<button class="chip" data-tool="curtain" data-room="${r}">${r}</button>`).join('')}</div></section>
<section class="band"><h2>방 꾸미기</h2><ul class="rows">${['closet', 'planner'].map(toolRow).join('')}</ul></section>
<section class="band mist"><h2>해가 가장 짧은 날의 햇빛</h2><p class="sub">동짓날(12월 22일) 거실 창에 해가 드는 시간입니다. 1년 가운데 가장 적은 날이라 다른 날은 대체로 이보다 많습니다.</p>
<div class="sunbar" role="img" aria-label="햇빛 합계 ${hm(u.sun[0])}, 이어서 ${hm(u.sun[1])}">${[...bits].map((b) => `<i class="${b === '1' ? 'on' : ''}"></i>`).join('')}</div><div class="sunax"><span>오전 8시 30분</span><span>낮 12시 30분</span><span>오후 4시 30분</span></div>
<dl class="facts" style="margin-top:16px"><dt>모두 더하면</dt><dd>${hm(u.sun[0])}</dd><dt>가장 길게 이어서</dt><dd>${hm(u.sun[1])}</dd></dl>
<p class="sub" style="margin-top:12px">동, 층, 주변 건물을 넣은 3D 모형으로 계산한 예상값이라 실제와 다를 수 있습니다.</p><button class="link" data-tool="sun">3D로 다른 달도 보기</button></section>
<section class="band"><h2>우리 집 메모</h2><p class="sub">잰 치수, 벽지 번호, 업체 이름을 적어 두세요. 현관 비밀번호는 적지 마세요.</p><textarea data-memo aria-label="우리 집 메모" placeholder="예) 안방 창 폭 3,010 / 냉장고 자리 폭 920">${esc(S.memo)}</textarea></section>${legal()}`;
  },
  ready() {
    const ts = allTasks(), n = ts.filter((t) => S.done[t.id]).length;
    const first = I.phases.findIndex((_, i) => ts.some((t) => t.w === i && !S.done[t.id]));
    return `<div class="top"><h1>입주 준비</h1></div>
<section class="band slate"><h2>${n === ts.length ? '창마다 불이 다 켜졌습니다' : `${ts.length}개 가운데 ${n}개를 마쳤습니다`}</h2><p class="sub">하나 마칠 때마다 창에 불이 켜집니다.</p><div class="lights" aria-hidden="true">${ts.map((t) => `<i class="${S.done[t.id] ? 'on' : ''}"></i>`).join('')}</div></section>
<section class="band">${I.phases.map((p, i) => { const l = ts.filter((t) => t.w === i), dn = l.filter((t) => S.done[t.id]).length, op = openPhase.has(i) || (!openPhase.size && i === Math.max(first, 0)); return `<button class="phase" data-phase="${i}" aria-expanded="${op}"><b>${p}</b><span class="sub">${dn === l.length ? '다 했음' : `${l.length - dn}개 남음`}</span></button><div ${op ? '' : 'hidden'}><ul class="rows">${l.map(taskRow).join('')}</ul></div>`; }).join('')}
<div class="btns"><button class="btn line" data-act="addtask">내 할 일 더하기</button></div></section>
<section class="band mist"><h2>날짜를 넣으면 기한이 나옵니다</h2><p class="sub">${S.move || S.pay ? [S.move && `이삿날 ${kd(day(S.move))}`, S.pay && `잔금일 ${kd(day(S.pay))}`].filter(Boolean).join(', ') : '이삿날과 잔금 내는 날을 넣으면 전입신고와 취득세 마감일을 계산합니다.'}</p><div class="btns"><button class="btn line" data-act="dates">${S.move || S.pay ? '날짜 고치기' : '날짜 넣기'}</button></div></section>
<section class="band" id="fix"><h2>하자 보수 장부</h2><p class="sub">채들 앱에 접수한 하자를 옮겨 적고, 고쳐졌는지 직접 확인하세요. 접수는 채들 앱에서 해야 합니다.</p>
${S.fix.length ? `<ul class="rows" style="margin-top:14px">${S.fix.map((f) => `<li><button class="fx" data-fix="${f.id}">${f.p ? `<img data-ph="${f.id}" alt="">` : ''}<span><span class="tag s${f.s}">${FX[f.s]}</span><b style="display:block;margin-top:5px">${esc(f.r)}, ${esc(f.t)}</b><small>${kd(day(f.at))} 기록${f.no ? `, 접수번호 ${esc(f.no)}` : ''}</small></span><i class="chev" style="margin-top:28px"></i></button></li>`).join('')}</ul>` : '<p class="empty">아직 적은 하자가 없습니다.</p>'}
<div class="btns"><button class="btn" data-act="addfix">하자 적기</button>${S.fix.length ? '<button class="btn line" data-act="sharefix">목록 보내기</button>' : ''}</div></section>
<section class="band blush"><h2>하자인지 헷갈릴 때</h2><ul class="rows">${['haja', 'finder'].map(toolRow).join('')}</ul></section>
<section class="band"><h2>하자 종류마다 고쳐 달라고 할 수 있는 기간</h2><p class="sub">세대 안은 집을 넘겨받은 날부터, 함께 쓰는 곳은 사용검사일부터 셉니다.</p><div class="warranty" style="margin-top:18px">${I.warranty.map(([y, t]) => `<b>${y}년</b><span>${t}</span>`).join('')}</div><p class="sub" style="margin-top:16px">공동주택관리법 시행령 별표 4를 쉽게 줄인 것입니다.</p></section>
<section class="band mist"><h2>돈 준비</h2><ul class="rows">${['loan', 'rate'].map(toolRow).join('')}</ul></section>${legal()}`;
  },
  complex() {
    return `<div class="top"><div><h1>우리 단지</h1><p class="sub">15개 동, 1,284세대</p></div></div>${siteMap()}<div class="mapinfo" id="mapinfo" aria-live="polite">${mapInfo(S.home ? S.home.d : null)}</div>
<section class="band"><h2>함께 쓰는 시설</h2><p class="sub">커뮤니티 시설은 204동과 212동 쪽에 있습니다. 그림은 분위기를 보여 주려고 새로 그린 것이라 실제 모습과 다릅니다.</p><div class="fac">${I.facilities.map((f) => `<div><img src="assets/fac/${f.img}.webp" alt="" loading="lazy" width="418" height="370"><b>${f.n}</b><small>${f.d}</small></div>`).join('')}</div><p class="sub" style="margin-top:20px">그 밖에 ${I.others}이 있습니다. 여는 시간과 이용료는 입주 뒤 정해집니다.</p></section>
<section class="band mist" id="park"><h2>이 차, 지하주차장에 들어갈까요?</h2><label class="f" for="carh">차 높이(cm)</label><input type="number" id="carh" inputmode="numeric" min="100" max="450" value="${carH}"><div class="park" id="parkout">${parkOut()}</div><p class="sub" style="margin-top:12px">2022년 입주자모집공고에 적힌 높이입니다. 배관 때문에 더 낮은 곳이 있을 수 있으니 현장 표지를 확인하세요. 루프박스와 짐 높이도 더하세요.</p></section>
<section class="band"><h2>가까운 곳</h2>${I.places.map((g) => `<h3 style="margin-top:20px">${g.g}</h3><ul class="rows" style="margin-top:8px">${g.l.map(([n, d, id]) => `<li><a class="row" href="https://place.map.kakao.com/${id}" target="_blank" rel="noopener"><span><b>${n}</b><small>${d}</small></span><i class="chev"></i></a></li>`).join('')}</ul>`).join('')}<p class="sub" style="margin-top:12px">누르면 카카오맵이 열립니다. 문 여는 시간은 그곳에서 확인하세요.</p></section>
<section class="band blush"><h2>전화와 누리집</h2><ul class="rows">${I.calls.map(([n, t, d]) => `<li><a class="row" href="tel:${t}"><span><b>${n} ${t}</b><small>${d}</small></span><i class="chev"></i></a></li>`).join('')}${I.links.map(([n, h]) => `<li><a class="row" href="${h}" target="_blank" rel="noopener"><span><b>${n}</b></span><i class="chev"></i></a></li>`).join('')}</ul></section>${legal()}`;
  }
};
const FX = ['접수함', '보수 중', '확인할 차례', '다시 요청', '확인 끝'], openPhase = new Set();
let carH = 190;

/* ---------- 단지 지도 ---------- */
const pts = (p) => { let s = ''; for (let i = 0; i < p.length; i += 2) s += p[i] + ',' + p[i + 1] + ' '; return s; };
function siteMap() {
  const m = S.home && S.home.d;
  const mid = (d) => { let x = 0, y = 0, n = 0; D[d].w.forEach((w) => { for (let i = 0; i < w.p.length; i += 2) { x += w.p[i]; y += w.p[i + 1]; n++; } }); return [x / n, y / n]; };
  return `<svg class="map" viewBox="-96 -140 326 440" role="group" aria-label="단지 배치도. 위쪽이 북쪽입니다.">
<rect x="-96" y="-140" width="326" height="440" fill="#DDE4E3"/>
${U.out.map((o) => `<polygon points="${pts(o.p)}" fill="#C3CCCF"/>`).join('')}
<polygon points="${pts(U.site)}" fill="#F7F2EF" stroke="#fff" stroke-width="3"/>
<polygon points="144,138.200 193.400,138.200 192.700,151.400 144,151.400" fill="#C9CFD3"/><text x="168" y="147" font-size="7.500" fill="#4A535B" text-anchor="middle">동쪽 출입구</text>
${U.fac.map((f) => `<polygon points="${pts(f.p)}" fill="#D9A79B"/>`).join('')}
${Object.keys(D).map((d) => { const [x, y] = mid(d), on = d === m; return `<g class="d" data-dong="${d}" tabindex="0" role="button" aria-label="${d}동">${D[d].w.map((w) => `<polygon points="${pts(w.p)}" fill="${on ? '#FFC95C' : '#47697A'}" stroke="${on ? '#A97610' : '#47697A'}" stroke-width=".8"/>`).join('')}<circle cx="${x}" cy="${y}" r="19" fill="transparent"/><text x="${x}" y="${y + 4.500}" font-size="13" font-weight="800" text-anchor="middle" fill="${on ? '#33363B' : '#fff'}" stroke="${on ? '#FFC95C' : '#47697A'}" stroke-width="4.500" paint-order="stroke">${d}</text></g>`; }).join('')}
<g font-size="8" fill="#6B3A31" font-weight="700" text-anchor="middle"><text x="-31" y="32" text-anchor="end">돌봄센터</text><text x="126" y="57" text-anchor="start">어린이집</text><text x="48" y="-22">경로당</text><text x="80" y="246" text-anchor="end">상가</text></g>
<g font-size="9" fill="#5D686E" text-anchor="middle"><text x="70" y="262" text-anchor="end">주출입구</text><path d="M72 259h8m-3-3l3 3-3 3" stroke="#5D686E" fill="none"/><text x="-93" y="70" text-anchor="start">두레현대</text><text x="-93" y="112" text-anchor="start">신용초 방향</text><text x="120" y="289">용곡중 방향</text><text x="226" y="6" text-anchor="end">동일하이빌</text></g>
<g transform="translate(212 -118)"><path d="M0-12l5 14-5-3.500-5 3.500z" fill="#47697A"/><text y="14" font-size="9" font-weight="700" text-anchor="middle" fill="#47697A">북</text></g></svg>`;
}
function mapInfo(d) {
  if (!d) return '<b>동을 눌러 보세요</b><p class="sub">층수와 타입을 알려 드립니다.</p>';
  const w = D[d].w, n = w.reduce((a, x) => a + x.s.length, 0), my = S.home && S.home.d === d;
  return `<b>${d}동${my ? ', 우리 동' : ''}</b><p>${Math.max(...w.map((x) => x.hi))}층, ${n}세대, ${[...new Set(w.map((x) => x.t))].sort().join('·')} 타입</p>${I.crown.includes(d) ? '<p class="sub">밤에 옥상 조명이 켜지는 동입니다.</p>' : ''}`;
}
function parkOut() {
  if (!(carH >= 100 && carH <= 450)) return '<p>차 높이를 100에서 450 사이로 넣어 주세요.</p>';
  const row = (n, h) => { const g = h - carH; return `<div><span>${n} <small>${(h / 100).toFixed(1)}m</small></span><span class="${g < 10 ? 'no' : ''}">${g < 0 ? `${-g}cm 넘쳐서 못 갑니다` : g < 10 ? `${g}cm뿐이라 위험합니다` : `${g}cm 여유`}</span></div>`; };
  return I.park.lanes.map(([n, h]) => row(n + ' 찻길 높이', h)).join('') + row('주차칸 높이', I.park.bay).replace('못 갑니다', '못 댑니다');
}

/* ---------- 이동 ---------- */
const TAB = [['home', '홈'], ['my', '우리 집'], ['ready', '준비'], ['complex', '단지']];
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let seen = !!S.home || !!S.seen;
const route = () => { const h = location.hash.slice(1); return V[h] ? h : 'home'; };
function render(keep) {
  document.documentElement.classList.toggle('big', !!S.big);
  if (!seen) return welcome();
  const r = route(), y = scrollY;
  $('#view').className = ''; $('#view').innerHTML = V[r]();
  $('#nav').innerHTML = TAB.map(([k, n]) => `<a href="#${k}" ${k === r ? 'aria-current="page"' : ''}>${IC[k]}${n}</a>`).join('');
  document.title = r === 'home' ? '우리 2블럭' : `${TAB.find((t) => t[0] === r)[1]} - 우리 2블럭`;
  scrollTo(0, keep ? y : 0);
  $$('[data-ph]').forEach(async (im) => { const v = await phGet(im.dataset.ph).catch(() => null); if (v) im.src = v; else im.remove(); });
}
function welcome() {
  $('#nav').innerHTML = '';
  $('#view').innerHTML = `<div class="welcome" style="background-image:linear-gradient(rgba(44,69,82,.25),rgba(44,69,82,0) 45%,rgba(44,69,82,.0) 60%,rgba(44,69,82,.82)),url(assets/welcome.webp)"><div><h1>우리 집에<br>불을 켜 볼까요</h1><p>동과 호수만 고르면 평면도, 창 크기, 할 일이 우리 집에 맞게 열립니다.</p></div><div class="foot"><button class="btn" data-act="pick">동·호수 고르기</button><button class="link" data-act="skip">먼저 둘러보기</button><small>용곡 2블럭 입주예정자가 만든 비공식 앱입니다. 고른 집은 이 휴대폰에만 저장됩니다.</small></div></div>`;
}
const jump = (id) => { const go = () => { const e = document.getElementById(id); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; const t = { fix: 'ready', park: 'complex' }[id]; if (route() !== t) { location.hash = t; setTimeout(go, 80); } else go(); };

/* ---------- 도구 열기 ---------- */
function openTool(id, room) {
  const t = I.tools[id], u = me(); let url = I.base + t.path;
  if (u && id === 'curtain') url += '#' + encodeURIComponent(u.t) + '/' + encodeURIComponent(room || '거실');
  if (u && id === 'closet') url += '#' + encodeURIComponent(u.t) + '/' + encodeURIComponent('안방+드레스룸');
  // 같은 주소(cyk2bl.github.io)에 있을 때만: 아직 고른 적 없는 도구에 우리 집 타입을 넣어 둔다
  if (u) try {
    if (id === 'planner') localStorage.setItem('hoban2bl-v2:last', u.t);
    if (id === 'finder') { const k = '2bl-defect-finder-v1', o = JSON.parse(localStorage.getItem(k) || '{}'); if (!o.dong) localStorage.setItem(k, JSON.stringify({ ...o, type: u.t, dong: u.d, ho: String(u.ho) })); }
  } catch { /* 저장이 막힌 브라우저 */ }
  if (!navigator.onLine) return toast('인터넷에 연결한 뒤 열어 주세요.');
  const b = $('#tool');
  b.innerHTML = `<header><button data-act="closetool">‹ 앱으로</button><b>${t.n}</b><a href="${url}" target="_blank" rel="noopener">새 창</a></header><iframe src="${url}" title="${t.n}" allow="clipboard-write; web-share; camera; fullscreen; gyroscope; accelerometer"></iframe>`;
  b.hidden = false; document.body.style.overflow = 'hidden';
  history.pushState({ tool: 1 }, '', location.href); b.querySelector('button').focus();
}
function closeTool() { const b = $('#tool'); if (b.hidden) return; b.hidden = true; b.innerHTML = ''; document.body.style.overflow = ''; }

/* ---------- 창 ---------- */
const sh = $('#sheet');
function sheet(title, body, cls = '') { sh.innerHTML = `<div class="sh"><h2>${title}</h2><button class="x" data-act="close">닫기</button></div><div class="sb ${cls}">${body}</div>`; if (!sh.open) sh.showModal(); sh.scrollTop = 0; }
sh.addEventListener('click', (e) => { if (e.target === sh) sh.close(); });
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
function dates() {
  sheet('날짜 넣기', `<p class="sub">정해진 것만 넣어도 됩니다.</p><label class="f">이삿날<input type="date" id="dmove" value="${S.move}"></label><label class="f">잔금 내는 날<input type="date" id="dpay" value="${S.pay}"></label><div class="btns"><button class="btn" data-act="setdates">저장</button></div>`);
}
let FXD = null;
async function fixForm(id) {
  const f = S.fix.find((x) => x.id === id), get = (k) => phGet(k).catch(() => null), img = f && f.p ? await get(id) : null, img2 = f && f.p2 ? await get(id + 'b') : null; FXD = { id, fp: img, fp2: img2, ch: {} };
  const pic = (k, n, v) => `<label class="f">${n}<input type="file" id="${k}" accept="image/*"></label><img id="${k}v" class="pv" alt="${n}" ${v ? `src="${v}"` : 'hidden'}>`;
  const rooms = ['거실', '주방', '안방', '침실1', '침실2', '알파룸', '드레스룸', '욕실', '현관', '발코니', '다용도실', '공용부'];
  sheet(f ? '하자 고치기' : '하자 적기', `<label class="f" for="fr">어디</label><select id="fr">${rooms.map((r) => `<option ${f && f.r === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
<label class="f">무엇이 문제인가요<input type="text" id="ft" maxlength="80" value="${esc(f ? f.t : '')}" placeholder="예) 창문 옆 벽지가 들떴음"></label>
<h3 style="margin:18px 0 8px">지금 상태</h3><div class="chips">${FX.map((n, i) => `<button class="chip" data-fs="${i}" aria-pressed="${(f ? f.s : 0) === i}">${n}</button>`).join('')}</div>
<label class="f">채들 접수번호 (있으면)<input type="text" id="fn" maxlength="30" value="${esc(f ? f.no : '')}"></label>
${pic('fp', '하자 사진', img)}${pic('fp2', '고친 뒤 사진', img2)}${f && f.log && f.log.length ? `<h3 style="margin:20px 0 6px">지난 기록</h3>${f.log.map(([d, s]) => `<p class="sub">${kd(day(d))} ${FX[s]}</p>`).join('')}` : ''}
<div class="btns">${f ? '<button class="btn warn" data-act="delfix">지우기</button>' : ''}<button class="btn" data-act="savefix">저장</button></div>`);
}
const shrink = (file) => new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); }; im.onerror = no; im.src = u; });
function settings() {
  const ios = /iPhone|iPad/.test(navigator.userAgent);
  sheet('설정', `<h3>글자 크기</h3><div class="chips" style="margin-top:10px"><button class="chip" data-big="0" aria-pressed="${!S.big}">보통</button><button class="chip" data-big="1" aria-pressed="${!!S.big}">크게</button></div>
<h3 style="margin-top:26px">홈 화면에 추가</h3><p class="sub" style="margin-top:4px">${ios ? '사파리에서 아래 공유 단추를 누르고 "홈 화면에 추가"를 고르세요.' : '크롬 메뉴(점 세 개)에서 "홈 화면에 추가"를 고르세요. 카카오톡에서 열었다면 먼저 다른 브라우저로 여세요.'}</p>${window.__ins ? '<div class="btns"><button class="btn line" data-act="install">홈 화면에 추가</button></div>' : ''}
<h3 style="margin-top:26px">기록 옮기기</h3><p class="sub" style="margin-top:4px">기록은 이 휴대폰에만 있습니다. 휴대폰을 바꾸거나 인터넷 기록을 지우기 전에 파일로 받아 두세요. 가족 휴대폰에서 보려면 이 파일을 보내서 불러오면 됩니다. 자동으로 함께 바뀌지는 않습니다.</p><div class="btns"><button class="btn line" data-act="backup">파일로 받기</button><button class="btn line" data-act="restore">파일 불러오기</button></div><input type="file" id="rf" accept=".json,application/json" hidden>
<h3 style="margin-top:26px">이웃에게 알리기</h3><p class="sub" style="margin-top:4px">앱 주소만 갑니다. 내 기록은 가지 않습니다.</p><div class="btns"><button class="btn line" data-act="share">앱 주소 보내기</button></div>
<h3 style="margin-top:26px">모두 지우기</h3><p class="sub" style="margin-top:4px">고른 집, 할 일, 하자 장부, 메모가 이 휴대폰에서 사라집니다.</p><div class="btns"><button class="btn warn" data-act="wipe">기록 모두 지우기</button></div>`);
}
const ask = (t, d, act, label) => sheet(t, `<p>${d}</p><div class="btns"><button class="btn line" data-act="close">그대로 두기</button><button class="btn warn" data-act="${act}">${label}</button></div>`);
async function send(title, text, url) {
  try { if (navigator.share) return await navigator.share(url ? { title, text, url } : { title, text }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + (url ? '\n' + url : '')); toast('복사했습니다. 카카오톡에 붙여 넣으세요.'); } catch { sheet(title, `<textarea readonly style="min-height:220px">${esc(text + (url ? '\n' + url : ''))}</textarea><p class="sub">길게 눌러 복사하세요.</p>`); }
}
function toast(m) { const t = $('#toast'); t.textContent = m; (sh.open ? sh : document.body).append(t); t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
sh.addEventListener('close', () => document.body.append($('#toast')));

/* ---------- 단추 ---------- */
const A = {
  pick, dates, settings, close: () => sh.close(),
  skip() { seen = S.seen = true; save(); render(); },
  setpick() { S.home = { d: P.d, l: P.l, f: P.f }; seen = S.seen = true; save(); sh.close(); if (route() === 'complex' || route() === 'ready') location.hash = 'home'; render(); toast(`${P.d}동 ${P.f * 100 + P.l}호로 정했습니다`); },
  setdates() { S.move = $('#dmove').value; S.pay = $('#dpay').value; save(); sh.close(); render(true); toast('날짜를 저장했습니다'); },
  zoom() { const u = me(); sheet(`${u.t} 평면도`, `<div class="zoom"><img src="assets/plans/${u.t}.webp" alt="${u.t} 타입 평면도 확대"></div><p class="sub">손가락으로 밀어서 보세요.</p>`); },
  closetool() { closeTool(); if (history.state && history.state.tool) history.back(); },
  addtask() { sheet('내 할 일 더하기', `<label class="f">할 일<input type="text" id="mt" maxlength="40" placeholder="예) 에어컨 설치 예약"></label><label class="f">언제<select id="mw">${I.phases.map((p, i) => `<option value="${i}">${p}</option>`).join('')}</select></label><div class="btns"><button class="btn" data-act="savetask">저장</button></div>`); },
  savetask() { const t = $('#mt').value.trim(); if (!t) return toast('할 일을 적어 주세요.'); const w = +$('#mw').value; S.mine.push({ id: 'm' + Date.now(), w, t, d: '' }); openPhase.add(w); save(); sh.close(); render(true); toast('할 일을 저장했습니다'); },
  addfix: () => fixForm(null),
  async savefix() {
    const t = $('#ft').value.trim(); if (!t) { $('#ft').focus(); return toast('무엇이 문제인지 적어 주세요.'); }
    const n = new Date(), id = FXD.id || 'f' + Date.now(), old = S.fix.find((x) => x.id === id);
    try { if (FXD.ch.fp) await phPut(id, FXD.fp); if (FXD.ch.fp2) await phPut(id + 'b', FXD.fp2); } catch { return toast('사진을 저장하지 못했습니다. 저장 공간을 확인하세요.'); }
    const now = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`, st = +$('[data-fs][aria-pressed=true]').dataset.fs, log = old ? old.log || [] : [];
    if (!old || old.s !== st) log.push([now, st]);
    const v = { id, r: $('#fr').value, t, s: st, no: $('#fn').value.trim(), p: !!FXD.fp, p2: !!FXD.fp2, log, at: old ? old.at : now };
    if (old) Object.assign(old, v); else S.fix.unshift(v);
    save(); sh.close(); render(true); toast('장부에 저장했습니다');
  },
  delfix() { ask('이 하자를 지울까요?', '사진도 함께 지워지고 되돌릴 수 없습니다.', 'delfix2', '지우기'); },
  delfix2() { S.fix = S.fix.filter((x) => x.id !== FXD.id); phDel(FXD.id).catch(() => {}); phDel(FXD.id + 'b').catch(() => {}); save(); sh.close(); render(true); toast('지웠습니다'); },
  sharefix() { const u = me(); send('하자 보수 장부', `[하자 보수 장부]${u ? ` ${u.d}동 ${u.ho}호` : ''}\n` + S.fix.map((f, i) => `${i + 1}. ${f.r}: ${f.t} (${FX[f.s]}${f.no ? ', 접수번호 ' + f.no : ''})`).join('\n')); },
  share: () => send('우리 2블럭', '용곡 2블럭 입주예정자용 앱입니다. 동·호수만 고르면 평면도, 창 크기, 할 일이 우리 집에 맞게 열려요. (비공식)', I.base + 'hoban2bl/'),
  async backup() {
    const photos = {}; for (const f of S.fix) for (const k of [f.p && f.id, f.p2 && f.id + 'b']) if (k) photos[k] = await phGet(k).catch(() => null);
    const a = document.createElement('a'), n = new Date(); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'hoban2bl', v: 1, state: S, photos })], { type: 'application/json' }));
    a.download = `우리2블럭_기록_${n.getMonth() + 1}월${n.getDate()}일.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('기록 파일을 받았습니다');
  },
  restore: () => $('#rf').click(),
  wipe() { ask('기록을 모두 지울까요?', '되돌릴 수 없습니다. 필요하면 먼저 설정에서 파일로 받아 두세요.', 'wipe2', '모두 지우기'); },
  async wipe2() { localStorage.removeItem(KEY); await ph('readwrite', (s) => s.clear()).catch(() => {}); location.hash = ''; location.reload(); },
  async install() { const p = window.__ins; if (p) { p.prompt(); window.__ins = null; } }
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act],[data-tool],[data-go],[data-done],[data-deltask],[data-phase],[data-fix],[data-dong],[data-pd],[data-pl],[data-fs],[data-big]'); if (!b) return;
  const x = b.dataset;
  if (x.act) return A[x.act]();
  if (x.tool) return openTool(x.tool, x.room);
  if (x.go) return jump(x.go);
  if (x.done) { const ts = allTasks(), t = ts.find((q) => q.id === x.done); if (S.done[x.done]) delete S.done[x.done]; else S.done[x.done] = 1; openPhase.add(t.w); save(); render(true); const f = $(`[data-done="${x.done}"]`); if (f) f.focus({ preventScroll: true }); return toast(S.done[x.done] ? `"${t.t}" 마쳤습니다` : `"${t.t}" 다시 할 일로 돌렸습니다`); }
  if (x.deltask) { S.mine = S.mine.filter((t) => t.id !== x.deltask); delete S.done[x.deltask]; save(); render(true); return toast('할 일을 지웠습니다'); }
  if (x.phase) { const d = b.nextElementSibling; d.hidden = !d.hidden; b.setAttribute('aria-expanded', !d.hidden); $$('[data-phase]').forEach((q) => q.getAttribute('aria-expanded') === 'true' ? openPhase.add(+q.dataset.phase) : openPhase.delete(+q.dataset.phase)); return; }
  if (x.fix) return fixForm(x.fix);
  if (x.dong) { $('#mapinfo').innerHTML = mapInfo(x.dong); $$('.map .d').forEach((g) => g.style.opacity = g.dataset.dong === x.dong || S.home && g.dataset.dong === S.home.d ? 1 : .55); return; }
  if (x.pd) { P = { d: x.pd }; return drawPick(); }
  if (x.pl) { const w = D[P.d].w.find((q) => q.l === +x.pl); P.l = +x.pl; if (P.f && (P.f < w.lo || P.f > w.hi)) P.f = null; return drawPick(); }
  if (x.fs) return $$('[data-fs]').forEach((q) => q.setAttribute('aria-pressed', q === b));
  if (x.big) { S.big = x.big === '1'; save(); render(true); return settings(); }
});
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.map .d')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
document.addEventListener('input', (e) => {
  if (e.target.matches('[data-memo]')) { S.memo = e.target.value; clearTimeout(save.t); save.t = setTimeout(() => { save.t = 0; save(); }, 300); }
  if (e.target.id === 'carh') { carH = +e.target.value; $('#parkout').innerHTML = parkOut(); }
});
document.addEventListener('change', async (e) => {
  if (e.target.id === 'pf') { P.f = +e.target.value || null; drawPick(); }
  if (/^fp2?$/.test(e.target.id) && e.target.files[0]) try { const k = e.target.id; FXD[k] = await shrink(e.target.files[0]); FXD.ch[k] = true; const v = $(`#${k}v`); v.src = FXD[k]; v.hidden = false; } catch { toast('이 사진은 열 수 없습니다. 다른 사진을 골라 주세요.'); }
  if (e.target.id === 'rf' && e.target.files[0]) try {
    const o = JSON.parse(await e.target.files[0].text()); if (o.app !== 'hoban2bl' || !o.state) throw 0;
    const s = o.state, arr = (v) => Array.isArray(v) ? v : [], str = (v) => typeof v === 'string' ? v : '', dt = (v) => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '', idOk = (v) => /^[fm]\d+$/.test(v);
    Object.assign(S, { home: unitOf(s.home) ? { d: s.home.d, l: s.home.l, f: s.home.f } : null, done: s.done && typeof s.done === 'object' ? s.done : {}, memo: str(s.memo), move: dt(s.move), pay: dt(s.pay), big: !!s.big, seen: true,
      mine: arr(s.mine).filter((t) => idOk(t.id) && I.phases[t.w]).map((t) => ({ id: t.id, w: t.w, t: str(t.t), d: '' })),
      fix: arr(s.fix).filter((f) => idOk(f.id) && FX[f.s] && dt(f.at)).map((f) => ({ id: f.id, r: str(f.r), t: str(f.t), s: f.s, no: str(f.no), p: !!f.p, p2: !!f.p2, at: f.at, log: arr(f.log).filter((l) => Array.isArray(l) && dt(l[0]) && FX[l[1]]) })) });
    for (const k in o.photos || {}) if (/^f\d+b?$/.test(k) && /^data:image\/jpeg;base64,[\w+/=]+$/.test(o.photos[k] || '')) await phPut(k, o.photos[k]);
    save(); sh.close(); render(); toast('기록을 불러왔습니다');
  } catch { toast('이 앱에서 받은 기록 파일이 아닙니다.'); }
});
addEventListener('hashchange', () => { closeTool(); if (sh.open) sh.close(); render(); });
addEventListener('popstate', closeTool);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__ins = e; });
addEventListener('pagehide', () => { if (save.t) save(); }); // 쓰다 만 메모만 마저 저장
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
render();
})();
