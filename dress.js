/* 앱 안에서 연 도구에 호반 주황을 입힌다. 도구 원본은 바꾸지 않고, 같은 주소(cyk2bl.github.io)일 때만 된다.
   오름·내림, 된다·안 된다처럼 뜻이 있는 색은 그대로 둔다. */
(() => {
  const F = '"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  const room = '--ink:#1F1D1B;--ink2:#575553;--ink3:#6E6D68;--line:#E6E4E0;--soft:#F6F5F3;--accent:#D25F00;--accent-soft:#FDF1E6;--accent-ink:#A34800;--r:12px';
  const V = {
    curtain: room, closet: room,
    planner: '--primary:#D25F00;--primary-light:#FDF1E6;--primary-hover:#A34800;--sel:#EE7500;--bg:#F3F2EF;--line:#E0DEDA;--text:#1F1D1B;--muted:#575553;--tab-off:#89898A;--r:10px',
    haja: '--or:#D25F00;--or-d:#A34800;--or-l:#FDF1E6;--blue:#575553;--ink:#1F1D1B;--sub:#575553;--mute:#77767A;--line:#E6E4E0;--gray:#F6F5F3;--gray2:#F3F2EF;--r:12px',
    loan: '--bg-color:#F3F2EF;--border-color:#E0DEDA;--text-primary:#1F1D1B;--text-secondary:#575553;--terracotta:#D25F00;--terracotta-light:#FDF1E6;--terracotta-dark:#A34800;--gray-light:#F6F5F3;--shadow-sm:none;--shadow-md:none;--radius-sm:10px;--radius-md:12px;--radius-lg:12px;--font-stack:' + F,
    rate: '--bg:#F3F2EF;--panel-border:#E0DEDA;--row-hover:#FDF1E6;--text-main:#1F1D1B;--text-muted:#575553;--accent:#D25F00;--teal:#575553;--purple:#575553;--orange:#D25F00',
    sun: '--bg:#F3F2EF;--panel:#FFFFFF;--ink:#1F1D1B;--muted:#575553;--line:#E0DEDA;--accent:#D25F00;--accent-soft:#FDF1E6;--amber:#B45300;--amber-soft:#FDEBD9;--ok:#575553;--ok-soft:#FDF1E6;--warn:#B3261E;--warn-soft:#F8E9E7;--scene-bg:#E6E4E0;--edge:#89898A;--mono:' + F + ';--sans:' + F,
    finder: '--bg:#F3F2EF;--surface:#FFFFFF;--sub:#F6F5F3;--border:#E0DEDA;--text:#1F1D1B;--muted:#575553;--primary:#D25F00;--pweak:#FDF1E6;--band:#FFFFFF;--tape:#EE7500;--tink:#1F1D1B;--ok:#575553;--okw:#FDF1E6;--bad:#B3261E;--badw:#F8E9E7;--na:#6E6D68;--naw:#F1F0ED;--warnbg:#FDEBD9;--warnbd:#EE7500;--warn:#8F4200;color-scheme:light'
  };
  const more = {
    planner: '', curtain: 'header .kicker,header h1{display:none!important}', closet: 'header .kicker,header h1{display:none!important}', haja: 'html,body{background:#F3F2EF!important}', loan: '', rate: '', sun: 'header .eyebrow,header h1,header .facts{display:none!important}', finder: 'header .sub{color:#575553!important}.stat{background:#FDF1E6!important}.stat.tape{background:#EE7500!important}.btn.pri,.chip.on,.chip.alt.on{color:#fff!important}.chip.on .n{color:#FDEBD9!important}.chip.alt.on{background:#575553!important;border-color:#575553!important}.room.alt{background:#F6F5F3!important;border-left-color:#575553!important}.room>summary h3,.room.alt>summary h3{color:#D25F00!important}.tip{color:#8F4200!important}'
  };
  window.dressCss = (id) => `@import url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css");:root,:root[data-theme],:root:not([data-theme="light"]){${V[id].split(';').map((x) => x + '!important').join(';')}}body,button,input,select,textarea{font-family:${F}!important}${more[id]}`;
  window.dressTool = (id, frame) => {
    try { const d = frame.contentDocument; if (!d || !d.head || !V[id]) return; const s = d.createElement('style'); s.textContent = window.dressCss(id); d.head.append(s); d.documentElement.dataset.theme = 'light'; } catch { /* 다른 주소에서 열면 원래 색 그대로 */ }
  };
})();
