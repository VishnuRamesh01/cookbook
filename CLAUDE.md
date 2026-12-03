# Lakshmi's Culinary World (working title)

A private cookbook **phone web app (PWA)** for preserving my mother's Kannada/Indian family recipes, with her stories and photos, so they can later become a printed family book.

## Who's who
- **The cook**: my mother. She uses a Samsung Galaxy S24 with the Samsung Keyboard and is not technical. Everything must be big, simple and forgiving.
- **The owner of this project**: me, her son/daughter. **I am not a developer.** Explain decisions and problems in simple, plain language, avoid jargon, keep the technology minimal, and give step-by-step instructions when I need to do something.

## Principles
- Private by default: no accounts, no tracking, no ads. Recipes and photos stay on her phone unless she backs up or shares.
- Everything works **offline**.
- Data is never locked in: backups are an ordinary `.zip` (JSON + JPEG + a readable HTML page). Keep this format backward-compatible. If it ever changes, bump `FORMAT_VERSION` in `js/db.js` and keep restore working for old backups.
- Recipes mix **Kannada and English**, often in the same sentence. Always test with Kannada text, including conjuncts (ottakshara) such as ಕ್ಷ, ತ್ತ, ಸ್ಟ್ರ.
- Voice input comes from the phone keyboard's microphone. Never re-render a text box while the user is typing, because that loses dictated text.

## Technology
- Plain HTML, CSS and JavaScript ES modules. **No build step, no framework, no npm install.**
- `vendor/dexie.min.mjs`: wrapper for IndexedDB, the on-phone storage.
- `vendor/fflate.min.mjs`: creates and reads zip files.
- Fonts in `fonts/` (Noto Sans/Serif Kannada and Noto Serif, under the SIL Open Font License).
- Hosted free on GitHub Pages. Only the code is published, never any recipes.

## Files
- `index.html`: the single page. `css/app.css`: all styling.
- `ui-text.js`: **all interface wording, in English and Kannada.** This is the file to edit to correct the Kannada.
- `js/app.js`: start-up and screen switching (via the URL hash: `#/`, `#/recipe/<id>`, `#/edit/<id>`, `#/more`).
- `js/db.js`: data model and storage. `js/photos.js`: photo compression. `js/backup.js`: zip backup and restore. `js/search.js`: search.
- `js/screens/*.js`: the four screens (home, recipe-view, recipe-edit, more).
- `service-worker.js`: offline caching. **Bump `CACHE_VERSION` whenever any app file changes**, otherwise phones keep the old version.
- `docs/phone-setup.md`: installing on the phone, voice typing setup, backups.

## How to run it on the PC
```
node tools/dev-server.js
```
Then open http://localhost:8080 in Chrome. Use the browser's phone view (F12, then the phone icon) to see it at phone size.

## Stages
1. ✅ Create and view recipes, photos, story, categories, local backup and restore *(current)*
2. Single-recipe PDF sharing with correct Kannada (plan: HarfBuzz shaping and embedded Noto fonts)
3. Google Drive backup (her own account, `drive.file` scope, folder shared with me)
4. Print-ready cookbook PDF
5. Polish: Kannada interface review, voice input refinements, delightful touches

Do not start the next stage until I confirm the current one works on her phone. Commit only after I confirm.
