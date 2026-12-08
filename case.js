const caseVideo = document.querySelector('.case-video video');
if (caseVideo && 'IntersectionObserver' in window) {
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  new IntersectionObserver(([entry]) => {
    if (motionPreference.matches) return;
    if (entry.isIntersecting) caseVideo.play().catch(() => {});
    else caseVideo.pause();
  }, {threshold: .35}).observe(caseVideo);
}

const compare = document.querySelector('[data-compare]');
if (compare) {
  const handle = compare.querySelector('.compare-handle');
  const start = 45.2;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let dragging = false;

  const setPosition = value => {
    const pos = Math.min(100, Math.max(0, value));
    compare.style.setProperty('--pos', pos.toFixed(2) + '%');
    handle.setAttribute('aria-valuenow', Math.round(pos));
  };
  const fromPointer = event => {
    const {left, width} = compare.getBoundingClientRect();
    setPosition(((event.clientX - left) / width) * 100);
  };

  if (!reduceMotion.matches) setPosition(72);
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (dragging) return;
    compare.classList.add('is-intro');
    setPosition(start);
    setTimeout(() => compare.classList.remove('is-intro'), 1500);
  }, {threshold: .35}).observe(compare);

  compare.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragging = true;
    compare.classList.add('is-dragging');
    compare.setPointerCapture(event.pointerId);
    fromPointer(event);
  });
  compare.addEventListener('pointermove', event => {
    if (dragging) fromPointer(event);
  });
  const stopDragging = () => {
    dragging = false;
    compare.classList.remove('is-dragging');
  };
  compare.addEventListener('pointerup', stopDragging);
  compare.addEventListener('pointercancel', stopDragging);

  handle.addEventListener('keydown', event => {
    const current = parseFloat(compare.style.getPropertyValue('--pos')) || start;
    const step = event.shiftKey ? 10 : 2;
    const keys = {ArrowLeft: current - step, ArrowDown: current - step, ArrowRight: current + step, ArrowUp: current + step, Home: 0, End: 100};
    if (!(event.key in keys)) return;
    event.preventDefault();
    setPosition(keys[event.key]);
  });
}
