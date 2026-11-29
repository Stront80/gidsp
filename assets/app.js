/* Прогрессивное улучшение: без этого файла все страницы и ссылки доступны. */
(() => {
  'use strict';

  // Разрешён только публичный контакт Telegram. Произвольные URL и JS исключены.
  function contactUrl(value) {
    if (typeof value !== 'string') return null;
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' && url.hostname === 't.me' &&
        !url.username && !url.password && !url.port && !url.search && !url.hash &&
        /^\/[a-zA-Z][a-zA-Z0-9_]{4,31}\/?$/.test(url.pathname)
        ? url.href : null;
    } catch {
      return null;
    }
  }

  function applyConfig() {
    const locale = document.documentElement?.lang === 'en' ? 'en' : 'ru';
    const messages = window.SPB_I18N?.[locale];
    const url = messages ? contactUrl(window.SPB_CONFIG?.telegramUrl) : null;
    // При отсутствии файла переводов остаются полноценные статические подписи;
    // запись остаётся закрытой, русский текст в английскую страницу не подставляется.
    document.querySelectorAll('[data-booking]').forEach(link => {
      link.href = url || link.dataset.emptyHref || '#booking';
      link.textContent = url && messages ? messages.bookingTelegram : link.dataset.fallback;
      // Обычная ссылка в той же вкладке предсказуема для клавиатуры и мобильных.
    });
    document.querySelectorAll('[data-booking-status]').forEach(element => {
      if (messages) element.textContent = url ? messages.bookingOpen : messages.bookingClosed;
    });
    document.querySelectorAll('[data-booking-note]').forEach(element => {
      if (messages) element.textContent = url ? messages.bookingNoteOpen : messages.bookingNoteClosed;
    });
  }

  const toggle = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('#site-nav');
  const mobile = window.matchMedia('(max-width: 760px)');
  function setMenu(open, returnFocus = false) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (returnFocus) toggle.focus();
  }
  if (toggle && nav) {
    toggle.hidden = false;
    document.documentElement.classList.add('menu-ready');
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', event => {
      if (event.target.closest('a') && mobile.matches) setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mobile.matches && toggle.getAttribute('aria-expanded') === 'true') setMenu(false, true);
    });
    mobile.addEventListener('change', () => setMenu(false));
  }

  // Небольшой явный интерфейс позволяет повторно применить публичную настройку.
  window.SpbWalks = Object.freeze({ applyConfig, contactUrl });
  applyConfig();
})();
