// /test/portfolio "Rock on": Forty-Eight Lights, cut to the 92.4 s walk film, locked to it (song time = film time).
// Concert lights go over the pre-rendered film as a layer; the lyrics bar is the homepage's Rock on bar.
// Plain script, no build step; like sky.js it only reads intro.js's DOM (.pi-ov, .pi-scroll, .pi-hud, .pi-chips, .pi-snd).
(() => {
'use strict';
const BASE = '/test/portfolio/rock/';
const SONG = BASE + 'forty-eight-lights-walk-92.mp3', LYRICS = BASE + 'forty-eight-lights-walk.json';
const DUR = 92.4;              // the film: 2773 frames at 30 fps; the song cut is the same length
const SKY = 77;                // from here the lights fade so the real skill sky reads
const BEAT = 60 / (80.25 * 1.03);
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
  btn.innerHTML = '<span class="horns" aria-hidden="true">🤘</span><span class="long">Rock on</span>';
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
  fetch(LYRICS).then(r => (r.ok ? r.json() : null)).then(j => { if (j && j.lines) lines = j.lines; }).catch(() => {});

  // ---------- the lyrics bar (same parts as the homepage's) ----------
  const box = document.createElement('div'); box.className = 'rw-lyrics'; box.hidden = true;
  box.setAttribute('role', 'region'); box.setAttribute('aria-label', `Now playing: Forty-Eight Lights, an original song written for this walk. ${CREDIT}`);
  const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'rl-chip';
  chip.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="rl-title"><small>Original song · written for this walk</small><b>Forty-Eight Lights</b></span>';
  chip.querySelector('.rl-title').title = CREDIT; chip.setAttribute('aria-label', 'Stop the song');
  const place = document.createElement('span'); place.className = 'rl-place'; place.hidden = true;
  const now = document.createElement('p'); now.className = 'rl-now'; const next = document.createElement('p'); next.className = 'rl-next';
  now.hidden = next.hidden = true;
  const row = document.createElement('div'); row.className = 'rl-line'; row.append(place, now);
  const words = document.createElement('div'); words.className = 'rl-words'; words.append(row, next);
  const clock = document.createElement('span'); clock.className = 'rl-time'; clock.textContent = '0:00 / 1:32';
  const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'rl-play';
  const stopB = document.createElement('button'); stopB.type = 'button'; stopB.className = 'rl-x'; stopB.textContent = '✕'; stopB.setAttribute('aria-label', 'Stop the song');
  const ctrl = document.createElement('div'); ctrl.className = 'rl-ctrl'; ctrl.append(clock, toggle, stopB);
  const scrub = document.createElement('input'); scrub.type = 'range'; scrub.className = 'rl-scrub'; scrub.min = '0'; scrub.max = String(DUR); scrub.step = '0.1'; scrub.value = '0';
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
  function setFilm(t) { const top = Math.round(t / DUR * maxTop()); expect = top; if (Math.abs(scroller.scrollTop - top) >= 1) scroller.scrollTop = top; }
  const play = () => { if (ctx && ctx.resume) ctx.resume(); const p = audio.play(); if (p && p.catch) p.catch(() => {}); };

  function setPlaying(v) {
    want = v; following = false; showPlaying();
    if (v) { if (filmT() >= DUR - 0.3) setFilm(0); audio.currentTime = filmT(); play(); } else audio.pause();
  }
  function set(v) {
    if (v === on) return;
    on = v; btn.setAttribute('aria-pressed', String(v));
    btn.setAttribute('aria-label', v ? 'Rock off: stop the song' : 'Rock on: play the song for this walk');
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
      flock.splice(0).forEach(b => b.el.remove());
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
  audio.addEventListener('ended', () => { want = false; following = false; showPlaying(); });

  function lyric(t) {
    if (!lines.length) return;
    let i = -1; while (i + 1 < lines.length && lines[i + 1].t <= t) i++;
    if (i !== shown) {
      shown = i;
      setLine(i >= 0 ? lines[i].text : ''); next.textContent = (lines[i + 1] && lines[i + 1].text) || '';
      now.hidden = !now.textContent; next.hidden = !next.textContent;
      now.classList.remove('in'); void now.offsetWidth; now.classList.add('in');
      const f = i >= 0 ? lines[i].focus : null, name = f && PLACES[f];
      place.hidden = !name; if (name && place.textContent !== '📍 ' + name) { place.textContent = '📍 ' + name; place.classList.remove('in'); void place.offsetWidth; place.classList.add('in'); }
      if (f === 'chorus' && !reduce && !audio.paused) flash = 1;
      if (i >= 0 && !reduce && !audio.paused && !scrubbing) setTimeout(() => fly(f === "chorus" ? 3 : 1), 300);
    }
    if (i >= 0) {
      const end = lines[i + 1] ? lines[i + 1].t : DUR;
      const p = Math.min(1, Math.max(0, (t - lines[i].t) / Math.max(0.5, (end - lines[i].t) * 0.85)));
      now.style.setProperty('--p', `${(p * 100).toFixed(1)}%`);
      sing(p);
    }
  }
  // ---------- paper birds fly through the words: each new line, one folded bird (three on a chorus) crosses it ----------
  // The line is split into letters; a letter lifts, tilts and glows as a bird passes over it, then settles back.
  let chars = [], sungN = -1;
  function setLine(text) {
    now.textContent = ''; chars = []; sungN = -1;
    if (reduce) { now.textContent = text; now.classList.remove('split'); return; }
    now.classList.add('split');
    text.split(/(\s+)/).forEach(w => {
      if (!w) return;
      if (/^\s+$/.test(w)) { now.append(w); return; }
      const word = document.createElement('span'); word.className = 'rw-w';
      for (const ch of w) { const c = document.createElement('span'); c.className = 'rw-c'; c.textContent = ch; word.append(c); chars.push(c); }
      now.append(word);
    });
  }
  function sing(p) {
    if (!chars.length) return;
    const n = Math.round(p * chars.length); if (n === sungN) return;
    chars.forEach((c, k) => c.classList.toggle('sung', k < n)); sungN = n;
  }
  const BIRD = '<svg viewBox="0 0 40 28" aria-hidden="true"><path class="b-body" d="M2 17 L17 14 L30 16 L38 9 L33 18 L19 20 Z"/>'
    + '<path class="b-wing b-far" d="M14 15 L20 2 L24 15 Z"/><path class="b-wing" d="M15 16 L13 27 L25 17 Z"/></svg>';
  const flock = [];
  function fly(n) {
    if (!chars.length || box.hidden) return;
    const br = box.getBoundingClientRect(), a = chars[0].getBoundingClientRect(), z = chars[chars.length - 1].getBoundingClientRect();
    const rtl = shown % 2 === 1; // alternate direction line by line
    for (let k = 0; k < n; k++) {
      const el = document.createElement('div'); el.className = 'rw-bird'; el.innerHTML = BIRD;
      el.style.setProperty('--tint', ['#fff7e8', '#ffd1e3', '#c9f1ff'][k % 3]);
      if (rtl) el.classList.add('rtl');
      box.append(el);
      const x0 = (rtl ? z.right + 70 : a.left - 70) - br.left, x1 = (rtl ? a.left - 90 : z.right + 90) - br.left;
      const yMid = (a.top + z.bottom) / 2 - br.top;
      flock.push({ el, x0, x1, yMid, t0: performance.now() + k * 260, dur: Math.max(1300, Math.abs(x1 - x0) / 0.42), seed: Math.random() * 6, k });
    }
  }
  function flyTick(ms) {
    const br = box.getBoundingClientRect(), lift = new Map();
    for (let j = flock.length - 1; j >= 0; j--) {
      const b = flock[j], u = (ms - b.t0) / b.dur;
      if (u < 0) { b.el.style.opacity = '0'; continue; }
      if (u >= 1) { b.el.remove(); flock.splice(j, 1); continue; }
      const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; // ease in and out of the line
      const x = b.x0 + (b.x1 - b.x0) * (0.15 * u + 0.85 * e);
      // swoop: dip into the words in the middle, climb out of the bar at the end
      const y = b.yMid - 6 + 9 * Math.sin(u * Math.PI * 2 + b.seed) * (1 - u) - 70 * Math.pow(Math.max(0, u - 0.7) / 0.3, 2) - b.k * 6;
      const tilt = -10 * Math.cos(u * Math.PI * 2 + b.seed) - 40 * Math.max(0, u - 0.7);
      b.el.style.opacity = String(Math.min(1, u * 8, (1 - u) * 6));
      b.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
      chars.forEach(c => {
        const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - br.left - x), dy = Math.abs(r.top + r.height / 2 - br.top - y);
        if (dy > 34) return;
        const kk = Math.max(0, 1 - d / 46) * (1 - dy / 34); if (kk > (lift.get(c) || 0)) lift.set(c, kk);
      });
    }
    chars.forEach(c => {
      const kk = lift.get(c) || 0;
      if (kk > 0.01) { c.style.transform = `translateY(${(-9 * kk).toFixed(1)}px) rotate(${(-14 * kk).toFixed(1)}deg) scale(${(1 + 0.25 * kk).toFixed(2)})`; c.classList.add('lift'); }
      else if (c.classList.contains('lift')) { c.style.transform = ''; c.classList.remove('lift'); }
    });
  }
  function draw(t) {
    if (!scrubbing) scrub.value = String(t);
    scrub.style.setProperty('--v', `${(Math.min(1, t / DUR) * 100).toFixed(2)}%`);
    clock.textContent = `${mmss(t)} / ${mmss(DUR)}`;
  }

  let last = 0;
  function tick(ms) {
    if (!on && box.hidden) { raf = 0; return; }
    const dt = last ? Math.min(0.1, (ms - last) / 1000) : 0.016; last = ms;
    const playing = !audio.paused;
    // the song drives the film while it plays; after the user moved the film, it follows them and pauses when they stop
    if (want && playing) setFilm(audio.currentTime);
    else if (following && playing && performance.now() - lastMove > 300) { audio.pause(); following = false; }
    const t = playing ? audio.currentTime : filmT();
    lyric(t); draw(t); if (flock.length) flyTick(ms);
    // bass from the song
    if (analyser && playing) {
      analyser.getByteFrequencyData(bins);
      let s = 0; for (let i = 1; i < 9; i++) s += bins[i];
      pulse += (Math.min(1, Math.max(0, (s / 8 - 120) / 110)) - pulse) * Math.min(1, dt * 14);
    } else pulse *= 0.9;
    const chorus = shown >= 0 && lines[shown] && lines[shown].focus === 'chorus';
    const glow = Math.min(1, chorus ? pulse * 1.8 : pulse);
    flash = Math.max(0, flash - dt / 0.12);
    // lights fade out from 77 s so the painted sky (and the stars you can touch) read; a soft bass glow stays at the edges
    const k = on ? 1 - Math.min(1, Math.max(0, (t - SKY) / 3)) : 0;
    fx.style.setProperty('--k', k.toFixed(3)); fx.style.setProperty('--pulse', glow.toFixed(3));
    fx.style.setProperty('--flash', (flash * 0.55 * k).toFixed(3)); fx.style.setProperty('--edge', on ? (0.35 + 0.65 * (1 - k)).toFixed(3) : '0');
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
