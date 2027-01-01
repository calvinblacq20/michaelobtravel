/* ==========================================================================
   MichaelOB Travel & Tours: contact, direct flights and places.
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
     area: europe, america, middle-east or africa. */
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
    { city: 'Lomé', land: 'Togo', area: 'africa', fly: ['ASKY'], time: '50 min' }
  ],

  /* How many cities the "Where To" list on the home page shows from the top of the list above */
  topRoutes: 9,

  /* The airlines you can choose in the enquiry form. "Another airline" is added by itself. */
  airlines: [
    { group: 'African Airlines', names: ['Africa World Airlines', 'Air Côte d’Ivoire', 'Air Peace', 'Air Tanzania', 'ASKY', 'EgyptAir', 'Ethiopian Airlines', 'Kenya Airways', 'Royal Air Maroc', 'RwandAir', 'South African Airways'] },
    { group: 'More Airlines', names: ['British Airways', 'Brussels Airlines', 'Delta', 'Emirates', 'ITA Airways', 'KLM', 'Middle East Airlines', 'Qatar Airways', 'TAP Air Portugal', 'Turkish Airlines', 'United Airlines'] }
  ],

  /* Places. city: what goes into the enquiry form.
     cover, shots, wide, slides and banner are photo names from pictures.js.
     bannerPhone is the photo for phones, with the part that stays in view after the @. Its name also stands at the top of place.html.
     A second part after another @ is for phones held sideways, "wide" gives them the photo of the computers. */
  places: [
    {
      id: 'dubai', name: 'Dubai', city: 'Dubai', area: 'United Arab Emirates',
      fly: 'Emirates, direct', time: '7 h 50 min',
      cover: 'dubai-downtown', line: 'Tall towers, old markets and the desert, one direct flight away.',
      banner: 'dubai-desert', bannerPos: '50% 60%', bannerPhone: 'dubai-downtown@50% 0%',
      intro: 'The city and the desert in one holiday.',
      headline: 'From The Old Streets To The Dunes',
      about: 'Emirates flies from Accra to Dubai without a stop, in a little under eight hours. Spend your days between the towers of the Marina, the markets of Old Dubai and the sand outside the city.',
      shots: ['frame-park', 'dubai-jeep'], wide: 'marina-sunset',
      slides: ['dubai-future', 'dubai-desert', 'dubai-downtown', 'frame-park'],
      doing: ['See the city from the Dubai Frame', 'Visit the Museum of the Future', 'Walk along Dubai Marina', 'Go through the markets of Old Dubai', 'Drive out to the dunes', 'Go up the Burj Khalifa'],
      boxes: [
        { h: 'Go When It Is Cool', p: 'November to March is the pleasant time. In summer the days often pass 40 degrees.' },
        { h: 'Book The Big Sights', p: 'Many of them sell tickets for a set time, so choose your day before you land.' },
        { h: 'Four Hours Ahead', p: 'Dubai is four hours ahead of Ghana. Keep your first evening free.' }]
    },
    {
      id: 'south-africa', name: 'South Africa', city: 'Johannesburg', area: 'Southern Africa',
      fly: 'South African Airways, direct', time: '5 h 55 min',
      cover: 'joburg-tower', line: 'The towers of Johannesburg, then the penguins near Cape Town.',
      banner: 'joburg-skyline', bannerPos: '50% 50%', bannerPhone: 'joburg-tower@58% 40%@58% 20%',
      intro: 'Two big cities in one trip.',
      headline: 'Land In Johannesburg, Carry On To Cape Town',
      about: 'South African Airways flies from Accra to Johannesburg without a stop, in about six hours. Cape Town is about two more hours by air from there, so you can see both in one trip.',
      shots: ['joburg-tower', 'boulders-beach'], wide: '',
      slides: [],
      doing: ['Stand under the Mandela statue in Sandton', 'Spend a day in Soweto', 'Go up Table Mountain', 'See the penguins at Boulders Beach', 'Take the boat to Robben Island', 'Walk along the V&A Waterfront'],
      boxes: [
        { h: 'Two Flights, One Message', p: 'Send me both flights in one enquiry and I will look at them together.' },
        { h: 'Seasons Turn Around', p: 'December to February is summer there. June to August is cool, so pack a jacket.' },
        { h: 'Two Hours Ahead', p: 'South Africa is two hours ahead of Ghana all year.' }]
    },
    {
      id: 'abidjan', name: 'Abidjan', city: 'Abidjan', area: 'Côte d’Ivoire',
      fly: 'Air Côte d’Ivoire, direct', time: '1 hour',
      cover: 'abidjan-taxi', line: 'A big city on a lagoon, only one hour from Accra.',
      banner: 'abidjan-taxi', bannerPos: '50% 60%', bannerPhone: 'abidjan-taxi@66% 60%',
      intro: 'A big city on the lagoon, one hour away.',
      headline: 'Close Enough For A Weekend',
      about: 'The flight from Accra takes about an hour. Abidjan sits on a lagoon, with the towers of the Plateau on one side and the old seaside town of Grand-Bassam a short drive away.',
      shots: ['abidjan-taxi'], wide: '',
      slides: [],
      doing: ['Cross the bridges over the lagoon', 'See St. Paul’s Cathedral', 'Eat attiéké with grilled fish', 'Walk through old Grand-Bassam', 'Shop at the Treichville market', 'Take a walk in Banco National Park'],
      boxes: [
        { h: 'Bring Some French', p: 'French is the main language. A few words go a long way.' },
        { h: 'Pay In CFA Francs', p: 'Prices are in CFA francs, so change a little money when you arrive.' },
        { h: 'Same Time As Ghana', p: 'No change on your watch, so even a weekend feels long.' }]
    }
  ]
};
