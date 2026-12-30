/* 방문자 수 — 모든 홈페이지가 같이 쓰는 파일 (https://ramingpresent.com/count.js)
   쓰는 법: <span class="visits" data-site="khirusira"></span> 를 아무 데나 두고
            <script src="/count.js" defer></script>
   2026-12-24 둘째 판(사용자: 「맨 하단에 보이지도 않게 … 상단쪽에 svg로 좀 꾸며서」):
   - 숫자는 페이지 오른쪽 위에 떠 있는 작은 배지(초록불 SVG + 「오늘 N · 전체 N」)로 보여 준다. 원래 자리(.visits)는 비워 둔다.
   - 초록불은 모든 사이트 공통(사용자: 범용적으로 쓸 수 있는 초록불로 통일), 숫자 색만 사이트별 포인트 색(대문 카드와 같은 색). 바탕이 밝은 페이지(/stacy/)는 저절로 밝은 배지가 된다.
   - 라임라이트는 첫 화면이 폰 UI라서 떠 있는 배지 대신 폰 상태 표시줄(.sb .r — 5G · 신호 · 배터리)의 5G 바로 왼쪽에 작게 끼운다(사용자: 「배터리쪽에 둘까?」→ A안).
   - 같은 브라우저는 사이트마다 하루(한국 시간)에 한 번만 센다. 카운터가 멈추면 아무것도 보이지 않는다.
   - 127.0.0.1 / localhost 에서는 서버를 부르지 않고 보기용 숫자만 그린다(디자인 확인용). */
