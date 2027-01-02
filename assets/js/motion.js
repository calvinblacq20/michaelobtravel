/* MichaelOB Travel & Tours: motion and behaviour. Plain JavaScript, no libraries.
   Load places.js, pictures.js and pages.js first: they write the cards and lists this file sets in motion. */
(function () {
  'use strict';

  var doc = document, root = doc.documentElement, win = window;
  /* The motion belongs to this site, so it plays for everybody, whatever a phone's Reduce Motion setting says. */
  var phone = win.innerWidth < 810, late = !root.classList.contains('js'), done = false;
  var quick = spring(72.25, 17), soft = spring(25, 10); /* phones: things arrive in little more than half a second, photos take longer to ease back */
  var deep = Math.round(win.innerHeight * .16); /* phones: an entrance starts this far above the bottom edge, where it can be seen */
  win.OBM = {}; /* tells the safety timer in <head> that this script has started */
  root.className = 'js'; /* on a slow connection that timer may already have run out */
  win.setTimeout(function () { if (!done) { root.className = ''; } }, 0); /* should anything below fail, the page simply shows everything */

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function holder(img) { var p = img.parentElement; return p.classList.contains('pic') ? p.parentElement : p; } /* .pic only wraps the copies of a photo */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* ------------------------------------------------------------- springs
     A spring with mass 1 that starts at rest. at(t) runs from 0 to 1. */
  function spring(k, c, rest) {
    var w = Math.sqrt(k), z = c / (2 * w), l = Math.log(rest || 500), at, end;
    if (z > 1.001) {
      var s = Math.sqrt(z * z - 1), a = -w * (z - s), b = -w * (z + s);
      at = function (t) { return 1 - (b * Math.exp(a * t) - a * Math.exp(b * t)) / (b - a); };
      end = l / -a;
    } else if (z > .999) {
      at = function (t) { return 1 - (1 + w * t) * Math.exp(-w * t); };
      end = (l + 3) / w;
    } else {
      var d = w * Math.sqrt(1 - z * z);
      at = function (t) { return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
      end = l / (z * w);
    }
    return { at: at, end: end };
  }

  function frames(sp, make, few) { /* "few" is lighter for phones: close together where the curve bends, far apart where it comes to rest */
    var n = few ? 20 : Math.max(16, Math.ceil(sp.end * 45)), out = [], i, u;
    for (i = 0; i < n; i++) {
      u = few ? i * i / (n * n) : i / n;
      out.push(make(sp.at(sp.end * u)));
      if (few) { out[i].offset = u; }
    }
    out.push(make(1));
    return out;
  }

  /* hand the same curves to the stylesheet for hover states */
  if (win.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)')) {
    var curve = function (name, sp) {
      var p = [], i;
      for (i = 0; i <= 28; i++) { p.push(i === 28 ? 1 : +sp.at(sp.end * i / 28).toFixed(4)); }
      root.style.setProperty(name, 'linear(' + p.join(',') + ')');
      root.style.setProperty(name + '-t', sp.end.toFixed(2) + 's');
    };
    var w4 = 2 * Math.PI / .4;
    curve('--spring', spring(w4 * w4, 1.6 * w4));
    curve('--glide', spring(200, 40));
  }

  /* ------------------------------------------- one shared animation loop */
  var jobs = [], ticking = 0, last = 0, narrow = phone;
  function loop(now) {
    var dt = clamp((now - last) / 1000, .001, .05), busy = false, i;
    last = now; narrow = win.innerWidth < 810; /* asked once for everybody, because asking makes the browser measure the page */
    for (i = 0; i < jobs.length; i++) { if (jobs[i](dt)) { busy = true; } }
    ticking = busy ? win.requestAnimationFrame(loop) : 0;
  }
  function wake() {
    if (!ticking) { last = win.performance.now(); ticking = win.requestAnimationFrame(loop); }
  }
  win.addEventListener('scroll', wake, { passive: true });
  win.addEventListener('resize', wake);
  win.addEventListener('load', wake);

  /* -------------------------------------------------------------- header */
  var head = $('[data-head]');
  if (head) {
    jobs.push(function () { head.classList.toggle('is-solid', win.scrollY > 80); return false; });
    if (head.animate && !phone) { /* on phones the stylesheet does this, from the very first picture on */
      var hs = spring(200, 50);
      head.animate(frames(hs, function (v) {
        return { opacity: v, transform: 'translate3d(0,' + -50 * (1 - v) + 'px,0)' };
      }), { duration: hs.end * 1000, fill: 'backwards' });
    }
  }

  /* ---------------------------------------------------------------- menu */
  var menu = $('#menu'), opener = $('[data-open]');
  if (menu && opener) {
    var panel = $('.menu__panel', menu), closer = $('.menu__x', menu);
    var setMenu = function (on) {
      menu.classList.toggle('is-open', on);
      opener.setAttribute('aria-expanded', String(on));
      $$('main, footer').forEach(function (e) { e.inert = on; });
      if (on) { closer.focus({ preventScroll: true }); } else { opener.focus({ preventScroll: true }); }
    };
    opener.addEventListener('click', function () { setMenu(true); });
    closer.addEventListener('click', function () { setMenu(false); });
    $('.menu__shade', menu).addEventListener('click', function () { setMenu(false); });
    $$('.menu__nav a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) {
      if (!menu.classList.contains('is-open')) { return; }
      if (e.key === 'Escape') { setMenu(false); }
      if (e.key === 'Tab') { trap(e, menu); }
    });
    ['wheel', 'touchmove'].forEach(function (t) {
      menu.addEventListener(t, function (e) {
        if (panel.scrollHeight <= panel.clientHeight + 1) { e.preventDefault(); }
      }, { passive: false });
    });
  }
  function trap(e, box) {
    var f = $$('a[href], button', box).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) { return; }
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
  }

  /* ------------------------------------------------------ hero slideshow */
  $$('[data-slides]').forEach(function (track) {
    var n = track.children.length, i = 0, sp = phone ? spring(49, 14, 5000) : spring(200, 40, 5000);
    if (n < 2 || !track.animate) { return; }
    function ready(k) { /* never turn to a photo that is still loading, and rest while nobody can see it */
      var im = $('img', track.children[k]);
      return !doc.hidden && im.complete && im.naturalWidth > 0 && track.getBoundingClientRect().bottom > 0;
    }
    var copy = track.children[0].cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.appendChild(copy);
    win.setInterval(function () {
      if (!ready(i + 1)) { return; }
      var a = -100 * i;
      var run = track.animate(frames(sp, function (v) {
        return { transform: 'translate3d(' + (a - 100 * v) + '%,0,0)' };
      }), { duration: sp.end * 1000, fill: 'forwards' });
      run.onfinish = function () {
        i = (i + 1) % n;
        track.style.transform = 'translate3d(' + (-100 * i) + '%,0,0)';
        run.cancel();
      };
    }, 3000);
  });

  /* ------------------------------------------------------------- reveals
     data-in="y100 180 40 .2" = axis and distance, stiffness, damping, delay.
     Phones have one column, so there every card, photo and row makes an entrance of its own.
     Only the direction counts there: reveal() gives them all the same quick, wide move. */
  if (phone) {
    $$('.rooms__body, .more__list').forEach(function (el) { el.removeAttribute('data-in'); });
    $$('.card, .do > article, .trip__a, .trip__b, .trip__c, .when, .three article, .row__pic, .duo__a, .duo__b, .guide__pic, .reel__grid a, .wall a').map(function (el, k) {
      var r = el.getBoundingClientRect(), off = r.width ? r.left + r.width / 2 - win.innerWidth / 2 : 0;
      return [el, Math.abs(off) > 20 ? off : k % 2 ? 1 : -1]; /* from the side it stands on, or else from both sides in turn */
    }).forEach(function (a) { a[0].setAttribute('data-in', a[1] < 0 ? 'x-1' : 'x1'); });
    [
      ['.guide__side, .watch__stage', 'x1'],
      ['.faq__item, .reach__in > div, .more__list li, .foot__row', 'x-1'],
      ['.rooms__frame, .rooms__body > .h2, .rooms__more, .stat, .trip__txt, .steps__h, .reel__head, .duo__q, .ask form > *, .list__more', 'y1'],
      ['.proof', 'y-1 0 0 .9'] /* comes down, so that it does not cross the title */
    ].forEach(function (row) { $$(row[0]).forEach(function (el) { el.setAttribute('data-in', row[1]); }); });
  }
  var waiting = $$('[data-in]');
  var CLOSER = '.card__pic img, .do__pic img, .three__pic img, .when__pic img, .wall a img, .reel__grid a img';
  function settle(img, wait) { /* the photo starts closer and eases back */
    img.animate(frames(soft, function (t) { return { transform: 'scale(' + (1.3 - .3 * t).toFixed(4) + ')' }; }, true),
      { duration: soft.end * 1000, delay: wait * 1000, fill: 'backwards' });
  }
  function reveal(el) {
    if (el.classList.contains('is-in')) { return; }
    el.classList.add('is-in');
    if (!el.animate) { return; }
    var v = el.getAttribute('data-in').split(' '), axis = v[0].charAt(0), far = parseFloat(v[0].slice(1)) || 0, wait = +v[3] || 0;
    var sp = phone ? quick : spring(+v[1] || 180, +v[2] || 40);
    if (phone) { /* a wide move and hardly any waiting: things arrive one by one there, not side by side */
      far = (far < 0 ? -1 : 1) * (axis === 'x' ? Math.min(180, win.innerWidth * .45) : 90);
      wait = el.closest('.hero, .banner') ? wait * .65 : Math.min(wait * .3, .12);
    }
    el.animate(frames(sp, function (t) { /* on a phone it is fully visible half way, so the rest of the way is seen as movement */
      var d = far * (1 - t), k = { opacity: clamp(phone ? t * 2 : t, 0, 1) };
      if (far) { k.transform = axis === 'x' ? 'translate3d(' + d + 'px,0,0)' : 'translate3d(0,' + d + 'px,0)'; }
      return k;
    }, phone), { duration: sp.end * 1000, delay: wait * 1000, fill: 'backwards' });
    if (phone) { $$(CLOSER, el).forEach(function (img) { settle(img, wait); }); }
  }
  if (phone) { /* the photo at the top of a page does the same as soon as it is there; its soft preview waits close up until then (style.css) */
    $$('.banner > picture img, .hero__slides picture:first-child img').forEach(function (img) {
      function start() { img.classList.add('is-there'); if (img.animate) { settle(img, 0); } }
      if (img.complete) { start(); } else { img.addEventListener('load', start, { once: true }); }
    });
  }
  if (late) { /* what someone is already reading stays as it is */
    waiting.forEach(function (el) { if (el.getBoundingClientRect().top < win.innerHeight) { el.classList.add('is-in'); } });
  }
  if (win.IntersectionObserver) {
    var sets = {}, watch = function (el) {
      var v = el.getAttribute('data-in'), m = phone ? deep : v.charAt(0) === 'y' ? Math.max(0, parseFloat(v.slice(1)) || 0) : 0;
      if (!sets[m]) {
        sets[m] = new IntersectionObserver(function (list, io) {
          list.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); reveal(x.target); } });
        }, { rootMargin: '0px 0px -' + m + 'px 0px' });
      }
      sets[m].observe(el);
    };
    waiting.forEach(watch);
    if (phone) { /* what slips out below the screen makes its entrance again on the way back down */
      var under = new IntersectionObserver(function (list) {
        list.forEach(function (x) {
          if (x.isIntersecting || x.boundingClientRect.top < win.innerHeight || !x.target.classList.contains('is-in')) { return; }
          x.target.classList.remove('is-in'); waiting.push(x.target); watch(x.target);
        });
      }, { rootMargin: '0px 0px 120px 0px' });
      waiting.forEach(function (el) { under.observe(el); });
    }
    /* nothing may stay hidden once it stands well inside the screen, or near the end of the page, where nobody can scroll much further (a few looks a second will do) */
    var look = 0;
    jobs.push(function () {
      if (!waiting.length) { return false; }
      if (last < look) { return true; }
      look = last + 250;
      var vh = win.innerHeight, line = win.scrollY + vh > root.scrollHeight - (phone ? deep : 6) ? vh : vh * .8;
      waiting = waiting.filter(function (el) {
        if (!el.classList.contains('is-in') && el.getClientRects().length && el.getBoundingClientRect().top < line) { reveal(el); }
        return !el.classList.contains('is-in');
      });
      return false;
    });
  } else { waiting.forEach(reveal); }

  /* ------------------------------------------------------------ parallax
     data-px="frame .17"      photo drifts inside its frame
     data-px="mid 70 0 .17"   block drifts while its section crosses the middle of the screen */
  $$('[data-px]').forEach(function (el) {
    var v = el.getAttribute('data-px').split(' '), frame = v[0] === 'frame';
    var sec = el.closest('[data-px-box]') || el.parentElement, lag = parseFloat(v[frame ? 1 : 3]) || 0, cur = null;
    jobs.push(function (dt) {
      if (narrow) { if (cur !== null) { el.style.transform = ''; cur = null; } return false; }
      var r = sec.getBoundingClientRect(), p, to;
      if (r.bottom < -300 || r.top > win.innerHeight + 300) { cur = null; }
      if (frame) {
        p = clamp(-r.top / r.height, 0, 1);
        to = holder(el).clientHeight * .146 * (1 - 2 * p);
      } else {
        p = clamp((win.innerHeight / 2 - r.top) / r.height, 0, 1);
        to = mix(+v[1], +v[2], p) * (win.innerWidth < 1200 ? .4 : 1);
      }
      cur = cur === null || !lag ? to : cur + (to - cur) * (1 - Math.exp(-dt / (lag * .6)));
      if (Math.abs(to - cur) < .05) { cur = to; }
      el.style.transform = 'translate3d(0,' + cur.toFixed(2) + 'px,0)';
      return cur !== to;
    });
  });
  /* on phones the big photos drift inside their frames all the way up the screen instead */
  if (phone && win.IntersectionObserver) {
    var afloat = [], drifts = $$('.rooms__frame img, .band__img, .trip__in img, .step__pic img, .duo__a img, .duo__b img, .row__pic img, .foot__pic img').map(function (img) {
      var box = holder(img);
      return { img: img, box: box, tall: img.offsetHeight > box.clientHeight * 1.2, cur: null };
    });
    var near = new IntersectionObserver(function (list) { /* only the ones on screen are worth the work */
      list.forEach(function (x) {
        var d = drifts.filter(function (o) { return o.box === x.target; })[0];
        afloat = afloat.filter(function (o) { return o !== d; });
        if (x.isIntersecting) { afloat.push(d); } else { d.cur = null; d.img.style.transform = ''; }
      });
      wake();
    }, { rootMargin: '60px 0px' });
    drifts.forEach(function (d) { near.observe(d.box); });
    jobs.push(function (dt) {
      var vh = win.innerHeight, busy = false;
      afloat.map(function (d) { return d.box.getBoundingClientRect(); }).forEach(function (r, i) { /* first measure all, then move all */
        var d = afloat[i], to = r.height * (d.tall ? .146 : .115) * (1 - 2 * clamp((vh - r.top) / (vh + r.height), 0, 1));
        if (narrow) {
          d.cur = d.cur === null ? to : d.cur + (to - d.cur) * (1 - Math.exp(-dt / .1));
          if (Math.abs(to - d.cur) < .05) { d.cur = to; } else { busy = true; }
          d.img.style.transform = 'translate3d(0,' + d.cur.toFixed(2) + 'px,0) scale(' + (d.tall ? 1 : 1.24) + ')';
        } else if (d.cur !== null) { d.cur = null; d.img.style.transform = ''; }
      });
      return busy;
    });
  }

  /* ------------------------------------------------- the film that grows */
  var filmTurn = null, filmPic = null; /* on iPhones and iPads the film takes its turn among the photos, so that it is there in time and holds none of them up */
  $$('[data-reel]').forEach(function (reel) {
    var stage = $('.reel__stage', reel), cell = $('.reel__cell', reel), film = $('.reel__film', reel);
    var video = $('video', film), still = video.getAttribute('data-poster-phone'), cur = null, loaded = false, moving = false;
    var apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);

    function source() {
      if (win.innerWidth < 810) { return video.getAttribute('data-phone'); }
      return win.innerWidth * (win.devicePixelRatio || 1) > 2000 ? video.getAttribute('data-uhd') : video.getAttribute('data-hd');
    }
    function picture() { /* the same film as a moving picture: no phone setting, such as Low Power Mode, stops that one */
      if (moving) { return; }
      moving = true;
      var img = filmPic = new Image();
      img.alt = video.getAttribute('aria-label');
      img.onerror = function () { img.onerror = null; img.src = still; };
      img.style.background = 'url("' + video.poster + '") center / cover';
      img.src = video.getAttribute('data-moving');
      video.pause();
      film.replaceChild(img, video);
    }
    function play() {
      var q = video.play();
      if (q && q.catch) { q.catch(function (e) { if (e && e.name === 'NotAllowedError') { picture(); } }); }
    }
    if (apple) {
      filmTurn = { box: film, start: function () {
        video.poster = video.getAttribute(win.innerWidth < 810 ? 'data-poster-phone' : 'data-poster');
        picture();
        return filmPic;
      } };
    } else if (win.IntersectionObserver) {
      new IntersectionObserver(function (l) {
        var on = l[l.length - 1].isIntersecting;
        if (moving) { return; }
        if (on && !loaded) {
          loaded = true;
          video.poster = win.innerWidth < 810 ? video.getAttribute('data-poster-phone') : video.getAttribute('data-poster');
          video.muted = video.playsInline = video.autoplay = true;
          video.addEventListener('error', picture);
          video.src = source();
        }
        if (on) { play(); } else { video.pause(); }
      }, { rootMargin: (phone ? 1600 : 500) + 'px 0px' }).observe(reel);
      /* a film that is there but stands still while somebody looks at it becomes the moving picture too */
      var timer = 0, last = -1, stuck = 0;
      new IntersectionObserver(function (l) {
        win.clearInterval(timer);
        if (!l[l.length - 1].isIntersecting) { return; }
        timer = win.setInterval(function () {
          if (moving) { win.clearInterval(timer); return; }
          if (!loaded || doc.hidden) { return; }
          stuck = video.currentTime === last && video.readyState > 2 ? stuck + 1 : 0;
          last = video.currentTime;
          if (stuck > 2) { picture(); } else if (video.paused) { play(); }
        }, 700);
      }).observe(film);
    }

    function draw(e) {
      var s = stage.getBoundingClientRect(), c = cell.getBoundingClientRect();
      film.style.width = mix(c.width, s.width, e) + 'px';
      film.style.height = mix(c.height, s.height, e) + 'px';
      film.style.transform = 'translate3d(' + mix(c.left - s.left, 0, e) + 'px,' + mix(c.top - s.top, 0, e) + 'px,0)';
      stage.style.setProperty('--on', clamp((e - .74) / .26, 0, 1).toFixed(3));
    }
    jobs.push(function (dt) {
      var r = reel.getBoundingClientRect(), vh = win.innerHeight;
      if (r.top > vh * 1.5 || r.bottom < -vh * .5) { cur = null; if (r.top > 0) { draw(0); } return false; }
      var early = vh * .12, to = clamp((early - r.top) / ((r.height - vh) * .74 + early), 0, 1);
      cur = cur === null ? to : cur + (to - cur) * (1 - Math.exp(-dt / .09));
      if (Math.abs(to - cur) < .0006) { cur = to; }
      draw(cur < .5 ? 2 * cur * cur : 1 - Math.pow(-2 * cur + 2, 2) / 2);
      return cur !== to;
    });
  });

  /* ------------------------------------------------------------ counters */
  $$('[data-odo]').forEach(function (box) {
    var text = box.getAttribute('data-odo'), sup = $('sup', box), cols = [], one = $('.odo__n', box);
    if (!win.IntersectionObserver || !box.animate) { return; }
    one.textContent = '';
    one.style.display = 'contents';
    text.split('').forEach(function (ch) {
      var d = +ch, run = [], i, wrap = doc.createElement('span'), col = doc.createElement('span');
      if (d) { for (i = 0; i <= d; i++) { run.push(i); } } else { run = [0, 1, 0]; }
      wrap.className = 'odo__d'; col.className = 'odo__c';
      run.forEach(function (x) { var s = doc.createElement('span'); s.textContent = x; col.appendChild(s); });
      wrap.appendChild(col); one.appendChild(wrap);
      cols.push({ el: col, n: run.length - 1 });
    });
    if (sup) { sup.setAttribute('aria-hidden', 'true'); }
    one.setAttribute('aria-hidden', 'true');
    new IntersectionObserver(function (l, io) {
      if (!l[l.length - 1].isIntersecting) { return; }
      if (!phone) { io.disconnect(); } /* on a phone the numbers roll again each time they come by */
      cols.forEach(function (c) {
        var way = c.n * (c.el.firstChild.getBoundingClientRect().height + 30);
        c.el.style.transform = 'translateY(calc((var(--h2l) + 30px) * -' + c.n + '))'; /* where it stays */
        c.el.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(-' + way + 'px)' }], { duration: phone ? 1300 : 1000, easing: 'cubic-bezier(.44,0,.56,1)' });
      });
    }, { threshold: .5, rootMargin: '0px 0px -' + (phone ? deep : 0) + 'px 0px' }).observe(box);
  });

  /* ------------------------------------------------------- place marquee */
  $$('[data-rail]').forEach(function (track) {
    var copy = track.children[0].cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.appendChild(copy);
  });

  /* ----------------------------------------------- most watched carousel */
  $$('[data-watch]').forEach(function (sec) {
    var stage = $('.watch__stage', sec), cards = $$('.clip', stage), n = cards.length;
    var pos = 0, goal = 0, vel = 0, held = null, moved = 0, step = 1, seen = false, rest = false;
    var pull = phone ? 90 : 200, brake = phone ? 19 : 30, timer = 0; /* phones: a clip takes half a second to slide over */

    function measure() { step = cards[0].offsetWidth * .92 + Math.min(34, win.innerWidth * .02); }
    function draw() {
      cards.forEach(function (c, i) {
        var o = ((i - pos) % n + n) % n;
        if (o > n / 2) { o -= n; }
        var a = Math.abs(o), near = Math.min(a, 1);
        c.style.transform = 'translate3d(' + (o * step).toFixed(1) + 'px,' + (near * 6).toFixed(1) + 'px,0) scale(' + (1 - .15 * near).toFixed(4) + ')';
        c.style.opacity = a > n / 2 - .5 ? 0 : (1 - .45 * near).toFixed(3);
        c.style.zIndex = String(10 - Math.round(a * 2));
        c.style.visibility = a > n / 2 - .4 ? 'hidden' : 'visible';
        var mid = a < .5;
        c.tabIndex = mid ? 0 : -1;
        if (mid) { c.removeAttribute('aria-hidden'); } else { c.setAttribute('aria-hidden', 'true'); }
      });
    }
    function go(t) { goal = t; wake(); }
    measure(); draw();
    win.addEventListener('resize', function () { measure(); draw(); });

    jobs.push(function (dt) {
      if (held || (pos === goal && !vel)) { return false; }
      var s = Math.max(1, Math.ceil(dt / .008)), h = dt / s, i;
      for (i = 0; i < s; i++) { vel += (pull * (goal - pos) - brake * vel) * h; pos += vel * h; }
      if (Math.abs(goal - pos) < .0008 && Math.abs(vel) < .004) { pos = goal; vel = 0; }
      draw();
      return pos !== goal || vel !== 0;
    });

    stage.addEventListener('pointerdown', function (e) {
      if (e.button) { return; }
      held = { x: e.clientX, pos: pos, lx: e.clientX, lt: e.timeStamp, v: 0 }; moved = 0;
    });
    win.addEventListener('pointermove', function (e) {
      if (!held) { return; }
      var dx = e.clientX - held.x, t = Math.max(1, e.timeStamp - held.lt);
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) { stage.classList.add('is-held'); }
      held.v = mix(held.v, (e.clientX - held.lx) / t, .5);
      held.lx = e.clientX; held.lt = e.timeStamp;
      pos = held.pos - dx / step; draw();
    });
    function drop() {
      if (!held) { return; }
      var v = held.v; held = null; stage.classList.remove('is-held');
      vel = -v * 1000 / step;
      go(Math.round(pos - v * 180 / step));
    }
    win.addEventListener('pointerup', drop);
    win.addEventListener('pointercancel', drop);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    cards.forEach(function (c, i) {
      c.addEventListener('click', function (e) {
        var o = ((i - Math.round(pos)) % n + n) % n;
        if (o > n / 2) { o -= n; }
        if (moved > 5) { e.preventDefault(); } else if (o !== 0) { e.preventDefault(); go(Math.round(pos) + o); }
      });
    });
    $('[data-prev]', sec).addEventListener('click', function () { go(Math.round(goal) - 1); });
    $('[data-next]', sec).addEventListener('click', function () { go(Math.round(goal) + 1); });
    sec.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(Math.round(goal) - 1); }
      if (e.key === 'ArrowRight') { go(Math.round(goal) + 1); }
    });

    ['pointerenter', 'focusin'].forEach(function (t) { sec.addEventListener(t, function () { rest = true; }); });
    ['pointerleave', 'focusout'].forEach(function (t) { sec.addEventListener(t, function () { rest = false; if (phone) { pause(); } }); });
    if (win.IntersectionObserver) {
      new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; if (phone && seen) { pause(); } }, { threshold: .4 }).observe(stage);
    }
    function pause() { /* on a phone the wait starts over after every touch, so the strip never moves on right after a swipe */
      win.clearInterval(timer);
      timer = win.setInterval(function () { if (seen && !rest && !held && !doc.hidden) { go(Math.round(goal) + 1); } }, phone ? 3500 : 4000);
    }
    pause();
  });

  /* ------------------------------------------------- ring follows scroll */
  $$('[data-ring]').forEach(function (el) {
    var sec = el.parentElement, cur = null;
    jobs.push(function (dt) {
      var r = sec.getBoundingClientRect(), vh = win.innerHeight;
      if (r.top > vh || r.bottom < 0) { cur = null; return false; }
      var to = (vh - r.top) / (vh + r.height) * (phone ? -90 : -70);
      cur = cur === null ? to : cur + (to - cur) * (1 - Math.exp(-dt / .14));
      if (Math.abs(to - cur) < .01) { cur = to; }
      el.style.transform = 'rotate(' + cur.toFixed(3) + 'deg)';
      return cur !== to;
    });
  });

  /* ---------------------------------------------------- meet your guide */
  $$('[data-guide]').forEach(function (sec) {
    var pics = $$('.guide__pic img', sec), words = $$('.guide__words > div', sec), track = $('.guide__track', sec);
    var thumbs = $$('button', track), n = pics.length, i = 0, shift = 0;
    thumbs.concat(thumbs).slice(0, n + 2).forEach(function (b) {
      var c = b.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; track.appendChild(c);
    });
    var all = $$('button', track);
    function slide(now) {
      var w = thumbs[0].offsetWidth + (parseFloat(win.getComputedStyle(track).columnGap) || 0);
      if (now) { track.style.transition = 'none'; }
      track.style.transform = 'translate3d(' + (-w * shift) + 'px,0,0)';
      if (now) { track.getBoundingClientRect(); track.style.transition = ''; }
    }
    function show(k) {
      var to = (k + n) % n, fwd = k > i;
      pics.forEach(function (p, x) { p.classList.toggle('is-on', x === to); });
      words.forEach(function (p, x) { p.classList.toggle('is-on', x === to); p.setAttribute('aria-hidden', String(x !== to)); });
      if (fwd) { shift += k - i; slide(); if (shift > n) { win.setTimeout(function () { if (shift > n) { shift -= n; slide(true); } }, 1100); } }
      else { if (shift - (i - k) < 0) { shift += n; slide(true); } shift -= i - k; slide(); }
      i = to;
    }
    function level() { /* the texts differ in length; the arrows below them should stay put */
      var h = 0; words.forEach(function (p) { h = Math.max(h, p.offsetHeight); });
      words[0].parentElement.style.minHeight = h + 'px';
    }
    shift = 1; slide(true); level();
    if (doc.fonts && doc.fonts.ready) { doc.fonts.ready.then(level); }
    win.addEventListener('letters', level);
    words.forEach(function (p, x) { p.setAttribute('aria-hidden', String(x !== 0)); });
    all.forEach(function (b, x) {
      b.addEventListener('click', function () { var d = (x % n - i + n) % n; if (d) { show(i + d); } });
    });
    $('[data-prev]', sec).addEventListener('click', function () { show(i - 1); });
    $('[data-next]', sec).addEventListener('click', function () { show(i + 1); });
    win.addEventListener('resize', function () { slide(true); level(); });
  });

  /* ----------------------------------------------------------- questions */
  $$('.faq__q').forEach(function (q) {
    q.addEventListener('click', function () {
      q.setAttribute('aria-expanded', String(q.closest('.faq__item').classList.toggle('is-open')));
    });
  });

  /* ---------------------------------------- things that depend on a date */
  $$('[data-until]').forEach(function (el) {
    var live = Date.now() < Date.parse(el.getAttribute('data-until'));
    el.hidden = !live;
    var other = $('[data-otherwise="' + el.id + '"]');
    if (other) { other.hidden = live; }
  });
  $$('[data-year]').forEach(function (el) { el.textContent = String(Math.max(2026, new Date().getFullYear())); });

  /* --------------------------------------------------------------- dates */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function nice(v) {
    var p = v.split('-');
    return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0];
  }
  function later(v, n) { var x = day(v); return iso(new Date(x.getFullYear(), x.getMonth(), x.getDate() + n)); }

  /* Two dates that belong together: the way back is never before the way out, and a hotel stay is at least one night */
  var PAIRS = [['from', 'to', 0], ['in', 'out', 1]];
  function couple(input) { return PAIRS.filter(function (p) { return p[0] === input.name || p[1] === input.name; })[0]; }
  function fit(form) {
    PAIRS.forEach(function (p) {
      var x = form.elements[p[0]], y = form.elements[p[1]], now = iso(new Date());
      if (!x || !y || x.getAttribute('type') !== 'date') { return; }
      x.min = now; y.min = later(x.value || now, p[2]);
      if (y.value && y.value < y.min) { y.value = ''; }
    });
  }
  $$('form').forEach(function (form) {
    if (!$('input[type="date"]', form)) { return; }
    fit(form);
    form.addEventListener('change', function () { fit(form); });
  });

  /* ------------------------------------------- drop-downs and calendars
     The plain select and date fields stay in the form and keep the answer.
     This draws them in the site's own style, for mouse, touch and keyboard. */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var fields = [], shown = null, pop = spring(300, 30), stood = null, moved = 0;

  function glideTo(y) { win.scrollTo({ top: y, behavior: 'smooth' }); }

  function make(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }
  function icon(id, cls) {
    var ns = 'http://www.w3.org/2000/svg', g = doc.createElementNS(ns, 'svg'), u = doc.createElementNS(ns, 'use');
    if (cls) { g.setAttribute('class', cls); }
    g.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + id);
    g.appendChild(u);
    return g;
  }
  function add(to) { for (var i = 1; i < arguments.length; i++) { to.appendChild(arguments[i]); } return to; }
  function day(v) { var p = v.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }

  $$('.book__f, .f').forEach(function (label, k) {
    var input = $('select, input[type="date"]', label);
    if (!input) { return; }
    var isDate = input.getAttribute('type') === 'date' /* also where a browser has no date fields of its own */, strip = label.classList.contains('book__f');
    /* a cell of the booking strip is a label and makes way for a new box, a field in a form is the box itself */
    var box = strip ? make('div', label.className + ' pick') : label, name = $('span, label', label);
    var btn = make('button', 'pick__b'), val = make('span', 'pick__v'), panel = make('div', 'pick__x ' + (isDate ? 'cal' : 'opts'));
    var me = { box: box, btn: btn, val: val, panel: panel, input: input, name: name, at: 0 }, fade = null, width = 0;

    name.id = 'pick' + k; val.id = name.id + 'v'; panel.id = name.id + 'x';
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', panel.id);
    input.classList.add('pick__raw'); input.tabIndex = -1; input.setAttribute('aria-hidden', 'true');
    add(btn, val, icon(isDate ? 'cal' : 'caret', 'pick__i'));
    if (strip) { label.parentNode.replaceChild(box, label); add(box, name, btn, input, panel); }
    else { box.classList.add('pick'); name.removeAttribute('for'); box.insertBefore(btn, input); add(box, panel); }
    ['aria-describedby', 'aria-invalid'].forEach(function (n) { if (input.hasAttribute(n)) { btn.setAttribute(n, input.getAttribute(n)); } });
    input.face = btn;

    /* the panel opens under its field, or above it when it only fits there. When it fits
       nowhere it opens below and the page moves up to make room: that distance is returned. */
    me.place = function () {
      var c = box.getBoundingClientRect(), b = strip ? c : btn.getBoundingClientRect(), gap = strip ? 0 : 6;
      var f = input.form.getBoundingClientRect(), top = head ? head.offsetHeight : 0;
      var w = win.innerWidth < 810 ? f.width : Math.min(f.width, isDate ? 378 : Math.max(b.width, 350));
      width = win.innerWidth;
      panel.style.width = w + 'px';
      panel.style.left = clamp(b.left, f.left, f.right - w) - c.left - box.clientLeft + 'px';
      panel.style.maxHeight = '';
      var h = panel.offsetHeight, under = win.innerHeight - b.bottom - gap - 12, over = b.top - top - gap - 12;
      var up = under < h && over >= h;
      var lift = up ? 0 : clamp(h - under, 0, Math.max(0, c.top - top - 12));
      if (!isDate) { panel.style.maxHeight = Math.max(190, up ? h : under + lift) + 'px'; h = panel.offsetHeight; }
      box.classList.toggle('is-up', up);
      panel.style.top = (up ? b.top - h - gap : b.bottom + gap) - c.top - box.clientTop + 'px';
      return lift;
    };
    me.open = function (keys) {
      if (shown === me) { return; }
      if (shown) { shown.close(); }
      if (fade) { fade.cancel(); }
      shown = me; me.at = Date.now(); panel.inert = false;
      box.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true');
      me.fill();
      var lift = me.place();
      if (lift) {
        if (stood === null) { stood = win.scrollY; }
        moved = win.scrollY + lift; glideTo(moved);
      }
      if (panel.animate) {
        var far = box.classList.contains('is-up') ? 12 : -12;
        panel.animate(frames(pop, function (v) {
          return { opacity: clamp(v * 1.6, 0, 1), transform: 'translate3d(0,' + far * (1 - v) + 'px,0)' };
        }), { duration: pop.end * 1000 });
      }
      me.enter(!!keys);
    };
    me.close = function (back) {
      if (shown !== me) { return; }
      shown = null; panel.inert = true; /* nothing in it can take the focus while it fades */
      box.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false');
      btn.removeAttribute('aria-activedescendant');
      if (back) {
        btn.focus({ preventScroll: true });
        win.setTimeout(function () { /* answered: the page goes back to where it stood */
          if (shown || stood === null) { return; }
          if (Math.abs(win.scrollY - moved) < 4) { glideTo(stood); }
          stood = null;
        }, 0);
      } else { stood = null; }
      if (panel.animate) {
        box.classList.add('is-closing');
        fade = panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-out' });
        fade.onfinish = fade.oncancel = function () { box.classList.remove('is-closing'); fade = null; };
      }
    };
    me.set = function (v) {
      if (input.value !== v) { input.value = v; input.dispatchEvent(new Event('change', { bubbles: true })); }
      fields.forEach(function (f) { f.show(); }); /* a later arrival can move the leaving day too */
    };
    me.fit = function () { if (win.innerWidth !== width) { me.place(); } };
    name.addEventListener('click', function () { btn.focus({ preventScroll: true }); me.open(); });
    btn.addEventListener('click', function (e) { if (shown === me) { me.close(); } else { me.open(e.detail === 0); } });
    (isDate ? calendar : answers)(me);
    me.show();
    fields.push(me);
  });

  /* a list of answers: focus stays on the field while the arrow keys move through the list */
  function answers(me) {
    var at = 0, typed = '', timer = 0, ate = false, list = me.panel, input = me.input;
    var items = $$('option', input).map(function (o, i) {
      var e = make('div', 'opt', o.textContent), up = o.parentNode, head;
      if (up.tagName === 'OPTGROUP' && up.firstElementChild === o) { head = make('p', 'opts__h small', up.label); head.setAttribute('aria-hidden', 'true'); add(list, head); }
      if (o.getAttribute('data-note')) { add(e, make('small', '', o.getAttribute('data-note'))); }
      e.id = list.id + i; e.setAttribute('role', 'option');
      e.addEventListener('click', function () { choose(i); });
      e.addEventListener('pointermove', function (p) { if (p.pointerType === 'mouse' && at !== i) { mark(i, true); } });
      return add(list, e) && e;
    });
    list.setAttribute('role', 'listbox'); list.setAttribute('aria-labelledby', me.name.id); list.tabIndex = -1;
    me.btn.setAttribute('role', 'combobox'); me.btn.setAttribute('aria-haspopup', 'listbox'); me.btn.setAttribute('aria-labelledby', me.name.id);
    list.addEventListener('mousedown', function (e) { e.preventDefault(); });

    function mark(i, still) {
      at = clamp(i, 0, items.length - 1);
      items.forEach(function (e, k) { e.classList.toggle('is-at', k === at); });
      me.btn.setAttribute('aria-activedescendant', items[at].id);
      if (still) { return; }
      var y = items[at].offsetTop, h = items[at].offsetHeight;
      if (y < list.scrollTop) { list.scrollTop = y - 8; }
      if (y + h > list.scrollTop + list.clientHeight) { list.scrollTop = y + h + 8 - list.clientHeight; }
    }
    function choose(i) { me.set(input.options[i].value); me.close(true); }
    me.show = function () { /* small boxes can show a shorter name than the list does */
      var o = input.options[input.selectedIndex];
      me.val.textContent = o.getAttribute('data-short') || o.textContent;
    };
    me.fill = function () { items.forEach(function (e, k) { e.setAttribute('aria-selected', String(k === input.selectedIndex)); }); };
    me.enter = function () { typed = ''; mark(input.selectedIndex); };

    me.btn.addEventListener('keydown', function (e) {
      var k = e.key, on = shown === me, n = items.length, i, x, same;
      var to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: n - 1, PageDown: at + 5, PageUp: at - 5 }[k];
      ate = false;
      if (e.ctrlKey || e.metaKey) { return; }
      if (to !== undefined) {
        if (on && e.altKey) { choose(at); } else if (on) { mark(to); } else { me.open(true); if (k === 'Home' || k === 'End') { mark(to); } }
      } else if (on && (k === 'Enter' || (k === ' ' && !typed))) { choose(at); }
      else if (on && k === 'Tab') { me.set(input.options[at].value); me.close(); return; }
      else if (k.length === 1 && (k !== ' ' || typed)) { /* typing jumps to the answer that starts that way */
        if (!on) { me.open(true); }
        win.clearTimeout(timer); timer = win.setTimeout(function () { typed = ''; }, 700);
        typed += k.toLowerCase();
        same = typed.split('').every(function (c) { return c === typed.charAt(0); });
        for (i = 0; i < n; i++) {
          x = (at + i + (same ? 1 : 0)) % n;
          if (items[x].textContent.toLowerCase().indexOf(same ? typed.charAt(0) : typed) === 0) { mark(x); break; }
        }
      } else { return; }
      e.preventDefault(); ate = true;
    });
    me.btn.addEventListener('keyup', function (e) { if (ate && e.key === ' ') { e.preventDefault(); } }); /* Firefox would click again */
  }

  /* one month at a time: past days cannot be picked, and arriving and leaving show as one band */
  function calendar(me) {
    var input = me.input, month, cur, two = couple(input), last = input.name === two[1];
    var prev = make('button', 'cal__go cal__go--prev'), next = make('button', 'cal__go'), title = make('p', 'cal__t');
    var week = make('tr'), body = make('tbody'), clear = make('button', 'cal__clear small', input.getAttribute('data-clear') || 'Not sure yet');

    me.btn.setAttribute('aria-haspopup', 'dialog'); me.btn.setAttribute('aria-labelledby', me.name.id + ' ' + me.val.id);
    me.panel.setAttribute('role', 'dialog'); me.panel.setAttribute('aria-label', me.name.textContent + ', choose a day');
    title.setAttribute('aria-live', 'polite');
    prev.type = next.type = clear.type = 'button';
    prev.setAttribute('aria-label', 'Previous month'); next.setAttribute('aria-label', 'Next month');
    add(prev, icon('dart')); add(next, icon('dart'));
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) { /* the week starts on Monday */
      var th = make('th', 'small', DAYS[d].slice(0, 2)); th.scope = 'col'; th.setAttribute('aria-label', DAYS[d]); add(week, th);
    });
    add(me.panel, add(make('div', 'cal__bar'), prev, title, next), add(make('table', 'cal__g'), add(make('thead'), week), body), clear);

    function low() { return input.min || iso(new Date()); }
    function pair(n) { var x = $('input[name="' + n + '"]', input.form); return x ? x.value : ''; }
    function band(z) { /* the days between arriving and leaving */
      var a = pair(two[0]);
      $$('.day', body).forEach(function (b) {
        var v = b.value, on = a && z && a < z && v >= a && v <= z;
        b.parentNode.classList.toggle('is-band', !!on);
        b.classList.toggle('is-end', v === a || v === pair(two[1]));
      });
    }
    function draw() {
      var y = month.getFullYear(), m = month.getMonth(), d = new Date(y, m, 1 - (month.getDay() + 6) % 7), r, i, tr, td, b, v;
      title.textContent = MONTHS[m] + ' ' + y;
      prev.disabled = iso(new Date(y, m, 0)) < low();
      body.textContent = '';
      for (r = 0; r < 6; r++) {
        tr = add(body, make('tr')).lastChild;
        for (i = 0; i < 7; i++, d.setDate(d.getDate() + 1)) {
          td = add(tr, make('td')).lastChild; v = iso(d);
          if (d.getMonth() !== m) { continue; }
          b = add(td, make('button', 'day', d.getDate())).lastChild;
          b.type = 'button'; b.value = v; b.tabIndex = v === cur ? 0 : -1; b.disabled = v < low();
          b.setAttribute('aria-label', DAYS[d.getDay()] + ' ' + nice(v));
          b.setAttribute('aria-pressed', String(v === input.value));
          if (v === iso(new Date())) { b.classList.add('is-now'); b.setAttribute('aria-current', 'date'); }
        }
      }
      band(pair(two[1]));
    }
    function goTo(v, focus) { /* v is the day the arrow keys stand on */
      cur = v < low() ? low() : v; v = day(cur); month = new Date(v.getFullYear(), v.getMonth(), 1);
      draw();
      if (focus) { $('.day[tabindex="0"]', body).focus({ preventScroll: true }); }
    }
    function step(y, m, d) { return iso(new Date(y, m, d)); }
    function turn(n, focus) {
      var y = month.getFullYear(), m = month.getMonth() + n;
      goTo(step(y, m, Math.min(day(cur).getDate(), new Date(y, m + 1, 0).getDate())), focus);
    }
    prev.addEventListener('click', function () { turn(-1); if (prev.disabled) { next.focus({ preventScroll: true }); } });
    next.addEventListener('click', function () { turn(1); });
    clear.addEventListener('click', function () { me.set(''); me.close(true); });
    body.addEventListener('click', function (e) {
      var b = e.target.closest('.day');
      if (!b || (e.detail && Date.now() - me.at < 350)) { return; } /* the second half of a double tap is not an answer */
      me.set(b.value); me.close(true);
      if (e.detail && !last) { /* arriving is set, so leaving comes next */
        fields.forEach(function (f) { if (f.input.form === input.form && f.input.name === two[1] && !f.input.value) { f.open(); } });
      }
    });
    if (last) {
      body.addEventListener('pointerover', function (e) {
        var b = e.pointerType === 'mouse' && !input.value && e.target.closest('.day');
        if (b && !b.disabled) { band(b.value); }
      });
      body.addEventListener('pointerleave', function () { band(input.value); });
    }
    body.addEventListener('keydown', function (e) {
      var d = day(cur), w = (d.getDay() + 6) % 7, by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -w, End: 6 - w }[e.key];
      if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); turn(e.key === 'PageUp' ? -1 : 1, true); }
      if (by !== undefined) { e.preventDefault(); goTo(step(d.getFullYear(), d.getMonth(), d.getDate() + by), true); }
    });
    me.btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); if (shown === me) { goTo(cur, true); } else { me.open(true); } } });
    me.show = function () {
      var v = input.value, d = v && day(v);
      me.val.textContent = v ? DAYS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() : input.getAttribute('data-none') || 'Pick a date';
      me.btn.classList.toggle('is-empty', !v);
    };
    me.fill = function () { goTo(input.value || pair(last ? two[0] : two[1]) || low()); };
    me.enter = function (keys) { if (keys) { goTo(cur, true); } };
  }

  if (fields.length) {
    ['pointerdown', 'focusin'].forEach(function (t) {
      doc.addEventListener(t, function (e) { if (shown && !shown.box.contains(e.target)) { shown.close(); } });
    });
    doc.addEventListener('keydown', function (e) { if (shown && e.key === 'Escape') { shown.close(true); } });
    win.addEventListener('resize', function () { if (shown) { shown.fit(); } });
    /* a browser may put earlier answers back when someone returns to the page */
    win.addEventListener('pageshow', function () { fields.forEach(function (f) { f.show(); }); });
  }
  /* ------------------------------------------------- "load more" buttons */
  $$('[data-more]').forEach(function (b) {
    var t = doc.getElementById(b.getAttribute('data-more'));
    b.addEventListener('click', function () {
      t.hidden = false; b.parentElement.hidden = true;
      if (!phone || !win.IntersectionObserver) { $$('[data-in]', t).forEach(reveal); } /* on a phone they arrive one by one while scrolling */
      var f = $('a, button', t); if (f) { f.focus({ preventScroll: true }); }
      wake();
    });
  });

  /* ------------------------------------------------- full-screen gallery */
  var wall = $('[data-wall]'), box = $('#box');
  if (wall && box) {
    var shots = $$('a', wall), img = $('.box__pic img', box), cap = $('.box__cap', box), at = 0, back = null, px0 = null, coming = null;
    var open = function (k) {
      at = (k + shots.length) % shots.length;
      var a = shots[at], t = $('img', a);
      img.src = t.currentSrc || t.src; /* the small one shows at once, the 4K file replaces it */
      img.width = a.getAttribute('data-w'); img.height = a.getAttribute('data-h');
      img.alt = t.alt;
      if (coming) { coming.onload = coming.onerror = null; coming.src = ''; } /* the one somebody has already passed need not go on loading */
      var name = t.src.split('/').pop().split('.')[0], show = function (file, next, other) {
        var big = coming = new Image();
        big.onload = function () { coming = null; if (box.classList.contains('is-open')) { img.src = big.src; if (next) { next(); } } };
        big.onerror = function () { coming = null; if (other) { other(); } };
        big.src = file;
      };
      var full = function () { show(t.getAttribute('src') || a.href); }; /* this one is always the 4K file */
      var best = function () { /* a phone held upright has fewer dots than img/sharp, which is there many times sooner than the 4K file */
        var dots = Math.min(win.innerWidth, win.innerHeight * img.width / img.height) * (win.devicePixelRatio || 1);
        if (dots > 1600) { full(); } else { show('assets/img/sharp/' + name + '.avif', null, full); }
      };
      if (phone) { show('assets/img/phone/' + name + '.avif', best, full); } else { full(); } /* phones: a clear copy until then */
      cap.textContent = $('span', a).textContent;
      var c = doc.createElement('span'); c.textContent = (at + 1) + ' / ' + shots.length; cap.appendChild(c);
      if (!box.classList.contains('is-open')) {
        back = a; box.classList.add('is-open'); box.setAttribute('aria-hidden', 'false');
        $$('main, footer, header').forEach(function (e) { e.inert = true; });
        $('.menu__x', box).focus({ preventScroll: true });
        if (box.animate) { box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); }
      } else if (img.animate) { img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' }); }
    };
    var shut = function () {
      box.classList.remove('is-open'); box.setAttribute('aria-hidden', 'true');
      if (coming) { coming.onload = coming.onerror = null; coming.src = ''; coming = null; }
      $$('main, footer, header').forEach(function (e) { e.inert = false; });
      if (back) { back.focus({ preventScroll: true }); }
    };
    shots.forEach(function (a, k) { a.addEventListener('click', function (e) { e.preventDefault(); open(k); }); });
    $('.menu__x', box).addEventListener('click', shut);
    $('.box__prev', box).addEventListener('click', function () { open(at - 1); });
    $('.box__next', box).addEventListener('click', function () { open(at + 1); });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.className === 'box__pic') { shut(); } });
    box.addEventListener('pointerdown', function (e) { px0 = e.clientX; });
    box.addEventListener('pointerup', function (e) {
      if (px0 !== null && Math.abs(e.clientX - px0) > 60) { open(at + (e.clientX < px0 ? 1 : -1)); }
      px0 = null;
    });
    box.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
    box.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    doc.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) { return; }
      if (e.key === 'Escape') { shut(); }
      if (e.key === 'ArrowLeft') { open(at - 1); }
      if (e.key === 'ArrowRight') { open(at + 1); }
      if (e.key === 'Tab') { trap(e, box); }
    });
  }

  /* How wide a photo is on phones, in % of the screen: the first number of data-sharp */
  function across(img) { return parseInt(img.getAttribute('data-sharp').split(') ')[1], 10); }

  /* Phones: both sets of letters travel after the scripts and the photos on screen. Until then the phone's own stand in
     (see <head> and style.css), and then both change at once. */
  var asked = false;
  function letters() {
    if (asked || !root.hasAttribute('data-letters')) { return; }
    if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', letters); return; }
    asked = true;
    function use() { root.removeAttribute('data-letters'); win.dispatchEvent(new Event('letters')); }
    if (!doc.fonts || !doc.fonts.load || !win.Promise) { use(); return; }
    Promise.all([doc.fonts.load('400 16px Jomolhari'), doc.fonts.load('300 16px "Anek Bangla"')]).then(use, use);
  }

  /* Right after the first photo, every other photo of this screen size starts to load, a few at a time and the nearest one first,
     so that it is there before somebody scrolls to it. */
  var photosLeft = 1, first = $('.hero__slides img, .banner img'), begun = false, begin = function () {
    if (begun) { return; }
    begun = true;
    $$('img[loading="lazy"]').forEach(function (img) { img.removeAttribute('fetchpriority'); }); /* they stood back only until the scripts and the first photo were there */
    var rest = $$('img[loading="lazy"]').filter(function (img) { return img.getClientRects().length; }), busy = [];
    if (filmTurn) { rest.push(filmTurn.box); }
    function far(x) { var r = x.getBoundingClientRect(); return r.top > win.innerHeight ? r.top - win.innerHeight : r.bottom < 0 ? -3 * r.bottom : 0; }
    function more() {
      rest = rest.filter(function (img) { return !img.complete; });
      photosLeft = rest.length + busy.length;
      if (!rest.concat(busy).some(function (x) { return x.tagName === 'IMG' && !far(x); })) { letters(); } /* no photo on screen is missing any more */
      if (!photosLeft) {
        $$('.hero__slides [data-srcset]').forEach(function (x) { /* the other opening photos */
          x.srcset = x.getAttribute('data-srcset');
          if (x.hasAttribute('data-src')) { x.src = x.getAttribute('data-src'); }
        });
        ahead();
        return;
      }
      while (busy.length < 3 && rest.length) { load(rest.reduce(function (a, b) { return far(b) < far(a) ? b : a; })); }
    }
    function load(x) {
      var img = filmTurn && x === filmTurn.box ? filmTurn.start() : x;
      function done() { img.removeEventListener('load', done); img.removeEventListener('error', done); busy.splice(busy.indexOf(x), 1); more(); }
      rest.splice(rest.indexOf(x), 1);
      busy.push(x);
      img.addEventListener('load', done); img.addEventListener('error', done);
      if (img === x) { img.fetchPriority = far(x) ? 'auto' : 'high'; img.loading = 'eager'; }
    }
    more();
  };

  /* Phones: when this page has everything, the other pages and their opening photos follow quietly, one after the other.
     Whoever opens one of them sees its photo at once. Not for people who have asked their browser to save data, and not on old phones that cannot read AVIF. */
  function ahead() {
    if (!phone || !win.fetch || !first || !/\.avif$/.test(first.currentSrc) || (navigator.connection && navigator.connection.saveData)) { return; }
    var here = location.pathname.split('/').pop() || 'index.html', photos = [];
    var pages = $$('.menu__nav a').map(function (a) { return a.getAttribute('href'); }).filter(function (h) { return /^[\w-]+\.html$/.test(h) && h !== here; });
    if ($('a[href^="place.html"]')) {
      photos = win.OB.places.map(function (p) { return 'assets/img/phone/' + (p.bannerPhone || p.banner).split('@')[0] + (win.innerWidth <= 480 ? '-tall' : '') + '.avif'; });
    }
    (function next() {
      if (photos.length) {
        var img = new Image();
        img.onload = img.onerror = next;
        img.fetchPriority = 'low';
        img.src = photos.shift();
      } else if (pages.length) {
        win.fetch(pages.shift()).then(function (r) { return r.text(); }).then(function (t) {
          var one = /assets\/img\/phone\/[\w-]+\.avif/.exec(t);
          if (one) { photos.push(one[0]); }
          next();
        }).catch(function () {});
      }
    }());
  }
  if (!first || first.complete) { begin(); } else { first.addEventListener('load', begin); first.addEventListener('error', begin); }
  win.addEventListener('load', begin);

  /* Phones show a light copy first, which is clear already. The sharpest copy (img/sharp) takes its place, the nearest photo first,
     when every photo of the page and the moving film are there: on a slow line they would hold each other up. */
  if (phone) {
    var light = $$('img[data-sharp]').filter(function (img) { return across(img) > 45; }), fetching = 0;
    var away = function (img) {
      var r = img.getBoundingClientRect(), w = win.innerWidth, h = win.innerHeight;
      return Math.max(0, r.top - h, -r.bottom) + Math.max(0, r.left - w, -r.right);
    };
    var sharpen = function () {
      if (doc.hidden || photosLeft || (filmPic && !filmPic.complete)) { return; }
      light.map(function (img) { return [away(img), img]; })
        .filter(function (x) { return x[0] < 1500 && x[1].complete && x[1].currentSrc; })
        .sort(function (a, b) { return a[0] - b[0]; })
        .slice(0, 2 - fetching).forEach(function (x) { swap(x[1]); });
      if (!light.length) { win.clearInterval(clock); }
    };
    var swap = function (img) {
      var from = img.parentNode.tagName === 'PICTURE' ? $$('source', img.parentNode) : [], copy = new Image();
      light.splice(light.indexOf(img), 1);
      fetching += 1;
      copy.onload = function () { (from.length ? from : [img]).forEach(function (x) { x.srcset = copy.src; }); fetching -= 1; sharpen(); };
      copy.onerror = function () { /* an older phone that cannot read this kind of file */
        from.concat(img).forEach(function (x) { if (x.hasAttribute('data-sharp')) { x.sizes = x.getAttribute('data-sharp'); } });
        fetching -= 1;
      };
      copy.src = 'assets/img/sharp/' + img.currentSrc.split('/').pop().split('.')[0] + '.avif';
    };
    var clock = win.setInterval(sharpen, 300);
  }

  /* what the other files need */
  win.OBM.refresh = function () { fields.forEach(function (f) { f.show(); }); };
  win.OBM.fit = fit;
  win.OBM.nice = nice;

  done = true;
  wake();
}());
