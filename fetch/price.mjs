/* 국토교통부 실거래가에서 호반써밋 센트럴파크 1블럭·2블럭만 골라 price.json 에 적는다.
   사용  DATA_GO_KR_KEY=인증키 node fetch/price.mjs        (깃허브가 날마다 자동으로 돌린다)
         node fetch/price.mjs --raw 받은자료.json 202601   (이미 받아 둔 자료로 만들기, 뒤는 시작 달)
   자료  공공데이터포털 15126471(아파트 분양권전매), 15126468(아파트 매매 상세)
   인증키는 깃허브 비밀 값(DATA_GO_KR_KEY)에만 둔다. 이 파일이나 기록에 절대 적지 않는다. */
import { readFile, writeFile } from 'node:fs/promises';
const OUT = new URL('../price.json', import.meta.url), BASE = process.env.API_BASE || 'https://apis.data.go.kr/1613000/';
const SGG = '44131', LOT = { '462-77': 1, '474-18': 2 }, START = '202211'; // 천안시 동남구 용곡동, 첫 분양 달
const API = { s: 'RTMSDataSvcSilvTrade/getRTMSDataSvcSilvTrade', a: 'RTMSDataSvcAptTradeDev/getRTMSDataSvcAptTradeDev' }; // s 분양권, a 매매
const kst = new Date(Date.now() + 324e5).toISOString().slice(0, 10), NOW = kst.slice(0, 7).replace('-', '');
const months = (a, b) => { const r = []; for (let y = +a.slice(0, 4), m = +a.slice(4); y * 100 + m <= +b; m === 12 ? (y++, m = 1) : m++) r.push(`${y}${String(m).padStart(2, '0')}`); return r; };
const stop = (m) => { console.log(`::error::${m}`); process.exit(1); };

const blockOf = (x) => { if (!/용곡/.test(x.umdNm)) return 0; const n = String(x.aptNm).replace(/\s/g, ''); return LOT[String(x.jibun).trim()] || (/호반써밋센트럴파크/.test(n) ? (/2BL|Ⅱ|2단지|2블/.test(n) ? 2 : /1BL|Ⅰ|1단지|1블/.test(n) ? 1 : 0) : 0); };
const pick = (k, l) => l.map((x) => { const b = blockOf(x), z = (v) => String(v).trim().padStart(2, '0'), off = String(x.cdealType || '').trim() ? String(x.cdealDay).trim() : '';
  return b && { b, k, d: `${String(x.dealYear).trim()}-${z(x.dealMonth)}-${z(x.dealDay)}`, a: +x.excluUseAr, f: +x.floor, p: +String(x.dealAmount).replace(/[,\s]/g, ''), ...(/직/.test(x.dealingGbn) ? { j: 1 } : {}), ...(off ? { x: '20' + off.replace(/\./g, '-') } : {}) }; }).filter(Boolean);

async function get(k, ym, key) {
  const rows = []; let why = '';
  for (let page = 1; page < 9; page++) {
    let t = '';
    for (let i = 0; i < 3 && !t; i++) try {
      const r = await fetch(`${BASE}${API[k]}?serviceKey=${/%[0-9A-F]{2}/i.test(key) ? key : encodeURIComponent(key)}&LAWD_CD=${SGG}&DEAL_YMD=${ym}&numOfRows=1000&pageNo=${page}`, { signal: AbortSignal.timeout(25000) });
      const b = await r.text(); if (r.ok && /<resultCode>0+<\/resultCode>/.test(b)) t = b; else { why = (b.match(/<(?:errMsg|returnAuthMsg|resultMsg)>([^<]{1,80})</) || [])[1] || `응답 ${r.status}`; if (r.status === 401 || r.status === 403) i = 9; else await new Promise((f) => setTimeout(f, 1500 * (i + 1))); }
    } catch (e) { why = e.name === 'TimeoutError' ? '시간 초과' : '연결 실패'; } // 주소에 인증키가 있으므로 주소나 원래 오류 글은 찍지 않는다
    if (!t) throw Error(why);
    for (const m of t.matchAll(/<item>([\s\S]*?)<\/item>/g)) rows.push(Object.fromEntries([...m[1].matchAll(/<(\w+)>([^<]*)<\/\1>/g)].map((q) => [q[1], q[2].trim()])));
    const n = +(t.match(/<totalCount>(\d+)</) || [])[1]; if (!(n >= 0)) throw Error('건수 없음'); if (rows.length >= n) return rows;
  }
  throw Error('자료를 끝까지 받지 못함');
}

