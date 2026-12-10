// Cara A / Cara B: the two menus played as a record. Tracks live in the HTML (readable without JS);
// this adds the platter, the tonearm, the cover swap, the flip and the opt-in sound.
(() => {
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const deck = $('cara-a'), rec = $('rec'), spin = $('spin'), arm = rec.querySelector('.arm');
  const loop = $('aLoop'), crackle = $('aCrk'), drop = $('aNdl');
  const sides = { a: $('side-a'), b: $('side-b') };
  let side = 'a', cur = 0, playing = false, sound = false;
  let front = $('covA'), back = $('covB');

  const items = () => [...sides[side].querySelectorAll('li')];
  const btn = i => items()[i].querySelector('button');

  // Preload the covers of both sides so a track change never shows a blank sleeve.
  document.querySelectorAll('.liner button[data-c]').forEach(b => { new Image().src = b.dataset.c; });

  function cue(i, start) {
    const n = items().length;
    cur = (i + n) % n;
    items().forEach((li, j) => li.setAttribute('aria-current', j === cur));
    const b = btn(cur), course = b.querySelector('.d').textContent;
    $('tag').textContent = `${String(cur + 1).padStart(2, '0')} · ${course}${b.dataset.cap ? ' · ' + b.dataset.cap : ''}`;
    $('lbl').textContent = `cara ${side.toUpperCase()} · corte ${cur + 1}`;
    if (!front.src.endsWith(b.dataset.c)) {
      back.src = b.dataset.c; back.classList.remove('out'); front.classList.add('out');
      [front, back] = [back, front];
    }
    if (start && !playing) toggle(); else { setArm(); if (playing) needle(); }
  }

  // The needle walks inward track by track, whatever the side's length.
  function setArm() {
    const n = items().length;
    arm.style.setProperty('--arm', (playing ? 6 + cur * (22 / Math.max(1, n - 1)) : -24) + 'deg');
  }

  function needle() { if (!sound) return; drop.currentTime = 0; drop.volume = .7; drop.play().catch(() => {}); }
  function audio() {
    if (!sound || !playing) return;
    crackle.volume = .25; crackle.play().catch(() => {});
    loop.volume = .55; loop.play().catch(() => {});
  }
  function hush() { loop.pause(); crackle.pause(); drop.pause(); }

  function toggle() {
    playing = !playing;
    deck.classList.toggle('on', playing); setArm();
    $('mute').hidden = !playing;
    $('play').textContent = playing ? 'Levantar la aguja' : 'Poner la aguja';
    rec.setAttribute('aria-label', playing ? 'Parar el disco' : 'Poner el disco');
    // Putting the needle down is the visitor's explicit act, so it may start the sound.
    if (playing) { if (!sound) setSound(true); else { needle(); setTimeout(audio, 700); } }
    else hush();
  }

  function setSound(on) {
    sound = on; $('snd').setAttribute('aria-pressed', on);
    $('mute').textContent = on ? 'Silenciar' : 'Con sonido';
    if (on && playing) { needle(); setTimeout(audio, 700); } else hush();
  }

  function flip() {
    const to = side === 'a' ? 'b' : 'a';
    const swap = () => {
      sides[side].hidden = true; side = to; sides[side].hidden = false;
      deck.classList.toggle('side-b', side === 'b');
      cue(0);
      sides[side].querySelector('.flip').focus({ preventScroll: true });
    };
    if (reduce) return swap();
    deck.classList.add('flipping');
    setTimeout(swap, 400);
    setTimeout(() => deck.classList.remove('flipping'), 800);
  }

  // The platter: 33⅓ rpm ≈ 200°/s while playing; a hand on the record scratches it.
  let angle = 0, speed = 0, drag = null, last = performance.now();
  function tick(t) {
    const dt = Math.min(48, t - last); last = t;
    if (!drag) { speed += ((playing && !reduce ? .2 : 0) - speed) * .03; angle += speed * dt; }
    spin.style.transform = `rotate(${angle}deg)`;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  const center = () => { const r = rec.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  rec.addEventListener('pointerdown', e => {
    const [cx, cy] = center();
    drag = { a: Math.atan2(e.clientY - cy, e.clientX - cx), moved: 0 };
    rec.setPointerCapture(e.pointerId); rec.style.cursor = 'grabbing';
  });
  rec.addEventListener('pointermove', e => {
    if (!drag) return;
    const [cx, cy] = center(), a = Math.atan2(e.clientY - cy, e.clientX - cx);
    let d = (a - drag.a) * 180 / Math.PI; if (d > 180) d -= 360; if (d < -180) d += 360;
    angle += d; drag.moved += Math.abs(d); drag.a = a;
    if (sound && playing) loop.playbackRate = Math.max(.5, Math.min(1.6, 1 + d / 20));
  });
  const release = () => {
    const tap = drag && drag.moved < 4;
    drag = null; rec.style.cursor = ''; loop.playbackRate = 1;
    if (tap) toggle();
  };
  rec.addEventListener('pointerup', release);
  rec.addEventListener('pointercancel', () => { drag = null; rec.style.cursor = ''; loop.playbackRate = 1; });
  rec.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });

  document.querySelector('.liner').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.classList.contains('flip')) flip();
    else if (b.dataset.i) cue(+b.dataset.i, true);
  });
  $('play').addEventListener('click', toggle);
  $('snd').addEventListener('click', () => setSound(!sound));
  // Mute without lifting the needle: the record keeps turning, the music stops.
  $('mute').addEventListener('click', () => setSound(!sound));
  addEventListener('keydown', e => {
    if (!playing || e.target.closest('input,textarea,select') || document.documentElement.classList.contains('res-open')) return;
    if (e.key === 'ArrowRight') cue(cur + 1);
    if (e.key === 'ArrowLeft') cue(cur - 1);
  });
  // The record plays through: each course gets its turn, then back to the top.
  setInterval(() => { if (playing && !drag && !document.hidden) cue(cur + 1); }, 9000);
  // Opening the booking walk lifts the needle: no music behind a form.
  addEventListener('hashchange', () => { if (location.hash.startsWith('#reservar') && playing) toggle(); });  // While the big wordmark is on screen the small one in the header steps aside.
  const big = document.querySelector('#cara-a .drop');
  if (big) new IntersectionObserver(([e]) => document.body.classList.toggle('big-mark', e.isIntersecting)).observe(big);
})();
