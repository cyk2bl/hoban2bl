/* 하자 PDF를 이 휴대폰 안에서만 읽어 목록으로 바꾼다. 파일은 어디로도 보내지 않는다.
   읽는 모양: 1) 표(위치·하자·공종 칸)  2) 사진 카드(위치+날짜 다음 줄에 공종+내용)  3) "하자: …" 꼴  4) 그 밖에는 하자 낱말이 든 줄 */
export const ROOMS = ['거실', '주방', '안방', '침실1', '침실2', '침실3', '알파룸', '드레스룸', '욕실', '현관', '발코니', '다용도실', '공용부', '기타'];
const ROOM = [[/욕실|화장실|샤워/, '욕실'], [/발코니|베란다|실외기/, '발코니'], [/드레스/, '드레스룸'], [/현관|신발장/, '현관'], [/알파|다목적/, '알파룸'], [/다용도|세탁/, '다용도실'], [/주방|부엌|식당|싱크/, '주방'], [/안방|부부/, '안방'], [/침실\s*1/, '침실1'], [/침실\s*2/, '침실2'], [/침실\s*3/, '침실3'], [/거실|복도/, '거실'], [/계단|지하|지상|주차|옥상|옥외|산책|조경|출입구|엘리베이터|놀이터|공용|\d{3}\s*동|\bB\d/, '공용부']];
export const roomOf = (s) => { for (const p of (s || '').split(/[·,\/]/)) { const h = ROOM.find(([re]) => re.test(p)); if (h) return h[1]; } return null; };
const BAD = /들뜸|들떴|찍힘|찍혔|긁힘|긁혔|스크래치|오염|얼룩|파손|깨짐|깨졌|누락|불량|미시공|미흡|틈|균열|크랙|갈라|누수|물\s?고임|새는|이격|흔들|탈락|주름|곰팡이|변색|처짐|유격|수직|수평|단차|구배|고장|휘어|휨|까짐|벗겨|이음|뒤틀|안\s?닫|안\s?됨|소음|결로/;
const HEAD = [['loc', /^(하자|접수|세부|점검|발생)?(위치|장소|실명|공간|구역|실)$|^주로나온위치$/], ['what', /^(하자|접수|상세|점검|세부)?(내용|증상|하자명|유형|상세|지적사항)$|^하자$/], ['work', /^(대|중|소|하자)?(공종|분류|부위|품목)$/], ['no', /^(접수|하자)번호$/], ['st', /^(처리|진행|보수)?(상태|현황|결과)$/], ['x', /^(no\.?|번호|순번|연번|등급|비고|날짜|(접수|등록|점검)일(자|시)?|사진|담당|업체)$/i]];
const squash = (s) => s.replace(/\s+/g, ''), clean = (s) => s.replace(/\s+/g, ' ').trim();
const STAMP = /20\d\d\s*[.\-/년]\s*\d{1,2}\s*[.\-/월]\s*\d{1,2}/;

/* 글자 조각 -> 줄 -> 칸 */
export function linesOf(items) {
  const a = items.filter((i) => i.s.trim()).sort((p, q) => q.y - p.y || p.x - q.x), rows = [];
  for (const i of a) { const r = rows[rows.length - 1]; if (r && Math.abs(r.y - i.y) <= Math.max(2.5, i.h * .45)) r.i.push(i); else rows.push({ y: i.y, h: i.h, i: [i] }); }
  return rows.map((r) => {
    const cells = []; r.i.sort((p, q) => p.x - q.x);
    for (const i of r.i) {
      const c = cells[cells.length - 1], gap = c ? i.x - c.e : 0;
      if (c && gap < Math.max(i.h * 1.15, 9)) { c.t += (gap > i.h * .22 ? ' ' : '') + i.s; c.e = Math.max(c.e, i.x + i.w); } else cells.push({ x: i.x, e: i.x + i.w, t: i.s });
    }
    return { y: r.y, h: r.h, c: cells.map((c) => ({ ...c, t: clean(c.t) })).filter((c) => c.t) };
  });
}
const headOf = (l) => { const h = l.c.map((c) => ({ x: c.x, m: (c.x + c.e) / 2, k: (HEAD.find(([, re]) => re.test(squash(c.t))) || [])[0] })); return h.length > 1 && h.some((c) => c.k === 'what') && h.filter((c) => c.k).length >= Math.max(2, h.length * .6) ? h : null; };

