// Writes the pages of the site that share one shape (a page per use and per part of the app) and puts the same bar
// and footer on the home page. Run it after changing anything here: `node build.mjs`. What it writes is plain HTML;
// the site still needs no build step to be served.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { tutorials } from './tutorials.mjs'
import { posts } from './posts.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const esc = (s) => s.split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;')

// ---- What only the owner knows. Fill these in before the site goes public, then run this file again. ----
// The address the site is served at, without a slash at its end ('https://example.com'). With it, every page gets
// its canonical address and absolute pictures for sharing, and sitemap.xml and robots.txt are written.
const SITE = 'https://scenebot.dev'
// Visits are counted only when a provider is named here. All three count without cookies, so no consent banner is
// needed: 'umami' (id: the website id), 'plausible' (id: the domain), 'cloudflare' (id: the token).
const ANALYTICS = { provider: 'umami', id: 'f7b0e318-70bd-424d-a22c-73d31cc3fffa', src: '' }
// Who answers for the site and the app, for the privacy and terms pages.
const OWNER = { name: '', address: '', email: '', law: '' }
const UPDATED = '7 December 2026'

const address = (path) => (SITE ? SITE + '/' + (path === 'index.html' ? '' : path) : path)
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data)}</script>`
const counter = () => {
  const { provider, id, src } = ANALYTICS
  if (!provider || !id) return ''
  if (provider === 'umami') return `<script defer src="${src || 'https://cloud.umami.is/script.js'}" data-website-id="${esc(id)}"${SITE ? ` data-domains="${new URL(SITE).hostname},www.${new URL(SITE).hostname}"` : ''}></script>`
  if (provider === 'plausible') return `<script defer src="${src || 'https://plausible.io/js/script.outbound-links.js'}" data-domain="${esc(id)}"></script>`
  if (provider === 'cloudflare') return `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${esc(id)}"}'></script>`
  throw new Error('unknown analytics provider: ' + provider)
}

// The size of a screenshot, read from the PNG it was made from (demo-source/shots), so the page keeps its place
// while the picture loads.
const sizeOf = (name) => {
  const png = readFileSync(join(here, 'demo-source', 'shots', name + '.png'))
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
}
const shot = (name, alt, eager) => {
  const { width, height } = sizeOf(name)
  return `<img src="assets/shots/${name}.webp" alt="${esc(alt)}" width="${width}" height="${height}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" />`
}

// Everything in the head of a page: one place, so no page is missing a part of it.
const head = (p) =>
  [
    `<title>${p.title}</title>`,
    p.search ? `<meta name="claude:search" content="${esc(p.search)}" />` : '',
    `<meta name="description" content="${esc(p.description)}" />`,
    SITE ? `<link rel="canonical" href="${address(p.file)}" />` : '',
    `<meta property="og:site_name" content="Scenebot" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    `<meta property="og:type" content="website" />`,
    SITE ? `<meta property="og:url" content="${address(p.file)}" />` : '',
    `<meta property="og:image" content="${SITE ? SITE + '/' : ''}assets/og.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="theme-color" content="#f1f4f9" />`,
    `<link rel="icon" href="assets/icon.png" />`,
    `<link rel="preload" href="assets/fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin />`,
    `<link rel="stylesheet" href="styles.css" />`,
    ...(p.ld ?? []).map(ld),
    counter()
  ]
    .filter(Boolean)
    .join('\n    ')

const crumbs = (p) =>
  SITE
    ? [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Scenebot', item: address('index.html') }, { '@type': 'ListItem', position: 2, name: p.crumb ?? p.h1, item: address(p.file) }] }]
    : []

// The menu: what people come to make, and the parts of the app they make it with.
const MENU = [
  {
    title: 'What you make',
    items: [
      { href: 'product-demos.html', name: 'Product demos', says: 'Your AI agent records your web app and makes the video again when it changes.' },
      { href: 'podcast-video-editor.html', name: 'Interviews and podcasts', says: 'Find the people, follow who you choose, and cut live in director mode.' },
      { href: 'reels.html', name: 'Reels and shorts', says: 'Short vertical clips out of a long video, never cut mid-sentence.' }
    ]
  },
  {
    title: 'The app',
    items: [
      { href: 'screen-recorder.html', name: 'Screen recorder', says: 'A screen or a window, with a camera, that notes where you clicked.' },
      { href: 'video-editor.html', name: 'Video editor', says: 'Auto-zoom, titles, transitions, subtitles and export. The recording is never changed.' },
      { href: 'mcp.html', name: 'AI agents (MCP)', says: 'The tools Claude and other agents get, and what they must ask you first.' }
    ]
  },
  {
    title: 'Learn',
    items: [
      { href: 'tutorials.html', name: 'Tutorials', says: 'Step by step: record, edit, make reels, export and share.' },
      { href: 'tutorial-webcam.html', name: 'Webcam and its layouts', says: 'See yourself while you record, then a circle, a split screen or the whole frame.' },
      { href: 'webhooks.html', name: 'Webhooks', says: 'Start a workflow when a recording, a transcript or an export is ready.' },
      { href: 'blog.html', name: 'Blog', says: 'What is new, how things are made, and how Scenebot compares.' }
    ]
  }
]

const bar = (current) => `<header class="bar" id="bar">
      <a class="brand" href="index.html" aria-label="Scenebot, home">
        <img src="assets/icon.png" alt="" width="28" height="28" />
        <span class="wordmark">Scene<span>bot</span></span>
      </a>
      <nav aria-label="Site">
        <button class="menu-button" id="menuButton" type="button" aria-expanded="false" aria-controls="mega">What it does</button>
        <a href="mcp.html"${current === 'mcp.html' ? ' aria-current="page"' : ''}>Agents</a>
        <a href="index.html#yours">Privacy</a>
      </nav>
      <a class="button small" href="index.html#get">Get Scenebot</a>
      <div class="mega" id="mega">
${MENU.map(
  (group) => `        <div class="mega-group">
          <p class="mega-title">${group.title}</p>
          <ul>
${group.items.map((i) => `            <li><a href="${i.href}"${i.href === current ? ' aria-current="page"' : ''}><strong>${i.name}</strong><span>${i.says}</span></a></li>`).join('\n')}
          </ul>
        </div>`
).join('\n')}
      </div>
    </header>`

const foot = () => `<footer class="foot">
      <div class="foot-top">
        <span class="wordmark">Scene<span>bot</span></span>
        <span>Free software under the AGPL-3.0.</span>
      </div>
      <nav class="foot-links" aria-label="All pages">
${MENU.flatMap((g) => g.items).map((i) => `        <a href="${i.href}">${i.name}</a>`).join('\n')}
        <a href="https://github.com/scenebot-dev/website/issues/new">Send feedback</a>
        <a href="privacy.html">Privacy</a>
        <a href="terms.html">Terms</a>
      </nav>
    </footer>`

const picture = (m) =>
  m.video
    ? `<figure class="plate">
          <video src="assets/${m.video}" poster="assets/${m.poster}" autoplay muted loop playsinline controls preload="metadata" width="${m.width}" height="${m.height}" aria-label="${esc(m.alt)}"></video>
          <figcaption>${m.caption}</figcaption>
        </figure>`
    : `<figure class="plate${m.light ? ' light' : ''}">
          ${shot(m.img.split('.')[0], m.alt, m.eager)}
          <figcaption>${m.caption}</figcaption>
        </figure>`

const words = (s) => `<div class="words">
          <h2>${s.h2}</h2>
          <p>${s.p}</p>
          <ul class="points">
${s.points.map((p) => `            <li>${p}</li>`).join('\n')}
          </ul>
        </div>`

const section = (s, n) => {
  if (s.code)
    return `<section class="again-row">
        ${words(s)}
        <div class="file">
          <pre><code>${esc(s.code)}</code></pre>${s.command ? `\n          <pre class="command"><code>${esc(s.command)}</code></pre>` : ''}
          <p class="fine">${s.fine}</p>
        </div>
      </section>`
  if (s.tools)
    return `<section class="agents">
        <div class="agents-head">
          <h2>${s.h2}</h2>
          <p>${s.p}</p>
        </div>
        <dl class="tools">
${s.tools.map(([name, does]) => `          <div><dt><code>${name}</code></dt><dd>${does}</dd></div>`).join('\n')}
        </dl>
      </section>`
  if (!s.media)
    return `<section class="plain">
        ${words(s)}
      </section>`
  return `<section class="row${n % 2 ? ' flip' : ''}">
        ${words(s)}
        ${picture(s.media)}
      </section>`
}

const page = (p) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${head({ ...p, ld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, ...crumbs(p)] })}
  </head>
  <body>
    <a class="skip" href="#main">Skip to the content</a>

    ${bar(p.file)}

    <main id="main">
      <section class="page-hero">
        <div class="hero-words">
          <h1>${p.h1}</h1>
          <p class="lede">${p.lede}</p>
          <div class="actions">
            <a class="button" href="index.html#get">Get Scenebot for Windows</a>
            <a class="link" href="${p.also.href}">${p.also.says}</a>
          </div>
        </div>
        ${picture({ ...p.media, eager: true })}
      </section>

      ${p.sections.map(section).join('\n\n      ')}

      <section class="faq">
        <h2>Questions people ask</h2>
        <dl>
