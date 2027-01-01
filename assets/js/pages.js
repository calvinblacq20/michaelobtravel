/* ==========================================================================
   Michael OB Travel & Tours: everything that is written from places.js.
   The cards, the direct flights, the lists in the forms and the page of each place.
   Load it after places.js and pictures.js, and before motion.js.
   ========================================================================== */
(() => {
  'use strict';
  const d = document, OB = window.OB, pic = window.OB_PIC;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;

  /* "Lomé" and "lome" are the same city */
  const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const placeById = id => OB.places.find(p => p.id === id);
  const stays = OB.places.filter(p => p.where === 'ghana');
  OB.plain = plain;
  OB.routeTo = s => { const q = plain(s); return (q && OB.routes.find(r => plain(r.city) === q)) || null; };
  OB.isStay = s => stays.some(p => [p.city, p.name].some(n => plain(n) === plain(s)));
  const ask = (kind, city, air) => `enquire.html?for=${kind}&amp;to=${encodeURIComponent(city)}${air ? `&amp;air=${encodeURIComponent(air.join('|'))}` : ''}#enquiry`;

  /* Cards ------------------------------------------------------------------ */
  const card = (p, k, big, h) => `<a class="card" href="place.html?to=${encodeURIComponent(p.id)}"${big ? ` data-in="y40 180 40 ${k % 2 ? '.2' : '.1'}"` : ''}>
      <div class="card__pic">${pic(p.cover, { spot: big ? 'big' : 'card' })}</div>
      <${h} class="card__t h6">${esc(p.name)}</${h}>
      <p class="card__m"><span>${icon('i-pin')}${esc(p.area)}</span><span>${icon(p.fly ? 'i-plane' : 'i-clock')}${esc(p.time)}</span></p></a>`;
  $$('[data-places]').forEach(box => {
    box.innerHTML = box.dataset.places.split(',').map(placeById).filter(Boolean).map((p, k) => card(p, k, box.classList.contains('cards--two'), 'h3')).join('');
  });

  /* A list with All / Abroad / Ghana above it and "Load more" below ---------- */
  const browse = (box, all, kindOf, draw, step) => {
    const sec = box.closest('section'), more = $('.list__more', sec), picks = $$('.list__sift button', sec);
    let kind = 'all', shown = step;
    box.innerHTML = all.map(draw).join('');
    const items = [...box.children];
    const list = () => items.filter((x, i) => kind === 'all' || kindOf(all[i]) === kind);
    const paint = () => {
      const on = list();
      items.forEach(x => { x.hidden = on.indexOf(x) < 0 || on.indexOf(x) >= shown; });
      more.hidden = on.length <= shown;
    };
    picks.forEach(b => b.addEventListener('click', () => {
      kind = b.dataset.kind; shown = step;
      picks.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      paint();
    }));
    $('button', more).addEventListener('click', () => {
      const next = list()[shown];
      shown += step; paint();
      const to = next && (next.matches('a') ? next : $('a', next));
      if (to) to.focus({ preventScroll: true });
    });
    paint();
  };
  const grid = $('[data-all-places]');
  if (grid) browse(grid, OB.places, p => p.where, (p, k) => card(p, k, true, 'h2'), 8);
  const board = $('[data-routes]');
  if (board) browse(board, OB.routes, r => r.area, r => `<li data-in="y40 180 40 .1">
      <div><h3 class="h6">${esc(r.city)}</h3><span class="small">${esc(r.land)}</span></div>
      <p>${esc(r.fly.join(', '))}</p><p>${esc(r.time)}</p>
      <a class="link label" href="${ask('flight', r.city, r.fly)}" aria-label="Ask for a ticket to ${esc(r.city)}">Ask me</a></li>`, 9);

  /* Lists in the forms ------------------------------------------------------ */
  const group = (label, rows) => `<optgroup label="${esc(label)}">${rows.map(([v, note]) => `<option value="${esc(v)}"${note ? ` data-note="${esc(note)}"` : ''}>${esc(v)}</option>`).join('')}</optgroup>`;
  $$('select[data-place-list]').forEach(sel => {
    const road = p => (/^(.+) by road$/.exec(p.time) || [])[1];
    sel.innerHTML = `<option value="">${esc(sel.dataset.first)}</option>${group('Fly Direct', OB.routes.slice(0, OB.topRoutes || 9).map(r => [r.city, r.fly[0]]))}${group('Stay In Ghana', stays.map(p => [p.city, road(p) && `${road(p)} by road`]))}<option value="other">Somewhere else</option>`;
  });
  $$('select[data-air-list]').forEach(sel => {
    sel.innerHTML = `<option value="">${esc(sel.dataset.first)}</option>${OB.airlines.map(g => group(g.group, g.names.map(n => [n]))).join('')}<option value="other">Another airline</option>`;
  });

  /* One page for every place ------------------------------------------------ */
  const main = $('[data-place-page]');
  if (!main) return;
  const p = placeById(new URLSearchParams(location.search).get('to')) || OB.places[0], fly = p.where === 'abroad';
  const route = fly ? OB.routeTo(p.city) : null, link = ask(fly ? 'flight' : 'hotel', p.city, route && route.fly);
  const button = fly ? 'Get my flight discount' : 'Get my hotel discount';
  const [small, at] = (p.bannerPhone || p.banner).split('@');
  const send = fly ? ['At least two airlines you prefer', 'Your travel dates', 'A screenshot of the price on the airline’s main website', 'Full payment, ready before tickets are issued']
    : ['Three hotels you want from Booking.com', 'Your check-in and check-out dates', 'A screenshot of the price', 'Full payment before I book'];
  const near = OB.places.filter(x => x !== p && x.where === p.where).concat(OB.places.filter(x => x !== p && x.where !== p.where));
  const first = fly ? 0 : stays.indexOf(p) % 4;
  const [one, two] = p.shots, last = p.wide || (p.slides || []).find(s => !p.shots.includes(s) && s !== p.banner);
  const list = (a, cls = '') => `<ul class="more__list${cls}" data-in="y40 180 40 .4">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;

  d.title = `${p.name} | Michael OB Travel & Tours`;
  $('meta[name="description"]').content = `${p.line} ${fly ? 'Flight tickets' : 'Hotel bookings'} with Michael OB Travel & Tours.`;
  main.innerHTML = `
    <section class="hero hero--tall on-dark" aria-label="${esc(p.name)}">
      <div class="hero__slides"><picture>${pic(small, { spot: 'hero', source: true })}${pic(p.banner, { spot: 'hero', eager: true, alt: '', css: `--at:${p.bannerPos};--at-phone:${at || '50% 50%'}` })}</picture></div>
      <div class="hero__shade"></div>
      <div class="hero__view"><div class="banner__row" style="width:100%"><div class="banner__text">
        <h1 class="h1" data-in="y40 180 40 .2">${esc(p.name)}</h1><p data-in="y40 180 40 .4">${esc(p.intro)}</p></div></div>
        <a class="cue small" href="#about" data-in="y40 180 40 1.4"><i></i><span>Scroll down</span></a></div>
    </section>
    <section class="say say--flush" id="about"><div class="say__in">
      <h2 class="h2" data-in="y100 180 40 .2">${esc(p.headline)}</h2>
      <div class="say__cols"><p data-in="y40 180 40 .4">${esc(p.about)}</p>
        <div data-in="y40 180 40 .6"><p class="card__m say__facts"><span>${icon(fly ? 'i-plane' : 'i-bed')}${esc(p.fly || 'Hotel booking')}</span><span>${icon('i-clock')}${esc(fly ? `About ${p.time} in the air` : p.time)}</span><span>${icon('i-pin')}${esc(p.area)}</span></p>
        <p style="margin-top:20px"><a class="link label" href="${link}">${button}</a></p></div></div></div>
    </section>
    <section class="duo" data-px-box><div class="duo__in">
      <div class="duo__a frame" data-px="mid 70 -70 .17">${pic(one, { spot: 'duoA', cls: 'fill' })}</div>
      <div class="duo__side" data-px="mid -70 70 .17">
        ${two ? `<div class="duo__b frame">${pic(two, { spot: 'duoB', cls: 'fill' })}</div>` : ''}
        <blockquote class="duo__q"><p class="h6">${fly ? 'State at least two airlines you prefer to travel with.' : 'Share 3 hotels you want from Booking.com.'}</p><footer class="small">${fly ? 'For every flight ticket' : 'For every hotel booking'}</footer></blockquote>
      </div></div>
    </section>
    <section class="more more--pair"><div class="more__in">
      <div class="more__txt"><h2 class="h3" data-in="y100 180 40 .2">What To See</h2><p data-in="y40 180 40 .4">${esc(p.line)}</p></div>${list(p.doing)}</div>
    </section>
    ${last ? `<section class="band frame on-dark" data-px-box aria-hidden="true"><div class="band__pic">${pic(last, { spot: 'band', cls: 'band__img', alt: '', more: ' data-px="frame .17"' })}</div></section>` : ''}
    <section class="more more--pair"><div class="more__in">
      <div class="more__txt"><h2 class="h3" data-in="y100 180 40 .2">What To Send Me</h2><p data-in="y40 180 40 .4">Find your ${fly ? 'flight' : 'hotels'} online first. I calculate your discount from the price in your screenshot.</p><a class="link label" href="${link}">Start my enquiry</a></div>${list(send, ' more__list--n')}</div>
    </section>
    <section class="reach" aria-label="Good to know"><div class="reach__in">${p.boxes.map(b => `<div><h2 class="h6">${esc(b.h)}</h2><p>${esc(b.p)}</p></div>`).join('')}</div></section>
    <section class="list list--end"><h2 class="h3" style="text-align:center" data-in="y40 180 40 .2">More Places</h2>
      <div class="cards">${near.slice(first, first + 3).map((x, k) => card(x, k, false, 'h3')).join('')}</div></section>`;
})();
