# Third-party notices

Hrizzup is proprietary software (see [LICENSE](LICENSE)). This file lists open-source code that has been **copied into** this repository, together with the licence notice each one requires us to keep. Packages installed through a package manager keep their own licence files and are not listed here.

## How to add an entry

1. Confirm the licence allows the use **before** copying anything.
2. Keep the original licence file and any copyright headers next to the copied code.
3. Add a section below with: what was copied, the source repository and the exact commit, where it now lives in this repository, the licence name, and the full licence notice text copied from that commit.

---

## Copied code

Manifold's market and perps maths, copied in for the retired markets, left with that code in the reset (19 December 2026); the history keeps its notice.

### The typefaces of people's pages

- **What:** eight typefaces and six handwritings a person's page can be set in, Latin letters only, renamed and otherwise unchanged.
- **From:** the npm packages named below (Fontsource).
- **Where it lives:** `product/web/components/remix/type/*.woff2`, with the licence beside them (`OFL.txt`).
- **Licence:** SIL Open Font License 1.1, its text below.

| File | Typeface | Package | Notice |
| --- | --- | --- | --- |
| `grotesk` | Libre Franklin | `@fontsource-variable/libre-franklin 6.0.1` | Copyright 2020 The Libre Franklin Project Authors (https://github.com/googlefonts/Libre-Franklin) |
| `serif` | Source Serif 4 | `@fontsource-variable/source-serif-4 6.0.1` | Copyright 2014 The Source Serif 4 Project Authors (https://github.com/adobe-fonts/source-serif) |
| `slab` | Aleo | `@fontsource-variable/aleo 6.0.1` | Copyright 2018 The Aleo Project Authors (https://github.com/AlessioLaiso/aleo) |
| `mono` | Red Hat Mono | `@fontsource-variable/red-hat-mono 6.0.0` | Copyright 2024 The Red Hat Project Authors (https://github.com/RedHatOfficial/RedHatFont) |
| `round, round-heavy` | M PLUS Rounded 1c | `@fontsource/m-plus-rounded-1c 6.0.0` | Copyright 2021 The M+ FONTS Project Authors (https://github.com/coz-m/MPLUS_FONTS) |
| `narrow` | Archivo Narrow | `@fontsource-variable/archivo-narrow 6.0.1` | Copyright 2019 The Archivo Narrow Project Authors (https://github.com/Omnibus-Type/ArchivoNarrow) |
| `typewriter, typewriter-heavy` | Courier Prime | `@fontsource/courier-prime 6.0.0` | Copyright 2015 The Courier Prime Project Authors (https://github.com/quoteunquoteapps/CourierPrime). |
| `news, news-heavy` | Libre Caslon Text | `@fontsource/libre-caslon-text 6.0.0` | Copyright 2018 The Libre Caslon Text Project Authors (https://github.com/thundernixon/Libre-Caslon) |
| `hand-annie` | Annie Use Your Telescope | `@fontsource/annie-use-your-telescope 6.0.0` | Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com) |
| `hand-cedar` | Cedarville Cursive | `@fontsource/cedarville-cursive 6.0.0` | Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com) |
| `hand-dawning` | Dawning of a New Day | `@fontsource/dawning-of-a-new-day 6.0.0` | Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com) |
| `hand-nextdoor` | The Girl Next Door | `@fontsource/the-girl-next-door 6.0.0` | Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com) |
| `hand-zeyada` | Zeyada | `@fontsource/zeyada 6.0.0` | Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com) |
| `hand-again` | Just Me Again Down Here | `@fontsource/just-me-again-down-here 6.0.0` | Copyright (c) 2010, Kimberly Geswein (kimberlygeswein.com) |

### The typefaces the camera writes with

- **What:** Noto's emoji and nine of its scripts, unchanged but cut into pieces. The camera that photographs people's pages runs on a machine that knows Latin, Greek and Cyrillic letters only.
- **From:** the packages named below.
- **Where it lives:** in storage, not in this repository; `product/web/lib/photographer/letters.json` names each piece by its SHA-256. No visitor's browser is sent them.
- **Licence:** SIL Open Font License 1.1, its text below.

| File | Typeface | Package | Notice |
| --- | --- | --- | --- |
| `NotoColorEmoji.ttf` | Noto Color Emoji | Ubuntu’s `fonts-noto-color-emoji 2.047` | Copyright 2022 Google Inc. |
| `NotoSansArabic.ttf` | Noto Sans Arabic | `@expo-google-fonts/noto-sans-arabic 0.4.3` | Copyright 2022 The Noto Project Authors (https://github.com/notofonts/arabic) |
| `NotoSansBengali.ttf` | Noto Sans Bengali | `@expo-google-fonts/noto-sans-bengali 0.4.4` | Copyright 2022 The Noto Project Authors (https://github.com/notofonts/bengali) |
| `NotoSansDevanagari.ttf` | Noto Sans Devanagari | `@expo-google-fonts/noto-sans-devanagari 0.4.2` | Copyright 2022 The Noto Project Authors (https://github.com/notofonts/devanagari) |
| `NotoSansHebrew.ttf` | Noto Sans Hebrew | `@expo-google-fonts/noto-sans-hebrew 0.4.1` | Copyright 2022 The Noto Project Authors (https://github.com/notofonts/hebrew) |
| `NotoSansJP.ttf` | Noto Sans JP | `@expo-google-fonts/noto-sans-jp 0.4.4` | Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source' |
| `NotoSansKR.ttf` | Noto Sans KR | `@expo-google-fonts/noto-sans-kr 0.4.4` | Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source' |
| `NotoSansSC.ttf` | Noto Sans SC | `@expo-google-fonts/noto-sans-sc 0.4.4` | Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source' |
| `NotoSansTamil.ttf` | Noto Sans Tamil | `@expo-google-fonts/noto-sans-tamil 0.4.3` | Copyright 2022 The Noto Project Authors (https://github.com/notofonts/tamil) |
| `NotoSansThai.ttf` | Noto Sans Thai | `@expo-google-fonts/noto-sans-thai 0.4.2` | Copyright 2022 The Noto Project Authors (https://github.com/notofonts/thai) |

### The letters titles are made of

- **What:** the outlines of twelve typefaces, Latin letters only, as data (`product/packages/letters/scripts/sets.py` makes them and names each source file by its SHA-256). They carry names of ours, not the typefaces'.
- **From:** [github.com/google/fonts](https://github.com/google/fonts), folder `ofl`.
- **Where it lives:** `product/packages/letters/src/sets/*.json`, with the licence beside them (`OFL.txt`).
- **Licence:** SIL Open Font License 1.1, its text below.

| File | Typeface | Notice |
| --- | --- | --- |
| `black` | Pirata One | Copyright (c) 2012, Rodrigo Fuenzalida, Nicolas Massi (www.taip.com.ar / abc.taip.com.ar), with Reserved Font Name 'Pirata' |
| `brush` | Knewave | Copyright (c) 2011 by Tyler Finck. All rights reserved. |
| `bubble` | Cherry Bomb One | Copyright 2019 The Cherry Bomb Project Authors (https://github.com/satsuyako/CherryBomb) |
| `emblem` | Sonsie One | Copyright (c) 2011, Sorkin Type Co (www.sorkintype.com) with Reserved Font Name "Sonsie One". |
| `fat` | Rammetto One | Copyright 2011 The Rammetto Project Authors (https://github.com/googlefonts/RammettoFont), with Reserved Font Name Rammetto. |
| `grand` | Chonburi | Copyright (c) 2015, Cadson Demak (info@cadsondemak.com) |
| `pixel` | Press Start 2P | Copyright 2012 The Press Start 2P Project Authors (cody@zone38.net), with Reserved Font Name "Press Start 2P" |
| `poster` | League Gothic | Copyright 2020 The League Gothic Project Authors (https://github.com/theleagueof/league-gothic) |
| `script` | Yesteryear | Copyright (c) 2011 by Brian J. Bonislawsky DBA Astigmatic (AOETI) (astigma@astigmatic.com), with Reserved Font Name "Yesteryear" |
| `stencil` | Saira Stencil One | Copyright 2019 The Saira Stencil Project Authors (https://github.com/Omnibus-Type/Saira) |
| `street` | Shrikhand | Copyright (c) 2015 Jonny Pinhorn (jonpinhorn.typedesign@gmail.com) |
| `toy` | Titan One | Copyright (c) 2011 Rodrigo Fuenzalida (hello@rfuenzalida.com), with Reserved Font Name "Titan One" |

### Instrument Sans

- **What:** the variable typeface of Hrizzup's own screens (weight and width axes, Latin letters), one file: `instrument-sans-latin-standard-normal.woff2`, renamed and otherwise unchanged.
- **From:** the npm package `@fontsource-variable/instrument-sans` 5.3.1, which packs [github.com/Instrument/instrument-sans](https://github.com/Instrument/instrument-sans).
- **Where it lives:** `product/web/components/ui/fonts/instrument-sans.woff2`, with its licence beside it (`OFL.txt`).
- **Licence:** SIL Open Font License 1.1.

```
Copyright 2022 The Instrument Sans Project Authors (https://github.com/Instrument/instrument-sans) InstrumentSans-Italic[wdth,wght].ttf: Copyright 2022 The Instrument Sans Project Authors (https://github.com/Instrument/instrument-sans)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```
