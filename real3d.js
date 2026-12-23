/* 홈 첫 그림: 3D 햇빛(yonggok-210-3d)의 실사 단지를 우리 집 쪽에서 보여 준다.
   1) 미리 찍어 둔 실사 그림(assets/real)을 바로 띄우고 우리 집 자리에 주황 표시를 얹는다.
   2) 손을 대지 않는 틈에 실사 3D를 뒤에서 열어, 준비되면 같은 자리에서 이어받아 단지를 한 바퀴 돈다.
   3D가 안 되는 휴대폰, 데이터 절약, 느린 인터넷에서는 1)만 남는다. 3D 원본은 고치지 않고 이쪽에서 움직인다.
   그림과 카메라 자리: work/stills.mjs, work/pack.mjs -> assets/real, views.js */
(() => {
'use strict';
const W = 390, H = 350, FOV = 36, R = Math.PI / 180, FL = 2.83, NS = 'http://www.w3.org/2000/svg';
const D = window.UNITS.dongs, VW = window.VIEWS, base = window.INFO.base;
const box = document.getElementById('live'), page = document.getElementById('page');
box.innerHTML = '<img class="s" alt=""><svg viewBox="0 0 390 350" preserveAspectRatio="none" aria-hidden="true"><path class="f"/><path class="l"/><g class="p"><rect x="-29" y="-13" width="58" height="26" rx="7"/><text y="5">우리 집</text></g></svg><i class="veil"></i><small>© OpenStreetMap contributors</small>';
const img = box.querySelector('.s'), svg = box.querySelector('svg'), face = svg.querySelector('.f'), stem = svg.querySelector('.l'), pill = svg.querySelector('.p');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), net = navigator.connection || {};

let U = null, V = null, night = false, tst = 720, on = false;          // 우리 집, 카메라 자리, 밤인지, 해 시각
let F = null, S = null, G = null, dead = 0, lost = 0, bootAt = 0;               // 3D 창, 그 안의 SITE, REAL
let off = 0, speed = 0, laps = 0, run = false, drag = null, eat = 0, rest = 0, last = 0, ms = 0, n = 0, pr = 1, pr0 = 0, slow = false, touched = Date.now();

/* ---------- 우리 집 자리 ---------- */
const area = (p) => { let s = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; s += p[i] * p[j + 1] - p[j] * p[i + 1]; } return s; };
function shape(u) { // 거실 쪽 바깥벽만 한 층 높이로
  const p = u.w.p, sg = Math.sign(area(p)), q = u.o === '남동' ? 1 : -1, [b, ff] = VW.b[u.d], y0 = u.f === 1 ? b : b + ff + (u.f - 2) * FL, y1 = u.f === 1 ? b + ff : y0 + FL, e = [];
  for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], L = Math.hypot(dx, dz); if (L < .05) continue; const nx = dz / L * sg, nz = -dx / L * sg; if ((nx * q + nz) * Math.SQRT1_2 > .5) e.push([p[i] + nx * .15, p[i + 1] + nz * .15, p[j] + nx * .15, p[j + 1] + nz * .15]); }
  let x = 0, z = 0; e.forEach((a) => { x += a[0] + a[2]; z += a[1] + a[3]; }); x /= e.length * 2; z /= e.length * 2;
  return { e, y0, y1, c: [x + q * .9, (y0 + y1) / 2, z + .9], n: [q * Math.SQRT1_2, Math.SQRT1_2] };
}
const prisms = Object.entries(D).flatMap(([d, o]) => o.w.map((w) => ({ w, p: w.p, top: VW.b[d][0] + VW.b[d][1] + (w.hi - 1) * FL })));
function hidden(c, t) { // 카메라와 우리 집 사이에 다른 집이 있는지
  for (const { w, p, top } of prisms) for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length, rx = t[0] - c[0], rz = t[2] - c[2], sx = p[j] - p[i], sz = p[j + 1] - p[i + 1], k = rx * sz - rz * sx; if (Math.abs(k) < 1e-6) continue;
    const a = ((p[i] - c[0]) * sz - (p[i + 1] - c[2]) * sx) / k, b = ((p[i] - c[0]) * rz - (p[i + 1] - c[2]) * rx) / k;
    if (a > 0 && a < .995 && b >= 0 && b <= 1 && c[1] + (t[1] - c[1]) * a < top && !(w === U.w && a > .97)) return true;
  }
  return false;
}

