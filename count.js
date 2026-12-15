/* 방문자 수 — 모든 홈페이지가 같이 쓰는 파일 (https://ramingpresent.com/count.js)
   쓰는 법: <span class="visits" data-site="khirusira"></span> 를 원하는 자리에 두고
            <script src="/count.js" defer></script>
   같은 브라우저는 사이트마다 하루(한국 시간)에 한 번만 센다. 카운터가 멈추면 아무것도 보이지 않는다. */
(function () {
  var API = 'https://count.ramingpresent.com/?s=';
  var box = document.querySelector('.visits[data-site]');
  if (!box || location.hostname !== 'ramingpresent.com') return;
  var site = box.getAttribute('data-site'), key = 'visit_' + site;
  var day = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  var seen = null;
  try { seen = localStorage.getItem(key); } catch (e) {}
  fetch(API + site, { method: seen === day ? 'GET' : 'POST', credentials: 'omit' })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) {
      try { localStorage.setItem(key, day); } catch (e) {}
      box.textContent = '오늘 ' + d.today.toLocaleString('ko-KR') + ' · 전체 ' + d.total.toLocaleString('ko-KR');
      box.setAttribute('aria-label', '방문자 수: ' + box.textContent);
      box.style.cssText += ';font-variant-numeric:tabular-nums;white-space:nowrap';
    })
    .catch(function () {});
})();
