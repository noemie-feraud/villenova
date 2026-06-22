import { initMobileNav, initSearchOverlay, initThemeToggle, initNewsletter } from './ui.js';

initMobileNav();
initSearchOverlay();
initThemeToggle();
initNewsletter();

const path = window.location.pathname.split('/').pop() || 'index.html';

(async () => {
  try {
    if (path === '' || path === 'index.html') {
      const { initHome } = await import('./home.js');
      await initHome();
    } else if (path === 'event-detail.html') {
      const { initDetail } = await import('./detail.js');
      await initDetail();
    } else if (path === 'favoris.html') {
      const { initFavoris } = await import('./favoris.js');
      await initFavoris();
    } else if (path === 'contact.html') {
      const { initContact } = await import('./contact.js');
      await initContact();
    }
  } catch (err) {
    console.error('[VilleNova] Erreur au chargement de la page :', err);
  }
})();
