(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(el); });

  // header turns dark over dark sections
  const hdr = $('#hdr');
  const darks = $$('[data-dark]');
  const setHdr = () => {
    const y = hdr.offsetHeight / 2;
    hdr.classList.toggle('is-dark', darks.some(d => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom > y; }));
  };
  addEventListener('scroll', setHdr, { passive: true }); setHdr();

  // mobile menu
  const burger = $('.burger');
  burger.addEventListener('click', () => {
    const open = hdr.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('.hdr nav a').forEach(a => a.addEventListener('click', () => hdr.classList.remove('open')));

  // research: sticky list follows the feature in view
  const links = $$('.caps__nav a, .doc__nav a');
  const feats = links.map(a => $(a.getAttribute('href')));
  const onCaps = () => {
    const mid = innerHeight * 0.45;
    let cur = 0;
    feats.forEach((f, i) => { if (f.getBoundingClientRect().top < mid) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
  };
  addEventListener('scroll', onCaps, { passive: true }); onCaps();

  // KV cache grid
  const kv = $('#kv');
  if (kv) {
    const cells = Array.from({ length: 96 }, () => kv.appendChild(document.createElement('i')));
    let used = 30;
    const paint = () => {
      cells.forEach((c, i) => { c.className = i < used - 6 ? 'r' : i < used ? 'n' : ''; });
    };
    paint();
    if (!reduce) setInterval(() => { used = used >= 90 ? 30 : used + 6; paint(); }, 1400);
  }

  // product tabs with ruler mark
  const tabs = $$('.ticks [role=tab]');
  const mark = $('#mark');
  const place = t => { if (mark) mark.style.left = (t.offsetLeft + t.offsetWidth / 2) + 'px'; };
  const select = t => {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      const p = $('#' + x.getAttribute('aria-controls'));
      p.hidden = !on; p.classList.toggle('on', on);
    });
    place(t);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus();
    });
  });
  if (tabs.length) { place(tabs[0]); addEventListener('resize', () => place($('.ticks [aria-selected=true]'))); }

  // product tabs cycle on their own until the visitor takes over
  const runs = $('.runs');
  if (runs && tabs.length > 1 && !reduce) {
    let stopped = false, hover = false, seen = false;
    new IntersectionObserver(es => { seen = es[0].isIntersecting; }, { threshold: 0.4 }).observe(runs);
    runs.addEventListener('pointerenter', () => hover = true);
    runs.addEventListener('pointerleave', () => hover = false);
    runs.addEventListener('focusin', () => hover = true);
    runs.addEventListener('focusout', () => hover = false);
    tabs.forEach(t => t.addEventListener('click', e => { if (e.isTrusted) stopped = true; }));
    setInterval(() => {
      if (stopped || hover || !seen || document.hidden) return;
      const i = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
      select(tabs[(i + 1) % tabs.length]);
    }, 4500);
  }

  // journal: expanding cards
  const stories = $$('.story');
  const openStory = s => stories.forEach(x => { const on = x === s; x.classList.toggle('on', on); x.setAttribute('aria-expanded', on); });
  stories.forEach(s => {
    s.addEventListener('click', e => { if (!e.target.closest('a')) openStory(s); });
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { if (e.target === s) { e.preventDefault(); openStory(s); } } });
  });

  // FAQ
  $$('.qa').forEach(q => {
    const b = $('button', q);
    b.addEventListener('click', () => {
      const open = !q.hasAttribute('open');
      q.toggleAttribute('open', open); b.setAttribute('aria-expanded', open);
    });
  });

  // copy email
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1600); } catch { }
  }));

  // footer wordmark: fit to the frame, and light the outline under the cursor
  const word = $('.word');
  if (word) {
    const fit = () => {
      word.style.fontSize = '200px';
      const w = $('.word__base', word).getBoundingClientRect().width || 1;
      word.style.fontSize = (200 * (word.clientWidth - 6) / w) + 'px';
    };
    fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);
    const ftr = word.closest('.ftr');
    ftr.addEventListener('pointermove', e => {
      const r = word.getBoundingClientRect();
      word.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      word.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  // waveform: hairlines under a few slow oscillations (decorative, not data)
  const cv = $('#wave');
  if (cv) {
    const ctx = cv.getContext('2d');
    let w, h, t = 0;
    const size = () => { const r = devicePixelRatio || 1; w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0); };
    const y = (x, k) => h * 0.55 + Math.sin(x / w * Math.PI * 2 * (1.2 + k * .35) + t * (0.6 + k * .2) + k) * h * (0.22 - k * .05) * Math.sin(Math.PI * x / w);
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let x = 0; x < w; x += 5) {
        const yy = y(x, 0);
        const g = ctx.createLinearGradient(0, yy, 0, h);
        g.addColorStop(0, 'rgba(14,11,10,.32)'); g.addColorStop(1, 'rgba(14,11,10,0)');
        ctx.fillStyle = g; ctx.fillRect(x, yy, 1, h - yy);
      }
      [0, 1, 2].forEach(k => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) { const v = y(x, k); x ? ctx.lineTo(x, v) : ctx.moveTo(x, v); }
        ctx.strokeStyle = k ? `rgba(14,11,10,${.22 - k * .06})` : 'rgba(255,106,43,.9)';
        ctx.lineWidth = k ? 1 : 1.5; ctx.stroke();
      });
      t += 0.01;
      if (!reduce) requestAnimationFrame(draw);
    };
    size(); draw(); addEventListener('resize', () => { size(); if (reduce) draw(); });
  }
})();

