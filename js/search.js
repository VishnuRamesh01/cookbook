// Search that works with Kannada and English, even mixed together.

// Make text comparable: same Unicode form, lower case, and without the
// invisible joiner characters that some keyboards insert into Kannada.
export function normalize(text) {
  return (text || '')
    .normalize('NFC')
    .replace(/[​-‍﻿]/g, '')
    .toLocaleLowerCase('en');
}

function searchableText(recipe, categoryName) {
  return normalize([
    recipe.title,
    categoryName,
    recipe.story,
    recipe.learntFrom,
    recipe.occasions,
    ...recipe.ingredients.map((i) => i.name),
    ...recipe.steps.map((s) => s.text),
  ].join(' \n '));
}

// Every word typed must appear somewhere in the recipe. Title matches come first.
export function searchRecipes(recipes, query, categoriesById) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return recipes;
  const results = [];
  for (const r of recipes) {
    const hay = searchableText(r, categoriesById.get(r.categoryId)?.name);
    if (words.every((w) => hay.includes(w))) {
      const inTitle = words.every((w) => normalize(r.title).includes(w));
      results.push({ r, score: inTitle ? 0 : 1 });
    }
  }
  return results.sort((a, b) => a.score - b.score).map((x) => x.r);
}
