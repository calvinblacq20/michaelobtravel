/* ==========================================================================
   Michael OB Travel & Tours: how the pages behave. Plain JavaScript, no libraries.
   The phone number, direct flights and places are NOT in here, they are in places.js.
   ========================================================================== */
(() => {
  'use strict';

  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  /* "Reduce motion" is on. The site still moves then: only the large moves tied to scrolling on big screens stay off. */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const roomy = matchMedia('(min-width: 810px)'), wide = matchMedia('(min-width: 1200px)');
  const OB = window.OB || { places: [], routes: [], airlines: [], contact: {} };
  const PICS = window.OB_PICS || {}, SIZES = window.OB_SIZES || {};
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* Small drawings ------------------------------------------------------- */
  const svg = (box, body, more = 'fill="none" stroke="currentColor"') => `<svg viewBox="0 0 ${box} ${box}" ${more} aria-hidden="true">${body}</svg>`;
  const icon = {
    cal: svg(16, '<path d="M2 3.500h12V14H2zM2 6.800h12M5 1.500v3.400M11 1.500v3.400"/>'),
    plane: svg(16, '<path transform="rotate(45 8 8)" d="M8 1c.6 0 1 1 1 2.200v3l5.500 3.600v1.300L9 9.600v3.200l1.700 1.200v1L8 14.300 5.300 15v-1L7 12.800V9.600l-5.500 1.500V9.800L7 6.200v-3C7 2 7.400 1 8 1z"/>'),
    bed: svg(16, '<path d="M1.500 13V4M1.500 10.500h13M14.500 13V8.600A1.600 1.600 0 0 0 12.900 7H6.500v3.500"/><circle cx="4" cy="8.200" r="1.200"/>'),
    clock: svg(16, '<circle cx="8" cy="8" r="6"/><path d="M8 4.500V8l2.400 1.600"/>'),
    pin: svg(16, '<path d="M8 14.600S3 9.900 3 6.400a5 5 0 0 1 10 0c0 3.500-5 8.200-5 8.200z"/><circle cx="8" cy="6.400" r="1.700"/>'),
    quote: svg(40, '<path d="M18 9C10 11.500 5 17.800 5 25.400 5 29.600 7.700 32 11 32c3.200 0 5.700-2.400 5.700-5.600S14.500 21 11.600 21c-.6 0-1.300.1-1.600.2C10.700 17 14 13.300 18.800 11zM36 9c-8 2.500-13 8.800-13 16.400 0 4.200 2.700 6.600 6 6.600 3.200 0 5.700-2.400 5.700-5.600S32.500 21 29.600 21c-.6 0-1.300.1-1.600.2.7-4.200 4-7.900 8.800-10.200z"/>', 'fill="currentColor"')
  };
  /* A photo in up to four sizes: 540, 900 and 1200 wide and the original. The browser takes the one that is sharp on that screen.
     The places below ask for a tenth more than they need, so no screen ever gets a copy that is too small. */
  const copies = name => {
    const w = (SIZES[name] || [])[0], one = n => `assets/img/${n < w ? n + '/' : ''}${name}.jpg ${n}w`;
    return w ? [540, w > 1000 && 900, w > 1500 && 1200, w].filter(Boolean).map(one).join(', ') : '';
  };
  /* How wide a photo has to be to fill its place: a wide photo in a tall place runs far over both sides.
     Each place: its width in % of the screen and its shape (width : height) on phones, on phones held sideways
     and small tablets, and on tablets; then its width and height on computers */
  const PLACE = {
    card: [88, 1.24, 46, 1.24, 45, 1.42, 695, 554], more: [88, 1.24, 46, 1.24, 30, .95, 465, 400], first: [88, 1.58, 46, 1.61, 43, 1.57, 720, 457], second: [88, 1.58, 46, 1.61, 43, .93, 467, 500],
    alone: [88, 1.58, 94, 1.85, 94, 2.24, 1450, 647], broad: [88, 1.58, 94, 1.85, 43, .85, 640, 380], reel: [88, 1.52, 94, 1.85, 94, 1.99, 1450, 792]
  };
  const shape = name => { const s = SIZES[name] || [1, 1]; return s[0] / s[1]; };
  const fit = (name, place) => {
    const a = shape(name), p = PLACE[place], part = k => `${Math.round(p[k] * 1.1 * Math.max(1, a / p[k + 1]))}vw`;
    return `(max-width:559.98px) ${part(0)}, (max-width:809.98px) ${part(2)}, (max-width:1199.98px) ${part(4)}, ${Math.round(Math.max(p[6], p[7] * a) * 1.1)}px`;
  };
  const across = (name, height) => { const n = Math.round(height * shape(name)); return `(min-width:${n}px) 110vw, ${Math.round(n * 1.1)}px`; };
  const picture = (name, o = {}) => {
    const p = PICS[name] || ['', '50% 50%'], set = copies(name), [small, at, broad] = (o.phone || '').split('@');
    const img = `<img src="assets/img/${name}.jpg"${set ? ` srcset="${set}" sizes="${o.place === 'top' ? across(name, 600) : fit(name, o.place)}"` : ''} alt="${esc(o.alt === undefined ? p[0] : o.alt)}" style="object-position:${o.pos || p[1]};${small ? `--p:${at || PICS[small][1]}${broad ? `;--q:${broad === 'wide' ? o.pos : broad}` : ''}` : ''}" loading="${o.eager ? 'eager' : 'lazy'}" decoding="async" onerror="this.onerror=null;this.removeAttribute('srcset')">`;
    return small ? `<picture><source media="(max-width:${broad === 'wide' ? 559.98 : 809.98}px)" srcset="${copies(small) || `assets/img/${small}.jpg`}" sizes="${across(small, 355)}">${img}</picture>` : img;
  };
  /* Get the next photo ready before it slides in, so it never arrives empty */
  const loaded = im => !im || im.complete;
  const warm = im => { if (!im) return; im.loading = 'eager'; if (im.decode) im.decode().catch(() => {}); };

  /* Dates ------------------------------------------------------------------ */
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const asDate = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const isoOf = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  const nice = (s, o = { day: 'numeric', month: 'short', year: 'numeric' }) => asDate(s).toLocaleDateString('en-GB', o);

  /* While a list or a calendar covers a phone, nothing behind it scrolls or takes the focus */
  const alone = (layer, on) => {
    root.classList.toggle('is-locked', on);
    $$('body > *').forEach(n => { if (n !== layer && !n.matches('#menu,script,noscript')) n.inert = on; });
  };

  /* 1 Header ------------------------------------------------------------- */
  const head = $('.head');
  const solid = () => head && head.classList.toggle('is-solid', scrollY > 80);
  addEventListener('scroll', solid, { passive: true });
  solid();

  /* 2 Menu --------------------------------------------------------------- */
  const menu = $('#menu'), burger = $('.burger');
  if (menu && burger) {
    const others = $$('body > *').filter(n => n !== menu && !/^(SCRIPT|NOSCRIPT)$/.test(n.tagName));
    let timer = 0;
    const setMenu = open => {
      clearTimeout(timer);
      if (open) root.style.setProperty('--sbw', innerWidth - root.clientWidth + 'px'); else root.style.removeProperty('--sbw');
      root.classList.toggle('is-locked', open);
      menu.classList.toggle('is-open', open);
      menu.classList.toggle('is-closing', !open);
      burger.setAttribute('aria-expanded', String(open));
      others.forEach(n => { n.inert = open; });
      if (open) $('.menu__x', menu).focus({ preventScroll: true });
      else { burger.focus({ preventScroll: true }); timer = setTimeout(() => menu.classList.remove('is-closing'), 600); }
    };
    burger.addEventListener('click', () => setMenu(true));
    $('.menu__x', menu).addEventListener('click', () => setMenu(false));
    $('.menu__veil', menu).addEventListener('click', () => setMenu(false));
    menu.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.hash && a.pathname === location.pathname) setMenu(false); });
    addEventListener('keydown', e => {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') setMenu(false);
      if (e.key === 'Tab') {
        const f = $$('a,button', menu), a = d.activeElement;
        if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    addEventListener('pageshow', e => { if (e.persisted && menu.classList.contains('is-open')) setMenu(false); });
  }

  /* 3 Hero slideshow: one photo to the left every three seconds, while it is in sight */
  $$('.slides').forEach(track => {
    const n = track.children.length;
    if (n < 2) return;
    const copy = track.children[0].cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.append(copy);
    let i = 0;
    const photos = $$('img', track), all = () => photos.forEach(warm);
    if (loaded(photos[0])) all(); else photos[0].addEventListener('load', all, { once: true });
    const rest = () => { track.style.transition = 'none'; i = 0; track.style.transform = 'translateX(0)'; track.getBoundingClientRect(); };
    track.addEventListener('transitionend', e => { if (e.target === track && i === n) rest(); });
    setInterval(() => {
      if (d.hidden || track.getBoundingClientRect().bottom < 0 || !loaded(photos[(i % n) + 1])) return;
      if (i >= n) rest();
      i += 1;
      track.style.transition = 'transform var(--tslide) var(--eslide)';
      track.style.transform = `translateX(${-100 * i}%)`;
    }, 3000);
  });

  /* 4 Things that arrive as you scroll. From [data-settle] on they only do so on phones, see "Motion" in style.css */
  const arrive = 'IntersectionObserver' in window ? new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); arrive.unobserve(e.target); }
  }), { rootMargin: '0px 0px -5% 0px' }) : null;
  const watch = c => $$('[data-in],.time__r,[data-settle],.trail .pic,.trail__film,.cta__bg,.reach__pic', c).forEach(n => (arrive ? arrive.observe(n) : n.classList.add('is-in')));

  /* 5 Springs tied to the scroll position --------------------------------- */
  const movers = [];
  const spring = (k, c, m) => {
    let x = null, v = 0;
    return (to, dt) => {
      if (x === null) x = to;
      let n = Math.max(1, Math.ceil(dt / 0.004));
      const h = dt / n;
      while (n--) { v += (-k * (x - to) - c * v) / m * h; x += v * h; }
      return { x, busy: Math.abs(x - to) > 0.0004 * Math.max(1, Math.abs(to)) + 0.0002 || Math.abs(v) > 0.002 };
    };
  };
  let raf = 0, last = 0;
  const tick = t => {
    const dt = clamp((t - last) / 1000, 0.001, 0.05);
    last = t;
    let busy = false;
    movers.forEach(m => { if (m(dt)) busy = true; });
    raf = busy ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf) { last = performance.now() - 16; raf = requestAnimationFrame(tick); } };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  addEventListener('load', wake);

  const scrollMotion = c => {
    /* a. the ring of photos and planes */
    $$('.orbit', c).forEach(el => {
      const wheel = $('.orbit__wheel', el), go = spring(120, 30, 1);
      movers.push(dt => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) return false;
        const s = go(clamp((innerHeight - r.top) / (innerHeight + r.height)) * 100 - 50, dt);
        wheel.style.setProperty('--rot', s.x.toFixed(2) + 'deg');
        return s.busy;
      });
    });
    if (calm) return;
    /* b. photos inside a frame that drift against the scroll */
    $$('[data-drift]', c).forEach(el => {
      const box = el.parentElement, go = spring(50, 30, 1), most = Number(el.dataset.drift) || 117;
      movers.push(dt => {
        if (!roomy.matches) { el.style.transform = ''; return false; }
        const r = box.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return false;
        const far = Math.min(most, r.height * 0.146); /* the photo is 15% taller than its frame at each end */
        const p = clamp((innerHeight - r.top) / (innerHeight + r.height)), s = go(far - 2 * far * p, dt);
        el.style.transform = `translate3d(0,${s.x.toFixed(2)}px,0)`;
        return s.busy;
      });
    });
    /* c. photos and text that settle into place */
    $$('[data-settle]', c).forEach(el => {
      const go = spring(400, 60, 1), from = Number(el.dataset.settle);
      let y = 0;
      movers.push(dt => {
        if (!roomy.matches) { if (y) { el.style.transform = ''; y = 0; } return false; }
        const r = el.getBoundingClientRect(), top = r.top - y;
        if (top + r.height < -200 || top > innerHeight + 300) return false;
        const p = clamp((innerHeight - top) / (innerHeight * 0.5 + r.height * 0.5)), s = go(from * (1 - p), dt);
        y = s.x;
        el.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
        return s.busy;
      });
    });
    /* d. two tilted photos that glide past each other */
    $$('[data-glide]', c).forEach(el => {
      const box = el.closest('section'), go = spring(400, 60, 1), [from, to] = el.dataset.glide.split(',').map(Number);
      movers.push(dt => {
        if (!wide.matches) { el.style.translate = ''; return false; }
        const r = box.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return false;
        const s = go(from + (to - from) * clamp((innerHeight - r.top) / (innerHeight + r.height)), dt);
        el.style.translate = `0 ${s.x.toFixed(2)}%`;
        return s.busy;
      });
    });
    /* e. the hero photo moves at half speed */
    $$('.hero__bg', c).forEach(el => {
      const box = el.parentElement;
      movers.push(() => {
        el.style.transform = roomy.matches && scrollY < box.offsetHeight ? `translate3d(0,${(scrollY * 0.5).toFixed(1)}px,0)` : '';
        return false;
      });
    });
    /* f. the film that opens up to fill the screen */
    $$('.trail', c).forEach(el => {
      const inner = $('.trail__in', el), go = spring(400, 60, 1);
      movers.push(dt => {
        if (!roomy.matches) return false;
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) return false;
        const s = go(clamp(-r.top / ((r.height - innerHeight) * 0.78)), dt);
        inner.style.setProperty('--p', clamp(s.x).toFixed(4));
        return s.busy;
      });
    });
  };

  /* 6 Numbers: every digit is a column that rolls up to its place in one second */
  const digits = n => { if (!n) return [0, 1, 0]; const s = Math.min(n, 4), a = []; for (let k = 0; k <= s; k += 1) a.push(Math.round(n * k / s)); return a; };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('is-in'); } }), { threshold: 0.2 });
    $$('[data-count]').forEach(el => {
      const n = el.dataset.count;
      el.classList.add('roller');
      el.innerHTML = `<span class="sr">${n}</span>` + n.split('').map(c => (/\d/.test(c) ? `<i aria-hidden="true"><span>${digits(Number(c)).map(x => `<i>${x}</i>`).join('')}</span></i>` : `<i aria-hidden="true">${c}</i>`)).join('');
      io.observe(el);
    });
  }

  /* 7 Moving strip of names: it rests while it is out of sight ------------- */
  $$('.tick__run').forEach(run => {
    const one = run.children[0], half = Math.max(1, Math.ceil(innerWidth / (one.offsetWidth || innerWidth)));
    for (let k = 1; k < half * 2; k += 1) { const twin = one.cloneNode(true); twin.setAttribute('aria-hidden', 'true'); run.append(twin); }
    if (arrive) new IntersectionObserver(l => run.classList.toggle('is-off', !l[l.length - 1].isIntersecting)).observe(run.parentElement);
  });

  /* 8 The film: a video that starts by itself as soon as a good part of it has been scrolled into view. Out of sight it goes
     back to the start. Some phones do not let a video start by itself, for example in battery saver. There, and where the
     file cannot be played, the photos in ".film" move instead, see style.css, and the button offers the video. ---------- */
  $$('.trail__film').forEach(box => {
    const film = $('.film', box), v = $('video', box), b = $('.trail__play', box);
    if (!film || !v || !b) return;
    const ring = $('circle', b);
    let seen = false, stopped = false, photos = false, frame = 0;
    /* The button says what a press will do, and the ring around it shows how far the film is */
    const turn = () => {
      ring.style.strokeDashoffset = photos || !v.duration ? '' : 132 * (1 - v.currentTime / v.duration);
      if (!v.paused) frame = requestAnimationFrame(turn);
    };
    const paint = () => {
      const off = photos ? !v.error || film.classList.contains('is-still') : v.paused;
      b.classList.toggle('is-paused', off); b.setAttribute('aria-label', off ? 'Play the film' : 'Pause the film');
      cancelAnimationFrame(frame); turn();
    };
    /* The photos take over once they are there. After six seconds they start with what has arrived. */
    const swap = () => {
      if (photos) return;
      photos = true;
      const all = $$('img', film).map(im => { im.loading = 'eager'; return im.decode ? im.decode().catch(() => {}) : 0; });
      Promise.race([Promise.all(all), new Promise(go => setTimeout(go, 6000))]).then(() => { if (photos) { box.classList.add('is-photos'); paint(); } });
    };
    /* An upright screen gets the upright film */
    const load = () => {
      if (v.src) return;
      const name = (roomy.matches ? innerWidth / innerHeight : box.offsetWidth / box.offsetHeight) < 1.2 ? v.dataset.tall : v.dataset.wide;
      v.poster = `${name}.jpg`; v.preload = 'auto'; v.src = `${name}.mp4`;
    };
    const start = () => { load(); const p = v.play(); if (p) p.catch(e => { if (e.name !== 'AbortError') swap(); }); };
    const go = () => {
      film.classList.toggle('is-off', !seen);
      if (!seen) { v.pause(); if (v.currentTime) v.currentTime = 0; } else if (!stopped && !photos && !d.hidden) start();
    };
    ['play', 'pause', 'seeked'].forEach(e => v.addEventListener(e, paint));
    v.addEventListener('playing', () => { photos = false; box.classList.remove('is-photos'); paint(); });
    v.addEventListener('error', swap);
    b.addEventListener('click', () => {
      if (photos && v.error) film.classList.toggle('is-still');
      else { stopped = !v.paused; if (stopped) v.pause(); else start(); }
      paint();
    });
    paint();
    if (!arrive) { load(); swap(); return; }
    new IntersectionObserver(l => { const e = l[l.length - 1]; seen = e.isIntersecting && (seen || e.intersectionRatio > .3); go(); }, { threshold: [0, .15, .31, .5] }).observe(box);
    /* Fetch it a few screens early, so it is already moving when you get there */
    new IntersectionObserver((l, early) => { if (l.some(e => e.isIntersecting)) { early.disconnect(); load(); } }, { rootMargin: '0px 0px 250% 0px' }).observe(box);
    /* Back from another tab or app, where a phone may have stopped it */
    d.addEventListener('visibilitychange', go);
  });

  /* 9 Notes: middle card in focus, neighbours peeking in ------------------- */
  $$('.notes').forEach(box => {
    const run = $('.notes__run', box), own = $$('.notes__c', run), n = own.length, dots = $('.dots', box), say = $('[aria-live]', box);
    if (n < 2) return;
    [own.map(x => x.cloneNode(true)), own.map(x => x.cloneNode(true))].forEach((set, k) => {
      set.forEach(x => { x.setAttribute('aria-hidden', 'true'); x.inert = true; });
      if (k) run.append(...set); else run.prepend(...set);
    });
    const all = $$('.notes__c', run);
    dots.innerHTML = own.map(() => '<i></i>').join('');
    let i = n, shift = 0;
    const place = jump => {
      if (jump) run.classList.add('is-drag');
      const c = all[i];
      run.style.setProperty('--x', `${box.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2) + shift}px`);
      if (jump) { all.forEach(x => { x.style.transition = 'none'; }); }
      all.forEach((x, k) => x.classList.toggle('is-on', k === i));
      $$('i', dots).forEach((x, k) => x.classList.toggle('is-on', k === i % n));
      if (jump) { run.getBoundingClientRect(); all.forEach(x => { x.style.transition = ''; }); run.classList.remove('is-drag'); }
    };
    const move = by => {
      if (i < n || i >= 2 * n) { i = n + (i % n); place(true); }
      i += by;
      place();
      if (say) say.textContent = `Note ${i % n + 1} of ${n}`;
    };
    run.addEventListener('transitionend', e => { if (e.target === run && (i < n || i >= 2 * n)) { i = n + (i % n); place(true); } });
    $('[data-go="-1"]', box).addEventListener('click', () => move(-1));
    $('[data-go="1"]', box).addEventListener('click', () => move(1));
    let x0 = null, moved = false;
    run.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; moved = false; });
    addEventListener('pointermove', e => {
      if (x0 === null) return;
      shift = e.clientX - x0;
      if (Math.abs(shift) > 6 && !moved) { moved = true; run.classList.add('is-drag'); }
      if (moved) run.style.setProperty('--x', `${box.clientWidth / 2 - (all[i].offsetLeft + all[i].offsetWidth / 2) + shift}px`);
    });
    const drop = e => {
      if (x0 === null) return;
      const by = shift; x0 = null; shift = 0; run.classList.remove('is-drag');
      if (moved && Math.abs(by) > 50) move(by < 0 ? 1 : -1);
      else if (!moved && e && e.type === 'pointerup') { const c = e.target.closest && e.target.closest('.notes__c'), k = all.indexOf(c); if (k > -1 && k !== i) move(k > i ? 1 : -1); else place(); }
      else place();
    };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    addEventListener('resize', () => place(true));
    addEventListener('load', () => place(true));
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => place(true));
    place(true);
  });

  /* 10 What I book -------------------------------------------------------- */
  $$('.offer').forEach(box => {
    const big = $$('.offer__big img', box), txt = $$('.offer__say article', box), th = $$('.offer__thumbs button', box), n = txt.length;
    let i = 0;
    const show = k => { i = (k + n) % n; [big, txt, th].forEach(set => set.forEach((x, j) => x.classList.toggle('is-on', j === i))); };
    $$('.offer__nav button', box).forEach(b => b.addEventListener('click', () => show(i + Number(b.dataset.go))));
    th.forEach((b, k) => b.addEventListener('click', () => { show(k); const nx = $('.offer__nav button:last-child', box); if (nx) nx.focus({ preventScroll: true }); }));
    show(0);
  });

  /* 11 Questions ---------------------------------------------------------- */
  $$('.faq__i').forEach(item => {
    const b = $('button', item);
    b.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      $$('.faq__i.is-open', item.parentElement).forEach(o => { o.classList.remove('is-open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      item.classList.toggle('is-open', open);
      b.setAttribute('aria-expanded', String(open));
    });
  });

  /* 12 Places and direct flights ------------------------------------------- */
  const placeById = id => OB.places.find(p => p.id === id);
  /* "Lomé" and "lome" are the same city */
  const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const routeTo = s => { const q = plain(s); return (q && OB.routes.find(r => plain(r.city) === q)) || null; };
  const stays = OB.places.filter(p => p.where === 'ghana');
  const isStay = s => stays.some(p => [p.city, p.name].some(n => plain(n) === plain(s)));
  const ask = (kind, city, air) => `enquire.html?for=${kind}&amp;to=${encodeURIComponent(city)}${air ? `&amp;air=${encodeURIComponent(air.join('|'))}` : ''}#enquiry`;

  const card = (p, o = {}) => {
    const meta = o.short ? '' : `<ul class="card__meta">
        <li>${p.fly ? icon.plane : icon.bed}${esc(p.fly || 'Hotel booking')}</li>
        <li>${icon.clock}${esc(p.time)}</li>
        <li>${icon.pin}${esc(p.area)}</li></ul>`;
    return `<a class="card" href="place.html?to=${encodeURIComponent(p.id)}" data-in="up" style="--d:${o.delay || '.1s'}">
      <div class="pic card__pic zoom">${picture(p.cover, { place: o.place || 'card' })}</div>
      <div class="card__txt"><h3 class="t6 dash">${esc(p.name)}</h3>${o.short ? '' : `<p>${esc(p.line)}</p>`}${meta}</div></a>`;
  };
  $$('[data-places]').forEach(box => {
    const list = box.dataset.places.split(',').map(s => placeById(s.trim())).filter(Boolean);
    box.innerHTML = list.map((p, k) => card(p, { delay: k % 2 ? '.25s' : '.1s' })).join('');
  });

  /* 13 A list with a filter and "Load more": all places, all direct flights - */
  const browse = (box, all, kindOf, draw, step) => {
    const sec = box.closest('section'), more = $('.more', sec), picks = $$('.picks button', sec);
    let kind = 'all', shown = step;
    const list = () => all.filter(x => kind === 'all' || kindOf(x) === kind);
    const add = (from, to) => {
      box.insertAdjacentHTML('beforeend', list().slice(from, to).map(draw).join(''));
      more.hidden = list().length <= shown;
      watch(box); wake();
    };
    picks.forEach(b => b.addEventListener('click', () => {
      kind = b.dataset.kind; shown = step; box.textContent = '';
      picks.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      add(0, shown);
    }));
    $('button', more).addEventListener('click', () => {
      const at = shown; shown += step; add(at, shown);
      const nx = box.children[at], to = nx && (nx.matches('a') ? nx : $('a', nx));
      if (to) to.focus({ preventScroll: true });
    });
    box.textContent = '';
    add(0, shown);
  };
  const grid = $('[data-all-places]');
  if (grid) browse(grid, OB.places, p => p.where, (p, k) => card(p, { delay: k % 2 ? '.25s' : '.1s' }), 6);
  const board = $('[data-routes]');
  if (board) browse(board, OB.routes, r => r.area, r => `<li data-in="rise">
      <div class="next__d">${esc(r.city)}<small>${esc(r.land)}</small></div>
      <div class="next__a"><h3 class="t7">${esc(r.fly.join(', '))}</h3><p>Direct from Accra</p></div>
      <div class="next__p"><b>${esc(r.time)}</b>In the air</div>
      <a class="btn" href="${ask('flight', r.city, r.fly)}" aria-label="Ask for a ticket to ${esc(r.city)}">Ask Me<i class="arr"></i></a></li>`, 9);

  /* 14 One page for every place --------------------------------------------- */
  const placeBox = $('[data-place-page]');
  if (placeBox) {
    const p = placeById(new URLSearchParams(location.search).get('to')) || OB.places[0], fly = p.where === 'abroad';
    const route = fly ? routeTo(p.city) : null, link = ask(fly ? 'flight' : 'hotel', p.city, route && route.fly);
    const set = (k, v) => $$(`[data-t="${k}"]`).forEach(n => { n.textContent = v; });
    d.title = `${p.name} | Michael OB Travel & Tours`;
    const md = $('meta[name="description"]'); if (md) md.content = `${p.line} ${fly ? 'Flight tickets' : 'Hotel bookings'} with Michael OB Travel & Tours.`;
    set('name', p.name); set('intro', p.intro);
    $('[data-t="banner"]').innerHTML = picture(p.banner, { pos: p.bannerPos, phone: p.bannerPhone, place: 'top', eager: true, alt: '' });
    const facts = [[fly ? icon.plane : icon.bed, p.fly || 'Hotel booking'], [icon.clock, fly ? `About ${p.time} in the air` : p.time], [icon.pin, p.area]];
    const send = fly ? ['At least two airlines you prefer', 'Your travel dates', 'A screenshot of the price on the airline’s main website', 'Full payment, ready before tickets are issued']
      : ['Three hotels you want from Booking.com', 'Your check-in and check-out dates', 'A screenshot of the price', 'Full payment before I book'];
    const said = fly ? ['State at least two airlines you prefer to travel with.', 'For every flight ticket'] : ['Share 3 hotels you want from Booking.com.', 'For every hotel booking'];
    const list = a => `<ul class="dots-list">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    const slides = p.slides && p.slides.length > 1 ? p.slides : null, two = p.shots.length > 1;
    const others = OB.places.filter(x => x.id !== p.id && x.where === p.where).concat(OB.places.filter(x => x.id !== p.id && x.where !== p.where));
    const start = p.where === 'ghana' ? OB.places.filter(x => x.where === 'ghana').indexOf(p) % 4 : 0;
    placeBox.innerHTML = `
      <section class="sec sec--0b"><div class="wrap place__top">
        <a class="lnk" href="destinations.html">Go back</a>
        <h2 class="t2" data-in="up">${esc(p.headline)}</h2>
        <p data-in="up">${esc(p.about)}</p>
        <ul class="facts" data-in="fade">${facts.map(x => `<li>${x[0]}${esc(x[1])}</li>`).join('')}</ul>
        <a class="btn" href="${link}">${fly ? 'Get My Flight Discount' : 'Get My Hotel Discount'}<i class="arr"></i></a></div></section>
      ${two ? `<section class="sec sec--0b"><div class="wrap duet">
        <div class="pic zoom" data-settle="70">${picture(p.shots[0], { place: 'first' })}</div>
        <div class="pic zoom" data-settle="-60">${picture(p.shots[1], { place: 'second' })}</div></div></section>`
      : `<section class="sec sec--0b"><div class="wrap duet duet--1"><div class="pic pic--line" data-settle="40">${picture(p.shots[0], { place: 'alone' })}</div></div></section>`}
      <section class="sec${p.wide ? ' sec--split' : ''}"><div class="wrap split${p.wide ? '' : ' split--2'}">
        <div ${p.wide ? 'data-settle="-40"' : ''}><h2 class="t3">What To See</h2>${list(p.doing)}</div>
        ${p.wide ? `<div class="pic" data-settle="60">${picture(p.wide, { place: 'broad' })}</div>` : `<div><h2 class="t3">What To Send Me</h2>${list(send)}<p class="hint"><a class="lnk" href="${link}">Start my enquiry</a></p></div>`}</div></section>
      ${slides ? `<section class="wrap" aria-label="Photos of ${esc(p.name)}"><div class="reel"><ul>${slides.map(s => `<li>${picture(s, { place: 'reel' })}</li>`).join('')}</ul><h2 class="t2">Take A Look</h2></div>
        <div class="reel__dots">${slides.map((s, k) => `<button type="button" aria-label="Photo ${k + 1}"${k ? '' : ' aria-current="true"'}></button>`).join('')}</div></section>` : ''}
      <section class="sec${slides ? '' : ' sec--0t'} sec--0b"><figure class="said" data-in="up">${icon.quote}<blockquote class="t6">${esc(said[0])}</blockquote><figcaption class="up">${esc(said[1])}</figcaption></figure></section>
      <section class="sec"><div class="wrap"><h2 class="t3 mid" data-in="up">Good To Know</h2>
        <ul class="boxes">${p.boxes.map((b, k) => `<li data-in="up" style="--d:${0.1 + k * 0.15}s"><h3 class="t6">${esc(b.h)}</h3><p>${esc(b.p)}</p></li>`).join('')}</ul>
        ${p.wide ? `<div class="info info--place"><div class="info__t"><h2 class="t3">What To Send Me</h2><p>${fly ? 'Find your flight online first. I calculate your discount from the price in your screenshot.' : 'Find your hotels online first. I calculate your discount from the price in your screenshot.'}</p><p><a class="lnk" href="${link}">Start my enquiry</a></p></div><ul class="lines">${send.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</div></section>
      <section class="sec other"><div class="wrap"><h2 class="t3 mid">More Places</h2><div class="cards">${others.slice(start, start + 3).map((x, k) => card(x, { short: true, delay: 0.1 + k * 0.15 + 's', place: 'more' })).join('')}</div></div></section>`;
    const reel = $('.reel ul', placeBox);
    if (reel) {
      const dots = $$('.reel__dots button', placeBox);
      let i = 0, hold = 0;
      const to = k => { i = (k + dots.length) % dots.length; reel.style.transform = `translateX(${-100 * i}%)`; dots.forEach((b, j) => (j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); };
      dots.forEach((b, k) => b.addEventListener('click', () => { hold = 1; to(k); }));
      let x0 = null;
      reel.parentElement.addEventListener('pointerdown', e => { x0 = e.clientX; });
      addEventListener('pointerup', e => { if (x0 === null) return; const by = e.clientX - x0; x0 = null; if (Math.abs(by) > 50) { hold = 1; to(i + (by < 0 ? 1 : -1)); } });
      addEventListener('pointercancel', () => { x0 = null; });
      setInterval(() => {
        const im = $('img', reel.children[(i + 1) % dots.length]), r = reel.getBoundingClientRect();
        if (hold || d.hidden || r.top > innerHeight * 1.5 || r.bottom < 0) return;
        if (loaded(im)) to(i + 1); else warm(im);
      }, 4000);
    }
  }

  /* 15 Lists and calendars -------------------------------------------------
        A browser draws its own drop-downs, whatever the site looks like. So every <select> and date box
        gets a button and a panel in the look of the site. The real field stays in the form, out of sight,
        and still holds the value: the forms below read it as usual, and without JavaScript it is simply shown. */
  const group = (label, cap, rows) => `<optgroup label="${esc(label)}"${cap ? ` data-cap="${esc(cap)}"` : ''}>${rows.map(([v, side]) => `<option value="${esc(v)}"${side ? ` data-side="${esc(side)}"` : ''}>${esc(v)}</option>`).join('')}</optgroup>`;
  $$('select[data-place-list]').forEach(sel => {
    const road = p => (/^(.+) by road$/.exec(p.time) || [])[1];
    sel.innerHTML = `<option value="">${esc(sel.dataset.first)}</option>${group('Fly Direct', 'Airline', OB.routes.slice(0, OB.topRoutes || 9).map(r => [r.city, r.fly[0]]))}${group('Stay In Ghana', 'By road', stays.map(p => [p.city, road(p)]))}<option value="other">Somewhere else</option>`;
  });
  $$('select[data-air-list]').forEach(sel => {
    sel.innerHTML = `<option value="">${esc(sel.dataset.first)}</option>${OB.airlines.map(g => group(g.group, '', g.names.map(n => [n]))).join('')}<option value="other">Another airline</option>`;
  });
  const fields = $$('.book__f select,.book__f input,.f select,.f input[type="date"]');
  const face = el => el.face || el;
  const show = el => {
    if (!el.face) return;
    $('span', el.face).textContent = el.tagName === 'SELECT' ? el.selectedOptions[0].textContent : el.value ? nice(el.value) : el.dataset.none || 'Pick a date';
    el.face.classList.toggle('is-empty', !el.value);
  };
  if (fields.length) {
    const phone = matchMedia('(max-width:809.98px),(max-height:559.98px)');
    const pop = d.createElement('div');
    pop.className = 'pop'; pop.hidden = true;
    pop.innerHTML = '<div class="pop__veil"></div><div class="pop__box" role="dialog" aria-modal="true"><div class="pop__top"><p class="t6"></p><button type="button" class="pop__x" aria-label="Close"><i></i><i></i></button></div><div class="pop__in"></div></div>';
    d.body.append(pop);
    const box = $('.pop__box', pop), inner = $('.pop__in', pop);
    let at = null, view = null, timer = 0;

    const shut = back => {
      if (!at) return;
      const b = at.face;
      at = null; view = null;
      b.setAttribute('aria-expanded', 'false');
      pop.classList.remove('is-on');
      if (pop.classList.contains('is-sheet')) alone(pop, false);
      if (back) b.focus({ preventScroll: true });
      timer = setTimeout(() => { pop.hidden = true; inner.textContent = ''; }, 300);
    };
    const take = v => {
      const el = at;
      el.value = v; show(el); shut(true);
      ['input', 'change'].forEach(n => el.dispatchEvent(new Event(n, { bubbles: true })));
    };

    /* a. A list. Long ones stand in two columns, with a short note on the right. */
    const list = sel => {
      const row = o => `<div class="opt" role="option" tabindex="-1" data-v="${esc(o.value)}" aria-selected="${o.selected && !(sel.dataset.none && !o.value)}"><b>${esc(o.value ? o.textContent : sel.dataset.none || o.textContent)}</b>${o.dataset.side ? `<small>${esc(o.dataset.side)}</small>` : ''}</div>`;
      const loose = Array.from(sel.children).filter(o => o.tagName === 'OPTION' && (o.value || !sel.hasAttribute('data-must'))).sort((a, b) => (a.value ? 0 : 1) - (b.value ? 0 : 1) || a.index - b.index);
      const groups = $$('optgroup', sel).map((g, k) => `<div><div role="group" aria-labelledby="pop-g${k}"><p class="list__h"><span id="pop-g${k}">${esc(g.label)}</span>${g.dataset.cap ? `<small class="cap">${esc(g.dataset.cap)}</small>` : ''}</p>${Array.from(g.children).map(row).join('')}</div>`);
      inner.innerHTML = `<div class="list${groups.length ? ' list--2' : ''}" role="listbox" tabindex="-1" aria-label="${esc(sel.labels.length ? sel.labels[0].textContent : box.getAttribute('aria-label'))}">${groups.length ? `${groups.join('</div>')}<div class="list__more">${loose.map(row).join('')}</div></div>` : Array.from(sel.options).map(row).join('')}</div>`;
      const opts = $$('.opt', inner), go = k => opts[(k + opts.length) % opts.length].focus();
      let word = '', wait = 0;
      return {
        first: opts.find(o => o.getAttribute('aria-selected') === 'true') || $('.list', inner),
        click: e => { const o = e.target.closest('.opt'); if (o) take(o.dataset.v); },
        over: e => { const o = e.target.closest('.opt'); if (o && e.pointerType === 'mouse') o.focus({ preventScroll: true }); },
        key: e => {
          const now_ = d.activeElement, k = opts.indexOf(now_);
          if (e.key === 'Tab') { shut(true); return; }
          if (e.key === 'ArrowDown') go(k + 1);
          else if (e.key === 'ArrowUp') go(k < 0 ? -1 : k - 1);
          else if (e.key === 'Home') go(0);
          else if (e.key === 'End') go(-1);
          else if (/^Arrow/.test(e.key) && k < 0) go(0);
          else if (/^Arrow/.test(e.key)) {
            const r = now_.getBoundingClientRect(), side = opts.filter(o => { const x = o.getBoundingClientRect().left; return e.key === 'ArrowRight' ? x > r.left + 9 : x < r.left - 9; });
            side.sort((a, b) => Math.abs(a.getBoundingClientRect().top - r.top) - Math.abs(b.getBoundingClientRect().top - r.top));
            if (side[0]) side[0].focus();
          } else if (k > -1 && (e.key === 'Enter' || (e.key === ' ' && !word))) take(now_.dataset.v);
          else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            word += e.key.toLowerCase(); clearTimeout(wait); wait = setTimeout(() => { word = ''; }, 700);
            const from = word.length > 1 ? k : k + 1, hit = opts.slice(Math.max(0, from)).concat(opts).find(o => o.textContent.toLowerCase().startsWith(word));
            if (hit) hit.focus();
          } else return;
          e.preventDefault();
        }
      };
    };

    /* b. A calendar, Monday first. Dates come in pairs (leaving and coming back, check in and check out):
          with the first one chosen, the days in between are tinted and the nights counted. */
    const month = el => {
      const E = el.form.elements, hotel = el.name === 'in' || el.name === 'out', a_ = hotel ? E.in : E.from, b_ = hotel ? E.out : E.to, first = el === a_, other = first ? b_ : a_, min = el.min;
      const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      inner.innerHTML = `<div class="cal"><div class="cal__top"><button type="button" data-by="-1" aria-label="Previous month"><i class="arr arr--m arr--back"></i></button><p class="t7" aria-live="polite"></p><button type="button" data-by="1" aria-label="Next month"><i class="arr arr--m"></i></button></div>
        <table><thead><tr>${week.map(w => `<th scope="col" abbr="${w}">${w.slice(0, 2)}</th>`).join('')}</tr></thead><tbody></tbody></table>
        <div class="cal__end"><p></p>${el.value ? '<button type="button" data-clear>Clear</button>' : ''}</div></div>`;
      const days = $('tbody', inner), back = $('[data-by="-1"]', inner), foot = $('.cal__end p', inner);
      let on = el.value || min;
      const dayOf = s => $(`[data-day="${s}"]`, days);
      const paint = s => {
        const mine = s || el.value, a = first ? mine : other.value, b = first ? other.value : mine, short = { day: 'numeric', month: 'short' };
        $$('td', days).forEach(t => { const v = t.dataset.s || ''; t.className = v && a && b && a < b && v >= a && v <= b ? (v === a ? 'is-in is-a' : v === b ? 'is-in is-b' : 'is-in') : ''; });
        const n = a && b ? Math.round((asDate(b) - asDate(a)) / 864e5) : -1;
        foot.textContent = n > 0 ? `${nice(a, short)} to ${nice(b, short)}, ${n} ${n > 1 ? 'nights' : 'night'}` : n === 0 ? 'There and back on one day'
          : hotel ? (first ? 'Pick your first night' : 'Pick the day you check out') : first ? 'Pick the day you leave' : 'Pick the day you come back';
      };
      const draw = way => {
        const c = asDate(on), y = c.getFullYear(), m = c.getMonth(), gap = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
        $('.cal__top p', inner).textContent = c.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
        let out = '';
        for (let k = 0; k < 42; k += 1) {
          const x = k - gap + 1, s = x > 0 && x <= n ? isoOf(new Date(y, m, x)) : '';
          out += `${k % 7 ? '' : '<tr>'}${s ? `<td data-s="${s}"><button type="button" data-day="${s}" tabindex="${s === on ? 0 : -1}" class="${s === el.value || s === other.value ? 'is-on' : ''}"${s < min ? ' disabled' : ''}${s === isoOf(today) ? ' aria-current="date"' : ''} aria-pressed="${s === el.value}" aria-label="${esc(nice(s, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}">${x}</button></td>` : '<td></td>'}${k % 7 === 6 ? '</tr>' : ''}`;
        }
        days.innerHTML = out;
        days.className = way ? (way > 0 ? 'is-next' : 'is-prev') : '';
        const stop = isoOf(new Date(y, m, 0)) < min;
        if (stop && d.activeElement === back) dayOf(on).focus({ preventScroll: true });
        back.disabled = stop;
        paint();
      };
      const turn = by => { const c = asDate(on), last = new Date(c.getFullYear(), c.getMonth() + by + 1, 0), to = isoOf(new Date(last.getFullYear(), last.getMonth(), Math.min(c.getDate(), last.getDate()))); on = to < min ? min : to; draw(by); };
      const walk = by => { const c = asDate(on), to = isoOf(new Date(c.getFullYear(), c.getMonth(), c.getDate() + by)), was = on; on = to < min ? min : to; if (on.slice(0, 7) !== was.slice(0, 7)) draw(by); else { dayOf(was).tabIndex = -1; dayOf(on).tabIndex = 0; } };
      draw();
      return {
        first: dayOf(on),
        click: e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.day) take(b.dataset.day); else if (b.dataset.by) turn(Number(b.dataset.by)); else take(''); },
        over: e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('[data-day]:enabled'); paint(b ? b.dataset.day : ''); },
        key: e => {
          if (e.key === 'Tab') {
            const f = $$('button:enabled', box).filter(b => b.tabIndex === 0 && b.offsetParent), k = f.indexOf(d.activeElement);
            f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus({ preventScroll: true });
          } else {
            const wd = (asDate(on).getDay() + 6) % 7, by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -wd, End: 6 - wd }[e.key];
            if (by === undefined && !/^Page/.test(e.key)) return;
            if (by === undefined) turn(e.key === 'PageUp' ? -1 : 1); else walk(by);
            dayOf(on).focus({ preventScroll: true }); paint(on);
          }
          e.preventDefault();
        }
      };
    };

    /* c. Where it opens: under the field, above it when that is where the room is, and from the bottom edge on a phone */
    const place = pull => {
      if (!at || pop.classList.contains('is-sheet')) return;
      const r = (at.closest('.book__f') || at.face).getBoundingClientRect(), edge = at.form.getBoundingClientRect(), own = at.face.getBoundingClientRect();
      const need = at.tagName !== 'SELECT' ? 344 : $('optgroup', at) ? 680 : 250, bar = head ? head.getBoundingClientRect().bottom : 0;
      pop.style.width = `${Math.min(innerWidth - 40, at.tagName === 'SELECT' ? Math.max(need, own.width) : need)}px`;
      /* a list is never taller than the room under its field: a longer one scrolls */
      inner.style.maxHeight = at.tagName === 'SELECT' ? `${Math.max(220, innerHeight - bar - (r.bottom - r.top) - 42)}px` : '';
      const w = pop.offsetWidth, h = pop.offsetHeight + 12, x = clamp(own.left, edge.left, Math.max(edge.left, edge.right - w)), under = innerHeight - r.bottom, up = h + 12 > under && h + 12 <= r.top - bar;
      pop.style.left = `${x + scrollX}px`;
      pop.style.top = `${(up ? r.top - h : r.bottom + 12) + scrollY}px`;
      pop.classList.toggle('is-up', up);
      if (pull && !up && h + 16 > under) scrollBy({ top: Math.min(h + 16 - under, r.top - bar - 12), behavior: calm ? 'auto' : 'smooth' });
    };
    const open = el => {
      shut();
      clearTimeout(timer);
      const isList = el.tagName === 'SELECT', small = phone.matches, name = el.face.labels[0].textContent;
      $('p', box).textContent = name; box.setAttribute('aria-label', name);
      pop.className = `pop pop--${isList ? 'list' : 'cal'}${small ? ' is-sheet' : ''}`;
      pop.removeAttribute('style'); inner.removeAttribute('style'); pop.hidden = false;
      at = el; view = isList ? list(el) : month(el);
      el.face.setAttribute('aria-expanded', 'true');
      if (small) alone(pop, true); else place(true);
      pop.getBoundingClientRect();
      pop.classList.add('is-on');
      view.first.focus({ preventScroll: true });
      inner.scrollTop = Math.max(0, view.first.offsetTop - inner.clientHeight / 2);
    };

    fields.forEach(el => {
      const b = d.createElement('button'), label = el.labels[0], date = el.type === 'date' && el.closest('.f');
      label.id = `${el.id}-name`;
      b.type = 'button'; b.id = `${el.id}-pick`; b.className = `pick${date ? ' pick--date' : ''}`;
      b.innerHTML = `<span id="${el.id}-now"></span>${date ? icon.cal : '<svg viewBox="0 0 12 7" fill="none" stroke="currentColor" aria-hidden="true"><path d="m1 .8 5 5 5-5"/></svg>'}`;
      [['aria-haspopup', 'dialog'], ['aria-expanded', 'false'], ['aria-labelledby', `${label.id} ${el.id}-now`]].forEach(a => b.setAttribute(...a));
      if (el.hasAttribute('aria-describedby')) b.setAttribute('aria-describedby', el.getAttribute('aria-describedby'));
      el.after(b); el.hidden = true; el.face = b; label.htmlFor = b.id; el.form.noValidate = true;
      b.addEventListener('click', () => { if (at === el) shut(true); else open(el); });
      b.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(el); } });
      show(el);
    });
    inner.addEventListener('click', e => view && view.click(e));
    inner.addEventListener('pointerover', e => view && view.over(e));
    inner.addEventListener('pointerleave', e => { if (view && at.tagName !== 'SELECT') view.over(e); });
    pop.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(true); } else if (view) view.key(e); });
    $('.pop__x', pop).addEventListener('click', () => shut(true));
    $('.pop__veil', pop).addEventListener('click', () => shut(true));
    d.addEventListener('pointerdown', e => { if (at && !pop.contains(e.target) && !(at.closest('.book__f,.f') || at.face).contains(e.target)) shut(); });
    addEventListener('resize', () => place());
    phone.addEventListener('change', () => shut());
    addEventListener('pageshow', () => { shut(); fields.forEach(show); });
  }

  /* 16 Forms: nothing is stored here. They open WhatsApp with the enquiry
        already written, and the traveller adds the screenshot and presses send. */
  const waLink = text => `https://wa.me/${OB.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  const later = (s, n) => { const x = asDate(s); return isoOf(new Date(x.getFullYear(), x.getMonth(), x.getDate() + n)); };
  /* The way back is never before the way out, and a hotel stay is at least one night */
  const linkDates = f => {
    const fits = [['from', 'to', 0], ['in', 'out', 1]].filter(p => f.elements[p[0]]).map(([x, y, nights]) => {
      const a = f.elements[x], b = f.elements[y], min = isoOf(today);
      const fit = () => { b.min = later(a.value || min, nights); if (b.value && b.value < b.min) b.value = ''; show(b); };
      a.min = min; fit();
      a.addEventListener('change', fit);
      return fit;
    });
    f.fitDates = () => fits.forEach(x => x());
  };

  /* a. The bar under the first photo: it carries its answers over to the enquiry page */
  const quick = $('form[data-quick]');
  if (quick) {
    const E = quick.elements;
    let own = false;
    linkDates(quick);
    E.kind.addEventListener('change', () => { own = true; });
    E.goal.addEventListener('change', () => { if (own || !E.goal.value) return; E.kind.value = isStay(E.goal.value) ? 'hotel' : 'flight'; show(E.kind); });
    quick.addEventListener('submit', e => {
      e.preventDefault();
      const q = new URLSearchParams({ for: E.kind.value });
      if (E.goal.value && E.goal.value !== 'other') q.set('to', E.goal.value);
      if (E.from.value) q.set('from', E.from.value);
      if (E.to.value) q.set('back', E.to.value);
      location.href = `enquire.html?${q}#enquiry`;
    });
  }

  /* b. The enquiry itself */
  $$('form[data-ask]').forEach(f => {
    const E = f.elements, parts = $$('[data-part]', f), hotels = [E.hotel1, E.hotel2, E.hotel3], q = new URLSearchParams(location.search);
    const kind = () => (['flight', 'hotel', 'both'].find(k => $(`[name="kind"][value="${k}"]`, f).checked) || 'flight');
    const has = part => kind() === part || kind() === 'both';
    const said = el => el.value.trim();
    const air = n => (E[n].value === 'other' ? said(E[`${n}x`]) : E[n].value);
    const bad = (el, on, why) => {
      const box = el.closest('.f'), err = $('.err', box);
      box.classList.toggle('is-bad', on); face(el).setAttribute('aria-invalid', String(on));
      if (on && why) err.textContent = why;
      return on;
    };

    /* Flight, hotel or both: only the questions that matter are shown */
    const paint = moved => parts.forEach(p => {
      const on = has(p.dataset.part), was = !p.hidden;
      p.hidden = !on; p.disabled = !on;
      p.classList.toggle('is-new', !!moved && on && !was);
      $('.part__h', p).hidden = kind() !== 'both';
    });
    /* Both in one go: the hotel takes over the city and the dates of the flight, until you write something else there */
    const PAIRS = [['goal', 'city'], ['from', 'in'], ['to', 'out']], byRoad = s => isStay(s) && !routeTo(s);
    const mirror = () => {
      if (kind() !== 'both') return;
      PAIRS.forEach(([x, y]) => {
        if (E[y].value && E[y].dataset.own) { if (!E[x].value && !byRoad(E[y].value)) E[x].value = E[y].value; } else E[y].value = E[x].value;
        show(E[x]); show(E[y]);
      });
      f.fitDates();
    };
    const hint = () => {
      const box = $('[data-hint]', f), r = plain(E.start.value) === 'accra' ? routeTo(E.goal.value) : null;
      box.hidden = !r;
      if (r) box.textContent = `${r.fly.join(' and ')} ${r.fly.length > 1 ? 'fly' : 'flies'} there direct from Accra, about ${r.time.replace(/ /g, '\u00a0')}.`;
    };

    linkDates(f);
    /* What the page before already knows */
    const to = (q.get('to') || '').slice(0, 60), want = q.get('for');
    const first = ['flight', 'hotel', 'both'].includes(want) ? want : byRoad(to) ? 'hotel' : '';
    if (first) $(`[name="kind"][value="${first}"]`, f).checked = true;
    if (to) { E.city.value = to; if (byRoad(to) && first !== 'flight') E.city.dataset.own = '1'; else E.goal.value = to; }
    [['from', 'from', 'in'], ['back', 'to', 'out']].forEach(([k, x, y]) => {
      const v = q.get(k) || '';
      if (/^\d{4}-\d\d-\d\d$/.test(v) && v >= isoOf(today)) { E[x].value = v; E[y].value = v; }
    });
    (q.get('air') || '').split('|').slice(0, 2).forEach((v, k) => { const el = E[`air${k + 1}`]; if (v && $$('option', el).some(o => o.value === v)) el.value = v; });
    f.fitDates(); fields.forEach(show); hint(); paint();

    $$('[name="kind"]', f).forEach(r => r.addEventListener('change', () => { mirror(); paint(true); }));
    ['city', 'in', 'out'].forEach(n => E[n].addEventListener('input', () => { E[n].dataset.own = E[n].value ? '1' : ''; }));
    ['goal', 'from', 'to'].forEach(n => ['input', 'change'].forEach(e => E[n].addEventListener(e, mirror)));
    ['start', 'goal'].forEach(n => E[n].addEventListener('input', hint));
    ['air1', 'air2'].forEach(n => E[n].addEventListener('change', () => {
      const more = E[`${n}x`], on = E[n].value === 'other', was = !more.hidden;
      more.hidden = !on;
      if (on && !was) more.focus({ preventScroll: true });
    }));

    const check = () => {
      const wrong = [], need = (el, on, why) => { if (bad(el, on, why)) wrong.push(el); };
      const which = n => (E[n].value === 'other' ? E[`${n}x`] : E[n]);
      if (has('flight')) {
        need(E.start, !said(E.start)); need(E.goal, !said(E.goal)); need(E.from, !E.from.value);
        need(which('air1'), !air('air1'));
        const twice = !!air('air2') && plain(air('air1')) === plain(air('air2'));
        need(which('air2'), !air('air2') || twice, twice ? 'That is the same airline. Please name another one.' : 'Please name a second airline.');
      }
      if (has('hotel')) {
        need(E.city, !said(E.city)); need(E.in, !E.in.value); need(E.out, !E.out.value);
        const open = hotels.filter(h => !said(h));
        need(open[0] || hotels[0], !!open.length);
        hotels.forEach(h => h.setAttribute('aria-invalid', String(open.includes(h))));
      }
      need(E.name, !said(E.name)); need(E.phone, E.phone.value.replace(/\D/g, '').length < 9); need(E.sure, !E.sure.checked);
      return wrong;
    };
    const text = () => {
      const what = { flight: 'a flight ticket', hotel: 'a hotel booking', both: 'a flight ticket and a hotel booking' }[kind()], L = [`Hello Michael OB, I would like ${what}.`];
      const add = (k, v) => { if (v) L.push(`${k}: ${v}`); };
      if (has('flight')) {
        L.push('', '*Flight*');
        add('From', said(E.start)); add('To', said(E.goal)); add('Leaving', nice(E.from.value)); add('Coming back', E.to.value ? nice(E.to.value) : 'One way');
        add('Airlines I prefer', `${air('air1')}, ${air('air2')}`); add('Price I found', said(E.cost));
      }
      if (has('hotel')) {
        const n = Math.round((asDate(E.out.value) - asDate(E.in.value)) / 864e5);
        L.push('', '*Hotel*');
        add('City', said(E.city)); add('Check in', nice(E.in.value)); add('Check out', `${nice(E.out.value)} (${n} ${n > 1 ? 'nights' : 'night'})`);
        hotels.forEach((h, k) => add(`Hotel ${k + 1}`, said(h))); add('Price I found', said(E.rate));
      }
      L.push('');
      add('Travellers', E.people.value); add('Name', said(E.name)); add('Phone', said(E.phone));
      if (said(E.message)) L.push('', said(E.message));
      L.push('', 'I am adding the screenshot of the price here. I understand that full payment is needed before you book.');
      return L.join('\n');
    };
    const ok = $('.form__ok', f);
    f.addEventListener('submit', e => {
      e.preventDefault();
      const wrong = check();
      if (wrong.length) { ok.hidden = true; face(wrong[0]).focus(); return; }
      const url = waLink(text());
      ok.hidden = false;
      ok.innerHTML = `WhatsApp should be open with your enquiry written out. Add the screenshot of the price there, then press send. Nothing opened? <a class="lnk" href="${esc(url)}" target="_blank" rel="noopener">Open WhatsApp</a>`;
      window.open(url, '_blank', 'noopener');
      ok.focus({ preventScroll: true }); ok.scrollIntoView({ block: 'nearest' });
    });
    ['input', 'change'].forEach(n => f.addEventListener(n, e => {
      const w = e.target.closest('.f.is-bad');
      if (!w || (e.target.closest('.trio') && hotels.some(h => !said(h) && h !== e.target))) return;
      w.classList.remove('is-bad'); $$('[aria-invalid]', w).forEach(x => x.setAttribute('aria-invalid', 'false'));
    }));
  });

  /* 17 Page change for browsers (and double-clicked files) without view
        transitions: the next page still wipes in from the right. ------------- */
  if (!('onpagereveal' in window && location.protocol !== 'file:')) {
    d.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      if (/\.html(\?|#|$)/.test(a.getAttribute('href')) && a.pathname !== location.pathname) { try { sessionStorage.setItem('ob-wipe', '1'); } catch (x) { /* private mode */ } }
    });
  }
  if (root.classList.contains('is-wiping')) setTimeout(() => root.classList.remove('is-wiping'), 460);

  const y = $('[data-year]'); if (y) y.textContent = now.getFullYear();
  watch(d);
  scrollMotion(d);
  wake();
  root.classList.add('is-ready');
})();
