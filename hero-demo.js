/* Animated hero: icon → click → Mac window → type → reply streams → pull back. Loops. */
(function () {
  const band = document.querySelector('.hd');
  if (!band) return;
  const stage = band.querySelector('.hd__stage');
  const win = band.querySelector('.hd__win');
  const icon = band.querySelector('.hd__icon');
  const cur = band.querySelector('.hd__cur');
  const typed = band.querySelector('.hd__type .t');
  const chat = band.querySelector('.hd__chat');
  const msg = band.querySelector('.hd__msg');
  const rep = band.querySelector('.hd__rep');
  const PROMPT = 'Turn my market notes into a short shopping list.';
  const REPLY = ['Here’s a short list from this morning’s notes:', '• Two loaves of rye', '• Pears, if they’re still firm', '• Coffee beans from the corner stall'];

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { band.classList.add('hd--static'); return; }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(band);
  const waitVisible = async () => { while (!visible || document.hidden) await sleep(300); };

  // camera: put point (px,py) of the window (0..1) at band center, scaled by s
  function cam(px, py, s, dur) {
    stage.style.transitionDuration = (dur || 1400) + 'ms';
    if (!s) { stage.style.transform = 'none'; return; }
    const x = win.offsetLeft + px * win.offsetWidth, y = win.offsetTop + py * win.offsetHeight;
    stage.style.transform = `translate(${band.clientWidth / 2 - s * x}px,${band.clientHeight / 2 - s * y}px) scale(${s})`;
  }
  function cursorTo(el, fx, fy) {
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(), k = s.width / stage.offsetWidth;
    cur.style.left = ((r.left - s.left) / k + r.width * fx) + 'px';
    cur.style.top = ((r.top - s.top) / k + r.height * fy) + 'px';
  }

  async function run() {
    for (;;) {
      await waitVisible();
      // reset
      band.classList.remove('s-icon','s-press','s-open','s-typing','s-chat','s-out'); typed.textContent = ''; rep.innerHTML = ''; cam(0, 0, 0, 1);
      cur.style.transitionDuration = '0ms'; cur.style.left = '78%'; cur.style.top = '84%';
      await sleep(60); cur.style.transitionDuration = '';
      band.classList.add('s-icon');
      await sleep(900);
      cursorTo(icon.querySelector('img'), .55, .6);
      await sleep(1100);
      band.classList.add('s-press'); await sleep(180); band.classList.remove('s-press');
      await sleep(250);
      band.classList.add('s-open');
      await sleep(1500);
      // focus composer
      cursorTo(win, .45, .88);
      cam(.5, .86, 1.9);
      await sleep(1500);
      band.classList.add('s-typing');
      for (const ch of PROMPT) { typed.textContent += ch; await sleep(38 + Math.random() * 40); }
      await sleep(500);
      // send
      band.classList.add('s-chat'); typed.textContent = '';
      cam(.6, .34, 1.7);
      await sleep(900);
      for (const line of REPLY) {
        const p = document.createElement('p'); rep.appendChild(p);
        for (const w of line.split(' ')) { p.textContent += (p.textContent ? ' ' : '') + w; await sleep(70 + Math.random() * 60); }
        await sleep(160);
      }
      await sleep(700);
      // sidebar pass, then pull back
      cam(.13, .45, 1.6, 1800);
      await sleep(2200);
      cam(0, 0, 0, 1600);
      await sleep(4200);
      band.classList.add('s-out');
      await sleep(900);
    }
  }
  run();
})();
