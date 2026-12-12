// The blog: posts, and pages that compare Scenebot with other recorders. Each is a page of text like a tutorial
// (see tutorials.mjs): `parts` are [title, ...paragraphs]; a paragraph that starts with a block tag is left as it is.
// A claim about somebody else's product goes in COMPARED with the page of their own site it was read on, and the
// day it was read: nothing is said about another product from memory.

const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
const steps = (items) => `<ol class="steps">${items.map((i) => `<li>${i}</li>`).join('')}</ol>`
const table = (head, rows) =>
  `<div class="table"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const figure = (img, caption) => `<figure>${img}<figcaption>${caption}</figcaption></figure>`
const video = (src, poster, label, caption) =>
  `<figure><video src="assets/${src}" poster="assets/${poster}" controls muted loop playsinline preload="metadata" width="1920" height="1080" aria-label="${label}"></video><figcaption>${caption}</figcaption></figure>`
const code = (text) => `<pre><code>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></pre>`


// What each page says about the other product was read on that product's own site on READ. A row is
// [what, the other product, Scenebot]; `theirs` and `ours` are when each is the better choice.
const READ = '2026-12-12'
const SCENEBOT = {
  runs: 'Windows 10 and 11',
  price: 'Free',
  zoom: 'Yes, on every click, with the depth and speed of each one adjustable',
  lives: 'On your computer. Nothing is uploaded unless you connect a service of your own',
  editor: 'Yes: trim and cuts, titles, subtitles transcribed on your computer, backgrounds, vertical reels',
  agents: 'Yes: an MCP server inside the app. An agent records a web flow, edits it and exports it'
}
const COMPARED = [
  {
    slug: 'screen-studio',
    name: 'Screen Studio',
    says: 'The Mac recorder known for its automatic zoom, beside a Windows one that agents can run.',
    lede: 'Screen Studio is the recorder that made automatic zoom popular, and it is for the Mac. Scenebot is for Windows, is free, and can be run by an AI agent. If you are on a Mac, this page will mostly tell you to stay where you are.',
    rows: [
      ['Runs on', 'macOS only; its site says there are no near plans for Windows', SCENEBOT.runs],
      ['Price', 'A subscription, monthly or yearly', SCENEBOT.price],
      ['Automatic zoom', 'Yes, from where you clicked', SCENEBOT.zoom],
      ['Where recordings live', 'On your Mac; uploaded when you make a link to share', SCENEBOT.lives],
      ['Editor', 'Yes: trim, cuts, speed, captions made on the Mac', SCENEBOT.editor],
      ['AI agents', 'An MCP server is on its public roadmap as in progress; not released', SCENEBOT.agents]
    ],
    theirs: ['You work on a Mac: Scenebot does not run there.', 'You want the most polished look for recordings you make by hand, and a link to share them from the same app.'],
    ours: ['You work on Windows.', 'You want an agent, or a file of steps, to make the demo and make it again when the app changes.', 'You would rather not pay a subscription for it.'],
    sources: [['screen.studio', 'https://screen.studio/'], ['Pricing', 'https://screen.studio/pricing'], ['Roadmap', 'https://screen.studio/roadmap']]
  },
  {
    slug: 'loom',
    name: 'Loom',
    says: 'Video messages in the cloud for a team, beside a recorder and editor that stays on your computer.',
    lede: 'Loom is for sending a quick video to a colleague: record, and a link is ready. Scenebot is for making a video that will be published: recorded, edited and exported on your own computer. They overlap less than it seems.',
    rows: [
      ['Runs on', 'Windows and macOS apps, a Chrome extension, iOS and Android', SCENEBOT.runs],
      ['Price', 'A free tier with limits on length and number of videos, then a subscription per user', SCENEBOT.price],
      ['Automatic zoom', 'Listed as coming soon on its editing page; click highlights exist on paid plans', SCENEBOT.zoom],
      ['Where recordings live', "In Loom's cloud: a recording is uploaded to your account and gets a link", SCENEBOT.lives],
      ['Editor', 'Yes, in the browser: trim and stitch, edit by transcript, text and arrows, on paid plans', SCENEBOT.editor],
      ['AI agents', "Tools in Atlassian's MCP server to read and organise the video library; none records the screen", SCENEBOT.agents]
    ],
    theirs: ['You want a link to send seconds after you stop recording, with comments and views.', 'Your team already lives in Atlassian tools.', 'You record from a Mac or a phone.'],
    ours: ['The video is for a landing page, a store listing or social media, and has to look edited.', 'Recordings must not leave your computer.', 'You want an agent to record the demo itself, not to file it afterwards.'],
    sources: [['Screen recorder', 'https://www.loom.com/screen-recorder'], ['Pricing', 'https://www.loom.com/pricing'], ['Editing', 'https://www.atlassian.com/software/loom/editing'], ['Platforms', 'https://support.atlassian.com/loom/docs/the-loom-recording-platforms/'], ['MCP tools', 'https://developer.atlassian.com/cloud/rovo-mcp/guides/supported-tools/']]
  },
  {
    slug: 'obs-studio',
    name: 'OBS Studio',
    says: 'The free tool for capturing and streaming anything, beside one that edits what it records.',
    lede: 'OBS Studio is free, open source, runs on three systems and captures or streams almost anything. It does not edit. Scenebot records less ambitiously and then does the part OBS leaves to another program: the zooms, the cuts, the titles and the export.',
    rows: [
      ['Runs on', 'Windows, macOS and Linux', SCENEBOT.runs],
      ['Price', 'Free and open source (GPL v2 or later)', SCENEBOT.price + '. Licensed under the AGPL-3.0; its source is not public yet'],
      ['Automatic zoom', 'Not among the features on its site', SCENEBOT.zoom],
      ['Live streaming', 'Yes: scenes, sources and mixing, live', 'No'],
      ['Editor', 'None: it captures, mixes and encodes', SCENEBOT.editor],
      ['Automation', 'A WebSocket for remote control, scripts in Lua or Python, launch parameters', SCENEBOT.agents]
    ],
    theirs: ['You stream live, or mix several sources and scenes while recording.', 'You are on Linux or a Mac.', 'You need software whose source you can read today.', 'You already edit in another program and only need the capture.'],
    ours: ['You want the recording to come out edited: zoom on clicks, cuts, titles, subtitles, a background.', 'You do not want to learn scenes and sources to record one window.', 'You want an agent to make the whole video, not only to press record.'],
    sources: [['obsproject.com', 'https://obsproject.com/'], ['Download', 'https://obsproject.com/download'], ['Remote control', 'https://obsproject.com/kb/remote-control-guide'], ['Launch parameters', 'https://obsproject.com/kb/launch-parameters'], ['Repository', 'https://github.com/obsproject/obs-studio']]
  },
  {
    slug: 'camtasia',
    name: 'Camtasia',
    says: 'The long-standing recorder and timeline editor for training videos, beside a free one built around agents.',
    lede: 'Camtasia is a complete recorder and timeline editor that many training teams have used for years. Scenebot is younger and narrower, costs nothing, and was built so an AI agent can make the video. Camtasia does more; whether you need the more is the question.',
    rows: [
      ['Runs on', 'Windows and macOS, and a recorder in the browser', SCENEBOT.runs],
      ['Price', 'A yearly subscription, in several tiers', SCENEBOT.price],
      ['Automatic zoom', 'Yes (SmartFocus), applied after recording, from clicks, movement and scrolling', SCENEBOT.zoom],
      ['Where recordings live', 'The desktop app works offline; sharing and some AI features need its cloud', SCENEBOT.lives],
      ['Editor', 'A full timeline editor: callouts, shapes, titles, templates, captions', SCENEBOT.editor],
      ['AI agents', 'An MCP server for editing in a limited preview by application; command-line switches for its Windows recorder', SCENEBOT.agents]
    ],
    theirs: ['You make long training courses and want a deep timeline editor with templates and a library of assets.', 'You work on a Mac.', 'Your company wants a vendor with support and years behind it.'],
    ours: ['You make short product videos and do not need a full timeline.', 'You want it free, with nothing to renew.', 'You want an agent to record and edit the demo today, without applying for a preview.'],
    sources: [['Camtasia', 'https://www.techsmith.com/camtasia/'], ['Store', 'https://www.techsmith.com/store/camtasia'], ['Auto zoom', 'https://www.techsmith.com/camtasia/features/ai-auto-zoom-and-pan/'], ['Recorder command line', 'https://support.techsmith.com/hc/en-us/articles/203728678-Camtasia-Studio-Command-line-switches-and-options-for-automation-with-Camtasia-Recorder'], ['MCP preview', 'https://view.techsmith.com/pages/camtasia-agentic-preview/']]
  }
]
const compared = (c) => ({
  file: `scenebot-vs-${c.slug}.html`,
  kind: 'compare',
  date: READ,
  crumb: `Scenebot and ${c.name}`,
  title: `Scenebot vs ${c.name}: an honest comparison | Scenebot`,
  description: `${c.name} and Scenebot side by side: where each runs, what it costs, automatic zoom, where recordings live, editing and AI agents. With when ${c.name} is the better choice.`,
  h1: `Scenebot and ${c.name}`,
  lede: c.lede,
  says: c.says,
  parts: [
    ['Side by side', table(['', c.name, 'Scenebot'], c.rows.map(([what, theirs, ours]) => [`<strong>${what}</strong>`, theirs, ours]))],
    [`When ${c.name} is the better choice`, list(c.theirs)],
    ['When Scenebot is', list(c.ours), 'Scenebot is young. Its installer is not signed yet, so Windows asks before running it, and it has no version for the Mac or Linux.'],
    [
      'Where this comes from',
      `What is said here about ${c.name} was read on its own pages on 12 December 2026, and products change: check there before you decide. ${c.name} is a name of its owner, who has nothing to do with Scenebot. If something here is wrong, <a href="https://github.com/scenebot-dev/website/issues/new">tell us</a> and it will be corrected.`,
      list(c.sources.map(([name, href]) => `<a href="${href}" rel="nofollow noopener">${name}</a>`))
    ]
  ]
})

export function posts({ shot }) {
  return [
    ...COMPARED.map(compared),
    {
      file: 'blog-demos-that-do-not-go-out-of-date.html',
      kind: 'post',
      date: '2026-12-12',
      crumb: 'Demos that do not go out of date',
      title: 'Product demos that do not go out of date | Scenebot blog',
      description: 'A product demo is out of date the day the interface changes. Scenebot 0.1.4 keeps the steps instead of the video: do it once in a browser, and record it again whenever you want.',
      h1: 'Product demos that do not go out of date',
      lede: 'A demo video is a recording of an interface that will change. Scenebot 0.1.4 keeps the steps instead: do the thing once in a browser, and the video can be made again next week, next release, or on a phone.',
      says: 'Scenebot 0.1.4 records the steps of a web demo, not only the video.',
      image: ['web-scripts', 'The Web scripts view of Scenebot, with the steps of a made-up script'],
      parts: [
        [
          'The video is the wrong thing to keep',
          'Everybody who has recorded a product demo knows the second recording. A button moved, a label changed, the plan names are new, and the video on the landing page shows an app that no longer exists. So you clear an afternoon, rehearse the clicks and record it all again.',
          'What stays true between the two recordings is not the picture. It is the list of things you did: open this page, type a name, pick a plan, press the button. If that list is kept, the picture can be made again by a machine.'
        ],
        [
          'Do it once',
          'Scenebot already played such lists, called web scripts, when an AI agent wrote them. From 0.1.4 you do not need an agent, or to write anything:',
          steps([
            'Open <strong>Web scripts</strong> and click <strong>Record steps</strong>.',
            'A clean browser opens. Do what the video should show, once.',
            'Close it. What you clicked, typed and scrolled is now a script.'
          ]),
          'No video is made while you do it, and nothing leaves your computer. The script is a short list you can read and correct: each step says what it does and what on the page it acts on, by its id or by what a button says.',
          '<strong>Record the video</strong> then plays the steps in a browser of its own. The pointer glides to each target, every click is noted so the camera can move in on it, and the result opens in the editor as a project like any other.'
        ],
        [
          'Passwords stay out of it',
          'A demo of a real product usually starts by signing in, and a list of steps is a file. So what you type in a password field is never read while you record the steps: the step only says that a secret goes there.',
          'When the video is recorded, you choose for each secret: Scenebot asks you for it every time, or keeps it on your computer, encrypted by Windows itself. Either way its value is in no script and no project.'
        ],
        [
          'The same steps, another screen',
          'Because the steps are kept and not the pixels, the same script can be played on another screen. Change <strong>Desktop browser</strong> to <strong>Phone</strong> and the page is served its mobile layout and tapped instead of clicked; the video comes out upright, ready for a reel, and can sit inside the body of a phone.',
          figure(shot('frames', 'A made-up web app recorded as a desktop page inside a browser window, and on a phone inside a phone'), 'One made-up app, recorded twice from the same steps.')
        ],
        [
          'What it does not do yet',
          'It is the first version, and it has only been tried by us. While you record steps, these are not noted: choosing in a drop-down list, dragging, uploading a file, menus that open on hover, new tabs and frames inside a page. Steps can be added by hand for some of them.',
          'If your app breaks it, <a href="https://github.com/scenebot-dev/website/issues/new">tell us where</a>. The <a href="tutorial-web-scripts.html">web scripts tutorial</a> goes through all of it step by step.'
        ]
      ]
    },
    {
      file: 'blog-a-promo-video-from-four-small-files.html',
      kind: 'post',
      date: '2026-12-12',
      crumb: 'A promo video from four small files',
      title: 'A promo video made from four small files | Scenebot blog',
      description: 'How the 45-second Scenebot video was made without opening an editor: four demo files, one command each, and the same command makes it again when the app changes.',
      h1: 'A promo video from four small files',
      lede: 'The video on our product demos page was not edited by hand. It is four scenes, each described in a small file that Scenebot turns into a finished video with one command. This is how, so you can do the same for your product.',
      says: 'How our 45-second video is made by a command, and made again when the app changes.',
      parts: [
        [
          'The video',
          video('promo.mp4', 'promo-poster.jpg', 'The Scenebot promo video: four scenes with captions', 'Four scenes of made-up material. Only the joins between them were made outside Scenebot.'),
          'Everything in it is made up on purpose: the app is a page of ours called "Your app", and the chat with an agent is a page that answers with fixed lines. A promo should not show anybody\'s real data, and it should be possible to make it again on any computer.'
        ],
        [
          'A scene is a file',
          'Scenebot has a mode with no window: <code>--demo</code>. It reads a file that says what to play in a browser, how to edit what was recorded, and how to export it. This is the second scene, shortened:',
          code(`{
  "title": "Demo",
  "script": {
    "viewport": { "width": 1920, "height": 1080 },
    "steps": [
      { "action": "goto", "url": "https://staging.your-app.example/workspaces/new" },
      { "action": "click", "selector": "#name" },
      { "action": "type", "selector": "#name", "text": "Design team" },
      { "action": "click", "selector": "[data-plan=\\"Team\\"]" },
      { "action": "click", "selector": "#create" },
      { "action": "wait_for", "selector": "text=Workspace ready" }
    ]
  },
  "edit": {
    "autoZoom": true,
    "clickEffect": "ripple",
    "canvas": { "background": "gradient", "color": "#0f1730", "color2": "#2a4fd6",
                "scale": 0.76, "x": 0.12, "y": 0.085, "shadow": true,
                "device": "window-dots", "deviceText": "staging.your-app.example/workspaces/new" },
    "overlays": [ { "id": "caption", "kind": "text", "text": "Scenebot plays it, records it and edits it",
                    "x": 0.12, "y": 0.875, "width": 0.8, "height": 0.09,
                    "start": 0, "end": 600, "color": "#ffffff", "fontSize": 0.046 } ]
  },
  "export": { "format": "mp4", "width": 1920 }
}`),
          'And this is the command:',
          code('Scenebot.exe --demo scene.json --out scene.mp4'),
          'It plays the steps, moves the camera in on each click, puts the recording on the background inside a browser window, lays the caption under it and writes the MP4. It ends with an exit code, so it fits in a script.'
        ],
        [
          'The four scenes',
          table(
            ['Scene', 'What the file says'],
            [
              ['The request', 'Type a sentence into the made-up chat, wait for its last line. A title card before it.'],
              ['The demo', 'Fill in the form of the made-up app, with auto-zoom and a ripple on each click.'],
              ['On a phone', 'The same steps with <code>"device": "phone"</code>, in a wide frame, inside the body of a phone.'],
              ['The steps', 'A picture of the Web scripts view, held for five seconds. A title card after it.']
            ]
          ),
          'The title cards at the two ends are part of the first and the last file (<code>intro</code> and <code>outro</code> in the edit), dissolved into the video. The four videos are then put one after another with ffmpeg, which is the one thing Scenebot did not do.'
        ],
        [
          'Why bother',
          list([
            'When the app changes, the command makes the video again. Nobody rehearses clicks.',
            'The files live with the code, so a change to the look of the video is a change someone can review.',
            'A desktop version and a phone version come from the same steps.'
          ]),
          'The script that makes ours is in the <a href="https://github.com/scenebot-dev/website/blob/main/demo-source/make-promo.mjs">website\'s repository</a>, with the two made-up pages it records. The <a href="product-demos.html">product demos page</a> says more about demo files.'
        ]
      ]
    }
  ]
}
