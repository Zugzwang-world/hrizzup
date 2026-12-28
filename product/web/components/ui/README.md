# The parts of Hrizzup's own screens

Every screen of ours is built from these: the front, `/start`, the studio, the marketplace, messages, publishing. All of them, in every state, are on `/sandbox/ui`. How they look is changed here and in `app/globals.css` (`.workshop`), nowhere else.

- **A route's layout wraps its pages in `<Screen>`** (`screen.tsx`) and exports `screenViewport` as its `viewport`. It puts `<Toasts />` in once.
- **Import each part from its own file** (`@/components/ui/button.tsx`). There is no barrel file, so a page loads only what it uses.
- **Never style a part from outside.** `className` is for where it stands (a margin, an order).
- For your own layout, Tailwind knows the values by name: `bg-floor`, `bg-bench`, `bg-tray`, `border-line`, `border-edge`, `text-ink`, `text-soft`, `text-faint`, `text-new`, `text-stop`, `text-good`, `bg-paper`, and the six sizes `text-print`, `text-label`, `text-read`, `text-drawer`, `text-screen`, `text-front`. Distances: 4, 8, 12, 16, 24, 32, 48, 72, 112 px (`p-[24px]`). The window's side is `var(--side)`.

| Part                      | File                         | Worth knowing                                                                                                                   |
| ------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                  | `button.tsx`                 | `kind`: `main` (once on a screen), `plain`, `quiet`, `stop`. `wait`, `icon`, `full`, `href`                                     |
| `IconButton`              | `button.tsx`                 | `label` always; `word` shows it under the icon; `mark="3 new"` puts a dot on it                                                 |
| `Icon`                    | `icons.tsx`                  | `<Icon name="undo" />`                                                                                                          |
| `Field`, `TextArea`       | `field.tsx`, `text-area.tsx` | `help`, `wrong`, `big` for the one question of a screen, `before` for an address                                                |
| `Pick`                    | `pick.tsx`                   | One or `many` answers to tap, with or without pictures                                                                          |
| `Switch`                  | `switch.tsx`                 | Works at once, nothing to save                                                                                                  |
| `Slider`                  | `slider.tsx`                 | `low` and `high` are words; `onDone` once at the end                                                                            |
| `Tabs`                    | `tabs.tsx`                   |                                                                                                                                 |
| `Drawer`                  | `drawer.tsx`                 | `tall`: `fit`, `half`, `full`. `beside` keeps the page behind it alive. `data-first` on a field that should be ready to type in |
| `Dialog`                  | `dialog.tsx`                 | Only for throwing away and handing over                                                                                         |
| `toast()`, `Toasts`       | `toast.ts`, `toasts.tsx`     | `toast({ says: 'Off the page.', act: { says: 'Undo', do } })`                                                                   |
| `Tip`                     | `tip.tsx`                    | Shown until understood, then never again; `forgetTip(id)` when somebody has just done it                                        |
| `Tag`                     | `tag.tsx`                    | `onRemove`: what is remembered can be crossed out                                                                               |
| `Empty`, `Wait`, `Failed` | `states.tsx`                 |                                                                                                                                 |
| `Offline`                 | `offline.tsx`                | A thin line at the top                                                                                                          |
| `Qr`                      | `qr.tsx`                     | Works on the server                                                                                                             |
| `TopBar`                  | `top-bar.tsx`                | The word and at most three ways on                                                                                              |
