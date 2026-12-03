// Everything about saving and loading: recipes, categories, photos, settings.
// Data lives in the phone's private browser database (IndexedDB) and never
// leaves the phone unless she makes a backup.

import Dexie from '../vendor/dexie.min.mjs';
import { DEFAULT_CATEGORIES } from '../ui-text.js';

// Version of the backup file format. If the shape of the data ever changes,
// increase this and keep restore working for older backups.
export const FORMAT_VERSION = 1;
export const BIN_DAYS = 30;

export const db = new Dexie('lakshmi-cookbook');
db.version(1).stores({
  recipes: 'id, categoryId, updatedAt, deletedAt',
  categories: 'id, order',
  photos: 'id',          // { id, blob, thumb?, width, height }
  meta: 'key',           // { key, value } small settings
});

export const newId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

// ---------------------------------------------------------------- settings
export async function getMeta(key, fallback = null) {
  const row = await db.meta.get(key);
  return row ? row.value : fallback;
}
export const setMeta = (key, value) => db.meta.put({ key, value });

// ---------------------------------------------------------------- start-up
export async function initDb() {
  if (!(await getMeta('seeded'))) {
    await db.transaction('rw', db.categories, db.meta, async () => {
      if ((await db.categories.count()) === 0) {
        await db.categories.bulkAdd(
          DEFAULT_CATEGORIES.map((name, i) => ({ id: newId(), name, order: i })),
        );
      }
      await setMeta('seeded', true);
    });
  }
  await purgeOldDeleted();
}

// Ask Chrome to never clear our storage on its own. Returns true/false.
export async function protectStorage() {
  if (!navigator.storage || !navigator.storage.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}

// ---------------------------------------------------------------- categories
export const listCategories = () => db.categories.orderBy('order').toArray();

export async function addCategory(name) {
  const last = await db.categories.orderBy('order').last();
  const cat = { id: newId(), name: name.trim(), order: last ? last.order + 1 : 0 };
  await db.categories.add(cat);
  return cat;
}

export const renameCategory = (id, name) => db.categories.update(id, { name: name.trim() });

export async function moveCategory(id, direction) {
  const cats = await listCategories();
  const i = cats.findIndex((c) => c.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= cats.length) return;
  [cats[i], cats[j]] = [cats[j], cats[i]];
  await db.transaction('rw', db.categories, () =>
    Promise.all(cats.map((c, k) => db.categories.update(c.id, { order: k }))));
}

export async function countRecipesInCategory(id) {
  return db.recipes.where('categoryId').equals(id).filter((r) => !r.deletedAt).count();
}

export const deleteCategory = (id) => db.categories.delete(id);

// ---------------------------------------------------------------- recipes
export function blankRecipe(categoryId = '') {
  const t = now();
  return {
    id: newId(),
    title: '',
    categoryId,
    servings: '',
    time: '',
    finalPhotoId: null,
    ingredients: [],   // { id, name, qty, unit, photoId }
    steps: [],         // { id, text, photoIds: [] }
    story: '',
    learntFrom: '',
    occasions: '',
    createdAt: t,
    updatedAt: t,
    deletedAt: null,
  };
}

export const getRecipe = (id) => db.recipes.get(id);

// All recipes not in the bin, most recently changed first.
export async function listRecipes() {
  const all = await db.recipes.orderBy('updatedAt').reverse().toArray();
  return all.filter((r) => !r.deletedAt);
}

export async function listDeleted() {
  const all = await db.recipes.toArray();
  return all.filter((r) => r.deletedAt).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
}

export async function saveRecipe(recipe) {
  recipe.updatedAt = now();
  await db.transaction('rw', db.recipes, db.meta, async () => {
    await db.recipes.put(recipe);
    await noteChanged(recipe.id);
  });
}

export function isRecipeEmpty(r) {
  return !r.title.trim() && !r.finalPhotoId && r.ingredients.length === 0 &&
    r.steps.length === 0 && !r.story.trim() && !r.learntFrom.trim() && !r.occasions.trim();
}

// A brand-new empty recipe, saved straight away so nothing typed is ever lost.
export async function createDraft(categoryId) {
  const r = blankRecipe(categoryId);
  await db.recipes.add(r);
  return r;
}

// Removes a recipe completely (used for empty drafts and when the bin is emptied).
export async function removeRecipeForever(recipe) {
  await db.transaction('rw', db.recipes, db.photos, db.meta, async () => {
    await db.photos.bulkDelete(photoIdsOf(recipe));
    await db.recipes.delete(recipe.id);
    const ids = (await getMeta('changedSinceBackup', [])).filter((x) => x !== recipe.id);
    await setMeta('changedSinceBackup', ids);
  });
}

export async function moveToBin(id) {
  await db.recipes.update(id, { deletedAt: now() });
  await noteChanged(id);
}

export async function bringBackFromBin(id) {
  await db.recipes.update(id, { deletedAt: null, updatedAt: now() });
  await noteChanged(id);
}

export function daysLeftInBin(recipe) {
  const ms = Date.parse(recipe.deletedAt) + BIN_DAYS * 864e5 - Date.now();
  return Math.max(0, Math.ceil(ms / 864e5));
}

async function purgeOldDeleted() {
  for (const r of await listDeleted()) {
    if (daysLeftInBin(r) === 0) await removeRecipeForever(r);
  }
}

// Every photo id a recipe refers to.
export function photoIdsOf(r) {
  const ids = [];
  if (r.finalPhotoId) ids.push(r.finalPhotoId);
  for (const ing of r.ingredients) if (ing.photoId) ids.push(ing.photoId);
  for (const s of r.steps) ids.push(...(s.photoIds || []));
  return ids;
}

// ---------------------------------------------------------------- photos
export async function addPhoto({ blob, thumb, width, height }) {
  const id = newId();
  await db.photos.add({ id, blob, thumb: thumb || null, width, height });
  return id;
}
export const getPhoto = (id) => db.photos.get(id);
export const deletePhoto = (id) => db.photos.delete(id);

// ---------------------------------------------------------------- backup reminders
// We remember which recipes changed since the last backup, to remind her gently.
async function noteChanged(id) {
  const ids = new Set(await getMeta('changedSinceBackup', []));
  ids.add(id);
  await setMeta('changedSinceBackup', [...ids]);
}

export async function backupStatus() {
  return {
    lastBackupAt: await getMeta('lastBackupAt'),
    changedCount: (await getMeta('changedSinceBackup', [])).length,
  };
}

export async function markBackedUp() {
  await setMeta('lastBackupAt', now());
  await setMeta('changedSinceBackup', []);
}