/* Exploded stack figure, carried over from the lab site. */
(function () {
  /* ---- Fig. 1: exploded stack ---- */
  var root = document.querySelector('[data-stack]');
  if (!root) return;
  var MARK = 'M217.001 0.76607C247.485 -3.94617 277.083 13.4639 287.832 42.4446L345.923 199.067C356.002 226.242 346.944 256.819 323.707 274.081L211.823 357.193C189.307 373.918 158.628 374.295 135.709 358.128L27.5856 281.855C4.51337 265.579 -5.44566 236.242 2.94145 209.24L48.1097 63.8258C55.4887 40.0703 75.7267 22.6058 100.258 18.8138L217.001 0.76607ZM181.289 345.307C187.086 344.133 192.681 341.703 197.649 338.012L309.532 254.9C313.265 252.127 316.416 248.81 318.942 245.126L125.304 153.316L181.289 345.307ZM26.3138 242.734C29.1263 250.46 34.2357 257.359 41.2854 262.332L149.409 338.604C151.381 339.995 153.446 341.187 155.573 342.192L101.167 155.605L26.3138 242.734ZM128.908 128.62L326.185 222.155C326.234 217.218 325.398 212.217 323.607 207.387L265.515 50.7644C262.635 42.9992 257.617 36.5435 251.323 31.9055L128.908 128.62ZM71.661 68.551C71.3664 69.3298 71.0918 70.1197 70.8426 70.9218L30.2642 201.559L92.9129 128.634L71.661 68.551ZM222.753 24.0868C222.047 24.159 221.339 24.25 220.631 24.3596L103.885 42.4049C98.715 43.2042 93.8485 44.965 89.4809 47.5078L112.116 111.495L222.753 24.0868Z';
  var NS = 'http://www.w3.org/2000/svg', svg = root.querySelector('svg');
  var CX = 250, GAP = 110, TOP = 140;
  var L = [   // top to bottom
    { k: 'apps', h: 112, t: 12, n: '01' }, { k: 'model', h: 112, t: 8, n: '02' },
    { k: 'engine', h: 112, t: 8, n: '03', dashed: true }, { k: 'silicon', h: 124, t: 14, n: '04' }
  ];
  function el(tag, at, p) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; }
  function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function detail(k, g, h) {
    var i, j, s;
    if (k === 'apps') { el('rect', { x: -86, y: -86, width: 172, height: 172, rx: 8, class: 'd' }, g);
      el('path', { d: MARK, class: 'mark' }, el('g', { transform: 'rotate(-45) scale(0.33) translate(-174.5 -185)' }, g)); }
    if (k === 'system') { el('rect', { x: -88, y: -36, width: 42, height: 78, rx: 8, class: 'd' }, g); el('rect', { x: 18, y: -58, width: 72, height: 52, rx: 3, class: 'd' }, g);
      el('path', { d: 'M 32 -6 L 78 -6 L 86 8 L 24 8 Z', class: 'd' }, g); el('path', { d: 'M -46 2 L -22 2 L -12 -8 L 8 -8 L 18 -18', class: 'd' }, g); }
    if (k === 'model') { s = 172 / 11; for (i = 0; i < 11; i++) for (j = 0; j < 11; j++) el('rect', { x: -86 + i * s + 1.5, y: -86 + j * s + 1.5, width: s - 3, height: s - 3, class: 'f', style: 'opacity:' + (0.18 + rnd() * 0.82).toFixed(2) }, g); }
    if (k === 'engine') for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) el('rect', { x: -82 + i * 42, y: -82 + j * 42, width: 34, height: 34, class: 'd' }, g);
    if (k === 'silicon') { el('rect', { x: -84, y: -84, width: 168, height: 168, class: 'd' }, g);
      for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) el('rect', { x: -74 + i * 51, y: -74 + j * 51, width: 44, height: 44, class: 'd' }, g);
      for (i = 0; i < 13; i++) { s = -h + 20 + i * ((2 * h - 40) / 12);
        el('rect', { x: s - 3.5, y: -h + 7, width: 7, height: 12, class: 'f' }, g); el('rect', { x: s - 3.5, y: h - 19, width: 7, height: 12, class: 'f' }, g);
        el('rect', { x: -h + 7, y: s - 3.5, width: 12, height: 7, class: 'f' }, g); el('rect', { x: h - 19, y: s - 3.5, width: 12, height: 7, class: 'f' }, g); } }
  }
  var groups = {};
  L.slice().reverse().forEach(function (ly) {
    var i = L.indexOf(ly), h = ly.h, t = ly.t, cy = TOP + i * GAP + (ly.k === 'silicon' ? 24 : 0);
    function iso(x, y, z) { return [CX + (x - y) * 0.866, cy + (x + y) * 0.5 - z]; }
    var g = el('g', { class: 'pl' + (ly.dashed ? ' pl--dashed' : '') }, svg);
    el('polygon', { class: 'side', points: pts([iso(-h, h, t), iso(h, h, t), iso(h, h, 0), iso(-h, h, 0)]) }, g);
    el('polygon', { class: 'side', points: pts([iso(h, h, t), iso(h, -h, t), iso(h, -h, 0), iso(h, h, 0)]) }, g);
    el('polygon', { class: 'top', points: pts([iso(-h, -h, t), iso(h, -h, t), iso(h, h, t), iso(-h, h, t)]) }, g);
    detail(ly.k, el('g', { transform: 'matrix(0.866 0.5 -0.866 0.5 ' + CX + ' ' + (cy - t) + ')' }, g), h);
    var c = iso(h, -h, t);
    el('line', { class: 'leader', x1: c[0] + 6, y1: c[1], x2: 520, y2: c[1] }, g);
    el('text', { x: 526, y: c[1] + 4 }, g).textContent = ly.n;
    groups[ly.k] = g;
  });
  var items = [].slice.call(root.querySelectorAll('.stack__list li')), pinned = null;
  function show(k) {
    svg.classList.toggle('has-on', !!k);
    items.forEach(function (li) { var on = li.dataset.k === k; li.classList.toggle('is-on', on); groups[li.dataset.k].classList.toggle('is-on', on); });
  }
  items.forEach(function (li) {
    var b = li.querySelector('button'), k = li.dataset.k;
    li.addEventListener('mouseenter', function () { show(k); });
    li.addEventListener('mouseleave', function () { show(pinned); });
    b.addEventListener('focus', function () { show(k); });
    b.addEventListener('blur', function () { show(pinned); });
    b.addEventListener('click', function () { pinned = pinned === k ? null : k;
      items.forEach(function (o) { o.querySelector('button').setAttribute('aria-pressed', o.dataset.k === pinned ? 'true' : 'false'); }); show(pinned || k); });
    groups[k].style.cursor = 'pointer';
    groups[k].addEventListener('mouseenter', function () { show(k); });
    groups[k].addEventListener('mouseleave', function () { show(pinned); });
    groups[k].addEventListener('click', function () { b.click(); });
  });
})();

/* journal filter */
(function(){
  var btns=document.querySelectorAll('[data-flt]'),list=document.getElementById('entries'),none=document.getElementById('none');
  if(!btns.length||!list)return;
  btns.forEach(function(b){b.addEventListener('click',function(){
    var k=b.getAttribute('data-flt'),n=0;
    btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    list.querySelectorAll('a').forEach(function(a){var show=k==='All'||a.getAttribute('data-kind')===k;a.hidden=!show;if(show)n++});
    if(none)none.hidden=n>0;
  })});
})();

/* light / dark toggle */
(() => {
  const root = document.documentElement;
  const sync = () => document.querySelectorAll('.theme').forEach(b =>
    b.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'));
  document.querySelectorAll('.theme').forEach(b => b.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('oscilla-theme', next); } catch (e) {}
    sync();
  }));
  sync();
})();
