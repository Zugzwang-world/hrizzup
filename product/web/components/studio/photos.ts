import { type FileFacts, newId } from '@hrizzup/page';

/**
 * A photo from the phone to the page. It stands there at once from the phone's own memory, already upright and no larger than it will
 * ever be shown; its way to us happens behind it.
 */
const LONGEST = 2000;

export type Ready = { facts: FileFacts; blob: Blob };

const SOUND = /^audio\//;
const PICTURE = /^image\//;

export const isPicture = (file: File) =>
  PICTURE.test(file.type) || /\.(heic|heif|jpe?g|png|webp|gif|avif)$/i.test(file.name);
export const isSound = (file: File) => SOUND.test(file.type);

async function decode(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // Some browsers open in a picture what they can't open in memory (an iPhone's own format in Safari).
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

const sides = (image: ImageBitmap | HTMLImageElement) =>
  'naturalWidth' in image
    ? { wide: image.naturalWidth, tall: image.naturalHeight }
    : { wide: image.width, tall: image.height };

function paint(image: ImageBitmap | HTMLImageElement, wide: number, tall: number) {
  const sheet = document.createElement('canvas');
  sheet.width = Math.max(1, Math.round(wide));
  sheet.height = Math.max(1, Math.round(tall));
  const context = sheet.getContext('2d');
  if (!context) throw new Error('This browser draws nothing');
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, sheet.width, sheet.height);
  return { sheet, context };
}

const toBlob = (sheet: HTMLCanvasElement, sort: string, quality: number) =>
  new Promise<Blob>((done, no) =>
    sheet.toBlob(
      (blob) => (blob ? done(blob) : no(new Error('No picture came out'))),
      sort,
      quality,
    ),
  );

/** Whether anything of a small print is see-through: then it stays a PNG. */
function seeThrough(context: CanvasRenderingContext2D, wide: number, tall: number): boolean {
  const { data } = context.getImageData(0, 0, wide, tall);
  for (let at = 3; at < data.length; at += 4) if ((data[at] ?? 255) < 250) return true;
  return false;
}

export async function ready(file: File): Promise<Ready> {
  if (isSound(file)) {
    return {
      facts: { id: newId('file'), sort: 'sound', bytes: file.size, url: URL.createObjectURL(file) },
      blob: file,
    };
  }
  const image = await decode(file);
  const { wide, tall } = sides(image);
  const by = Math.min(1, LONGEST / Math.max(wide, tall));
  const tiny = 24 / Math.max(wide, tall);
  const print = paint(image, wide * tiny, tall * tiny);
  const clear =
    file.type !== 'image/jpeg' && seeThrough(print.context, print.sheet.width, print.sheet.height);
  const { sheet } = paint(image, wide * by, tall * by);
  const blob = await toBlob(sheet, clear ? 'image/png' : 'image/jpeg', 0.9);
  if ('close' in image) image.close();
  return {
    facts: {
      id: newId('file'),
      sort: 'picture',
      wide: sheet.width,
      tall: sheet.height,
      small: print.sheet.toDataURL(clear ? 'image/png' : 'image/jpeg', 0.6),
      bytes: blob.size,
      url: URL.createObjectURL(blob),
    },
    blob,
  };
}
