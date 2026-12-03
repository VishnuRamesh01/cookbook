// Photo handling: shrink and compress every photo on the phone before saving.
// Re-drawing the photo also removes hidden data such as GPS location.

import { addPhoto, getPhoto } from './db.js';

const SIZES = {
  final: { max: 2000, quality: 0.85 }, // finished dish: big enough to print in the book
  normal: { max: 1280, quality: 0.8 }, // ingredient and step photos
  thumb: { max: 360, quality: 0.72 },  // small picture for the recipe list
};

async function loadImage(file) {
  // createImageBitmap turns the photo the right way up (using its EXIF data).
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // Fallback for unusual formats: let an <img> decode it.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function drawScaled(img, max) {
  const w = img.width, h = img.height;
  const scale = Math.min(1, max / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; // transparent images (e.g. PNG) get a white background
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

const toJpeg = (canvas, quality) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not compress photo'))), 'image/jpeg', quality));

/**
 * Compress a photo file and save it. kind = 'final' or 'normal'.
 * Returns the new photo's id.
 */
export async function savePhotoFile(file, kind = 'normal') {
  const img = await loadImage(file);
  const spec = SIZES[kind] || SIZES.normal;
  const big = drawScaled(img, spec.max);
  const blob = await toJpeg(big, spec.quality);
  const thumb = kind === 'final' ? await toJpeg(drawScaled(big, SIZES.thumb.max), SIZES.thumb.quality) : null;
  if (img.close) img.close();
  return addPhoto({ blob, thumb, width: big.width, height: big.height });
}

// ---- showing photos on screen ----
// Photos are turned into temporary on-screen addresses. Thumbnails are kept
// for the whole session; full photos are released when the screen changes.
const thumbUrls = new Map();
const screenUrls = new Map();

export async function photoUrl(id, { thumb = false } = {}) {
  if (!id) return null;
  const cache = thumb ? thumbUrls : screenUrls;
  if (cache.has(id)) return cache.get(id);
  const p = await getPhoto(id);
  if (!p) return null;
  const url = URL.createObjectURL(thumb && p.thumb ? p.thumb : p.blob);
  cache.set(id, url);
  return url;
}

export function releaseScreenPhotos() {
  for (const url of screenUrls.values()) URL.revokeObjectURL(url);
  screenUrls.clear();
}

export function forgetThumb(id) {
  const url = thumbUrls.get(id);
  if (url) URL.revokeObjectURL(url);
  thumbUrls.delete(id);
}

// Opens the phone's camera or gallery. Resolves with a File, or null if cancelled.
export function pickPhoto({ camera }) {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (camera) input.capture = 'environment';
    input.addEventListener('change', () => resolve(input.files[0] || null), { once: true });
    input.addEventListener('cancel', () => resolve(null), { once: true });
    input.click();
  });
}
