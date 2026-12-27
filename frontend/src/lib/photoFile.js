import exifr from 'exifr';

const FULL = 1600; // longest side in pixels
const THUMB = 400;

// "2026:12:25 18:04:10" (how cameras write it) -> "2026-12-25T18:04:10"
export function exifDate(raw) {
  const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/.exec(raw || '');
  return m && m[1] !== '0000' ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}` : null;
}

async function resize(bitmap, longest) {
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
  if (!blob) throw new Error('Could not process this photo');
  return { blob, width: canvas.width, height: canvas.height };
}

// Reads the date a photo was taken, then makes a smaller copy and a thumbnail.
// The copies carry no camera data, so a photo's GPS position is never uploaded.
export async function preparePhoto(file) {
  // The file's own "modified" date is not used: for saved or shared photos it is the download date.
  const exif = await exifr.parse(file, { pick: ['DateTimeOriginal', 'CreateDate'], reviveValues: false }).catch(() => null);
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const full = await resize(bitmap, FULL);
    const thumb = await resize(bitmap, THUMB);
    return { full: full.blob, thumb: thumb.blob, width: full.width, height: full.height, takenAt: exifDate(exif?.DateTimeOriginal || exif?.CreateDate) };
  } finally {
    bitmap.close();
  }
}
