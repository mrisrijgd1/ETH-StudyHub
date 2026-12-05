(() => {
  "use strict";
  const key = 'sh-appearance';
  const legacyKey = 'sh-theme';

  // Use StudyHub's saved mode, not the device's colour scheme.
  // Load before the styles so the first paint already uses the right theme.
  function applyTheme() {
    let theme = 'light';
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}');
      if (saved?.theme === 'light' || saved?.theme === 'dark') theme = saved.theme;
      else if (localStorage.getItem(legacyKey) === 'dark') theme = 'dark';
    } catch (_) {
      // Same light fallback as the StudyHub page bootstrap.
    }
    document.documentElement.dataset.theme = theme;
  }
  applyTheme();
  addEventListener('storage', ({ key: changed }) => {
    if (changed === key || changed === legacyKey || changed === null) applyTheme();
  });
  addEventListener('pageshow', ({ persisted }) => {
    if (persisted) applyTheme();
  });
})();
