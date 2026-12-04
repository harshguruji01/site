/**
 * HarshGuruJi - PWA Install & Home Screen Shortcut Manager (Disabled)
 * Popup banner removed as requested.
 */
(function () {
  'use strict';
  const strayBanner = document.getElementById('hg-pwa-banner');
  if (strayBanner) strayBanner.remove();
  const strayModal = document.getElementById('hg-pwa-modal');
  if (strayModal) strayModal.remove();
})();
