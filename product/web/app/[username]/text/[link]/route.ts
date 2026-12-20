import { serveText } from '@/lib/identity/text-route.ts';

/**
 * One of a page's other views as Markdown, behind `hrizzup.com/<username>/<link>.md`: the same ISR route handler as the main view's
 * (`app/[username]/text/route.ts`), with the same settings and the same code (`lib/identity/text-route.ts`).
 */
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string; link: string }> },
) {
  const { username, link } = await params;
  return serveText(username, link);
}