const old = await readFile(OUT, 'utf8').then(JSON.parse).catch(() => ({ from: '', deals: [] })), got = {}, bad = [];
const [mode, file, since] = process.argv.slice(2); let from = old.from || NOW, checked = kst;
if (mode === '--raw') {
  const r = JSON.parse(await readFile(file, 'utf8')); from = since;
  for (const ym of months(since, NOW)) for (const [k, n] of [['s', 'silv'], ['a', 'apt']]) { const q = r[n][ym]; if (!q || q.l.length !== q.n) stop(`${ym} ${n} 자료가 비었거나 모자랍니다`); got[k + ym] = pick(k, q.l); }
} else {
  const key = (process.env.DATA_GO_KR_KEY || '').trim(); if (!key) { console.log('::warning::인증키(DATA_GO_KR_KEY)가 아직 없어 실거래가를 새로 받지 않았습니다. README의 "실거래가" 부분을 보세요.'); process.exit(0); }
  const first = !old.from || old.from > START, all = months(START, NOW), jobs = (first ? all : all.slice(-13)).flatMap((ym) => ['s', 'a'].map((k) => [k, ym]));
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) try { got[j[0] + j[1]] = pick(j[0], await get(j[0], j[1], key)); } catch (e) { bad.push(`${j[1]} ${j[0] === 's' ? '분양권' : '매매'}: ${e.message}`); } }));
  if (bad.length) console.log(`::warning::받지 못한 달 ${bad.length}개 (전에 받은 것을 그대로 둠)\n` + bad.slice(0, 6).join('\n'));
  if (!Object.keys(got).length) stop('한 달도 받지 못했습니다. 인증키와 활용 신청(분양권전매, 매매 상세)을 확인하세요.');
  if (first && !bad.length) from = START;
  if (months(NOW, NOW).concat(all.slice(-2)).some((ym) => !got['s' + ym] || !got['a' + ym])) checked = old.checked || kst; // 요즘 달을 못 받았으면 확인한 날을 올리지 않는다
}
const mk = (d) => d.k + d.d.slice(0, 7).replace('-', ''), id = (d) => [d.b, d.k, d.d, d.a, d.f, d.p].join();
let deals = old.deals.filter((d) => !got[mk(d)]).concat(...Object.values(got)).filter((d) => mk(d).slice(1) >= from);
const live = new Set(deals.filter((d) => !d.x).map(id)); deals = deals.filter((d) => !d.x || !live.has(id(d))); // 해제했다가 같은 내용으로 다시 신고한 것은 한 번만
deals.sort((p, q) => q.d.localeCompare(p.d) || p.b - q.b || q.p - p.p || p.f - q.f);
if (deals.some((d) => !(d.p > 5000 && d.p < 300000 && d.a > 30 && d.a < 200) || !/^\d{4}-\d\d-\d\d$/.test(d.d))) stop('금액이나 면적이 이상한 줄이 있어 멈췄습니다');
if (mode !== '--raw' && old.deals.length > 10 && deals.length < old.deals.length * .7) stop(`거래가 ${old.deals.length}건에서 ${deals.length}건으로 크게 줄어 멈췄습니다`);
await writeFile(OUT, `{\n"checked": "${checked}",\n"from": "${from}",\n"deals": [\n${deals.map((d) => JSON.stringify(d)).join(',\n')}\n]\n}\n`);
const was = new Set(old.deals.map(id)); console.log(`확인한 날 ${checked}, ${from}부터 1블럭 ${deals.filter((d) => d.b === 1).length}건, 2블럭 ${deals.filter((d) => d.b === 2).length}건, 새로 올라온 거래 ${deals.filter((d) => !was.has(id(d))).length}건`);
