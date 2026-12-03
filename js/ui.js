// Small shared helpers for building screens: wording, buttons, pop-up boxes,
// messages and voice-friendly text boxes.

import { TEXT, APP_NAME } from '../ui-text.js';

// ---------------------------------------------------------------- language
let lang = localStorage.getItem('lang') || 'en';
export const getLang = () => lang;
export function setLang(l) {
  lang = l;
  localStorage.setItem('lang', l);
  document.documentElement.lang = l;
}
document.documentElement.lang = lang;

// t('key', {n: 3}) returns the wording in the current language.
export function t(key, vars = {}) {
  const val = TEXT[lang]?.[key] ?? TEXT.en[key] ?? key;
  if (typeof val !== 'string') return val;
  return val.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}
export const appName = () => APP_NAME[lang] || APP_NAME.en;

// ---------------------------------------------------------------- building elements
// h('div.card', {onclick: fn}, 'text', childElement, …)
export function h(tagAndClasses, attrs, ...children) {
  if (attrs == null || typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs)) {
    if (attrs != null) children.unshift(attrs);
    attrs = {};
  }
  const [tag, ...classes] = tagAndClasses.split('.');
  const el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className += (el.className ? ' ' : '') + v;
    else if (k === 'value') el.value = v;
    else if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, children);
  return el;
}
function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function button(label, onclick, cls = '') {
  return h('button' + (cls ? '.' + cls.split(' ').join('.') : ''), { type: 'button', onclick }, label);
}

// ---------------------------------------------------------------- text boxes for typing & voice
const fieldSizingSupported = window.CSS && CSS.supports && CSS.supports('field-sizing', 'content');

function autoGrow(ta) {
  if (fieldSizingSupported) return;
  const fit = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 4 + 'px'; };
  ta.addEventListener('input', fit);
  requestAnimationFrame(fit);
}

/**
 * A large text box that grows as she types or dictates, and has an Undo button.
 * onChange(value) is called on every change. Returns a wrapper element; the
 * textarea itself is at wrapper.field.
 */
export function textBox({ value = '', placeholder = '', rows = 1, onChange, cls = '', label, enterNext = false }) {
  const ta = h('textarea.field' + (cls ? '.' + cls : ''), {
    rows, placeholder,
    spellcheck: 'false',         // avoids red underlines all over Kannada words
    autocapitalize: 'sentences',
    autocomplete: 'off',
    'aria-label': label || placeholder,
  });
  ta.value = value;
  autoGrow(ta);

  // Undo: we keep snapshots of the text, taken whenever she pauses.
  const history = [];
  let pauseTimer = null;
  const snapshot = () => {
    if (history[history.length - 1] !== ta.value) history.push(ta.value);
    if (history.length > 50) history.shift();
    refresh();
  };
  const undoBtn = h('button.undo-btn', { type: 'button', hidden: true }, t('undoTyping'));
  const refresh = () => {
    const canUndo = history.some((v) => v !== ta.value);
    undoBtn.hidden = !(document.activeElement === ta && canUndo);
  };
  ta.addEventListener('focus', () => { if (!history.length) history.push(ta.value); refresh(); });
  ta.addEventListener('blur', () => { snapshot(); setTimeout(refresh, 150); });
  ta.addEventListener('input', () => {
    onChange && onChange(ta.value);
    clearTimeout(pauseTimer);
    pauseTimer = setTimeout(snapshot, 1200);
    refresh();
  });
  if (enterNext) {
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); ta.blur(); }
    });
  }
  // Keep the keyboard open when tapping Undo.
  undoBtn.addEventListener('pointerdown', (e) => e.preventDefault());
  undoBtn.addEventListener('click', () => {
    clearTimeout(pauseTimer);
    if (history[history.length - 1] !== ta.value) history.push(ta.value);
    while (history.length > 1 && history[history.length - 1] === ta.value) history.pop();
    const prev = history[history.length - 1];
    if (prev === undefined || prev === ta.value) return;
    ta.value = prev;
    ta.dispatchEvent(new Event('input'));
    clearTimeout(pauseTimer);
    ta.focus();
    refresh();
  });

  const wrap = h('div.text-box', label ? h('label.field-label', label) : null, ta, undoBtn);
  wrap.field = ta;
  return wrap;
}

