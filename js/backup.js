// Backup and restore: everything goes into one ordinary .zip file.
//
//   cookbook.json        all recipes, categories and photo list (open JSON format)
//   cookbook.html        a readable copy: open it in any web browser
//   README.txt           explains these files in plain English
//   photos/<id>.jpg      every photo
//   photos/thumbs/…jpg   small versions of the finished-dish photos

import { db, FORMAT_VERSION, photoIdsOf, setMeta } from './db.js';
import { makeZip, openZip } from './zip.js';
import { APP_NAME } from '../ui-text.js';

const FORMAT_NAME = 'lakshmi-cookbook-backup';

function localDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// ---------------------------------------------------------------- make a backup
export async function createBackup(onProgress = () => {}) {
  const [recipes, categories] = await Promise.all([db.recipes.toArray(), db.categories.orderBy('order').toArray()]);
  const wanted = new Set(recipes.flatMap(photoIdsOf));
  const photos = (await db.photos.bulkGet([...wanted])).filter(Boolean);

  const photoList = photos.map((p) => ({
    id: p.id,
    file: `photos/${p.id}.jpg`,
    thumb: p.thumb ? `photos/thumbs/${p.id}.jpg` : null,
    width: p.width,
    height: p.height,
  }));

  const data = {
    format: FORMAT_NAME,
    formatVersion: FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    app: APP_NAME.en,
    categories,
    recipes,
    photos: photoList,
  };

  const entries = [
    { name: 'cookbook.json', data: JSON.stringify(data, null, 1) },
    { name: 'README.txt', data: README },
    { name: 'cookbook.html', data: readableHtml(data) },
  ];
  for (const p of photos) {
    entries.push({ name: `photos/${p.id}.jpg`, data: p.blob });
    if (p.thumb) entries.push({ name: `photos/thumbs/${p.id}.jpg`, data: p.thumb });
  }

  const blob = await makeZip(entries, (done, total) => onProgress(done / total));
  return new File([blob], `cookbook-backup-${localDate()}.zip`, { type: 'application/zip' });
}

