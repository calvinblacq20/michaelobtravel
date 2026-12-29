/* ==========================================================================
   Michael OB Travel & Tours: contact, direct flights and places.
   This is the only file to open when a number, an airline or a place changes.
   (The phone number also stands in the footer and in a few texts of the pages.)
   ========================================================================== */
window.OB = {
  contact: {
    whatsapp: '233551434224',      /* country code first, no plus sign, no spaces */
    phone: '055 143 4224'
  },

  /* Direct flights from Accra, checked in December 2026. Airlines change their routes:
     take a line out, or add one, and the flights page, the lists and the hints follow.
     area: europe, america, middle-east, africa or ghana. */
  routes: [
    { city: 'London', land: 'United Kingdom', area: 'europe', fly: ['British Airways'], time: '7 h 5 min' },
    { city: 'Dubai', land: 'United Arab Emirates', area: 'middle-east', fly: ['Emirates'], time: '7 h 50 min' },
    { city: 'New York', land: 'United States', area: 'america', fly: ['Delta'], time: '11 h 10 min' },
    { city: 'Amsterdam', land: 'Netherlands', area: 'europe', fly: ['KLM'], time: '6 h 45 min' },
    { city: 'Istanbul', land: 'Türkiye', area: 'europe', fly: ['Turkish Airlines'], time: '6 h 40 min' },
    { city: 'Johannesburg', land: 'South Africa', area: 'africa', fly: ['South African Airways'], time: '5 h 55 min' },
    { city: 'Lagos', land: 'Nigeria', area: 'africa', fly: ['Africa World Airlines', 'Air Peace'], time: '1 h 5 min' },
    { city: 'Abidjan', land: 'Côte d’Ivoire', area: 'africa', fly: ['Air Côte d’Ivoire'], time: '1 hour' },
    { city: 'Doha', land: 'Qatar', area: 'middle-east', fly: ['Qatar Airways'], time: '7 h 15 min' },
    { city: 'Washington, D.C.', land: 'United States', area: 'america', fly: ['United Airlines'], time: '11 h 35 min' },
    { city: 'Brussels', land: 'Belgium', area: 'europe', fly: ['Brussels Airlines'], time: '6 h 50 min' },
    { city: 'Nairobi', land: 'Kenya', area: 'africa', fly: ['Kenya Airways'], time: '5 h 40 min' },
    { city: 'Addis Ababa', land: 'Ethiopia', area: 'africa', fly: ['Ethiopian Airlines'], time: '5 h 40 min' },
    { city: 'Lisbon', land: 'Portugal', area: 'europe', fly: ['TAP Air Portugal'], time: '6 hours' },
    { city: 'Rome', land: 'Italy', area: 'europe', fly: ['ITA Airways'], time: '5 h 45 min' },
    { city: 'Cairo', land: 'Egypt', area: 'africa', fly: ['EgyptAir'], time: '5 h 35 min' },
    { city: 'Casablanca', land: 'Morocco', area: 'africa', fly: ['Royal Air Maroc'], time: '4 h 40 min' },
    { city: 'Kigali', land: 'Rwanda', area: 'africa', fly: ['RwandAir'], time: '6 hours' },
    { city: 'Dar es Salaam', land: 'Tanzania', area: 'africa', fly: ['Air Tanzania'], time: '6 hours' },
    { city: 'Beirut', land: 'Lebanon', area: 'middle-east', fly: ['Middle East Airlines'], time: '6 h 15 min' },
    { city: 'Abuja', land: 'Nigeria', area: 'africa', fly: ['Africa World Airlines'], time: '1 h 45 min' },
    { city: 'Freetown', land: 'Sierra Leone', area: 'africa', fly: ['ASKY'], time: '2 h 35 min' },
    { city: 'Monrovia', land: 'Liberia', area: 'africa', fly: ['ASKY'], time: '2 hours' },
    { city: 'Lomé', land: 'Togo', area: 'africa', fly: ['ASKY'], time: '50 min' },
    { city: 'Kumasi', land: 'Ghana', area: 'ghana', fly: ['Africa World Airlines', 'PassionAir'], time: '40 min' },
    { city: 'Tamale', land: 'Ghana', area: 'ghana', fly: ['Africa World Airlines', 'PassionAir'], time: '1 hour' },
    { city: 'Takoradi', land: 'Ghana', area: 'ghana', fly: ['Africa World Airlines', 'PassionAir'], time: '40 min' },
    { city: 'Sunyani', land: 'Ghana', area: 'ghana', fly: ['PassionAir'], time: '1 hour' },
    { city: 'Wa', land: 'Ghana', area: 'ghana', fly: ['PassionAir'], time: '1 h 40 min' }
  ],

  /* How many cities the "Where To" list on the home page shows from the top of the list above */
  topRoutes: 9,

  /* The airlines you can choose in the enquiry form. "Another airline" is added by itself. */
  airlines: [
    { group: 'African Airlines', names: ['Africa World Airlines', 'Air Côte d’Ivoire', 'Air Peace', 'Air Tanzania', 'ASKY', 'EgyptAir', 'Ethiopian Airlines', 'Kenya Airways', 'PassionAir', 'Royal Air Maroc', 'RwandAir', 'South African Airways'] },
    { group: 'More Airlines', names: ['British Airways', 'Brussels Airlines', 'Delta', 'Emirates', 'ITA Airways', 'KLM', 'Middle East Airlines', 'Qatar Airways', 'TAP Air Portugal', 'Turkish Airlines', 'United Airlines'] }
  ],

  /* Places. where: 'abroad' or 'ghana'. city: what goes into the enquiry form.
     cover, shots, wide, slides and banner are photo names from pictures.js.
     bannerPhone is the photo for phones, with the part that stays in view after the @.
     A second part after another @ is for phones held sideways, "wide" gives them the photo of the computers. */
  places: [
    {
      id: 'dubai', name: 'Dubai', city: 'Dubai', where: 'abroad', area: 'United Arab Emirates',
      fly: 'Emirates, direct', time: '7 h 50 min',
      cover: 'dubai-arch', line: 'Tall towers, old markets and the desert, one direct flight away.',
      banner: 'hero-dune', bannerPos: '50% 34%', bannerPhone: 'dubai-arch@50% 40%',
      intro: 'The city and the desert in one holiday.',
      headline: 'From The Old Streets To The Dunes',
      about: 'Emirates flies from Accra to Dubai without a stop, in a little under eight hours. Spend your days between the towers of the Marina, the markets of Old Dubai and the sand outside the city.',
      shots: ['dubai-frame', 'dubai-falcon'], wide: 'dubai-marina',
      slides: ['dubai-museum', 'hero-dune', 'dubai-arch', 'dubai-frame', 'dubai-marina'],
      doing: ['See the city from the Dubai Frame', 'Visit the Museum of the Future', 'Walk along Dubai Marina', 'Go through the markets of Old Dubai', 'Drive out to the dunes', 'Go up the Burj Khalifa'],
      boxes: [
        { h: 'Go When It Is Cool', p: 'November to March is the pleasant time. In summer the days often pass 40 degrees.' },
        { h: 'Book The Big Sights', p: 'Many of them sell tickets for a set time, so choose your day before you land.' },
        { h: 'Four Hours Ahead', p: 'Dubai is four hours ahead of Ghana. Keep your first evening free.' }]
    },
    {
      id: 'south-africa', name: 'South Africa', city: 'Johannesburg', where: 'abroad', area: 'Southern Africa',
      fly: 'South African Airways, direct', time: '5 h 55 min',
      cover: 'johannesburg', line: 'Mandela Square in Johannesburg, then the penguins near Cape Town.',
      banner: 'hero-joburg', bannerPos: '50% 11%', bannerPhone: 'johannesburg@58% 40%@58% 0%',
      intro: 'Two big cities in one trip.',
      headline: 'Land In Johannesburg, Carry On To Cape Town',
      about: 'South African Airways flies from Accra to Johannesburg without a stop, in about six hours. Cape Town is about two more hours by air from there, so you can see both in one trip.',
      shots: ['johannesburg', 'capetown-boulders'], wide: '',
      slides: [],
      doing: ['Stand under the Mandela statue in Sandton', 'Spend a day in Soweto', 'Go up Table Mountain', 'See the penguins at Boulders Beach', 'Take the boat to Robben Island', 'Walk along the V&A Waterfront'],
      boxes: [
        { h: 'Two Flights, One Message', p: 'Send me both flights in one enquiry and I will look at them together.' },
        { h: 'Seasons Turn Around', p: 'December to February is summer there. June to August is cool, so pack a jacket.' },
        { h: 'Two Hours Ahead', p: 'South Africa is two hours ahead of Ghana all year.' }]
    },
    {
      id: 'abidjan', name: 'Abidjan', city: 'Abidjan', where: 'abroad', area: 'Côte d’Ivoire',
      fly: 'Air Côte d’Ivoire, direct', time: '1 hour',
      cover: 'abidjan', line: 'A big city on a lagoon, only one hour from Accra.',
      banner: 'hero-abidjan', bannerPos: '50% 40%', bannerPhone: 'abidjan@50% 30%',
      intro: 'A big city on the lagoon, one hour away.',
      headline: 'Close Enough For A Weekend',
      about: 'The flight from Accra takes about an hour. Abidjan sits on a lagoon, with the towers of the Plateau on one side and the old seaside town of Grand-Bassam a short drive away.',
      shots: ['abidjan'], wide: '',
      slides: [],
      doing: ['Cross the bridges over the lagoon', 'See St. Paul’s Cathedral', 'Eat attiéké with grilled fish', 'Walk through old Grand-Bassam', 'Shop at the Treichville market', 'Take a walk in Banco National Park'],
      boxes: [
        { h: 'Bring Some French', p: 'French is the main language. A few words go a long way.' },
        { h: 'Pay In CFA Francs', p: 'Prices are in CFA francs, so change a little money when you arrive.' },
        { h: 'Same Time As Ghana', p: 'No change on your watch, so even a weekend feels long.' }]
    },
    {
      id: 'accra', name: 'Accra', city: 'Accra', where: 'ghana', area: 'Greater Accra',
      time: 'In the city',
      cover: 'accra-city', line: 'The arch, the market and the sea, with a plate of jollof.',
      banner: 'accra-city', bannerPos: '50% 20%', bannerPhone: 'accra-city@50% 30%@50% 0%',
      intro: 'The capital, by the sea.',
      headline: 'Land Here, Or Stay The Weekend',
      about: 'Accra has the Independence Arch by the sea, Makola Market, the old streets of Jamestown and beaches inside the city. The airport is in the city too, which helps when you fly early.',
      shots: ['accra-city'], wide: '',
      slides: [],
      doing: ['Stand under the Independence Arch', 'Visit the Kwame Nkrumah Memorial Park', 'Shop at Makola Market', 'Walk through Jamestown', 'Spend an evening in Osu', 'Relax at Labadi Beach'],
      boxes: [
        { h: 'Stay Near Your Plans', p: 'Traffic is heavy at rush hour. Pick hotels close to where you will spend your days.' },
        { h: 'December Is Busy', p: 'Rooms fill up fast at the end of the year. Send your three hotels early.' },
        { h: 'Early Flight?', p: 'Choose a hotel near the airport and sleep an hour longer.' }]
    },
    {
      id: 'ada', name: 'Ada', city: 'Ada', where: 'ghana', area: 'Greater Accra',
      time: '2 hours by road',
      cover: 'ada-river', line: 'Palm trees and river islands where the Volta meets the sea.',
      banner: 'hero-gate', bannerPos: '50% 62%', bannerPhone: 'ada-gate@50% 60%@50% 21%',
      intro: 'Where the Volta River meets the sea.',
      headline: 'Palm Trees, Boats And A Quiet River',
      about: 'Ada lies about two hours east of Accra, where the Volta River runs into the sea. There are resorts on the water, islands to visit by boat and long beaches.',
      shots: ['ada-river', 'ada-gate'], wide: 'resort',
      slides: ['safari-gate', 'ada-river', 'resort', 'ada-gate'],
      doing: ['Take a boat out on the river', 'Walk the beach where river and sea meet', 'Visit the islands', 'See the Safari Eco Park', 'Ride a jet ski', 'Do nothing at all under a palm tree'],
      boxes: [
        { h: 'Look For The Water', p: 'Choose hotels on the river if you want the boats at your door.' },
        { h: 'Made For A Weekend', p: 'Two hours by road makes it an easy Friday to Sunday.' },
        { h: 'Sun On The Water', p: 'Bring a hat and sun cream. The light on the river is strong.' }]
    },
    {
      id: 'keta', name: 'Keta', city: 'Keta', where: 'ghana', area: 'Volta Region',
      time: '3 hours by road',
      cover: 'keta-hut', line: 'Quiet beaches between the lagoon and the sea.',
      banner: 'keta-night', bannerPos: '50% 60%', bannerPhone: 'keta-night@30% 60%',
      intro: 'A strip of sand between the lagoon and the sea.',
      headline: 'The Lagoon On One Side, The Sea On The Other',
      about: 'Keta sits on a narrow strip of land in the Volta Region, about three hours from Accra. Days are slow here: a long beach, small resorts, fresh fish and dark, starry nights.',
      shots: ['keta-hut', 'keta-night'], wide: '',
      slides: [],
      doing: ['Walk the long, quiet beach', 'See the walls of Fort Prinzenstein', 'Watch the birds on the lagoon', 'Take a canoe out on the water', 'Eat fresh fish by the sea', 'Sit outside at night'],
      boxes: [
        { h: 'Few Rooms', p: 'Resorts here are small. Send your three hotels early for a holiday weekend.' },
        { h: 'Lagoon Or Sea', p: 'There are places to stay on both sides. Look at the map before you choose.' },
        { h: 'Dark Nights', p: 'Bring a small torch for the walk back from the beach.' }]
    },
    {
      id: 'cape-coast', name: 'Cape Coast & Kakum', city: 'Cape Coast', where: 'ghana', area: 'Central Region',
      time: '3 hours by road',
      cover: 'cape-door', line: 'The castle by the sea and the walkway in the trees.',
      banner: 'kakum-sign', bannerPos: '50% 0%', bannerPhone: 'kakum-forest@50% 40%@wide',
      intro: 'The castle by the sea and the walkway in the trees.',
      headline: 'History In The Morning, Forest In The Afternoon',
      about: 'Cape Coast is about three hours from Accra. Visit the castle and its Door of Return, then go up to Kakum National Park and cross the forest on hanging bridges.',
      shots: ['kakum-sign', 'cape-door'], wide: '',
      slides: [],
      doing: ['Take the tour of Cape Coast Castle', 'Stand at the Door of Return', 'Cross the canopy walkway at Kakum', 'Visit Elmina and its castle', 'Eat by the beach', 'Watch the fishing boats come in'],
      boxes: [
        { h: 'Two Days Are Better', p: 'Give the castle one day and Kakum the next morning.' },
        { h: 'Go Up Early', p: 'The walkway is cooler and quieter in the morning.' },
        { h: 'Good Shoes', p: 'The path up to the bridges is steep in places.' }]
    },
    {
      id: 'mount-gemi', name: 'Mount Gemi & Amedzofe', city: 'Amedzofe', where: 'ghana', area: 'Volta Region',
      time: '4 hours by road',
      cover: 'volta-gemi', line: 'Cool air, an iron cross on the summit and a wide view.',
      banner: 'hero-gemi', bannerPos: '50% 30%', bannerPhone: 'volta-gemi@50% 55%@50% 50%',
      intro: 'Cool air and a wide view over the Volta Region.',
      headline: 'Up To The Cross On The Summit',
      about: 'Amedzofe is one of the highest towns in Ghana, about four hours from Accra. A short walk takes you up Mount Gemi, to an iron cross and a view over the hills.',
      shots: ['hero-gemi', 'gemi-trail'], wide: '',
      slides: [],
      doing: ['Walk up Mount Gemi', 'Stand by the iron cross', 'Go down to Ote Falls', 'Visit the waterfalls at Wli', 'Climb Mount Afadja', 'Enjoy the cool evenings'],
      boxes: [
        { h: 'Pack Something Warm', p: 'Evenings up here are cool, also in the dry season.' },
        { h: 'Choose Your Base', p: 'Stay in Amedzofe, or down in Ho where there are more hotels.' },
        { h: 'Start Early', p: 'The walk is easier before the sun is high.' }]
    },
    {
      id: 'shai-hills', name: 'Shai Hills', city: 'Akosombo', where: 'ghana', area: 'Greater Accra',
      time: '1 hour by road',
      cover: 'shai-hills', line: 'Baboons, old caves and a big view, an hour from Accra.',
      banner: 'hero-hills', bannerPos: '50% 40%', bannerPhone: 'shai-hills@50% 60%@50% 34%',
      intro: 'Baboons, old caves and a big view.',
      headline: 'Over The Rocks To The View',
      about: 'The Shai Hills reserve is about an hour from Accra. Baboons wait by the gate, antelope live in the grass, and a climb over the rocks ends at a view across the plains.',
      shots: ['hero-hills', 'shai-hills'], wide: '',
      slides: [],
      doing: ['Meet the baboons at the gate', 'Climb up to the viewpoint', 'Look into the old caves', 'Look out for antelope and birds', 'Carry on to Akosombo', 'Take a boat on the Volta'],
      boxes: [
        { h: 'Sleep In Akosombo', p: 'The hotels by the river at Akosombo are a good base for Shai Hills.' },
        { h: 'Go With A Guide', p: 'The guides at the gate know the caves and the animals.' },
        { h: 'Bring Water', p: 'There is little shade on the rocks.' }]
    },
    {
      id: 'boti-falls', name: 'Boti Falls', city: 'Koforidua', where: 'ghana', area: 'Eastern Region',
      time: '2 hours by road',
      cover: 'boti-trail', line: 'A misty forest path, twin falls and a rock like an umbrella.',
      banner: 'hero-boti', bannerPos: '50% 100%', bannerPhone: 'boti-trail@50% 100%@50% 24%',
      intro: 'A forest path, twin falls and the Umbrella Rock.',
      headline: 'Through The Mist To The Falls',
      about: 'Boti Falls is in the Eastern Region near Koforidua, about two hours from Accra. After the rains the twin falls are full, and a forest path leads to the Umbrella Rock.',
      shots: ['boti-trail'], wide: '',
      slides: [],
      doing: ['Take the steps down to the falls', 'Hike to the Umbrella Rock', 'See the palm tree with three heads', 'Visit the bead market in Koforidua', 'Walk the forest path', 'Bring a picnic'],
      boxes: [
        { h: 'Best After Rain', p: 'The falls are fullest in the rainy months of the year.' },
        { h: 'Stay In Koforidua', p: 'The town has the widest choice of hotels nearby.' },
        { h: 'Shoes With Grip', p: 'The path is wet and rocky.' }]
    }
  ]
};
