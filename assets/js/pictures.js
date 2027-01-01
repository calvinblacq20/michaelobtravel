/* ==========================================================================
   The photos, by file name (assets/img/NAME.webp; NAME.jpg is the same in an older format).
   'name': ['what it shows, read out to people who cannot see it', 'the part that stays in view: left% top%']
   To change a photo, replace the file and keep the name. Smaller copies are in img/540, 720, 900, 1200 and 1920: the number is their width.
   Phones have copies of their own, NAME.avif: a light one that is clear already (img/phone, 1200 wide, upright photos 1080), the sharpest one (img/sharp)
   and one for small places (img/540). Until a photo is there, its place shows a tiny soft version of it, which stands at the end of style.css.
   ========================================================================== */
window.OB_PICS = {
  'dubai-skyline': ['The towers of Dubai Marina seen from the sea in the evening sun', '50% 50%'],
  'burj-al-arab': ['The Burj Al Arab hotel on its island in Dubai, seen from the air', '50% 50%'],
  'dubai-future': ['The Museum of the Future in Dubai, covered in Arabic writing', '60% 50%'],
  'marina-sunset': ['A boat sails past the towers of Dubai Marina at sunset', '60% 60%'],
  'frame-park': ['The golden Dubai Frame above a park, with the city behind it', '50% 70%'],
  'dubai-jeep': ['A 4x4 on the sand dunes outside Dubai at sunset', '50% 75%'],
  'dubai-desert': ['Two cars drive over the red dunes outside Dubai', '50% 60%'],
  'dubai-quad': ['Somebody rides a quad bike across wide sand dunes', '50% 55%'],
  'joburg-tower': ['The Hillbrow Tower above the buildings of Johannesburg', '58% 40%'],
  'joburg-skyline': ['The skyline of Johannesburg in golden evening light', '50% 50%'],
  'boulders-beach': ['Penguins on the sand between the rocks of Boulders Beach, near Cape Town', '60% 60%'],
  'abidjan-taxi': ['A red taxi drives through a street in Abidjan', '66% 60%'],
  'plane-wing': ['The wing of a plane above the clouds at sunrise', '70% 50%'],
  'hotel-pool': ['A hotel pool between tall palm trees', '50% 50%'],
  'dubai-downtown': ['The Burj Khalifa above the towers of Downtown Dubai', '50% 0%'],
  'london': ['Big Ben and the Houses of Parliament beside the Thames in London', '76% 50%'],
  'paris': ['The Eiffel Tower above the Seine in Paris at sunset', '66% 50%'],
  'istanbul': ['The Ortaköy Mosque beside the Bosphorus Bridge in Istanbul', '58% 60%'],
  'berlin': ['The Brandenburg Gate in Berlin', '48% 50%'],
  'kenya': ['A lion walks past a safari car in Kenya at sunset', '62% 60%'],
  'ethiopia': ['Camels cross the salt flats of the Danakil in Ethiopia', '68% 62%'],
  'china': ['The Great Wall of China on green mountain ridges', '45% 50%'],
  'victoria-falls': ['Water pours over the edge of Victoria Falls in Zimbabwe', '60% 50%'],
  'cape-town': ['Table Mountain in Cape Town seen across the water at sunset', '50% 50%'],
  'hotel-room': ['A hotel room with a wide bed and two lamps', '62% 60%']
};

/* Width and height of each photo. The site uses them to offer the right copies: 540, 720, 900, 1200 and 1920 wide,
   each only when the photo itself is at least a tenth wider than that. */
window.OB_SIZES = {
  'dubai-skyline': [3840, 2560], 'burj-al-arab': [3840, 5760], 'dubai-future': [3840, 2421], 'marina-sunset': [3840, 2560], 'frame-park': [3840, 3501],
  'dubai-jeep': [3840, 5760], 'dubai-desert': [3840, 2565], 'dubai-quad': [3840, 4852], 'joburg-tower': [3840, 2560], 'joburg-skyline': [3840, 2325],
  'boulders-beach': [3840, 2560], 'abidjan-taxi': [3840, 2560], 'plane-wing': [3840, 2560], 'hotel-pool': [3840, 2560], 'dubai-downtown': [3840, 2880],
  'london': [3840, 2560], 'paris': [3840, 2553], 'istanbul': [3840, 2553], 'berlin': [3840, 2561], 'kenya': [3840, 2560],
  'ethiopia': [3840, 2560], 'china': [3840, 2560], 'victoria-falls': [3840, 2560], 'cape-town': [3840, 2160], 'hotel-room': [3840, 2560]
};

