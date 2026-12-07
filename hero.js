/* Oscilla lab: hero background. Scrambled glyphs resolve, left to right, into lines from the page.
   Abstract artwork, not data. Still frame under reduced motion; paused when off-screen or hidden. */
(function () {
  var hero = document.querySelector('.hero--decode'); if (!hero) return;
  var cv = document.createElement('canvas'); cv.className = 'hero__bg'; cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.firstChild);
  var ctx = cv.getContext('2d');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, x0 = 0, CW = 8, FS = 13, CH = 24, cols = 0, rows = [];
  var LINES = [
    'pushing the limits of local intelligence',
    'how far can intelligence go on the hardware you already own',
    'the model runs on the device itself, not in the cloud',
    'your data is already on your device',
    'the hardware is ready',
    'open models, your choice',
    'what we learn, we ship'
  ];
  var NOISE = '01<>/\\[]{}=+*#%&$@?!:;^~|';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function noise() { return NOISE.charAt(rnd(NOISE.length)); }
  function em(a) { return 'rgba(255,106,43,' + a + ')'; }
  function row(done) {
    var s = '', i = rnd(LINES.length); while (s.length < cols + 60) s += LINES[i++ % LINES.length] + '   /   ';
    return { t: s.substr(rnd(40), cols), front: done ? cols + 1 : rnd(cols + 20) - 20, speed: 0.25 + Math.random() * 0.55, hold: 40 + rnd(90) };
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (var j = 0; j < rows.length; j++) {
      var r = rows[j], y = j * CH + 5, f = r.front;
      if (!still) { if (r.front < cols + 4) r.front += r.speed; else if (--r.hold < 0) { rows[j] = row(false); rows[j].front = -rnd(12); } }
      for (var i = 0; i < cols; i++) {
        var c, a;
        if (i < f - 3) { c = r.t.charAt(i); if (c === ' ') continue; a = 0.5; }          // resolved
        else if (i <= f) { c = noise(); a = 0.95; }                                       // the decoding edge
        else { if ((i * 7 + j * 13) % 5 > 2) continue; c = noise(); a = 0.16; }           // not yet decoded
        ctx.fillStyle = em(a); ctx.fillText(c, x0 + i * CW, y);
      }
    }
  }
  function size() {
    var r = hero.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.font = '400 ' + FS + 'px "Geist Mono", ui-monospace, monospace'; ctx.textBaseline = 'top';
    CW = ctx.measureText('M').width || 8; x0 = W > 760 ? Math.round(W * 0.34) : 0;   // nothing is drawn under the start of the headline
    cols = Math.ceil((W - x0) / CW); rows = [];
    for (var i = 0, n = Math.floor(H / CH); i < n; i++) rows.push(row(still));
    frame();
  }
  var on = false, seen = true, last = 0;
  function loop(t) { if (!on) return; if (t - last > 64) { last = t; frame(); } requestAnimationFrame(loop); }
  function sync() { var want = !still && seen && !document.hidden; if (want && !on) { on = true; requestAnimationFrame(loop); } else if (!want) on = false; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { size(); sync(); });
})();
