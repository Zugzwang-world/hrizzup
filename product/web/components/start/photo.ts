import type { Photo } from './way.ts';

/** The longest side a photo keeps while somebody is coming in. Enough for a page on a laptop, small enough to survive a closed tab. */
const LONGEST = 1600;

/**
 * Makes a photo small enough to keep on this device, upright, without the place and the time a camera writes into it: only its
 * colours are drawn again. Throws when this browser can't read the file.
 */
export async function readPhoto(file: Blob): Promise<Photo> {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const part = Math.min(1, LONGEST / Math.max(picture.width, picture.height));
  const wide = Math.max(1, Math.round(picture.width * part));
  const tall = Math.max(1, Math.round(picture.height * part));
  const canvas = document.createElement('canvas');
  canvas.width = wide;
  canvas.height = tall;
  const pen = canvas.getContext('2d');
  pen?.drawImage(picture, 0, 0, wide, tall);
  picture.close();
  // WebP keeps a see-through ground; a browser that can't write it (Safari) answers with a PNG, which is far too large for a photo.
  let url = canvas.toDataURL('image/webp', 0.82);
  if (!url.startsWith('data:image/webp')) {
    // A JPEG has no see-through ground and would make it black: a drawing or a sign stands on white.
    if (pen) {
      pen.globalCompositeOperation = 'destination-over';
      pen.fillStyle = '#fff';
      pen.fillRect(0, 0, wide, tall);
    }
    url = canvas.toDataURL('image/jpeg', 0.84);
  }
  return { url, wide, tall, bytes: Math.round((url.length * 3) / 4) };
}
