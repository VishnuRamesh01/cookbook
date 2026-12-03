// ============================================================================
//  ALL THE WORDS ON THE APP'S BUTTONS AND LABELS
// ============================================================================
//  This is the one file to edit if you want to change any wording, or correct
//  the Kannada. Only change the text between the quote marks "…".
//  Things in curly brackets, like {n} or {date}, are filled in by the app:
//  keep them exactly as they are (you can move them within the sentence).
//
//  After editing, the change reaches her phone the next time the app is
//  published (see CLAUDE.md / docs/phone-setup.md).
// ============================================================================

// The app's name. The book title will be decided later; change it here.
export const APP_NAME = {
  en: "Lakshmi's Culinary World",
  kn: "ಲಕ್ಷ್ಮಿಯ ಅಡುಗೆ ಪ್ರಪಂಚ",
};

export const TEXT = {
  en: {
    addRecipe: "Add a recipe",
    searchPlaceholder: "Search recipes…",
    all: "All",
    noRecipesYet: "No recipes yet. Tap “Add a recipe” to write the first one.",
    noResults: "No recipes match your search.",
    more: "More",
    back: "Back",
    done: "Done",
    edit: "Edit",
    close: "Close",
    ok: "OK",
    untitled: "Untitled recipe",
    recipesCount: "{n} recipes",

    lastBackup: "Last backup: {date}",
    neverBackedUp: "Not backed up yet",
    backupReminder: "{n} recipes have changed since your last backup. Tap here to back up.",

    saving: "Saving…",
    saved: "Saved ✓",

    recipeName: "Recipe name",
    category: "Category",
    noCategory: "No category",
    servings: "Serves (people)",
    servesN: "Serves {n}",
    time: "Time",
    timePlaceholder: "e.g. 45 minutes",
    quickTimes: ["15 min", "30 min", "45 min", "1 hour", "2 hours"],

    finalPhoto: "Photo of the finished dish",
    takePhoto: "Take photo",
    choosePhoto: "Choose from gallery",
    removePhoto: "Remove photo",
    photos: "Photos",
    photoProcessing: "Adding photo…",
    photoFailed: "That photo could not be added.",

    ingredients: "Ingredients",
    addIngredient: "Add ingredient",
    ingredientName: "Ingredient",
    quantity: "Quantity",
    unit: "Unit",
    ownUnit: "Or type your own unit",
    emptyIngredients: "No ingredients yet.",
    units: ["cup", "tsp", "tbsp", "g", "kg", "ml", "litre", "pinch", "handful", "small piece", "as needed", "pieces"],

    steps: "Method",
    addStep: "Add step",
    stepText: "What to do",
    stepN: "Step {n}",
    emptySteps: "No steps yet.",

    story: "The story of this dish",
    storyHint: "Why is this dish special? Where did you learn it? Memories from childhood…",
    learntFrom: "Who taught you, or where did you learn it?",
    occasions: "When is it made? (festivals, occasions)",
    noStoryYet: "No story written yet. Tap “Edit” to add one.",

    save: "Save",
    saveAndAddAnother: "Save & add another",
    saveAndAddNextStep: "Save & add next step",
    cancel: "Cancel",
    moveUp: "Move up",
    moveDown: "Move down",
    delete: "Delete",
    rename: "Rename",
    undoTyping: "↶ Undo",

    confirmRemoveIngredient: "Remove this ingredient?",
    confirmRemoveStep: "Remove this step?",
    confirmRemovePhoto: "Remove this photo?",
    yesRemove: "Yes, remove",
    deleteRecipe: "Delete this recipe",
    confirmDeleteRecipe: "Move “{title}” to Deleted recipes? You can bring it back within 30 days.",
    yesDelete: "Yes, delete",
    recipeDeleted: "Recipe moved to Deleted recipes.",

    language: "Language",

    backupTitle: "Backup",
    backupExplain: "Saves all recipes and photos into one file. Keep it somewhere safe, for example Google Drive, or send it to your son/daughter on WhatsApp.",
    saveBackup: "Save backup",
    makingBackup: "Making backup… {p}%",
    backupReady: "Your backup file is ready ({size}). Where shall we keep it?",
    shareBackup: "Send or save to Drive…",
    downloadBackup: "Save on this phone (Downloads)",
    backupDone: "Backup saved. Thank you!",
    backupCancelled: "The backup was not sent anywhere. Tap “Save backup” to try again.",
    backupFailed: "The backup could not be made. {error}",

    restoreTitle: "Restore from backup",
    restoreExplain: "Brings back all recipes from a backup file, for example on a new phone.",
    chooseBackupFile: "Choose backup file",
    restoreConfirm: "This backup from {date} has {n} recipes. It will REPLACE the {m} recipes on this phone. Continue?",
    yesRestore: "Yes, restore",
    restoring: "Restoring… {p}%",
    restoreDone: "Restored {n} recipes and {p} photos.",
    restoreFailed: "This file could not be restored. Nothing on this phone was changed. {error}",
    notABackup: "This doesn't look like a cookbook backup file.",
    damagedBackup: "The backup file seems damaged or incomplete.",

    categories: "Categories",
    addCategory: "Add category",
    categoryName: "Category name",
    categoryNotEmpty: "“{name}” still has {n} recipes. Move them to another category first.",
    confirmDeleteCategory: "Delete the category “{name}”?",

    bin: "Deleted recipes",
    binEmpty: "Nothing here.",
    binExplain: "Deleted recipes stay here for 30 days, then disappear.",
    bringBack: "Bring back",
    daysLeft: "{n} days left",
    recipeRestored: "Recipe brought back.",

    storage: "Storage on this phone",
    storageProtected: "Protected ✓ The phone will not clear your recipes on its own.",
    storageNotProtected: "Not protected yet. Add the app to the home screen (Install). Please back up regularly.",
    storageUsed: "Using {used}",
    version: "App version",

    errorGeneric: "Something went wrong: {error}",
    tapToClose: "Tap to close",
  },

  // ---------------------------------------------------------------- ಕನ್ನಡ ---
  // First draft: please check and correct the wording.
  kn: {
    addRecipe: "ಹೊಸ ಅಡುಗೆ ಸೇರಿಸಿ",
    searchPlaceholder: "ಅಡುಗೆ ಹುಡುಕಿ…",
    all: "ಎಲ್ಲಾ",
    noRecipesYet: "ಇನ್ನೂ ಯಾವ ಅಡುಗೆಯೂ ಇಲ್ಲ. ಮೊದಲ ಅಡುಗೆ ಬರೆಯಲು “ಹೊಸ ಅಡುಗೆ ಸೇರಿಸಿ” ಒತ್ತಿ.",
    noResults: "ಹುಡುಕಿದ್ದಕ್ಕೆ ಯಾವ ಅಡುಗೆಯೂ ಸಿಗಲಿಲ್ಲ.",
    more: "ಇನ್ನಷ್ಟು",
    back: "ಹಿಂದೆ",
    done: "ಮುಗಿಯಿತು",
    edit: "ಬದಲಿಸಿ",
    close: "ಮುಚ್ಚಿ",
    ok: "ಸರಿ",
    untitled: "ಹೆಸರಿಲ್ಲದ ಅಡುಗೆ",
    recipesCount: "{n} ಅಡುಗೆಗಳು",

    lastBackup: "ಕೊನೆಯ ಬ್ಯಾಕಪ್: {date}",
    neverBackedUp: "ಇನ್ನೂ ಬ್ಯಾಕಪ್ ಮಾಡಿಲ್ಲ",
    backupReminder: "ಕೊನೆಯ ಬ್ಯಾಕಪ್ ನಂತರ {n} ಅಡುಗೆಗಳು ಬದಲಾಗಿವೆ. ಬ್ಯಾಕಪ್ ಮಾಡಲು ಇಲ್ಲಿ ಒತ್ತಿ.",

    saving: "ಉಳಿಸಲಾಗುತ್ತಿದೆ…",
    saved: "ಉಳಿಸಲಾಗಿದೆ ✓",

    recipeName: "ಅಡುಗೆಯ ಹೆಸರು",
    category: "ವಿಭಾಗ",
    noCategory: "ವಿಭಾಗವಿಲ್ಲ",
    servings: "ಎಷ್ಟು ಜನರಿಗೆ",
    servesN: "{n} ಜನರಿಗೆ",
    time: "ಸಮಯ",
    timePlaceholder: "ಉದಾ: 45 ನಿಮಿಷ",
    quickTimes: ["15 ನಿಮಿಷ", "30 ನಿಮಿಷ", "45 ನಿಮಿಷ", "1 ಗಂಟೆ", "2 ಗಂಟೆ"],

    finalPhoto: "ಸಿದ್ಧವಾದ ಅಡುಗೆಯ ಫೋಟೋ",
    takePhoto: "ಫೋಟೋ ತೆಗೆಯಿರಿ",
    choosePhoto: "ಗ್ಯಾಲರಿಯಿಂದ ಆಯ್ಕೆಮಾಡಿ",
    removePhoto: "ಫೋಟೋ ತೆಗೆದುಹಾಕಿ",
    photos: "ಫೋಟೋಗಳು",
    photoProcessing: "ಫೋಟೋ ಸೇರಿಸಲಾಗುತ್ತಿದೆ…",
    photoFailed: "ಈ ಫೋಟೋ ಸೇರಿಸಲು ಆಗಲಿಲ್ಲ.",

    ingredients: "ಬೇಕಾಗುವ ಸಾಮಗ್ರಿಗಳು",
    addIngredient: "ಸಾಮಗ್ರಿ ಸೇರಿಸಿ",
    ingredientName: "ಸಾಮಗ್ರಿ",
    quantity: "ಪ್ರಮಾಣ",
    unit: "ಅಳತೆ",
    ownUnit: "ಅಥವಾ ನಿಮ್ಮದೇ ಅಳತೆ ಬರೆಯಿರಿ",
    emptyIngredients: "ಇನ್ನೂ ಸಾಮಗ್ರಿಗಳಿಲ್ಲ.",
    units: ["ಕಪ್", "ಟೀ ಚಮಚ", "ಟೇಬಲ್ ಚಮಚ", "ಗ್ರಾಂ", "ಕೆ.ಜಿ.", "ಮಿ.ಲೀ.", "ಲೀಟರ್", "ಚಿಟಿಕೆ", "ಹಿಡಿ", "ಸಣ್ಣ ತುಂಡು", "ಬೇಕಾದಷ್ಟು", "ಸಂಖ್ಯೆ"],

    steps: "ಮಾಡುವ ವಿಧಾನ",
    addStep: "ಹಂತ ಸೇರಿಸಿ",
    stepText: "ಏನು ಮಾಡಬೇಕು",
    stepN: "ಹಂತ {n}",
    emptySteps: "ಇನ್ನೂ ಹಂತಗಳಿಲ್ಲ.",

    story: "ಈ ಅಡುಗೆಯ ಕಥೆ",
    storyHint: "ಈ ಅಡುಗೆ ಏಕೆ ವಿಶೇಷ? ಎಲ್ಲಿ ಕಲಿತಿರಿ? ಬಾಲ್ಯದ ನೆನಪುಗಳು…",
    learntFrom: "ಯಾರಿಂದ ಅಥವಾ ಎಲ್ಲಿ ಕಲಿತಿರಿ?",
    occasions: "ಯಾವಾಗ ಮಾಡುತ್ತೀರಿ? (ಹಬ್ಬ, ಸಂದರ್ಭಗಳು)",
    noStoryYet: "ಇನ್ನೂ ಕಥೆ ಬರೆದಿಲ್ಲ. ಸೇರಿಸಲು “ಬದಲಿಸಿ” ಒತ್ತಿ.",

    save: "ಉಳಿಸಿ",
    saveAndAddAnother: "ಉಳಿಸಿ, ಇನ್ನೊಂದು ಸೇರಿಸಿ",
    saveAndAddNextStep: "ಉಳಿಸಿ, ಮುಂದಿನ ಹಂತ ಸೇರಿಸಿ",
    cancel: "ಬೇಡ",
    moveUp: "ಮೇಲೆ",
    moveDown: "ಕೆಳಗೆ",
    delete: "ಅಳಿಸಿ",
    rename: "ಹೆಸರು ಬದಲಿಸಿ",
    undoTyping: "↶ ಹಿಂದಿನಂತೆ",

    confirmRemoveIngredient: "ಈ ಸಾಮಗ್ರಿಯನ್ನು ತೆಗೆದುಹಾಕಬೇಕೆ?",
    confirmRemoveStep: "ಈ ಹಂತವನ್ನು ತೆಗೆದುಹಾಕಬೇಕೆ?",
    confirmRemovePhoto: "ಈ ಫೋಟೋವನ್ನು ತೆಗೆದುಹಾಕಬೇಕೆ?",
    yesRemove: "ಹೌದು, ತೆಗೆದುಹಾಕಿ",
    deleteRecipe: "ಈ ಅಡುಗೆಯನ್ನು ಅಳಿಸಿ",
    confirmDeleteRecipe: "“{title}” ಅನ್ನು ಅಳಿಸಿದ ಅಡುಗೆಗಳಿಗೆ ಸರಿಸಬೇಕೆ? 30 ದಿನಗಳೊಳಗೆ ಮರಳಿ ತರಬಹುದು.",
    yesDelete: "ಹೌದು, ಅಳಿಸಿ",
    recipeDeleted: "ಅಡುಗೆಯನ್ನು ಅಳಿಸಿದ ಅಡುಗೆಗಳಿಗೆ ಸರಿಸಲಾಗಿದೆ.",

    language: "ಭಾಷೆ",

    backupTitle: "ಬ್ಯಾಕಪ್",
    backupExplain: "ಎಲ್ಲಾ ಅಡುಗೆಗಳು ಮತ್ತು ಫೋಟೋಗಳನ್ನು ಒಂದೇ ಫೈಲ್‌ನಲ್ಲಿ ಉಳಿಸುತ್ತದೆ. ಅದನ್ನು Google Drive ನಲ್ಲಿ ಇಡಿ, ಅಥವಾ ಮಗ/ಮಗಳಿಗೆ WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ.",
    saveBackup: "ಬ್ಯಾಕಪ್ ಮಾಡಿ",
    makingBackup: "ಬ್ಯಾಕಪ್ ಆಗುತ್ತಿದೆ… {p}%",
    backupReady: "ಬ್ಯಾಕಪ್ ಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ ({size}). ಎಲ್ಲಿ ಇಡೋಣ?",
    shareBackup: "ಕಳುಹಿಸಿ ಅಥವಾ Drive ನಲ್ಲಿ ಉಳಿಸಿ…",
    downloadBackup: "ಈ ಫೋನ್‌ನಲ್ಲಿ ಉಳಿಸಿ (Downloads)",
    backupDone: "ಬ್ಯಾಕಪ್ ಉಳಿಸಲಾಗಿದೆ. ಧನ್ಯವಾದಗಳು!",
    backupCancelled: "ಬ್ಯಾಕಪ್ ಎಲ್ಲಿಗೂ ಕಳುಹಿಸಲಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲು “ಬ್ಯಾಕಪ್ ಮಾಡಿ” ಒತ್ತಿ.",
    backupFailed: "ಬ್ಯಾಕಪ್ ಮಾಡಲು ಆಗಲಿಲ್ಲ. {error}",

    restoreTitle: "ಬ್ಯಾಕಪ್‌ನಿಂದ ಮರಳಿ ತನ್ನಿ",
    restoreExplain: "ಬ್ಯಾಕಪ್ ಫೈಲ್‌ನಿಂದ ಎಲ್ಲಾ ಅಡುಗೆಗಳನ್ನು ಮರಳಿ ತರುತ್ತದೆ (ಉದಾ: ಹೊಸ ಫೋನ್‌ನಲ್ಲಿ).",
    chooseBackupFile: "ಬ್ಯಾಕಪ್ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ",
    restoreConfirm: "{date} ರ ಈ ಬ್ಯಾಕಪ್‌ನಲ್ಲಿ {n} ಅಡುಗೆಗಳಿವೆ. ಇದು ಈ ಫೋನ್‌ನಲ್ಲಿರುವ {m} ಅಡುಗೆಗಳ ಬದಲಿಗೆ ಬರುತ್ತದೆ. ಮುಂದುವರಿಸಬೇಕೆ?",
    yesRestore: "ಹೌದು, ಮರಳಿ ತನ್ನಿ",
    restoring: "ಮರಳಿ ತರಲಾಗುತ್ತಿದೆ… {p}%",
    restoreDone: "{n} ಅಡುಗೆಗಳು ಮತ್ತು {p} ಫೋಟೋಗಳನ್ನು ಮರಳಿ ತರಲಾಗಿದೆ.",
    restoreFailed: "ಈ ಫೈಲ್‌ನಿಂದ ಮರಳಿ ತರಲು ಆಗಲಿಲ್ಲ. ಫೋನ್‌ನಲ್ಲಿ ಏನೂ ಬದಲಾಗಿಲ್ಲ. {error}",
    notABackup: "ಇದು ಅಡುಗೆ ಪುಸ್ತಕದ ಬ್ಯಾಕಪ್ ಫೈಲ್ ಅಲ್ಲ ಎನಿಸುತ್ತದೆ.",
    damagedBackup: "ಬ್ಯಾಕಪ್ ಫೈಲ್ ಹಾಳಾಗಿದೆ ಅಥವಾ ಪೂರ್ತಿಯಾಗಿಲ್ಲ ಎನಿಸುತ್ತದೆ.",

    categories: "ವಿಭಾಗಗಳು",
    addCategory: "ವಿಭಾಗ ಸೇರಿಸಿ",
    categoryName: "ವಿಭಾಗದ ಹೆಸರು",
    categoryNotEmpty: "“{name}” ನಲ್ಲಿ ಇನ್ನೂ {n} ಅಡುಗೆಗಳಿವೆ. ಮೊದಲು ಅವುಗಳನ್ನು ಬೇರೆ ವಿಭಾಗಕ್ಕೆ ಸರಿಸಿ.",
    confirmDeleteCategory: "“{name}” ವಿಭಾಗವನ್ನು ಅಳಿಸಬೇಕೆ?",

    bin: "ಅಳಿಸಿದ ಅಡುಗೆಗಳು",
    binEmpty: "ಇಲ್ಲಿ ಏನೂ ಇಲ್ಲ.",
    binExplain: "ಅಳಿಸಿದ ಅಡುಗೆಗಳು 30 ದಿನ ಇಲ್ಲಿರುತ್ತವೆ, ನಂತರ ಹೋಗುತ್ತವೆ.",
    bringBack: "ಮರಳಿ ತನ್ನಿ",
    daysLeft: "ಇನ್ನೂ {n} ದಿನ",
    recipeRestored: "ಅಡುಗೆಯನ್ನು ಮರಳಿ ತರಲಾಗಿದೆ.",

    storage: "ಈ ಫೋನ್‌ನಲ್ಲಿ ಸಂಗ್ರಹ",
    storageProtected: "ಸುರಕ್ಷಿತ ✓ ಫೋನ್ ತಾನಾಗಿಯೇ ನಿಮ್ಮ ಅಡುಗೆಗಳನ್ನು ಅಳಿಸುವುದಿಲ್ಲ.",
    storageNotProtected: "ಇನ್ನೂ ಸುರಕ್ಷಿತವಾಗಿಲ್ಲ. ಆಪ್ ಅನ್ನು ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ (Install). ಆಗಾಗ ಬ್ಯಾಕಪ್ ಮಾಡಿ.",
    storageUsed: "{used} ಬಳಕೆಯಲ್ಲಿದೆ",
    version: "ಆಪ್ ಆವೃತ್ತಿ",

    errorGeneric: "ಏನೋ ತಪ್ಪಾಗಿದೆ: {error}",
    tapToClose: "ಮುಚ್ಚಲು ಒತ್ತಿ",
  },
};

// The categories a brand-new cookbook starts with. She can rename them.
export const DEFAULT_CATEGORIES = [
  "Breakfast · ತಿಂಡಿ",
  "Rice · ಅನ್ನ",
  "Curries · ಸಾರು, ಪಲ್ಯ",
  "Sweets · ಸಿಹಿ",
  "Festival foods · ಹಬ್ಬದ ಅಡುಗೆ",
  "Pickles · ಉಪ್ಪಿನಕಾಯಿ",
  "Snacks · ಕುರುಕಲು ತಿಂಡಿ",
  "Drinks · ಪಾನೀಯ",
];
