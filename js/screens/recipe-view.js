// RECIPE PAGE: shows one recipe, beautifully, for reading while cooking.

import { getRecipe, listCategories } from '../db.js';
import { photoUrl } from '../photos.js';
import { h, t, button, openModal } from '../ui.js';
import { go } from '../app.js';

export async function render(root, { id }) {
  const r = await getRecipe(id);
  if (!r || r.deletedAt) { go('#/', { replace: true }); return; }
  const cat = (await listCategories()).find((c) => c.id === r.categoryId);

  const facts = [
    cat ? cat.name : null,
    r.servings ? t('servesN', { n: r.servings }) : null,
    r.time ? '⏱ ' + r.time : null,
  ].filter(Boolean);

  const hasStory = r.story.trim() || r.learntFrom.trim() || r.occasions.trim();

  root.append(
    h('header.top-bar',
      button(['← ', t('back')], () => go('#/'), 'secondary small'),
      button(['✎ ', t('edit')], () => go('#/edit/' + r.id), 'primary small')),
    h('main.screen.recipe-page',
      r.finalPhotoId ? photo(r.finalPhotoId, 'hero-photo') : null,
      h('h1.recipe-title', r.title.trim() || t('untitled')),
      facts.length ? h('p.recipe-facts', facts.join('  ·  ')) : null,

      h('section.story-card',
        h('h2', t('story')),
        hasStory ? [
          r.story.trim() ? h('p.story-text', r.story) : null,
          r.learntFrom.trim() ? h('div.story-extra', h('h3', t('learntFrom')), h('p', r.learntFrom)) : null,
          r.occasions.trim() ? h('div.story-extra', h('h3', t('occasions')), h('p', r.occasions)) : null,
        ] : h('p.empty-note', t('noStoryYet'))),

      h('section.card',
        h('h2', t('ingredients')),
        r.ingredients.length === 0 ? h('p.empty-note', t('emptyIngredients')) :
          h('ul.ingredient-list', r.ingredients.map((ing) =>
            h('li.ingredient-item',
              ing.photoId ? photo(ing.photoId, 'small-photo') : null,
              h('span.ing-name', ing.name),
              h('span.ing-qty', [ing.qty, ing.unit].filter(Boolean).join(' ')))))),

      h('section.card',
        h('h2', t('steps')),
        r.steps.length === 0 ? h('p.empty-note', t('emptySteps')) :
          h('ol.step-list', r.steps.map((s, i) =>
            h('li.step-item',
              h('span.step-number', String(i + 1)),
              h('div.step-body',
                h('p.step-text', s.text),
                (s.photoIds || []).length ? h('div.photo-row', s.photoIds.map((pid) => photo(pid, 'step-photo'))) : null))))),

      button(['✎ ', t('edit')], () => go('#/edit/' + r.id), 'primary big'),
    ),
  );
}

// A photo that opens full-screen when tapped.
export function photo(id, cls) {
  const img = h('img.' + cls, { alt: '', loading: 'lazy' });
  photoUrl(id).then((url) => { if (url) img.src = url; });
  img.addEventListener('click', () => showPhotoFull(id));
  return img;
}

export async function showPhotoFull(id) {
  const url = await photoUrl(id);
  if (!url) return;
  const m = openModal(h('img.full-photo', { src: url, alt: '', onclick: () => m.close() }), { cls: 'photo-viewer' });
}
