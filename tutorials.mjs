// The tutorials of the website: one page per task, written from the app's own labels. build.mjs turns each
// into a page with the same template as the other text pages. Words in <strong> are what the app shows.

const steps = (items) => `<ol class="steps">${items.map((i) => `<li>${i}</li>`).join('')}</ol>`
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
const table = (head, rows) =>
  `<div class="table"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const figure = (img, caption) => `<figure>${img}<figcaption>${caption}</figcaption></figure>`

// The four layouts of a video over the recording, drawn: the recording in blue, the video in red.
const diagram = (w, h, rec, cam, round) => {
  const k = 120 / Math.max(w, h)
  const [W, H] = [w * k, h * k]
  const r = (b) => `x="${(b[0] * W).toFixed(1)}" y="${(b[1] * H).toFixed(1)}" width="${(b[2] * W).toFixed(1)}" height="${(b[3] * H).toFixed(1)}"`
  const camera = round
    ? `<ellipse cx="${((cam[0] + cam[2] / 2) * W).toFixed(1)}" cy="${((cam[1] + cam[3] / 2) * H).toFixed(1)}" rx="${((cam[2] / 2) * W).toFixed(1)}" ry="${((cam[3] / 2) * H).toFixed(1)}" fill="#ff4d5e"/>`
    : `<rect ${r(cam)} fill="#ff4d5e"/>`
  return `<svg viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${W.toFixed(0)}" height="${H.toFixed(0)}" role="img" aria-hidden="true"><rect width="100%" height="100%" fill="#101726"/>${rec ? `<rect ${r(rec)} fill="#3566f0"/>` : ''}${camera}</svg>`
}
const layouts = () => {
  const row = (name, wide, tall) => `<div class="layout"><div class="pair">${wide}${tall}</div><span>${name}</span></div>`
  const s = 0.3164
  return `<div class="layouts" role="img" aria-label="The four layouts on a wide frame and on a vertical one: the recording in blue, the webcam in red">
${row('Circle', diagram(16, 9, [0, 0, 1, 1], [0.82, 0.7, 0.15, 0.26], true), diagram(9, 16, [0, 0.342, 1, s], [0.52, 0.705, 0.46, 0.26], true))}
${row('Split screen', diagram(16, 9, [0, 0.15, 0.7, 0.7], [0.7, 0, 0.3, 1]), diagram(9, 16, [0, 0, 1, s], [0, s, 1, 1 - s]))}
${row('Split, this first', diagram(16, 9, [0.3, 0.15, 0.7, 0.7], [0, 0, 0.3, 1]), diagram(9, 16, [0, 1 - s, 1, s], [0, 0, 1, 1 - s]))}
${row('Full frame', diagram(16, 9, null, [0, 0, 1, 1]), diagram(9, 16, null, [0, 0, 1, 1]))}
</div>`
}

