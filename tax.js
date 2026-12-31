/* 취득세·세금: 우리 집 분양가로 취득세(살 때), 보유세(해마다), 양도세(팔 때)를 어림한다. 돈 단위는 모두 만원.
   세율과 기한은 국가법령정보센터에서 2027년 5월에 시행될 법으로 확인했다(2026-12-31). 법이 바뀌면 이 파일만 고친다.
   양도세의 오래 산 집 공제는 2029년부터 파는 집에 쓰는 표(소득세법 95조, 2026-12-22 공포)다. 우리 집은 2027년에 사서 빨라야 2030년에 3년이 되므로 그 앞의 표는 쓸 일이 없다. */
window.Tax = (() => {
  const I = window.INFO, T = { tab: 0 };
  const CUT = {
    no: { n: '해당 없음', cap: 0 },
    first: { n: '생애 첫 집', cap: 200, l: ['본인과 배우자가 집을 가진 적이 한 번도 없어야 합니다.', '12억 원 이하 집을 직접 살려고 살 때입니다. 2028년 12월 31일까지 산 집에 해당합니다.', '부부가 같이 사도 집 한 채에 200만 원까지입니다.'] },
    young: { n: '생애 첫 집, 40세 미만', cap: 300, l: ['조건은 생애 첫 집과 같고, 40세 미만이면 한도가 300만 원으로 늘어납니다.', '2026년 12월 29일 국회를 통과해 2027년 1월 1일부터 산 집에 적용될 예정입니다. 자세한 기준은 공포된 법으로 확인하세요.'] },
    baby: { n: '아기를 낳은 집', cap: 500, l: ['아기를 낳고 5년 안에 집을 사거나, 집을 사고 1년 안에 아기를 낳은 경우입니다. 2028년 12월 31일까지입니다.', '12억 원 이하이고, 잔금 뒤 3개월 안에 1가구 1주택이어야 합니다.'] }
  };
  const HOUSE = [[2, '1·2채'], [3, '3채'], [4, '4채 이상']];
  const WHEN = { // 언제 파나: 이름, 설명, 정해진 세율(없으면 이익에 따라 6~45%)
    g: ['분양권일 때', '세율 60%', .6], a: ['산 지 1년 안', '세율 70%', .7], b: ['1년 넘고 2년 안', '세율 60%', .6],
    d: ['2년 넘고 이 집 한 채', '12억 원까지 세금 없음', 0], e: ['2년 넘고 두 채 이상', '이익이 클수록 6~45%', 0]
  };
  const KEYS = [['fare', 'opt', 'up'], ['pub', 'oth'], ['sell', 'etc', 'hy', 'ly']]; // 탭마다 고칠 수 있는 칸
  const r = Math.round, nf = (v) => r(v).toLocaleString('ko-KR');
  const won = (v) => { v = r(v); const e = Math.floor(v / 1e4), m = v % 1e4; return `${e ? e + '억' : ''}${m || !e ? (e ? ' ' : '') + m.toLocaleString('ko-KR') + '만' : ''} 원`; };

  /* 우리 집 값: 공고의 분양가와 발코니 확장비를 먼저 채우고, 고친 값이 있으면 그것을 쓴다 */
  function unit(u, st) {
    const t = u ? u.t : '84A', f = u ? u.f : 11, row = I.fare[t].filter((q) => f >= q[0]).pop() || I.fare[t][0], k = t + row[0], keep = st.k === k ? st : {};
    const next = I.fare[t][I.fare[t].indexOf(row) + 1], fl = next ? (next[0] - 1 === row[0] ? `${row[0]}층` : `${row[0]}~${next[0] - 1}층`) : `${row[0]}층부터`;
    const base = { fare: row[1], opt: I.balcony[t] || I.balcony[t.slice(0, 2)], up: 0 }, v = { ...base };
    for (const q in base) if (Number.isFinite(keep[q])) v[q] = keep[q];
    const w = { pub: r(v.fare * .7 / 100) * 100, oth: 0, sell: r((v.fare + v.opt + v.up + 1e4) / 100) * 100, etc: 0, hy: 2, ly: 2 };
    for (const q in w) v[q] = Number.isFinite(keep[q]) ? keep[q] : w[q];
    return { t, k, fl, base, ...v, vat: (row[2] || 0) / row[1], big: I.area[t][0] > 85, edited: KEYS[T.tab].some((q) => Number.isFinite(keep[q])), n: [2, 3, 4].includes(st.n) ? st.n : 2, c: Object.hasOwn(CUT, st.c) ? st.c : 'no', w: Object.hasOwn(WHEN, st.w) ? st.w : 'd' };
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
  function own(x) { // 종합부동산세를 낼 수 있는지: 본인 이름 집의 공시가격 합계와 공제. 두 채부터는 4억 + 5억 × (사는 집 ÷ 합계)
    const sum = x.pub + x.oth, cut = x.oth ? 4e4 + 5e4 * (x.pub / (sum || 1)) : 14e4; return { sum, cut, over: sum > cut };
  }
  const BR = [[1e5, 38406, .45], [5e4, 17406, .42], [3e4, 9406, .4], [15e3, 3706, .38], [8800, 1536, .35], [5e3, 624, .24], [1400, 84, .15], [0, 0, .06]];
  function sell(x, w = x.w) { // 양도세
    const cost = x.fare + x.opt + x.up, acq = w === 'g' ? 0 : buy(x).all, gain = x.sell - cost - acq - x.etc, one = w === 'd', o = { w, cost, acq, gain, all: 0 };
    if (one && x.sell <= 12e4) return { ...o, free: true };
    if (gain <= 0) return o;
    const part = one ? gain * (x.sell - 12e4) / x.sell : gain, hy = Math.max(2, x.hy), ly = Math.min(hy, x.ly);
    const pct = !WHEN[w][2] && hy >= 3 && ly >= 2 ? Math.min(one ? 80 : 30, ly * (one ? 8 : 2)) : 0, long = Math.min(1e5, part * pct / 100);
    const ded = one && ly >= 10 && x.sell <= 3e5 ? 2500 : 250, base = Math.max(0, part - long - ded), rate = WHEN[w][2];
    const tax = r(!base ? 0 : rate ? base * rate : step(base, BR)), loc = r(tax * .1);
    return { ...o, one, part, pct, long, ded: Math.min(ded, part - long), base, rate, tax, loc, all: tax + loc };
  }

  const kv = (a, b, c = '') => `<p class="kv k2 ${c}"><span>${a}</span><b>${b}</b></p>`;
  const src = (l) => `<p class="src"><b>근거</b>${l.map(([n, u]) => `<a href="https://www.law.go.kr/${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</p>`;
  const more = (h, body) => `<details><summary class="row"><span><b>${h}</b></span><i class="chev"></i></summary><div class="dt">${body}</div></details>`;
  const field = (k, n, d, v, yr) => `<li><label class="row"><span><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span><span class="amt${yr ? ' ys' : ''}"><input data-tx="${k}" type="text" inputmode="numeric" autocomplete="off" maxlength="${yr ? 2 : 9}" value="${nf(v)}" aria-label="${n}, ${yr ? '년' : '만 원'}">${yr ? '년' : '만 원'}</span></label></li>`;
  const radio = (attr, on, n, d) => `<li><button class="row pk" ${attr} role="radio" aria-checked="${on}"><i></i><span><b>${n}</b>${d ? `<small>${d}</small>` : ''}</span></button></li>`;

  function out0(x) {
    const a = buy(x);
    return `<small>낼 취득세 어림</small><p class="big1">약 ${won(a.all)}</p>
${kv(`취득세 ${a.rate}%`, won(a.tax))}${a.cut ? kv('깎아 주는 금액', '−' + won(a.cut), 'mi') : ''}${kv('지방교육세', a.edu ? won(a.edu) : '없음')}${kv('농어촌특별세', a.farm ? won(a.farm) : '없음')}
<p class="sumb">집값 ${won(x.fare + x.opt + x.up)}${a.vat ? `에서 부가가치세 ${won(a.vat)}을 뺀 ${won(a.sum)}` : ''}으로 셈했습니다.</p>`;
  }
  function out1(x) {
    const [a, b] = hold(x.pub), j = own(x);
    return `<small>${x.oth ? '이 집의 ' : ''}한 해 재산세 어림</small><p class="big1">${x.oth ? `약 ${won(a)}` : `약 ${nf(b)}만~${nf(a)}만 원`}</p>${x.oth ? '' : kv('1주택 할인이 이어지면', won(b)) + kv('할인이 없으면', won(a))}
${kv('종합부동산세', j.over ? '낼 수 있음' : '없음')}
<p class="sumb">${j.over ? `본인 집의 공시가격을 더한 ${won(j.sum)}이 빼 주는 금액 ${won(j.cut)}보다 큽니다. 낼 금액은 홈택스에서 셈해 보세요.` : x.oth ? `본인 집의 공시가격을 더해도 ${won(j.sum)}이라, 빼 주는 금액 ${won(j.cut)}을 넘지 않습니다.` : '재산세는 7월과 9월에 절반씩 냅니다.'}</p>`;
  }
  function out2(x) {
    const o = sell(x), h = (t, body) => `<small>${WHEN[x.w][0]}${{ a: '에', b: '에', d: '일 때', e: '일 때' }[x.w] || ''} 팔면</small><p class="big1">${t}</p>${body}`, less = [`산 값 ${won(o.cost)}`, o.acq ? `취득세 ${won(o.acq)}` : '', x.etc ? `비용 ${won(x.etc)}` : ''].filter(Boolean).join(', ');
    if (o.free) return h('낼 세금 없음', `${kv('남는 이익', won(Math.max(0, o.gain)))}<p class="sumb">집 한 채를 2년 넘게 갖고 있다가 12억 원 이하로 팔면 세금이 없습니다.</p>`);
    if (o.gain <= 0) return h('낼 세금 없음', `${kv('남는 이익', '없음')}<p class="sumb">남는 이익이 없어 세금이 없습니다. 그래도 신고는 해야 합니다.</p>`);
    return h(o.all ? `약 ${won(o.all)}` : '낼 세금 없음', `${kv('남는 이익', won(o.gain))}${o.one ? kv('그중 12억 원 넘는 몫', won(o.part)) : ''}${o.pct ? kv(`오래 산 집 공제 ${o.pct}%`, '−' + won(o.long), 'mi') : ''}${kv('기본 공제', '−' + won(o.ded), 'mi')}${kv(`양도소득세${o.rate ? ` ${o.rate * 100}%` : ''}`, won(o.tax))}${kv('지방소득세', won(o.loc))}
<p class="sumb">팔 값 ${won(x.sell)}에서 ${less}을 뺐습니다.${x.w === 'g' ? ` 분양권을 산 지 1년이 안 됐으면 70%라 약 ${won(r(o.base * .7) + r(o.base * .07))}입니다.` : ''}</p>`);
  }
  const OUT = [out0, out1, out2], long = (x) => x.w === 'e' || (x.w === 'd' && x.sell > 12e4); // 갖고 있은 햇수가 셈에 들어가는 때
  const val = (x, w) => { const o = sell(x, w); return o.all ? won(o.all) : '없음'; };

  function view(u, S, ui) { // ui: 앱의 공통 조각과 날짜 함수
    const st = S.tax || {}, x = unit(u, st), L = ui, bar = L.bar('취득세·세금', '', true) + `<div class="seg tri sub" role="tablist">${[['취득세', '살 때'], ['보유세', '해마다'], ['양도세', '팔 때']].map(([n, d], i) => `<button role="tab" data-tt="${i}" aria-selected="${T.tab === i}">${n}<small>${d}</small></button>`).join('')}</div>`;
    const who = u ? '' : `<ul class="grp">${L.li('data-act="pick"', '우리 집 고르기', '고르면 분양가가 저절로 들어갑니다. 지금은 84A 중간층 예시입니다', { i: 'my' })}</ul>`;
    const back = `<button class="undo" id="taxundo" data-act="taxreset"${x.edited ? '' : ' hidden'}>처음 값으로</button>`;
    const wetax = L.la('https://www.wetax.go.kr/', '위택스', '집에서 취득세를 신고하고 내는 곳'), wetax1 = L.la('https://www.wetax.go.kr/', '위택스', '재산세를 내는 곳'), day0 = `${L.checked}에 국가법령정보센터의 법령을 확인해 쉬운 말로 옮겼습니다. 어림값이고 세무 상담이 아닙니다. 내기 전에 ${T.tab === 2 ? '세무서나 홈택스' : '시청이나 위택스'}에서 확인하세요.`;
    const pay = S.pay ? L.day(S.pay) : null, y = pay ? pay.getFullYear() : 2027, before = pay && pay <= new Date(y, 5, 1), first = pay ? (before ? y : y + 1) : 0;
    const date = `<ul class="grp"><li><label class="row"><span><b>잔금일</b>${pay ? '' : '<small>넣으면 우리 집 날짜로 바뀝니다</small>'}</span><input type="date" data-date="pay" value="${S.pay}"></label></li></ul>`;
    const steps = (a) => `<div class="card"><ol class="when">${a.map(([d, h, t]) => `<li><small>${d}</small><b>${h}</b>${t ? `<p>${t}</p>` : ''}</li>`).join('')}</ol></div>`, top = (n) => `${who}<div class="card tx" id="taxout" aria-live="polite">${OUT[n](x)}</div>`;
    const hometax = L.la('https://hometax.go.kr/', '홈택스', T.tab === 1 ? '종합부동산세를 셈하고 내는 곳' : '양도소득세를 신고하고 내는 곳'), tel126 = L.la('tel:126', '국세상담센터 126', '신고할지, 얼마인지 물어볼 때');

    if (T.tab === 0) {
      const due = pay ? L.plus(S.pay, 60) : null, a = buy(x), cut = CUT[x.c].cap && !a.heavy;
      return { bar, body: `<div class="pad">${top(0)}
<div class="ghr"><h2 class="gh">집값</h2>${back}</div><ul class="grp">${field('fare', '분양가', `공고의 ${x.t} ${x.fl}`, x.fare)}${field('opt', '발코니 확장과 옵션', '옵션비를 더해 고치세요', x.opt)}${field('up', '웃돈', '분양권을 샀을 때만', x.up)}</ul>
<h2 class="gh">이 집까지 넣으면 몇 채인가요</h2><div class="chips psz" role="radiogroup">${HOUSE.map(([n, t]) => `<button class="chip" data-tn="${n}" role="radio" aria-checked="${x.n === n}" aria-pressed="${x.n === n}">${t}</button>`).join('')}</div>${L.note('온 가족의 집을 셉니다. 분양 계약한 날이나 분양권을 산 날이 기준입니다.')}
${x.n > 2 ? '' : `<h2 class="gh">깎아 주는 제도</h2><ul class="grp" role="radiogroup">${Object.entries(CUT).map(([k, c]) => radio(`data-tc="${k}"`, x.c === k, c.n, c.cap ? `${c.cap}만 원까지 깎아 줍니다` : '')).join('')}</ul>
${CUT[x.c].l ? `<div class="card tl"><ul class="dot">${[...CUT[x.c].l, '3년 안에 팔거나 세를 놓으면 깎아 준 세금을 다시 냅니다.', ...(x.big ? ['99 타입은 깎아 준 금액의 20%가 농어촌특별세로 붙을 수 있어, 많은 쪽으로 셈했습니다.'] : [])].map((q) => `<li>${q}</li>`).join('')}</ul></div>` : ''}`}
<h2 class="gh">언제 내나요</h2>${date}${steps([[pay ? L.kd(pay) : '잔금 내는 날', '이날 집을 산 것으로 봅니다', ''], [due ? `${L.kd(due)}까지` : '잔금 뒤 60일 안', '취득세 신고하고 내기', '등기를 먼저 하면 등기를 신청하는 날까지 냅니다.'],
      ...(cut ? [[pay ? `${pay.getFullYear() + 3}년 ${pay.getMonth() + 1}월 ${pay.getDate()}일까지` : '잔금 뒤 3년 동안', '팔거나 세 놓지 않기', '지키지 않으면 깎아 준 세금을 다시 냅니다.']] : [])])}
${L.grp('취득세 내는 곳', wetax + L.la('tel:1422-36', '동남구청 1422-36', '직접 가서 내거나 물어볼 때') + L.toolLi('loan'))}
${cut ? `<div class="card tl"><b>깎아 달라고 할 때 낼 서류</b><ul class="dot"><li>지방세 감면 신청서</li><li>가족관계증명서(상세)</li><li>주민등록등본</li></ul><p>신고할 때 같이 내세요. 구청에서 더 달라고 할 수 있습니다.</p></div>` : ''}
<div class="grp">${more('어떻게 셈했나요', `<ul class="dot"><li>집값 6억 원까지는 <span class="nb">1%입니다.</span> 그 뒤로 조금씩 올라 9억 원이 넘으면 <span class="nb">3%입니다.</span></li><li>지방교육세는 취득세의 10분의 1입니다.</li><li>농어촌특별세 0.2%는 전용 85㎡가 넘는 99 타입에만 붙습니다.</li><li>천안이 조정대상지역이 아닐 때 기준입니다. 이때 세 채째는 8%, 네 채째부터는 <span class="nb">12%입니다.</span></li><li>집값에서 부가가치세는 빼고, 옵션비와 웃돈은 더합니다. 중개수수료와 중도금 이자는 넣지 않습니다.</li><li>깎아 주는 제도가 겹치면 가장 많이 깎이는 하나만 됩니다.</li></ul>${src([['지방세법 11조', '법령/지방세법/제11조'], ['지방세법 13조의2', '법령/지방세법/제13조의2'], ['감면법 36조의3', '법령/지방세특례제한법/제36조의3'], ['감면법 36조의5', '법령/지방세특례제한법/제36조의5'], ['농특세법 5조', '법령/농어촌특별세법/제5조'], ['신고 기한 20조', '법령/지방세법/제20조']])}`)}</div>${L.note(day0)}</div>` };
    }

    if (T.tab === 1) return { bar, body: `<div class="pad">${top(1)}
<div class="ghr"><h2 class="gh">공시가격</h2>${back}</div><ul class="grp">${field('pub', '우리 집', '아직 없어서 분양가의 70%로 넣었습니다', x.pub)}${field('oth', '다른 집', '본인 이름으로 된 집이 더 있으면 더해 넣으세요', x.oth)}</ul>
<h2 class="gh">6월 1일에 주인인 사람이 냅니다</h2>${date}<div class="two">${[[1, '6월 1일까지 잔금', `${y}년 재산세부터 우리가 냅니다`], [0, '6월 2일부터 잔금', `${y}년 재산세는 시행사 몫이고, 우리는 ${y + 1}년부터 냅니다`]].map(([b, h, t]) => `<div class="${pay && !!before === !!b ? 'on' : ''}"><b>${h}</b><p>${t}</p></div>`).join('')}</div>
${L.note('잔금보다 등기를 먼저 하면 등기한 날로 봅니다. 잔금을 늦추면 연체료가 붙을 수 있으니 입주 지정 기간을 먼저 확인하세요.')}
<h2 class="gh">언제 내나요</h2>${steps([[first ? `${first}년 7월 16~31일` : '해마다 7월 16~31일', '재산세 절반', '한 해 20만 원 이하이면 7월에 한 번에 냅니다.'], [first ? `${first}년 9월 16~30일` : '해마다 9월 16~30일', '재산세 나머지 절반', '집으로 고지서가 옵니다.'], [first ? `${first}년 12월 1~15일` : '해마다 12월 1~15일', '종합부동산세', '공시가격이 아래 금액을 넘는 사람만 냅니다.']])}
<div class="card"><b>종합부동산세는 이 금액을 넘을 때만</b>${kv('한 채이고 살고 있음', '14억 원')}${kv('한 채이고 살지 않음', '12억 원')}${kv('부부 공동명의 한 채', '한 사람 9억 원')}${kv('두 채 이상', '4억~9억 원')}<p class="sumb">공시가격 기준입니다. 부부는 각자 이름의 집만 따로 셉니다. 공동명의인데 살지 않으면 한 사람 6억 원입니다.</p></div>
<ul class="grp">${wetax1}${hometax}</ul>
<div class="grp">${more('시행사 몫을 우리에게 달라고 하면', `<p>우리 단지 입주자모집공고에는 입주 지정 기간이 끝난 뒤에 생긴 세금과 공과금은 계약자가 낸다고 적혀 있습니다.</p><p>대법원은 비슷한 사건에서, 입주 기간 안에 잔금을 내고 들어온 사람에게 6월 1일치 재산세를 떠넘길 수 없고 받은 돈은 돌려주라고 했습니다. 계약서 문구와 사정에 따라 다를 수 있습니다.</p>${src([['대법원 2010다7133', '판례/(2010다7133)'], ['지방세법 107조', '법령/지방세법/제107조'], ['지방세법 114조', '법령/지방세법/제114조']])}`)}
${more('어떻게 셈했나요', `<ul class="dot"><li>공시가격의 60%에 0.1~0.4%를 매기고, 도시지역분 0.14%와 지방교육세를 더했습니다.</li><li>1주택 할인은 2026년 기준(공시가격 9억 원 이하, 43~45%만 매기고 세율도 0.05%p 낮춤)입니다. 2027년에도 이어지는지는 새 법으로 확인하세요.</li><li>첫해에는 공시가격이 없으면 천안시가 정한 값으로 매깁니다.</li><li>소방 시설에 쓰는 지역자원시설세가 고지서에 함께 나와 조금 더 많을 수 있습니다.</li><li>종합부동산세는 2027년부터 바뀌는 법으로 봤습니다. 두 채부터 빼 주는 금액은 4억 원에, 5억 원 가운데 사는 집의 공시가격 비율만큼을 더한 값입니다.</li><li>종합부동산세를 매기는 비율은 시행령으로 정합니다. 아직 확인되지 않아 금액은 넣지 않았습니다.</li></ul>${src([['지방세법 111조', '법령/지방세법/제111조'], ['1주택 특례', '법령/지방세법/제111조의2'], ['내는 때 115조', '법령/지방세법/제115조'], ['종합부동산세법 8조', '법령/종합부동산세법/제8조'], ['종합부동산세법 16조', '법령/종합부동산세법/제16조']])}`)}</div>${L.note(day0)}</div>` };

    const y2 = pay ? `${y + 2}년 ${pay.getMonth() + 1}월 ${pay.getDate()}일` : '';
    return { bar, body: `<div class="pad">${top(2)}
<div class="ghr"><h2 class="gh">팔 값</h2>${back}</div><ul class="grp">${field('sell', '팔 값', '처음 값은 예시입니다', x.sell)}<li><button class="row" data-tt="0"><span><b>산 값</b><small>취득세 칸에서 고칩니다</small></span><em>${won(x.fare + x.opt + x.up)}</em><i class="chev"></i></button></li>${field('etc', '그 밖의 비용', '중개수수료, 법무사비', x.etc)}</ul>
<h2 class="gh">언제 파나요</h2><ul class="grp" role="radiogroup" id="taxwhen">${Object.entries(WHEN).map(([k, [n, d]]) => `<li><button class="row pk" data-tw="${k}" role="radio" aria-checked="${x.w === k}"><i></i><span><b>${n}</b><small>${d}</small></span><em>${val(x, k)}</em></button></li>`).join('')}</ul>
<ul class="grp" id="taxyr"${long(x) ? '' : ' hidden'}>${field('hy', '갖고 있은 햇수', '잔금 낸 날부터', x.hy, 1)}${field('ly', '그중 살았던 햇수', '주민등록 기준', x.ly, 1)}</ul>
${L.note(`기간은 잔금을 낸 날부터 셉니다. 분양권으로 갖고 있던 기간은 넣지 않습니다.${pay ? ` 우리 집은 ${y2}에 2년이 됩니다.` : ''}`)}
<h2 class="gh">언제 내나요</h2>${steps([['판 달의 끝에서 2개월 안', '양도소득세 신고하고 내기', '5월에 팔면 7월 31일까지입니다. 손해를 봐도 신고합니다.'], ['그 뒤로 2개월 안', '지방소득세 신고하고 내기', '5월에 팔면 9월 30일까지입니다.']])}
<ul class="grp">${hometax}${L.la('https://www.wetax.go.kr/', '위택스', '지방소득세를 신고하고 내는 곳')}${tel126}</ul>
<div class="grp">${more('살던 집을 팔고 이사 온다면', `<p>살던 집을 2년 넘게 갖고 있었고 12억 원 이하로 판다면, 아래에 모두 맞을 때 세금이 없습니다.</p><ul class="dot"><li>살던 집을 산 지 1년이 지난 뒤에 우리 단지 분양권을 가졌습니다.</li><li>분양권을 가진 날부터 3년 안에 살던 집을 팝니다.</li><li>3년이 지났다면 우리 집이 완공된 날부터 3년 안에 팔고, 그 안에 온 가족이 이사 와서 1년 넘게 이어서 삽니다.</li><li>살던 집을 조정대상지역일 때 샀다면 그 집에 2년 넘게 살았어야 합니다.</li></ul>${src([['시행령 156조의3', '법령/소득세법시행령/제156조의3'], ['시행령 154조', '법령/소득세법시행령/제154조']])}`)}
${more('어떻게 셈했나요', `<ul class="dot"><li>팔 값에서 산 값, 취득세, 중개수수료, 법무사비를 뺀 이익에 매깁니다. 영수증을 모아 두세요.</li><li>도배, 장판, 싱크대를 바꾼 돈과 대출이자는 빼 주지 않습니다.</li><li>기본 공제는 한 해 250만 원입니다. 10년 넘게 산 한 채를 30억 원 이하에 팔면 2,500만 원입니다.</li><li>3년 넘게 갖고 2년 넘게 산 집은 더 빼 줍니다. 한 채면 산 햇수마다 8%씩 80%까지, 두 채 이상이면 2%씩 30%까지입니다. 2029년부터 파는 집에 쓰는 새 기준입니다.</li><li>지방소득세는 양도소득세의 10분의 1입니다.</li><li>부부 공동명의면 한 사람씩 따로 셈해 이보다 적을 수 있습니다.</li><li>천안이 조정대상지역이 아닐 때 기준입니다. 잔금 내는 날 조정대상지역이면 2년 넘게 살기도 해야 세금이 없습니다.</li><li>1년 넘게 살다가 직장, 학교, 병 때문에 온 가족이 이사하며 팔면 2년이 안 돼도 세금이 없을 수 있습니다.</li></ul>${src([['소득세법 89조', '법령/소득세법/제89조'], ['소득세법 95조', '법령/소득세법/제95조'], ['소득세법 103조', '법령/소득세법/제103조'], ['소득세법 104조', '법령/소득세법/제104조'], ['소득세법 105조', '법령/소득세법/제105조'], ['시행령 154조', '법령/소득세법시행령/제154조'], ['시행령 163조', '법령/소득세법시행령/제163조'], ['지방세법 103조의3', '법령/지방세법/제103조의3']])}`)}</div>${L.note(day0)}</div>` };
  }

  function type(el, u, S) { // 숫자를 넣는 동안에는 결과 칸만 바꾼다
    const k = el.dataset.tx, x = unit(u, S.tax || {}), v = Math.min(YR.includes(k) ? 60 : 5e5, +el.value.replace(/\D/g, '') || 0), end = el.selectionStart === el.value.length;
    S.tax = { ...(S.tax && S.tax.k === x.k ? S.tax : { n: x.n, c: x.c, w: x.w }), k: x.k, [k]: v };
    if (end) el.value = el.value.replace(/\D/g, '') ? nf(v) : ''; const y = unit(u, S.tax), $ = (q) => document.getElementById(q); $('taxout').innerHTML = OUT[T.tab](y); $('taxundo').hidden = !y.edited;
    if (T.tab === 2) { $('taxyr').hidden = !long(y); $('taxwhen').querySelectorAll('[data-tw]').forEach((b) => { b.querySelector('em').textContent = val(y, b.dataset.tw); }); }
  }
  const done = (el, u, S) => { el.value = nf(unit(u, S.tax || {})[el.dataset.tx]); }; // 칸을 벗어날 때 화면을 다시 그리면 다음에 누른 칸이 풀리므로 값만 다듬는다
  const YR = ['hy', 'ly'];
  function reset(S) { const o = { ...S.tax }; KEYS[T.tab].forEach((q) => delete o[q]); return o; } // 보고 있는 탭의 칸만 처음 값으로
  const clean = (s) => { const o = {}; if (!s || typeof s !== 'object') return o; if (typeof s.k === 'string' && /^\d\d[A-F]\d+$/.test(s.k)) o.k = s.k; KEYS.flat().forEach((q) => { if (Number.isFinite(s[q]) && s[q] >= 0 && s[q] <= (YR.includes(q) ? 60 : 5e5)) o[q] = s[q]; }); if ([2, 3, 4].includes(s.n)) o.n = s.n; if (typeof s.c === 'string' && Object.hasOwn(CUT, s.c)) o.c = s.c; if (typeof s.w === 'string' && Object.hasOwn(WHEN, s.w)) o.w = s.w; return o; };
  return { T, view, type, done, clean, reset, buy, hold, own, sell, unit };
})();