/* ---------- 카메라: off(도)만큼 돌면 물러나며 높이 떠서 다른 동에 부딪히지 않는다 ---------- */
function cam() {
  const [a, h, r, x, y, z] = V, m = Math.min(off, 360 - off) / 30, k = m >= 1 ? 1 : m * m * (3 - 2 * m), rr = r + (Math.max(265, r) - r) * k, hh = h + (Math.max(112, 218 - y) - h) * k, ty = y - 10 * k, g = (a + off) * R;
  return { p: [x + Math.sin(g) * rr, ty + hh, z + Math.cos(g) * rr], t: [x, ty, z] };
}
function mark(c) {
  const q = U.g, f = [c.t[0] - c.p[0], c.t[1] - c.p[1], c.t[2] - c.p[2]], L = Math.hypot(...f); f.forEach((v, i) => { f[i] = v / L; });
  const rl = Math.hypot(f[0], f[2]), rt = [-f[2] / rl, 0, f[0] / rl], up = [-rt[2] * f[1], rt[2] * f[0] - rt[0] * f[2], rt[0] * f[1]], s = H / 2 / Math.tan(FOV / 2 * R);
  const at = (x, y, z) => { const d = [x - c.p[0], y - c.p[1], z - c.p[2]], w = d[0] * f[0] + d[1] * f[1] + d[2] * f[2]; return [W / 2 + s * (d[0] * rt[0] + d[2] * rt[2]) / w, H / 2 - s * (d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) / w]; };
  let d = '', lo = 1e9, hi = -1e9, l = 1e9, r = -1e9;
  for (const e of q.e) { const v = [at(e[0], q.y0, e[1]), at(e[2], q.y0, e[3]), at(e[2], q.y1, e[3]), at(e[0], q.y1, e[1])]; d += 'M' + v.map((t) => t[0].toFixed(1) + ' ' + t[1].toFixed(1)).join('L') + 'Z'; v.forEach((t) => { lo = Math.min(lo, t[1]); hi = Math.max(hi, t[1]); l = Math.min(l, t[0]); r = Math.max(r, t[0]); }); }
  const x = (l + r) / 2, above = lo > 118, py = above ? lo - 30 : hi + 30, px = Math.max(36, Math.min(W - 36, x));
  face.setAttribute('d', d); stem.setAttribute('d', `M${x.toFixed(1)} ${(above ? lo : hi).toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`); pill.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)})`);
  svg.classList.toggle('ghost', (c.p[0] - q.c[0]) * q.n[0] + (c.p[2] - q.c[2]) * q.n[1] < 2 || hidden(c.p, q.c));
}

/* ---------- 앱에서 부르는 것 ---------- */
function mood(c) { // 앱의 하늘 계산(sky)을 그대로 쓴다
  const was = night; night = c.alt < -1; tst = Math.max(480, Math.min(959, c.tst));
  if (U && (was !== night || !img.src)) still();
  if (S) light();
}
function still() { const f = `assets/real/${U.key}${night ? 'n' : 'd'}.webp`; if (!img.src.endsWith(f)) img.src = f; }
img.onload = () => { page.classList.add('real'); };
img.onerror = () => { page.classList.remove('real'); }; // 앱이 원래 그려 둔 그림이 보인다
function mount(u, c) {
  const key = u.d + (u.o === '남동' ? 'e' : 'w'), id = u.d + '-' + u.ho;
  if (!VW.v[key]) return hide();
  if (!U || U.id !== id) { U = { id, key, w: u.w, g: shape(u) }; V = VW.v[key]; off = 0; speed = 0; laps = 0; run = false; rest = performance.now() + 2500; if (!box.classList.contains('on')) page.classList.remove('real'); if (S) { G.dirty = 1; S.requestRender(); } }
  on = true; box.hidden = false; mood(c); still(); mark(cam()); if (img.complete && img.naturalWidth) page.classList.add('real');
}
function hide() { on = false; box.hidden = true; page.classList.remove('real'); }
function drop() { // 도구를 열 때는 3D를 닫아 휴대폰 메모리를 비운다
  if (!F) return; try { if (S) { S.renderer.forceContextLoss(); S.renderer.dispose(); } } catch { /* 이미 닫힘 */ }
  F.remove(); F = S = G = null; box.classList.remove('on'); off = 0; run = false; if (U) mark(cam());
}

/* ---------- 실사 3D 이어받기 ---------- */
const able = () => !dead && !calm.matches && navigator.onLine && !net.saveData && !(net.effectiveType && net.effectiveType !== '4g') && !(navigator.deviceMemory < 3) && base.startsWith(location.origin + '/');
const quiet = () => on && !document.hidden && !document.querySelector('dialog[open]') && document.getElementById('tool').hidden;
['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove'].forEach((e) => addEventListener(e, () => { touched = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  if (!F) { if (quiet() && page.classList.contains('real') && able() && Date.now() - touched > 2500) boot(); return; }
  if (!S) {
    const w = F.contentWindow; let r = null; try { r = w && w.REAL; } catch { dead = 1; }
    if (dead || (r && r.err) || Date.now() - bootAt > 60000) { dead = 1; drop(); return; }
    if (w.SITE && r && r.ready && r.around()) take(w);
    return;
  }
  if (!run && !drag && !slow && laps < 3 && quiet() && performance.now() > rest) { run = true; last = 0; laps++; ratio(pr); }
}, 400);
function boot() {
  bootAt = Date.now(); F = document.createElement('iframe'); F.title = '실사 3D 단지'; F.tabIndex = -1; F.setAttribute('aria-hidden', 'true'); F.src = base + 'yonggok-210-3d/?phone&around';
  F.onload = () => { try { const d = F.contentDocument, s = d.createElement('style'); s.textContent = 'html,body{overflow:hidden!important;background:#10151D!important}body *{visibility:hidden!important}[data-home3d]{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;min-height:0!important;margin:0!important;border:0!important;border-radius:0!important}[data-home3d]>canvas{visibility:visible!important;width:100%!important;height:100%!important}'; d.head.append(s); } catch { dead = 1; } };
  svg.before(F);
}
function light() { try { const m = new Date().getMonth(); if (S.nightLights) S.nightLights.set(night); if (G.month !== m) S.setMonth(m); S.setMinute(night ? 720 : tst); } catch (e) { console.warn('[home3d]', e); } }
function take(w) {
  S = w.SITE; G = { real: w.REAL, month: 11, dirty: 1 }; const vp = S.renderer.domElement.parentNode; vp.dataset.home3d = ''; S.controls.enabled = false; pr0 = S.renderer.getPixelRatio();
  w.addEventListener('site-month', (e) => { if (G && e.detail) G.month = e.detail.month; });
  S.renderer.domElement.addEventListener('webglcontextlost', () => { if (S) { if (++lost > 1) dead = 1; drop(); } }); // 한 번은 다시 열어 본다
  G.real.flying = () => true; G.real.flyStep = step; light(); off = 0; last = 0; S.requestRender();
  const f = F; setTimeout(() => { if (F === f && S) { box.classList.add('on'); rest = performance.now() + 1800; } }, 1500); // 첫 장면이 다 그려진 뒤 그림과 바꾼다
}
function ratio(k) { if (!S) return; const el = S.renderer.domElement.parentNode; if (Math.abs(S.renderer.getPixelRatio() - pr0 * k) < .01) return; S.renderer.setPixelRatio(pr0 * k); S.renderer.setSize(el.clientWidth, el.clientHeight, false); S.requestRender(); }
function step(now) {
  if (!S || !on) { last = 0; return; }
  const raw = last ? now - last : 0, dt = Math.min(.1, raw / 1000);
  if (run || drag || G.dirty) {
    if (!drag && run) {
      if (!quiet()) { last = 0; return; }
      const to = 360 - off, want = Math.min(5.6, .35 + to * .3); speed += (want - speed) * Math.min(1, dt * 1.2); off += speed * dt;
      if (off >= 359.98) { off = 0; run = false; speed = 0; rest = performance.now() + 16000; ratio(1); }
    }
    G.dirty = 0; const c = cam(), k = S.camera; if (k.fov !== FOV) { k.fov = FOV; k.updateProjectionMatrix(); }
    k.position.set(...c.p); S.controls.target.set(...c.t); k.lookAt(S.controls.target); S.requestRender(); mark(c);
    if (raw && raw < 600 && run) { ms += raw; if (++n >= 24) { const m = ms / n; ms = n = 0; if (m > 42) { if (pr > .5) { pr = Math.max(.5, pr * .8); ratio(pr); } else if (m > 75) { slow = true; off = 0; run = false; ratio(1); G.dirty = 1; } } } }
    last = now;
  } else last = 0;
}

/* ---------- 손가락으로 돌려 보기 ---------- */
page.addEventListener('pointerdown', (e) => { if (S && !slow && box.classList.contains('on') && e.isPrimary && e.target.closest('.fc.d3')) drag = { id: e.pointerId, x: e.clientX, x0: e.clientX, moved: false }; });
addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return; if (!drag.moved && Math.abs(e.clientX - drag.x0) < 8) return;
  if (!drag.moved) { drag.moved = true; run = false; ratio(pr); drag.x = e.clientX; } off = (((off - (e.clientX - drag.x) * .4) % 360) + 360) % 360; drag.x = e.clientX;
});
const up = (e) => { if (!drag || e.pointerId !== drag.id) return; if (drag.moved) { rest = performance.now() + 5000; laps = Math.min(laps, 2); eat = Date.now() + 350; } drag = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('click', (e) => { if (Date.now() < eat && e.target.closest('.fc.d3')) { e.stopPropagation(); e.preventDefault(); } }, true); // 돌린 뒤 손을 뗄 때 화면이 넘어가지 않게

window.Real3D = { mount, hide, mood, drop, get state() { return { boot: !!F, live: !!S, shown: box.classList.contains('on'), off, run, laps, pr, slow, dead, night, key: U && U.key }; } };
})();
