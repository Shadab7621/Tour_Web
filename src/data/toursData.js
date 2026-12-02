// ---------------------------------------------------------------------------
// MAJESTIC TOUR — content & pricing
// All Unsplash IDs below were audited (HTTP 200).
// ---------------------------------------------------------------------------

export const USD_RATE = 84; // ₹ per US$ used for transparent dual pricing
export const FESTIVE_SURCHARGE = 0.12;

export const CONTACT = {
  phoneDisplay: '+91 88508 42300',
  phoneTel: '+918850842300',
  whatsapp: '918850842300',
  email: 'concierge@majestictour.in',
  // Placeholder street address: replace with the registered office before launch.
  address: ['Majestic Tour', 'Kala Ghoda, Fort', 'Mumbai 400001, India'],
};

export function unsplash(id, w = 1400, q = 78) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;
}

/** Offline-safe fallback: a tinted SVG poster carrying the place name. */
export function fallbackImage(label = 'Majestic Tour', hue = 18) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'>
  <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
  <stop offset='0' stop-color='hsl(${hue} 42% 32%)'/><stop offset='1' stop-color='hsl(${(hue + 150) % 360} 22% 12%)'/>
  </linearGradient></defs>
  <rect width='800' height='600' fill='url(#g)'/>
  <path d='M0 470 C 160 400 260 440 400 380 S 640 300 800 360 V600 H0Z' fill='rgba(255,255,255,.06)'/>
  <path d='M0 520 C 200 470 330 500 470 450 S 700 400 800 430 V600 H0Z' fill='rgba(0,0,0,.18)'/>
  <text x='48' y='540' font-family='Georgia,serif' font-size='44' fill='rgba(250,248,245,.88)'>${label.replace(/&/g, '&amp;')}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const formatINR = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const formatUSD = (n) => `$${Math.round(n / USD_RATE).toLocaleString('en-US')}`;

export const IMAGES = {
  hero: '1477587458883-47145ed94245',
  heroAlt: '1772533254933-ee692487aba2',
  concierge: '1524492412937-b28074a5d7da',
};

/** Same-destination backups, tried in order before the SVG poster. */
export const REGION_FALLBACKS = {
  mumbai: ['1570168007204-dfb528c6958f', '1529253355930-ddbe423a2ac7', '1595658658481-d53d3f999875'],
  sahyadri: ['1596422846543-75c6fc197f07', '1506461883276-594a12b11cf3'],
  rajasthan: ['1599661046289-e31897846e41', '1568495248636-6432b97bd949', '1477587458883-47145ed94245'],
  kerala: ['1602216056096-3b40cc0c9944', '1593693397690-362cb9666fc2'],
  kashmir: ['1595815771614-ade9d652a65d', '1626621341517-bbf3d9990a23', '1506905925346-21bda4d32df4'],
  goa: ['1587922546307-776227941871', '1512343879784-a960bf40e7f2', '1642516864726-a243f416fc00'],
  heritage: ['1587474260584-136574528ed5', '1496372412473-e8548ffd82bc', '1558431382-27e303142255'],
};

// ---------------------------------------------------------------- Regions
export const REGIONS = [
  { id: 'mumbai', name: 'Mumbai & Beyond', short: 'Mumbai', code: 'BOM', blurb: 'Harbour mornings, cave temples and the ghats an hour inland.' },
  { id: 'rajasthan', name: 'Rajasthan', short: 'Rajasthan', code: 'JAI', blurb: 'Hill forts, stepwells and desert camps under a very large sky.' },
  { id: 'kerala', name: 'Kerala', short: 'Kerala', code: 'COK', blurb: 'Backwater houseboats, tea estates and the old spice port of Kochi.' },
  { id: 'kashmir', name: 'Kashmir', short: 'Kashmir', code: 'SXR', blurb: 'Cedar houseboats on Dal Lake and alpine meadows above Gulmarg.' },
  { id: 'goa', name: 'Goa', short: 'Goa', code: 'GOI', blurb: 'Portuguese lanes, spice farms and the quieter beaches of the south.' },
  { id: 'heritage', name: 'Delhi, Gujarat & Kolkata', short: 'Delhi · Gujarat · Kolkata', code: 'DEL', blurb: 'Three capitals of craft, trade and empire, each with its own table.' },
];

