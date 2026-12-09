// Walk film "Rock on": Forty-Eight Lights, a take written for the 78 s walk film (no cuts), locked to it (song time = film time).
// Concert lights go over the pre-rendered film as a layer; the lyrics bar is the homepage's Rock on bar.
// Plain script, no build step; like sky.js it only reads intro.js's DOM (.pi-ov, .pi-scroll, .pi-hud, .pi-chips, .pi-snd).
(() => {
'use strict';
const BASE = '/film/rock/';
// a company's 'Next stop' film (intro.js sets window.__piFilm) is INS s longer: its song has an 8 s bridge from the outro at
// 66.43 s (a beat before "Night falls"), and every lyric from there on is 8 s later, so the song stays locked to the film.
const PF = window.__piFilm || {}, INS = (PF.ins || 0) / 30, NSAT = PF.at || 1e9, NSF = PF.ins || 0;
// the walk sings take v5; a company film sings the same take with its 8 s bridge (one outro bar looped 3x, at the beat before 'Night falls')
const SONG = BASE + (INS ? `forty-eight-lights-walk-v5-${PF.for}.mp3` : 'forty-eight-lights-walk-v5.mp3'), LYRICS = BASE + (INS ? `forty-eight-lights-walk-v5-${PF.for}.json` : 'forty-eight-lights-walk-v5.json');
const DUR = 78.0 + INS;              // the film: 2340 frames at 30 fps; the song is locked to it this far
const SONG_LEN = 96.32 + INS;       // then its own outro plays on over the night sky (the film holds its last frame) and fades
const SKY = 66.8 + INS;              // from here the lights fade so the real skill sky reads
const BEAT = 60 / (86.0 * 1.0384); // v5: 86 bpm played 3.8% faster
const COLOURS = ['#ff2d75', '#2dc8ff', '#ffc62d', '#a23cff', '#2dffaa'];
const PLACES = { manipal: 'Manipal', 'vision-lab': 'Vision Lab', 'learning-tower': 'Learning Tower', gmng: 'GMNG', 'xy-ads': 'XY Ads', library: 'The Library',
  'lisbon-mba': 'Lisbon + MIT', sovena: 'Sovena', 'mr-neo': 'MR Neo', 'lara-hotel': 'Lará', 'hobby-park': 'Hobby Park', 'post-office': 'Post Office', 'your-plot': 'The empty plot' };
const CREDIT = 'Lyrics written from my real career. Music made with Google Lyria.';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function boot(n) {
  const ov = document.querySelector('.pi-ov'), scroller = ov && ov.querySelector('.pi-scroll'), hud = ov && ov.querySelector('.pi-hud'),
    chips = ov && ov.querySelector('.pi-chips'), film = ov && ov.querySelector('.pi-film'), snd = ov && ov.querySelector('.pi-snd');
  if (!scroller || !hud || !chips || !film) { if (n < 80) setTimeout(() => boot(n + 1), 250); return; }

  // ---------- the button: first in the film's chip row, so it only exists in the film view ----------
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'rw-btn'; btn.setAttribute('aria-pressed', 'false');
  btn.setAttribute('aria-label', 'Rock on: play the song for this walk'); btn.title = 'Rock on: play the song for this walk';
  btn.innerHTML = '<span class="horns" aria-hidden="true">🤘</span><span class="lbl">Rock on</span><span class="sub">· watch it with the song</span>';
  const lbl = btn.querySelector('.lbl');
  chips.prepend(btn);

  // ---------- lights over the film ----------
  const fx = document.createElement('div'); fx.className = 'rw-fx'; fx.setAttribute('aria-hidden', 'true');
  const tint = document.createElement('div'); tint.className = 'rw-tint';
  const edge = document.createElement('div'); edge.className = 'rw-edge';
  const flashEl = document.createElement('div'); flashEl.className = 'rw-flash';
  const beams = [0.12, 0.37, 0.63, 0.88].map((x, i) => {
    const el = document.createElement('div'); el.className = 'rw-beam'; el.style.left = (x * 100) + '%'; el.style.setProperty('--c', COLOURS[i % COLOURS.length]);
    return { el, x, phase: i * 1.7, side: x < 0.5 ? 1 : -1 };
  });
  fx.append(tint, ...beams.map(b => b.el), edge, flashEl);
  film.after(fx);

  // ---------- the song ----------
  const audio = new Audio(); audio.preload = 'none'; audio.src = SONG;
  // the loading screen asks for the song's header while it plays (src/ui/next-loader.js): Rock on then starts at once
  addEventListener('lx:preload', () => { if (audio.preload === 'none' && audio.paused && !audio.currentTime) { audio.preload = 'metadata'; audio.load(); } }, { once: true });
  let ctx = null, analyser = null, bins = null;
  function wire() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = ctx.createAnalyser(); analyser.fftSize = 256; bins = new Uint8Array(analyser.frequencyBinCount);
      ctx.createMediaElementSource(audio).connect(analyser); analyser.connect(ctx.destination);
    } catch (e) { ctx = null; analyser = null; }
  }
  let lines = [];
  fetch(LYRICS).then(r => (r.ok ? r.json() : null)).then(j => { if (j && j.lines) lines = j.lines; if (j && j.birds) inFilm.useBirds(j.birds); }).catch(() => {});

  // ---------- the lyrics bar (same parts as the homepage's) ----------
  const box = document.createElement('div'); box.className = 'rw-lyrics'; box.hidden = true;
  box.setAttribute('role', 'region'); box.setAttribute('aria-label', `Now playing: Forty-Eight Lights, an original song written for this walk. ${CREDIT}`);
  const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'rl-chip';
  chip.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="rl-title"><small>Original song · written for this walk</small><b>Forty-Eight Lights</b></span>';
  chip.querySelector('.rl-title').title = CREDIT; chip.setAttribute('aria-label', 'Stop the song');
  const place = document.createElement('span'); place.className = 'rl-place'; place.hidden = true;
  const now = document.createElement('p'); now.className = 'rl-now'; now.setAttribute('aria-live', 'polite'); const next = document.createElement('p'); next.className = 'rl-next';
  now.hidden = next.hidden = true;
  const row = document.createElement('div'); row.className = 'rl-line'; row.append(place, now);
  const words = document.createElement('div'); words.className = 'rl-words'; words.append(row, next);
  const clock = document.createElement('span'); clock.className = 'rl-time'; clock.textContent = INS ? '0:00 / 1:44' : '0:00 / 1:36';
  const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'rl-play';
  const stopB = document.createElement('button'); stopB.type = 'button'; stopB.className = 'rl-x'; stopB.textContent = '✕'; stopB.setAttribute('aria-label', 'Stop the song');
  const ctrl = document.createElement('div'); ctrl.className = 'rl-ctrl'; ctrl.append(clock, toggle, stopB);
  const scrub = document.createElement('input'); scrub.type = 'range'; scrub.className = 'rl-scrub'; scrub.min = '0'; scrub.max = String(SONG_LEN); scrub.step = '0.1'; scrub.value = '0';
  scrub.setAttribute('aria-label', 'Song and film position');
  box.append(scrub, chip, words, ctrl); ov.appendChild(box);

  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  // intent: the user pressed play (the film is driven by the song) or pause
  let on = false, want = false, following = false, expect = -1, lastMove = 0, shown = -1, pulse = 0, flash = 0, raf = 0, sndWasOn = null, scrubbing = false;
  const showPlaying = () => {
    const playing = want;
    toggle.innerHTML = playing
      ? '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><rect x="2" y="1.5" width="3" height="9" rx="1"/><rect x="7" y="1.5" width="3" height="9" rx="1"/></svg>'
      : '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 1.6v8.8a.6.6 0 0 0 .9.5l7-4.4a.6.6 0 0 0 0-1L3.9 1.1a.6.6 0 0 0-.9.5z"/></svg>';
    toggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    box.classList.toggle('paused', !playing);
  };

  // film position <-> time
  const maxTop = () => Math.max(1, scroller.scrollHeight - scroller.clientHeight);
  const filmT = () => Math.min(DUR, Math.max(0, scroller.scrollTop / maxTop() * DUR));
  function setFilm(t) { t = Math.min(DUR, t); const top = Math.round(t / DUR * maxTop()); expect = top; if (Math.abs(scroller.scrollTop - top) >= 1) scroller.scrollTop = top; }
  const play = () => { if (ctx && ctx.resume) ctx.resume(); const p = audio.play(); if (p && p.catch) p.catch(() => {}); };

  function setPlaying(v) {
    want = v; following = false; showPlaying();
    if (!v) { audio.pause(); return; }
    expect = scroller.scrollTop;   // a scroll event still on its way from Autoplay or a swipe is not the user taking over
    const atEnd = filmT() >= DUR - 0.3, cur = audio.currentTime || 0;
    if (atEnd && cur >= DUR - 0.3 && cur < SONG_LEN - 0.5) { play(); return; } // paused in the outro: carry on from there
    if (atEnd) setFilm(0);
    // Safari: a seek on a song that has not loaded yet (preload none) never finishes, and the song sits at 0:01 (seen after
    // Autoplay had moved the film): start it, then put it at the film's time once it knows its length
    if (audio.readyState < 1 && filmT() > 0.05) { audio.addEventListener('loadedmetadata', () => { audio.currentTime = filmT(); }, { once: true }); play(); }
    else { audio.currentTime = filmT(); play(); }
  }
  function set(v) {
    if (v === on) return;
    on = v; btn.setAttribute('aria-pressed', String(v));
    btn.setAttribute('aria-label', v ? 'Rock off: stop the song' : 'Rock on: play the song for this walk');
    lbl.textContent = v ? 'Rock on · playing' : 'Rock on';
    if (v) {
      wire(); box.hidden = false; fx.classList.add('on');
      requestAnimationFrame(() => document.documentElement.classList.add('rw-bar'));
      // the film's own score and effects are in the song: mute them, put them back on stop
      if (snd && snd.getAttribute('aria-pressed') === 'true') { sndWasOn = true; snd.click(); } else sndWasOn = false;
      shown = -1; setPlaying(true);
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    } else {
      want = false; audio.pause(); showPlaying();
      document.documentElement.classList.remove('rw-bar'); fx.classList.remove('on');
      flock.splice(0).forEach(b => b.el.remove()); inFilm.clear();
      if (sndWasOn && snd && snd.getAttribute('aria-pressed') !== 'true' && hud.classList.contains('on')) snd.click();
      sndWasOn = null;
      setTimeout(() => { if (!on) { box.hidden = true; cancelAnimationFrame(raf); raf = 0; } }, 500);
    }
  }
  btn.addEventListener('click', () => set(!on));
  toggle.addEventListener('click', () => setPlaying(!want));
  stopB.addEventListener('click', () => set(false));
  chip.addEventListener('click', () => set(false));
  scrub.addEventListener('pointerdown', () => { scrubbing = true; });
  addEventListener('pointerup', () => { scrubbing = false; });
  scrub.addEventListener('change', () => { scrubbing = false; });
  scrub.addEventListener('input', () => { const t = +scrub.value; setFilm(t); audio.currentTime = t; shown = -1; lyric(t); draw(t); });

  // the user moves the film (wheel, swipe, hold buttons, Restart, the film's Autoplay): the song follows it
  scroller.addEventListener('scroll', () => {
    if (!on) return;
    if (expect >= 0 && Math.abs(scroller.scrollTop - expect) <= 2) return; // our own move
    expect = -1;
    const t = filmT(), fwd = t >= (audio.currentTime || 0) - 0.05;
    if (want) { want = false; showPlaying(); }     // the song stops driving; it follows the film now
    following = true; lastMove = performance.now();
    if (Math.abs(audio.currentTime - t) > 0.2) audio.currentTime = t;
    if (fwd) { if (audio.paused) play(); } else audio.pause();
  }, { passive: true });
  // the film view closed (Back to site, Escape): stop
  new MutationObserver(() => { if (on && !hud.classList.contains('on')) set(false); }).observe(hud, { attributes: true, attributeFilter: ['class'] });
  // Escape: an open sky card closes first (sky.js swallows that one), otherwise Rock on stops before the film does
  addEventListener('keydown', e => { if (on && e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); set(false); } }, true);
  // the outro has faded out: Rock on bows out by itself (button back to normal, bar slides away)
  audio.addEventListener('ended', () => { want = false; following = false; showPlaying(); if (on) set(false); });

  function lyric(t) {
    if (!lines.length) return;
    let i = -1; while (i + 1 < lines.length && lines[i + 1].t <= t) i++;
    if (i !== shown) {
      shown = i;
      now.textContent = i >= 0 ? lines[i].text : ''; inFilm.setLine(i, i >= 0 ? lines[i] : null, lines[i + 1]); next.textContent = (lines[i + 1] && lines[i + 1].text) || '';
      now.hidden = !now.textContent; next.hidden = !next.textContent;
      const f = i >= 0 ? lines[i].focus : null, name = f && PLACES[f];
      place.hidden = !name; if (name && place.textContent !== '📍 ' + name) { place.textContent = '📍 ' + name; place.classList.remove('in'); void place.offsetWidth; place.classList.add('in'); }
      if (f === 'chorus' && !reduce && !audio.paused) flash = 1;
      if (i >= 0 && !reduce && !audio.paused && !scrubbing) setTimeout(() => fly(f === "chorus" ? 3 : 1), 300);
    }
  }

  // ---------- lyrics inside the film ----------
  // Verses are lettered by hand in a clear patch of sky beside the walker, word by word as they are sung (upcoming words
  // wait faintly). The night chorus (76.9 s on) gathers out of stars. Paper birds fly through each line; letters they
  // pass lift and glow gold. Drawn on one canvas over the video, under the film's buttons, the bar and the sky's stars.
  const inFilm = (() => {
    const cv = document.createElement('canvas'); cv.className = 'rw-sing'; cv.setAttribute('aria-hidden', 'true');
    fx.after(cv);
    const g = cv.getContext('2d'); let W = 0, H = 0, dpr = 1;
    // Caveat (SIL Open Font License), self-hosted under its own name so the film's other Caveat text is left as it is
    const FONT = '"RW Caveat", "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive', NIGHT = 66.5 + INS;
    let fontReady = false, fontP = null;
    const loadFont = () => fontP || (fontP = (window.FontFace ? new FontFace('RW Caveat', `url(${BASE}caveat-700-latin.woff2)`, { weight: '700' }).load()
      .then(ff => { document.fonts.add(ff); fontReady = true; }) : Promise.reject()).catch(() => {}));
    // where each line sits: top-left x, y and the widest it may be, as fractions of the 16:9 film frame
    // (clear sky picked from the film's frames, then checked line by line on a contact sheet)
    const SPOTS = {
      5.55: [.06, .06, .34], 11.57: [.13, .08, .45], 17.22: [.12, .06, .38], 19.69: [.19, .06, .60], 22.38: [.45, .06, .51], 25.22: [.39, .06, .34],
      27.81: [.17, .11, .39], 30.78: [.50, .19, .46], 33.55: [.45, .07, .38], 36.43: [.04, .06, .40], 39.69: [.38, .06, .59], 41.87: [.38, .06, .59],
      44.71: [.45, .06, .50], 47.5: [.42, .06, .54], 50.51: [.42, .06, .54], 52.97: [.04, .06, .40], 55.92: [.03, .06, .44], 58.49: [.03, .06, .40],
      61.24: [.03, .06, .38], 64.04: [.03, .06, .53],
      // v5 (the walk's own take): the same place as the v4 line it replaces, except the teas line, which sits right of the plane
      5.43: [.06, .06, .34], 11.21: [.13, .08, .45], 16.1: [.12, .06, .38], 18.7: [.19, .06, .60], 21.6: [.45, .06, .51], 24.36: [.39, .06, .34],
      27.21: [.17, .11, .39], 29.93: [.50, .19, .46], 32.97: [.45, .07, .38], 35.77: [.04, .06, .40], 37.79: [.52, .06, .45], 40.99: [.38, .06, .59],
      43.72: [.45, .06, .50], 46.32: [.42, .06, .54], 49.28: [.42, .06, .54], 51.23: [.04, .06, .40], 54.14: [.03, .06, .44], 57.05: [.03, .06, .40],
      59.46: [.03, .06, .38], 62.48: [.03, .06, .53],
    };
    const STAR_SPOT = [.12, .1, .76];
    // the last line is sung as the stars become touchable: it is written small in the clear sky low on the left, under
    // the AI constellation and beside the moon, and stays through the outro (the layer never takes a tap)
    const CODA_SPOT = [.05, .80, .34];
    // portrait phones: one spot for every line until a portrait table exists (same [x, y, w] fractions of the visible frame)
    const PORTRAIT = null;
    let cur = null, old = null, curArgs = null, birds = [], sparks = [], birdTrack = null;
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (cur) relayout(); }
    addEventListener('resize', size); size();
    // where the film is drawn on screen (cover, or contain on portrait phones), and the part of it you can see
    function frame() {
      const v = film.querySelector('video'), vw = (v && v.videoWidth) || 1280, vh = (v && v.videoHeight) || 720;
      const cs = v ? getComputedStyle(v) : null, fit = cs ? cs.objectFit : 'cover';
      const s = fit === 'contain' ? Math.min(W / vw, H / vh) : Math.max(W / vw, H / vh), w = vw * s, h = vh * s;
      const pos = cs ? cs.objectPosition.split(' ') : [], py = pos[1] && /%$/.test(pos[1]) ? parseFloat(pos[1]) / 100 : 0.5;
      const f = { x: (W - w) / 2, y: (H - h) * py, w, h };
      f.vx = Math.max(0, f.x); f.vy = Math.max(0, f.y); f.vw = Math.min(W, f.x + w) - f.vx; f.vh = Math.min(H, f.y + h) - f.vy;
      f.portrait = W < H || document.documentElement.classList.contains('pi-por'); f.fit = fit;
      return f;
    }
    // the film thread's frame-by-frame bird positions, when the lyrics file points at them
    function useBirds(file) {
      fetch(BASE + file).then(r => (r.ok ? r.text() : '')).then(txt => {
        const m = new Map(); txt.split('\n').forEach(s => { try { const o = JSON.parse(s); if (o && o.b) m.set(o.f, o.b); } catch (e) {} });
        if (m.size) birdTrack = m;
      }).catch(() => {});
    }
    function layout(i, line, next) {
      const f = frame(), coda = !next && line.t >= NIGHT, night = line.t >= NIGHT && !coda, n = line.text.trim().split(/\s+/).length;
      let spot = night ? STAR_SPOT : coda ? CODA_SPOT : SPOTS[line.t] || [.1, .06, .5], area = { x: f.x, y: f.y, w: f.w, h: f.h };
      let px = f.h * (night ? 0.062 : 0.042);
      let ink = 'light';
      if (f.portrait && f.fit === 'contain' && !night && H - (f.y + f.h) > 150) {
        // portrait phone with the landscape film: the film is a strip across the screen, so the verse is written
        // underneath it in ink on the paper, like a caption under a photo (the night lines still form in its sky)
        area = { x: 0, y: f.y + f.h, w: W, h: H - (f.y + f.h) }; spot = [.07, .07, .86]; ink = 'dark';
        px = Math.min(30, W * 0.075);
      } else if (f.portrait || f.vw < f.w * 0.8) { // the sides of the frame are cut off: centre the line in the top of what you can see
        area = { x: f.vx, y: f.vy, w: f.vw, h: f.vh };
        spot = coda ? [.06, .78, .88] : PORTRAIT ? PORTRAIT[line.t] || [.06, .05, .88] : [.06, .05, .88];
        px = Math.min(f.vw * (night ? 0.075 : 0.062), f.vh * 0.06);
      }
      px = Math.round(Math.max(night ? 22 : 18, Math.min(night ? 72 : 52, px)));
      const maxW = area.w * spot[2], text = line.text.replace(/[,.;:]+$/, '').replace(/\.\.\.$/, '…');
      let L; for (;;) { L = wrap(text, px, maxW); if (L.rows.length <= (ink === 'dark' ? 3 : 2) || px <= 18) break; px -= 2; }
      const lh = px * 1.02, words = [], drift = f.portrait ? 0 : 0.022 * f.w, m = Math.max(14, W * 0.02);
      const blockW = Math.max(...L.rows.map(r => r.reduce((a, b) => a + b.ww, 0) + L.sp * (r.length - 1)));
      const centred = f.portrait || night;
      // keep the whole line (and its drift) inside what you can see, never under the screen edge
      let left = area.x + area.w * spot[0]; if (centred) left += (maxW - blockW) / 2;
      left = Math.min(Math.max(left, f.vx + m + drift), f.vx + f.vw - m - blockW);
      let top = Math.max(f.vy + m * 0.6, area.y + area.h * spot[1]);
      // 9 Dec: the film's round buttons sit in the top-right corner; a line that would run under them starts below them
      const cr = document.querySelector('.pi-corner')?.getBoundingClientRect();
      if (cr && cr.width && left + blockW > cr.left - 8 && top < cr.bottom + 6) top = cr.bottom + 6;
      L.rows.forEach((r, ri) => {
        const rw = r.reduce((a, b) => a + b.ww, 0) + L.sp * (r.length - 1);
        let x = centred ? left + (blockW - rw) / 2 : left;
        r.forEach(o => { words.push({ ...o, x, y: top + px * 0.95 + ri * lh, tilt: (((i * 7 + words.length * 13) % 9) - 4) * 0.008 }); x += o.ww + L.sp; });
      });
      const end = next ? next.t : DUR, times = line.w && line.w.length === words.length ? line.w : words.map((_, k) => line.t + (k / words.length) * (end - line.t) * 0.75);
      words.forEach((w, k) => { w.at = times[k]; });
      const box = { x: Math.min(...words.map(w => w.x)), y: top, r: Math.max(...words.map(w => w.x + w.ww)), b: top + L.rows.length * lh + px * 0.3 };
      return { t0: line.t, end, words, px, night, coda, box, ink, drift: coda ? 0 : -drift, leaving: 0 };
    }
    const f0 = () => frame();
    const OUT = c => (reduce ? 0 : c.night ? 420 : 240); // how long a line takes to leave (ms)
    function wrap(text, px, maxW) {
      g.font = `700 ${px}px ${FONT}`;
      const sp = g.measureText(' ').width, rows = [[]]; let wNow = 0;
      text.split(/\s+/).forEach(w => {
        const ww = g.measureText(w).width; if (wNow && wNow + sp + ww > maxW) { rows.push([]); wNow = 0; }
        const letters = []; let dx = 0; for (const ch of w) { const cw = g.measureText(ch).width; letters.push({ ch, dx, cw }); dx += cw; }
        rows[rows.length - 1].push({ w, ww, letters }); wNow += (wNow ? sp : 0) + ww;
      });
      return { rows, sp };
    }
    function relayout() { if (curArgs) { const keep = cur; cur = layout(...curArgs); if (keep) cur.born = keep.born; if (keep && keep.stars && cur.night && !reduce) makeStars(cur); } }
    function setLine(i, line, next) {
      const was = cur; if (cur) { cur.leaving = performance.now(); old = cur; }
      cur = null; curArgs = null; sparks = []; if (!line) return;
      curArgs = [i, line, next]; cur = layout(i, line, next);
      // the new line waits until the old one has gone, so two lines never sit on top of each other
      cur.born = performance.now() + (was ? OUT(was) : 0);
      if (cur.night && !reduce) makeStars(cur);
      if (!fontReady) loadFont().then(() => { if (fontReady && curArgs && curArgs[1] === line) relayout(); });
    }
    // sample the line's letters into dots; each starts as a star somewhere in the sky and flies home
    function makeStars(c) {
      const pad = c.px, x0 = c.box.x - pad, y0 = c.box.y - pad * 0.3, w = Math.ceil(c.box.r - c.box.x + 2 * pad), h = Math.ceil(c.box.b - c.box.y + pad);
      const o = document.createElement('canvas'); o.width = w; o.height = h; const oc = o.getContext('2d');
      oc.font = `700 ${c.px}px ${FONT}`; oc.fillStyle = '#fff'; c.words.forEach(wd => oc.fillText(wd.w, wd.x - x0, wd.y - y0));
      const d = oc.getImageData(0, 0, w, h).data; let pts = [];
      const step = Math.max(2, Math.round(c.px / 22));
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (d[(y * w + x) * 4 + 3] > 140) pts.push([x0 + x, y0 + y]);
      const cap = W < 700 ? 1400 : 2200; if (pts.length > cap) { const k = pts.length / cap; pts = pts.filter((_, j) => Math.floor(j / k) !== Math.floor((j - 1) / k)); }
      const f = frame();
      c.stars = pts.map(([x, y]) => {
        const wi = c.words.findIndex(wd => x >= wd.x - 2 && x <= wd.x + wd.ww + 2 && Math.abs(y - (wd.y - c.px * 0.35)) < c.px);
        return { x, y, sx: f.vx + Math.random() * f.vw, sy: f.vy + Math.random() * f.vh * 0.6, delay: Math.random() * 0.6, tw: Math.random() * 6, r: 0.7 + Math.random() * 1.1, up: 30 + Math.random() * 90, wi };
      });
    }
    const clamp = u => Math.min(1, Math.max(0, u)), ease = u => 1 - Math.pow(1 - clamp(u), 3);
    // how much a letter at (x, y) is lifted by a passing bird
    function liftAt(x, y, px) {
      let k = 0;
      for (const b of birds) { const r = Math.max(px * 0.9, b.s * 1.5), d = Math.hypot(x - b.x, (y - b.y) * 1.3); if (d < r) k = Math.max(k, 1 - d / r); }
      return k;
    }
    function drawWord(w, c, alpha, dx, dy, sung) {
      const k = birds.length ? Math.max(...w.letters.map(l => liftAt(w.x + dx + l.dx + l.cw / 2, w.y + dy - c.px * 0.35, c.px))) : 0;
      g.lineJoin = 'round'; g.lineWidth = Math.max(3, c.px * 0.13);
      const ink = c.ink === 'dark' ? (txt, x, y) => { g.globalAlpha = alpha; g.shadowBlur = 0; g.fillStyle = '#2a1f3d'; g.fillText(txt, x, y); } : (txt, x, y) => {
        g.globalAlpha = alpha * (sung ? 0.75 : 0.5); g.shadowColor = 'rgba(20, 8, 44, 0.85)'; g.shadowBlur = c.px * 0.35; g.shadowOffsetY = 2;
        g.strokeStyle = 'rgba(34, 16, 64, 0.62)'; g.strokeText(txt, x, y);
        g.globalAlpha = alpha; g.shadowOffsetY = 0; g.shadowColor = sung ? 'rgba(255, 214, 150, 0.55)' : 'rgba(0, 0, 0, 0)'; g.shadowBlur = sung ? c.px * 0.3 : 0;
        g.fillStyle = '#fffaf0'; g.fillText(txt, x, y);
      };
      if (k < 0.02) { g.save(); g.translate(w.x + dx, w.y + dy); g.rotate(w.tilt); ink(w.w, 0, 0); g.restore(); return; }
      w.letters.forEach(l => { // a bird is near: letter by letter, so each can lift, tilt and catch the gold
        const kk = liftAt(w.x + dx + l.dx + l.cw / 2, w.y + dy - c.px * 0.35, c.px);
        g.save(); g.translate(w.x + dx + l.dx + l.cw / 2, w.y + dy - c.px * 0.45 * kk); g.rotate(w.tilt - 0.25 * kk); g.scale(1 + 0.22 * kk, 1 + 0.22 * kk);
        if (kk > 0.05) { g.globalAlpha = alpha; g.lineWidth = Math.max(3, c.px * 0.13); g.strokeStyle = 'rgba(34, 16, 64, 0.62)'; g.strokeText(l.ch, -l.cw / 2, 0);
          g.shadowColor = 'rgba(255, 200, 90, 0.95)'; g.shadowBlur = c.px * 0.5 * kk; g.fillStyle = kk > 0.4 ? '#ffe3a1' : '#fff3d6'; g.fillText(l.ch, -l.cw / 2, 0);
          if (kk > 0.6 && sparks.length < 60 && Math.random() < 0.25) sparks.push({ x: w.x + dx + l.dx + l.cw / 2, y: w.y + dy - c.px * 0.8, vx: (Math.random() - 0.5) * 60, vy: -40 - Math.random() * 60, t: performance.now() });
        } else ink(l.ch, -l.cw / 2, 0);
        g.restore();
      });
    }
    function drawVerse(c, t, fade, lift) {
      const u = clamp((t - c.t0) / Math.max(1, c.end - c.t0)), dx = c.drift * u;
      g.font = `700 ${c.px}px ${FONT}`;
      c.words.forEach(w => {
        const s = reduce ? (t >= w.at ? 1 : 0) : clamp((t - w.at) / 0.32), e = ease(s);
        const intro = reduce ? 1 : ease((t - c.t0 + 0.05) / 0.35);  // the whole line fades in faintly first
        if (e < 1) drawWord(w, c, fade * 0.35 * intro, dx, -lift, false);
        if (e <= 0) return;
        g.save(); g.beginPath(); g.rect(w.x + dx - c.px * 0.3, w.y - lift - c.px * 1.3, (w.ww + c.px * 0.6) * e, c.px * 2); g.clip(); // the brush runs across the word
        drawWord(w, c, fade * Math.min(1, e * 1.3), dx, -lift + (1 - e) * 4, true); g.restore();
      });
    }
    function drawNight(c, t, fade, lift, ms) {
      const u = t - c.t0;
      // a soft patch of deeper night behind the line, so it reads over the skill constellations painted in the film
      const hx = (c.box.x + c.box.r) / 2, hy = (c.box.y + c.box.b) / 2 - lift, rx = (c.box.r - c.box.x) / 2 + c.px * 1.2, ry = (c.box.b - c.box.y) / 2 + c.px * 0.8;
      g.save(); g.globalAlpha = fade * 0.7 * clamp(u / 0.8); g.translate(hx, hy); g.scale(rx / ry, 1);
      const hg = g.createRadialGradient(0, 0, 0, 0, 0, ry); hg.addColorStop(0, 'rgba(14, 10, 40, 0.85)'); hg.addColorStop(0.6, 'rgba(14, 10, 40, 0.55)'); hg.addColorStop(1, 'rgba(14, 10, 40, 0)');
      g.fillStyle = hg; g.beginPath(); g.arc(0, 0, ry, 0, 6.283); g.fill(); g.restore();
      if (c.stars) {
        g.save(); g.globalCompositeOperation = 'lighter';
        for (const p of c.stars) {
          const k = ease((u - p.delay) / 1.4), x = p.sx + (p.x - p.sx) * k, y = p.sy + (p.y - p.sy) * k - lift * p.up / 30;
          const sung = p.wi >= 0 && t >= c.words[p.wi].at, tw = 0.65 + 0.35 * Math.sin(ms / 240 + p.tw);
          g.globalAlpha = fade * (0.3 + 0.7 * k) * tw * (sung || k < 0.98 ? 1 : 0.55);
          g.fillStyle = k > 0.97 ? (sung ? '#fff1cc' : '#d9e6ff') : '#cfe0ff';
          g.beginPath(); g.arc(x, y, p.r * (sung && k > 0.97 ? 1.15 : 1) * (1 + (1 - k) * 0.5), 0, 6.283); g.fill();
        }
        g.restore();
      }
      // as each word is sung the lettering glows up behind its stars
      g.save(); g.font = `700 ${c.px}px ${FONT}`;
      c.words.forEach(w => {
        const s = clamp((t - w.at) / 0.5) * (c.stars ? clamp((u - 1.1) / 0.5) : 1), base = c.stars ? 0 : 0.35 * clamp(u / 0.4);
        const a = fade * Math.max(base, s * (c.stars ? 0.8 : 1)); if (a <= 0.01) return;
        g.globalAlpha = a; g.shadowColor = '#ffcf70'; g.shadowBlur = c.px * 0.45; g.fillStyle = '#fff6e0'; g.fillText(w.w, w.x, w.y - lift);
      });
      g.restore();
    }
    function draw(t, ms) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (!on) return;
      if (birdTrack && !reduce) { // birds from the film itself
        const f = frame(), fv = Math.round(t * 30), b = (fv < NSAT ? birdTrack.get(fv) : fv >= NSAT + NSF ? birdTrack.get(fv - NSF) : null) || [];
        birds = b.map(([, x, y, s]) => ({ x: f.x + x * f.w, y: f.y + y * f.h, s: s * f.w }));
      }
      const now = performance.now(), sky = 1 - clamp((t - 75.1 - INS) / 0.9); // gone before the stars you can touch light up (76.0 s, frame 2280)
      const paint = (c, fade, lift) => (c.night ? drawNight(c, t, fade, lift, ms) : drawVerse(c, t, fade, lift));
      if (old) { const u = (now - old.leaving) / OUT(old); if (u >= 1) old = null; else paint(old, (1 - u) * sky, (old.night ? 30 : 12) * ease(u)); }
      const inA = cur ? clamp((now - (cur.born || 0)) / 220) : 1; // fade the new line in once the old one is gone
      const keep = cur && cur.coda ? 1 - clamp((t - (SONG_LEN - 7)) / 5) : sky; // the last line fades with the outro instead
      // short landscape phones: the low-left sky sits under the film's buttons there, so the bar writes the line instead
      const ff = cur && cur.coda ? f0() : null; // upright phones with the portrait film (cover): the moon and the board fill the low sky, so the bar too
      const inBar = !!(ff && (ff.portrait ? ff.fit === 'cover' : H < 520));
      document.documentElement.classList.toggle('rw-coda', inBar && keep > 0);
      if (cur && keep > 0 && !inBar && inA > 0) paint(cur, keep * inA, 0);
      if (sparks.length) { // gold sparks shaken off by the birds
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffd27a';
        sparks = sparks.filter(s => { const a = (now - s.t) / 700; if (a >= 1) return false;
          g.globalAlpha = (1 - a) * sky; g.beginPath(); g.arc(s.x + s.vx * a, s.y + s.vy * a + 30 * a * a, 1.6 * (1 - a) + 0.4, 0, 6.283); g.fill(); return true; });
        g.restore();
      }
    }
    function clear() { document.documentElement.classList.remove('rw-coda'); cur = old = null; curArgs = null; birds = []; sparks = []; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
    return { setLine, draw, clear, useBirds, setBirds(b) { if (!birdTrack) birds = b; }, box: () => (cur ? { ...cur.box, px: cur.px, night: cur.night } : null), hasTrack: () => !!birdTrack };
  })();
  // ---------- paper birds fly through the line in the air: one per line, three on a chorus line ----------
  // (until the film's own birds.jsonl exists; then the letters answer the painted birds instead)
  const BIRD = '<svg viewBox="0 0 40 28" aria-hidden="true"><path class="b-body" d="M2 17 L17 14 L30 16 L38 9 L33 18 L19 20 Z"/>'
    + '<path class="b-wing b-far" d="M14 15 L20 2 L24 15 Z"/><path class="b-wing" d="M15 16 L13 27 L25 17 Z"/></svg>';
  const flock = [];
  function fly(n) {
    const bx = inFilm.box(); if (!bx || box.hidden || inFilm.hasTrack()) return;
    const rtl = shown % 2 === 1; // alternate direction line by line
    for (let k = 0; k < n; k++) {
      const el = document.createElement('div'); el.className = 'rw-bird'; el.innerHTML = BIRD;
      el.style.setProperty('--tint', ['#fff7e8', '#ffd1e3', '#c9f1ff'][k % 3]);
      if (rtl) el.classList.add('rtl');
      fx.after(el);
      const x0 = rtl ? bx.r + 70 : bx.x - 70, x1 = rtl ? bx.x - 90 : bx.r + 90, rows = Math.max(1, Math.round((bx.b - bx.y) / bx.px));
      const yMid = bx.y + bx.px * (0.55 + (k % rows));
      flock.push({ el, x0, x1, yMid, t0: performance.now() + k * 260, dur: Math.max(1500, Math.abs(x1 - x0) / 0.42), seed: Math.random() * 6, k });
    }
  }
  function flyTick(ms) {
    const pos = [];
    for (let j = flock.length - 1; j >= 0; j--) {
      const b = flock[j], u = (ms - b.t0) / b.dur;
      if (u < 0) { b.el.style.opacity = '0'; continue; }
      if (u >= 1) { b.el.remove(); flock.splice(j, 1); continue; }
      const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const x = b.x0 + (b.x1 - b.x0) * (0.15 * u + 0.85 * e);
      // swoop: dip through the words in the middle, climb away at the end
      const y = b.yMid - 6 + 10 * Math.sin(u * Math.PI * 2 + b.seed) * (1 - u) - 80 * Math.pow(Math.max(0, u - 0.7) / 0.3, 2) - b.k * 6;
      const tilt = -10 * Math.cos(u * Math.PI * 2 + b.seed) - 40 * Math.max(0, u - 0.7);
      b.el.style.opacity = String(Math.min(1, u * 8, (1 - u) * 6));
      b.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
      pos.push({ x, y, s: 30 });
    }
    inFilm.setBirds(pos);
  }
  function draw(t) {
    if (!scrubbing) scrub.value = String(t);
    scrub.style.setProperty('--v', `${(Math.min(1, t / SONG_LEN) * 100).toFixed(2)}%`);
    clock.textContent = `${mmss(t)} / ${mmss(SONG_LEN)}`;
  }

  let last = 0;
  function tick(ms) {
    if (!on && box.hidden) { raf = 0; return; }
    const dt = last ? Math.min(0.1, (ms - last) / 1000) : 0.016; last = ms;
    const playing = !audio.paused;
    // the song drives the film while it plays; after the user moved the film, it follows them and pauses when they stop
    if (want && playing && audio.readyState >= 2) setFilm(audio.currentTime);
    else if (following && playing && performance.now() - lastMove > 300) {
      // the film stopped moving: the song pauses with it, except at the film's end, where its outro plays on
      if (audio.currentTime >= DUR - 0.15) { want = true; showPlaying(); } else audio.pause();
      following = false;
    }
    const outro = audio.currentTime > DUR && filmT() >= DUR - 0.3;
    const t = playing || outro ? audio.currentTime : filmT();
    lyric(t); draw(t); inFilm.draw(t, ms); if (flock.length) flyTick(ms); else inFilm.setBirds([]);
    // bass from the song
    if (analyser && playing) {
      analyser.getByteFrequencyData(bins);
      let s = 0; for (let i = 1; i < 9; i++) s += bins[i];
      pulse += (Math.min(1, Math.max(0, (s / 8 - 120) / 110)) - pulse) * Math.min(1, dt * 14);
    } else pulse *= 0.9;
    const chorus = shown >= 0 && lines[shown] && lines[shown].focus === 'chorus';
    const glow = Math.min(1, chorus ? pulse * 1.8 : pulse);
    flash = Math.max(0, flash - dt / 0.12);
    // lights fade out from 66.8 s so the painted sky (and the stars you can touch) read; a soft bass glow stays at the edges
    const k = on ? 1 - Math.min(1, Math.max(0, (t - SKY) / 3)) : 0;
    fx.style.setProperty('--k', k.toFixed(3)); fx.style.setProperty('--night', Math.min(1, Math.max(0, (t - 55) / 10)).toFixed(3)); fx.style.setProperty('--pulse', glow.toFixed(3));
    fx.style.setProperty('--flash', (flash * 0.55 * k).toFixed(3)); fx.style.setProperty('--edge', on ? ((0.35 + 0.65 * (1 - k)) * (1 - Math.min(1, Math.max(0, (t - DUR) / (SONG_LEN - DUR))))).toFixed(3) : '0'); // the edge glow fades with the outro
    if (!reduce) {
      const time = ms / 1000;
      beams.forEach((b, i) => {
        const sway = chorus ? b.side * 8 + 26 * Math.sin(Math.PI * (t - (lines[shown] ? lines[shown].t : 0)) / BEAT + i)
          : b.side * 14 + 16 * Math.sin(time * 0.7 + b.phase) + 6 * Math.sin(time * 1.9 + i);
        b.el.style.transform = `rotate(${sway.toFixed(2)}deg)`;
      });
    }
    raf = requestAnimationFrame(tick);
  }
  showPlaying();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot(0)); else boot(0);
})();
