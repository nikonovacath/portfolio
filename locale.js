(() => {
  const preferenceKey = 'portfolio-language';

  if (document.currentScript.hasAttribute('data-detect-language') && /^https?:$/.test(location.protocol)) {
    let savedLanguage;
    try {
      savedLanguage = localStorage.getItem(preferenceKey);
    } catch {
      // Language detection still works when storage is disabled.
    }

    const browserLanguage = navigator.languages?.[0] || navigator.language || '';
    const detectedLanguage = /^ru(?:-|$)/i.test(browserLanguage) ? 'ru' : 'en';
    const language = ['ru', 'en'].includes(savedLanguage) ? savedLanguage : detectedLanguage;
    const destination = new URL(language + '/', location.href);
    destination.search = location.search;
    destination.hash = location.hash;
    location.replace(destination.href);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const switcher = document.getElementById('portfolio-language');
    if (!switcher) return;

    if (location.protocol !== 'file:') {
      switcher.href = new URL('./', switcher.href).href;
    }

    switcher.addEventListener('click', () => {
      try {
        localStorage.setItem(preferenceKey, switcher.hreflang);
      } catch {
        // The link still switches the language when storage is disabled.
      }
    });
  });
})();
