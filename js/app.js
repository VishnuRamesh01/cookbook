// Start-up and switching between the four screens.
// The screen is chosen by the part of the address after "#":
//   #/              home (recipe list)
//   #/recipe/<id>   one recipe
//   #/edit/<id>     editing a recipe
//   #/more          backup, categories, language, deleted recipes

import { initDb, protectStorage } from './db.js';
import { releaseScreenPhotos } from './photos.js';
import { toast, t, errorMessage, dropAllModals, appName } from './ui.js';
import * as home from './screens/home.js';
import * as recipeView from './screens/recipe-view.js';
import * as recipeEdit from './screens/recipe-edit.js';
import * as more from './screens/more.js';

export const APP_VERSION = '1.0.0 (Stage 1)';

const root = document.getElementById('app');
let current = null;      // { leave } of the screen being shown
let currentRoute = null;
let previousRoute = null;
let renderCount = 0;

function parseRoute() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const [name, id] = parts;
  if (name === 'recipe' && id) return { screen: recipeView, name, id };
  if (name === 'edit' && id) return { screen: recipeEdit, name, id };
  if (name === 'more') return { screen: more, name };
  return { screen: home, name: 'home' };
}

export const getPreviousRoute = () => previousRoute;

async function show() {
  const myTurn = ++renderCount;
  dropAllModals();
  if (current && current.leave) {
    try { await current.leave(); } catch (e) { console.error(e); }
  }
  if (myTurn !== renderCount) return; // another screen change happened meanwhile
  current = null;
  releaseScreenPhotos();
  previousRoute = currentRoute;
  currentRoute = parseRoute();
  root.replaceChildren();
  window.scrollTo(0, 0);
  try {
    current = (await currentRoute.screen.render(root, currentRoute)) || null;
  } catch (e) {
    console.error(e);
    toast(t('errorGeneric', { error: errorMessage(e) }), { error: true });
  }
}

// Re-draw the current screen (e.g. after changing language).
export function refresh() { show(); }

export function go(hash, { replace = false } = {}) {
  if (replace) location.replace(hash);
  else location.hash = hash;
}

window.addEventListener('hashchange', show);

// Save any unsaved typing if the app is closed or put in the background.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && current && current.flush) current.flush();
});

window.addEventListener('unhandledrejection', (e) => {
  console.error(e.reason);
  toast(t('errorGeneric', { error: errorMessage(e.reason) }), { error: true });
});

async function start() {
  document.title = appName();
  try {
    await initDb();
  } catch (e) {
    root.textContent = 'The app could not open its storage: ' + errorMessage(e);
    return;
  }
  protectStorage().catch(() => {});
  // Offline mode is switched off while testing on the computer (so changes show
  // straight away), unless the address ends in ?offline-test.
  const isLocalTest = location.hostname === 'localhost' && !location.search.includes('offline-test');
  if ('serviceWorker' in navigator && !isLocalTest) {
    navigator.serviceWorker.register('./service-worker.js').catch((e) => console.warn('Offline mode unavailable', e));
  }
  show();
}

start();
