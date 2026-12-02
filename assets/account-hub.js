/* My StudyHub navigation: URL is the state. Keep every existing anchor and action. */
(function () {
  const hub = document.querySelector('main.account-hub');
  if (!hub) return;
  const de = document.documentElement.lang === 'de';
  const L = (en, german) => de ? german : en;
  const nav = hub.querySelector('.account-nav');
  const tabs = Array.from(nav.querySelectorAll('[data-account-tab]'));
  const status = hub.querySelector('#account-status-text');
  const statusLink = hub.querySelector('#account-status-link');
  const sectionIds = {progress:'done',results:'performance',workspace:'my-space',settings:'account'};
  const settingsIds = new Set(['account','file','offline','privacy','my-design','my-history','account-appearance','account-data','account-delete']);
  function fragment() { try { return decodeURIComponent(location.hash.slice(1)); } catch (_) { return ''; } }
  function sectionFor(id) {
    if (settingsIds.has(id)) return 'settings';
    if (id === 'performance' || id === 'sh-perf') return 'results';
    if (id === 'my-space' || id === 'sh-my' || id === 'make-yours' || id.startsWith('my-')) return 'workspace';
    return 'progress';
  }
  function revealAnchor(id, scroll) {
    const target = id && document.getElementById(id);
    if (!target || !hub.contains(target)) return;
    for (let el = target; el && el !== hub; el = el.parentElement) {
      if (el.tagName === 'DETAILS') el.open = true;
      if (el.matches('section[id^="my-"]')) {
        const details = el.querySelector(':scope > details');
        if (details) details.open = true;
      }
    }
    if (scroll) requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
  }
  function apply(scroll = false) {
    const id = fragment(), view = sectionFor(id);
    hub.querySelectorAll('[data-account-panel]').forEach(panel => {
      panel.hidden = panel.dataset.accountPanel !== view;
    });
    tabs.forEach(tab => {
      if (tab.dataset.accountTab === view) tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    });
    revealAnchor(id, scroll && !Object.values(sectionIds).includes(id));
  }
  nav.addEventListener('click', event => {
    const link = event.target.closest('[data-account-tab]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const id = sectionIds[link.dataset.accountTab];
    if (fragment() !== id) history.pushState(null,'','#'+id);
    apply();
    const language = document.querySelector('.study-guest-language');
    if (language) { const target = new URL(language.href); target.hash = location.hash; language.href = target.href; }
  });
  function updateStatus() {
    const a = window.SH;
    const signed = !!a?.user;
    status.textContent = a?.authPending ? L('Checking sign-in…','Anmeldung wird geprüft …') :
      signed ? (a.accountDataPending ? L('Loading account data…','Kontodaten werden geladen …') : L('Signed in · your account','Angemeldet · dein Konto')) :
      L('Guest · progress on this device','Gast · Fortschritt auf diesem Gerät');
    statusLink.textContent = signed ? L('Account settings','Kontoeinstellungen') : L('Sign in','Anmelden');
  }
  // Reuse the profile controls rather than duplicating their storage or behaviour.
  hub.addEventListener('click', event => {
    const button = event.target.closest('[data-account-profile]');
    if (!button) return;
    const profile = document.querySelector('.study-design');
    if (!profile) return;
    profile.open = true;
    if (button.dataset.accountProfile === 'setup') profile.querySelector('.study-profile-action')?.click();
    else {
      const appearance = profile.querySelector('.study-profile-appearance');
      if (appearance && !appearance.hidden) appearance.open = true;
      profile.querySelector('summary')?.focus({preventScroll:true});
      profile.scrollIntoView({block:'nearest'});
    }
  });
  function refresh() {
    updateStatus();
    hub.querySelectorAll('[data-account-profile="setup"]').forEach(b => { b.hidden = !window.SH?.user; b.disabled = !!window.SH?.accountDataPending; });
    apply();
  }
  addEventListener('hashchange', () => apply(true));
  addEventListener('popstate', () => apply(true));
  document.addEventListener('sh-auth', refresh);
  hub.addEventListener('sh-account-content', () => apply(true));
  refresh();
  apply(true);
})();
