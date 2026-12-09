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
function updateMenuScrollHint() {
  const remaining = portfolioMenu.scrollWidth - portfolioMenu.clientWidth - portfolioMenu.scrollLeft;
  portfolioMenu.toggleAttribute('data-scroll-left', mobileMenu.matches && portfolioMenu.scrollLeft > 1);
  portfolioMenu.toggleAttribute('data-scroll-right', mobileMenu.matches && remaining > 1);
}
portfolioMenu.addEventListener('scroll', updateMenuScrollHint, {passive: true});
new ResizeObserver(updateMenuScrollHint).observe(portfolioMenu);
document.fonts.ready.then(updateMenuScrollHint);

function syncMobileMenu() {
  setPortfolioMenuExpanded(mobileMenu.matches, false);
  portfolioMenu.scrollLeft = 0;
  updateMenuScrollHint();
}
mobileMenu.addEventListener('change', syncMobileMenu);
syncMobileMenu();
window.addEventListener('pagehide', () => {
  if (!mobileMenu.matches) setPortfolioMenuExpanded(false, false);
});

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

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
