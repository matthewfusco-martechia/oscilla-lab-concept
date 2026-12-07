/* Oscilla lab: hero background, ten variants to choose from (prototype picker, bottom right of the hero).
   All are abstract artwork, not data. Still frame under reduced motion; paused when off-screen or hidden.
   Pick with the buttons or ?bg=1..10; the choice is remembered. */
(function () {
  var hero = document.querySelector('.hero--decode'); if (!hero) return;
  var cv = document.createElement('canvas'); cv.className = 'hero__bg'; cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.firstChild);
  var ctx = cv.getContext('2d');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, x0 = 0, CW = 8, FS = 13, CH = 24;
  var LINES = [
    'how far can intelligence go on the hardware you already own',
    'the model runs on the device itself, not in the cloud',
    'your data is already on your device',
    'the hardware is ready',
    'open models, your choice',
    'what we learn, we ship'
  ];
  var NOISE = '01<>/\\[]{}=+*#%&$@?!:;^~|', RAMP = ' .·:-=+*#%@', HEX = '0123456789abcdef';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(s) { return s.charAt(rnd(s.length)); }
  function em(a) { return 'rgba(255,106,43,' + a + ')'; }
  function field(x, y, t) { return (Math.sin(x * 0.011 + t * 0.6) + Math.sin(y * 0.017 - t * 0.45) + Math.sin((x + y) * 0.008 + t * 0.3) + Math.sin(Math.sqrt(x * x + y * y) * 0.012 - t * 0.5)) / 4; }
  function clear() { ctx.clearRect(0, 0, W, H); }
  var S = {};   // per-variant state, rebuilt on init

  var V = [
    { name: 'Decode', fps: 15,
      init: function () { S.cols = Math.ceil((W - x0) / CW); S.rows = []; for (var i = 0, n = Math.floor(H / CH); i < n; i++) S.rows.push(S.mk(still)); },
      pre: function () { S.mk = function (done) { var s = '', i = rnd(LINES.length), n = S.cols; while (s.length < n + 60) { s += LINES[i++ % LINES.length] + '   /   '; }
        return { t: s.substr(rnd(40), n), front: done ? n + 1 : rnd(n + 20) - 20, speed: 0.25 + Math.random() * 0.55, hold: 40 + rnd(90) }; }; },
      frame: function () { clear();
        for (var j = 0; j < S.rows.length; j++) { var r = S.rows[j], y = j * CH + 5, f = r.front;
          if (r.front < S.cols + 4) r.front += r.speed; else if (--r.hold < 0) { S.rows[j] = S.mk(false); S.rows[j].front = -rnd(12); }
          for (var i = 0; i < S.cols; i++) { var c, a;
            if (i < f - 3) { c = r.t.charAt(i); if (c === ' ') continue; a = 0.5; }
            else if (i <= f) { c = pick(NOISE); a = 0.95; }
            else { if ((i * 7 + j * 13) % 5 > 2) continue; c = pick(NOISE); a = 0.16; }
            ctx.fillStyle = em(a); ctx.fillText(c, x0 + i * CW, y); } } } },

    { name: 'Token stream', fps: 12,
      init: function () { S.n = Math.floor(H / CH); S.cols = Math.ceil((W - x0) / CW) - 2; S.rows = []; S.cur = 0; S.wait = 0;
        for (var i = 0; i < S.n; i++) S.rows.push({ w: [], x: 0 }); if (still) for (var k = 0; k < S.n * 9; k++) S.step(); },
      pre: function () { S.words = LINES.join(' ').split(' ');
        S.step = function () { var r = S.rows[S.cur], w = S.words[rnd(S.words.length)];
          if (r.x + w.length > S.cols * (0.5 + 0.5 * Math.random())) { S.cur++; if (S.cur >= S.n) { S.cur = 0; for (var i = 0; i < S.n; i++) S.rows[i] = { w: [], x: 0 }; } return; }
          r.w.push({ s: w, x: r.x, age: 0 }); r.x += w.length + 1; }; },
      frame: function () { clear(); if (--S.wait < 0) { S.step(); S.wait = rnd(2); }
        for (var j = 0; j < S.n; j++) { var r = S.rows[j], y = j * CH + 5;
          for (var i = 0; i < r.w.length; i++) { var t = r.w[i], px = x0 + CW + t.x * CW; t.age++;
            if (t.age < 6) { ctx.fillStyle = em(0.22 - t.age * 0.03); ctx.fillRect(px - 2, y - 3, t.s.length * CW + 4, FS + 6); }
            ctx.fillStyle = em(t.age < 6 ? 0.95 : 0.42); ctx.fillText(t.s, px, y); }
          if (j === S.cur) { ctx.fillStyle = em(0.9); ctx.fillRect(x0 + CW + r.x * CW, y - 1, CW, FS + 2); } } } },

    { name: 'ASCII field', fps: 12,
      init: function () {}, pre: function () {},
      frame: function (t) { clear(); var ch = 18;
        for (var y = 4; y < H; y += ch) for (var x = x0; x < W; x += CW * 1.5) {
          var v = (field(x, y * 1.6, t) + 1) / 2, c = RAMP.charAt(Math.floor(v * (RAMP.length - 0.01)));
          if (c === ' ') continue; ctx.fillStyle = em(0.1 + v * v * 0.6); ctx.fillText(c, x, y); } } },

    { name: 'Dot matrix', fps: 30,
      init: function () {}, pre: function () {},
      frame: function (t) { clear(); var g = 16, cx = W * 0.92, cy = H * 0.45;
        for (var y = g / 2; y < H; y += g) for (var x = x0 + g / 2; x < W; x += g) {
          var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)), v = 0.5 + 0.5 * Math.sin(d * 0.028 - t * 1.6);
          v = v * v; ctx.fillStyle = em(0.08 + v * 0.62); var s = 1 + v * 3.2; ctx.fillRect(x - s / 2, y - s / 2, s, s); } } },

    { name: 'Oscilloscope', fps: 30,
      init: function () {}, pre: function () {},
      frame: function (t) { clear(); var k, x, y;
        ctx.lineWidth = 1; ctx.strokeStyle = em(0.09);
        for (y = 0.5; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(W, y); ctx.stroke(); }
        for (x = x0 + 0.5; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (k = 0; k < 4; k++) { ctx.beginPath(); ctx.strokeStyle = em(k === 0 ? 0.85 : 0.5 - k * 0.1); ctx.lineWidth = k === 0 ? 1.5 : 1;
          for (x = x0; x <= W; x += 3) { var u = (x - x0) / (W - x0), env = Math.sin(u * Math.PI) * (0.5 + 0.5 * u);
            y = H * 0.5 + env * H * (0.26 - k * 0.04) * Math.sin(u * (7 + k * 2.3) - t * (1.1 + k * 0.35) + k * 1.3) + env * 10 * Math.sin(u * 41 + t * 3 + k);
            if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
          ctx.stroke(); } } },

    { name: 'Chip floorplan', fps: 30,
      init: function () { S.b = []; (function cut(x, y, w, h, d) {
          if (d > 5 || w < 46 || h < 40 || (d > 2 && Math.random() < 0.22)) { S.b.push({ x: x, y: y, w: w, h: h, p: Math.random() * 6.28, s: 0.3 + Math.random() * 0.9, grid: Math.random() < 0.4 }); return; }
          var f = 0.32 + Math.random() * 0.36; if (w > h * 1.1) { cut(x, y, w * f, h, d + 1); cut(x + w * f, y, w * (1 - f), h, d + 1); } else { cut(x, y, w, h * f, d + 1); cut(x, y + h * f, w, h * (1 - f), d + 1); }
        })(x0 + 8, 10, W - x0 - 18, H - 20, 0); },
      pre: function () {},
      frame: function (t) { clear(); ctx.lineWidth = 1;
        for (var i = 0; i < S.b.length; i++) { var b = S.b[i], v = Math.pow(0.5 + 0.5 * Math.sin(t * b.s + b.p), 10), x = Math.round(b.x) + 3.5, y = Math.round(b.y) + 3.5, w = b.w - 6, h = b.h - 6;
          if (v > 0.02) { ctx.fillStyle = em(v * 0.3); ctx.fillRect(x, y, w, h); }
          ctx.strokeStyle = em(0.2 + v * 0.6); ctx.strokeRect(x, y, w, h);
          if (b.grid) { ctx.fillStyle = em(0.16 + v * 0.5); for (var gy = y + 7; gy < y + h - 5; gy += 8) for (var gx = x + 7; gx < x + w - 5; gx += 8) ctx.fillRect(gx, gy, 3, 3); } } } },

    { name: 'Bit rain', fps: 14,
      init: function () { S.c = []; for (var x = x0; x < W; x += CW * 2.2) S.c.push({ x: x, y: Math.random() * H * 1.4 - H * 0.4, v: 5 + Math.random() * 11, n: 6 + rnd(16) }); },
      pre: function () {},
      frame: function () { clear();
        for (var i = 0; i < S.c.length; i++) { var c = S.c[i]; c.y += c.v; if (c.y - c.n * 17 > H) { c.y = -rnd(200); c.v = 5 + Math.random() * 11; c.n = 6 + rnd(16); }
          for (var k = 0; k < c.n; k++) { var y = Math.floor((c.y - k * 17) / 17) * 17; if (y < -17 || y > H) continue;
            ctx.fillStyle = em(k === 0 ? 0.95 : 0.5 * (1 - k / c.n)); ctx.fillText(((i * 31 + Math.floor(y / 17) * 17 + (k === 0 ? rnd(2) : 0)) % 3) ? '0' : '1', c.x, y); } } } },

    { name: 'Hex dump', fps: 12,
      init: function () { S.n = Math.floor(H / CH); S.per = Math.max(4, Math.floor(((W - x0) / CW - 12) / 3)); S.r = []; S.y = 0;
        for (var j = 0; j < S.n; j++) { var a = []; for (var i = 0; i < S.per; i++) a.push(pick(HEX) + pick(HEX)); S.r.push(a); } },
      pre: function () {},
      frame: function () { clear(); S.y = (S.y + 0.18) % (S.n + 6);
        for (var j = 0; j < S.n; j++) { var d = Math.abs(j - S.y), hot = d < 2.5 ? 1 - d / 2.5 : 0, y = j * CH + 5, adr = (0x4000 + j * S.per).toString(16);
          ctx.fillStyle = em(0.3 + hot * 0.5); ctx.fillText('0x' + adr, x0 + CW, y);
          for (var i = 0; i < S.per; i++) { if (hot > 0.3 && Math.random() < 0.18) S.r[j][i] = pick(HEX) + pick(HEX);
            var z = S.r[j][i] === '00' || (i * 5 + j * 3) % 7 === 0; ctx.fillStyle = em((z ? 0.14 : 0.3) + hot * 0.6); ctx.fillText(S.r[j][i], x0 + CW * (10 + i * 3), y); } } } },

    { name: 'Flow lines', fps: 30, trail: true,
      init: function () { S.p = []; for (var i = 0; i < 700; i++) S.p.push({ x: x0 + Math.random() * (W - x0), y: Math.random() * H, l: rnd(120) }); clear();
        if (still) for (var k = 0; k < 140; k++) this.frame(3); },
      pre: function () {},
      frame: function (t) { ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,0.03)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = em(0.85);
        for (var i = 0; i < S.p.length; i++) { var p = S.p[i], a = field(p.x * 1.3, p.y * 1.3, t * 0.25) * Math.PI * 2.2;
          p.x += Math.cos(a) * 1.5; p.y += Math.sin(a) * 1.5; ctx.fillRect(p.x, p.y, 1.5, 1.5);
          if (--p.l < 0 || p.x < x0 || p.x > W || p.y < 0 || p.y > H) { p.x = x0 + Math.random() * (W - x0); p.y = Math.random() * H; p.l = 60 + rnd(140); } } } },

    { name: 'Scan grid', fps: 30,
      init: function () { S.g = 44; S.hot = {}; }, pre: function () {},
      frame: function (t) { clear(); var g = S.g, x, y, w = W - x0, sx = x0 + ((t * 90) % (w + 240)) - 120;
        ctx.lineWidth = 1; ctx.strokeStyle = em(0.16);
        for (y = 0.5; y < H; y += g) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(W, y); ctx.stroke(); }
        for (x = x0 + 0.5; x < W; x += g) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (y = 0; y < H; y += g) for (x = x0; x < W; x += g) { var k = x + ':' + y, d = sx - x;
          if (d > 0 && d < 4 && Math.random() < 0.35) S.hot[k] = 1;
          if (S.hot[k]) { S.hot[k] *= 0.972; if (S.hot[k] < 0.03) delete S.hot[k]; else { ctx.fillStyle = em(S.hot[k] * 0.42); ctx.fillRect(x + 1, y + 1, g - 1, g - 1); } }
          ctx.fillStyle = em(0.38); ctx.fillRect(x - 3, y, 7, 1); ctx.fillRect(x, y - 3, 1, 7); }
        var gr = ctx.createLinearGradient(sx - 110, 0, sx, 0); gr.addColorStop(0, em(0)); gr.addColorStop(1, em(0.2));
        ctx.fillStyle = gr; ctx.fillRect(sx - 110, 0, 110, H); ctx.fillStyle = em(0.9); ctx.fillRect(sx, 0, 1, H); } }
  ];

  var cur = 0, on = false, seen = true, last = 0, t0 = performance.now();
  try { var q = /[?&]bg=(\d+)/.exec(location.search), s = q ? q[1] : localStorage.getItem('oscilla-hero-bg'); if (s && V[s - 1]) cur = s - 1; } catch (e) {}
  function size() {
    var r = hero.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.font = '400 ' + FS + 'px "Geist Mono", ui-monospace, monospace'; ctx.textBaseline = 'top';
    CW = ctx.measureText('M').width || 8; x0 = W > 760 ? Math.round(W * 0.34) : 0;   // nothing is drawn under the start of the headline
    S = {}; V[cur].pre(); V[cur].init(); V[cur].frame(still ? 3 : (performance.now() - t0) / 1000);
  }
  function loop(t) { if (!on) return; if (t - last > 1000 / V[cur].fps - 2) { last = t; V[cur].frame((t - t0) / 1000); } requestAnimationFrame(loop); }
  function sync() { var want = !still && seen && !document.hidden; if (want && !on) { on = true; requestAnimationFrame(loop); } else if (!want) on = false; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });

  /* prototype picker */
  var bar = document.createElement('div'); bar.className = 'hero__pick'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Background animation');
  var lab = document.createElement('span'); lab.className = 'hero__pick-name'; bar.appendChild(lab);
  var btns = V.map(function (v, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = (i < 9 ? '0' : '') + (i + 1); b.title = v.name;
    b.setAttribute('aria-label', v.name); b.addEventListener('click', function () { cur = i; try { localStorage.setItem('oscilla-hero-bg', i + 1); } catch (e) {} mark(); size(); }); bar.appendChild(b); return b; });
  function mark() { lab.textContent = V[cur].name; btns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === cur ? 'true' : 'false'); }); }
  hero.appendChild(bar); mark();

  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { size(); sync(); });
})();
