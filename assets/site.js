// 원석 수호자 소개 페이지: 화면 크게 보기, 화면 줄 넘기기, 브라우저 언어에 맞는 페이지 안내. 없어도 페이지는 다 보인다.
(() => {
  const html = document.documentElement;
  html.classList.add('js');

  // 1) 크게 보기: 화면 줄의 그림을 누르면 페이지 위에 크게 띄운다 (dialog 가 없는 브라우저는 그림 파일로 바로 간다)
  const lb = document.querySelector('.lb');
  if (lb && typeof lb.showModal === 'function') {
    const img = lb.querySelector('img'), cap = lb.querySelector('p');
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[data-big]');
      if (!a) return;
      e.preventDefault();
      const small = a.querySelector('img');
      img.src = a.href;
      img.alt = small ? small.alt : '';
      cap.textContent = small ? small.alt : '';
      lb.showModal();
    });
    lb.addEventListener('click', () => lb.close());
    lb.addEventListener('close', () => { img.removeAttribute('src'); });
  }

  // 2) 화면 줄 넘기기 버튼 (아랍어는 방향이 반대)
  for (const box of document.querySelectorAll('[data-scroller]')) {
    const list = box.querySelector('.shots');
    const rtl = getComputedStyle(list).direction === 'rtl';
    for (const b of box.querySelectorAll('[data-dir]')) {
      b.addEventListener('click', () => {
        const d = Number(b.dataset.dir) * (rtl ? -1 : 1);
        list.scrollBy({ left: d * Math.max(260, list.clientWidth * 0.8), behavior: 'smooth' });
      });
    }
  }

  // 3) 언어 메뉴: 바깥을 누르거나 Esc 를 누르면 닫는다
  const menu = document.querySelector('details.lang');
  if (menu) {
    document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  }

  // 4) 다른 언어 안내: 브라우저가 바라는 언어의 페이지가 따로 있으면 맨 위에 한 줄 띄운다. 닫으면 다시 띄우지 않는다
  const bar = document.querySelector('.suggest');
  const data = document.getElementById('langs');
  if (!bar || !data) return;
  let pages;
  try { pages = JSON.parse(data.textContent); } catch (e) { return; }
  let off = false;
  try { off = localStorage.getItem('gg.suggest.off') === '1'; } catch (e) { /* 저장 불가 환경 */ }
  if (off) return;
  const here = html.lang.slice(0, 2);
  const wants = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(l => String(l).toLowerCase().slice(0, 2));
  let pick = null;
  for (const l of wants) {
    if (l === here) return; // 이미 바라는 언어
    if (pages[l]) { pick = pages[l]; break; }
  }
  if (!pick && here !== 'en' && wants.length && wants[0] !== 'ko') pick = pages.en; // 페이지가 없는 언어는 영어로
  if (!pick) return;
  const link = bar.querySelector('a');
  link.href = pick[0];
  link.textContent = pick[1];
  link.lang = pick[2];
  bar.hidden = false;
  bar.querySelector('button').addEventListener('click', () => {
    bar.hidden = true;
    try { localStorage.setItem('gg.suggest.off', '1'); } catch (e) { /* 저장 불가 환경 */ }
  });
})();