// ---------------------------------------------------------------- Tours
export const TOURS = [
  // Mumbai & Beyond
  { id: 'mumbai-sightseeing', region: 'mumbai', title: 'Mumbai Sightseeing', duration: 'Full day · 9 hrs', priceINR: 3500, image: '1529253355930-ddbe423a2ac7', place: 'Gateway of India, Colaba',
    summary: 'Gateway of India, Kala Ghoda, Dhobi Ghat and a sunset drive along Marine Drive in a private air-conditioned car.', highlights: ['Private car & guide', 'Crawford Market stop', 'Hotel pickup'] },
  { id: 'elephanta-city', region: 'mumbai', title: 'Elephanta Caves & City Tour', duration: 'Full day · 10 hrs', priceINR: 4500, image: '1566552881560-0be862a7c445', place: 'Elephanta Island',
    summary: 'Ferry across the harbour to the 6th-century rock-cut Shiva caves, then an afternoon through Fort and Colaba.', highlights: ['Ferry & entry fees', 'Archaeology guide', 'Lunch at a Parsi café'] },
  { id: 'lonavala-drive', region: 'mumbai', title: 'Lonavala & Karla Caves Drive', duration: 'Day trip · 11 hrs', priceINR: 6800, image: '1596422846543-75c6fc197f07', place: 'Sahyadri Ghats',
    summary: 'Up the old Bhor Ghat road to monsoon waterfalls, the Buddhist chaitya at Karla and chikki from the source.', highlights: ['Private sedan', 'Karla & Bhaja caves', 'Tiger Point viewpoint'] },

  // Rajasthan
  { id: 'jaipur-heritage', region: 'rajasthan', title: 'Jaipur Pink City Heritage', duration: '3 nights', priceINR: 38500, image: '1599661046289-e31897846e41', place: 'Amber Fort, Jaipur',
    summary: 'Amber Fort at opening hour, a block-printing studio in Sanganer and dinner inside Nahargarh’s ramparts.', highlights: ['Haveli hotel', 'Craft studio visit', 'Private historian'] },
  { id: 'udaipur-lakes', region: 'rajasthan', title: 'Udaipur Lakes & Palaces', duration: '4 nights', priceINR: 52000, image: '1568495248636-6432b97bd949', place: 'Lake Pichola, Udaipur',
    summary: 'A lake-view palace room, a private boat on Pichola at dusk and a day trip to the Jain temples of Ranakpur.', highlights: ['Lake-view suite', 'Sunset boat', 'Ranakpur excursion'] },
  { id: 'jaisalmer-camp', region: 'rajasthan', title: 'Jaisalmer Desert Camp', duration: '2 nights', priceINR: 29000, image: '1524492412937-b28074a5d7da', place: 'Thar Desert',
    summary: 'The living fort of Jaisalmer by day, then a luxury tented camp in the dunes with folk musicians after dark.', highlights: ['Luxury tent', 'Camel safari', 'Manganiyar music'] },

  // Kerala
  { id: 'alleppey-houseboat', region: 'kerala', title: 'Alleppey Houseboat Escape', duration: '2 nights', priceINR: 34000, image: '1602216056096-3b40cc0c9944', place: 'Vembanad backwaters',
    summary: 'A private kettuvallam with your own cook drifting the backwaters, with village stops and toddy-shop lunches.', highlights: ['Private houseboat', 'Onboard chef', 'Canoe village tour'] },
  { id: 'munnar-tea', region: 'kerala', title: 'Munnar Tea Hills', duration: '3 nights', priceINR: 31500, image: '1593693397690-362cb9666fc2', place: 'Munnar, Western Ghats',
    summary: 'A planter’s bungalow among the estates, a tasting at a working factory and a dawn walk at Eravikulam.', highlights: ['Planter’s bungalow', 'Tea tasting', 'Nilgiri tahr trail'] },
  { id: 'kochi-fort', region: 'kerala', title: 'Kochi Fort Heritage Walk', duration: 'Full day · 8 hrs', priceINR: 5200, image: '1593693397690-362cb9666fc2', place: 'Fort Kochi',
    summary: 'Chinese fishing nets, the Paradesi Synagogue, spice warehouses of Jew Town and a Kathakali performance.', highlights: ['Walking historian', 'Kathakali seats', 'Spice market lunch'] },

  // Kashmir
  { id: 'dal-houseboat', region: 'kashmir', title: 'Dal Lake Shikara & Houseboat', duration: '3 nights', priceINR: 42000, image: '1595815771614-ade9d652a65d', place: 'Dal Lake, Srinagar',
    summary: 'A carved cedar houseboat on Dal Lake, the floating vegetable market at dawn and the Mughal gardens.', highlights: ['Heritage houseboat', 'Dawn shikara', 'Wazwan dinner'] },
  { id: 'gulmarg-meadows', region: 'kashmir', title: 'Gulmarg Gondola & Meadows', duration: '2 nights', priceINR: 27500, image: '1506905925346-21bda4d32df4', place: 'Gulmarg',
    summary: 'Ride the gondola to Kongdori and Apharwat, then walk the flower meadows or ski, depending on the season.', highlights: ['Gondola phase 1 & 2', 'Mountain lodge', 'Pony trail'] },
  { id: 'pahalgam-valley', region: 'kashmir', title: 'Pahalgam & Betaab Valley', duration: '3 nights', priceINR: 36000, image: '1626621341517-bbf3d9990a23', place: 'Lidder Valley',
    summary: 'Riverside cottages on the Lidder, picnics in Aru and Betaab valleys, and trout fishing with a local ghillie.', highlights: ['Riverside cottage', 'Aru valley picnic', 'Trout fishing'] },

  // Goa
  { id: 'north-goa', region: 'goa', title: 'North Goa Coastline', duration: 'Full day · 8 hrs', priceINR: 4800, image: '1587922546307-776227941871', place: 'Vagator & Chapora',
    summary: 'Chapora Fort, the cliffs at Vagator, Anjuna’s flea market and a long lunch at a family-run shack.', highlights: ['Private SUV', 'Fort & cliffs', 'Beach-shack lunch'] },
  { id: 'old-goa', region: 'goa', title: 'Old Goa Churches & Spice Farm', duration: 'Full day · 8 hrs', priceINR: 5500, image: '1614082242765-7c98ca0f3df3', place: 'Old Goa & Ponda',
    summary: 'Basilica of Bom Jesus, the Latin Quarter of Fontainhas and a Goan thali on a working spice plantation.', highlights: ['UNESCO churches', 'Fontainhas walk', 'Spice farm thali'] },
  { id: 'south-goa-villa', region: 'goa', title: 'South Goa Villa Escape', duration: '3 nights', priceINR: 45000, image: '1512343879784-a960bf40e7f2', place: 'Palolem & Agonda',
    summary: 'A Portuguese-era villa near Agonda, kayaking at Palolem and a sunset cruise looking for dolphins.', highlights: ['Heritage villa', 'Dolphin cruise', 'Private chef night'] },

  // Delhi, Gujarat & Kolkata
  { id: 'delhi-old-new', region: 'heritage', title: 'Delhi: Old & New', duration: 'Full day · 9 hrs', priceINR: 6500, image: '1587474260584-136574528ed5', place: 'Humayun’s Tomb, Delhi',
    summary: 'A rickshaw through Chandni Chowk, Jama Masjid, Humayun’s Tomb and Lutyens’ Delhi before an evening at Nizamuddin.', highlights: ['Cycle rickshaw', 'Food walk', 'Qawwali evening'] },
  { id: 'gujarat-kutch', region: 'heritage', title: 'Ahmedabad & Rann of Kutch', duration: '3 nights', priceINR: 39000, image: '1609766418204-94aae0ecfdfc', place: 'Rann of Kutch',
    summary: 'The heritage walk of Ahmedabad’s pols, Rani ki Vav stepwell and a full-moon night on the white salt desert.', highlights: ['Heritage pol walk', 'Stepwell visit', 'Bhunga stay'] },
  { id: 'kolkata-colonial', region: 'heritage', title: 'Kolkata Colonial & Kumartuli', duration: '2 nights', priceINR: 24000, image: '1558431382-27e303142255', place: 'Victoria Memorial, Kolkata',
    summary: 'Victoria Memorial, the idol-makers of Kumartuli, a Hooghly ferry and a proper Bengali lunch in a north Kolkata home.', highlights: ['Hooghly ferry', 'Kumartuli studios', 'Home-cooked lunch'] },
];

