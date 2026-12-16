'use strict';
/* App shell: router, header, toasts, modal, cleanup, install prompt, service worker. */
(function () {
  const App = (window.App = window.App || {});
  const U = App.U;

  /* ---------- cleanup of timers / microphone / audio when leaving a screen ---------- */
  let cleanups = [];
  App.onCleanup = (fn) => { cleanups.push(fn); };
  App.runCleanups = () => {
    const list = cleanups;
    cleanups = [];
    list.forEach((fn) => { try { fn(); } catch (e) { /* ignore */ } });
    if (App.Speech) App.Speech.stop();
  };

  /* ---------- toast alerts ---------- */
  App.toast = function (msg, type) {
    const box = document.getElementById('toasts');
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.setAttribute('role', 'status');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.classList.add('show'), 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 4200);
  };

  /* ---------- modal (bottom sheet) ---------- */
  App.modal = function (html, bind) {
    const m = document.getElementById('modal');
    m.querySelector('.sheet-body').innerHTML = html;
    m.hidden = false;
    if (bind) bind(m.querySelector('.sheet-body'));
  };
  App.closeModal = function () { document.getElementById('modal').hidden = true; };

  /* ---------- header ---------- */
  App.refreshHeader = function () {
    const st = App.state;
    if (!st) return;
    try { drawHeader(); } catch (e) { console.error(e); }
  };
  function drawHeader() {
    const est = App.Score.estimate();
    document.getElementById('h-streak').textContent = '🔥 ' + App.streak();
    document.getElementById('h-xp').textContent = '⭐ ' + App.levelInfo().lvl;
    document.getElementById('h-score').textContent = '🎯 ' + (est ? est.score : '—');
  }

  App.applySettings = function () {
    document.body.classList.toggle('no-fr', !App.state.settings.showFR);
    App.refreshHeader();
  };

  /* ---------- router ---------- */
  const ROUTES = {
    home: () => App.Screens.home(),
    placement: () => App.Screens.placement(),
    cards: () => App.Screens.cards(),
    words: () => App.Screens.words(),
    speak: () => App.Screens.speak(),
    det: (arg) => (arg ? App.Screens.task(arg) : App.Screens.det()),
    mock: () => App.Screens.mock(),
    stories: () => App.Screens.stories(),
    story: (arg) => App.Screens.story(arg),
    stats: () => App.Screens.stats(),
    settings: () => App.Screens.settings()
  };
  const NAV_OF = { home: 'home', placement: 'home', cards: 'cards', words: 'cards', speak: 'speak', det: 'det', mock: 'det', stories: 'stories', story: 'stories', stats: 'stats', settings: 'settings' };

  function route() {
    App.runCleanups();
    App.closeModal();
    const parts = (location.hash || '#/home').replace(/^#\/?/, '').split('/');
    const name = ROUTES[parts[0]] ? parts[0] : 'home';
    const arg = parts[1] ? decodeURIComponent(parts[1]) : '';
    document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.getAttribute('data-nav') === NAV_OF[name]));
    try {
      ROUTES[name](arg);
    } catch (e) {
      console.error(e);
      document.getElementById('view').innerHTML = '<div class="card"><h2>😕 Oops</h2><p>Something went wrong. — Une erreur est survenue.</p><a class="btn" href="#/home">Home</a></div>';
    }
    App.refreshHeader();
    window.scrollTo(0, 0);
    const main = document.getElementById('view');
    if (main && main.focus) main.focus({ preventScroll: true });
  }

  /* ---------- install prompt (Android / desktop Chrome & Edge) ---------- */
  App.installPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    App.installPrompt = e;
  });
  App.install = async function () {
    if (!App.installPrompt) { App.toast('Use your browser menu → “Install app”.'); return; }
    const p = App.installPrompt;
    App.installPrompt = null;
    p.prompt();
    try { await p.userChoice; } catch (e) { /* ignore */ }
    route();
  };
  window.addEventListener('appinstalled', () => { App.installPrompt = null; App.toast('📲 App installed — application installée !', 'good'); });

  /* ---------- start ---------- */
  function init() {
    App.load();
    App.Speech.init();
    App.applySettings();
    document.getElementById('modal').addEventListener('click', (e) => {
      if (e.target.id === 'modal' || e.target.closest('[data-close]')) App.closeModal();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') App.closeModal(); });
    window.addEventListener('hashchange', route);
    route();
    App.startTimeTracking();
    App.Reminders.start();
    // Day change while the app stays open: refresh the header (streak) every minute.
    setInterval(App.refreshHeader, 60000);

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('sw.js').catch(() => { /* offline mode unavailable */ });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
