/* Only an explicit press opens Google Maps. Count the category, never the city or URL. */
(() => {
  'use strict';
  function mount() {
    const root = document.getElementById('club-nearby');
    const t = window.clubText && window.clubText.nearby;
    if (!root || !t || !Array.isArray(t.q) || t.q.length !== 2 || root.querySelector('.nb-card')) return;
    function add(parent, tag, cls, text) {
      const node = document.createElement(tag);
      node.className = 'nb-' + cls;
      if (text) node.textContent = text;
      parent.appendChild(node);
      return node;
    }
    function button(parent, cls, title) {
      const el = add(parent, 'button', cls, title);
      el.type = 'button';
      return el;
    }
    const card = add(root, 'div', 'card');
    const art = add(card, 'div', 'art');
    art.setAttribute('aria-hidden', 'true');
    const body = add(card, 'div', 'body');
    const heading = add(body, 'h3', 'title', t.title);
    heading.id = 'nb-title';
    const group = add(body, 'div', 'modes');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', t.kind);
    let selected = 0;
    const modes = [t.all, t.coins].map((name, i) => {
      const btn = button(group, 'mode', name);
      btn.setAttribute('aria-pressed', String(i === 0));
      btn.addEventListener('click', () => {
        selected = i;
        modes.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      });
      return btn;
    });
    const label = add(body, 'label', 'label', t.area);
    label.htmlFor = 'nb-place';
    const field = add(body, 'div', 'field');
    const city = add(field, 'input', 'input');
    city.id = label.htmlFor;
    city.type = 'text';
    city.dir = 'auto';
    city.autocomplete = 'off';
    city.maxLength = 80;
    city.spellcheck = false;
    city.setAttribute('autocorrect', 'off');
    city.setAttribute('aria-describedby', 'nb-hint nb-error');
    const hint = add(body, 'p', 'hint', t.near);
    hint.id = 'nb-hint';
    const error = add(body, 'p', 'error');
    error.id = 'nb-error';
    error.setAttribute('role', 'alert');
    const go = button(body, 'go', t.open);
    const help = add(body, 'p', 'help', t.help);
    help.id = 'nb-help';
    go.setAttribute('aria-describedby', help.id);
    city.addEventListener('input', () => {
      error.textContent = '';
      city.removeAttribute('aria-invalid');
    });
    go.addEventListener('click', () => {
      // Empty means a category-only search. A city is plain text, never a URL.
      const place = city.value.trim().normalize('NFC').replace(/\s+/gu, ' ');
      const safe = !place || (place.length <= 80 && /\p{L}/u.test(place) &&
        /^[\p{L}\p{M}\p{N} .,'’‘ʻ()（）‐‑–·・،，-]+$/u.test(place) &&
        !/(?:\p{N}[\s.,-]*){5}|(?:www|https?)\.|(?:\.[\p{L}]{2,})\b/iu.test(place));
      if (!safe) {
        city.setAttribute('aria-invalid', 'true');
        error.textContent = t.error;
        city.focus();
        return;
      }
      const url = new URL('https://www.google.com/maps/search/');
      url.searchParams.set('api', '1');
      url.searchParams.set('query', [t.q[selected], place].filter(Boolean).join(' '));
      window.open(url.href, '_blank', 'noopener,noreferrer');
      window.ccSignals?.emit('map_open',selected?'pusher':'arcade');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