${p.faq.map(([q, a]) => `          <div><dt>${q}</dt><dd>${a}</dd></div>`).join('\n')}
        </dl>
      </section>

      <section class="more">
        <h2>Goes well with</h2>
        <ul>
${p.more
  .map((href) => MENU.flatMap((g) => g.items).find((i) => i.href === href))
  .map((i) => `          <li><a href="${i.href}"><strong>${i.name}</strong><span>${i.says}</span></a></li>`)
  .join('\n')}
        </ul>
      </section>

      <section class="get">
        <h2>Get Scenebot</h2>
        <p>Scenebot is in early development. It runs on Windows 10 and 11 today, and a macOS version is being worked on. It is free software: no account, no watermark, and nothing about you is sent anywhere.</p>
        <div class="actions">
          <a class="button" href="https://github.com/scenebot-dev/website/releases/latest">Download for Windows</a>
          <a class="link" href="https://github.com/scenebot-dev/website/releases/latest">Release notes</a>
        </div>
      </section>
    </main>

    ${foot()}

    <script src="script.js" defer></script>
  </body>
</html>
`

const PAGES = [
  {
    file: 'product-demos.html',
    title: "Product demo videos made by your AI agent | Scenebot",
    crumb: "Product demos",
    description: "Your AI agent records your web app in a browser of its own, zooms in on every click and exports the video. When the app changes, it makes the demo again.",
    shareOld: 'app-editor.png',
    h1: 'Product demos your AI agent records for you.',
    lede: 'Say what to show. Scenebot plays the steps in a browser of its own, moves the camera in on every click and hands back the video. When the interface changes, the same steps make the demo again.',
    also: { href: 'mcp.html', says: 'How an agent connects' },
    media: { video: 'promo.mp4', poster: 'promo-poster.jpg', width: 1920, height: 1080, alt: 'A 45-second video in four scenes: an agent is asked for a demo, the demo of a web form with the camera moving in on each click, the same steps on a phone, and the steps kept in the app', caption: 'Four scenes, each recorded and edited by Scenebot from a few steps, of a made-up app and a made-up chat. Only the joins between scenes were made outside it.' },
    sections: [
      {
        h2: 'Recorded in a browser of its own',
        p: 'A web script is a list of steps: go here, click this, type that, wait for this to show. Scenebot plays them in its own browser window and records only the page, so your desktop, your notifications and your other tabs are never in the video.',
        points: ['A pointer glides to each target, so the viewer sees where the click is going.', 'Every run starts from a clean profile, with no cookies and no logins of yours: a demo that signs in does it as one of its steps.', 'It uses the Edge or Chrome already on the computer. No browser is downloaded.', 'On a phone or a tablet too, upright or on its side: the page is served its mobile layout and tapped instead of clicked, and the video is as sharp as the screen. The small phone is a 1080 x 1920 reel to the pixel.', 'If a step fails, you are told which one, and the video up to there is kept.'],
        media: { img: 'app-editor.png', alt: 'The Scenebot editor on a recorded web form, the camera moved in on the button that was just clicked', caption: 'What a web script leaves: a project, open in the editor.' }
      },
      {
        h2: 'The camera follows every click',
        p: 'A demo recorded by a script starts with auto-zoom on: the camera moves in on each click and typed field, pans between targets that are close together and pulls back when the page scrolls or changes.',
        points: ['Set how far in and how fast, for the whole video or for one click.', 'Mark clicks with a ripple, a flash or a spot.', 'Put the video on a background with rounded corners and a shadow, inside the frame of a phone, a tablet or a browser window.', 'Add a voice-over read by a voice of your computer, and titles in fourteen styles.', 'Save the look as a template so every demo of the product matches.'],
        media: { img: 'export.png', alt: 'The editor with the demo on a blue gradient background and the export menu open', caption: 'The same recording on a background, ready to export.' }
      },
      {
        h2: 'Or do it once yourself',
        p: 'The steps do not have to be written. Open Web scripts, record the steps by doing the thing once in a browser Scenebot opens, and they are kept as a script you can correct and record as a video whenever you want.',
        points: ['What you click, type and scroll becomes steps. No video is made while you do it.', 'What goes in a password field is never read: you keep it encrypted on your computer, or type it each time.', 'Each step can be changed, moved, removed or added to in the window.', 'The <a href="tutorial-web-scripts.html">web scripts tutorial</a> goes through it step by step.'],
        media: { img: 'web-scripts.png', alt: 'The Web scripts view of Scenebot with the steps of a made-up script: go to, type, a secret, click, wait for, scroll, press', caption: 'The steps of a made-up script, as they are kept and corrected.' }
      },
      {
        h2: 'In a browser window, or on a phone',
        p: 'The same steps can be played on a phone or a tablet screen instead of a desktop browser: the page is served its mobile layout and tapped instead of clicked. Either way, the video can sit inside a frame drawn around it.',
        points: ['Four mobile screens, upright or on their side. The small phone records a 1080 x 1920 video, a reel to the pixel.', 'A browser window with its dots on the left or its buttons on the right, and an address bar that says what you write.', 'The body of a phone or a tablet, dark or light.', 'Mobile recordings have about twenty pictures a second, against thirty for a desktop page.'],
        media: { img: 'frames.png', alt: 'A made-up web app recorded twice: as a desktop page inside a browser window, and on a phone inside the body of a phone', caption: 'One made-up app, recorded as a desktop page and on a phone, each in its frame.' }
      },
      {
        h2: 'When the app changes, make the video again',
        p: 'A demo goes out of date the day the interface changes. Keep the steps, the edit and the export in one file, and Scenebot makes the whole video from it with one command, with no window and nothing to click.',
        points: ['It ends with an exit code and prints the result as JSON, so it fits in a script or a scheduled job on a Windows machine.', 'It only plays web scripts, never your screen: that is what lets it run without asking.', 'The project it makes is in your library like any other, to open and adjust.'],
        code: `{
  "title": "Create a workspace",
  "script": {
    "steps": [
      { "action": "goto", "url": "https://staging.your-app.example/workspaces/new" },
      { "action": "type", "selector": "#name", "text": "Design team" },
      { "action": "click", "selector": "[data-plan=\\"Team\\"]" },
      { "action": "click", "selector": "#create" },
      { "action": "wait_for", "selector": "text=Workspace ready" }
    ]
  },
  "edit": { "autoZoom": true, "clickEffect": "ripple" },
  "voiceover": [{ "text": "Name the workspace and pick a plan.", "at": 0.2 }],
  "export": { "format": "mp4" }
}`,
        command: 'Scenebot.exe --demo create-workspace.json --out create-workspace.mp4',
        fine: 'A demo file: the steps, the edit, what a voice says and how to export.'
      },
      {
        h2: 'For apps that are not on the web',
        p: 'A desktop script plays its steps with the real mouse and keyboard while Scenebot records the screen. Because it acts on your actual desktop, it is the one kind of script that is never run without you.',
        points: ['You see the full list of steps before every run, and decide.', 'Esc stops it at once.', 'Windows only for now.']
      }
    ],
    faq: [
      ['Does it record my screen?', 'Not for a web demo. The steps are played in a separate browser window and only that page is recorded. Desktop scripts and ordinary recordings do record the screen, and an agent has to ask you before it starts one.'],
      ['Which AI agents can use it?', 'Any client that speaks the Model Context Protocol (MCP): Claude Code, Claude Desktop and others. Scenebot runs the MCP server on your own computer.'],
      ['Can I make a demo without an agent?', 'Yes. Write the steps in a demo file and run it with the --demo option, or record the app yourself with the screen recorder and edit it by hand.'],
      ['My app needs a login. Does that work?', 'Each run starts from a clean browser with no cookies, so signing in has to be one of the steps. Use an account made for demos, on staging, since what is typed shows in the video.']
    ],
    more: ['mcp.html', 'video-editor.html', 'screen-recorder.html']
  },
  {
    file: 'screen-recorder.html',
    title: "Screen recorder with auto-zoom on your clicks | Scenebot",
    crumb: "Screen recorder",
    description: "A free screen recorder for Windows that notes where you clicked, so the video zooms in on each click. Screen, window, sound and camera. No watermark.",
    shareOld: 'app-editor.png',
    h1: 'A screen recorder that remembers where you clicked.',
    lede: 'Record a screen or a window with its sound, your microphone and a camera. Scenebot notes each click and where the pointer went, so afterwards the camera can move in on what you were doing.',
    also: { href: 'video-editor.html', says: 'What you can do with the recording' },
    media: { img: 'app-editor.png', alt: 'The editor on a recording, the camera moved in on a click that is marked with a ring', caption: 'Auto-zoom on a click, worked out from the recording itself.' },
    sections: [
      {
        h2: 'What it records',
        p: 'Choose a screen or one window, and what goes with it. The recording is saved as it is and never rewritten: every edit is applied when you export.',
        points: ['The sound of the computer, in stereo, and your microphone.', 'A camera recorded alongside: shown in a round picture in a corner, or kept as a second camera to cut to.', 'Pause and resume; the paused stretch is not in the video.', 'Shortcuts that work from any app: Ctrl+Shift+F9 starts and stops, Ctrl+Shift+F10 pauses.', 'A countdown before it starts, gone before the capture begins.', 'Scenebot keeps its own windows out of the recording.']
      },
      {
        h2: 'Clicks, pointer and shortcuts',
        p: 'While it records, Scenebot keeps the time and place of each click and the path of the pointer. That is what the editor uses afterwards.',
        points: ['Auto-zoom moves the camera in on each click; you tune or turn off each one.', 'Draw a bigger pointer, a highlight or a ring over the recorded one, and smooth its path.', 'With "Show shortcuts" ticked, the shortcuts you press (Ctrl+S, Alt+Tab, F5) appear on the video.', 'What you type is never noted: letters, digits and Enter alone are not looked at as shortcuts and reach no file.'],
        media: { img: 'transitions.png', alt: 'The editor with a recording on a background and a gallery of transitions open at a cut', caption: 'A recording in the editor: a cut, and how it joins what follows.' }
      },
      {
        h2: 'Kept as plain folders',
        p: 'A project is a folder with the recording, a small file that describes it and its exports. Open it, copy it, back it up.',
        points: ['A video and the versions made from it stay together, with tags and a search box.', 'Bring in a video you already have: MP4, MOV, WebM or MKV.', 'A recording survives the app closing, and one cut short by a crash is restored at the next start.'],
        media: { img: 'projects.png', alt: 'The projects window: cards of recordings with tags, a search box and versions of the same video', caption: 'The projects window.' }
      },
      {
        h2: 'Cleaner sound',
        p: 'The recording\'s own sound can be cleaned at export: the hum taken out, the noise turned down and the level evened out. A button plays eight seconds of the result before you decide.',
        points: ['Only the recording\'s sound is touched, never music or a voice-over.', '"Cut the pauses" and "Cut the fillers" shorten a take from its transcript.']
      }
    ],
    faq: [
      ['Is there a watermark or a time limit?', 'No. Scenebot is free software under the AGPL-3.0, and it needs no account.'],
      ['Does it record what I type?', 'No. Click tracking keeps only when and where you clicked and where the pointer was. Shortcuts are noted only if you tick "Show shortcuts", and then only combinations such as Ctrl+S, never ordinary typing.'],
      ['Does it work on a Mac?', 'Not yet. Scenebot runs on Windows 10 and 11 today; a macOS version is being worked on.'],
      ['Can an AI agent start a recording?', 'Yes, through MCP, and it has to ask you first. You can allow one agent for an hour; never all agents, and never for good.']
    ],
    more: ['video-editor.html', 'product-demos.html', 'mcp.html']
  },
  {
    file: 'video-editor.html',
    title: "Video editor for screen recordings | Scenebot",
    crumb: "Video editor",
    description: "Edit recordings without changing the original: auto-zoom on clicks, transitions, titles, local subtitles, and export to MP4 or GIF. Free for Windows.",
    shareOld: 'app-styles.png',
    h1: 'Edit the video. The recording is never changed.',
    lede: 'Trim, cut, zoom, title and subtitle a recording while the preview shows what will come out. The edit is a small file beside the video, applied when you export, so you can always go back.',
    also: { href: 'screen-recorder.html', says: 'How the recording is made' },
    media: { img: 'app-styles.png', alt: 'The gallery of title styles in the editor, each tile drawn as it will look on the video', caption: 'Title styles are picked by eye: each tile is the style itself.' },
    sections: [
      {
        h2: 'Cuts that join the way you choose',
        p: 'Two handles set where the video starts and ends, and the scissors take a section out at the playhead. Each cut can stay a cut or become a dissolve, a slide, a wipe, a zoom or a blur.',
        points: ['The video stays exactly as long as with plain cuts, so subtitles and music do not move.', 'Speed from 0.5× to 4×, sound included.', 'Fade in from black and out to it.', 'Undo and redo go through every change, the corrections to subtitles included.'],
        media: { img: 'transitions.png', alt: 'A gallery of transitions for one cut: dissolve, through black, slides, wipes, zoom and blur', caption: 'The transitions offered at a cut.' }
      },
      {
        h2: 'Titles, shapes, pictures and sound',
        p: 'A strip of tools beside the video adds a text, a rectangle, an arrow, a block to cover something, a picture, another video or music. Each gets a row under the timeline to say when it shows.',
        points: ['Fourteen looks for a title: label, banner, quote, neon, stamp, tape, ticket and more.', 'A cover before the video and an ending after it, as a title card or another video.', 'A background behind the video: a colour, a gradient or a picture.', 'Music with its own volume, and a voice-over read by a voice of your computer.', 'Templates save the look of one video to put on the next.'],
        media: { img: 'app-editor.png', alt: 'The editor with the camera moved in on a click of a recording', caption: 'The preview follows the camera as the export will.' }
      },
      {
        h2: 'Several videos on screen at once',
        p: 'Add the video of another camera or a phone and pick a layout in the Cameras card: the two are on screen together, one over the other in a vertical video, side by side in a wide one. There are layouts for up to six pictures.',
        points: ['Choose what each part shows, move and zoom its picture, and swap parts.', 'Lines, round corners and a dissolve.', 'The sound stays the one of the recording.']
      },
      {
        h2: 'Subtitles made on your computer',
        p: 'What is said is transcribed locally with Whisper: no sound is sent anywhere. Correct the text in a list, split and join lines, and drag them on the timeline.',
        points: ['Drawn plain or in any of the title looks, lighting up each word as it is said.', 'Cut the video from the text: take a line out, or all the long pauses at once.', 'Other languages: an agent can translate the subtitles and save each language with the project.', 'Export them as an SRT or WebVTT file as well.'],
        media: { img: 'subtitles.png', alt: 'A vertical video with a subtitle in which one word is highlighted, and the list of subtitle lines beside it', caption: 'Subtitles that light up word by word, and the list to correct them in.' }
      },
      {
        h2: 'Export for where it is going',
        p: 'Pick a destination and Scenebot fills in the rest, or choose each setting yourself.',
        points: ['MP4 in H.264, which plays everywhere, or HEVC for smaller files; or a looping GIF.', 'Four levels of quality, the resolution and the frame rate.', 'The whole video, a part of it, or each named clip as a file of its own.', 'An export runs in the background while you go on working.'],
        media: { img: 'export.png', alt: 'The export menu of the editor with resolution, quality, frames per second and codec', caption: 'The export menu.' }
      }
    ],
    faq: [
      ['Does editing change my recording?', 'No. The edit is saved beside the recording and applied when you export. You can export the same project with and without the edit.'],
      ['Which videos can I import?', 'MP4, MOV, WebM and MKV files in H.264, VP8, VP9 or AV1.'],
      ['Is the transcription really local?', 'Yes. It runs whisper.cpp on your computer. The first time, Scenebot asks before downloading the engine and a model, from 66 MB to 556 MB depending on the quality you choose.'],
      ['Can an AI agent edit a video?', 'Yes. Through MCP an agent reads and saves the same edit you make by hand, and an open editor shows its changes as they happen.']
    ],
    more: ['screen-recorder.html', 'reels.html', 'podcast-video-editor.html']
  },
  {
    file: 'podcast-video-editor.html',
    title: "Podcast video editor with director mode | Scenebot",
    crumb: "Interviews and podcasts",
    description: "Edit an interview or video podcast on your computer: Scenebot finds the people, the frame follows who you choose, and you cut live with the number keys.",
    shareOld: 'people.png',
    h1: 'Cut an interview like a live programme.',
    lede: 'Scenebot finds the people in a video. Play it and press a number to cut to each one, as a director does; what you cut while it plays becomes the edit. Everything runs on your computer.',
    also: { href: 'reels.html', says: 'Make reels out of it' },
    media: { video: 'director.mp4', poster: 'director-poster.jpg', width: 1440, height: 900, alt: 'Director mode: the recording with a box on each face, a small camera for each person and the vertical result, cut between two people and a split screen while it plays', caption: 'Director mode on a vertical video: the keys 2, 1 and T cut between the two people and both together. Stock footage.' },
    sections: [
      {
        h2: 'It finds the people',
        p: 'Give the video another shape (9:16, 1:1, 4:5) and press "Find people". Each person found gets a picture, a name you can change and a row on the timeline with the stretches in which the frame is on them.',
        points: ['The frame cuts to a person and then moves only when they do.', 'Two or three people can share the frame: stacked in a vertical video, side by side in a wide one.', 'Place each person in their part by dragging, and bring them closer with a slider.', 'The models that find and tell faces apart come with the app. Nothing is uploaded, and what a face reads like is never written to a file.'],
        media: { img: 'people.png', alt: 'A vertical video split between the two people of an interview, with a row for each on the timeline', caption: 'A split screen, and each person\'s stretches on the timeline.' }
      },
      {
        h2: 'Director mode',
        p: 'One screen shows the whole recording with a box on each face, a camera on each person and the result. Play, and cut with the keys.',
        points: ['A number cuts to that person, T to those ticked together, 0 to the whole picture.', 'What you cut while it plays replaces what was there, up to where you pause, as one step you can undo.', '"Auto cut" makes a first cut from who seems to be speaking. It is a guess from whose mouth moves while there is a voice: on the interview it was measured on it was right about three quarters of the time, so correct it on the timeline.', 'Back in the editor, each shot can be fine-tuned.']
      },
      {
        h2: 'More than one camera',
        p: 'Add the videos of other cameras that filmed the same moment, a second camera or a phone. Scenebot lines each one up with the recording by their sound.',
        points: ['Each camera has a key in director mode and a row on the timeline.', 'Cameras can dissolve into each other instead of cutting.', '"Cut by sound" does the cutting when each camera recorded its own microphone: each shows while its sound is the loudest.', 'A wide camera in a vertical video is cropped around the person it films.']
      },
      {
        h2: 'Several pictures at once',
        p: 'Six layouts share the screen between the people found, the other cameras and the recording: two, three, one over two, four, five or six. They are a cut like any other, live in director mode or from where the playhead is.',
        points: ['Click a part to choose what it shows, drag it to place its picture, and swap two parts.', 'Lines with a colour of your own, round corners, and a dissolve in and out.', 'Each part is filled by cropping its picture.', 'An agent can lay them out too.']
      },
      {
        h2: 'What is said, on the video',
        p: 'The conversation is transcribed on your computer and shown as subtitles you can correct, in a style of your choice.',
        points: ['Words light up as they are said.', 'Cut the pauses, or a whole answer, from the text.', 'With a bucket of your own connected, each export gets a page to share it by, with the transcript to read and search.'],
        media: { img: 'subtitles.png', alt: 'A vertical video of a person speaking with a highlighted subtitle', caption: 'Subtitles in the "marker" look.' }
      }
    ],
    faq: [
      ['Is my footage uploaded to find the faces?', 'No. Finding people runs on your computer with models that ship with Scenebot. Nothing is downloaded or sent for it.'],
      ['Does it know who is speaking?', 'It guesses, from whose mouth moves while there is a voice. On the one real interview it was measured on, it was right about three quarters of the time. Treat it as a first cut and correct it.'],
      ['What if it takes one person for two?', 'Say so: the menu beside each person joins them with another, removes them, or marks one stretch as "not them". You can also point at the faces that matter and have only those people looked for.'],
      ['Can I record the interview with Scenebot?', 'You can record a screen or a window, for example a video call, with a camera alongside. For footage from cameras, import the files.']
    ],
    more: ['reels.html', 'video-editor.html', 'mcp.html']
  },
  {
    file: 'reels.html',
    title: "Turn a long video into reels and shorts | Scenebot",
    crumb: "Reels and shorts",
    description: "Make vertical reels out of a long video on your own computer: clips that begin and end on a sentence, framed on the people, with word-by-word subtitles.",
    shareOld: 'find-reels.png',
    h1: 'Reels out of a long video, never cut mid-sentence.',
    lede: 'Scenebot reads what is said and proposes the parts that stand on their own. Each one begins and ends on a sentence. Tick the ones you want and they become clips, with a vertical version that follows the people.',
    also: { href: 'podcast-video-editor.html', says: 'How it follows people' },
    media: { img: 'find-reels.png', alt: 'The Find reels dialog: four proposed clips with their first words, start and end times and length', caption: '"Find reels" on a stock video with a made-up transcript, chosen by pace.' },
    sections: [
      {
        h2: 'How the clips are chosen',
        p: 'The transcript becomes numbered sentences, and a reel is always a run of whole sentences. Lengths are ranges to prefer: under 30 seconds, 30 to 60, 60 to 90, or up to three minutes.',
        points: ['With your own Claude API key connected, a language model picks the parts by what they say. Only the text of the transcript is sent, and only when you press the button.', 'Without one, clips are picked by pace: said steadily, between two breaths. Clean to cut, not necessarily interesting, and the dialog says so.', 'Each proposal notes what can be measured, such as a long pause inside it.', 'The order is a ranking within your video. Scenebot gives no "virality score".']
      },
      {
        h2: 'A vertical frame that follows people',
        p: 'A reel made from a wide video shows only part of the picture. Scenebot finds the people and keeps the frame on whoever you choose, or splits it between two or three.',
        points: ['9:16 for reels and shorts, 1:1 and 4:5 for posts.', 'The frame cuts to a person and moves only when they do.', 'Director mode lets you cut between people while the video plays.'],
        media: { img: 'people.png', alt: 'A vertical video split between two people, each followed in their half', caption: 'Two people sharing a vertical frame.' }
      },
      {
        h2: 'Subtitles that light up as they are said',
        p: 'Most reels are watched without sound. The subtitles come from the transcript, in any of the title looks, with each word lit as it is spoken.',
        points: ['Correct a word in the list and the video shows it.', 'Titles in the same looks for the hook at the top.'],
        media: { img: 'subtitles.png', alt: 'A vertical reel with a subtitle in which the word being said is highlighted in yellow', caption: 'Word by word, in the "marker" look.' }
      },
      {
        h2: 'One video, every format',
        p: 'The ticked proposals become named clips, and "Export all clips" makes a file of each. "Another format" makes the same edit again for a frame of another shape.',
        points: ['The wide original and its vertical version are kept together as one family of projects.', 'Texts and pictures keep their place and the size they looked.', 'Tags and a search box find a video among hundreds.'],
        media: { img: 'projects.png', alt: 'The projects window with a video and its 9:16 version grouped together', caption: 'A video and its vertical version, kept together.' }
      }
    ],
    faq: [
      ['Do I need an AI key to find reels?', 'No. Without one, Scenebot picks stretches by pace. With your own Claude API key it picks by what is said, which finds better clips; only the transcript text is sent to the provider.'],
      ['Does it predict which reel will go viral?', 'No. The number beside each proposal only ranks it within your video. Scores that claim to predict reach were looked at and found to predict little.'],
      ['Is my video uploaded?', 'No. Transcription, finding people and rendering all run on your computer.'],
      ['Which lengths can a reel have?', 'You tick the ranges: under 30 seconds, 30 to 60, 60 to 90, or 90 seconds to three minutes. A reel may run a little over to end on a good sentence.']
    ],
    more: ['podcast-video-editor.html', 'video-editor.html', 'mcp.html']
  },
  {
    file: 'mcp.html',
    title: "MCP server for screen recording and video editing | Scenebot",
    crumb: "AI agents (MCP)",
    description: "Scenebot runs an MCP server on your computer, so Claude and other AI agents can record, edit and export videos. Anything on your screen asks you first.",
    shareOld: 'app-editor.png',
    h1: 'Give your AI agent a camera and an editing room.',
    lede: 'Scenebot runs an MCP server on your own computer. An agent connected to it can look at the screen, record, play a web flow, edit the result and export it, and has to ask you before anything that touches your screen or your files.',
    also: { href: 'product-demos.html', says: 'See a demo made this way' },
    media: { video: 'demo.mp4', poster: 'demo-poster.jpg', width: 1280, height: 720, alt: 'A demo video of a form being filled in, made by three tool calls', caption: 'Three calls made this: run_web_script, edit_project and export.' },
    sections: [
      {
        h2: 'Connect an agent',
        p: 'The server listens only on this computer, and every request needs the token Scenebot created for you. The preferences have the address, the token and a button that copies the command for Claude Code.',
        points: ['Claude Code and other HTTP clients connect to the address directly.', 'Claude Desktop and other stdio clients use the small bridge that comes with Scenebot.', 'Then ask in your own words: "Record how to create a workspace on staging, zoom in on every click and give me an MP4."'],
        code: `claude mcp add --transport http scenebot http://127.0.0.1:47800/mcp \\
  --header "Authorization: Bearer <your token>"`,
        fine: 'The command for Claude Code, as the preferences copy it.'
      },
      {
        h2: 'The tools an agent gets',
        p: 'These are the main ones. All of them work on the same projects and the same edit as the windows of the app, so you can pick up where the agent left off.',
        tools: [
          ['screenshot', 'A still picture of a screen or a window, so the agent can see it.'],
          ['start_recording', 'Starts a recording, and can stop it by itself after a time. Pause, resume and stop have tools too.'],
          ['run_web_script', 'Plays a list of steps in a browser of its own and records the page, as a desktop browser or on a phone or tablet screen.'],
          ['run_desktop_script', 'Plays steps with the real mouse and keyboard, after you approve each run.'],
          ['edit_project', 'Saves an edit: trim, cuts, zoom, titles, subtitles, the frame and who it follows.'],
          ['transcribe_project', 'Transcribes a recording locally; get_transcript returns the timed text, with who seems to speak.'],
          ['translate_subtitles', 'Saves the subtitles in another language, translated by the agent.'],
          ['detect_subjects', 'Finds the people in a video; choose_people says which of them matter.'],
          ['find_reels', 'Proposes parts of a long video that stand on their own.'],
          ['resize_project', 'Makes the same edit again in another shape, such as 9:16.'],
          ['add_voiceover', 'Has a voice of the computer read a text into the video.'],
          ['apply_template', 'Puts a look you saved on a project, so every video matches.'],
          ['add_camera', 'Adds another camera of the same moment, lined up by sound.'],
          ['export', 'Renders MP4 or GIF with the saved edit, whole or one clip.']
        ]
      },
      {
        h2: 'You stay in charge',
        p: 'An agent is a guest. What it may do without you is what cannot harm you: read its own projects, edit them, export them.',
        points: ['Recording your screen needs your approval. You can allow one agent for an hour; never every agent, and never for good.', 'Web scripts open only http and https pages, in a browser with none of your cookies.', 'A desktop script shows every step before each run, and Esc stops it.', 'Bringing in a file or a link shows you the path or the address, and asks every time.', 'An agent cannot delete a project on its own: you are asked, and it goes to the trash.']
      }
    ],
    faq: [
      ['Which agents work with Scenebot?', 'Any MCP client. Claude Code connects over HTTP with one command; Claude Desktop and other stdio clients use the bridge that comes with the app.'],
      ['Can someone else on the network reach the server?', 'No. It binds to 127.0.0.1, checks the Host header and needs a bearer token on every request.'],
      ['Can the agent record me without my knowing?', 'No. By default every recording an agent starts is put to you first, and a notification and the window title show while recording.'],
      ['Does Scenebot send my videos to an AI provider?', 'No. Scenebot sends nothing. The agent you connect sees what the tools return to it, such as a screenshot or a transcript, under that agent\'s own terms.']
    ],
    more: ['product-demos.html', 'video-editor.html', 'reels.html']
  }
]

for (const p of PAGES) writeFileSync(join(here, p.file), page(p))

// ---- Pages of plain text: privacy, terms, and the one for an address that leads nowhere ----
const missing = (what) => `<mark>[to be filled in: ${what}]</mark>`
const who = OWNER.name || missing('the name of the person or company that publishes Scenebot')
const mail = OWNER.email ? `<a href="mailto:${OWNER.email}">${OWNER.email}</a>` : missing('a contact email address')
const counted = ANALYTICS.provider
  ? `Visits to this website are counted with ${{ umami: 'Umami', plausible: 'Plausible', cloudflare: 'Cloudflare Web Analytics' }[ANALYTICS.provider]}, which sets no cookies and builds no profile of you. It records the page, where the visit came from, the country and the kind of device and browser, as totals. It is not combined with anything else.`
  : 'Visits to this website are not counted: there is no analytics script on it.'

const TEXTS = [
  {
    file: 'privacy.html',
    title: 'Privacy | Scenebot',
    description: 'What Scenebot, the app and this website, knows about you: almost nothing. No account, no usage data, no cookies.',
    h1: 'Privacy',
    lede: 'The short version: the app sends nothing about you to us, and this website sets no cookies. The rest of this page says exactly what happens, and when.',
    parts: [
      ['Who is responsible', `Scenebot is published by ${who}${OWNER.address ? ', ' + OWNER.address : ''}. For anything about privacy, write to ${mail}.`],
      [
        'The app',
        'Scenebot needs no account. Your recordings, projects, transcripts and settings are files on your own computer, and none of them is sent to us. The app reports no usage data and no errors.',
        'Recording, editing, transcription and finding people in a video all run on your computer. What a face reads like is used while a video is searched and is never written to a file.',
        'One request is made without your asking: once a day, and when it starts, the installed app asks GitHub whether a newer version has been published. The request carries the version of the app and, like any request, your IP address reaches GitHub, whose <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">privacy statement</a> applies. A switch in the preferences turns it off.',
        'The first time you transcribe, and only after you agree, the app downloads the speech engine and a model from their public repositories.',
        'Anything else leaves your computer only through a connection you add yourself: a storage bucket of yours, a webhook, or a language model used with your own key. What is sent is what that connection is for (an exported video to your bucket, a short notice to your webhook, the text of a transcript to the language model), under the terms of that provider.',
        'An AI agent you connect through MCP sees what the tools return to it, such as a screenshot or a transcript, under the terms of whoever runs that agent. It cannot record your screen without asking you.'
      ],
      [
        'This website',
        'The website has no accounts and no forms, and sets no cookies.',
        counted,
        `Like every web server, the service that hosts the site keeps technical logs (IP address, time, the page asked for, browser) to keep it running and secure: ${'the site is served by GitHub Pages, whose <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">privacy statement</a> says what it keeps'}.`,
        'Downloads and feedback are on GitHub. When you follow those links, GitHub is the one handling your data.'
      ],
      [
        'Your rights',
        `If you are in the European Union or the United Kingdom you can ask what data we hold about you, and have it corrected or deleted, by writing to ${mail}; given the above, the usual answer is that we hold none. You can also complain to your data protection authority.`
      ],
      ['Changes', `If this page changes, its date changes with it. Last updated: ${UPDATED}.`]
    ]
  },
  {
    file: 'terms.html',
    title: 'Terms of use | Scenebot',
    description: 'The terms for using Scenebot and this website: free software under the AGPL-3.0, with no warranty, and your videos are yours.',
    h1: 'Terms of use',
    lede: 'Scenebot is free software. These terms say what that means for you, what we do not promise, and what stays your responsibility.',
    parts: [
      ['Who we are', `Scenebot and this website are published by ${who}${OWNER.address ? ', ' + OWNER.address : ''}. Contact: ${mail}.`],
      [
        'The licence of the software',
        'Scenebot is licensed under the <a href="https://www.gnu.org/licenses/agpl-3.0.html">GNU Affero General Public License, version 3</a>. You may use it for any purpose, study it, change it and share it under the same licence. Where that licence and this page differ about the software, the licence is what counts.',
        'Scenebot is distributed with other programs that keep their own licences, FFmpeg among them. They are listed in the third-party notices installed with the app.'
      ],
      [
        'No warranty',
        'The software and this website are provided as they are, without warranty of any kind, to the extent the law allows. Scenebot is in early development: keep copies of recordings that matter to you. We are not liable for loss of data or other damage from using it, except where the law does not allow that to be excluded.'
      ],
      [
        'What you make is yours',
        'We have no rights over your recordings or the videos you export, and we never receive them.'
      ],
      [
        'What stays your responsibility',
        'Have the right to record what you record: the consent of the people in a video or a call where the law asks for it, and the permission of whoever owns what is on the screen.',
        'When a script plays steps on a website, or a video is brought in from a link, the terms of that website apply to you. Scenebot comes with no downloader for video sites.',
        'You decide what an AI agent may do on your computer. Read what a script will do before you approve it.'
      ],
      ['The name and the logo', 'The licence covers the code. The name Scenebot and its logo identify this project: a changed version that you distribute should not be passed off as the original.'],
      ['This website', 'You may link to this website and quote it. Its text and pictures describe the app as it is at the time; features can change between versions.'],
      ['Law', `These terms are governed by ${OWNER.law || missing('the law and the courts that apply, usually those of the owner\'s country')}, without taking away any right the law of your own country gives you as a consumer.`],
      ['Changes', `Last updated: ${UPDATED}.`]
    ]
  },
  {
    file: 'webhooks.html',
    guide: true,
    crumb: 'Webhooks',
    title: 'Webhooks: events, payload and signature | Scenebot',
    description: 'Start a workflow in n8n, Zapier, Make or your own server when Scenebot saves a recording, finishes a transcript or an export. The JSON, the headers and the signature.',
    h1: 'Webhooks',
    lede: 'A webhook connection tells another service when something has happened in Scenebot, so a workflow can go on from there: post the finished video to a channel, open a ticket, start a build. Nothing is sent until you add one.',
    parts: [["Add the connection","In Scenebot, open the preferences (the gear), go to <strong>Connections</strong> and add a <strong>Webhook</strong>. It asks for three things:","<div class=\"table\"><table><thead><tr><th>Field</th><th>What to write</th></tr></thead><tbody><tr><td>Address</td><td>Where the message is sent: an <code>http</code> or <code>https</code> address, without a user or password in it. In Floogos, n8n, Zapier or Make it is the URL their webhook trigger gives you.</td></tr><tr><td>Signing secret</td><td>Optional. Any text only you and the other side know. With one, every message is signed so the other side can check it came from your Scenebot.</td></tr><tr><td>Events</td><td>Which of the three events below this connection is told about.</td></tr></tbody></table></div>","<strong>Test</strong> sends a message with the event <code>test</code> and a made-up project, and says whether the address accepted it. A connection can be switched off without deleting it."],["Events","<div class=\"table\"><table><thead><tr><th>Event</th><th>When</th><th>What the message carries</th></tr></thead><tbody><tr><td><code>recording.saved</code></td><td>A recording has been saved as a project.</td><td><code>project</code></td></tr><tr><td><code>transcript.done</code></td><td>A transcription has finished.</td><td><code>project</code>, <code>transcript</code></td></tr><tr><td><code>export.done</code></td><td>An export has finished.</td><td><code>project</code>, <code>export</code></td></tr><tr><td><code>test</code></td><td>You pressed Test.</td><td>a made-up <code>project</code></td></tr></tbody></table></div>"],["The message","Each event is one <code>POST</code> with a JSON body. This is an export that a bucket connection also uploaded:","<pre><code>{\n  \"event\": \"export.done\",\n  \"at\": \"2026-12-08T10:15:42.120Z\",\n  \"app\": {\n    \"name\": \"Scenebot\",\n    \"version\": \"0.1.0\"\n  },\n  \"project\": {\n    \"id\": \"p_8f3k2a\",\n    \"title\": \"Onboarding demo\",\n    \"kind\": \"recording\",\n    \"durationSeconds\": 84.5\n  },\n  \"export\": {\n    \"file\": \"onboarding-demo.mp4\",\n    \"format\": \"mp4\",\n    \"bytes\": 18432771,\n    \"url\": \"https://videos.example.com/scenebot/p_8f3k2a/onboarding-demo.mp4\",\n    \"page\": \"https://videos.example.com/scenebot/p_8f3k2a/onboarding-demo.html\"\n  }\n}</code></pre>","<div class=\"table\"><table><thead><tr><th>Field</th><th>What it is</th></tr></thead><tbody><tr><td><code>event</code></td><td>What happened: one of the events above.</td></tr><tr><td><code>at</code></td><td>When, in ISO 8601 (UTC).</td></tr><tr><td><code>app</code></td><td>Always <code>Scenebot</code>, and the version that sent it.</td></tr><tr><td><code>project.id</code></td><td>The id of the project, the same one the MCP tools use.</td></tr><tr><td><code>project.title</code></td><td>Its title.</td></tr><tr><td><code>project.kind</code></td><td>How it was made, such as <code>recording</code> or <code>import</code>.</td></tr><tr><td><code>project.durationSeconds</code></td><td>How long the recording is, to a tenth of a second.</td></tr><tr><td><code>export.file</code></td><td>The name of the exported file. Only the name: never where it is on the computer.</td></tr><tr><td><code>export.format</code></td><td>Its format, such as <code>mp4</code> or <code>gif</code>.</td></tr><tr><td><code>export.bytes</code></td><td>Its size.</td></tr><tr><td><code>export.url</code></td><td>Where the file was uploaded. Only there when a bucket connection uploaded it.</td></tr><tr><td><code>export.page</code></td><td>The page to share it by, made beside it in the bucket. Only there when one was made.</td></tr><tr><td><code>transcript.language</code></td><td>The language that was heard.</td></tr><tr><td><code>transcript.words</code></td><td>How many words were written down.</td></tr></tbody></table></div>","No video, sound, picture or text of a transcript is ever in a message, and neither is any path of your computer. To get the video itself to your workflow, add a bucket connection as well: Scenebot uploads the export first and puts its link in <code>export.url</code>."],["Headers","<div class=\"table\"><table><thead><tr><th>Header</th><th>Value</th></tr></thead><tbody><tr><td><code>Content-Type</code></td><td><code>application/json</code></td></tr><tr><td><code>User-Agent</code></td><td><code>Scenebot/</code> and the version</td></tr><tr><td><code>X-Scenebot-Event</code></td><td>The same as <code>event</code> in the body, to route on without reading it.</td></tr><tr><td><code>X-Scenebot-Signature</code></td><td>Only with a signing secret: <code>sha256=</code> and the HMAC-SHA256 of the body, in hex.</td></tr></tbody></table></div>"],["Check the signature","With a signing secret, work out the HMAC-SHA256 of the body exactly as it arrived, with the secret as the key, and compare it with the header. In Node:","<pre><code>import { createHmac, timingSafeEqual } from 'node:crypto'\n\n// body: the request's body exactly as it arrived, before any JSON parsing\nfunction fromScenebot(body, header, secret) {\n  const expected = 'sha256=' + createHmac('sha256', secret).update(body).digest('hex')\n  const a = Buffer.from(expected)\n  const b = Buffer.from(header ?? '')\n  return a.length === b.length &amp;&amp; timingSafeEqual(a, b)\n}</code></pre>","Sign the bytes you received, not the JSON written out again: a different spacing gives a different signature. The secret is kept encrypted by Windows on your computer and is never shown again after you save it."],["Delivery","Your address has ten seconds to answer with a 2xx status. Anything else, a redirect or no answer counts as a failure: the reason is shown on the connection in the preferences, and the message is not sent again. A connection that fails never stops the app, the export or the other connections.","Messages are sent once and in no guaranteed order, so a workflow that must not run twice or miss an event should check the project with the MCP tools instead of relying on the webhook alone."],["With Floogos, n8n, Zapier or Make","Create a workflow that starts with a webhook trigger, copy its URL into the Address field, press Test in Scenebot and look at what arrived on the other side: its fields are then there to use in the following steps. A common one: on <code>export.done</code>, take <code>export.page</code> and post it to a channel, or attach <code>export.url</code> to a ticket.","In <a href=\"https://floogos.com\">Floogos</a> you do not have to start from nothing: its <a href=\"https://floogos.com/templates\">library of templates</a> has ready-made example apps for Scenebot, among them one that publishes each finished video to your social networks and one that asks somebody to approve a video before it goes out. Search the library for <strong>Scenebot</strong>, add the example to your account and paste the address of its webhook trigger into the connection."]]
  },
  {
    file: '404.html',
    title: 'Page not found | Scenebot',
    description: 'This address leads nowhere.',
    h1: 'There is no page at this address.',
    lede: 'It may have moved. Every page of the site is in the menu at the top, and the <a href="index.html">home page</a> is a good place to start again.',
    robots: 'noindex',
    parts: []
  }
]
const GUIDES = tutorials({ shot }).map((g) => ({ ...g, guide: true }))
const DOWNLOAD = 'https://github.com/scenebot-dev/website/releases/latest'
for (const [i, g] of GUIDES.entries()) {
  const next = GUIDES[(i + 1) % GUIDES.length]
  g.after = `
        <nav class="next" aria-label="More tutorials">
          <a href="${next.file}"><span>Next</span>${next.crumb}</a>
          <a href="tutorials.html"><span>All</span>Every tutorial</a>
          <a href="${DOWNLOAD}"><span>Free</span>Download Scenebot for Windows</a>
        </nav>`
}
TEXTS.splice(
  TEXTS.findIndex((d) => d.file === '404.html'),
  0,
  {
    file: 'tutorials.html',
    guide: true,
    crumb: 'Tutorials',
    title: 'Scenebot tutorials: record, edit, make reels and share',
    description: 'Step-by-step guides to Scenebot: record your screen and webcam, auto-zoom, cuts, titles, subtitles, vertical reels, export and sharing.',
    h1: 'Tutorials',
    lede: 'One page per task, in the order most videos are made: record, tidy up, dress it, and send it out. Every word in bold is what the app shows on screen.',
    parts: [],
    after: `
        <ol class="guide-list">