// Chrome on Android can only share certain file types; .zip is not yet one of
// them. When it becomes possible, the "Send or save to Drive" button appears.
export function canShareBackup(file) {
  try { return !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch { return false; }
}

// how = 'share' or 'download'. Returns 'done', null (cancelled) or { error }.
export async function deliverBackup(file, how) {
  try {
    if (how === 'share') {
      try {
        await navigator.share({ files: [file], title: file.name });
      } catch (e) {
        if (e.name === 'AbortError') return null;
        throw e;
      }
    } else {
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }
    await markBackedUpNow();
    return 'done';
  } catch (e) {
    console.error(e);
    return { error: e };
  }
}

async function markBackedUpNow() {
  await setMeta('lastBackupAt', new Date().toISOString());
  await setMeta('changedSinceBackup', []);
}

// ---------------------------------------------------------------- restore
// Step 1: open the file and check it really is a cookbook backup.
export async function readBackupSummary(file) {
  const zip = await openZip(file);
  const entry = zip.get('cookbook.json');
  if (!entry) throw new Error('not-backup');
  let data;
  try { data = JSON.parse(await entry.getText()); } catch { throw new Error('damaged-zip'); }
  if (data.format !== FORMAT_NAME || !Array.isArray(data.recipes) || !Array.isArray(data.categories)) {
    throw new Error('not-backup');
  }
  if (data.formatVersion > FORMAT_VERSION) {
    throw new Error('This backup was made by a newer version of the app. Please update the app first.');
  }
  const currentCount = (await db.recipes.toArray()).filter((r) => !r.deletedAt).length;
  return {
    zip, data, currentCount,
    exportedAt: data.exportedAt,
    recipeCount: data.recipes.filter((r) => !r.deletedAt).length,
  };
}

// Step 2: copy photos in first, and only then swap the recipes over, so that a
// damaged file never leaves her with half a cookbook.
export async function restoreBackup({ zip, data }, onProgress = () => {}) {
  const photos = data.photos || [];
  const BATCH = 10;
  let restoredPhotos = 0;
  for (let i = 0; i < photos.length; i += BATCH) {
    const rows = [];
    for (const p of photos.slice(i, i + BATCH)) {
      const entry = zip.get(p.file);
      if (!entry) continue; // a missing photo should not stop the rest
      if (!(await entry.verify())) throw new Error('damaged-photo');
      const blob = new Blob([await entry.getBlob()], { type: 'image/jpeg' });
      let thumb = null;
      const tEntry = p.thumb && zip.get(p.thumb);
      if (tEntry) thumb = new Blob([await tEntry.getBlob()], { type: 'image/jpeg' });
      rows.push({ id: p.id, blob, thumb, width: p.width, height: p.height });
    }
    await db.photos.bulkPut(rows);
    restoredPhotos += rows.length;
    onProgress(Math.min(i + BATCH, photos.length) / Math.max(1, photos.length) * 0.95);
  }

  const recipes = data.recipes.map(upgradeRecipe);
  const keep = new Set(recipes.flatMap(photoIdsOf));
  await db.transaction('rw', db.recipes, db.categories, db.photos, db.meta, async () => {
    await db.recipes.clear();
    await db.categories.clear();
    await db.categories.bulkPut(data.categories);
    await db.recipes.bulkPut(recipes);
    const allPhotoIds = await db.photos.toCollection().primaryKeys();
    await db.photos.bulkDelete(allPhotoIds.filter((id) => !keep.has(id)));
    await db.meta.put({ key: 'lastBackupAt', value: data.exportedAt });
    await db.meta.put({ key: 'changedSinceBackup', value: [] });
  });
  onProgress(1);
  return { recipes: recipes.filter((r) => !r.deletedAt).length, photos: restoredPhotos };
}

// Fill in any fields missing from older backups.
function upgradeRecipe(r) {
  return {
    title: '', categoryId: '', servings: '', time: '', finalPhotoId: null,
    ingredients: [], steps: [], story: '', learntFrom: '', occasions: '',
    createdAt: r.updatedAt || new Date().toISOString(), updatedAt: new Date().toISOString(), deletedAt: null,
    ...r,
  };
}

// ---------------------------------------------------------------- readable copy
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const para = (s) => esc(s).replace(/\n/g, '<br>');

function readableHtml(data) {
  const photoFile = new Map(data.photos.map((p) => [p.id, p.file]));
  const img = (id, cls) => (photoFile.has(id) ? `<img class="${cls}" src="${photoFile.get(id)}" alt="">` : '');
  const live = data.recipes.filter((r) => !r.deletedAt);
  const groups = data.categories.map((c) => ({ name: c.name, recipes: live.filter((r) => r.categoryId === c.id) }));
  const known = new Set(data.categories.map((c) => c.id));
  const other = live.filter((r) => !known.has(r.categoryId));
  if (other.length) groups.push({ name: 'Other', recipes: other });

  const recipeHtml = (r) => `
<article id="r-${esc(r.id)}">
  <h2>${esc(r.title || 'Untitled recipe')}</h2>
  ${img(r.finalPhotoId, 'hero')}
  <p class="facts">${[r.servings && 'Serves ' + esc(r.servings), r.time && esc(r.time)].filter(Boolean).join(' · ')}</p>
  ${r.story || r.learntFrom || r.occasions ? `<section class="story">
    ${r.story ? `<p>${para(r.story)}</p>` : ''}
    ${r.learntFrom ? `<p><b>Learnt from:</b> ${para(r.learntFrom)}</p>` : ''}
    ${r.occasions ? `<p><b>When it is made:</b> ${para(r.occasions)}</p>` : ''}
  </section>` : ''}
  ${r.ingredients.length ? `<h3>Ingredients</h3><ul>${r.ingredients.map((i) =>
    `<li>${esc(i.name)}${i.qty || i.unit ? ' — ' + esc([i.qty, i.unit].filter(Boolean).join(' ')) : ''}${i.photoId ? '<br>' + img(i.photoId, 'small') : ''}</li>`).join('')}</ul>` : ''}
  ${r.steps.length ? `<h3>Method</h3><ol>${r.steps.map((s) =>
    `<li><p>${para(s.text)}</p>${(s.photoIds || []).map((p) => img(p, 'small')).join('')}</li>`).join('')}</ol>` : ''}
</article>`;

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(data.app)}</title>
<style>
body{font-family:"Noto Sans Kannada","Noto Sans","Tunga",sans-serif;max-width:760px;margin:auto;padding:1em;line-height:1.6;color:#3b2a1e;background:#fbf5ea}
h1,h2{font-family:"Noto Serif Kannada","Noto Serif",serif;color:#7a2e12}
article{border-top:2px solid #e0a526;margin-top:2em;padding-top:1em}
img.hero{width:100%;border-radius:8px} img.small{max-width:240px;border-radius:6px;margin:4px}
.story{background:#fff4dc;border-left:4px solid #c8631b;padding:.5em 1em;font-style:italic}
.facts{color:#6b5443}
</style></head><body>
<h1>${esc(data.app)}</h1>
<p>Backup made on ${esc(new Date(data.exportedAt).toDateString())}. ${live.length} recipes.</p>
<h2>Contents</h2>
${groups.filter((g) => g.recipes.length).map((g) => `<h3>${esc(g.name)}</h3><ul>${g.recipes.map((r) =>
    `<li><a href="#r-${esc(r.id)}">${esc(r.title || 'Untitled recipe')}</a></li>`).join('')}</ul>`).join('')}
${groups.filter((g) => g.recipes.length).map((g) => `<h1>${esc(g.name)}</h1>${g.recipes.map(recipeHtml).join('')}`).join('')}
</body></html>`;
}

const README = `${APP_NAME.en}: cookbook backup
==========================================

This .zip file holds the whole family cookbook: every recipe, story and photo.

TO RESTORE: open the cookbook app, tap "More", then "Restore from backup",
and choose this file.

TO READ WITHOUT THE APP: unzip this file on a computer and open
"cookbook.html" in any web browser.

WHAT'S INSIDE (an open, documented format, never locked into the app):
- cookbook.json: all text, in JSON (a standard format any programmer can read).
    categories: [{ id, name, order }]
    recipes:    [{ id, title, categoryId, servings, time, finalPhotoId,
                   ingredients: [{ id, name, qty, unit, photoId }],
                   steps: [{ id, text, photoIds: [] }],
                   story, learntFrom, occasions,
                   createdAt, updatedAt, deletedAt }]
                (recipes with a deletedAt date were in the "Deleted recipes" bin)
    photos:     [{ id, file, thumb, width, height }]
- photos/: every photo as an ordinary JPEG file, named by its id.
- photos/thumbs/: small versions of the finished-dish photos.
- cookbook.html: a readable copy of all recipes with photos.
`;
