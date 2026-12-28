/** One part of the guide at `/connect`: one AI, its ways in, each at most six steps. */
export type GuidePart = {
  id: 'claude' | 'chatgpt' | 'openrouter' | 'own';
  name: string;
  /** What it takes, in one line. */
  says: string;
  ways: readonly GuideWay[];
  /** The day the steps were read on the maker's own page. */
  checked: string;
  from: string;
};
export type GuideWay = {
  title?: string;
  steps: readonly GuideStep[];
  /** What to do when their screen looks different. */
  different?: readonly string[];
};
export type GuideStep = {
  do: string;
  /** What somebody sees then, so that they know it worked. */
  sees?: string;
  /** The words on the button to press, drawn small beside it. */
  press?: string;
  open?: keyof typeof places;
  copy?: 'address' | 'lm-studio';
  /** It comes once the AI knows our address. In the studio the page says this part itself. */
  after?: true;
};

/** Our door for any AI that speaks the protocol. */
export const door = (origin: string) => `${origin}/api/v1/connect`;

export const places = {
  'claude-form': (origin: string) =>
    `https://claude.ai/customize/connectors?${new URLSearchParams({
      modal: 'add-custom-connector',
      connectorName: 'Hrizzup',
      connectorUrl: door(origin),
    })}`,
  'chatgpt-plugins': () => 'https://chatgpt.com/plugins',
} as const;

export const copies = {
  address: door,
  'lm-studio': (origin: string) => `"hrizzup": {\n  "url": "${door(origin)}"\n}`,
} as const;
