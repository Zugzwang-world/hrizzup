# Forum smilies set
Twelve round yellow smileys drawn only in CSS, as a forum-style picker that inserts text codes into a reply box.

## What it is
The emoticon panel next to every old forum reply box. Faces are built from one rounded element with gradient eyes and a bordered mouth; no images and no emoji characters. Clicking one adds its text code (`:)`, `;)`, `<3`) to a textarea.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-forum-smilies-set` - one smiley button (root); the modifier picks the face: `--smile`, `--grin`, `--wink`, `--tongue`, `--cool`, `--blush`, `--surprised`, `--sad`, `--cry`, `--angry`, `--sleepy`, `--love`
- `__face` - the round yellow head with its gloss
- `__eyes` - eyes, brows and tears, painted as background gradients
- `__mouth` - a bordered curve (or a filled shape)
- `__code` - the text code under the face
- attributes: `data-ik-code` (text inserted) and `data-ik-target` (selector of the textarea)

## Customise
| Token | Controls |
|---|---|
| `--ik-size` | face size |
| `--ik-face-light`, `--ik-face`, `--ik-face-dark`, `--ik-line` | the yellow and its outline |
| `--ik-feature` | eyes and mouth colour |
| `--ik-tear`, `--ik-blush` | tear and cheek colours |
| `--ik-tile`, `--ik-tile-edge` | picker tile |
| `--ik-font` | code label font |
| `--ik-pop-time` | hover pop |

Slots: each smiley's code, the target selector.

## Behaviour
Clicking inserts the code at the caret (or the end) with a space before it when needed and puts the cursor after it. Hover tilts the face. Crying and sleepy faces have a slow looping detail. Nothing is stored. Reduced motion stops all of it.

## Accessibility
Buttons have names like "Insert Wink ;)" and a visible focus ring. The faces and code labels are hidden from assistive tech because the button label already says it.

## Remix ideas
- Blue ghost faces for a spooky forum.
- Pixel 16x16 faces with a limited palette.
- Cat faces with ears and whiskers for a kawaii chatroom.
