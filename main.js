const menuToggle = document.querySelector('.identity .pill-arrow');
const portfolioMenu = menuToggle.closest('nav');
const extraItems = [...portfolioMenu.querySelectorAll('.pill-extra')];
let menuResize;
let menuCloseTimer;
let hoverLinkGuardUntil = 0;
let menuContentMotion = [];
const mobileMenu = matchMedia('(max-width: 760px)');
const menuMotionPreference = matchMedia('(prefers-reduced-motion: reduce)');

function setPortfolioMenuExpanded(expanded, animate = true) {
  clearTimeout(menuCloseTimer);
  if (menuToggle.hidden === expanded) return;
  const before = portfolioMenu.getBoundingClientRect();
  menuResize?.cancel();
  for (const animation of menuContentMotion) animation.cancel();
  for (const item of extraItems) item.hidden = !expanded;
  menuToggle.setAttribute('aria-expanded', String(expanded));
  menuToggle.hidden = expanded;

  if (!animate || menuMotionPreference.matches) return;
  const after = portfolioMenu.getBoundingClientRect();
  menuResize = portfolioMenu.animate(
    [
      { width: `${before.width}px`, height: `${before.height}px`, overflow: 'clip' },
      { width: `${after.width}px`, height: `${after.height}px`, overflow: 'clip' },
    ],
    { duration: 320, easing: 'cubic-bezier(.22, 1, .36, 1)' },
  );
  const incoming = expanded ? extraItems : [menuToggle];
  const duration = expanded ? 220 : 160;
  menuContentMotion = incoming.map(item => item.animate(
      [{ opacity: 0, translate: '-4px 0' }, { opacity: 1, translate: '0 0' }],
      { duration, delay: expanded ? 95 : 110, easing: 'ease-out', fill: 'backwards' },
  ));
}

portfolioMenu.addEventListener('pointerenter', () => clearTimeout(menuCloseTimer));
portfolioMenu.addEventListener('pointerleave', event => {
  if (mobileMenu.matches || event.pointerType !== 'mouse' || !menuToggle.hidden) return;
  clearTimeout(menuCloseTimer);
  menuCloseTimer = setTimeout(() => setPortfolioMenuExpanded(false), 1000);
});
menuToggle.addEventListener('pointerenter', event => {
  if (!mobileMenu.matches && event.pointerType === 'mouse') {
    hoverLinkGuardUntil = performance.now() + 400;
    setPortfolioMenuExpanded(true);
  }
});
menuToggle.addEventListener('click', event => {
  setPortfolioMenuExpanded(true);
  if (event.detail === 0) extraItems[0].focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (mobileMenu.matches) return;
  if (!portfolioMenu.contains(event.target)) {
    setPortfolioMenuExpanded(false);
    return;
  }
  if (event.detail > 0 && performance.now() < hoverLinkGuardUntil && event.target.closest('a.pill-extra')) {
    event.preventDefault();
  }
}, { capture: true });
new IntersectionObserver(([entry]) => {
  if (!mobileMenu.matches && !entry.isIntersecting) setPortfolioMenuExpanded(false);
}).observe(portfolioMenu);
function syncMobileMenu() {
  setPortfolioMenuExpanded(mobileMenu.matches, false);
  portfolioMenu.scrollLeft = 0;
}
mobileMenu.addEventListener('change', syncMobileMenu);
syncMobileMenu();
window.addEventListener('pagehide', () => {
  if (!mobileMenu.matches) setPortfolioMenuExpanded(false, false);
});

const showcase = document.querySelector('.showcase');
const showcaseTrack = showcase.querySelector('.showcase-track');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const tiles = [...showcaseTrack.children];
const copies = [];
const tileStep = 300;
const showcaseGap = 17;
const cycle = tiles.length * tileStep;
let positions = [];
let trackCenter = 0;
let frame = 0;
let isVisible = false;
let position = 0;
let direction = 1;
let speed = 0;
let pointerBias = 0;
let showcaseTouch;
let previousTime = 0;
let previousScroll = scrollY;

function measureShowcase() {
  const trackWidth = showcaseTrack.offsetWidth;
  const copySpacing = trackWidth + parseFloat(getComputedStyle(showcaseTrack).columnGap);
  trackCenter = trackWidth / 2;
  if (!copies.length) {
    for (const shift of [-1, 1]) {
      for (const original of tiles) {
        const tile = original.cloneNode(true);
        tile.classList.add('tile-copy');
        showcaseTrack.append(tile);
        copies.push({tile, original, shift});
      }
    }
  }
  positions = [
    ...tiles.map(tile => ({tile, original: tile, shift: 0})),
    ...copies
  ].map(({tile, original, shift}) => {
    const left = original.offsetLeft + copySpacing * shift;
    if (shift) {
      tile.style.left = left + 'px';
      tile.style.top = original.offsetTop + 'px';
    }
    const width = original.offsetWidth;
    const index = tiles.indexOf(original) - Math.floor(tiles.length / 2) + shift * tiles.length;
    return {tile, index, width, center: left + width / 2};
  });
}

