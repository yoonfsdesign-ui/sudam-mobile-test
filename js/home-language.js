import { translations } from './home-translations.js?v=20261130-1';

const root = document.documentElement;
const storageKey = 'sudam-home-language';
const languages = { kr: 'ko', en: 'en', cn: 'zh-Hans', jp: 'ja' };
const menus = [...document.querySelectorAll('.sd-language')].map(wrapper => {
  const button = wrapper.querySelector('[data-language-toggle]');
  const menu = wrapper.querySelector('.sd-language-menu');
  const korean = document.createElement('a');
  korean.href = '#';
  korean.dataset.homeLanguage = 'kr';
  korean.setAttribute('role', 'menuitem');
  korean.textContent = 'KR';
  menu.prepend(korean);
  const options = [...menu.querySelectorAll('a')];
  return { button, menu, korean, options };
});

let selected = 'kr';
try {
  const stored = localStorage.getItem(storageKey);
  if (Object.hasOwn(languages, stored)) selected = stored;
} catch { /* The current session can still switch languages. */ }

let active = 'kr';
const attributes = ['alt', 'aria-label', 'title'];
const watched = ['script', 'style', 'noscript', 'template'];
const originals = new WeakMap();

function translate(node, field, value, write) {
  if (!value) return;
  const fields = originals.get(node) ?? new Map();
  const snapshot = fields.get(field);
  const source = snapshot?.rendered === value ? snapshot.source : value;
  const trimmed = source.trim();
  const translation = active === 'kr' ? null : translations.get(trimmed)?.[active];
  const rendered = translation ? source.replace(trimmed, () => translation) : source;
  if (source !== rendered || snapshot) {
    fields.set(field, { source, rendered });
    originals.set(node, fields);
  }
  if (value !== rendered) write(rendered);
}

function localize(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (watched.includes(node.parentElement?.localName)) return;
    translate(node, 'text', node.data, value => { node.data = value; });
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE || watched.includes(node.localName)) return;
  for (const name of attributes) {
    translate(node, name, node.getAttribute(name), value => node.setAttribute(name, value));
  }
  for (const child of node.childNodes) localize(child);
}

const observer = new MutationObserver(records => {
  observer.disconnect();
  for (const record of records) {
    if (record.type === 'attributes') {
      const name = record.attributeName;
      translate(record.target, name, record.target.getAttribute(name), value => record.target.setAttribute(name, value));
    } else if (record.type === 'characterData') {
      localize(record.target);
    } else {
      for (const node of record.addedNodes) localize(node);
    }
  }
  watch();
});

function watch() {
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributeFilter: attributes });
}

function applyLanguage() {
  const isDefault = root.dataset.sudamLayout === 'default';
  active = isDefault ? selected : 'kr';
  observer.disconnect();
  root.lang = languages[active];
  localize(document.body);
  localize(document.querySelector('title'));
  const description = document.querySelector('meta[name="description"]');
  translate(description, 'content', description.content, value => { description.content = value; });
  for (const { button, korean, options } of menus) {
    button.firstChild.data = active.toUpperCase() + ' ';
    korean.hidden = !isDefault;
    for (const option of options) {
      const language = option.dataset.homeLanguage ?? option.dataset.urlKey;
      if (isDefault && language === active) option.setAttribute('aria-current', 'true');
      else option.removeAttribute('aria-current');
    }
  }
  watch();
}

// Suppress the shared placeholder handler only on the Default homepage.
document.addEventListener('click', event => {
  if (root.dataset.sudamLayout !== 'default') return;
  const option = event.target.closest('.sd-language-menu a');
  if (!option) return;
  const locale = option.dataset.homeLanguage ?? option.dataset.urlKey;
  if (!Object.hasOwn(languages, locale)) return;
  event.preventDefault();
  event.stopPropagation();
  selected = locale;
  try { localStorage.setItem(storageKey, locale); } catch { /* Selection still applies in memory. */ }
  const dropdown = menus.find(entry => entry.menu.contains(option));
  dropdown.menu.classList.remove('is-open');
  dropdown.button.setAttribute('aria-expanded', 'false');
  applyLanguage();
  dropdown.button.focus({ preventScroll: true });
}, true);

window.addEventListener('sudam:layoutchange', applyLanguage);
window.addEventListener('pageshow', event => { if (event.persisted) applyLanguage(); });
applyLanguage();