// ---------------------------------------------------------------- pop-up boxes
// Pop-ups add a step to the phone's history, so the phone's Back gesture
// closes the pop-up instead of leaving the screen.
const modalStack = [];

window.addEventListener('popstate', () => {
  const top = modalStack.pop();
  if (!top) return;
  top.el.remove();
  document.body.classList.toggle('modal-open', modalStack.length > 0);
  top.onClose && top.onClose();
  top.resolveClosed();
});

export function openModal(content, { onClose, cls = '' } = {}) {
  const el = h('div.modal-backdrop' + (cls ? '.' + cls : ''), h('div.modal', { role: 'dialog' }, content));
  document.body.append(el);
  document.body.classList.add('modal-open');
  history.pushState({ modal: true }, '');
  let resolveClosed;
  const closed = new Promise((r) => (resolveClosed = r));
  const entry = { el, onClose, resolveClosed };
  modalStack.push(entry);
  return {
    el,
    // close() returns a promise that resolves once the pop-up is gone.
    close() {
      if (modalStack[modalStack.length - 1] === entry) history.back();
      return closed;
    },
    closed,
  };
}

// Used when the screen changes: removes any pop-ups left on screen.
export function dropAllModals() {
  while (modalStack.length) {
    const top = modalStack.pop();
    top.el.remove();
    top.resolveClosed();
  }
  document.body.classList.remove('modal-open');
}

export function confirmBox(message, { yes = t('ok'), no = t('cancel'), danger = false } = {}) {
  return new Promise((resolve) => {
    let answer = false;
    const m = openModal([
      h('p.modal-message', message),
      h('div.modal-actions',
        button(no, () => m.close(), 'secondary'),
        button(yes, () => { answer = true; m.close(); }, danger ? 'danger' : 'primary')),
    ], { onClose: () => resolve(answer) });
  });
}

export function alertBox(message) {
  return new Promise((resolve) => {
    const m = openModal([
      h('p.modal-message', message),
      h('div.modal-actions', button(t('ok'), () => m.close(), 'primary')),
    ], { onClose: resolve });
  });
}

export function promptBox(title, initial = '') {
  return new Promise((resolve) => {
    let answer = null;
    const box = textBox({ value: initial, label: title, enterNext: true });
    const m = openModal([
      box,
      h('div.modal-actions',
        button(t('cancel'), () => m.close(), 'secondary'),
        button(t('save'), () => { answer = box.field.value.trim() || null; m.close(); }, 'primary')),
    ], { onClose: () => resolve(answer) });
    setTimeout(() => box.field.focus(), 50);
  });
}

// A box that shows progress; cannot be closed by tapping.
export function progressBox(text) {
  const msg = h('p.modal-message', text);
  const bar = h('div.progress-bar', h('div.progress-fill'));
  const m = openModal([msg, bar]);
  return {
    update(newText, fraction) {
      msg.textContent = newText;
      if (fraction != null) bar.firstChild.style.width = Math.round(fraction * 100) + '%';
    },
    close: () => m.close(),
  };
}

// ---------------------------------------------------------------- messages
// Success messages fade away; error messages stay until tapped.
export function toast(message, { error = false, action } = {}) {
  document.querySelectorAll('.toast').forEach((el) => el.remove());
  const el = h('div.toast' + (error ? '.error' : ''), { role: 'status' },
    h('span', message),
    action ? button(action.label, (e) => { e.stopPropagation(); el.remove(); action.fn(); }, 'toast-action') : null,
    error ? h('span.toast-hint', t('tapToClose')) : null);
  el.addEventListener('click', () => el.remove());
  document.body.append(el);
  if (!error) setTimeout(() => el.remove(), action ? 7000 : 4000);
}

export function errorMessage(err) {
  if (!err) return '';
  if (err.name === 'QuotaExceededError') return 'The phone is out of storage space.';
  return err.message || String(err);
}

// ---------------------------------------------------------------- formatting
export function formatDate(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat(lang === 'kn' ? 'kn-IN' : 'en-IN',
    { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
}

export function formatBytes(n) {
  if (n < 1024 * 1024) return Math.max(1, Math.round(n / 1024)) + ' KB';
  if (n < 1024 * 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + ' MB';
  return (n / 1024 / 1024 / 1024).toFixed(2) + ' GB';
}
