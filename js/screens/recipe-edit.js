// EDIT RECIPE: everything saves automatically as she types or dictates.
// Ingredients and steps can be added at any moment while cooking.

import {
  getRecipe, saveRecipe, listCategories, isRecipeEmpty, removeRecipeForever,
  moveToBin, newId, deletePhoto,
} from '../db.js';
import { savePhotoFile, pickPhoto, photoUrl, forgetThumb } from '../photos.js';
import {
  h, t, button, textBox, openModal, confirmBox, toast, errorMessage,
} from '../ui.js';
import { go, getPreviousRoute } from '../app.js';
import { showPhotoFull } from './recipe-view.js';

export async function render(root, { id }) {
  const recipe = await getRecipe(id);
  if (!recipe || recipe.deletedAt) { go('#/', { replace: true }); return; }
  const categories = await listCategories();

  // ------------------------------------------------------------ auto-save
  let timer = null;
  let dirty = false;
  let saving = Promise.resolve();
  const status = h('span.save-status', t('saved'));

  function changed() {
    dirty = true;
    status.textContent = t('saving');
    clearTimeout(timer);
    timer = setTimeout(flush, 600);
  }
  function flush() {
    clearTimeout(timer);
    if (!dirty) return saving;
    dirty = false;
    saving = saving.then(() => saveRecipe(recipe)).then(
      () => { if (!dirty) status.textContent = t('saved'); },
      (e) => {
        dirty = true;
        status.textContent = '⚠';
        toast(t('errorGeneric', { error: errorMessage(e) }), { error: true });
      });
    return saving;
  }

  // ------------------------------------------------------------ photo helper
  // Shows "Take photo" and "Choose from gallery"; calls onPhoto(newId).
  function photoButtons(kind, onPhoto) {
    const add = async (camera) => {
      const file = await pickPhoto({ camera });
      if (!file) return;
      toast(t('photoProcessing'));
      try {
        const pid = await savePhotoFile(file, kind);
        document.querySelectorAll('.toast').forEach((el) => el.remove());
        onPhoto(pid);
      } catch (e) {
        console.error(e);
        toast(t('photoFailed') + ' ' + errorMessage(e), { error: true });
      }
    };
    return h('div.photo-buttons',
      button(['📷 ', t('takePhoto')], () => add(true), 'secondary'),
      button(['🖼 ', t('choosePhoto')], () => add(false), 'secondary'));
  }

  function photoThumb(pid, onRemove) {
    const img = h('img.edit-thumb', { alt: '' });
    photoUrl(pid).then((url) => { if (url) img.src = url; });
    img.addEventListener('click', () => showPhotoFull(pid));
    return h('div.edit-photo', img,
      button('✕', async () => {
        if (await confirmBox(t('confirmRemovePhoto'), { yes: t('yesRemove'), danger: true })) onRemove();
      }, 'photo-remove'));
  }

  // ------------------------------------------------------------ final photo
  const finalBox = h('section.card');
  function drawFinal() {
    finalBox.replaceChildren(h('h2', t('finalPhoto')));
    if (recipe.finalPhotoId) {
      const img = h('img.hero-photo', { alt: '' });
      photoUrl(recipe.finalPhotoId).then((url) => { if (url) img.src = url; });
      finalBox.append(img, h('div.photo-buttons',
        button(['🗑 ', t('removePhoto')], async () => {
          if (!(await confirmBox(t('confirmRemovePhoto'), { yes: t('yesRemove'), danger: true }))) return;
          const old = recipe.finalPhotoId;
          recipe.finalPhotoId = null;
          changed(); await flush();
          forgetThumb(old); deletePhoto(old);
          drawFinal();
        }, 'secondary')));
    }
    finalBox.append(photoButtons('final', async (pid) => {
      const old = recipe.finalPhotoId;
      recipe.finalPhotoId = pid;
      changed(); await flush();
      if (old) { forgetThumb(old); deletePhoto(old); }
      drawFinal();
    }));
  }
  drawFinal();

  // ------------------------------------------------------------ basic details
  const title = textBox({
    value: recipe.title, label: t('recipeName'), cls: 'title-field', enterNext: true,
    onChange: (v) => { recipe.title = v; changed(); },
  });

  const catSelect = h('select.field', {
    'aria-label': t('category'),
    onchange: (e) => { recipe.categoryId = e.target.value; changed(); },
  },
  h('option', { value: '' }, t('noCategory')),
  categories.map((c) => h('option', { value: c.id, selected: c.id === recipe.categoryId }, c.name)));

  const servingsInput = h('input.field.servings-input', {
    type: 'text', inputmode: 'numeric', value: recipe.servings, 'aria-label': t('servings'),
    oninput: (e) => { recipe.servings = e.target.value; changed(); },
  });
  const stepServings = (d) => {
    const n = Math.max(1, (parseInt(servingsInput.value, 10) || 0) + d);
    servingsInput.value = String(n);
    recipe.servings = servingsInput.value;
    changed();
  };

  const timeInput = h('input.field', {
    type: 'text', value: recipe.time, placeholder: t('timePlaceholder'), 'aria-label': t('time'),
    spellcheck: 'false', autocomplete: 'off',
    oninput: (e) => { recipe.time = e.target.value; changed(); },
  });

  const details = h('section.card',
    title,
    h('label.field-label', t('category')), catSelect,
    h('label.field-label', t('servings')),
    h('div.stepper',
      button('−', () => stepServings(-1), 'secondary stepper-btn'),
      servingsInput,
      button('+', () => stepServings(1), 'secondary stepper-btn')),
    h('label.field-label', t('time')), timeInput,
    h('div.chips.wrap', t('quickTimes').map((qt) =>
      button(qt, () => { timeInput.value = qt; recipe.time = qt; changed(); }, 'chip'))),
  );

  // ------------------------------------------------------------ list controls
  function listControls(list, index, redraw, editFn, confirmText, onDelete) {
    return h('div.row-controls',
      button('✎', editFn, 'icon-btn', ),
      button('▲', () => { if (index > 0) { [list[index - 1], list[index]] = [list[index], list[index - 1]]; changed(); redraw(); } }, 'icon-btn'),
      button('▼', () => { if (index < list.length - 1) { [list[index + 1], list[index]] = [list[index], list[index + 1]]; changed(); redraw(); } }, 'icon-btn'),
      button('🗑', async () => {
        if (!(await confirmBox(confirmText, { yes: t('yesRemove'), danger: true }))) return;
        const [removed] = list.splice(index, 1);
        changed(); await flush();
        onDelete(removed);
        redraw();
      }, 'icon-btn danger-outline'));
  }

  // ------------------------------------------------------------ ingredients
  const ingList = h('div.edit-list');
  function drawIngredients() {
    ingList.replaceChildren();
    if (!recipe.ingredients.length) ingList.append(h('p.empty-note', t('emptyIngredients')));
    recipe.ingredients.forEach((ing, i) => {
      let thumb = null;
      if (ing.photoId) {
        thumb = h('img.row-thumb', { alt: '' });
        photoUrl(ing.photoId).then((url) => { if (url) thumb.src = url; });
      }
      ingList.append(h('div.edit-row',
        h('button.row-main', { type: 'button', onclick: () => ingredientPanel(i) },
          thumb, h('span.ing-name', ing.name || '—'),
          h('span.ing-qty', [ing.qty, ing.unit].filter(Boolean).join(' '))),
        listControls(recipe.ingredients, i, drawIngredients, () => ingredientPanel(i),
          t('confirmRemoveIngredient'), (removed) => removed.photoId && deletePhoto(removed.photoId))));
    });
  }

  // The large panel for adding or changing one ingredient.
  function ingredientPanel(index = null) {
    const isNew = index === null;
    const original = isNew ? null : recipe.ingredients[index];
    let draft = isNew ? { id: newId(), name: '', qty: '', unit: '', photoId: null } : { ...original };
    const createdPhotos = new Set();
    let finished = false;
    const addedNote = h('p.added-note');

    const name = textBox({ label: t('ingredientName'), enterNext: true, onChange: (v) => (draft.name = v) });
    const qty = h('input.field.qty-input', {
      type: 'text', 'aria-label': t('quantity'), spellcheck: 'false', autocomplete: 'off',
      oninput: (e) => (draft.qty = e.target.value),
    });
    const unit = h('input.field', {
      type: 'text', placeholder: t('ownUnit'), 'aria-label': t('unit'), spellcheck: 'false', autocomplete: 'off',
      oninput: (e) => { draft.unit = e.target.value; markUnit(); },
    });
    const unitChips = h('div.chips.wrap');
    const markUnit = () => unitChips.querySelectorAll('.chip').forEach((c) =>
      c.classList.toggle('selected', c.textContent === draft.unit));
    unitChips.append(...t('units').map((u) => button(u, () => {
      draft.unit = draft.unit === u ? '' : u;
      unit.value = draft.unit; markUnit();
    }, 'chip')));
    const qtyChips = h('div.chips.wrap', ['¼', '½', '¾', '1', '1½', '2', '3', '4', '5'].map((q) =>
      button(q, () => { qty.value = q; draft.qty = q; }, 'chip')));

    const photoArea = h('div');
    const drawPhoto = () => {
      photoArea.replaceChildren(draft.photoId
        ? photoThumb(draft.photoId, () => { dropPhoto(draft.photoId); draft.photoId = null; drawPhoto(); })
        : photoButtons('normal', (pid) => {
          if (draft.photoId) dropPhoto(draft.photoId);
          createdPhotos.add(pid); draft.photoId = pid; drawPhoto();
        }));
    };
    // Photos added in this panel are deleted straight away; older ones only once saved.
    const removedOld = new Set();
    const dropPhoto = (pid) => {
      if (createdPhotos.has(pid)) { createdPhotos.delete(pid); deletePhoto(pid); } else removedOld.add(pid);
    };

    function fill() {
      name.field.value = draft.name; qty.value = draft.qty; unit.value = draft.unit;
      name.field.dispatchEvent(new Event('input'));
      markUnit(); drawPhoto();
    }

    const hasContent = () => draft.name.trim() || draft.qty.trim() || draft.photoId;

    // Saves the panel's ingredient into the recipe. Returns true if something was saved.
    function commit() {
      if (!hasContent()) return false;
      draft.name = draft.name.trim(); draft.qty = draft.qty.trim(); draft.unit = draft.unit.trim();
      if (isNew) recipe.ingredients.push(draft);
      else recipe.ingredients[index] = draft;
      removedOld.forEach((pid) => deletePhoto(pid));
      createdPhotos.clear(); removedOld.clear();
      changed(); flush(); drawIngredients();
      return true;
    }

    const m = openModal([
      h('h2', isNew ? t('addIngredient') : t('ingredientName')),
      name,
      h('label.field-label', t('quantity')), qty, qtyChips,
      h('label.field-label', t('unit')), unitChips, unit,
      h('label.field-label', t('photos')), photoArea,
      addedNote,
      h('div.modal-actions.stacked',
        isNew ? button(['✓ ', t('saveAndAddAnother')], () => {
          if (commit()) {
            addedNote.textContent = '✓ ' + [draft.name, draft.qty, draft.unit].filter(Boolean).join(' ');
            draft = { id: newId(), name: '', qty: '', unit: '', photoId: null };
            fill();
          }
          name.field.focus();
        }, 'primary') : null,
        button(['✓ ', t('save')], () => { commit(); finished = true; m.close(); }, isNew ? 'secondary' : 'primary'),
        button(t('cancel'), () => {
          finished = true;
          createdPhotos.forEach((pid) => deletePhoto(pid));
          m.close();
        }, 'secondary')),
    ], {
      cls: 'sheet',
      // Closed with the phone's Back gesture: keep what she typed.
      onClose: () => { if (!finished) commit(); },
    });
    fill();
    if (isNew) setTimeout(() => name.field.focus(), 80);
  }

  // ------------------------------------------------------------ steps
  const stepList = h('div.edit-list');
  function drawSteps() {
    stepList.replaceChildren();
    if (!recipe.steps.length) stepList.append(h('p.empty-note', t('emptySteps')));
    recipe.steps.forEach((s, i) => {
      const thumbs = (s.photoIds || []).map((pid) => {
        const img = h('img.row-thumb', { alt: '' });
        photoUrl(pid).then((url) => { if (url) img.src = url; });
        return img;
      });
      stepList.append(h('div.edit-row',
        h('button.row-main.step-row', { type: 'button', onclick: () => stepPanel(i) },
          h('span.step-number', String(i + 1)),
          h('span.step-preview', s.text || '—'),
          thumbs.length ? h('span.photo-row', thumbs) : null),
        listControls(recipe.steps, i, drawSteps, () => stepPanel(i),
          t('confirmRemoveStep'), (removed) => (removed.photoIds || []).forEach((pid) => deletePhoto(pid)))));
    });
  }

  function stepPanel(index = null) {
    const isNew = index === null;
    const blank = () => ({ id: newId(), text: '', photoIds: [] });
    let draft = isNew ? blank() : { ...recipe.steps[index], photoIds: [...(recipe.steps[index].photoIds || [])] };
    const createdPhotos = new Set();
    const removedOld = new Set();
    let finished = false;
    const heading = h('h2');
    const addedNote = h('p.added-note');

    const text = textBox({ label: t('stepText'), rows: 5, cls: 'big-text', onChange: (v) => (draft.text = v) });
    const photoArea = h('div');
    const drawPhotos = () => {
      photoArea.replaceChildren(
        h('div.photo-grid', draft.photoIds.map((pid) => photoThumb(pid, () => {
          draft.photoIds = draft.photoIds.filter((x) => x !== pid);
          if (createdPhotos.has(pid)) { createdPhotos.delete(pid); deletePhoto(pid); } else removedOld.add(pid);
          drawPhotos();
        }))),
        photoButtons('normal', (pid) => { createdPhotos.add(pid); draft.photoIds.push(pid); drawPhotos(); }));
    };
    const fill = () => {
      const n = isNew ? recipe.steps.length + 1 : index + 1;
      heading.textContent = t('stepN', { n });
      text.field.value = draft.text;
      text.field.dispatchEvent(new Event('input'));
      drawPhotos();
    };
    const hasContent = () => draft.text.trim() || draft.photoIds.length;
    function commit() {
      if (!hasContent()) return false;
      draft.text = draft.text.trim();
      if (isNew) recipe.steps.push(draft); else recipe.steps[index] = draft;
      removedOld.forEach((pid) => deletePhoto(pid));
      createdPhotos.clear(); removedOld.clear();
      changed(); flush(); drawSteps();
      return true;
    }

    const m = openModal([
      heading,
      text,
      h('label.field-label', t('photos')), photoArea,
      addedNote,
      h('div.modal-actions.stacked',
        isNew ? button(['✓ ', t('saveAndAddNextStep')], () => {
          if (commit()) {
            addedNote.textContent = '✓ ' + t('stepN', { n: recipe.steps.length });
            draft = blank();
            fill();
          }
          text.field.focus();
        }, 'primary') : null,
        button(['✓ ', t('save')], () => { commit(); finished = true; m.close(); }, isNew ? 'secondary' : 'primary'),
        button(t('cancel'), () => {
          finished = true;
          createdPhotos.forEach((pid) => deletePhoto(pid));
          m.close();
        }, 'secondary')),
    ], { cls: 'sheet', onClose: () => { if (!finished) commit(); } });
    fill();
    if (isNew) setTimeout(() => text.field.focus(), 80);
  }

  // ------------------------------------------------------------ story
  const story = h('section.story-card',
    h('h2', t('story')),
    textBox({ value: recipe.story, placeholder: t('storyHint'), rows: 6, cls: 'big-text', label: null,
      onChange: (v) => { recipe.story = v; changed(); } }),
    textBox({ value: recipe.learntFrom, label: t('learntFrom'), rows: 2,
      onChange: (v) => { recipe.learntFrom = v; changed(); } }),
    textBox({ value: recipe.occasions, label: t('occasions'), rows: 2,
      onChange: (v) => { recipe.occasions = v; changed(); } }),
  );

  // ------------------------------------------------------------ leaving
  const doneBtn = button(['✓ ', t('done')], () => leaveTo(), 'primary small');
  function leaveTo() {
    const prev = getPreviousRoute();
    if (prev && prev.name === 'recipe' && prev.id === recipe.id) history.back();
    else go('#/recipe/' + recipe.id, { replace: true });
  }

  const deleteBtn = button(['🗑 ', t('deleteRecipe')], async () => {
    const name = recipe.title.trim() || t('untitled');
    if (!(await confirmBox(t('confirmDeleteRecipe', { title: name }), { yes: t('yesDelete'), danger: true }))) return;
    await flush();
    await moveToBin(recipe.id);
    recipe.deletedAt = 'pending'; // so leaving doesn't treat it as an empty draft
    toast(t('recipeDeleted'));
    go('#/', { replace: true });
  }, 'danger-outline big');

  root.append(
    h('header.top-bar', doneBtn, status),
    h('main.screen.edit-page',
      details,
      finalBox,
      h('section.card', h('h2', t('ingredients')), ingList,
        button(['＋ ', t('addIngredient')], () => ingredientPanel(), 'primary')),
      h('section.card', h('h2', t('steps')), stepList,
        button(['＋ ', t('addStep')], () => stepPanel(), 'primary')),
      story,
      deleteBtn,
    ),
    // Always-visible buttons at the bottom, for adding things mid-cooking.
    h('div.bottom-bar',
      button(['＋ ', t('addIngredient')], () => ingredientPanel(), 'primary'),
      button(['＋ ', t('addStep')], () => stepPanel(), 'primary')),
  );
  drawIngredients();
  drawSteps();
  if (!recipe.title) setTimeout(() => title.field.focus(), 100);

  return {
    flush,
    async leave() {
      await flush();
      if (recipe.deletedAt) return;
      const fresh = await getRecipe(recipe.id);
      if (fresh && isRecipeEmpty(fresh)) await removeRecipeForever(fresh);
    },
  };
}