${GUIDES.map((g) => `          <li><a href="${g.file}"><strong>${g.crumb}</strong><span>${g.says}</span></a></li>`).join('\n')}
          <li><a href="webhooks.html"><strong>Webhooks</strong><span>Start a workflow in another service when a recording, a transcript or an export is ready.</span></a></li>
          <li><a href="mcp.html"><strong>AI agents (MCP)</strong><span>Let Claude or another agent record, edit and export for you, and what it must ask first.</span></a></li>
        </ol>`
  },
  ...GUIDES
)
// The blog: posts by date, and the pages that compare Scenebot with another recorder.
const POSTS = posts({ shot }).map((p) => ({ ...p, guide: true }))
const WRITTEN = POSTS.filter((p) => p.kind === 'post')
const COMPARED = POSTS.filter((p) => p.kind === 'compare')
const day = (date) => new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
for (const p of POSTS) {
  p.lede = `${p.lede}</p>\n        <p class="dated"><time datetime="${p.date}">${day(p.date)}</time>`
  p.after = `
        <nav class="next" aria-label="More">
          <a href="blog.html"><span>Blog</span>Every post</a>
          <a href="tutorials.html"><span>Learn</span>Tutorials</a>
          <a href="${DOWNLOAD}"><span>Free</span>Download Scenebot for Windows</a>
        </nav>`
}
const postList = (items) => `
        <ol class="guide-list">
