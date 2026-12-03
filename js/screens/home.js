// HOME: the recipe list, search, categories, and the backup reminder.

import { listRecipes, listCategories, backupStatus, createDraft } from '../db.js';
import { photoUrl } from '../photos.js';
import { searchRecipes } from '../search.js';
import { h, t, button, formatDate, appName } from '../ui.js';
import { go } from '../app.js';

// Remembered while the app is open, so coming back keeps her place.
let query = '';
let categoryFilter = '';

export const REMIND_AFTER = 5;

export async function render(root) {
  const [recipes, categories, backup] = await Promise.all([listRecipes(), listCategories(), backupStatus()]);
  const categoriesById = new Map(categories.map((c) => [c.id, c]));
  if (categoryFilter && !categoriesById.has(categoryFilter)) categoryFilter = '';

  const listEl = h('div.recipe-list');

  function drawList() {
    let shown = recipes;
    if (categoryFilter) shown = shown.filter((r) => r.categoryId === categoryFilter);
    shown = searchRecipes(shown, query, categoriesById);
    listEl.replaceChildren();
    if (recipes.length === 0) {
      listEl.append(h('p.empty-note', t('noRecipesYet')));
      return;
    }
    if (shown.length === 0) {
      listEl.append(h('p.empty-note', t('noResults')));
      return;
    }
    for (const r of shown) listEl.append(recipeCard(r, categoriesById));
  }

  // ---- backup note
  const needsReminder = backup.changedCount >= REMIND_AFTER;
  const backupNote = h('button.backup-note' + (needsReminder ? '.remind' : ''), {
    type: 'button', onclick: () => go('#/more'),
  },
    h('span.backup-icon', needsReminder ? '⚠️' : '☁️'),
    h('span', backup.lastBackupAt ? t('lastBackup', { date: formatDate(backup.lastBackupAt) }) : t('neverBackedUp'),
      needsReminder ? h('span.remind-text', t('backupReminder', { n: backup.changedCount })) : null));

  // ---- search
  const search = h('input.field.search', {
    type: 'search', placeholder: t('searchPlaceholder'), value: query,
    spellcheck: 'false', autocomplete: 'off', 'aria-label': t('searchPlaceholder'),
    oninput: (e) => { query = e.target.value; drawList(); },
  });

  // ---- category buttons
  const chips = h('div.chips');
  const chip = (label, id) => {
    const b = button(label, () => { categoryFilter = id; drawChips(); drawList(); },
      'chip' + (categoryFilter === id ? ' selected' : ''));
    return b;
  };
  function drawChips() {
    chips.replaceChildren(chip(t('all'), ''), ...categories.map((c) => chip(c.name, c.id)));
  }
  drawChips();

  const addBtn = button(['＋ ', t('addRecipe')], async () => {
    const r = await createDraft(categoryFilter || categories[0]?.id || '');
    go('#/edit/' + r.id);
  }, 'primary big add-recipe');

  root.append(
    h('header.top-bar',
      h('h1.app-title', appName()),
      button(['⚙ ', t('more')], () => go('#/more'), 'secondary small')),
    h('main.screen',
      addBtn,
      backupNote,
      search,
      chips,
      h('p.count-note', t('recipesCount', { n: recipes.length })),
      listEl),
  );
  drawList();
}

function recipeCard(r, categoriesById) {
  const img = h('div.thumb', h('span.thumb-placeholder', '🍲'));
  if (r.finalPhotoId) {
    photoUrl(r.finalPhotoId, { thumb: true }).then((url) => {
      if (url) img.replaceChildren(h('img', { src: url, alt: '', loading: 'lazy' }));
    });
  }
  return h('button.recipe-card', { type: 'button', onclick: () => go('#/recipe/' + r.id) },
    img,
    h('span.recipe-card-text',
      h('span.recipe-card-title', r.title.trim() || t('untitled')),
      h('span.recipe-card-cat', categoriesById.get(r.categoryId)?.name || '')));
}