/* Wide photos that open a page also have an upright cut for phones, 3:4, in img/phone and img/sharp: NAME-tall.avif.
   It is cut at the part that stays in view on phones, so the page looks the same, only clearer. */
window.OB_TALL = ['london', 'dubai-downtown', 'joburg-tower', 'abidjan-taxi'];

/* Where a photo stands: its width in % of the screen and its shape (width : height), first on phones, then on computers */
window.OB_SPOTS = {
  hero: [100, 0.48, 100, 1.5], banner: [100, 1.1, 100, 2.3], band: [100, 1.3, 100, 1.4], card: [87, 1.24, 31, 1.09], big: [87, 1.41, 45, 1.17],
  tripA: [87, 1.57, 44, 1.58], tripB: [87, 1.57, 32, 0.93], tripC: [87, 1.57, 45, 1.71], duoA: [87, 1.22, 44, 0.97], duoB: [87, 1.22, 41, 2.56]
};

/* The HTML of one photo, with the smaller copies, so that no phone loads more than it needs.
   o.spot: one of the spots above, or four numbers like them; o.pos, o.alt, o.cls, o.eager, o.more: anything else for the tag */
window.OB_PIC = function (name, o) {
  o = o || {};
  var p = window.OB_PICS[name], s = window.OB_SIZES[name], w = s[0], r = s[0] / s[1], k = typeof o.spot === 'string' ? window.OB_SPOTS[o.spot] : o.spot;
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  var copies = [540, 720, 900, 1200, 1920].filter(function (n) { return n * 1.1 <= w; }).concat(w).map(function (n) { return 'assets/img/' + (n < w ? n + '/' : '') + name + '.webp ' + n + 'w'; }).join(', ');
  var wide = function (vw, shape) { return Math.round(vw * Math.max(1, r / (shape || r))); }; /* a wide photo in a tall place runs over both sides */
  /* Phones that cannot read AVIF get a lighter WebP copy first. motion.js puts a sharper one (data-sharp) in its place when somebody looks at it. */
  var lean = function (v) { return v > 130 ? 61 : Math.min(41, Math.round(v * .63)); };
  var full = wide(k[0], k[1]), desk = 'vw, ' + wide(k[2], k[3]) + 'vw"';
  var sizes = 'sizes="(max-width:809px) ' + lean(full) + desk + ' data-sharp="(max-width:809px) ' + full + desk, pos = o.pos || p[1];
  var avif = function (file, upTo, dir) { return '<source type="image/avif" media="(max-width:' + upTo + 'px)" srcset="assets/img/' + (dir || 'phone') + '/' + file + '.avif" width="' + w + '" height="' + s[1] + '">'; };
  if (o.source) { return (window.OB_TALL.indexOf(name) < 0 ? '' : avif(name + '-tall', 480)) + avif(name, 809) + '<source media="(max-width:809px)" srcset="' + copies + '" sizes="' + lean(full) + 'vw" data-sharp="' + full + 'vw" width="' + w + '" height="' + s[1] + '">'; }
  var shot = '<img src="assets/img/' + name + '.webp" srcset="' + copies + '" ' + sizes + ' width="' + w + '" height="' + s[1] + '" alt="' + esc(o.alt === undefined ? p[0] : o.alt) + '"' +
    (o.cls ? ' class="' + o.cls + '"' : '') + ' style="' + (o.css || '--at:' + pos) + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' + (o.more || '') + '>';
  return o.eager ? shot : '<picture class="pic">' + avif(name, 809, full <= 62 ? '540' : 'phone') + shot + '</picture>'; /* in small places the small copy has a dot for every dot of the screen */
};