function positionShowcaseTiles() {
  position = ((position + cycle / 2) % cycle + cycle) % cycle - cycle / 2;
  for (const {tile, index, width, center} of positions) {
    const slot = index + position / tileStep;
    const distance = Math.abs(slot);
    const near = Math.min(2, distance);
    // Integrate the cover width plus the gap so that larger covers have room near the center.
    const spacing = near * (295 + showcaseGap - 22.5 * near - (5 / 3) * near ** 2)
      + Math.max(0, distance - 2) * (185 + showcaseGap);
    const actualCenter = trackCenter + Math.sign(slot) * spacing;
    const size = 295 - near * (45 + 5 * near);
    tile.style.setProperty('--tile-offset', (actualCenter - center).toFixed(2) + 'px');
    tile.style.setProperty('--tile-scale', (size / width).toFixed(4));
  }
}

function animateShowcase(time) {
  const elapsed = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0;
  const scrollDelta = scrollY - previousScroll;
  previousTime = time;
  previousScroll = scrollY;

  if (elapsed > 0 && !showcaseTouch?.dragging) {
    if (scrollDelta) direction = Math.sign(scrollDelta);
    const scrollSpeed = Math.min(1150, Math.abs(scrollDelta) / elapsed);
    const pointerSpeed = -Math.sign(pointerBias) * 360 * Math.abs(pointerBias) ** 1.65;
    const targetSpeed = scrollDelta || !pointerBias
      ? direction * (18 + scrollSpeed * .30)
      : pointerSpeed;
    speed += (targetSpeed - speed) * (1 - Math.exp(-elapsed / .16));
    position -= speed * elapsed;
    positionShowcaseTiles();

    showcaseTrack.style.setProperty('--showcase-offset', position.toFixed(2) + 'px');
    const tiltSpeed = Math.max(-238, Math.min(238, speed));
    showcaseTrack.style.setProperty('--showcase-tilt', (tiltSpeed / 75).toFixed(2) + 'deg');
    showcaseTrack.style.setProperty('--showcase-skew', (-tiltSpeed / 280).toFixed(2) + 'deg');
  }
  frame = requestAnimationFrame(animateShowcase);
}

function updateShowcaseMotion() {
  if (motionPreference.matches || !isVisible || document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    if (motionPreference.matches) {
      position = speed = 0;
      for (const {tile} of copies.splice(0)) tile.remove();
      showcaseTrack.removeAttribute('data-moving');
      showcaseTrack.style.removeProperty('--showcase-offset');
    }
    return;
  }
  if (!frame) {
    measureShowcase();
    positionShowcaseTiles();
    previousScroll = scrollY;
    showcaseTrack.setAttribute('data-moving', '');
    frame = requestAnimationFrame(animateShowcase);
  }
}

showcase.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || !event.isPrimary) return;
  showcaseTouch = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  showcase.setPointerCapture(event.pointerId);
});

showcase.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch') {
    const touch = showcaseTouch;
    if (touch?.id !== event.pointerId) return;
    const dx = event.clientX - touch.x;
    if (!touch.dragging) {
      if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(event.clientY - touch.y)) return;
      touch.dragging = true;
      pointerBias = speed = 0;
      measureShowcase();
      showcaseTrack.setAttribute('data-moving', '');
    }
    const scale = showcaseTrack.getBoundingClientRect().width / showcaseTrack.offsetWidth;
    position += dx / (scale || 1);
    touch.x = event.clientX;
    direction = -Math.sign(dx) || direction;
    positionShowcaseTiles();
    return;
  }
  const {left, width} = showcase.getBoundingClientRect();
  const relativeX = ((event.clientX - left) / width) * 2 - 1;
  const deadZone = .18;
  const strength = Math.min(1, Math.max(0, (Math.abs(relativeX) - deadZone) / (1 - deadZone)));
  pointerBias = Math.sign(relativeX) * strength;
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  showcase.addEventListener(type, event => {
    if (showcaseTouch?.id === event.pointerId) showcaseTouch = undefined;
  });
}
showcase.addEventListener('pointerleave', () => { pointerBias = 0; });

new IntersectionObserver(([entry]) => {
  isVisible = entry.isIntersecting;
  updateShowcaseMotion();
}).observe(showcase);
new ResizeObserver(() => {
  if (frame) measureShowcase();
}).observe(showcaseTrack);
motionPreference.addEventListener('change', updateShowcaseMotion);
document.addEventListener('visibilitychange', updateShowcaseMotion);

const heroWord = document.querySelector('.hero-title-word');
const specialties = ['web3', 'adtech', 'e-commerce', 'b2b'];
let specialty = 0;
let characters = specialties[0].length;
let deleting = true;
let typeTimer;

function typeSpecialty() {
  const word = specialties[specialty];
  characters += deleting ? -1 : 1;
  heroWord.textContent = word.slice(0, characters) || '\u200b';
  heroWord.dataset.typing = 'active';
  let delay = deleting ? 55 : 95;

  if (deleting && !characters) {
    specialty = (specialty + 1) % specialties.length;
    deleting = false;
    delay = 190;
  } else if (!deleting && characters === word.length) {
    deleting = true;
    heroWord.dataset.typing = 'idle';
    delay = 2250;
  }
  typeTimer = setTimeout(typeSpecialty, delay);
}

function syncHeroTyping() {
  clearTimeout(typeTimer);
  if (motionPreference.matches) {
    specialty = 0;
    characters = specialties[0].length;
    deleting = true;
    heroWord.textContent = specialties[0];
    heroWord.removeAttribute('data-typing');
  } else if (!document.hidden) {
    heroWord.dataset.typing = 'idle';
    typeTimer = setTimeout(typeSpecialty, 2250);
  }
}

motionPreference.addEventListener('change', syncHeroTyping);
document.addEventListener('visibilitychange', syncHeroTyping);
syncHeroTyping();
