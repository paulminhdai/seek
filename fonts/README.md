# fonts/

Drop these `.woff2` files here to enable the self-hosted Space Grotesk + DM Sans fonts in `templates/resume-template.html`. Without them the PDF falls back to the system sans-serif (still readable, just less branded).

| File | Where to get it |
|---|---|
| `space-grotesk-latin.woff2` | https://fonts.google.com/specimen/Space+Grotesk → download → extract latin .woff2 |
| `dm-sans-latin.woff2` | https://fonts.google.com/specimen/DM+Sans → download → extract latin .woff2 |

Easiest path: use [`fontsource`](https://fontsource.org/) — `npm install @fontsource/space-grotesk @fontsource/dm-sans` and copy the latin `.woff2` files from `node_modules/@fontsource/{space-grotesk,dm-sans}/files/` into this folder.
