import localFont from 'next/font/local';

/**
 * Instrument Sans, the one typeface of Hrizzup's own screens (weight 400 to 700, width 75 to 100). Next.js preloads it on the
 * routes whose layout or page uses this module, and on no others, so the holding page and people's pages never pay for it.
 */
export const workshopFont = localFont({
  src: './fonts/instrument-sans.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '75% 100%' }],
  variable: '--font-instrument-sans',
  adjustFontFallback: 'Arial',
});
