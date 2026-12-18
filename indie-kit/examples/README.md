# Example pages

Three whole pages, each made by `tools/assemble.mjs` from nine library components and nothing else. Run the commands from the repository root. Each page is one self-contained HTML file: open it straight from disk.

## retro-home.html: a web1 / 90s personal home

Navigation `navigation/directory-listing-sidebar`, header `text-effects/ascii-art-banner`, content `content/link-directory-categorized` and `content/changelog-update-log`, social `social/guestbook-classic` and `social/webring-nav-bar`, toy `toys/guess-the-number`, decoration `decorations/buttons-88x31-set`, footer `content/footer-credits-disclaimer`.

```
node tools/assemble.mjs --out examples/retro-home.html --title "Retro home" navigation/directory-listing-sidebar text-effects/ascii-art-banner content/link-directory-categorized content/changelog-update-log social/guestbook-classic social/webring-nav-bar toys/guess-the-number decorations/buttons-88x31-set content/footer-credits-disclaimer
```

## pastel-diary.html: a soft kawaii diary

Navigation `navigation/sidebar-link-boxes`, header `decorations/cloud-header`, content `content/about-me-card`, `layouts/diary-journal-page` and `content/fave-list-icons`, social `social/webring-badge-widget`, toy `toys/memory-match`, widget `widgets/heart-digit-emotes`, footer `decorations/flower-garden-footer`.

```
node tools/assemble.mjs --out examples/pastel-diary.html --title "Pastel diary" navigation/sidebar-link-boxes decorations/cloud-header content/about-me-card layouts/diary-journal-page content/fave-list-icons social/webring-badge-widget toys/memory-match widgets/heart-digit-emotes decorations/flower-garden-footer
```

## dark-terminal.html: a dark terminal / night-sky page

Navigation `navigation/breadcrumb-trail`, header `text-effects/terminal-caret-prompt`, content `content/terminal-output-block` and `content/blog-post-list`, widget `widgets/moon-phase`, social `social/poll-vote-widget`, toy `toys/moo-name-generator-cowsay`, decoration `decorations/constellation-lines`, footer `social/follow-rss-view-source`.

```
node tools/assemble.mjs --out examples/dark-terminal.html --title "Dark terminal" navigation/breadcrumb-trail text-effects/terminal-caret-prompt content/terminal-output-block content/blog-post-list widgets/moon-phase social/poll-vote-widget toys/moo-name-generator-cowsay decorations/constellation-lines social/follow-rss-view-source
```

## Test results (Chromium, 1100x800 and 360x740)

No page errors, no console errors, no duplicated ids, no unscoped selectors, and no sideways scroll on any page at either width. Known rough edges: `layouts/diary-journal-page` keeps `min-height: 100vh` on its root, so it leaves a tall empty band under it when used as one block among others; at 360px `toys/memory-match` is wider than its section on the inside (its own overflow is clipped, so the page itself does not scroll sideways). Each component also keeps its own palette, so the pages read as a scrapbook of styles rather than one theme until the `--ik-*` tokens are set to a shared palette.