(function () {
  var API = 'https://count.ramingpresent.com/?s=';
  var box = document.querySelector('.visits[data-site]');
  if (!box) return;
  var site = box.getAttribute('data-site'), key = 'visit_' + site;
  var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  if (!local && location.hostname !== 'ramingpresent.com') return;

  // 사이트별 포인트 색(대문 카드 왼쪽 선과 같다) · 모르는 이름은 금색
  var ACCENT = { root: '#d8b46a', stacy: '#f2a6c8', thestacy: '#8fb3ff', limelight: '#c7e26a', byeotmaru: '#f0c27a',
                 khirusira: '#d8b46a', pillar: '#f2c230', chohan: '#c9a646', melo: '#7b4fd8', zoo: '#ff5d8f' };
  var accent = box.getAttribute('data-accent') || ACCENT[site] || '#d8b46a';

  // 바탕이 밝은지(흰 종이 사이트) — body 배경색의 밝기로 판단. 투명이면 html 을 본다.
  function lum(c) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(c || '');
    if (!m || (m[4] !== undefined && +m[4] === 0)) return null;
    return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255;
  }
  var L = lum(getComputedStyle(document.body).backgroundColor);
  if (L === null) L = lum(getComputedStyle(document.documentElement).backgroundColor);
  var light = L !== null && L > 0.6;

  // 배지 — 초록불 SVG + 두 숫자. 고정 위치 오른쪽 위, 글자는 선택 안 됨, 올리면 짧은 설명.
  // 라임라이트: 폰 상태 표시줄 오른쪽(.sb .r) 맨 앞에 끼운다(inline 모드).
  var id = 'rp-visits';
  if (document.getElementById(id)) return;
  var slot = site === 'limelight' ? document.querySelector('.sb .r') : null;
  var el = document.createElement(slot ? 'span' : 'div');
  el.id = id;
  el.setAttribute('role', 'status');
  el.title = '방문자 수 · 같은 브라우저는 하루 한 번만 세요';
  var css = document.createElement('style');
  css.textContent =
    '#' + id + '{display:flex;align-items:center;gap:7px;font-variant-numeric:tabular-nums;white-space:nowrap;user-select:none;cursor:default}' +
    '#' + id + ' b{font-weight:800;color:var(--rp-accent)}' +
    '#' + id + ' i{font-style:normal;opacity:.55;margin:0 5px}' +
    '#' + id + ' svg{flex:none;overflow:visible}' +
    '#' + id + ' .halo{transform-origin:50% 50%;animation:rp-pulse 2.6s ease-in-out infinite}' +
    '@keyframes rp-pulse{0%,100%{transform:scale(1);opacity:.28}50%{transform:scale(1.45);opacity:.08}}' +
    '@media (prefers-reduced-motion:reduce){#' + id + ' .halo{animation:none}}' +
    // 떠 있는 배지
    '#' + id + '.float{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);right:12px;z-index:2147483000;' +
    'padding:5px 11px 5px 8px;border-radius:999px;font:600 12px/1 -apple-system,"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif;letter-spacing:.02em;' +
    'backdrop-filter:blur(8px) saturate(1.2);-webkit-backdrop-filter:blur(8px) saturate(1.2);' +
    'opacity:0;transform:translateY(-6px);transition:opacity .5s ease,transform .5s ease}' +
    '#' + id + '.float.on{opacity:1;transform:none}' +
    '#' + id + '.float svg{width:18px;height:18px}' +
    '#' + id + '.float.dark{background:rgba(10,10,14,.55);color:#f1ecdf;border:1px solid rgba(255,255,255,.14);box-shadow:0 4px 18px rgba(0,0,0,.35)}' +
    '#' + id + '.float.light{background:rgba(255,255,255,.72);color:#2b2620;border:1px solid rgba(0,0,0,.1);box-shadow:0 4px 18px rgba(0,0,0,.12)}' +
    '@media (max-width:480px){#' + id + '.float{top:calc(env(safe-area-inset-top,0px) + 8px);right:8px;padding:4px 9px 4px 7px;font-size:11px;gap:5px}#' + id + '.float svg{width:16px;height:16px}}' +
    // 라임라이트 상태 표시줄 안
    // (2026-12-24 사용자 A안: 5G 바로 왼쪽에 붙이고 펀치홀 · 5G · 배터리는 손대지 않는다. 펀치홀에 겹치는 안은 5G 무리를 밀어야 해서 접음)
    '#' + id + '.inline{display:inline-flex;gap:4px;margin-right:2px;font:inherit;color:inherit;opacity:1}' +
    '#' + id + '.inline svg{width:12px;height:12px}' +
    '#' + id + '.inline i{margin:0 3px}' +
    '@media print{#' + id + '{display:none}}';
  // 초록불: 바깥 빛무리(천천히 숨 쉼) + 불 + 작은 하이라이트. 모든 사이트 공통.
  var G = '#35d07f';
  var svg =
    '<svg viewBox="0 0 20 20" aria-hidden="true">' +
    '<circle class="halo" cx="10" cy="10" r="8.5" fill="' + G + '"/>' +
    '<circle cx="10" cy="10" r="4.6" fill="' + G + '"/>' +
    '<circle cx="8.6" cy="8.5" r="1.4" fill="#fff" opacity=".75"/>' +
    '</svg>';
  el.innerHTML = svg + '<span class="t"></span>';
  el.style.setProperty('--rp-accent', accent);
  el.className = slot ? 'inline' : ('float ' + (light ? 'light' : 'dark'));

  function show(today, total) {
    var t = el.querySelector('.t');
    t.innerHTML = '오늘 <b>' + Number(today).toLocaleString('ko-KR') + '</b><i>·</i>전체 <b>' + Number(total).toLocaleString('ko-KR') + '</b>';
    el.setAttribute('aria-label', '방문자 수: 오늘 ' + today + ', 전체 ' + total);
    box.setAttribute('aria-hidden', 'true');
    document.head.appendChild(css);
    if (slot) { slot.insertBefore(el, slot.firstChild); return; }
    document.body.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
  }

  if (local) { show(2, 13); return; }
  var day = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  var seen = null;
  try { seen = localStorage.getItem(key); } catch (e) {}
  fetch(API + site, { method: seen === day ? 'GET' : 'POST', credentials: 'omit' })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) {
      try { localStorage.setItem(key, day); } catch (e) {}
      show(d.today, d.total);
    })
    .catch(function () {});
})();
