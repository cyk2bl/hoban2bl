/* 실거래가: price.json(국토교통부 신고 자료, 날마다 자동으로 갱신)을 1블럭·2블럭으로 나눠 보여 준다 */
window.Price = (() => {
  const I = window.INFO, S = { b: 2, size: 0, n: 12, data: null, at: 0, err: false, sel: -1 };
  const won = (p) => { const e = Math.floor(p / 1e4), m = p % 1e4; return `${e ? e + '억' : ''}${m ? (e ? ' ' : '') + m.toLocaleString('ko-KR') + '만' : ''}`; };
  const typeOf = (d) => d.b === 2 ? (Object.keys(I.area).find((t) => Math.abs(I.area[t][0] - d.a) < .003) || d.a.toFixed(2) + '㎡') : d.a.toFixed(2) + '㎡';
  const kind = (d) => `${d.k === 's' ? '분양권' : '매매'} ${d.j ? '직거래' : '중개거래'}`, size = (d) => Math.floor(d.a);
  const md = (s) => `${+s.slice(5, 7)}월 ${+s.slice(8)}일`, ym = (s) => +s.slice(0, 4) * 12 + +s.slice(5, 7) - 1;
  const when = (s) => (s.slice(0, 4) !== S.data.checked.slice(0, 4) ? s.slice(0, 4) + '년 ' : '') + md(s);
  async function load(force) {
    if (!force && Date.now() - S.at < (S.data ? 6e5 : 5e3)) return false; // 못 받았을 때 쉬지 않고 다시 부르지 않게
    try { const j = await (await fetch('price.json?t=' + Date.now(), { cache: 'no-store' })).json(); if (!Array.isArray(j.deals) || !j.deals.length) throw 0; S.data = j; S.at = Date.now(); S.err = false; } catch { S.at = Date.now(); S.err = !S.data; if (force) throw Error('price'); }
    return true;
  }
  const mine = () => S.data.deals.filter((d) => d.b === S.b), sizes = () => [...new Set(mine().map(size))].sort((a, b) => a - b);
  const cur = (home) => { const z = sizes(); if (!z.includes(S.size)) { const h = home && S.b === 2 ? +home.t.slice(0, 2) : 84; S.size = z.includes(h) ? h : z.includes(84) ? 84 : z[0]; } return mine().filter((d) => size(d) === S.size); };

  function chart(l, end) { // 열두 달치 점 그림. 채운 점은 중개거래, 빈 점은 직거래
    const W = 340, H = 186, L = 40, R = 10, T = 12, B = 24, p = l.map((d) => d.p), lo0 = Math.min(...p), hi0 = Math.max(...p), st = [500, 1000, 2000, 5000, 1e4].find((s) => (hi0 - lo0) / s <= 4) || 2e4;
    let lo = Math.floor(lo0 / st) * st, hi = Math.ceil(hi0 / st) * st; if (hi - lo < st * 2) { lo -= st; hi += st; }
    const X = (d) => L + (ym(d.d) - (end - 11) + (+d.d.slice(8) - .5) / 31) / 12 * (W - L - R), Y = (v) => T + (hi - v) / (hi - lo) * (H - T - B);
    let g = ''; for (let v = lo; v <= hi; v += st) g += `<path d="M${L} ${Y(v).toFixed(1)}H${W - R}" stroke="#E6E3DE"/><text x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${+(v / 1e4).toFixed(2)}억</text>`;
    for (let i = 0; i < 12; i += 3) g += `<text x="${(L + (i + .5) / 12 * (W - L - R)).toFixed(1)}" y="${H - 6}" text-anchor="middle">${(end - 11 + i) % 12 + 1}월</text>`;
    const dots = l.map((d, i) => `<circle data-i="${i}" cx="${X(d).toFixed(1)}" cy="${Y(d.p).toFixed(1)}" r="5" ${d.j ? 'fill="#fff" stroke="#D25F00" stroke-width="2"' : 'fill="#D25F00" stroke="#fff" stroke-width="2"'}/>`).join('');
    return `<svg class="pchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="최근 열두 달 거래 ${l.length}건. ${won(lo0)}원에서 ${won(hi0)}원 사이. 자세한 내용은 아래 목록에 있습니다."><g font-size="11.500" fill="#575553">${g}</g>${dots}<circle class="on" r="9" fill="none" stroke="#1F1D1B" stroke-width="2" visibility="hidden"/></svg>`;
  }
  const line = (d) => `<b>${won(d.p)} 원</b><span>${when(d.d)}, ${typeOf(d)} ${d.f}층, ${d.j ? '직거래' : '중개거래'}</span>`;
  let shown = [];

  function view(home, ui) { // ui: 앱의 공통 조각(막대, 안내 글, 바깥 연결)
    const bar = ui.bar('실거래가', '', true) + `<div class="seg duo" role="tablist">${[1, 2].map((b) => `<button role="tab" data-pb="${b}" aria-selected="${S.b === b}">${b}블럭</button>`).join('')}</div>`;
    const gov = ui.la('https://rt.molit.go.kr/', '국토교통부 실거래가 공개시스템', '신고된 거래 원본 보기');
    if (!S.data) return { bar, body: S.err ? `<div class="blank"><b>자료를 불러오지 못했습니다</b><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button class="btn" data-act="price">다시 받기</button></div><div class="pad"><ul class="grp">${gov}</ul></div>` : '<div class="blank sm"><p>거래를 불러오는 중입니다</p></div>' };
    const all = cur(home), end = ym(S.data.checked), yr = all.filter((d) => ym(d.d) > end - 12), live = yr.filter((d) => !d.x), old = Math.round((Date.now() - new Date(S.data.checked + 'T00:00:00+09:00')) / 864e5);
    shown = live; S.sel = -1;
    const top = all.find((d) => !d.x), by = (f) => live.reduce((a, d) => f(d.p, a.p) ? d : a), same = home && S.b === 2 && size({ a: I.area[home.t][0] }) === S.size ? mine().find((d) => !d.x && typeOf(d) === home.t) : 0;
    const list = all.filter((d) => ym(d.d) > end - S.n), more = all.length - list.length, groups = [...new Set(list.map((d) => d.d.slice(0, 7)))];
    return { bar, body: `<div class="pad"><div class="upd"><span>국토교통부 자료, <b>${md(S.data.checked)}</b> 확인${old > 10 ? '<small>확인한 지 오래됐습니다. 원본도 함께 보세요</small>' : ''}</span><button data-act="price">새로 받기</button></div>
<div class="chips psz">${sizes().map((z) => `<button class="chip" data-psize="${z}" aria-pressed="${z === S.size}">전용 ${z}㎡</button>`).join('')}</div>
<div class="card"><small>가장 최근 거래</small><p class="big1">${won(top.p)} 원</p><small>${when(top.d)} 계약, ${typeOf(top)} ${top.f}층, ${kind(top)}</small>
${live.length > 1 ? `<p class="kv"><span>1년 가운데 가장 높은 금액</span><b>${won(by((a, b) => a > b).p)}</b></p><p class="kv k2"><span>1년 가운데 가장 낮은 금액</span><b>${won(by((a, b) => a < b).p)}</b></p>` : ''}</div>
${home && S.b === 2 && same !== 0 ? `<div class="card myt"><small>우리 집과 같은 ${home.t} 타입</small>${same ? `<p><b>${won(same.p)} 원</b><span>${when(same.d)}, ${same.f}층</span></p>` : `<p><span>${+S.data.from.slice(0, 4)}년 ${+S.data.from.slice(4)}월부터 신고된 거래가 없습니다</span></p>`}</div>` : ''}
${live.length > 2 ? `<div class="card pc"><div class="pch"><b>최근 1년 거래 ${live.length}건</b><span class="lg"><i></i>중개거래<i class="j"></i>직거래</span></div>${chart(live, end)}<p class="pr" aria-live="polite"><span>점을 누르면 어떤 거래인지 나옵니다</span></p></div>` : ''}
${groups.map((g) => ui.grp(`${g.slice(0, 4)}년 ${+g.slice(5)}월`, list.filter((d) => d.d.startsWith(g)).map((d) => `<li class="deal${d.x ? ' off' : ''}"><span><b>${won(d.p)} 원</b><small>${typeOf(d)} ${d.f}층, ${kind(d)}${d.x ? `<br><em>${when(d.x)}에 계약이 해제됐습니다</em>` : ''}</small></span><time datetime="${d.d}">${+d.d.slice(8)}일</time></li>`).join(''))).join('')}
${more ? `<button class="btn line" data-act="pmore">이전 거래 ${more}건 더 보기</button>` : ''}
<ul class="grp">${gov}</ul>
${ui.note(`분양권 금액은 분양가에 발코니 확장 같은 선택비용과 웃돈을 더해 신고한 값이라, 같은 타입도 옵션에 따라 차이가 납니다.${S.b === 1 ? ' 1블럭은 입주한 뒤의 매매 거래도 함께 보여 줍니다.' : ''}<br>계약하고 30일 안에 신고하므로 최근 거래는 늦게 올라올 수 있습니다. 동과 호수는 공개되지 않습니다. 직거래는 가족 사이 거래 등으로 값이 다를 수 있습니다.`)}</div>` };
  }
  function touch(e) { // 점이 작아도 가까운 거래를 고른다
    const s = e.target.closest('.pchart'); if (!s || !shown.length) return; const r = s.getBoundingClientRect(), k = 340 / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    let m = 32, hit = null; s.querySelectorAll('[data-i]').forEach((c) => { const q = Math.hypot(c.getAttribute('cx') - x, c.getAttribute('cy') - y); if (q < m) { m = q; hit = c; } }); if (!hit) return;
    const on = s.querySelector('.on'); on.setAttribute('cx', hit.getAttribute('cx')); on.setAttribute('cy', hit.getAttribute('cy')); on.setAttribute('visibility', 'visible'); s.parentNode.querySelector('.pr').innerHTML = line(shown[+hit.dataset.i]);
  }
  document.addEventListener('click', touch); document.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') touch(e); });
  return { S, view, load, count: () => S.data ? S.data.deals.length : 0 };
})();
