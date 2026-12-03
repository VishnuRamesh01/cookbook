// MORE: language, backup and restore, categories, deleted recipes, storage.

import {
  listCategories, addCategory, renameCategory, moveCategory, deleteCategory,
  countRecipesInCategory, listDeleted, bringBackFromBin, daysLeftInBin, backupStatus,
} from '../db.js';
import { createBackup, deliverBackup, readBackupSummary, restoreBackup, canShareBackup } from '../backup.js';
import {
  h, t, button, getLang, setLang, confirmBox, alertBox, promptBox, progressBox, openModal,
  toast, formatDate, formatBytes, errorMessage,
} from '../ui.js';
import { go, refresh, APP_VERSION } from '../app.js';

export async function render(root) {
  const backup = await backupStatus();

  // ---------------------------------------------------------- language
  const langSection = h('section.card',
    h('h2', t('language')),
    h('div.lang-toggle',
      button('English', () => switchLang('en'), getLang() === 'en' ? 'primary' : 'secondary'),
      button('ಕನ್ನಡ', () => switchLang('kn'), getLang() === 'kn' ? 'primary' : 'secondary')));
  function switchLang(l) {
    document.querySelectorAll('.toast').forEach((el) => el.remove());
    setLang(l); refresh();
  }

  // ---------------------------------------------------------- backup
  const backupSection = h('section.card',
    h('h2', '☁️ ' + t('backupTitle')),
    h('p.status-line', backup.lastBackupAt ? t('lastBackup', { date: formatDate(backup.lastBackupAt) }) : t('neverBackedUp')),
    h('p.help-text', t('backupExplain')),
    button(['💾 ', t('saveBackup')], doBackup, 'primary big'));

  async function doBackup() {
    const progress = progressBox(t('makingBackup', { p: 0 }));
    let file;
    try {
      file = await createBackup((f) => progress.update(t('makingBackup', { p: Math.round(f * 100) }), f));
    } catch (e) {
      console.error(e);
      await progress.close();
      toast(t('backupFailed', { error: errorMessage(e) }), { error: true });
      return;
    }
    await progress.close();
    // A fresh tap is needed to share or save, so we ask where to keep it.
    let outcome = null;
    const m = openModal([
      h('p.modal-message', t('backupReady', { size: formatBytes(file.size) })),
      h('p.help-text', file.name),
      h('div.modal-actions.stacked',
        canShareBackup(file) ? button(['📤 ', t('shareBackup')], async () => {
          outcome = await deliverBackup(file, 'share');
          m.close();
        }, 'primary') : null,
        button(['📥 ', t('downloadBackup')], async () => {
          outcome = await deliverBackup(file, 'download');
          m.close();
        }, canShareBackup(file) ? 'secondary' : 'primary'),
        button(t('cancel'), () => m.close(), 'secondary')),
    ]);
    await m.closed;
    if (outcome === 'done') { toast(t('backupDone')); refresh(); }
    else if (outcome && outcome.error) toast(t('backupFailed', { error: errorMessage(outcome.error) }), { error: true });
    else toast(t('backupCancelled'), { error: true });
  }

  // ---------------------------------------------------------- restore
  const restoreSection = h('section.card',
    h('h2', '↩️ ' + t('restoreTitle')),
    h('p.help-text', t('restoreExplain')),
    button(t('chooseBackupFile'), doRestore, 'secondary big'));

  async function doRestore() {
    const file = await new Promise((resolve) => {
      const input = h('input', { type: 'file' });
      input.addEventListener('change', () => resolve(input.files[0] || null), { once: true });
      input.addEventListener('cancel', () => resolve(null), { once: true });
      input.click();
    });
    if (!file) return;
    let summary;
    try {
      summary = await readBackupSummary(file);
    } catch (e) {
      await alertBox(t('restoreFailed', { error: backupErrorText(e) }));
      return;
    }
    const ok = await confirmBox(t('restoreConfirm', {
      date: formatDate(summary.exportedAt), n: summary.recipeCount, m: summary.currentCount,
    }), { yes: t('yesRestore'), danger: true });
    if (!ok) return;
    const progress = progressBox(t('restoring', { p: 0 }));
    try {
      const res = await restoreBackup(summary, (f) => progress.update(t('restoring', { p: Math.round(f * 100) }), f));
      await progress.close();
      await alertBox(t('restoreDone', { n: res.recipes, p: res.photos }));
      go('#/');
    } catch (e) {
      console.error(e);
      await progress.close();
      await alertBox(t('restoreFailed', { error: backupErrorText(e) }));
    }
  }

  // ---------------------------------------------------------- categories
  const catList = h('div.edit-list');
  async function drawCategories() {
    const cats = await listCategories();
    catList.replaceChildren(...cats.map((c, i) => h('div.edit-row',
      h('div.row-main', h('span.ing-name', c.name)),
      h('div.row-controls',
        button('✎', async () => {
          const name = await promptBox(t('rename'), c.name);
          if (name) { await renameCategory(c.id, name); drawCategories(); }
        }, 'icon-btn'),
        button('▲', async () => { if (i > 0) { await moveCategory(c.id, -1); drawCategories(); } }, 'icon-btn'),
        button('▼', async () => { if (i < cats.length - 1) { await moveCategory(c.id, 1); drawCategories(); } }, 'icon-btn'),
        button('🗑', async () => {
          const n = await countRecipesInCategory(c.id);
          if (n > 0) { await alertBox(t('categoryNotEmpty', { name: c.name, n })); return; }
          if (await confirmBox(t('confirmDeleteCategory', { name: c.name }), { yes: t('yesDelete'), danger: true })) {
            await deleteCategory(c.id); drawCategories();
          }
        }, 'icon-btn danger-outline')))));
  }
  const catSection = h('section.card',
    h('h2', t('categories')),
    catList,
    button(['＋ ', t('addCategory')], async () => {
      const name = await promptBox(t('categoryName'));
      if (name) { await addCategory(name); drawCategories(); }
    }, 'secondary'));
  await drawCategories();

  // ---------------------------------------------------------- deleted recipes
  const binList = h('div.edit-list');
  async function drawBin() {
    const deleted = await listDeleted();
    binList.replaceChildren(...(deleted.length ? deleted.map((r) => h('div.edit-row',
      h('div.row-main',
        h('span.ing-name', r.title.trim() || t('untitled')),
        h('span.ing-qty', t('daysLeft', { n: daysLeftInBin(r) }))),
      h('div.row-controls',
        button(['↩ ', t('bringBack')], async () => {
          await bringBackFromBin(r.id); toast(t('recipeRestored')); drawBin();
        }, 'secondary')))) : [h('p.empty-note', t('binEmpty'))]));
  }
  const binSection = h('section.card',
    h('h2', '🗑 ' + t('bin')),
    h('p.help-text', t('binExplain')),
    binList);
  await drawBin();

  // ---------------------------------------------------------- storage
  const storageText = h('p.help-text');
  const storageSection = h('section.card', h('h2', t('storage')), storageText,
    h('p.help-text.small', t('version') + ': ' + APP_VERSION));
  (async () => {
    const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;
    const est = navigator.storage?.estimate ? await navigator.storage.estimate() : null;
    storageText.replaceChildren(
      h('span', persisted ? t('storageProtected') : t('storageNotProtected')),
      est ? h('span.block', t('storageUsed', { used: formatBytes(est.usage || 0) })) : null);
  })();

  root.append(
    h('header.top-bar',
      button(['← ', t('back')], () => go('#/'), 'secondary small'),
      h('h1.screen-title', t('more'))),
    h('main.screen', backupSection, restoreSection, langSection, catSection, binSection, storageSection),
  );
}

function backupErrorText(e) {
  if (e && e.message === 'not-backup') return t('notABackup');
  if (e && (e.message === 'not-zip' || e.message === 'damaged-zip' || e.message === 'damaged-photo')) return t('damagedBackup');
  return errorMessage(e);
}
