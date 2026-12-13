/* Everything the demo shows: copy, products and past orders.
   Product names, prices, reviews and facts come from altitude-sports.com.
   Order numbers and dates are made up. */
const DATA = {
  shopper: 'Camille',
  notInDemo: 'Sorry this feature is not included in the demo!',

  announcements: [
    'Get it in time for the holidays - See details >',
    'Early Boxing Day Deals 🎁 Get first picks on sale items.',
    'Giving pays off: Get a $20 credit when you buy a $100 gift card.',
  ],

  nav: ['Early Boxing Day Deals', 'New In', 'Women', 'Men', 'Kids', 'Activities', 'Brands', 'Explore', 'Gift Card'],

  footer: [
    ['Help Center', ['Shipping', 'Returns', 'Best Price Guarantee', 'Warranty', 'Marketplace', 'Book an appointment', 'Contact Us', 'See all FAQ']],
    ['Offers', ['NEW - Digital Gift Card', 'Become a Member', 'Save up to 20% off Your First Order', 'Offers & Coupons', 'Bundles', 'Past-season deals on The Last Hunt ⤤', 'Student Discount', 'Military & Healthcare Workers Discount', 'Corporate Group Sales']],
    ['About Us', ['Our Story', 'Impact Report', 'Advertise With Us', 'Careers', 'Ambassador Program', 'Newsletter']],
    ['Partner Sites', ['The Last Hunt', 'Vallier']],
  ],

  activities: [
    { label: 'Hiking', img: 'a-hiking', works: true },
    { label: 'Camping', img: 'a-camping' },
    { label: 'Skiing & Snowboarding', img: 'a-skiing' },
    { label: 'Running', img: 'a-running' },
    { label: 'Cycling', img: 'a-cycling' },
    { label: 'Travel', img: 'a-travel' },
  ],

  /* Trip form: the answers it opens with, as in Figma */
  defaultTrip: {
    destination: 'Mont-Tremblant, QC',
    season: 'Fall',
    length: '2–3 days',
    weather: ['Mild', 'Rainy', 'Windy'],
    sleeping: 'Indoors',
  },
  tripOptions: {
    season: ['Spring', 'Summer', 'Fall', 'Winter'],
    length: ['Day trip', '2–3 days', '4 days or more'],
    temperature: ['Cold', 'Cool', 'Mild', 'Warm', 'Hot'],
    conditions: ['Sunny', 'Humid', 'Rainy', 'Windy', 'Snowy', 'Icy'],
    sleeping: ['Indoors', 'In a tent'],
  },

  essentials: [
    { id: 'boots', name: 'Hiking boots', desc: 'Waterproof, with grip for wet rock and roots.', plural: true },
    { id: 'jacket', name: 'Waterproof jacket' },
    { id: 'fleece', name: 'Fleece or insulated layer', desc: 'For cool mornings and rest stops.' },
    { id: 'socks', name: 'Hiking socks', desc: 'Merino wool dries fast. Pack two pairs.', plural: true },
    { id: 'daypack', name: 'Daypack', desc: '20 to 30 L holds a day of gear.' },
    { id: 'bottle', name: 'Water bottle', desc: 'Bring at least 1 L each.' },
  ],
  niceToHave: [
    { name: 'Trekking poles', desc: 'Easier on your knees on the way down.' },
    { name: 'Pack cover', desc: 'Keeps your gear dry in heavy rain.' },
  ],

  /* "Fill from past orders" and Order History both read from here,
     so the two can never disagree. `item` is the essential it ticks. */
  orders: [
    {
      number: '20481736', date: 'September 12, 2026',
      item: 'boots', brand: 'KEEN', name: 'Targhee IV (Mid) Waterproof Hiking Boots – Women’s',
      detail: 'Brindle / Nostalgia Rose, size 8', price: 229.99, img: 'keen-targhee.jpg',
    },
    {
      number: '19920583', date: 'May 3, 2026',
      item: 'socks', brand: 'SMARTWOOL', name: 'Hike Targeted Cushion Mid Crew Socks – Women’s',
      detail: 'Light Gray, size M', price: 28.99, img: 'smartwool-hike.jpg',
    },
  ],

  /* Preferences drawer */
  savedPrefs: { size: 'S', colours: ['Black', 'Blue'], budget: [150, 300], mustHaves: ['Underarm vents', 'Adjustable hood'] },
  emptyPrefs: { size: null, colours: [], budget: [75, 375], mustHaves: [] },
  prefOptions: {
    size: ['XS', 'S', 'M', 'L', 'XL'],
    colours: ['Black', 'Blue', 'Green', 'Grey', 'Red', 'Yellow'],
    mustHaves: ['Underarm vents', 'Adjustable hood', 'Packs small', 'Stretch', 'Adjustable cuffs'],
    budget: { min: 75, max: 375, step: 5 },
  },

  picks: {
    saved: ['rab-downpour', 'hh-loke', 'bd-fineline'],
    filtered: ['or-stratoburst', 'rab-mountain', 'rains'],
  },
  checklistNote: 'these six essentials are the same whatever you answer about your trip. The real product would choose items that suit it.',
  picksNote: 'these picks are the same whichever filters you choose. The real product would show items that match your criteria.',

  jackets: {
    'rab-downpour': {
      brand: 'RAB', name: 'Downpour Jacket – Women’s', price: 189.99, reviews: 12, img: 'rab-downpour.png',
      tag: 'Best for this trip',
      fits: 'Underarm vents and a two-way hood for wet, windy climbs.', mind: 'Only comes in black.',
      colour: 'Black', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      gallery: ['rab-downpour.png', 'rab-downpour-back.png', 'rab-downpour-detail.png'], detailAt: '63.4%',
      reason: 'Underarm vents and a two-way hood',
      description: [
        'A waterproof jacket for hiking and hill walking, made with 2.5-layer Pertex Shield that feels soft against the skin. Two zipped underarm vents let heat out on the climbs.',
      ],
      features: ['Regular fit', 'Hood adjusts two ways and has a stiffened peak', 'Storm guards inside and outside the front zip', 'Two zipped hand pockets', 'Long cuffs that close with hook and loop', 'Hem adjusts with one hand'],
      specs: [['Hood', 'Yes'], ['Breathable', 'Yes'], ['Insulation type', 'None'], ['Weather proofing', 'Water resistant, waterproof, wind resistant'], ['Waterproof rating', '20,000 mm'], ['Fabric', '100% recycled polyester']],
    },
    'hh-loke': {
      brand: 'HELLY HANSEN', name: 'Loke Jacket 2.0 – Women’s', price: 159.99, reviews: 15, img: 'hh-loke.png',
      tag: 'Size S sold out', soldOut: true,
      fits: 'Lowest price of the three, and it packs away small.', mind: 'Your size is sold out right now.',
    },
    'bd-fineline': {
      brand: 'BLACK DIAMOND', name: 'Fineline Stretch Rainshell – Women’s', price: 219.95, reviews: 122, img: 'bd-fineline.png',
      tag: 'Most reviewed',
      fits: 'Stretch fabric, in blue and green.', mind: 'About C$ 30 more than the Rab.',
    },
    'or-stratoburst': {
      brand: 'OUTDOOR RESEARCH', name: 'Stratoburst Stretch Rain Jacket – Women’s', price: 214.95, reviews: 26, img: 'or-stratoburst.jpg',
      tag: 'Best for this trip',
      fits: 'Stretch fabric, large underarm vents and fully taped seams.', mind: 'About C$ 75 more than the Rains.',
      colour: 'Black', sizes: ['XS', 'S', 'M', 'L', 'XL'],
      gallery: ['or-stratoburst.jpg', 'or-stratoburst-back.jpg', 'or-stratoburst-detail.jpg'], detailAt: '30%',
      reason: 'Stretch fabric, large underarm vents and taped seams',
      description: [
        'A stretchy rain jacket that keeps out water and wind and still breathes on the climbs. It weighs 241 g and folds into its own pocket when the rain stops.',
      ],
      features: ['Fully taped seams', 'Adjustable hood', 'Large zipped underarm vents', 'Water-resistant AquaGuard zip', 'Packs into its own pocket'],
      specs: [['Hood', 'Yes'], ['Breathable', 'Yes'], ['Weather proofing', 'Waterproof, windproof'], ['Fabric', 'Ventia 2.5-layer, 100% recycled polyester'], ['Water repellent', 'PFAS-free'], ['Weight', '241 g']],
    },
    'rab-mountain': {
      brand: 'RAB', name: 'Downpour Mountain Jacket – Women’s', price: 249.99, reviews: 37, img: 'rab-mountain.jpg',
      tag: 'Highest rated',
      fits: 'Underarm vents, plus a hood and cuffs you can adjust.', mind: 'Only comes in blue, and size S isn’t available.',
    },
    'rains': {
      brand: 'RAINS', name: 'Waterproof Jacket – Unisex', price: 139.99, reviews: 67, img: 'rains-jacket.jpg',
      tag: 'Lowest price',
      fits: 'Lowest price of the three, with welded seams and an adjustable hood.', mind: 'Runs slightly large.',
    },
  },

  /* Homepage, as in Figma. None of these lead anywhere in the demo. */
  selection: [
    { brand: 'RAB', name: 'Neutrino Pro Down Jacket - Men’s', price: 574.99, reviews: 33, isNew: true, img: 'p-rab-neutrino', thumbs: ['p-rab-neutrino', 'p-rab-neutrino-t1', 'p-rab-neutrino-t2', 'p-rab-neutrino-t3'], more: '+1' },
    { brand: 'AUCLAIR', name: 'Outseam Mittens - Unisex', price: 149.99, reviews: 69, img: 'p-auclair', thumbs: ['p-auclair', 'p-auclair-t1'] },
    { brand: 'BAFFIN', name: 'Summit Boots - Men’s', price: 269.99, reviews: 69, img: 'p-baffin', thumbs: ['p-baffin'] },
    { brand: 'DL1961', name: 'Russell Slim Straight Jeans - Men’s', price: 234.99, img: 'p-dl1961', thumbs: ['p-dl1961'] },
    { brand: 'BARBOUR', name: 'Barbour x A.P.C. Spey Waxed Jacket - Women’s', price: 959.99, isNew: true, img: 'p-barbour', thumbs: ['p-barbour', 'p-barbour-t1'] },
  ],
  topPicks: [
    { brand: 'SOIA AND KYO', name: 'Everly Down Jacket - Women’s', price: 451.49, was: 644.99, off: '-30%', reviews: 43, img: 'p-soia', thumbs: ['p-soia'] },
    { brand: 'KANUK', name: 'Lanoraie Long Down Coat - Women’s', price: 889.99, img: 'p-kanuk', thumbs: ['p-kanuk', 'p-kanuk-t1'] },
    { brand: 'COLUMBIA', name: 'Alpine Echo Insulated Jacket - Women’s', price: 188.99, was: 269.99, off: '-30%', reviews: 1, img: 'p-columbia', thumbs: ['p-columbia'] },
    { brand: 'DEUX PAR DEUX', name: 'Two Piece Play Snowsuit - Big Boy', price: 248.99, img: 'p-deux', thumbs: ['p-deux'] },
    { brand: 'HELLY HANSEN', name: 'Alpha Lifaloft Jacket - Men’s', price: 679.99, reviews: 38, img: 'p-lifaloft', thumbs: ['p-lifaloft', 'p-lifaloft-t1', 'p-lifaloft-t2'] },
  ],
  categories: [['Canadian Brands', 'c-canadian'], ['Jackets & Vests', 'c-jackets'], ['Footwear', 'c-footwear'], ['Socks', 'c-socks'], ['Pants', 'c-pants']],
  brands: [['Vallier', 'b-vallier'], ['The North Face', 'b-tnf'], ['Smartwool', 'b-smartwool'], ['Kombi', 'b-kombi']],
  services: [['s-shipping', 'Free shipping', 'over $74'], ['s-returns', 'Fast & simple returns', 'including discounted items'], ['s-price', 'Best price guarantee', 'or we’ll price match'], ['s-member', 'Become a Member', 'for $34.99']],
  categoryPills: ['Parkas and Winter Jackets', 'Boots', 'Insulated Snow Pants', 'Fleeces', 'Running', 'Hoodies and Sweatshirts', 'Hiking Boots', 'Merino Wool Clothing', 'Camping and Hiking Clothing', 'Headwear and Neckwear', 'Gloves and Mittens', 'Lifestyle', 'Base Layers', 'Helmets', 'Cycling'],

  accountMenu: [
    ['Dashboard', 'dashboard'], ['Order History', 'orders', '#/orders'], ['My Lists', 'bookmark', '#/lists'],
    ['Credits & Balance', 'credits'], ['Address', 'address'], ['Account Settings', 'settings'],
  ],
  accountHelp: [['Shipping', 'truck-22'], ['Guarantee', 'thumb-22'], ['Returns', 'box-22'], ['FAQ', 'help-22']],
};
