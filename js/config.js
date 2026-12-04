/* Opmeting Mesure – app-instellingen.
 * accessHash is de SHA-256-hex van "dk-apps-gate:" + de ingevoerde code (trim).
 * De code zelf staat nergens in de repo; dit is een browsergrendel, geen echte beveiliging. */
(() => {
  'use strict';

  Mesure.config = {
    version: '4.3',
    accessHash: 'c501cc5bc08c04549037c86cfb1a344305446ff5e5fcd1801f8ae7d14b216b59'
  };
})();