${items.map((p) => `          <li><a href="${p.file}"><strong>${p.crumb}</strong><span>${p.says}</span></a></li>`).join('\n')}
        </ol>`
TEXTS.splice(
  TEXTS.findIndex((d) => d.file === '404.html'),
  0,
  {
    file: 'blog.html',
    guide: true,
    crumb: 'Blog',
    title: 'Scenebot blog: what is new and how things are made',
    description: 'News of Scenebot, how its own videos are made, and honest comparisons with other screen recorders.',
    h1: 'Blog',
    lede: 'What is new in Scenebot, how we make our own videos with it, and how it compares with other recorders.',
    parts: [],
    after: postList(WRITTEN) + (COMPARED.length ? `\n        <h2 class="list-title">Compared with other recorders</h2>` + postList(COMPARED) : '')
  },
  ...POSTS
)
const draft = !OWNER.name || !OWNER.email
const hidden = (d) => d.robots || (draft && d.parts.length && !d.guide ? 'noindex' : '')
// An address inside a page for each of its sections, from its title.
const slug = (title) => title.toLowerCase().replace(/<[^>]*>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// Beside a long page: its sections, and for a tutorial the other tutorials.
const aside = (d) => `
        <aside class="doc-side">
          <nav aria-label="On this page">
            <strong>On this page</strong>
