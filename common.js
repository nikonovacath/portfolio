const dashboard = document.querySelector('.dashboard-preview');
if (dashboard) {
  const dashboardFrame = dashboard.querySelector('iframe');
  new ResizeObserver(([entry]) => {
    dashboardFrame.style.scale = entry.contentRect.width / 478.436;
  }).observe(dashboard);
}

for (const preview of document.querySelectorAll('.maads-preview-frame')) {
  const frame = preview.querySelector('iframe');
  const fitPreview = () => {
    frame.style.scale = preview.clientWidth / frame.offsetWidth;
  };
  fitPreview();
  new ResizeObserver(fitPreview).observe(preview);
  matchMedia('(max-width: 760px)').addEventListener('change', fitPreview);
}

const coverMotionPreference = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window) {
  const coverObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && !coverMotionPreference.matches) target.play().catch(() => {});
      else target.pause();
    }
  });
  for (const video of document.querySelectorAll('.maads-cover-motion')) {
    coverObserver.observe(video);
    coverMotionPreference.addEventListener('change', () => {
      video.pause();
      coverObserver.unobserve(video);
      coverObserver.observe(video);
    });
  }
}

const revealItems = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, {threshold: .12, rootMargin: '0px 0px -6% 0px'});
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

const processCollage = document.querySelector('.maads-process-middle');
if (processCollage) {
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const tiles = [...processCollage.querySelectorAll('img')];
  let frame = 0;
  function resetCollage() {
    cancelAnimationFrame(frame);
    for (const tile of tiles) {
      tile.style.removeProperty('--shift-x');
      tile.style.removeProperty('--shift-y');
    }
  }
  processCollage.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType === 'touch') return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = processCollage.getBoundingClientRect();
      const radius = bounds.width * .25;
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      for (const tile of tiles) {
        const dx = x - tile.offsetLeft - tile.offsetWidth / 2;
        const dy = y - tile.offsetTop - tile.offsetHeight / 2;
        const distance = Math.hypot(dx, dy);
        const strength = Math.max(0, 1 - distance / radius) * .19;
        tile.style.setProperty('--shift-x', `${dx * strength}px`);
        tile.style.setProperty('--shift-y', `${dy * strength}px`);
      }
    });
  }, {passive: true});
  processCollage.addEventListener('pointerleave', resetCollage);
  motion.addEventListener('change', resetCollage);
}
