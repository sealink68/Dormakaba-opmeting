/* Opmeting Mesure – opstart: toegangscode, daarna modules en het actieve dossier. */
(() => {
  'use strict';

  const { $ } = Mesure;
  const STORAGE_KEY = 'dk.gate.unlocked';

  /** Opslaan en netwerk pas na een geslaagde ontgrendeling in deze sessie. */
  Mesure.gate = { allowSave: false };

  let appStarted = false;

  function isUnlocked() {
    try {
      return localStorage.getItem(STORAGE_KEY) === Mesure.config.accessHash;
    } catch {
      return false;
    }
  }

  /** SHA-256-hex van "dk-apps-gate:" + trim. De code zelf wordt niet bewaard. */
  async function gateHash(raw) {
    const bytes = new TextEncoder().encode('dk-apps-gate:' + String(raw ?? '').trim());
    const dig = await crypto.subtle.digest('SHA-256', bytes);
    const arr = new Uint8Array(dig);
    let hex = '';
    for (let i = 0; i < arr.length; i++) hex += arr[i].toString(16).padStart(2, '0');
    return hex;
  }

  function showGate(show) {
    document.body.classList.toggle('is-locked', show);
    const gate = $('gate');
    if (gate) gate.hidden = !show;
  }

  function showGateError(on) {
    const err = $('gate-err');
    if (err) err.hidden = !on;
  }

  /** Eén keer: vertalingen, schets, RAL-palet en het actieve dossier. */
  function bootApp() {
    if (appStarted) return;
    appStarted = true;
    Mesure.gate.allowSave = true;
    Mesure.i18n.applyTranslations();
    Mesure.i18n.updateSelectOptions();
    Mesure.visual.update();
    Mesure.form.refreshDerived();
    Mesure.ral.loadFullPalette();
    Mesure.dossiers.restoreActive();
  }

  async function onGateSubmit(event) {
    event.preventDefault();
    let hex = '';
    try {
      hex = await gateHash($('gate-code').value);
    } catch {
      hex = '';
    }
    if (hex !== Mesure.config.accessHash) {
      showGateError(true);
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, hex);
    } catch { /* private mode: sessie blijft open tot herladen */ }
    showGateError(false);
    $('gate-code').value = '';
    showGate(false);
    bootApp();
  }

  function lockApp() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch { /* niets anders wissen */ }
    showGateError(false);
    const input = $('gate-code');
    if (input) input.value = '';
    showGate(true);
    if (input) input.focus();
  }

  Mesure.form.init();
  Mesure.ral.init();
  Mesure.dossiers.init();
  Mesure.print.init();
  Mesure.iosProfile.init();

  $('lang-toggle').addEventListener('change', (event) => Mesure.i18n.setLanguage(event.target.checked ? 'fr' : 'nl'));
  $('gate-lang-toggle').addEventListener('change', (event) => Mesure.i18n.setLanguage(event.target.checked ? 'fr' : 'nl'));
  $('gate-form').addEventListener('submit', onGateSubmit);
  $('btn-lock').addEventListener('click', lockApp);

  document.title = 'Opmeting Mesure v' + Mesure.config.version;
  Mesure.i18n.applyTranslations();

  if (isUnlocked()) {
    showGate(false);
    if (document.readyState === 'complete') bootApp();
    else window.addEventListener('load', bootApp);
  } else {
    showGate(true);
    window.addEventListener('load', () => {
      const input = $('gate-code');
      if (input) input.focus();
    });
  }
})();
