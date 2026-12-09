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
  const reveal = (entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  };
  const revealObserver = new IntersectionObserver(reveal, {threshold: .12, rootMargin: '0px 0px -6% 0px'});
  const earlyRevealObserver = new IntersectionObserver(reveal, {rootMargin: '0px 0px 48px 0px'});
  revealItems.forEach(item => {
    const observer = item.hasAttribute('data-reveal-early') ? earlyRevealObserver : revealObserver;
    observer.observe(item);
  });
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

const casePage = document.querySelector('.case-main');
if (casePage) {
  const english = document.documentElement.lang === 'en';
  const viewer = document.createElement('dialog');
  viewer.className = 'case-image-viewer';
  viewer.setAttribute('aria-label', english ? 'Image viewer' : 'Просмотр изображения');
  viewer.innerHTML = `
    <div class="case-image-toolbar">
      <a target="_blank" rel="noopener">${english ? 'Original' : 'Оригинал'} ↗</a>
      <button type="button" aria-label="${english ? 'Close image' : 'Закрыть изображение'}" autofocus>×</button>
    </div>
    <img alt="">
  `;
  document.body.append(viewer);
  const fullImage = viewer.querySelector('img');
  const original = viewer.querySelector('a');
  const close = viewer.querySelector('button');
  let trigger;

  function viewImage(image, control, url = image.currentSrc || image.src) {
    trigger = control;
    fullImage.alt = image.alt;
    fullImage.src = url;
    original.href = url;
    viewer.showModal();
  }

  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => trigger?.focus({ preventScroll: true }));

  const concepts = casePage.querySelector('.maads-process-middle');
  concepts?.setAttribute('role', 'group');

  for (const image of casePage.querySelectorAll('img')) {
    if (image.closest('.compare')) continue;
    const link = image.closest('a');
    const control = link || image;
    control.classList.add('case-image-trigger');
    if (!link) {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', image.alt ? `${english ? 'Enlarge' : 'Увеличить'}: ${image.alt}` : english ? 'Enlarge concept' : 'Увеличить концепт');
      image.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        viewImage(image, image);
      });
    }
    control.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      viewImage(image, control, link?.href);
    });
  }

  for (const compare of casePage.querySelectorAll('.compare')) {
    const controls = document.createElement('div');
    controls.className = 'case-compare-zoom';
    for (const [selector, label] of [['.compare-before', english ? 'Before' : 'До'], ['.compare-after', english ? 'After' : 'После']]) {
      const image = compare.querySelector(selector);
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `${label} ↗`;
      button.setAttribute('aria-label', english ? `Enlarge ${label.toLowerCase()} view` : `Увеличить интерфейс ${label.toLowerCase()} редизайна`);
      button.addEventListener('click', () => viewImage(image, button));
      controls.append(button);
    }
    compare.after(controls);
  }
}
