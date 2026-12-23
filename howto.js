/* 설치하는 법 그림. 휴대폰 화면을 간단히 그리고 누를 곳에 주황색으로 "여기"를 표시한다. */
(() => {
'use strict';
const O = '#EE7500', T = '#C65600', K = '#3A3836', M = '#89898A', L = '#E4E0DA', W = '#fff';
const tx = (x, y, s, t, o = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${K}" ${o}>${t}</text>`;
const mid = 'text-anchor="middle"', bold = 'font-weight="700"';
const box = (x, y, w, h, r, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
const line = (d, c = K, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 누를 곳: 주황 테두리와 이름표. at 은 이름표 자리
const tap = (x, y, w, h, lx, ly, dir) => `${box(x, y, w, h, Math.min(14, h / 2), 'none', `stroke="${O}" stroke-width="3.500"`)}<g>${box(lx, ly, 46, 25, 12.5, T)}<path d="${dir === 'l' ? `M${lx + 3} ${ly + 7}l-9 5.500 9 5.500z` : dir === 'r' ? `M${lx + 43} ${ly + 7}l9 5.500-9 5.500z` : dir === 'd' ? `M${lx + 17} ${ly + 23}l6 9 6-9z` : `M${lx + 17} ${ly + 2}l6-9 6 9z`}" fill="${T}"/><text x="${lx + 23}" y="${ly + 17.5}" font-size="13.500" font-weight="800" fill="#fff" text-anchor="middle">여기</text></g>`;
const share = (x, y, c = '#2F7BF0') => line(`M${x - 4} ${y - 2}h-3v11h14v-11h-3M${x} ${y + 4}v-13m-4 4l4-4 4 4`, c);
const plus = (x, y) => line(`M${x - 7} ${y - 7}h14v14h-14zM${x} ${y - 3.5}v7M${x - 3.5} ${y}h7`, K, 1.7);
const icon = (x, y, s) => `<image href="assets/icon-192.png" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
let n = 0;
// 휴대폰 화면 한 조각. low: 화면 아래쪽, top: 화면 위쪽
const phone = (part, inner, label, bg = W) => { const id = 'hw' + ++n, y = part === 'low' ? -40 : 14, h = 184; return `<svg viewBox="0 0 320 160" role="img" aria-label="${label}"><defs><clipPath id="${id}"><rect x="56" y="${y}" width="208" height="${h}" rx="22"/></clipPath></defs><rect width="320" height="160" fill="#F7EBDD"/><rect x="51" y="${y - 5}" width="218" height="${h + 10}" rx="27" fill="#575553"/><g clip-path="url(#${id})"><rect x="56" y="${y}" width="208" height="${h}" fill="${bg}"/>${inner}</g></svg>`; };
const over = (svg, mark) => svg.replace('</svg>', mark + '</svg>');

const cell = (x, y) => box(x, y, 34, 34, 9, '#CFC8BE');
const homeScreen = (label) => over(phone('low', `${[[72, 12], [120, 12], [168, 12], [216, 12], [66, 66], [178, 66], [222, 66]].map(([x, y]) => cell(x, y)).join('')}${icon(117, 62, 40)}${tx(137, 114, 9.4, '용곡호반 2블럭', mid + ' ' + bold)}${box(66, 122, 188, 1, 0, '#D8D1C7')}`, label, '#EFE9E0'), tap(104, 56, 66, 66, 1, 77, 'r'));

// 사파리는 버전마다 공유 단추 자리가 다르다: 27은 주소 왼쪽 줄 세 개, 26은 오른쪽 점 세 개, 그 전은 아래 가운데
const ver = +(/iPhone|iPad/.test(navigator.userAgent) && (navigator.userAgent.match(/Version\/(\d+)/) || [])[1]) || 27;
const lines3 = (x, y, c = K) => line(`M${x - 6} ${y - 5}h12M${x - 6} ${y}h12M${x - 6} ${y + 5}h7`, c, 1.9);
const page = box(68, -30, 184, 112, 8, L), back = `${box(66, 98, 32, 34, 16, '#EFEDEA')}${line('M85 109l-6 6 6 6', '#A9A5A0')}`;
const bar27 = `${back}${box(104, 98, 112, 34, 17, '#EFEDEA')}${lines3(120, 115)}${tx(170, 118.300, 8.400, 'cyk2bl.github.io', mid)}${line('M209.500 113a4.200 4.200 0 1 0 .3 3.500M209.800 109.500v3.700h-3.700', K, 1.400)}${box(222, 98, 32, 34, 16, '#EFEDEA')}${line('M231 108h10v10h-10zM235 122h10v-10', K, 1.600)}`;
const bar26 = `${back}${box(104, 98, 108, 34, 17, '#EFEDEA')}${tx(158, 119, 10.500, 'cyk2bl.github.io', mid)}${box(218, 98, 34, 34, 17, '#EFEDEA')}<g fill="${K}"><circle cx="228" cy="115" r="2.200"/><circle cx="235" cy="115" r="2.200"/><circle cx="242" cy="115" r="2.200"/></g>`;
const menu = (x) => `${box(x, 8, 124, 82, 14, W, `stroke="${L}" stroke-width="1.500"`)}${share(x + 18, 30)}${tx(x + 34, 34.500, 13, '공유', bold)}${line(`M${x + 12} 49h100`, L, 1)}${tx(x + 34, 72, 12, '북마크에 추가')}`;
const svg1 = (g) => `<svg class="sh1" viewBox="0 0 20 22" aria-hidden="true">${g}</svg>`, sIco = svg1(share(10, 11)), mIco = svg1(lines3(10, 11)), dIco = '점 세 개(…)';
const direct = `공유 단추 ${sIco}가 바로 보이면 그것을 누르고 3번으로 가세요`;
const open = () => ver >= 27 ? [
    [`사파리 주소 왼쪽의 <b>줄 세 개</b> ${mIco}를 누르세요`, over(phone('low', page + bar27, '사파리 아래쪽 주소 왼쪽의 줄 세 개'), tap(106, 100, 28, 30, 97, 62, 'd')), `줄 세 개가 없으면 주소 오른쪽 ${dIco}를 누르세요. ${direct}`],
    ['열린 목록에서 <b>공유</b>를 누르세요', over(phone('low', page + bar27 + menu(104), '줄 세 개를 누르면 나오는 목록의 공유'), tap(107, 13, 118, 33, 2, 17, 'r'))]
  ] : ver >= 26 ? [
    [`사파리 주소 오른쪽의 <b>${dIco}</b>를 누르세요`, over(phone('low', page + bar26, '사파리 아래쪽 주소 옆의 점 세 개'), tap(217, 97, 36, 36, 270, 102, 'l')), direct],
    ['열린 목록에서 <b>공유</b>를 누르세요', over(phone('low', page + bar26 + menu(128), '점 세 개를 누르면 나오는 목록의 공유'), tap(131, 13, 118, 33, 2, 17, 'r'))]
  ] : [
    [`사파리 아래 가운데 <b>공유 단추</b> ${sIco}를 누르세요`, over(phone('low', `${box(68, -30, 184, 82, 8, L)}${box(68, 60, 184, 27, 10, '#EFEDEA')}${tx(160, 78, 11, 'cyk2bl.github.io', mid)}${line('M84 107l-6 6 6 6M114 107l6 6-6 6', '#A9A5A0')}${share(160, 113)}${line('M196 106h7q3 0 3 3v12q0-3-3-3h-7zM216 106h-7q-3 0-3 3v12q0-3 3-3h7zM232 109h10v10h-10zM236 109v-3h10v10h-4', '#2F7BF0', 1.600)}`, '사파리 아래쪽 가운데의 공유 단추'), tap(142, 94, 36, 36, 84, 100, 'r'))]
  ];
const S = {
  android: () => [
    ['첫 화면 아래 <b>홈 화면에 앱 아이콘 만들기</b>를 누르세요', over(phone('low', `${box(72, 18, 176, 34, 9, W)}${tx(160, 40, 13, '동·호수 고르기', `${mid} ${bold} style="fill:${T}"`)}<g style="--k:#fff"><text x="160" y="74" font-size="12" fill="#fff" ${mid} ${bold}>먼저 둘러보기</text><text x="160" y="105" font-size="12.500" fill="#fff" ${mid} font-weight="800" text-decoration="underline">홈 화면에 앱 아이콘 만들기</text></g>${box(92, 122, 136, 5, 2.5, 'rgba(255,255,255,.3)')}`, '용곡호반 2블럭 앱 첫 화면', '#2A2623'), tap(74, 87, 172, 28, 2, 88, 'r'))],
    ['설치 창이 뜨면 <b>설치</b>를 누르세요', over(phone('low', `${box(56, -40, 208, 200, 0, '#8F8A84')}${box(66, 14, 188, 118, 16, W)}${tx(82, 40, 14, '앱 설치', bold)}${icon(82, 52, 34)}${tx(125, 67, 12.5, '용곡호반 2블럭', bold)}${tx(125, 82, 10, 'cyk2bl.github.io', `style="fill:${M}"`)}${tx(166, 117, 12.5, '취소', `${mid} style="fill:${M}"`)}${tx(219, 117, 13, '설치', `${mid} font-weight="800" style="fill:#2F7BF0"`)}`, '설치를 묻는 창'), tap(196, 100, 46, 27, 270, 101, 'l'))],
    ['끝났습니다. 홈 화면의 <b>용곡호반 2블럭</b> 아이콘으로 여세요', homeScreen('휴대폰 홈 화면에 생긴 용곡호반 2블럭 아이콘')]
  ],
  alt: () => [
    ['브라우저 메뉴를 누르세요. <b>점 세 개</b>나 <b>줄 세 개</b> 모양입니다', over(phone('top', `${box(68, 30, 146, 28, 14, '#EFEDEA')}${tx(84, 48.5, 11, 'cyk2bl.github.io')}<g fill="${K}"><circle cx="238" cy="36" r="2.600"/><circle cx="238" cy="44" r="2.600"/><circle cx="238" cy="52" r="2.600"/></g>${box(68, 74, 184, 60, 8, L)}`, '브라우저 위쪽의 점 세 개 메뉴'), tap(224, 28, 28, 32, 270, 32, 'l'))],
    ['<b>홈 화면에 추가</b>나 <b>앱 설치</b>를 누르세요', over(phone('top', `${box(56, 14, 208, 170, 0, '#B9B4AD')}${box(96, 24, 160, 160, 10, W)}${tx(112, 48, 12, '새 탭')}${tx(112, 74, 12, '방문 기록')}${plus(119, 104)}${tx(134, 108.5, 13, '홈 화면에 추가', bold)}${tx(112, 142, 12, '설정')}`, '메뉴 안의 홈 화면에 추가'), tap(103, 88, 146, 32, 2, 91, 'r'))]
  ],
  iphone: () => [
    ...open(),
    ['목록을 위로 밀어 <b>홈 화면에 추가</b>를 누르세요', over(phone('low', `${box(56, -40, 208, 200, 0, '#F1EFEC')}${box(68, 4, 184, 128, 12, W)}${tx(82, 28, 12, '북마크에 추가')}${line('M68 40h184M68 82h184', L, 1)}${tx(82, 66, 13, '홈 화면에 추가', bold)}${plus(234, 61)}${tx(82, 107, 12, '페이지에서 찾기')}`, '공유 목록의 홈 화면에 추가'), tap(66, 45, 188, 33, 2, 49, 'r')), '안 보이면 "더 보기"를 누르거나, 맨 아래 "동작 편집"에서 넣으세요'],
    ['오른쪽 위 <b>추가</b>를 누르세요', over(phone('top', `${box(56, 14, 208, 170, 0, '#F1EFEC')}${tx(70, 46, 12, '취소', 'style="fill:#2F7BF0"')}${tx(160, 46, 12, '홈 화면에 추가', mid + ' ' + bold)}${tx(236, 46, 13, '추가', `${mid} font-weight="800" style="fill:#2F7BF0"`)}${box(68, 60, 184, 42, 12, W)}${icon(76, 66, 30)}${tx(114, 86, 12.5, '용곡호반 2블럭', bold)}${box(68, 108, 184, 34, 12, W)}${tx(80, 129.5, 11.5, '웹 앱으로 열기')}${box(208, 115, 34, 20, 10, '#2F7BF0')}<circle cx="232" cy="125" r="8" fill="#fff"/>`, '홈 화면에 추가 화면의 추가 단추'), tap(215, 28, 42, 28, 270, 30, 'l')), '"웹 앱으로 열기"가 보이면 켜 두세요'],
    ['끝났습니다. 홈 화면의 <b>용곡호반 2블럭</b> 아이콘으로 여세요', homeScreen('아이폰 홈 화면에 생긴 용곡호반 2블럭 아이콘'), '동·호수는 이 아이콘으로 연 다음에 고르세요']
  ]
};
const list = (k) => `<ol class="pic">${S[k]().map(([t, svg, more]) => `<li><p>${t}</p>${more ? `<small>${more}</small>` : ''}${svg}</li>`).join('')}</ol>`;
// 영상은 누를 때만 받는다. 길이는 설치안내영상/만들기.mjs 가 알려 준 초
const vid = (os, sec) => `<button class="vd" data-video="${os}"><img src="assets/video/${os}.webp" alt="" width="72" height="128" loading="lazy"><span><b>영상으로 보기</b><small>${os === 'iphone' ? '아이폰' : '갤럭시'}, ${sec}초. 소리로도 알려 줍니다</small></span></button>`;
window.Howto = (os) => `<div class="seg two" role="group" aria-label="휴대폰 종류"><button data-os="android" aria-pressed="${os === 'android'}">안드로이드</button><button data-os="iphone" aria-pressed="${os === 'iphone'}">아이폰</button></div>${os === 'iphone' ? vid('iphone', 53) + list('iphone') : vid('galaxy', 47) + list('android') + '<h3>설치 창이 안 뜨면</h3>' + list('alt') + '<p class="sub">삼성 인터넷은 오른쪽 아래 줄 세 개를 누르고 "현재 페이지 추가", "홈 화면", "추가"를 차례로 누르세요. 이름은 버전마다 조금 다를 수 있습니다.</p>'}`;
})();
