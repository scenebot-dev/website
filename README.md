# Scenebot website

A static site: `index.html`, `styles.css`, `script.js` and `assets/`. No build step and nothing loaded from other
servers (the fonts are in `assets/fonts`).

## See it

Serve the folder over HTTP (opened as a file, the browser refuses the fonts):

```bash
npx serve .
```

## Publish it

Upload the folder as it is to any static host (GitHub Pages, Cloudflare Pages, Netlify, a bucket).

## Pages

`index.html` is written by hand. The pages for each use and each part of the app, the privacy and terms pages, the
404 page and `llms.txt` are written by `build.mjs`, which also puts the same head, menu and footer on the home page.
After changing a text, the menu or the settings below, run:

```bash
node build.mjs
```

## Before it goes public

Three settings at the top of `build.mjs`:

- `SITE`: the address of the site. With it every page gets its canonical address and absolute pictures for sharing,
  and `sitemap.xml` and `robots.txt` are written. Then add the site to Google Search Console and Bing Webmaster
  Tools and hand them the sitemap.
- `OWNER`: who publishes Scenebot, an address, a contact email and the law that applies. Until then `privacy.html`
  and `terms.html` are drafts, with what is missing marked in yellow. Have a lawyer read them.
- `ANALYTICS`: empty, so nothing is counted. `umami`, `plausible` or `cloudflare` with its id puts that counter on
  every page; all three work without cookies, so no consent banner is needed, and the privacy page says which one is
  used. Clicks on the download link are counted as a "Download" event (Umami and Plausible).

The app's own repository is private, so the installers are published as releases of this repository, and the
download buttons and the feedback link point here. Serve `404.html` for addresses that do not exist (most static hosts
do it by themselves).

## What is in the pictures

- `assets/demo.mp4` is the video in the hero. Scenebot made it itself with `--demo`, from the steps in
  `assets/demo.json`, of a made-up app (`demo-source/app.html`). `demo-source/make-demo.mjs` is the script that
  served that page, ran Scenebot and took the editor's screenshots; it expects the Scenebot repository beside this
  folder and writes into `assets/`.
- `assets/shots/*.webp` are made from the PNGs in `demo-source/shots` (their sizes are read from those). `app-*` are screenshots of the real editor on that recording. `web-scripts` is the Web scripts view of the app in a throwaway profile with two made-up scripts. `assets/promo.mp4` is made by `demo-source/make-promo.mjs` (four scenes from `--demo`, joined with ffmpeg; `demo-source/chat.html` is its made-up chat). `frames` is made by `demo-source/make-frames.mjs`: the same made-up app recorded in a window frame and on a phone.
- `assets/shots/reel.png` and `share.png` show stock footage from Pexels (free to use under the Pexels licence);
  the title, the episode and the transcript in them are made up.
- `assets/icon.png` is Scenebot's own icon.
- Fonts: Bricolage Grotesque and Instrument Sans, both under the SIL Open Font License (texts beside the files).

## Search engines

Google Search Console has the domain (verified by a TXT record at the DNS) and the sitemap. `48dc10ffeb4b9822dfc07dbb76d5b46f.txt` is the
site's IndexNow key: after changing pages, tell Bing, Yandex and the others with a POST to
`https://api.indexnow.org/indexnow` listing the addresses of `sitemap.xml`.

## Blog and comparisons

`posts.mjs` holds the blog posts and the pages that compare Scenebot with another recorder (`scenebot-vs-*.html`); `blog.html` lists them. What a comparison says about the other product was read on that product's own site on the day in `READ`, and each page links to where: read those pages again before changing a row, and never write about another product from memory.

## Tutorials

`tutorials.mjs` holds the tutorials as data (one page per task); `build.mjs` turns each into a page and makes
`tutorials.html`, the list of them. They are written from the app's own labels: when a label changes in the app,
change it here. The four layouts of the webcam are drawn as SVG by `layouts()`, not screenshots.
