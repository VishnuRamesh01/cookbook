# Phone guide: install, voice typing, backups

This guide is for you (the person setting up the phone). Menu names on Samsung phones change a little between updates. If a name doesn't match exactly, look for the closest one.

---

## 1. Put the app online (one time, on your computer)

The app's *code* needs to be on the internet once, so her phone can install it. **Her recipes are never uploaded.** We use GitHub Pages, which is free.

1. Go to **github.com** and sign in.
2. Click **+** (top right), then **New repository**.
3. Name it `cookbook` (or anything you like). Choose **Public**, because free GitHub Pages needs a public repository. Only the app code goes there, never any recipes. Leave every other option alone, then click **Create repository**.
4. Tell Claude the repository's address (for example `https://github.com/yourname/cookbook`). Claude will push the code after you say yes.
5. On the repository page, go to **Settings**, then **Pages** (left menu). Under **Branch**, choose **main** and **/ (root)**, then click **Save**.
6. Wait 1–2 minutes. The page then shows your app's address, for example `https://yourname.github.io/cookbook/`. That is the link for her phone.

> When the app is updated later, the new version reaches her phone on its own the next time she opens the app with internet (the change shows up on the second opening). Her recipes are not affected.

---

## 2. Install it on her Samsung Galaxy S24

Use **Chrome**, not Samsung Internet, so that everything works the same way.

1. Open **Chrome** on her phone and go to the app's address (from step 1.6).
2. Tap the **⋮** menu (top right), then **Add to home screen**, then **Install**. (Chrome may also show an "Install app" banner at the bottom. That does the same thing.)
3. A **Cookbook** icon (a steaming bowl) appears on the home screen. From now on, she only uses that icon.
4. Open it once **with internet**. After that it works **completely offline**.
5. Tap **⚙ More** and scroll to **Storage on this phone**. It should say **Protected ✓**. If it says "Not protected yet", close the app, open it from the icon again a couple of times, and check again. (Chrome decides this on its own and usually grants it to installed apps.)

**Never** do any of these without first saving a backup: "Clear data" for Chrome, uninstall Chrome, or remove the Cookbook app icon via "Uninstall". Any of them can delete the recipes.

---

## 3. Voice typing in Kannada and English

The app uses the **microphone key on the phone's keyboard** for voice typing. That is the most accurate option for Kannada, it's free, and it works in every box in the app.

### Option A, recommended: Gboard (Google's keyboard)
Gboard is usually much better than the Samsung Keyboard at Kannada voice typing and at mixing Kannada and English.

1. Open the **Play Store**, search **Gboard**, and install it.
2. Open **Gboard** (it has its own icon) and follow its steps: turn it on, then pick it as the keyboard.
   - Or go to **Settings → General management → Keyboard list and default → Default keyboard → Gboard**.
3. In Gboard: **Settings → Languages → Add keyboard → ಕನ್ನಡ (Kannada)**. Choose the **Kannada** layout (or "Kannada (transliteration)" if she prefers typing Kannada sounds with English letters). Keep **English (India)** too.
4. **Voice typing**: in Gboard **Settings → Voice typing**, make sure it is **on**.
5. **Offline voice (optional)**: in Gboard **Settings → Voice typing → Offline speech recognition**, add **Kannada** and **English (India)** if they are listed. If Kannada isn't offered there, Kannada voice typing needs internet.
6. To switch language while typing, tap the **🌐 globe** key or press and hold the **space bar**. To dictate, tap the **🎤 microphone** key.

### Option B: keep the Samsung Keyboard
1. **Settings → General management → Samsung Keyboard settings → Languages and types → Manage input languages**, then turn on **ಕನ್ನಡ** (download it if asked).
2. **Settings → General management → Samsung Keyboard settings → Voice input** (sometimes in "Smart typing"), then choose **Google voice typing**. It handles Kannada better than Samsung's own voice input.
3. Swipe the space bar to switch languages. Tap the 🎤 key to dictate.

### What to expect
- **Internet**: Kannada voice typing usually needs internet unless the offline pack (step A5) is installed. Typing by hand always works offline.
- **Accuracy**: very good for clear speech in one language at a time. When she mixes Kannada and English in one sentence, the keyboard writes it all in the language that's selected, so for an English word in a Kannada sentence it's easier to switch language for that part, or just correct it afterwards.
- **Punctuation**: saying "full stop" / "comma" works in English. In Kannada she may need to add punctuation by hand.
- **Fixing mistakes**: tap in the text to move the cursor; drag the blue handles to select words. Every text box in the app also has a big **↶ Undo** button under it while she's typing. It steps back through what she wrote, pause by pause.
- **Nothing is lost**: the app saves as she types. If the phone rings or she switches apps, the text is already saved.

---

## 4. Test checklist (please try each one)

| # | Try this | Expected |
|---|---|---|
| 1 | Tap **＋ Add a recipe**, then dictate a name in Kannada | Kannada text appears correctly; the top shows "Saved ✓" |
| 2 | Pick a category, tap **+** for servings, tap **45 min** | Values appear |
| 3 | Tap **＋ Add ingredient** at the bottom, add "ಅಕ್ಕಿ", tap **2** and **cup**, then **Save & add another**, and add two more | Each appears in the list |
| 4 | Use **▲ ▼** to reorder; tap 🗑 to delete one | Order changes; it asks before deleting |
| 5 | Add a step by voice, attach a photo with **Take photo** | Photo appears in the step |
| 6 | Add a **finished dish** photo from the gallery | Photo shows at the top |
| 7 | Write the story by voice (a long one) | The box grows as she talks |
| 8 | Press the phone's **Back** gesture while an "Add ingredient" panel is open, after typing | Panel closes and the ingredient is kept |
| 9 | Tap **✓ Done** | The finished recipe page is shown |
| 10 | On the home screen, search a Kannada word, then an English word | The recipe is found |
| 11 | **⚙ More → ಕನ್ನಡ** | Buttons switch to Kannada |
| 12 | Turn on **Airplane mode**, close the app fully, open it again | Everything works |
| 13 | **⚙ More → Save backup → Save on this phone** | A file `cookbook-backup-<date>.zip` appears in **My Files → Downloads**; the home screen shows today's date as the last backup |
| 14 | Delete a recipe, then **⚙ More → Deleted recipes → Bring back** | It returns |
| 15 | **⚙ More → Restore from backup** and choose the file from step 13 | It asks first, then brings back everything |

---

## 5. Keeping backups safe (until the Google Drive button arrives in Stage 3)

1. In the app: **⚙ More → Save backup → Save on this phone (Downloads)**.
2. Open the **My Files** app, then **Downloads**.
3. Press and hold the newest `cookbook-backup-….zip`, then tap **Share** and choose **Drive** (or WhatsApp it to yourself).

Why isn't there a direct "Send" button in the app? Chrome on Android doesn't yet allow web apps to share `.zip` files. The app checks every time and shows a **Send or save to Drive** button automatically once Chrome allows it. Stage 3 adds a one-tap **Back up now** to Google Drive.

The home screen shows the date of the last backup, and a gentle reminder once 5 or more recipes have changed since then.

## 6. Moving to a new phone
1. Install the app on the new phone (section 2).
2. Get the backup file onto the new phone (download it from Drive or WhatsApp).
3. In the app: **⚙ More → Restore from backup → Choose backup file**.

## 7. Reading the recipes without the app
Unzip a backup file on a computer and open **cookbook.html** in any web browser. It shows every recipe with photos. **cookbook.json** has all the text in a standard format, and **photos/** has every photo.
