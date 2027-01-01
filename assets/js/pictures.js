/* ==========================================================================
   The photos, by file name (assets/img/NAME.webp; NAME.jpg is the original).
   'name': ['what it shows, read out to people who cannot see it', 'the part that stays in view: left% top%']
   To change a photo, replace the file and keep the name. Smaller copies are in img/540, img/900 and img/1200:
   the number is their width.
   ========================================================================== */
window.OB_PICS = {
  'hero-group': ['A group of travellers at the Museum of the Future in Dubai', '50% 36%'],
  'dubai-group': ['A group of travellers at the Museum of the Future in Dubai', '50% 0%'],
  'dubai-museum': ['The silver ring of the Museum of the Future in Dubai', '46% 50%'],
  'dubai-downtown': ['The Burj Khalifa above the towers of Downtown Dubai', '50% 0%'],
  'dubai-arch': ['The golden arch over Old Baladiya Street in Dubai at night', '50% 42%'],
  'dubai-frame': ['Gold letters on the wall of the Dubai Frame', '34% 62%'],
  'dubai-marina': ['Towers and palm trees at Dubai Marina', '44% 60%'],
  'dubai-falcon': ['A traveller with a falcon on the arm in Dubai', '50% 42%'],
  'hero-dune': ['Two travellers in desert scarves beside a white jeep on the dunes', '56% 36%'],
  'dubai-dune': ['Two travellers in desert scarves beside a white jeep on the dunes', '50% 0%'],
  'johannesburg': ['The tall Mandela statue on Nelson Mandela Square in Johannesburg', '58% 34%'],
  'hero-joburg': ['The tall Mandela statue on Nelson Mandela Square in Johannesburg', '50% 24%'],
  'capetown-boulders': ['A visitor and the shadow of a penguin at Boulders, near Cape Town', '50% 45%'],
  'abidjan': ['A highway beside the lagoon in Abidjan', '50% 34%'],
  'hero-abidjan': ['A highway beside the lagoon in Abidjan', '50% 40%'],
  'accra-city': ['The Independence Arch in Accra behind a plate of jollof', '50% 40%'],
  'safari-gate': ['Palm trees behind the gate of the Safari Eco Park in Ada', '50% 48%'],
  'hero-gate': ['Palm trees behind the gate of the Safari Eco Park in Ada', '50% 48%'],
  'ada-gate': ['The Safari Eco Park seen from the river', '50% 25%'],
  'ada-river': ['A palm island in the Volta River at Ada', '74% 90%'],
  'ada-beach': ['A river beach at Ada under a blue sky', '50% 78%'],
  'resort': ['The tall wooden entrance of a resort, covered in green plants', '62% 60%'],
  'keta-hut': ['A view of the shore at Keta from under a thatched roof', '56% 92%'],
  'keta-night': ['Bamboo beach huts in Keta at night', '50% 60%'],
  'cape-door': ['Visitors at the Door of Return at Cape Coast Castle', '50% 40%'],
  'kakum-sign': ['The sign at the end of the Kakum canopy walkway', '50% 78%'],
  'kakum-bridge': ['Ropes of the canopy walkway high in the Kakum forest', '50% 50%'],
  'hero-gemi': ['Hikers at the iron cross on Mount Gemi', '50% 44%'],
  'volta-gemi': ['Hikers at the iron cross on Mount Gemi', '50% 40%'],
  'gemi-trail': ['Hikers on a stony path in the Volta Region', '50% 52%'],
  'hero-hills': ['Two hikers looking out over the plains from Shai Hills', '50% 46%'],
  'hills-wide': ['Two hikers looking out over the plains from Shai Hills', '50% 36%'],
  'ghana-hills': ['Two hikers looking out over the plains from Shai Hills', '50% 0%'],
  'shai-hills': ['Two hikers looking out over the plains from Shai Hills', '50% 62%'],
  'boti-trail': ['Three hikers on a misty forest path near Boti Falls', '50% 19%'],
  'hero-boti': ['Three hikers on a misty forest path near Boti Falls', '50% 40%']
};

/* Width and height of each photo. The site uses them to offer the right copies: 540, 720, 900, 1200 and 1920 wide,
   each only when the photo itself is at least a tenth wider than that. */
window.OB_SIZES = {
  'abidjan': [1080, 1185], 'accra-city': [1440, 658], 'ada-beach': [600, 1290], 'ada-gate': [1080, 1125], 'ada-river': [1440, 850], 'boti-trail': [1080, 1590],
  'cape-door': [1038, 900], 'capetown-boulders': [1170, 1540], 'dubai-arch': [1440, 1400], 'dubai-downtown': [3840, 2880], 'dubai-dune': [1242, 2080], 'dubai-falcon': [720, 1280], 'dubai-frame': [1440, 845],
  'dubai-group': [1296, 1918], 'dubai-marina': [960, 530], 'dubai-museum': [1440, 880], 'gemi-trail': [1080, 1260], 'ghana-hills': [1160, 1920], 'hero-abidjan': [1920, 1440],
  'hero-boti': [1920, 1351], 'hero-dune': [1920, 1440], 'hero-gate': [1920, 1373], 'hero-gemi': [1920, 1440], 'hero-group': [1920, 1739], 'hero-hills': [1920, 1440],
  'hero-joburg': [1920, 1359], 'hills-wide': [1920, 1739], 'johannesburg': [1170, 828], 'kakum-bridge': [923, 840], 'kakum-sign': [1440, 985], 'keta-hut': [1440, 830],
  'keta-night': [1920, 1440], 'resort': [1440, 1110], 'safari-gate': [1440, 1030], 'shai-hills': [1440, 1920], 'volta-gemi': [1440, 1920]
};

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
  /* Phones get a light copy first. motion.js puts the sharpest one (data-sharp) in its place when somebody looks at it. */
  var lean = function (v) { return v > 150 ? Math.min(76, Math.round(v * .34)) : Math.min(52, Math.round(v * .47)); };
  var full = wide(k[0], k[1]), desk = 'vw, ' + wide(k[2], k[3]) + 'vw"';
  var sizes = 'sizes="(max-width:809px) ' + lean(full) + desk + ' data-sharp="(max-width:809px) ' + full + desk, pos = o.pos || p[1];
  if (o.source) { return '<source media="(max-width:809px)" srcset="' + copies + '" sizes="' + lean(full) + 'vw" data-sharp="' + full + 'vw" width="' + w + '" height="' + s[1] + '">'; }
  return '<img src="assets/img/' + name + '.webp" srcset="' + copies + '" ' + sizes + ' width="' + w + '" height="' + s[1] + '" alt="' + esc(o.alt === undefined ? p[0] : o.alt) + '"' +
    (o.cls ? ' class="' + o.cls + '"' : '') + ' style="' + (o.css || 'object-position:' + pos) + '"' + (o.eager ? '' : ' loading="lazy"') + ' decoding="async"' + (o.more || '') + '>';
};
