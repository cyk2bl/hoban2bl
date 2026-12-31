/* 취득세·세금: 우리 집 분양가로 취득세와 재산세를 어림한다. 돈 단위는 모두 만원.
   세율과 기한은 국가법령정보센터에서 2027년 5월에 시행될 법으로 확인했다(2026-12-31). 법이 바뀌면 이 파일만 고친다. */
window.Tax = (() => {
  const I = window.INFO, T = { tab: 0 };
  const CUT = {
    no: { n: '해당 없음', cap: 0 },
    first: { n: '생애 첫 집', cap: 200, l: ['본인과 배우자가 집을 가진 적이 한 번도 없어야 합니다.', '12억 원 이하 집을 직접 살려고 살 때입니다. 2028년 12월 31일까지 산 집에 해당합니다.', '부부가 같이 사도 집 한 채에 200만 원까지입니다.'] },
    young: { n: '생애 첫 집, 40세 미만', cap: 300, l: ['조건은 생애 첫 집과 같고, 40세 미만이면 한도가 300만 원으로 늘어납니다.', '2026년 12월 29일 국회를 통과해 2027년 1월 1일부터 산 집에 적용될 예정입니다. 자세한 기준은 공포된 법으로 확인하세요.'] },
    baby: { n: '아기를 낳은 집', cap: 500, l: ['아기를 낳고 5년 안에 집을 사거나, 집을 사고 1년 안에 아기를 낳은 경우입니다. 2028년 12월 31일까지입니다.', '12억 원 이하이고, 잔금 뒤 3개월 안에 1가구 1주택이어야 합니다.'] }
  };
  const HOUSE = [[2, '1·2채'], [3, '3채'], [4, '4채 이상']];
  const r = Math.round, nf = (v) => r(v).toLocaleString('ko-KR');
  const won = (v) => { v = r(v); const e = Math.floor(v / 1e4), m = v % 1e4; return `${e ? e + '억' : ''}${m || !e ? (e ? ' ' : '') + m.toLocaleString('ko-KR') + '만' : ''} 원`; };

  /* 우리 집 값: 공고의 분양가와 발코니 확장비를 먼저 채우고, 고친 값이 있으면 그것을 쓴다 */
  function unit(u, st) {
    const t = u ? u.t : '84A', f = u ? u.f : 11, row = I.fare[t].filter((q) => f >= q[0]).pop() || I.fare[t][0], k = t + row[0], keep = st.k === k ? st : {};
    const next = I.fare[t][I.fare[t].indexOf(row) + 1], fl = next ? (next[0] - 1 === row[0] ? `${row[0]}층` : `${row[0]}~${next[0] - 1}층`) : `${row[0]}층부터`;
    const base = { fare: row[1], opt: I.balcony[t] || I.balcony[t.slice(0, 2)], up: 0 }, v = { ...base };
    for (const q in base) if (Number.isFinite(keep[q])) v[q] = keep[q];
    v.pub = Number.isFinite(keep.pub) ? keep.pub : r(v.fare * .7 / 100) * 100;
    return { t, k, fl, base, ...v, vat: (row[2] || 0) / row[1], big: I.area[t][0] > 85, edited: ['fare', 'opt', 'up', 'pub'].some((q) => Number.isFinite(keep[q])), n: [2, 3, 4].includes(st.n) ? st.n : 2, c: CUT[st.c] ? st.c : 'no' };
  }
  function buy(x) { // 취득세
    const vat = r(x.fare * x.vat) + r(x.opt - x.opt / 1.1), sum = x.fare + x.opt + x.up - vat, heavy = x.n > 2;
    const rate = x.n === 4 ? 12 : heavy ? 8 : sum <= 6e4 ? 1 : sum <= 9e4 ? r((sum * 2 / 3e4 - 3) * 1e4) / 1e4 : 3, tax = sum * rate / 100;
    const cut = !heavy && sum <= 12e4 ? Math.min(tax, CUT[x.c].cap) : 0;
    const edu = heavy ? sum * .004 : tax * .1 * (tax ? 1 - cut / tax : 1), farm = x.big ? sum * (x.n === 4 ? .01 : heavy ? .006 : .002) + cut * .2 : 0;
    const p = [r(tax), r(cut), r(edu), r(farm)]; return { vat, sum, rate, heavy, tax: p[0], cut: p[1], edu: p[2], farm: p[3], all: p[0] - p[1] + p[2] + p[3] };
  }
  const step = (v, a) => { const q = a.find((s) => v > s[0]); return q[1] + (v - q[0]) * q[2]; };
  function hold(pub) { // 재산세: [할인 없음, 2026년 1주택 할인 그대로]
    const one = (rate, tb) => { const b = pub * rate, t = step(b, tb), c = b * .0014; return r(t) + r(c) + r(t * .2); };
    const full = one(.6, [[3e4, 57, .004], [15e3, 19.5, .0025], [6e3, 6, .0015], [-1, 0, .001]]);
    const cutR = pub <= 3e4 ? .43 : pub <= 6e4 ? .44 : .45, low = pub <= 9e4 ? [[3e4, 42, .0035], [15e3, 12, .002], [6e3, 3, .001], [-1, 0, .0005]] : [[3e4, 57, .004], [15e3, 19.5, .0025], [6e3, 6, .0015], [-1, 0, .001]];
    return [full, one(cutR, low)];
  }

  const kv = (a, b, c = '') => `<p class="kv k2 ${c}"><span>${a}</span><b>${b}</b></p>`;
  const src = (l) => `<p class="src"><b>근거</b>${l.map(([n, u]) => `<a href="https://www.law.go.kr/${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</p>`;
  const more = (h, body) => `<details><summary class="row"><span><b>${h}</b></span><i class="chev"></i></summary><div class="dt">${body}</div></details>`;
  const field = (k, n, d, v) => `<li><label class="row"><span><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span><span class="amt"><input data-tx="${k}" type="text" inputmode="numeric" autocomplete="off" maxlength="9" value="${nf(v)}" aria-label="${n}, 만 원">만 원</span></label></li>`;
  const radio = (attr, on, n, d) => `<li><button class="row pk" ${attr} role="radio" aria-checked="${on}"><i></i><span><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span></button></li>`;

  function out0(x) {
    const a = buy(x);
    return `<small>낼 취득세 어림</small><p class="big1">약 ${won(a.all)}</p>
${kv(`취득세 ${a.rate}%`, won(a.tax))}${a.cut ? kv('깎아 주는 금액', '−' + won(a.cut), 'mi') : ''}${kv('지방교육세', a.edu ? won(a.edu) : '없음')}${kv('농어촌특별세', a.farm ? won(a.farm) : '없음')}
<p class="sumb">집값 ${won(x.fare + x.opt + x.up)}${a.vat ? `에서 부가가치세 ${won(a.vat)}을 뺀 ${won(a.sum)}` : ''}으로 셈했습니다.</p>`;
  }
  const out1 = (x) => { const [a, b] = hold(x.pub); return `<small>한 해 재산세 어림</small><p class="big1">약 ${nf(b)}만~${nf(a)}만 원</p>${kv('1주택 할인이 이어지면', won(b))}${kv('할인이 없으면', won(a))}<p class="sumb">7월과 9월에 절반씩 냅니다.</p>`; };

  function view(u, S, ui) { // ui: 앱의 공통 조각과 날짜 함수
    const st = S.tax || {}, x = unit(u, st), L = ui, bar = L.bar('취득세·세금', '', true) + `<div class="seg tri" role="tablist">${['취득세', '재산세', '내는 때'].map((n, i) => `<button role="tab" data-tt="${i}" aria-selected="${T.tab === i}">${n}</button>`).join('')}</div>`;
    const who = u ? '' : `<ul class="grp">${L.li('data-act="pick"', '우리 집 고르기', '고르면 분양가가 저절로 들어갑니다. 지금은 84A 중간층 예시입니다', { i: 'my' })}</ul>`;
    const back = x.edited ? '<button class="undo" data-act="taxreset">처음 값으로</button>' : '';
    const wetax = L.la('https://www.wetax.go.kr/', '위택스', '집에서 취득세를 신고하고 내는 곳'), day0 = `${L.checked}에 국가법령정보센터의 법령을 확인해 쉬운 말로 옮겼습니다. 어림값이고 세무 상담이 아닙니다. 내기 전에 시청이나 위택스에서 확인하세요.`;
    if (T.tab === 0) return { bar, body: `<div class="pad">${who}<div class="card tx" id="taxout" aria-live="polite">${out0(x)}</div>
<div class="ghr"><h2 class="gh">집값</h2>${back}</div><ul class="grp">${field('fare', '분양가', `공고의 ${x.t} ${x.fl}`, x.fare)}${field('opt', '발코니 확장과 옵션', '옵션비를 더해 고치세요', x.opt)}${field('up', '웃돈', '분양권을 샀을 때만', x.up)}</ul>
<h2 class="gh">이 집까지 넣으면 몇 채인가요</h2><div class="chips psz" role="radiogroup">${HOUSE.map(([n, t]) => `<button class="chip" data-tn="${n}" role="radio" aria-checked="${x.n === n}" aria-pressed="${x.n === n}">${t}</button>`).join('')}</div>${L.note('온 가족의 집을 셉니다. 분양 계약한 날이나 분양권을 산 날이 기준입니다.')}
${x.n > 2 ? '' : `<h2 class="gh">깎아 주는 제도</h2><ul class="grp" role="radiogroup">${Object.entries(CUT).map(([k, c]) => radio(`data-tc="${k}"`, x.c === k, c.n, c.cap ? `${c.cap}만 원까지 깎아 줍니다` : '')).join('')}</ul>
${CUT[x.c].l ? `<div class="card tl"><ul class="dot">${[...CUT[x.c].l, '3년 안에 팔거나 세를 놓으면 깎아 준 세금을 다시 냅니다.', ...(x.big ? ['99 타입은 깎아 준 금액의 20%가 농어촌특별세로 붙을 수 있어, 많은 쪽으로 셈했습니다.'] : [])].map((q) => `<li>${q}</li>`).join('')}</ul></div>` : ''}`}
<div class="grp">${more('어떻게 셈했나요', `<ul class="dot"><li>집값 6억 원까지는 <span class="nb">1%입니다.</span> 그 뒤로 조금씩 올라 9억 원이 넘으면 <span class="nb">3%입니다.</span></li><li>지방교육세는 취득세의 10분의 1입니다.</li><li>농어촌특별세 0.2%는 전용 85㎡가 넘는 99 타입에만 붙습니다.</li><li>천안이 조정대상지역이 아닐 때 기준입니다. 이때 세 채째는 8%, 네 채째부터는 <span class="nb">12%입니다.</span></li><li>집값에서 부가가치세는 빼고, 옵션비와 웃돈은 더합니다. 중개수수료와 중도금 이자는 넣지 않습니다.</li><li>깎아 주는 제도가 겹치면 가장 많이 깎이는 하나만 됩니다.</li></ul>${src([['지방세법 11조', '법령/지방세법/제11조'], ['지방세법 13조의2', '법령/지방세법/제13조의2'], ['감면법 36조의3', '법령/지방세특례제한법/제36조의3'], ['감면법 36조의5', '법령/지방세특례제한법/제36조의5'], ['농특세법 5조', '법령/농어촌특별세법/제5조']])}`)}</div>
<ul class="grp">${wetax}</ul>${L.note(day0)}</div>` };
    const pay = S.pay ? L.day(S.pay) : null, y = pay ? pay.getFullYear() : 2027, before = pay && pay <= new Date(y, 5, 1), first = pay ? (before ? y : y + 1) : 0;
    const date = `<ul class="grp"><li><label class="row"><span><b>잔금일</b>${pay ? '' : '<small>넣으면 우리 집 날짜로 바뀝니다</small>'}</span><input type="date" data-date="pay" value="${S.pay}"></label></li></ul>`;
    if (T.tab === 1) return { bar, body: `<div class="pad">${who}<div class="card tx" id="taxout" aria-live="polite">${out1(x)}</div>
<div class="ghr"><h2 class="gh">공시가격</h2>${back}</div><ul class="grp">${field('pub', '공시가격', '아직 없어서 분양가의 70%로 넣었습니다', x.pub)}</ul>
<h2 class="gh">6월 1일에 주인인 사람이 냅니다</h2>${date}<div class="two">${[[1, '6월 1일까지 잔금', `${y}년 재산세부터 우리가 냅니다`], [0, '6월 2일부터 잔금', `${y}년 재산세는 시행사 몫이고, 우리는 ${y + 1}년부터 냅니다`]].map(([b, h, t]) => `<div class="${pay && !!before === !!b ? 'on' : ''}"><b>${h}</b><p>${t}</p></div>`).join('')}</div>
${L.note('잔금보다 등기를 먼저 하면 등기한 날로 봅니다. 잔금을 늦추면 연체료가 붙을 수 있으니 입주 지정 기간을 먼저 확인하세요.')}
<div class="grp">${more('시행사 몫을 우리에게 달라고 하면', `<p>우리 단지 입주자모집공고에는 입주 지정 기간이 끝난 뒤에 생긴 세금과 공과금은 계약자가 낸다고 적혀 있습니다.</p><p>대법원은 비슷한 사건에서, 입주 기간 안에 잔금을 내고 들어온 사람에게 6월 1일치 재산세를 떠넘길 수 없고 받은 돈은 돌려주라고 했습니다. 계약서 문구와 사정에 따라 다를 수 있습니다.</p>${src([['대법원 2010다7133', '판례/(2010다7133)'], ['지방세법 107조', '법령/지방세법/제107조'], ['지방세법 114조', '법령/지방세법/제114조']])}`)}
${more('어떻게 셈했나요', `<ul class="dot"><li>공시가격의 60%에 0.1~0.4%를 매기고, 도시지역분 0.14%와 지방교육세를 더했습니다.</li><li>1주택 할인은 2026년 기준(공시가격 9억 원 이하, 43~45%만 매기고 세율도 0.05%p 낮춤)입니다. 2027년에도 이어지는지는 새 법으로 확인하세요.</li><li>첫해에는 공시가격이 없으면 천안시가 정한 값으로 매깁니다.</li><li>소방 시설에 쓰는 지역자원시설세가 고지서에 함께 나와 조금 더 많을 수 있습니다.</li></ul>${src([['지방세법 111조', '법령/지방세법/제111조'], ['1주택 특례', '법령/지방세법/제111조의2'], ['시행령 109조', '법령/지방세법시행령/제109조']])}`)}</div>${L.note(day0)}</div>` };
    const due = pay ? L.plus(S.pay, 60) : null, a = buy(x), [hi, lo] = hold(x.pub), cut = CUT[x.c].cap && !a.heavy;
    const step1 = [[pay ? L.kd(pay) : '잔금 내는 날', '이날 집을 산 것으로 봅니다', ''], [due ? `${L.kd(due)}까지` : '잔금 뒤 60일 안', '취득세 신고하고 내기', `약 ${won(a.all)}. 등기를 먼저 하면 등기를 신청하는 날까지 냅니다.`],
      [first ? `${first}년 7월 16~31일` : '해마다 7월 16~31일', '재산세 절반', `약 ${won(hi / 2)}까지. 한 해 20만 원 이하이면 7월에 한 번에 냅니다.`], [first ? `${first}년 9월 16~30일` : '해마다 9월 16~30일', '재산세 나머지 절반', '집으로 고지서가 옵니다.'], ...(cut ? [[pay ? `${pay.getFullYear() + 3}년 ${pay.getMonth() + 1}월 ${pay.getDate()}일까지` : '잔금 뒤 3년 동안', '팔거나 세 놓지 않기', '지키지 않으면 깎아 준 세금을 다시 냅니다.']] : [])];
    return { bar, body: `<div class="pad">${who}${date}<div class="card"><ol class="when">${step1.map(([d, h, t]) => `<li><small>${d}</small><b>${h}</b>${t ? `<p>${t}</p>` : ''}</li>`).join('')}</ol></div>
${L.grp('취득세 내는 곳', wetax + L.la('tel:1422-36', '동남구청 1422-36', '직접 가서 내거나 물어볼 때'))}
${cut ? `<div class="card tl"><b>깎아 달라고 할 때 낼 서류</b><ul class="dot"><li>지방세 감면 신청서</li><li>가족관계증명서(상세)</li><li>주민등록등본</li></ul><p>신고할 때 같이 내세요. 구청에서 더 달라고 할 수 있습니다.</p></div>` : ''}
<ul class="grp">${L.toolLi('loan')}</ul><div class="grp">${more('법 근거', `<p>취득세는 산 날부터 60일 안에, 재산세는 6월 1일 주인에게 7월과 9월에 나누어 매깁니다.</p>${src([['지방세법 20조', '법령/지방세법/제20조'], ['지방세법 115조', '법령/지방세법/제115조'], ['시행령 20조', '법령/지방세법시행령/제20조']])}`)}</div>${L.note(day0)}</div>` };
  }

  function type(el, u, S) { // 숫자를 넣는 동안에는 결과 칸만 바꾼다
    const k = el.dataset.tx, x = unit(u, S.tax || {}), v = Math.min(5e5, +el.value.replace(/\D/g, '') || 0), end = el.selectionStart === el.value.length;
    S.tax = { ...(S.tax && S.tax.k === x.k ? S.tax : { n: x.n, c: x.c }), k: x.k, [k]: v };
    if (end) el.value = el.value.replace(/\D/g, '') ? nf(v) : ''; const y = unit(u, S.tax); document.getElementById('taxout').innerHTML = T.tab ? out1(y) : out0(y);
  }
  const clean = (s) => { const o = {}; if (!s || typeof s !== 'object') return o; if (typeof s.k === 'string' && /^\d\d[A-F]\d+$/.test(s.k)) o.k = s.k; ['fare', 'opt', 'up', 'pub'].forEach((q) => { if (Number.isFinite(s[q]) && s[q] >= 0 && s[q] <= 5e5) o[q] = s[q]; }); if ([2, 3, 4].includes(s.n)) o.n = s.n; if (CUT[s.c]) o.c = s.c; return o; };
  return { T, view, type, clean, buy, hold, unit };
})();