// ---------------------------------------------------------------- Grand Corridor
export const CORRIDOR_STOPS = [
  { id: 'stop-mumbai', code: 'BOM', km: 0, elev: 14, day: 'Days 1–2', title: 'Mumbai & Marine Drive', image: '1570168007204-dfb528c6958f',
    body: 'The coach leaves from the Taj at Colaba after two days in the city: Elephanta by ferry, Kala Ghoda galleries and the Queen’s Necklace lit up from a rooftop.',
    facts: ['Elephanta Caves', 'Art Deco Marine Drive', 'Dinner at Colaba'] },
  { id: 'stop-sahyadri', code: 'PNQ', km: 83, elev: 622, day: 'Day 3', title: 'Sahyadri Hills & Lonavala', image: '1506461883276-594a12b11cf3',
    body: 'Through the Bhor Ghat in low cloud. Lunch at a ridge-top estate, the Karla caves in the afternoon, then on to Pune for the night.',
    facts: ['Bhor Ghat road', 'Karla chaitya', 'Pune old city'] },
  { id: 'stop-jaipur', code: 'JAI', km: 1240, elev: 431, day: 'Days 5–8', title: 'Jaipur & Rajasthan Royal Forts', image: '1599661046289-e31897846e41',
    body: 'Two long driving days north through Gujarat and Udaipur, then four nights in a Jaipur haveli: Amber at opening, Nahargarh at dusk.',
    facts: ['Udaipur overnight', 'Amber & Jaigarh', 'Haveli stay'] },
  { id: 'stop-kashmir', code: 'SXR', km: 2250, day: 'Days 11–14', title: 'Kashmir Valley & Dal Lake', image: '1595815771614-ade9d652a65d', elev: 1585,
    body: 'Over the Banihal tunnel into the valley. The trip ends on a cedar houseboat with a shikara at the steps and the Pir Panjal behind it.',
    facts: ['Banihal crossing', 'Dal Lake houseboat', 'Gulmarg day trip'] },
];

