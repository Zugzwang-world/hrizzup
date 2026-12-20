/**
 * The addresses a page's forms name (docs/design/identity-machine.md, section 11.3, rule 12): the page itself, its Markdown text
 * and the API's read of it. Each begins with the site's origin (`siteOrigin()`, never the request's), so a form's copy is the same
 * for everyone. A username is `[a-z0-9_]` and a link `[a-z0-9-]`, so nothing here needs escaping.
 */

/** `{origin}/{username}` for the main view, `{origin}/{username}/{link}` for any other. */
export function pageAddress(origin: string, username: string, link: string | null): string {
  return link === null ? `${origin}/${username}` : `${origin}/${username}/${link}`;
}

/** The Markdown text of a view: its page's address plus `.md`. */
export function textAddress(origin: string, username: string, link: string | null): string {
  return `${pageAddress(origin, username, link)}.md`;
}

/** The API's read of a view: `/api/v1/identity/pages/{username}`, with `?link={link}` for any view but the main one. */
export function apiAddress(origin: string, username: string, link: string | null): string {
  const base = `${origin}/api/v1/identity/pages/${username}`;
  return link === null ? base : `${base}?link=${link}`;
}
