/** The studio's screens, each with the page it is about: somebody can have several, and two of them open beside each other. */
export const studioAt = (
  page: string,
  screen: '' | `/${string}` = '',
  more: Readonly<Record<string, string>> = {},
) => `/studio${screen}?${new URLSearchParams({ page, ...more })}`;

/** Whether a gift's code and the one for people somebody meets can be printed: that comes with their own calls. */
export const PRINTS_CODES: boolean = false;
