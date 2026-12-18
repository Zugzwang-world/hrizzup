# Stitched borders
Fabric patches with a running-stitch border, in felt, denim, quilt and cross-stitch sampler versions.

## What it is
A box that looks like a sewn patch: a textured fabric colour with a row of stitches set in from the edge. The stitches are hard-stop gradients, so their length, gap and thickness are tokens. The sampler variant uses little crossed threads instead.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-border-stitched` - the patch (felt by default); holds the tokens
- `::before` - the stitch ring; `--quilt::after` adds a dotted inner line
- `--denim`, `--quilt`, `--sampler` - fabric variants
- `__title`, `__text` - content
- `__table` - demo wrapper only

## Customise
| Token | Controls |
|---|---|
| `--ik-fabric` | cloth colour |
| `--ik-texture` | background layers for the weave or felt dots |
| `--ik-thread` | stitch colour |
| `--ik-inset` | distance of the stitches from the edge |
| `--ik-stitch`, `--ik-skip` | stitch length and gap |
| `--ik-weight` | thread thickness |
| `--ik-text`, `--ik-title` | text colours |
| `--ik-radius` | corner rounding of the patch |
| `--ik-font` | font stack |

Slots: the title and the text.

## Behaviour
CSS only, no motion.

## Accessibility
The stitches are a decorative pseudo-element and do not intercept clicks. Text contrast is at least 4.5:1 on each fabric.

## Remix ideas
- A baseball-jersey chenille patch with a felt letter.
- Plaid flannel with white zigzag stitching for a camping log.
- Embroidered hoop (circular) with a floral wreath of satin stitches.