/* 한 쪽을 읽는다. ctx.head: 앞쪽에서 이어지는 표 머리 */
export function parsePage(lines, ctx = {}) {
  const out = [], isLabel = (t) => /^(하자|하자\s?내용|접수\s?내용|상세\s?내용|내용|증상)\s*[:：]\s*\S/.test(t);
  const card = (l, nx) => l.c.length > 1 && STAMP.test(l.c[l.c.length - 1].t) && nx && !STAMP.test(nx.c[nx.c.length - 1].t) && (nx.c.length === 2 || nx.c.length === 1 && (roomOf(l.c[0].t) || BAD.test(nx.c[0].t)));
  const special = lines.some((l) => l.c.some((c) => isLabel(c.t))) || lines.some((l, i) => card(l, lines[i + 1]));
  let head = special ? null : ctx.head || null, last = null, loc = '';
  lines.forEach((l, n) => {
    const h = headOf(l); if (h) { head = ctx.head = h; last = null; return; }
    const lab = l.c.find((c) => isLabel(c.t)), lo = l.c.find((c) => /^(위치|장소|하자\s?위치|접수\s?위치)\s*[:：]/.test(c.t));
    if (lo) loc = lo.t.replace(/^[^:：]+[:：]\s*/, '');
    if (lab) { const p = lines[n - 1], pc = p && p.c.find((c) => roomOf(c.t)); out.push({ y: l.y, k: 'card', loc: loc || (pc ? pc.t : ''), work: p && !lo && p.c.length > 2 ? p.c[p.c.length - 1].t : '', what: lab.t.replace(/^[^:：]+[:：]\s*/, '') }); if (!lo) loc = ''; return; }
    const nx = lines[n + 1];
    if (card(l, nx)) { out.push({ y: l.y, k: 'card', loc: l.c.slice(0, -1).map((c) => c.t).join(' '), work: nx.c[1] ? nx.c[0].t : '', what: nx.c[nx.c.length - 1].t }); last = null; return; }
    if (!head) return;
    const row = {}; let near = 0, off = 0;
    for (const c of l.c) {
      const m = (c.x + c.e) / 2, [b, d] = head.map((q) => [q, Math.min(Math.abs(q.x - c.x), Math.abs(q.m - m))]).sort((p, q) => p[1] - q[1])[0];
      if (d < 16) near++; else off++;
      if (b.k && b.k !== 'x') row[b.k] = clean([row[b.k], c.t].filter(Boolean).join(' '));
    }
    if (last && l.c.length < 3 && last.y - l.y < l.h * 1.9 && (!row.what || !row.loc)) { for (const k in row) last.o[k] = clean([last.o[k], row[k]].filter(Boolean).join(' ')); last.y = l.y; return; }
    if (row.what && l.c.length > 1 && near > off) { const o = { y: l.y, k: 'row', loc: '', work: '', ...row }; out.push(o); last = { y: l.y, o }; } else last = null;
  });
  return out;
}
export const loose = (lines) => lines.map((l) => ({ y: l.y, k: 'row', t: l.c.map((c) => c.t).join(' ') })).filter((l) => BAD.test(l.t) && l.t.length > 3 && l.t.length < 120).map((l) => ({ y: l.y, k: l.k, loc: l.t, work: '', what: l.t, raw: true }));

const stOf = (s) => !s ? 0 : /재|다시|미흡/.test(s) ? 3 : /완료|조치|끝/.test(s) ? 2 : /진행|보수|배정|예정|중/.test(s) ? 1 : 0;
export function toItem(o) {
  const loc = clean(o.loc || ''), r = roomOf(loc) || roomOf(o.what) || '기타', what = clean(o.what || '').replace(/^\(?\d{1,3}\)?[.)]\s+/, '');
  const t = o.raw ? what : [o.work && !what.includes(o.work) ? clean(o.work) : '', what, loc && squash(loc) !== r ? `(${loc})` : ''].filter(Boolean).join(' ');
  return { r, t: t.slice(0, 160), s: stOf(o.st), no: clean(o.no || '').slice(0, 30), p: o.p || null, ok: !(/양호|이상\s?없음/.test(what) && !BAD.test(what)), key: [squash(what), squash(loc), squash(o.work || '')] };
}
export function uniq(list) {
  const out = []; for (const i of list) { const h = out.find((q) => !(q.p && i.p) && q.key[0] === i.key[0] && q.key[1] === i.key[1] && (q.key[2] === i.key[2] || !q.key[2] || !i.key[2])); if (!h) out.push(i); else { if (!h.p) h.p = i.p; if (!h.key[2] && i.key[2]) { h.t = i.t; h.key = i.key; } } } return out;
}
/* 붙여 넣은 글: 한 줄에 하자 하나 */
export function parseText(txt) {
  const ls = txt.split(/\r?\n/).map(clean).filter((l) => l.length > 2 && !/^\[.*\]/.test(l)), hit = ls.filter((l) => BAD.test(l) || /^\d{1,3}[.)]\s/.test(l));
  return uniq((hit.length ? hit : ls).slice(0, 300).map((l) => {
    let t = l.replace(/^\(?\d{1,3}\)?[.)]\s*/, '').replace(/^[-•*]\s*/, ''); const st = t.match(/\(([^()]*(접수|보수|확인|요청|완료)[^()]*)\)$/); if (st) t = t.slice(0, st.index).trim(); const no = st && (st[1].match(/접수번호\s*([\w-]+)/) || [])[1], sv = st && st[1].split(',')[0];
    const p = t.match(/^([^:：]{1,14})\s*[:：]\s*(.+)$/), rm = p && (ROOMS.includes(p[1]) ? p[1] : roomOf(p[1]));
    return rm ? toItem({ loc: p[1], what: p[2], st: sv, no }) : toItem({ loc: t, what: t, raw: true, st: sv, no });
  }));
}

