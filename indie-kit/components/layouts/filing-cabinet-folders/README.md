# Filing cabinet folders
A steel drawer of manila folders whose staggered tabs switch between Mysteries, Suspects, Gardening and Mail.

## What it is
A homepage that is a drawer in a filing cabinet. A nameplate sits above; manila tabs poke up along the back of the drawer; the open folder shows a typed sheet with a red or green stamp. The steel drawer front with its label and handle closes the scene.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-filing-cabinet-folders` - scene
- `__top`, `__plate`, `__slot`, `__title`, `__sub` - nameplate
- `__drawer` - the steel box
- `__tabs`, `__tab`, `--1`..`--4` - folder tabs
- `__folder`, `__panel` - open folder and sheet
- `__stamp`, `__clip`, `__list`, `__note` (tilted sticky note in a hand font) - sheet details
- `__front`, `__label`, `__handle` - drawer front

## Customise
| Token | Controls |
|---|---|
| `--ik-steel` | metal colour |
| `--ik-steel-dark` | metal shadow |
| `--ik-steel-light` | metal highlight |
| `--ik-manila` | folder colour |
| `--ik-manila-dark` | back-folder colour |
| `--ik-ink` | main text colour |
| `--ik-stamp` | stamp ink colour |
| `--ik-font` | main font stack |
| `--ik-font-head` | heading font stack |
| `--ik-font-hand` | sticky-note handwriting font |
| `--ik-note` | sticky-note paper |

Slots: drawer plate title; tab names; folder contents; stamp words.

## Behaviour
Clicking a tab (or arrow keys) shows that folder's sheet and hides the rest. Nothing is stored.

## Accessibility
Tabs follow the tabs pattern with roving tabindex and arrow, Home and End keys; panels are role tabpanel; reduced motion removes the slide.

## Remix ideas
- Library card catalogue drawer with index cards.
- Spy agency dossiers with CONFIDENTIAL stamps and redactions.
- Pastel recipe box with divider tabs.