export function tutorials({ shot }) {
  return [
    {
      file: 'tutorial-record-your-screen.html',
      crumb: 'Record your screen',
      title: 'How to record your screen with Scenebot | Tutorial',
      description: 'Record a screen or a window with sound and a webcam: the countdown, the floating bar to pause and stop, the shortcuts, and what happens when you stop.',
      h1: 'Record your screen',
      lede: 'A recording in Scenebot is a project: the video, where you clicked and where the pointer went. This is how to make one, from the form to the editor.',
      says: 'A screen or a window, with sound and a webcam, and the bar to pause and stop.',
      parts: [
        [
          'Start a recording',
          steps([
            'Open Scenebot and click <strong>New recording</strong>, the first card of your projects.',
            'Give it a <strong>Title</strong> if you like. Without one it is called "Untitled recording"; it can be renamed later.',
            'Choose the <strong>Source</strong>: a whole screen or one window. A window opened after the list was made appears with the <strong>↻</strong> button beside it.',
            'Tick the sound you want: <strong>Computer audio</strong> (what the computer plays) and <strong>Microphone</strong> (your voice). Both can be on.',
            'Click <strong>Start recording</strong>. A countdown runs in the middle of the screen, then the recording begins.'
          ]),
          'Scenebot keeps its own windows out of the video, so it does not matter where its window is while you record.'
        ],
        [
          'The options of the form',
          table(
            ['Option', 'What it does'],
            [
              ['<strong>Show shortcuts</strong>', 'Notes the shortcuts you press (Ctrl + S, Alt + Tab, Esc…) so the video can show them as badges. Only shortcuts: what you type is never noted.'],
              ['<strong>Camera</strong>', 'Records a webcam along with the screen, as its own video in the project. See <a href="tutorial-webcam.html">Record with your webcam</a>.'],
              ['<strong>Template</strong>', 'A look you saved in the editor (background, zoom, texts, sound, subtitles) put on the recording as soon as it is saved.']
            ]
          )
        ],
        [
          'While it records',
          figure(shot('recording-bar', 'The recording bar: a red dot, the time recorded, a pause button and a stop button'), 'The bar that floats over the screen while you record. It is not in the video.'),
          'A small bar floats over the screen with a pulsing red dot and the time recorded so far.',
          list([
            '<strong>Pause</strong> stops the recording without ending it: the dot turns amber and the time stands still. The same button resumes.',
            '<strong>Stop</strong> ends the recording and saves it.',
            'Drag the bar by any part but its buttons to move it out of the way. It never takes the focus from the window you are recording.'
          ]),
          'Two shortcuts work from any app, with Scenebot out of sight: <strong>Ctrl + Shift + F9</strong> starts and stops a recording, and <strong>Ctrl + Shift + F10</strong> pauses and resumes it. They are listed in <strong>Preferences</strong> &gt; <strong>Recording</strong>.'
        ],
        [
          'When you stop',
          'The bar and the window say <strong>Saving…</strong> for a moment, a little longer when a camera was recorded. Then the editor opens on what you just recorded.',
          'To go back to your projects instead, open <strong>Preferences</strong> (the gear), choose <strong>Recording</strong> and turn off <strong>Open the editor when a recording ends</strong>. The new recording is then the first card of the list; a click on it opens the editor.'
        ],
        [
          'The countdown',
          'In <strong>Preferences</strong> &gt; <strong>Recording</strong>, <strong>Countdown before a recording starts</strong> can be Off, 3, 5 or 10 seconds. Clicking the button again while it counts cancels it.'
        ]
      ]
    },
    {
      file: 'tutorial-webcam.html',
      crumb: 'Webcam and its layouts',
      title: 'Record with a webcam and choose its layout | Scenebot tutorial',
      description: 'Record your webcam with the screen, see yourself while recording, and place it in the video: a circle, a split screen for reels, or the whole frame.',
      h1: 'Record with your webcam, and choose its layout',
      lede: 'The webcam is recorded as its own video beside the screen, so nothing is decided while you record: in the editor it can be a circle in a corner, half of a split screen, or the whole frame.',
      says: 'See yourself while you record, then make it a circle, a split screen or the whole frame.',
      parts: [
        [
          'Record the webcam',
          steps([
            'In the recording form, choose your webcam in <strong>Camera</strong>. (The row only shows when the computer has a camera.)',
            'Beside it, choose what the video starts as: <strong>In a corner</strong> (a round picture over the recording) or <strong>To cut to</strong> (another camera to switch to in the editor).',
            'Your picture appears in a small round window over the screen. Move it wherever you like and check how you are framed.',
            'Click <strong>Start recording</strong>. The round window stays up until you stop.'
          ]),
          'The round window is only for you: it is kept out of the recording, like the bar. What it shows is what the video will have, not a mirror. The × that appears when the pointer is over it puts it away.'
        ],
        [
          'Choose a layout in the editor',
          layouts(),
          steps([
            'In the editor, click the webcam on the video (or its bar on the timeline) to select it.',
            'In its panel, <strong>Layout</strong> has four buttons: <strong>Circle</strong>, <strong>Split screen</strong>, <strong>Split, this first</strong> and <strong>Full frame</strong>. Click one.',
            'Adjust it: <strong>Zoom</strong> and the two sliders beside it (↔ ↕) choose which part of the webcam shows inside its shape. Holding Alt and dragging on it does the same.'
          ]),
          table(
            ['Layout', 'What you get'],
            [
              ['<strong>Circle</strong>', 'A round picture in the bottom right corner, over the recording. How a recording with a camera starts.'],
              ['<strong>Split screen</strong>', 'The frame shared between the two. In a vertical or square video the recording is on top and the webcam underneath; in a wide one they are side by side.'],
              ['<strong>Split, this first</strong>', 'The same with the webcam first: on top, or on the left.'],
              ['<strong>Full frame</strong>', 'The webcam takes the whole frame for as long as it is on.']
            ]
          ),
          'Each click on a layout is one step: <strong>Undo</strong> (Ctrl + Z) takes it back.'
        ],
        [
          'For a reel',
          steps([
            'In the <strong>Frame</strong> card choose <strong>9:16 · vertical (reels, shorts)</strong>.',
            'Select the webcam and click <strong>Split screen</strong>. The screen goes on top, whole and as wide as the frame; you take the rest underneath.',
            'Use <strong>Zoom</strong> and ↕ to frame your face in your part.'
          ]),
          'A split shows the recording whole, so it switches the frame to <strong>Fit</strong>. If you change the shape of the video afterwards, click the layout again: the recording goes back to the middle when the frame changes.'
        ],
        [
          'Good to know',
          list([
            'A layout is for the whole video. What can change over time is when the webcam is on: <strong>From (s)</strong> and <strong>To (s)</strong> in its panel. A webcam at <strong>Full frame</strong> for ten seconds is a cut to you and back.',
            '<strong>Rectangle</strong>, <strong>Rounded</strong> and <strong>Circle</strong> change only its shape; <strong>Border</strong> and <strong>Shadow</strong> its edge.',
            'Recorded <strong>To cut to</strong>, the webcam is in the <strong>Cameras</strong> card instead: it fills the frame during the stretches you give it, and director mode switches to it live.'
          ])
        ]
      ]
    },
    {
      file: 'tutorial-auto-zoom.html',
      crumb: 'Auto-zoom and clicks',
      title: 'Auto-zoom on clicks, click effects and the pointer | Scenebot tutorial',
      description: 'Make the camera follow each click: how deep and how fast it zooms, one click at a time, with click effects and a bigger pointer.',
      h1: 'Auto-zoom, click effects and the pointer',
      lede: 'Scenebot notes where you click while you record. In the editor that becomes a camera that moves in on each click, without keyframes.',
      says: 'The camera follows each click: how deep, how fast, and which clicks.',
      image: ['app-editor', 'The Scenebot editor with a recording, its timeline and the side panel'],
      parts: [
        [
          'Turn it on',
          'A recording with clicks starts with auto-zoom on. It is in the <strong>Zoom and clicks</strong> card: <strong>Auto-zoom: follow each click with the camera</strong>. Play the video to see it.',
          list([
            'The slider beside it is how far the camera goes in, from 1.2× to 3×.',
            '<strong>Motion</strong> is how fast it moves in and back out, for the whole video.',
            'A recording with no clicks, or an imported video, has nothing to follow: the card says so.'
          ])
        ],
        [
          'One click at a time',
          'Each click is a dot on the timeline. Click a dot to select that click; its own controls appear in the card:',
          list([
            '<strong>Zoom in on it</strong>: untick it and the camera stays wide through that click.',
            '<strong>Depth</strong> and <strong>Motion</strong> for this click only, when it should be closer or calmer than the rest.'
          ])
        ],
        [
          'Click effects',
          '<strong>Click effect</strong> marks each click in the picture: <strong>Ripple</strong>, <strong>Flash</strong>, <strong>Spot</strong>, or <strong>None</strong>.'
        ],
        [
          'The pointer',
          '<strong>Pointer</strong> draws another pointer over the recorded one, so it can be seen in a small video: <strong>Bigger arrow</strong>, <strong>Highlight</strong> or <strong>Ring</strong>, with its size and colour. <strong>Smooth the pointer\'s path</strong> evens out a shaky hand.'
        ],
        [
          'Shortcuts on the video',
          'If you ticked <strong>Show shortcuts</strong> when recording, each shortcut you pressed shows as a badge at its moment. <strong>Show the shortcuts pressed</strong>, in the same card, turns them off and on.'
        ]
      ]
    },
    {
      file: 'tutorial-trim-and-cut.html',
      crumb: 'Trim, cut and speed',
      title: 'Trim, cut, speed up and add transitions | Scenebot tutorial',
      description: 'Take out the start, the end and the mistakes in the middle, change the speed, put a transition on the cuts and clean the sound.',
      h1: 'Trim, cut, speed and transitions',
      lede: 'Nothing here touches the recording: the edit is a list of what to leave out, applied when you export. Everything can be undone, today or next month.',
      says: 'Take out the start, the end and the mistakes; speed, transitions and cleaner sound.',
      image: ['transitions', 'The gallery of transitions in the Scenebot editor'],
      parts: [
        [
          'Trim the start and the end',
          steps([
            'Move the playhead to where the video should begin and click <strong>Start here</strong>.',
            'Move it to where it should end and click <strong>End here</strong>.',
            '<strong>Reset trim</strong> brings the whole recording back.'
          ]),
          'The two numbers, <strong>Start (s)</strong> and <strong>End (s)</strong>, can also be typed.'
        ],
        [
          'Cut something out of the middle',
          steps([
            'Put the playhead on the part to take out.',
            'Click the scissors beside the time. One second is cut out at the playhead.',
            'Drag the edges of the cut on the timeline until it covers exactly what should go.'
          ]),
          'Every cut is listed in the <strong>Cuts</strong> card, where it can be removed. With a transcript there is a quicker way: see <a href="tutorial-subtitles.html">Subtitles and cutting by text</a>.'
        ],
        [
          'Transitions on the cuts',
          'By default a cut is a plain cut. Each one has a mark on the timeline: click it to open the gallery of transitions (dissolve, through black or white, slides, wipes, zoom, blur) and pick one for that cut. In the <strong>Cuts</strong> card, the button that says <strong>Cut</strong> chooses one for all of them, and the list beside it how long it takes (0.3 to 1.5 s).',
          'A transition is made of what was cut, so the video is exactly as long as with plain cuts and nothing after it moves.'
        ],
        [
          'Speed',
          '<strong>Speed</strong> in the <strong>Video</strong> card plays the whole video from 0.5× to 4×. Subtitles, music and overlays keep their place.',
          '<strong>Fade in</strong> and <strong>Fade out</strong> bring the video up from black and down to it, with its sound.'
        ],
        [
          'Cleaner sound',
          'In the <strong>Sound</strong> card, the cleaning list takes hum and noise out of the recording\'s own sound (light or strong), and <strong>Even loudness</strong> brings it to one level. The preview plays the sound as recorded: <strong>Listen</strong> plays eight seconds cleaned, to judge it before exporting.'
        ]
      ]
    },
    {
      file: 'tutorial-titles-and-background.html',
      crumb: 'Titles and background',
      title: 'Titles, shapes, background, cover and ending | Scenebot tutorial',
      description: 'Add titles with a look, arrows and shapes, pictures, music and a voice-over; put the video on a background, in a phone or a browser window; add a cover and an ending.',
      h1: 'Titles, shapes and the background',
      lede: 'Everything laid over the video is an overlay: it has a place, a moment it comes on and a moment it goes. The editor shows it exactly as the export will draw it.',
      says: 'Titles with a look, arrows, pictures, music, a background, a cover and an ending.',
      image: ['app-styles', 'The gallery of title styles in the Scenebot editor'],
      parts: [
        [
          'Add something',
          'The strip beside the video has a tool for each kind. Click one to add it in the middle of the video at the playhead, or drag it onto the video where it should go.',
          table(
            ['Tool', 'For'],
            [
              ['Text', 'A title or a note.'],
              ['Rectangle, Ellipse, Arrow', 'Pointing at something.'],
              ['Block', 'Covering or dimming part of the picture, such as a name or a key.'],
              ['Image', 'A logo or any picture from your computer.'],
              ['Video', 'Another video on top, such as a webcam recorded separately.'],
              ['Music', 'A sound file played along with the recording.'],
              ['Voice-over', 'A voice of this computer reads what you write, from the playhead on.']
            ]
          )
        ],
        [
          'Place it and time it',
          list([
            'Drag it on the video to move it, and its corner to resize it.',
            'Its bar on the timeline is when it shows: drag the bar, or its ends. <strong>From (s)</strong> and <strong>To (s)</strong> in its panel are the same numbers.',
            '<strong>Duplicate</strong> makes another like it; <strong>Delete</strong> removes it.'
          ])
        ],
        [
          'Titles with a look',
          'A text can be plain or have a look: a label, a banner, a quote, neon, a stamp and more. Click the styles button in the strip to open the gallery and pick one by eye, or <strong>See all</strong> in the panel of a selected text to change its style.',
          list([
            'Words between asterisks are the marked ones: <code>Ship it *today*</code> draws "today" in the accent colour.',
            'When a look has several lines, the first is the small label above the title.'
          ])
        ],
        [
          'A background',
          'In the <strong>Background</strong> card, tick <strong>Put the video on a background</strong>. The video becomes a window on a colour, a gradient or an image of yours.',
          list([
            '<strong>Size</strong> is how much of the frame the video takes, and <strong>Centre</strong> puts it back in the middle.',
            '<strong>Corners</strong> rounds the video\'s corners, and <strong>Shadow</strong> lifts it off the background.'
          ])
        ],
        [
          'A phone, a tablet or a browser window around it',
          'With the video on a background, <strong>Frame</strong> in the same card draws something around it:',
          figure(shot('frames', 'A web app inside a browser window frame, and the same app on a phone inside a phone frame'), 'A browser window with dots on the left, and a phone. Both are drawn by Scenebot around the recording.'),
          table(
            ['Frame', 'What is drawn'],
            [
              ['<strong>Browser, dots on the left</strong>', 'A window with a title bar above the video: three dots, and an address bar in the middle.'],
              ['<strong>Browser, buttons on the right</strong>', 'The same window with the address on the left and its three buttons at the far end.'],
              ['<strong>Phone</strong>', 'The body of a phone, with its buttons on its long sides. It follows the shape of the video, upright or on its side.'],
              ['<strong>Tablet</strong>', 'A wider edge, with the camera in it.']
            ]
          ),
          list([
            'The list beside it makes the frame <strong>Dark</strong> or <strong>Light</strong>.',
            'For a browser, <strong>Address</strong> is what its address bar says. A page recorded by an AI agent starts with its own address there.',
            'If the frame would not be whole on the picture, the video is made a little smaller and the frame is put in the middle. <strong>Size</strong> still changes it afterwards.',
            'A phone and a tablet have corners of their own, so <strong>Corners</strong> is off for them.'
          ]),
          'The phone and the tablet suit a page recorded on that screen. An agent can record one that way: see <a href="product-demos.html">Product demos</a>.'
        ],
        [
          'A cover and an ending',
          'Above the timeline there are two blocks at the ends of the video. Click the first to add a cover and the last to add an ending: a title card, or a video of yours. Each is chosen from a gallery of looks, has its own length, and meets the video by a cut, through black or by a dissolve. The × beside a block removes it.'
        ],
        [
          'Use the same look again',
          '<strong>Save as template…</strong> in the <strong>Template</strong> menu at the top saves the look of this video (background, zoom settings, the texts you choose, sound, subtitles) to put on others. A template can also be chosen in the recording form, so every new recording starts with it.'
        ]
      ]
    },
    {
      file: 'tutorial-subtitles.html',
      crumb: 'Subtitles and cutting by text',
      title: 'Subtitles, their look, and cutting the video by its text | Scenebot tutorial',
      description: 'Transcribe on your own computer, correct the subtitles, give them a look, light up each word, cut pauses and fillers, and export an .srt file.',
      h1: 'Subtitles, and cutting by the text',
      lede: 'Scenebot writes down what is said on your own computer: no upload, no account. The transcript becomes the subtitles, and a way of cutting the video by reading it.',
      says: 'Transcribe on your computer, style the subtitles, and cut by reading.',
      image: ['subtitles', 'Subtitles with a look over a video in the Scenebot editor'],
      parts: [
        [
          'Transcribe',
          steps([
            'In the <strong>Transcript</strong> card choose the language, or leave <strong>Detect language</strong>.',
            'Choose how careful it should be: <strong>Fast</strong>, <strong>Balanced</strong> or <strong>Best</strong>. Better takes longer.',
            'Click <strong>Transcribe</strong>.'
          ]),
          'The first time, Scenebot asks before downloading the speech engine and a model. After that it works offline.'
        ],
        [
          'Correct them',
          'The subtitles are listed in the card. Click one to go to its moment, and edit its text to correct it. <strong>Reset</strong> goes back to what was heard.'
        ],
        [
          'Their look',
          list([
            '<strong>Size</strong>, the colour, <strong>Dark plate</strong> behind them, and whether they sit at the <strong>Bottom</strong>, the <strong>Middle</strong> or the <strong>Top</strong>.',
            'A look like the titles have: choose one in the list, or click <strong>See all</strong> to pick it by eye.',
            '<strong>Light up each word as it is said</strong> colours each word at its moment, the way reels do.'
          ])
        ],
        [
          'Cut by reading',
          'Each subtitle has <strong>Cut</strong>: it takes that sentence out of the video. <strong>Keep</strong> brings it back.',
          list([
            '<strong>Cut the pauses</strong> takes out the stretches of more than a second in which nothing is said.',
            '<strong>Cut the fillers</strong> takes out the ums and ahs the transcript wrote down. It only knows the ones the transcriber kept, which are not all of them.'
          ]),
          'These are ordinary cuts: they show on the timeline and in the <strong>Cuts</strong> card, and can have transitions.'
        ],
        [
          'Other languages',
          'Scenebot does not translate by itself. An AI agent connected over MCP can read the subtitles, translate them and save the translation; <strong>Language</strong> in the card then chooses which one the video shows.'
        ],
        [
          'As a file',
          '<strong>Subtitles (.srt)</strong> in the Export menu writes the subtitles the video shows as a file to upload beside it, timed for the finished video: trim, cuts and speed included.'
        ]
      ]
    },
    {
      file: 'tutorial-reels-and-people.html',
      crumb: 'Reels, people and director mode',
      title: 'Make vertical reels, follow people and cut live | Scenebot tutorial',
      description: 'Give a video another shape, find the people in it and follow who you choose, cut between them in director mode, and find reels in a long video.',
      h1: 'Reels, people and director mode',
      lede: 'A wide recording can become a vertical video without recording it again: the frame takes another shape and decides, moment by moment, which part of the picture shows.',
      says: 'Another shape, the frame on who you choose, live cuts, and reels out of a long video.',
      image: ['people', 'The people found in a video, each with a row on the timeline, in the Scenebot editor'],
      parts: [
        [
          'Give the video another shape',
          'In the <strong>Frame</strong> card choose the shape: <strong>16:9 · wide</strong>, <strong>9:16 · vertical (reels, shorts)</strong>, <strong>1:1 · square</strong> or <strong>4:5 · portrait</strong>.',
          list([
            '<strong>Fill</strong> crops the recording to fill the frame. Drag on the preview to choose which part shows, and <strong>Zoom</strong> to go in.',
            '<strong>Fit</strong> shows the whole recording inside the frame, on its background.',
            '<strong>Move here</strong> makes the frame move to where it is now from the playhead on, so it can follow the action.'
          ])
        ],
        [
          'Find the people',
          steps([
            'With a shape chosen and <strong>Fill</strong>, click <strong>Find people</strong>. The video is looked through on your computer.',
            'Each person found gets a name you can change and a row on the timeline.',
            'Go to a moment and give the frame to somebody "from here", like switching cameras. Their stretches are bars you can drag.'
          ]),
          list([
            '<strong>Choose who to follow</strong>: in a video with an audience or passers-by, point at the faces that matter and only those people are looked for.',
            'The <strong>⋯</strong> of a person shows their faces to check; one that is not them can be taken away, and two that are the same person merged.',
            'Tick two or three people and they share the frame, stacked or side by side.',
            '<strong>Follow who speaks</strong> gives the frame to whoever seems to be talking. It is a guess from mouths and sound: check it.'
          ])
        ],
        [
          'Director mode',
          '<strong>Director mode</strong> shows the whole recording, a camera on each person and the result at once. Play the video and click a camera to cut to it, as in a live programme; pause, and what you cut replaces what was there. It is one step to undo.'
        ],
        [
          'Other cameras',
          '<strong>Add camera</strong> in the <strong>Cameras</strong> card brings in another video of the same moment. Scenebot lines it up by its sound, and it fills the frame for the stretches you give it. <strong>Cut by sound</strong> switches to whichever camera\'s own microphone is loudest.'
        ],
        [
          'Reels out of a long video',
          steps([
            'Transcribe the video first.',
            'In the <strong>Clips</strong> card click <strong>Find reels</strong>, choose how many, and click <strong>Find</strong>.',
            'Tick the ones you want and click <strong>Add as clips</strong>. With <strong>Also make the vertical version</strong>, a 9:16 version of the project is made with them.',
            '<strong>Export all clips</strong> writes each as its own video.'
          ]),
          'A reel never begins or ends in the middle of a sentence. With a language model connected in Preferences (your own key), the parts are chosen by what is said; without one, by the pace of the speech, which finds clean cuts rather than interesting ones.',
          'From the projects window, <strong>Another format</strong> on a card makes a copy of a finished edit for another shape.'
        ]
      ]
    },
    {
      file: 'tutorial-web-scripts.html',
      crumb: 'Web scripts',
      title: 'Record a web demo by doing it once | Scenebot tutorial',
      description: 'Do something once on a web page and Scenebot keeps the steps: correct them, then record the video as often as you want, on a desktop or a phone screen.',
      h1: 'Web scripts',
      lede: 'A web script is the steps of something done on a web page: open it, click here, type there. Scenebot plays them in a browser of its own and records the video. Because the steps are kept, the video can be made again when the page changes.',
      says: 'Do it once in a browser, keep the steps, and record the video whenever you want.',
      image: ['web-scripts', 'The Web scripts view of Scenebot: two scripts on the left and the eight steps of one of them, with a secret in place of the password'],
      parts: [
        [
          'Record the steps',
          steps([
            'In the main window, click <strong>Web scripts</strong>, then <strong>Record steps</strong>.',
            'Write the address of the page to start on and choose the screen: a desktop browser, a phone or a tablet.',
            'Click <strong>Open the browser</strong>. A clean browser opens, signed out of everything.',
            'Do what the video should show, once. What you click, type and scroll becomes steps; the count goes up in Scenebot as you go.',
            'Close that browser, or click <strong>Finish</strong>. The script is kept under the name of the page.'
          ]),
          'No video is made while you record steps, and nothing leaves your computer.'
        ],
        [
          'Correct them',
          'Each step is a row: what it does, what on the page it acts on, and the pause after it. Changes are saved as you make them; while a step is incomplete, a line says which one and nothing is saved.',
          table(
            ['Step', 'What it does'],
            [
              ['<strong>Go to</strong>', 'Opens an address. The first step is always one.'],
              ['<strong>Click</strong>', 'Clicks something, or taps it on a mobile screen.'],
              ['<strong>Type</strong>', 'Types a text into a field, key by key.'],
              ['<strong>Press</strong>', 'Presses a key or a chord: Enter, Tab, Control+A.'],
              ['<strong>Point at</strong>', 'Moves the pointer over something, for menus that open that way.'],
              ['<strong>Scroll</strong>', 'Scrolls by a number of pixels, or until something is in view.'],
              ['<strong>Wait</strong>', 'Waits a fixed time.'],
              ['<strong>Wait for</strong>', 'Waits until something appears. Steadier than a fixed wait.']
            ]
          ),
          'A step names what it acts on by an id or by what a button says, such as <code>button:has-text("Save")</code>. If a step stops working after the page changes, that is the field to correct.',
          'The arrows move a step earlier or later, × takes it out, and <strong>Add a step</strong> puts a new one at the end.'
        ],
        [
          'Passwords and other secrets',
          'What you type in a password field is never read while recording steps. The step only says that a secret goes there, and its value is in no script and no project.',
          list([
            '<strong>Keep it</strong> stores the value on your computer, encrypted, and the video is recorded without asking.',
            'Otherwise Scenebot asks for it each time you record the video, and types it into the page only.',
            'Tick <strong>Secret</strong> on any Type step to treat its text the same way.'
          ]),
          'The browser that plays a script starts signed out, so a script for a page behind a sign-in has to sign in as its first steps.'
        ],
        [
          'Record the video',
          steps([
            'Choose the screen at the top of the script. The same steps can be recorded on a desktop browser and on a phone.',
            'Click <strong>Record the video</strong>. The steps are played out of sight; a line shows how far they have got.',
            'The video opens in the editor as a new project, with every click noted for <a href="tutorial-auto-zoom.html">auto-zoom</a>.'
          ]),
          'Record it again whenever the page changes: the script stays in <strong>Web scripts</strong>.'
        ],
        [
          'What is not recorded yet',
          'Choosing in a drop-down list, dragging, uploading a file, menus that open on hover, new tabs and frames inside a page are not noted while you record steps. Add those steps by hand where you can, such as <strong>Point at</strong> for a menu.',
          '<strong>Copy as JSON</strong> gives the script as an AI agent takes it; see <a href="mcp.html">Scenebot for AI agents</a>. A script with a secret can only be recorded from the app.'
        ]
      ]
    },
    {
      file: 'tutorial-export-and-share.html',
      crumb: 'Export and share',
      title: 'Export a video and share it with a link | Scenebot tutorial',
      description: 'Choose where the video is going and export it as MP4 or GIF; upload it to your own bucket with a page to share it, and tell your workflows.',
      h1: 'Export and share',
      lede: 'Exporting applies the edit to the recording and writes a new file. The recording stays as it was, so the same project can be exported again in another size or shape.',
      says: 'MP4 or GIF for where it is going, and a link to share it from your own bucket.',
      image: ['export', 'The Export menu of the Scenebot editor'],
      parts: [
        [
          'Export',
          steps([
            'Open the <strong>Export</strong> menu at the top of the editor.',
            'In <strong>For</strong>, choose where the video is going. That fills in the settings below, which can still be changed.',
            'Click <strong>MP4 video</strong>. The bar at the top shows how far it has got; <strong>In background</strong> hides the windows while it works.'
          ]),
          table(
            ['Setting', 'What it is'],
            [
              ['<strong>Resolution</strong>', 'The size of the video. It is never made bigger than the recording.'],
              ['<strong>Quality</strong>', 'How good the picture is and how big the file. Higher levels take longer.'],
              ['<strong>Frames per second</strong>', 'More makes zooms and moving titles smoother; it adds no detail the recording lacks.'],
              ['<strong>MP4 codec</strong>', 'H.264 plays everywhere. HEVC makes a smaller file of the same picture and takes longer.']
            ]
          )
        ],
        [
          'Other things to export',
          list([
            '<strong>Animated GIF</strong>, for a short loop in a README or a chat.',
            '<strong>Subtitles (.srt)</strong>, the subtitles as a file, timed for the finished video.',
            '<strong>The video without the edit</strong>, whole and as it was recorded.',
            '<strong>Export all clips</strong> in the <strong>Clips</strong> card, each clip as its own video.'
          ]),
          'A project can also be exported from its card in the projects window, without opening the editor.'
        ],
        [
          'Share it with a link',
          'Scenebot has no cloud of its own. To share by link, connect a storage bucket of yours (Amazon S3, Cloudflare R2, MinIO, Backblaze B2):',
          steps([
            'Open <strong>Preferences</strong> &gt; <strong>Connections</strong> and add a <strong>Bucket</strong> connection with its name, region and keys.',
            'From then on every finished export is uploaded there, with a page to share it by: the video in a player, its title and, when it has subtitles, what is said in it with a search box.',
            'A notification offers the link; a click copies it.'
          ]),
          'With a public address for the bucket the links never expire; without one each link is signed and lasts seven days.'
        ],
        [
          'Tell your workflows',
          'A webhook connection tells another service when an export is finished, with the link in the message: to post it to a channel, ask for approval or publish it. See the <a href="webhooks.html">webhooks guide</a>.'
        ]
      ]
    }
  ]
}
