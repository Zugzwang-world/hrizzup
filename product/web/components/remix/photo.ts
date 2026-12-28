import { coloursIn, type Five } from '@hrizzup/remix';

const SIDE = 28;
const known = new Map<string, Promise<Five | null>>();

async function look(url: string): Promise<Five | null> {
  try {
    const image = new Image();
    // our own pictures say they may be read; one that doesn't is no reason to show an error
    image.crossOrigin = 'anonymous';
    image.src = url;
    await image.decode();
    const by = SIDE / Math.max(image.naturalWidth, image.naturalHeight, 1);
    const sheet = document.createElement('canvas');
    sheet.width = Math.max(1, Math.round(image.naturalWidth * by));
    sheet.height = Math.max(1, Math.round(image.naturalHeight * by));
    const pen = sheet.getContext('2d', { willReadFrequently: true });
    if (!pen) return null;
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(image, 0, 0, sheet.width, sheet.height);
    return coloursIn(pen.getImageData(0, 0, sheet.width, sheet.height).data);
  } catch {
    return null;
  }
}

/** The five colours of a picture, worked out in the browser once. Its smallest print is enough for that. */
export function coloursOfPicture(url: string): Promise<Five | null> {
  const found = known.get(url) ?? look(url);
  known.set(url, found);
  // what couldn't be read just now may be there the next time
  found.then((five) => five ?? known.delete(url));
  return found;
}
