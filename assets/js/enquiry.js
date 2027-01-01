/* ==========================================================================
   Michael OB Travel & Tours: the booking bar and the enquiry form.
   Nothing is stored here. The form opens WhatsApp with the enquiry already written,
   and the traveller adds the screenshot and presses send. Load it after motion.js.
   ========================================================================== */
(() => {
  'use strict';
  const d = document, OB = window.OB, M = window.OBM, plain = OB.plain, { routeTo, isStay } = OB;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const face = el => el.face || el; /* what a list or a date looks like on the page */
  const utc = s => Date.UTC(...s.split('-').map((n, i) => n - (i === 1 ? 1 : 0)));
  const now = new Date(), today = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  /* The bar under the first photo carries its answers over to the enquiry page */
  const quick = $('form[data-quick]');
  if (quick) {
    const E = quick.elements;
    let own = false;
    E.kind.addEventListener('change', () => { own = true; });
    E.goal.addEventListener('change', () => { if (own || !E.goal.value) return; E.kind.value = isStay(E.goal.value) ? 'hotel' : 'flight'; M.refresh(); });
    quick.addEventListener('submit', e => {
      e.preventDefault();
      const q = new URLSearchParams({ for: E.kind.value });
      if (E.goal.value && E.goal.value !== 'other') q.set('to', E.goal.value);
      if (E.from.value) q.set('from', E.from.value);
      if (E.to.value) q.set('back', E.to.value);
      location.href = `enquire.html?${q}#enquiry`;
    });
  }

  const f = $('form[data-ask]');
  if (!f) return;
  const E = f.elements, parts = $$('[data-part]', f), hotels = [E.hotel1, E.hotel2, E.hotel3], q = new URLSearchParams(location.search);
  const kind = () => $('[name="kind"]:checked', f).value;
  const has = part => kind() === part || kind() === 'both';
  const said = el => el.value.trim();
  const air = n => (E[n].value === 'other' ? said(E[`${n}x`]) : E[n].value);
  const bad = (el, on, why) => {
    const box = el.closest('.f');
    box.classList.toggle('is-bad', on); face(el).setAttribute('aria-invalid', String(on));
    if (on && why) $('.err', box).textContent = why;
    return on;
  };

  /* Flight, hotel or both: only the questions that matter are shown */
  const paint = () => parts.forEach(p => { p.hidden = p.disabled = !has(p.dataset.part); });
  /* Both in one go: the hotel takes over the city and the dates of the flight, until you write something else there */
  const PAIRS = [['goal', 'city'], ['from', 'in'], ['to', 'out']], byRoad = s => isStay(s) && !routeTo(s);
  const mirror = () => {
    if (kind() !== 'both') return;
    PAIRS.forEach(([x, y]) => {
      if (E[y].value && E[y].dataset.own) { if (!E[x].value && !byRoad(E[y].value)) E[x].value = E[y].value; } else E[y].value = E[x].value;
    });
    M.fit(f); M.refresh();
  };
  const hint = () => {
    const box = $('[data-hint]', f), r = plain(E.start.value) === 'accra' ? routeTo(E.goal.value) : null;
    box.hidden = !r;
    if (r) box.textContent = `${r.fly.join(' and ')} ${r.fly.length > 1 ? 'fly' : 'flies'} there direct from Accra, about ${r.time.replace(/ /g, '\u00a0')}.`;
  };
  const other = n => {
    const more = E[`${n}x`], on = E[n].value === 'other', was = !more.hidden;
    more.hidden = !on;
    return on && !was ? more : null;
  };

  /* What the page before already knows */
  const to = (q.get('to') || '').slice(0, 60), want = q.get('for');
  const first = ['flight', 'hotel', 'both'].includes(want) ? want : byRoad(to) ? 'hotel' : '';
  if (first) $(`[name="kind"][value="${first}"]`, f).checked = true;
  if (to) { E.city.value = to; if (byRoad(to) && first !== 'flight') E.city.dataset.own = '1'; else E.goal.value = to; }
  [['from', 'from', 'in'], ['back', 'to', 'out']].forEach(([k, x, y]) => {
    const v = q.get(k) || '';
    if (/^\d{4}-\d\d-\d\d$/.test(v) && v >= today) { E[x].value = v; E[y].value = v; }
  });
  (q.get('air') || '').split('|').slice(0, 2).forEach((v, k) => { const el = E[`air${k + 1}`]; if (v && [...el.options].some(o => o.value === v)) el.value = v; });
  M.fit(f); M.refresh(); hint(); paint();

  $$('[name="kind"]', f).forEach(r => r.addEventListener('change', () => { mirror(); paint(); }));
  ['city', 'in', 'out'].forEach(n => ['input', 'change'].forEach(e => E[n].addEventListener(e, () => { E[n].dataset.own = E[n].value ? '1' : ''; })));
  ['goal', 'from', 'to'].forEach(n => ['input', 'change'].forEach(e => E[n].addEventListener(e, mirror)));
  ['start', 'goal'].forEach(n => E[n].addEventListener('input', hint));
  /* a list takes the focus back when it closes, so the new field asks for it a moment later */
  ['air1', 'air2'].forEach(n => E[n].addEventListener('change', () => { const more = other(n); if (more) setTimeout(() => more.focus({ preventScroll: true }), 0); }));
  /* a browser may put earlier answers back when someone returns to the page */
  addEventListener('pageshow', () => { other('air1'); other('air2'); hint(); paint(); });

  const check = () => {
    const wrong = [], need = (el, on, why) => { if (bad(el, on, why)) wrong.push(el); };
    const which = n => (E[n].value === 'other' ? E[`${n}x`] : E[n]);
    if (has('flight')) {
      need(E.start, !said(E.start)); need(E.goal, !said(E.goal)); need(E.from, !E.from.value);
      need(E.to, !!E.to.value && E.to.value < E.from.value, 'This is before the day you leave.');
      need(which('air1'), !air('air1'));
      const twice = !!air('air2') && plain(air('air1')) === plain(air('air2'));
      need(which('air2'), !air('air2') || twice, twice ? 'That is the same airline. Please name another one.' : 'Please name a second airline.');
    }
    if (has('hotel')) {
      need(E.city, !said(E.city)); need(E.in, !E.in.value); 
      need(E.out, !E.out.value || E.out.value <= E.in.value, E.out.value ? 'Please pick a day after you check in.' : 'Please pick the day you check out.');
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
      add('From', said(E.start)); add('To', said(E.goal)); add('Leaving', M.nice(E.from.value)); add('Coming back', E.to.value ? M.nice(E.to.value) : 'One way');
      add('Airlines I prefer', `${air('air1')}, ${air('air2')}`); add('Price I found', said(E.cost));
    }
    if (has('hotel')) {
      const n = Math.round((utc(E.out.value) - utc(E.in.value)) / 864e5);
      L.push('', '*Hotel*');
      add('City', said(E.city)); add('Check in', M.nice(E.in.value)); add('Check out', `${M.nice(E.out.value)} (${n} ${n > 1 ? 'nights' : 'night'})`);
      hotels.forEach((h, k) => add(`Hotel ${k + 1}`, said(h))); add('Price I found', said(E.rate));
    }
    L.push('');
    add('Travellers', E.people.value); add('Name', said(E.name)); add('Phone', said(E.phone));
    if (said(E.message)) L.push('', said(E.message));
    L.push('', 'I am adding the screenshot of the price here. I understand that full payment is needed before you book.');
    return L.join('\n');
  };
  const ok = $('.ask__ok', f);
  f.addEventListener('submit', e => {
    e.preventDefault();
    const wrong = check();
    if (wrong.length) { ok.hidden = true; face(wrong[0]).focus(); return; }
    const url = `https://wa.me/${OB.contact.whatsapp}?text=${encodeURIComponent(text())}`;
    ok.hidden = false;
    ok.innerHTML = `WhatsApp should be open with your enquiry written out. Add the screenshot of the price there, then press send. Nothing opened? <a class="link" href="${esc(url)}" target="_blank" rel="noopener">Open WhatsApp</a>`;
    window.open(url, '_blank', 'noopener');
    ok.focus({ preventScroll: true }); ok.scrollIntoView({ block: 'nearest' });
  });
  ['input', 'change'].forEach(n => f.addEventListener(n, e => {
    const w = e.target.closest('.f.is-bad');
    if (!w || (e.target.closest('.trio') && hotels.some(h => !said(h) && h !== e.target))) return;
    w.classList.remove('is-bad'); $$('[aria-invalid]', w).forEach(x => x.setAttribute('aria-invalid', 'false'));
  }));
})();