/* 쪽 안의 사진 자리 */
function boxes(ops, OPS) {
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  let m = [1, 0, 0, 1, 0, 0]; const st = [], out = [];
  ops.fnArray.forEach((f, i) => {
    const a = ops.argsArray[i];
    if (f === OPS.save) st.push(m); else if (f === OPS.restore) m = st.pop() || m; else if (f === OPS.transform) m = mul(m, a);
    else if (f === OPS.paintFormXObjectBegin) { st.push(m); if (a && a[0]) m = mul(m, a[0]); } else if (f === OPS.paintFormXObjectEnd) m = st.pop() || m;
    else if (f === OPS.paintImageXObject || f === OPS.paintInlineImageXObject) { const xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]], ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]]; out.push({ x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }); }
  });
  return out;
}
const jpg = (src, x, y, w, h) => { const k = Math.min(1, 1100 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(src, x, y, w, h, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', .8); c.width = 0; return u; };

export async function readPdf(file, tick = () => {}, go = () => true) {
  const dir = new URL('assets/pdf/', import.meta.url).href, lib = await import(dir + 'pdf.min.js'); lib.GlobalWorkerOptions.workerSrc = dir + 'pdf.worker.min.js';
  const url = URL.createObjectURL(file), task = lib.getDocument({ url, cMapUrl: dir + 'cmaps/', cMapPacked: true, isEvalSupported: false, verbosity: 0 });
  try {
    const doc = await task.promise, ctx = {}, found = [], spare = []; let chars = 0;
    const paint = async (p, scale) => { const v = p.getViewport({ scale }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; return [c, v]; };
    for (let n = 1; n <= Math.min(doc.numPages, 200) && found.length < 400; n++) {
      if (!go()) return null; tick(n, doc.numPages);
      const p = await doc.getPage(n), tc = await p.getTextContent();
      const lines = linesOf(tc.items.map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: Math.hypot(i.transform[2], i.transform[3]) || 10 })));
      lines.forEach((l) => l.c.forEach((c) => { chars += c.t.length; }));
      let it = parsePage(lines, ctx); if (!it.length) { spare.push(...loose(lines)); }
      if (it.length) {
        const pg = p.getViewport({ scale: 1 }), bx = boxes(await p.getOperatorList(), lib.OPS).filter((b) => b.w >= 36 && b.h >= 36 && b.w * b.h < pg.width * pg.height * .7);
        if (bx.length) {
          let cv = null;
          for (let i = 0; i < it.length; i++) {
            const o = it[i], lo = it[i + 1] ? it[i + 1].y : -1e9, mid = (b) => b.y + b.h / 2;
            const hit = o.k === 'card' ? bx.filter((b) => mid(b) < o.y + 12 && mid(b) > lo).sort((a, b) => a.x - b.x || b.y - a.y)[0] : bx.filter((b) => o.y > b.y && o.y < b.y + b.h).sort((a, b) => a.x - b.x)[0];
            if (!hit) continue; if (!cv) cv = await paint(p, Math.min(2.4, 1700 / pg.width));
            const [x1, y1, x2, y2] = cv[1].convertToViewportRectangle([hit.x, hit.y, hit.x + hit.w, hit.y + hit.h]); o.p = jpg(cv[0], Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
          }
          if (cv) cv[0].width = 0;
        }
      }
      found.push(...it); p.cleanup();
    }
    let list = uniq((found.length ? found : spare).slice(0, 400).map(toItem)), scan = false;
    if (!list.length && chars < doc.numPages * 15) { // 글자가 없는 사진 PDF: 쪽을 그대로 사진으로
      scan = true;
      for (let n = 1; n <= Math.min(doc.numPages, 30); n++) { if (!go()) return null; tick(n, doc.numPages); const p = await doc.getPage(n), v = p.getViewport({ scale: 1 }), [c] = await paint(p, 1100 / Math.max(v.width, v.height)); list.push({ r: '기타', t: `${file.name.replace(/\.pdf$/i, '').slice(0, 40)} ${n}쪽`, s: 0, no: '', p: jpg(c, 0, 0, c.width, c.height) }); c.width = 0; p.cleanup(); }
    }
    return { list, scan, pages: doc.numPages };
  } finally { task.destroy(); URL.revokeObjectURL(url); }
}
