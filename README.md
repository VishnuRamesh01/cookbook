# Lakshmi's Culinary World (working title)

A private family cookbook app for a Samsung phone. It preserves recipes in Kannada and English, together with the stories behind them and photos. It works fully offline. No accounts, no ads, no tracking: the recipes stay on the phone.

- **Setting it up on the phone, voice typing, backups:** see [docs/phone-setup.md](docs/phone-setup.md)
- **Changing any wording or the Kannada translations:** edit [ui-text.js](ui-text.js)
- **Notes for future development:** see [CLAUDE.md](CLAUDE.md)

## Try it on a computer
```
node tools/dev-server.js
```
Then open http://localhost:8080 in Chrome.

Fonts: Noto Sans/Serif and Noto Sans/Serif Kannada, under the SIL Open Font License (see `fonts/OFL-LICENSE.txt`). Storage library: Dexie (Apache 2.0).