${d.parts.map(([title]) => `            <a href="#${slug(title)}">${title}</a>`).join('\n')}
          </nav>${
            d.file.startsWith('tutorial-') || d.file === 'webhooks.html'
              ? `
          <nav aria-label="Tutorials">
            <strong>Tutorials</strong>
${GUIDES.map((g) => `            <a href="${g.file}"${g.file === d.file ? ' aria-current="page"' : ''}>${g.crumb}</a>`).join('\n')}
            <a href="webhooks.html"${d.file === 'webhooks.html' ? ' aria-current="page"' : ''}>Webhooks</a>
          </nav>`
              : ''
          }${
            POSTS.some((p) => p.file === d.file)
              ? `
          <nav aria-label="Blog">
            <strong>Blog</strong>
${POSTS.map((p) => `            <a href="${p.file}"${p.file === d.file ? ' aria-current="page"' : ''}>${p.crumb}</a>`).join('\n')}
          </nav>`
              : ''
          }
        </aside>`
const text = (d) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${hidden(d) ? `<meta name="robots" content="${hidden(d)}" />\n    ` : ''}${head(d)}
  </head>
  <body>
    <a class="skip" href="#main">Skip to the content</a>

    ${bar(d.file)}

    <main id="main">
      <article class="doc${d.parts.length ? ' wide' : d.guide ? ' list' : ''}">
        <div class="doc-main">
        <h1>${d.h1}</h1>
        <p class="lede">${d.lede}</p>${d.image ? `\n        <figure class="lead">${shot(d.image[0], d.image[1], true)}</figure>` : ''}${d.parts.length && draft && !d.guide ? '\n        <p class="draft">Draft: the details marked in yellow are still to be filled in, and a lawyer should read this page before the site goes public.</p>' : ''}
${d.parts.map(([title, ...paragraphs]) => `        <h2 id="${slug(title)}">${title}</h2>\n` + paragraphs.map((p) => (/^<(pre|div|ol|ul|figure)/.test(p) ? `        ${p}` : `        <p>${p}</p>`)).join('\n')).join('\n')}${d.after ?? ''}
        </div>${d.parts.length ? aside(d) : ''}
      </article>
    </main>

    ${foot()}

    <script src="script.js" defer></script>
  </body>
</html>
`
for (const d of TEXTS) writeFileSync(join(here, d.file), text(d))

