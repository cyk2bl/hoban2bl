/* 홈 첫 그림: 실제 배치와 층수대로 세운 단지가 우리 집을 가운데 두고 천천히 돈다.
   자료: assets/scene.json (3D 햇빛 모형에서 뽑은 동 모양, 층수, 땅 높이, 나무 자리)
   보이지 않을 때는 멈추고, 3D를 못 쓰는 휴대폰에서는 원래 그림이 그대로 남는다. */
(() => {
'use strict';
const FL = 2.83, still = matchMedia('(prefers-reduced-motion: reduce)');
let ready = null, X = null, failed = false;
const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const load = () => ready || (ready = (async () => { const [d] = await Promise.all([fetch('assets/scene.json').then((r) => r.json()), window.THREE || script('assets/three.min.js')]); X = build(d); })());

function build(D) {
  const T = window.THREE, lin = (h) => new T.Color(h).convertSRGBToLinear();
  const canvas = document.createElement('canvas'); canvas.className = 'c3';
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const scene = new T.Scene(); scene.fog = new T.Fog(0xffffff, 330, 640);
  const cam = new T.PerspectiveCamera(32, 1.2, 10, 1500);
  const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(); scene.add(hemi, sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .7;
  Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 230, bottom: -230, near: 50, far: 1100 }); sun.target.position.set(72, 60, 78);

  const tl = new T.TextureLoader(), tex = (f, w) => { const t = tl.load(`assets/${f}.webp`, () => { dirty = true; }); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / w, 1 / FL); t.anisotropy = 4; return t; };
  const TX = [tex('facade_84', 3.3), tex('facade_99', 3.6), tex('facade_side', 3.6)];
  const mat = (c, map) => new T.MeshLambertMaterial({ color: map ? 0xffffff : lin(c), map: map || null, side: T.DoubleSide });

  /* 도형: 벽과 지붕 */
  const P2 = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; };
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const bag = () => ({ p: [], n: [], u: [] });
  const quad = (B, a, b, y0, y1, u0, v0, n) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const [q, u, y] of [[a, u0, y0], [b, u0 + L, y0], [b, u0 + L, y1], [a, u0, y0], [b, u0 + L, y1], [a, u0, y1]]) { B.p.push(q[0], y, q[1]); B.n.push(n[0], 0, n[1]); B.u.push(u, y - v0); } };
  const edges = (poly, f) => { const s = Math.sign(area(poly)) || 1; let u = 0; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) return; f(a, b, [s * (b[1] - a[1]) / L, -s * (b[0] - a[0]) / L], u, L); u += L; }); };
  const cap = (B, poly, y) => { for (const t of T.ShapeUtils.triangulateShape(poly.map((p) => new T.Vector2(p[0], p[1])), [])) for (const i of t) { B.p.push(poly[i][0], y, poly[i][1]); B.n.push(0, 1, 0); B.u.push(poly[i][0], poly[i][1]); } };
  const inset = (p, d) => { const c = [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length); return p.map((q) => { const dx = q[0] - c[0], dz = q[1] - c[1], r = Math.hypot(dx, dz) || 1, k = Math.max(.3, (r - d) / r); return [c[0] + dx * k, c[1] + dz * k]; }); };
  const mesh = (list) => { // [[bag, material], ...]
    const g = new T.BufferGeometry(), all = { p: [], n: [], u: [] }, ms = [];
    list.forEach(([b, m]) => { const n = b.p.length / 3; if (!n) return; g.addGroup(all.p.length / 3, n, ms.length); ms.push(m); for (const k in all) for (const v of b[k]) all[k].push(v); });
    g.setAttribute('position', new T.Float32BufferAttribute(all.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(all.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(all.u, 2));
    const o = new T.Mesh(g, ms); o.castShadow = o.receiveShadow = true; return o;
  };

  /* 땅: 3m 칸마다 잔디·보도·찻길 */
  const G = D.g, bin = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), H = new Int16Array(bin(G.h).buffer), C = bin(G.c);
  const gy = (x, z) => { const j = Math.min(G.nx - 1, Math.max(0, Math.round((x - G.x0) / G.dx))), i = Math.min(G.nz - 1, Math.max(0, Math.round((z - G.z0) / G.dx))); return H[i * G.nx + j] / 10; };
  {
    const g = new T.PlaneGeometry(1, 1, G.nx - 1, G.nz - 1), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < G.nz; i++) for (let j = 0; j < G.nx; j++) { const k = i * G.nx + j; p.setXYZ(k, G.x0 + j * G.dx, H[k] / 10, G.z0 + i * G.dx); uv.setXY(k, j / (G.nx - 1), 1 - i / (G.nz - 1)); }
    g.computeVertexNormals();
    const c = document.createElement('canvas'), q = c.getContext('2d'), S = 6; c.width = G.nx * S; c.height = G.nz * S;
    const col = ['#BDB78F', '#E3DDD3', '#A5A19C', '#C4BC98', '#D9D3C9', '#A5A19C'];
    let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < G.nz; i++) for (let j = 0; j < G.nx; j++) { const v = C[i * G.nx + j]; q.fillStyle = col[v] || col[4]; q.fillRect(j * S, i * S, S, S); if (v === 0 || v === 3) for (let k = 0; k < 5; k++) { q.fillStyle = rnd() < .5 ? 'rgba(255,250,220,.16)' : 'rgba(96,88,52,.13)'; q.fillRect(j * S + rnd() * S, i * S + rnd() * S, 2, 2); } }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: t, side: T.DoubleSide })); m.receiveShadow = true; scene.add(m);
    const far = new T.Mesh(new T.CircleGeometry(1400, 40).rotateX(-Math.PI / 2), mat('#D9D3C9')); far.position.set(70, 36, 70); scene.add(far);
  }

  /* 동 */
  const roof = '#C9C5BF', core = '#D8D4CD', dongs = {}, litM = new T.MeshBasicMaterial({ color: lin('#FFD59A'), side: T.DoubleSide, transparent: true }); let r = 11; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
  for (const [k, d] of Object.entries(D.d)) {
    const B = { a: bag(), s: bag(), r: bag(), c: bag() }, y2 = d.b + d.ff, LIT = []; let top = 0;
    d.w.forEach((w) => {
      const poly = P2(w.p), hi = y2 + (w.t - 1) * FL + .25, lo = w.lo > 1 ? y2 : d.b; top = Math.max(top, hi);
      edges(poly, (a, b, n, u, L) => {
        const main = n[0] * w.n[0] + n[1] * w.n[1] > .64; quad(main ? B.a : B.s, a, b, lo, hi, u, y2, n);
        if (main && L > 2.4) for (let f = Math.max(2, w.lo); f <= w.t; f++) if (rnd() < .5) LIT.push([a, b, n, y2 + (f - 2) * FL, rnd()]);
      });
      cap(B.r, poly, hi); if (w.lo > 1) edges(inset(poly, 1.4), (a, b, n, u) => quad(B.c, a, b, d.b - 1, y2, u, d.b, n));
    });
    d.k.forEach(([y, c]) => { const p = P2(c); edges(p, (a, b, n, u) => quad(B.c, a, b, d.b, y, u, d.b, n)); cap(B.r, p, y); });
    const o = mesh([[B.a, mat('', TX[d.w.some((w) => w.b) ? 1 : 0])], [B.s, mat('', TX[2])], [B.r, mat(roof)], [B.c, mat(core)]]);
    // 저녁과 밤: 다른 집 창의 불빛. 0은 저녁부터, 1은 밤에만
    const lit = [0, 1].map((i) => { const b = bag(); LIT.filter((l) => (l[4] < .56) === !i).forEach(([a, c, n, y]) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), e = (v) => [a[0] + (c[0] - a[0]) * v + n[0] * .12, a[1] + (c[1] - a[1]) * v + n[1] * .12], m = Math.max(1, Math.round(L / 3.3)); for (let j = 0; j < m; j++) quad(b, e((j + .26) / m), e((j + .9) / m), y + .45, y + 2.3, 0, y, n); }); const q = mesh([[b, litM]]); q.castShadow = q.receiveShadow = false; q.visible = false; scene.add(q); return q; });
    scene.add(o); dongs[k] = { o, d, top, a: 1, lit };
  }
  { const w = bag(), t = bag(); for (const [b, h, p] of D.f) { const q = P2(p); edges(q, (a, c, n, u) => quad(w, a, c, b - 1, b + h, u, b, n)); cap(t, q, b + h); } scene.add(mesh([[w, mat('#E9E4DC')], [t, mat('#D2CDC5')]])); }
  D.o.forEach(([b, h, p], i) => { const w = bag(), t = bag(), q = P2(p), wm = mat('', TX[2]); wm.color = lin('#EFE6DA'); edges(q, (a, c, n, u) => quad(w, a, c, b - 6, b + h, u, b, n)); cap(t, q, b + h); const o = mesh([[w, wm], [t, mat('#C6C1B9')]]); scene.add(o); dongs['밖' + i] = { o, d: { c: [0, 1].map((k) => q.reduce((s, v) => s + v[k], 0) / q.length) }, top: b + h, a: 1 }; });

  /* 나무: 가을 빛 */
  {
    const n = D.t.length / 4, leaf = new T.InstancedMesh(new T.IcosahedronGeometry(.5, 1), new T.MeshLambertMaterial(), n), wood = new T.InstancedMesh(new T.CylinderGeometry(.05, .07, 1, 5), new T.MeshLambertMaterial({ color: lin('#8A7462') }), n);
    const pal = ['#A9A06C', '#D08B45', '#C97A33', '#B99A5A', '#8F8C62'].map(lin), m = new T.Matrix4();
    for (let i = 0; i < n; i++) { const [x, z, dia, kind] = D.t.slice(i * 4, i * 4 + 4), h = (kind === 3 ? 12 : 7) * (.85 + rnd() * .3), w = dia * 1.15, y = gy(x, z); leaf.setMatrixAt(i, m.makeScale(w, h * .72, w).setPosition(x, y + h * .64, z)); leaf.setColorAt(i, pal[kind === 0 ? 4 : Math.floor(rnd() * 4)]); wood.setMatrixAt(i, m.makeScale(4, h * .5, 4).setPosition(x, y + h * .2, z)); }
    leaf.castShadow = true; leaf.receiveShadow = true; leaf.frustumCulled = wood.frustumCulled = false; scene.add(leaf, wood);
  }

  /* 우리 집 */
  const mine = new T.Group(); scene.add(mine);
  const gc = document.createElement('canvas'); gc.width = gc.height = 128; { const q = gc.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,150,40,.95)'); g.addColorStop(.3, 'rgba(238,117,0,.5)'); g.addColorStop(1, 'rgba(238,117,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }
  const gt = new T.CanvasTexture(gc); gt.encoding = T.sRGBEncoding;
  const glow = new T.Sprite(new T.SpriteMaterial({ map: gt, transparent: true, depthTest: false, depthWrite: false, fog: false })); glow.renderOrder = 9;
  const band = new T.MeshBasicMaterial({ color: lin('#F27A00'), side: T.DoubleSide, fog: false }), pane = new T.MeshBasicMaterial({ color: lin('#FFD9A8'), side: T.DoubleSide, fog: false }), ghost = new T.MeshBasicMaterial({ color: lin('#F27A00'), side: T.DoubleSide, fog: false, transparent: true, opacity: .3, depthTest: false, depthWrite: false });

  let el = null, box = null, U = null, key = '', mood = null, raf = 0, last = 0, ang = 0, zoom = 1, vel = 0, drag = null, dirty = true, slow = 0, dpr = 1, moved = false;
  const at = new T.Vector3();

  function setHome(u) {
    const d = D.d[u.d], w = d.w.find((x) => x.l === u.l), poly = P2(w.p), y0 = u.f === 1 ? d.b : d.b + d.ff + (u.f - 2) * FL, y1 = u.f === 1 ? d.b + d.ff : y0 + FL, B = bag(), W = bag();
    edges(poly, (a, b, n, x, L) => { const o = (p, k) => [p[0] + n[0] * k, p[1] + n[1] * k]; quad(B, o(a, .22), o(b, .22), y0 - .1, y1 + .1, x, y0, n); if (L > 2) { const k = Math.max(1, Math.round(L / 2.2)), e = (t) => o([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], .34); for (let j = 0; j < k; j++) quad(W, e((j + .14) / k), e((j + .86) / k), y0 + .6, y1 - .6, 0, y0, n); } });
    mine.children.slice().forEach((c) => { mine.remove(c); if (c !== glow && c.geometry) c.geometry.dispose(); });
    const c = [0, 1].map((k) => poly.reduce((s, q) => s + q[k], 0) / poly.length); U = { x: c[0], z: c[1], y: (y0 + y1) / 2, c: d.c, b: d.b, top: dongs[u.d].top, d: u.d };
    const m = mesh([[B, band], [W, pane]]); m.castShadow = m.receiveShadow = false; const gh = mesh([[B, ghost]]); gh.castShadow = gh.receiveShadow = false; gh.renderOrder = 8; mine.add(m, gh, glow); glow.position.set(U.x, U.y, U.z); glow.scale.set(46, 30, 1);
    ang = Math.atan2(w.n[0], w.n[1]) - .55; zoom = still.matches ? 0 : 1; vel = 0;
  }
  function setMood(m) { // m: app.js 의 sky(). 해가 지고 나면 남서쪽 달빛 정도로만
    mood = m; const up = m.alt > -4, az = (up ? m.az : 215) * Math.PI / 180, alt = (up ? Math.max(5, m.alt) : 42) * Math.PI / 180;
    sun.position.set(72 + Math.sin(az) * Math.cos(alt) * 520, 60 + Math.sin(alt) * 520, 78 - Math.cos(az) * Math.cos(alt) * 520);
    sun.color.copy(lin(m.sun)); sun.intensity = m.si; hemi.color.copy(lin(m.h1)); hemi.groundColor.copy(lin(m.h2)); hemi.intensity = m.hi;
    scene.fog.color.set(m.b); /* r128은 안개를 색 변환 뒤에 섞으므로 화면 색 그대로 */ litM.opacity = Math.min(1, Math.max(0, (6 - m.alt) / 6)); canvas.style.background = `linear-gradient(${m.a},${m.b} 25%)`;
    R.shadowMap.needsUpdate = true; dirty = true;
  }
  function size() { if (!box) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; }
  function draw(dt) {
    const e = zoom * zoom * (3 - 2 * zoom), tall = U.top - U.b, dist = (120 + tall * 1.36) * (1 + e * .95), up = (34 + tall * .3) * (1 + e * 1.6);
    const cx = U.c[0] * .55 + U.x * .45, cz = U.c[1] * .55 + U.z * .45, cy = U.b + tall * .62;
    at.set(cx, cy, cz); cam.position.set(cx + Math.sin(ang) * dist, cy + up, cz + Math.cos(ang) * dist); cam.lookAt(at);
    // 앞을 가리는 동은 비쳐 보이게
    for (const k in dongs) { const q = dongs[k]; let want = 1; if (k !== U.d) { const px = cam.position.x, pz = cam.position.z, dx = U.x - px, dz = U.z - pz, L = dx * dx + dz * dz, t = ((q.d.c[0] - px) * dx + (q.d.c[1] - pz) * dz) / L; if (t > -.12 && t < .97) { const gap = Math.hypot(px + dx * t - q.d.c[0], pz + dz * t - q.d.c[1]), y = cam.position.y + (U.y - 14 - cam.position.y) * t; if (gap < 38 && y < q.top + 4) want = .1; } }
      if (Math.abs(q.a - want) > .004) { q.a += (want - q.a) * Math.min(1, dt * 5); if (Math.abs(q.a - want) <= .004) q.a = want; dirty = true; q.o.material.forEach((m) => { const tr = q.a < 1; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = q.a; m.depthWrite = !tr || q.a > .6; }); }
      if (q.lit) { q.lit[0].visible = mood.alt < 6 && q.a > .7; q.lit[1].visible = mood.alt < -3 && !mood.late && q.a > .7; } }
    const back = mood.k === 'day' ? .72 : .85; glow.material.opacity = back + Math.sin(performance.now() / 900) * .1;
    R.render(scene, cam); dirty = false;
  }
  const awake = () => box && box.isConnected && !document.hidden && !document.querySelector('dialog[open]') && document.querySelector('#tool').hidden && seenBox;
  let seenBox = true; const io = new IntersectionObserver((e) => { seenBox = e[e.length - 1].isIntersecting; if (seenBox) wake(); });
  function tick(t) {
    raf = 0; if (!box || !box.isConnected) return; const live = awake();
    if (live && t - last >= 30) {
      const gap = Math.min(.1, (t - last) / 1000); last = t;
      if (zoom > 0) zoom = Math.max(0, zoom - gap / 2.4);
      if (!drag) { vel *= Math.exp(-gap * 2.5); if (!still.matches) ang += gap * (.105 + zoom * .5); ang += vel * gap; }
      const go = !still.matches || drag || dirty || Math.abs(vel) > .02; if (go) { const s = performance.now(); draw(gap); slow = slow * .92 + (performance.now() - s) * .08; if (slow > 26 && dpr > 1) { dpr = 1; slow = 0; size(); } }
    }
    if (live) raf = requestAnimationFrame(tick); else setTimeout(wake, 400);
  }
  function wake() { if (!raf && box && box.isConnected) { if (awake()) { last = performance.now() - 30; raf = requestAnimationFrame(tick); } else if (!document.hidden) { clearTimeout(wake.t); wake.t = setTimeout(wake, 400); } } }
  document.addEventListener('visibilitychange', wake); new ResizeObserver(size).observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); failed = true; canvas.remove(); if (box) box.classList.remove('on3'); box = null; });

  /* 손가락으로 옆으로 밀면 돌아간다. 위아래 밀기는 화면 넘김 그대로 */
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, x0: e.clientX, t: e.timeStamp }; vel = 0; moved = false; });
  addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dt = Math.max(8, e.timeStamp - drag.t) / 1000; if (Math.abs(e.clientX - drag.x0) > 6) moved = true; if (moved) { ang -= dx * .008; vel = -dx * .008 / dt * .5; dirty = true; } drag.x = e.clientX; drag.t = e.timeStamp; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag = null; });
  canvas.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } });

  return { mood(m) { if (box) { setMood(m); if (still.matches) draw(.016); wake(); } }, mount(target, u, k) {
    const id = [u.d, u.l, u.f].join(); if (id !== key) { key = id; setHome(u); } setMood(k);
    if (box !== target) { if (box) io.unobserve(box); box = target; target.append(canvas); io.observe(target); }
    dpr = Math.min(2, devicePixelRatio || 1); size(); draw(.016); target.classList.add('on3'); wake();
  }, get state() { return { ang, zoom, slow, dpr, calls: R.info.render.calls, tris: R.info.render.triangles }; }, turn(a) { ang = a; zoom = 0; dirty = true; for (let i = 0; i < 60; i++) draw(.05); } };
}

window.Home3D = {
  async mount(target, u, k) { if (failed || !target) return; try { await load(); if (target.isConnected && !failed) X.mount(target, u, k); } catch (e) { failed = !!window.THREE; ready = null; console.warn('3D를 쓰지 못해 그림으로 보여 줍니다', e); } },
  get x() { return X; }
};
})();
