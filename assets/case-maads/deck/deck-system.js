(() => {
  // ?mobile=compact switches phones to the smaller, denser mobile layout
  if (new URLSearchParams(location.search).get('mobile') === 'compact') {
    document.documentElement.classList.add('m-compact');
  }
  const deck = document.getElementById('deck');
  const slides = [...document.querySelectorAll('.slide')];
  const counter = document.getElementById('counter');
  const mobile = window.matchMedia('(max-width: 900px)');
  let current = 0;

  // Desktop: slides are stacked in a scroll-snapping column (see styles.css).
  // Each slide is scaled with `zoom`, and the gap between slides makes every
  // snap stop exactly one screen tall.
  function fit() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    const root = document.documentElement.style;
    root.setProperty('--scale', scale);
    root.setProperty('--gap', `${Math.max(0, window.innerHeight - 1080 * scale)}px`);
  }

  // the scroller is the deck on desktop and the page itself on phones
  const scroller = () => (mobile.matches ? document.scrollingElement : deck);

  function setCurrent(i) {
    current = i;
    counter.textContent = `${current + 1} / ${slides.length}`;
    history.replaceState(null, '', `${location.search}#${current + 1}`);
  }

  function go(i, smooth = true) {
    const n = Math.max(0, Math.min(slides.length - 1, i));
    const scrollTarget = scroller();
    const slide = slides[n].getBoundingClientRect();
    const viewportTop = mobile.matches ? 0 : deck.getBoundingClientRect().top;
    const centerOffset = mobile.matches ? 0 : (deck.clientHeight - slide.height) / 2;
    scrollTarget.scrollTo({
      top: scrollTarget.scrollTop + slide.top - viewportTop - centerOffset,
      behavior: smooth ? 'smooth' : 'instant',
    });
    setCurrent(n);
  }

  // keep the counter/hash in sync with whatever slide is in view
  let raf;
  function onScroll() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const mid = window.innerHeight / 2;
      let best = 0, bestD = Infinity;
      slides.forEach((s, n) => {
        const r = s.getBoundingClientRect();
        const d = Math.abs((r.top + r.bottom) / 2 - mid);
        if (d < bestD) { bestD = d; best = n; }
      });
      if (best !== current) setCurrent(best);
    });
  }
  deck.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (mobile.matches) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(current + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(current - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(slides.length - 1); }
    else if (e.key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  });

  document.getElementById('prev').addEventListener('click', () => go(current - 1));
  document.getElementById('next').addEventListener('click', () => go(current + 1));
  // desktop: click on the right ⅔ = next, left ⅓ = previous; phones just scroll
  deck.addEventListener('click', (e) => {
    if (mobile.matches) return;
    go(e.clientX > window.innerWidth / 3 ? current + 1 : current - 1);
  });

  let hideTimer;
  document.addEventListener('mousemove', () => {
    document.body.classList.add('show-ui');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => document.body.classList.remove('show-ui'), 1800);
  });

  // Mobile browser chrome changes viewport height during ordinary scrolling.
  window.addEventListener('resize', () => {
    if (mobile.matches) return;
    fit();
    go(current, false);
  });
  fit();
  const start = (parseInt(location.hash.slice(1), 10) || 1) - 1;
  if (!mobile.matches || /^#[1-9]\d*$/.test(location.hash)) {
    requestAnimationFrame(() => go(start, false));
  }
})();
