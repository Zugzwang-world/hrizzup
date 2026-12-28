import type { Viewport } from 'next';
import { workshopFont } from './font.ts';

/**
 * The ground every one of Hrizzup's own screens stands on: dark, calm, one typeface (the values are in app/globals.css, under
 * `.workshop`). A route's layout wraps its pages in it. People's own pages never use it: they bring their own look.
 */
export function Screen({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`workshop ${workshopFont.variable}${className ? ` ${className}` : ''}`}>
      {children}
    </div>
  );
}

/** The browser's own bar takes the ground's colour. A layout that uses `Screen` exports this as its `viewport`. */
export const screenViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#121211',
  colorScheme: 'dark',
};
