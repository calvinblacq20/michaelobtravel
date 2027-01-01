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
  'resort': ['The tall wooden entrance of a resort, covered in green plants', '62% 60%'],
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
  'abidjan': [1080, 1185], 'capetown-boulders': [1170, 1540], 'dubai-arch': [1440, 1400], 'dubai-downtown': [3840, 2880], 'dubai-dune': [1242, 2080], 'dubai-falcon': [720, 1280],
  'dubai-frame': [1440, 845], 'dubai-group': [1296, 1918], 'dubai-marina': [960, 530], 'dubai-museum': [1440, 880], 'hero-abidjan': [1920, 1440], 'hero-dune': [1920, 1440],
  'hero-group': [1920, 1739], 'hero-joburg': [1920, 1359], 'johannesburg': [1170, 828], 'resort': [1440, 1110],
  'london': [1920, 1280], 'paris': [1920, 1277], 'istanbul': [1920, 1277], 'berlin': [1920, 1281], 'kenya': [1920, 1280],
  'ethiopia': [1920, 1280], 'china': [1920, 1280], 'victoria-falls': [1920, 1280], 'cape-town': [1920, 1080], 'hotel-room': [1920, 1280]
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
  /* Phones get a lighter copy first, which already looks clear. motion.js puts the sharpest one (data-sharp) in its place when somebody looks at it. */
  var lean = function (v) { return v > 150 ? 100 : Math.min(61, Math.round(v * .63)); };
  var full = wide(k[0], k[1]), desk = 'vw, ' + wide(k[2], k[3]) + 'vw"';
  var sizes = 'sizes="(max-width:809px) ' + lean(full) + desk + ' data-sharp="(max-width:809px) ' + full + desk, pos = o.pos || p[1];
  if (o.source) { return '<source media="(max-width:809px)" srcset="' + copies + '" sizes="' + lean(full) + 'vw" data-sharp="' + full + 'vw" width="' + w + '" height="' + s[1] + '">'; }
  return '<img src="assets/img/' + name + '.webp" srcset="' + copies + '" ' + sizes + ' width="' + w + '" height="' + s[1] + '" alt="' + esc(o.alt === undefined ? p[0] : o.alt) + '"' +
    (o.cls ? ' class="' + o.cls + '"' : '') + ' style="' + (o.css || 'object-position:' + pos) + '"' + (o.eager ? '' : ' loading="lazy"') + ' decoding="async"' + (o.more || '') + '>';
};
