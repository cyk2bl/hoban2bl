/* 앱 안에서 연 도구에 호반 주황을 입힌다. 도구 원본은 바꾸지 않고, 같은 주소(cyk2bl.github.io)일 때만 된다.
   오름·내림, 된다·안 된다처럼 뜻이 있는 색은 그대로 둔다. */
(() => {
  const F = '"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  const room = '--ink:#1F1D1B;--ink2:#575553;--ink3:#6E6D68;--line:#E6E4E0;--soft:#F6F5F3;--accent:#D25F00;--accent-soft:#FDF1E6;--accent-ink:#A34800;--r:12px';
  const V = {
    curtain: room, closet: room, in: room, // in: 도구 안에 겹쳐 뜨는 3D 화면
    planner: '--primary:#D25F00;--primary-light:#FDF1E6;--primary-hover:#A34800;--sel:#EE7500;--bg:#F3F2EF;--line:#E0DEDA;--text:#1F1D1B;--muted:#575553;--tab-off:#89898A;--r:10px',
    haja: '--or:#D25F00;--or-d:#A34800;--or-l:#FDF1E6;--blue:#575553;--ink:#1F1D1B;--sub:#575553;--mute:#77767A;--line:#E6E4E0;--gray:#F6F5F3;--gray2:#F3F2EF;--r:12px',
    loan: '--bg-color:#F3F2EF;--border-color:#E0DEDA;--text-primary:#1F1D1B;--text-secondary:#575553;--terracotta:#D25F00;--terracotta-light:#FDF1E6;--terracotta-dark:#A34800;--gray-light:#F6F5F3;--shadow-sm:none;--shadow-md:none;--radius-sm:10px;--radius-md:12px;--radius-lg:12px;--font-stack:' + F,
    rate: '--bg:#F3F2EF;--panel-border:#E0DEDA;--row-hover:#FDF1E6;--text-main:#1F1D1B;--text-muted:#575553;--accent:#D25F00;--teal:#575553;--purple:#575553;--orange:#D25F00',
    sun: '--bg:#F3F2EF;--panel:#FFFFFF;--ink:#1F1D1B;--muted:#575553;--line:#E0DEDA;--accent:#D25F00;--accent-soft:#FDF1E6;--amber:#B45300;--amber-soft:#FDEBD9;--ok:#575553;--ok-soft:#FDF1E6;--warn:#B3261E;--warn-soft:#F8E9E7;--scene-bg:#E6E4E0;--edge:#89898A;--mono:' + F + ';--sans:' + F,
    finder: '--bg:#F3F2EF;--surface:#FFFFFF;--sub:#F6F5F3;--border:#E0DEDA;--text:#1F1D1B;--muted:#575553;--primary:#D25F00;--pweak:#FDF1E6;--band:#FFFFFF;--tape:#EE7500;--tink:#1F1D1B;--ok:#575553;--okw:#FDF1E6;--bad:#B3261E;--badw:#F8E9E7;--na:#6E6D68;--naw:#F1F0ED;--warnbg:#FDEBD9;--warnbd:#EE7500;--warn:#8F4200;color-scheme:light'
  };
  const more = {
    planner: '.dot{background:#EE7500!important}@media(max-width:820px){#guide{font-size:0!important;left:10px!important;right:64px!important;transform:none!important;white-space:normal!important;text-align:center;padding:8px 12px!important}#guide::after{content:"아래 제품에서 가구를 골라 넣으세요";font-size:12.5px}}',
    curtain: 'header .kicker,header h1{display:none!important}.b2{border-color:#F5D3B3!important}@media(max-width:350px){.topbar .sample{font-size:0!important;gap:0!important}.topbar .sample::after{content:"예시 수치";font-size:11px}}', in: '', closet: 'header .kicker,header h1{display:none!important}', haja: 'html,body{background:#F3F2EF!important}', loan: '', rate: '', sun: 'body{word-break:keep-all;overflow-wrap:anywhere}header .eyebrow,header h1,header .facts{display:none!important}header .sub{font-size:0!important;margin:0!important;max-width:none!important}header .sub b{font-size:12.5px!important;line-height:1.45}@media(max-width:350px){.hud .t{font-size:11.5px!important;padding:3px 7px!important}.hud .m{font-size:10.5px!important}.hud{right:58px!important}.compass{width:42px!important;height:42px!important}}#goRoom{background:#D25F00!important;color:#fff!important}.lbl.amb{background:#D25F00!important;border-color:#D25F00!important;color:#fff!important}', finder: 'header .sub{color:#575553!important}.stat{background:#FDF1E6!important}.stat.tape{background:#EE7500!important}.btn.pri,.chip.on,.chip.alt.on{color:#fff!important}.chip.on .n{color:#FDEBD9!important}.chip.alt.on{background:#575553!important;border-color:#575553!important}.room.alt{background:#F6F5F3!important;border-left-color:#575553!important}.room>summary h3,.room.alt>summary h3{color:#D25F00!important}.tip{color:#8F4200!important}'
  };
  window.dressCss = (id) => `@import url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css");:root,:root[data-theme],:root:not([data-theme="light"]){${V[id].split(';').map((x) => x + '!important').join(';')}}body,button,input,select,textarea{font-family:${F}!important}${more[id]}`;
  const put = (id, frame) => { const d = frame.contentDocument; if (!d || !d.head || !V[id] || d.getElementById('dress')) return null; const s = d.createElement('style'); s.id = 'dress'; s.textContent = window.dressCss(id); d.head.append(s); return d; };
  const inner = (f) => { const go = () => { try { put('in', f); } catch { /* 원래 색 그대로 */ } }; f.addEventListener('load', go); if (f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentWindow.location.href !== 'about:blank') go(); };
  window.dressTool = (id, frame, u) => {
    try {
      const d = put(id, frame), w = frame.contentWindow; if (!d) return; d.documentElement.dataset.theme = 'light';
      if (id === 'curtain' || id === 'sun') { d.querySelectorAll('iframe').forEach(inner); new w.MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.tagName === 'IFRAME') inner(n); }))).observe(d.body, { childList: true, subtree: true }); }
      if (id === 'sun' && u && w.SITE) { const q = w.SITE.findUnit({ dong: u.d, ho: u.ho }), i = d.getElementById('findQ'); if (q) w.SITE.select(q); if (i) i.value = u.d + '-' + u.ho; } // 우리 집을 골라 둔 채로 연다
    } catch { /* 다른 주소에서 열면 원래 색 그대로 */ }
  };
})();
