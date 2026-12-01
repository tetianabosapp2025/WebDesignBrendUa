/* БрендUa: тема пристрою за замовчуванням; ручний вибір запам'ятовується. */
(function () {
  'use strict';
  const key = 'brendua-theme';
  const root = document.documentElement;
  const systemTheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function storedChoice() {
    try {
      const choice = localStorage.getItem(key);
      return choice === 'dark' || choice === 'light' ? choice : null;
    } catch (_) {
      return null;
    }
  }
  function currentSystemTheme() {
    return systemTheme && systemTheme.matches ? 'dark' : 'light';
  }
  function updateButtons() {
    const dark = root.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('.theme-toggle').forEach((button) => {
      button.setAttribute('aria-pressed', String(dark));
      button.setAttribute('aria-label', dark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
      button.setAttribute('title', dark ? 'Світла тема' : 'Темна тема');
      const i = button.querySelector('i');
      if (i) i.className = 'fas ' + (dark ? 'fa-sun' : 'fa-moon');
      const caption = button.querySelector('.theme-toggle-label');
      if (caption) caption.textContent = dark ? 'Світла тема' : 'Темна тема';
    });
  }
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    updateButtons();
  }
  // На першому відкритті та без ручного вибору використовується тема ОС.
  applyTheme(storedChoice() || currentSystemTheme());

  // Ручний вибір має пріоритет над системним і зберігається між сторінками/перезапусками.
  document.addEventListener('click', (event) => {
    const button = event.target.closest('.theme-toggle');
    if (!button) return;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, next); } catch (_) {}
    applyTheme(next);
  });

  function systemChanged() {
    if (storedChoice() === null) applyTheme(currentSystemTheme());
  }
  if (systemTheme) {
    if (systemTheme.addEventListener) systemTheme.addEventListener('change', systemChanged);
    else if (systemTheme.addListener) systemTheme.addListener(systemChanged);
  }
  // Синхронізуємо ручні зміни між відкритими вкладками.
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      applyTheme(storedChoice() || currentSystemTheme());
    }
  });
  document.addEventListener('DOMContentLoaded', updateButtons);
  window.BrendTheme = {
    refresh: updateButtons,
    // За бажанням повернутися до автоматичної теми пристрою.
    useSystem: () => {
      try { localStorage.removeItem(key); } catch (_) {}
      applyTheme(currentSystemTheme());
    }
  };
})();