// ---- For search engines and for language models that read the site ----
// The legal pages are kept out of search results while they are drafts.
const listed = ['index.html', ...PAGES.map((p) => p.file), ...TEXTS.filter((d) => d.guide).map((d) => d.file), ...(draft ? [] : ['privacy.html', 'terms.html'])]
if (SITE) {
  writeFileSync(join(here, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((f) => `  <url><loc>${address(f)}</loc></url>`).join('\n')}\n</urlset>\n`)
  writeFileSync(join(here, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
} else {
  for (const f of ['sitemap.xml', 'robots.txt']) if (existsSync(join(here, f))) rmSync(join(here, f))
}
// GitHub Pages: the address the site answers at, and no Jekyll (the files are served as they are).
if (SITE) writeFileSync(join(here, 'CNAME'), new URL(SITE).hostname + String.fromCharCode(10))
writeFileSync(join(here, '.nojekyll'), '')
writeFileSync(
  join(here, 'llms.txt'),
  `# Scenebot\n\n> A screen recorder and video editor for Windows that AI agents drive over MCP: demo videos of your app, made by your AI agent. Free software (AGPL-3.0); everything runs on the user's computer.\n\n## Pages\n\n${[...PAGES, ...TEXTS.filter((d) => d.guide)].map((p) => `- [${p.crumb}](${address(p.file)}): ${p.description}`).join('\n')}\n\n## Source\n\n- [Downloads and release notes](https://github.com/scenebot-dev/website/releases/latest)\n`
)

// The home page keeps its own body; its head, bar and footer are the shared ones.
const between = (text, open, close, put) => {
  const a = text.indexOf(open)
  const b = text.indexOf(close, a)
  if (a < 0 || b < 0) throw new Error(`index.html has no ${open} ... ${close}`)
  return text.slice(0, a) + put + text.slice(b + close.length)
}
const HOME = {
  file: 'index.html',
  title: 'Scenebot: demo videos of your app, made by your AI agent',
  search: "The website of Scenebot, a screen recorder and video editor that AI agents drive. It shows a demo video being made from an agent's calls, screenshots of the editor, and links to a page for each use: product demos, interviews and podcasts, reels, the recorder, the editor and AI agents. A light product site in blue and white.",
  description: 'Tell your AI agent what to show. Scenebot records it in a browser of its own, zooms in on every click and exports the video. Free software for Windows.',
  ld: [
    { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Scenebot', applicationCategory: 'MultimediaApplication', operatingSystem: 'Windows 10, Windows 11', description: 'A screen recorder and video editor that AI agents drive over MCP: demo videos of your app, made by your AI agent.', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, license: 'https://www.gnu.org/licenses/agpl-3.0.html', ...(SITE ? { url: SITE + '/' } : {}) },
    ...(SITE ? [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Scenebot', url: SITE + '/' }] : [])
  ]
}
let home = readFileSync(join(here, 'index.html'), 'utf8').split('\r\n').join('\n')
home = between(home, '<title>', '</head>', head(HOME) + '\n  </head>')
// Its pictures: WebP, with their sizes.
home = home.replace(/<img src="assets\/shots\/([a-z-]+)\.(?:png|webp)" alt="([^"]*)"[^>]*\/>/g, (_all, name, alt) => shot(name, alt.split('&quot;').join('"').split('&amp;').join('&'), false))
home = between(home, '<header class="bar"', '</header>', bar('index.html'))
home = between(home, '<footer class="foot"', '</footer>', foot())
writeFileSync(join(here, 'index.html'), home)
console.log('wrote', [...PAGES, ...TEXTS].map((p) => p.file).join(', '), 'llms.txt, and the head, bar and footer of index.html')
if (!SITE) console.log('SITE is empty: no canonical addresses, sitemap.xml or robots.txt yet')
if (draft) console.log('OWNER is incomplete: privacy.html and terms.html are drafts')
