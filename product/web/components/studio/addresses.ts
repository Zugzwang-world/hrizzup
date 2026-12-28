/** The studio's screens, each with the page it is about: somebody can have several, and two of them open beside each other. */
export const studioAt = (
  page: string,
  screen: '' | `/${string}` = '',
  more: Readonly<Record<string, string>> = {},
) => `/studio${screen}?${new URLSearchParams({ page, ...more })}`;

/** Whether there is a screen to print from yet. Until then nothing leads to it. */
export const PRINTS: boolean = false;
