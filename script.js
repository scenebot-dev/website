// Counting a download, only where a counter was put on the site (see ANALYTICS in build.mjs): a click on a link to
// the releases is told to whichever of them is there. Without one, nothing happens.
(function () {
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href*="/releases"]')
    if (!link) return
    try {
      if (window.umami && window.umami.track) window.umami.track('Download')
      else if (window.plausible) window.plausible('Download')
    } catch (_) {}
  })
})();

// The menu in the bar: its button opens and closes it; Escape, a click outside it or a choice in it closes it.
(function () {
  var bar = document.getElementById('bar')
  var button = document.getElementById('menuButton')
  if (!bar || !button) return
  function set(open) {
    bar.classList.toggle('open', open)
    button.setAttribute('aria-expanded', String(open))
  }
  button.addEventListener('click', function () {
    set(!bar.classList.contains('open'))
  })
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !bar.classList.contains('open')) return
    set(false)
    button.focus()
  })
  document.addEventListener('click', function (e) {
    if (!bar.contains(e.target) || (e.target.closest && e.target.closest('.mega a'))) set(false)
  })
})();

// The hero's one sequence: the agent's calls light up one after another while the video they made plays beside
// them. It starts when the stage comes into view, and again only when asked.
(function () {
  var stage = document.getElementById('stage')
  var video = document.getElementById('demo')
  var again = document.getElementById('again')
  if (!stage || !video || !again) return

  // Before each call lights up, and then before the line that says it is done.
  var PAUSES = [600, 2600, 2600, 1800]
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var timer = null

  function show(step) {
    stage.dataset.step = String(step)
  }

  function play() {
    clearTimeout(timer)
    var step = 0
    show(0)
    video.currentTime = 0
    var playing = video.play()
    // A browser that will not start a video by itself gets its controls instead.
    if (playing && playing.catch) playing.catch(function () { video.controls = true })
    ;(function next() {
      if (step >= PAUSES.length) return
      timer = setTimeout(function () {
        step++
        show(step)
        next()
      }, PAUSES[step])
    })();
  }

  again.addEventListener('click', play)

  // With motion turned down, or without the means to tell when it is in view, everything is shown finished and the
  // video waits to be played.
  if (still || !('IntersectionObserver' in window)) {
    video.controls = true
    video.loop = false
    return show(4)
  }

  var seen = new IntersectionObserver(
    function (entries) {
      if (!entries[0].isIntersecting) return
      seen.disconnect()
      play()
    },
    { threshold: 0.35 }
  )
  seen.observe(stage)
})();