// ---------------------------------------------------------------- Adventures
export const ADVENTURES = [
  { id: 'colaba-speedboat', title: 'Colaba Speed Boat Ride', place: 'Mumbai Harbour', priceINR: 2800, image: '1567899378494-47b22a2ae96a', duration: '45 min',
    body: 'Out from the Gateway at golden hour, past the naval dockyard and Sunk Rock lighthouse, back with the skyline lit.' },
  { id: 'grande-scuba', title: 'Grande Island Scuba Diving', place: 'Grande Island, Goa', priceINR: 4200, image: '1544551763-46a013bb70d5', duration: '½ day',
    body: 'A PADI-led discovery dive at Suzy’s Wreck with no certification needed. Boat, gear and lunch on the island included.' },
  { id: 'solang-paragliding', title: 'Solang Valley Paragliding', place: 'Solang Valley, Manali', priceINR: 3800, image: '1601024445121-e5b82f020549', duration: '15–20 min flight',
    body: 'A tandem flight with a certified pilot over pine slopes and the Beas river, with a GoPro video of the flight.' },
];

// ---------------------------------------------------------------- Concierge
export const CONCIERGE_PILLARS = [
  { id: 'airport', icon: 'PlaneLanding', title: 'Airport meet & greet', body: 'Someone with your name on a board at arrivals in Mumbai or Delhi, a local SIM, and a cold towel in the car.' },
  { id: 'visa', icon: 'FileCheck', title: 'e-Visa guidance', body: 'We check your application before you submit it and tell you which photo, passport scan and return ticket it needs.' },
  { id: 'guides', icon: 'Languages', title: 'Guides in your language', body: 'Licensed guides who speak English, French, Japanese or Spanish, booked for the whole trip or a single day.' },
  { id: 'whatsapp', icon: 'MessageCircle', title: '24/7 WhatsApp support', body: 'One number for the whole trip: +91 88508 42300. A person in Mumbai answers, usually within five minutes.' },
];

export const CONCIERGE_ADDONS = [
  { id: 'meet-greet', label: 'Airport meet & greet', priceINR: 2500, unit: 'per group' },
  { id: 'language-guide', label: 'Language guide (FR / JA / ES)', priceINR: 4000, unit: 'per group' },
  { id: 'visa-check', label: 'e-Visa document check', priceINR: 0, unit: 'included' },
];

/** Festive windows: Diwali season (15 Oct–15 Nov) and year-end (20 Dec–5 Jan). */
export function isFestive(dateStr) {
  if (!dateStr) return false;
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return (m === 10 && day >= 15) || (m === 11 && day <= 15) || (m === 12 && day >= 20) || (m === 1 && day <= 5);
}
