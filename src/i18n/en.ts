/** English UI strings: the source of truth. fr.ts must define every key. */
export const en = {
  'app.name': 'Gambia Companion',
  'app.tagline': 'Your offline guide to The Gambia',

  'nav.home': 'Home',
  'nav.explore': 'Explore',
  'nav.practical': 'Practical',
  'nav.phrases': 'Phrases',
  'nav.saved': 'Saved',
  'nav.settings': 'Settings',
  'nav.back': 'Back',

  'home.preview': 'Early preview. Content is being checked on the ground in January 2027.',
  'home.quick': 'Start here',
  'home.featured': 'Worth your time',
  'home.seeAll': 'See all places',
  'home.prices': 'Prices',
  'home.read': 'Read',

  'explore.title': 'Explore',
  'explore.search': 'Search places',
  'explore.allCategories': 'All',
  'explore.allAreas': 'All areas',
  'explore.area': 'Area',
  'explore.none': 'No places match. Try clearing the filters.',
  'explore.count': '{n} places',

  'category.beach': 'Beaches',
  'category.nature': 'Nature',
  'category.wildlife': 'Wildlife',
  'category.culture': 'Culture',
  'category.history': 'History',
  'category.food': 'Food',
  'category.nightlife': 'Nightlife',
  'category.market': 'Markets',
  'category.excursion': 'Trips',

  'country.SN': 'Senegal',

  'place.tips': 'Tips',
  'place.cost': 'Typical cost',
  'place.bestTime': 'Best time',
  'place.gettingThere': 'Getting there',
  'place.toConfirm': 'To be confirmed',
  'place.openMaps': 'Open in Maps',
  'place.save': 'Save',
  'place.saved': 'Saved',
  'place.notFound': "We couldn't find that place.",

  'status.draft': 'Not yet verified',
  'status.verified': 'Last checked {date}',

  'practical.title': 'Practical',
  'practical.intro': 'The things big travel apps skip.',
  'practical.notFound': "We couldn't find that guide.",

  'prices.title': 'What things cost',
  'prices.intro': 'Typical prices, so you know what fair looks like. Always agree on a price first.',
  'prices.tbc': 'To be checked',
  'prices.cat.transport': 'Transport',
  'prices.cat.excursions': 'Trips & guides',
  'prices.cat.food-drink': 'Food & drink',
  'prices.cat.shopping': 'Shopping',
  'prices.cat.connectivity': 'Phone & data',
  'prices.cat.other': 'Other',

  'phrases.title': 'Phrases',
  'phrases.intro': 'A few words go a long way. Greetings especially.',
  'phrases.mandinka': 'Mandinka',
  'phrases.wolof': 'Wolof',
  'phrases.unknown': '—',
  'phrases.note': 'Spellings vary. These are being checked with Gambian speakers.',
  'phrases.cat.greetings': 'Greetings',
  'phrases.cat.courtesy': 'Courtesy',
  'phrases.cat.shopping': 'Shopping',
  'phrases.cat.getting-around': 'Getting around',
  'phrases.cat.emergency': 'Emergency',

  'saved.title': 'Saved',
  'saved.empty': 'Places you save show up here, even offline.',
  'saved.browse': 'Browse places',

  'settings.title': 'Settings',
  'settings.language': 'Language',
  'settings.about': 'About',
  'settings.aboutText':
    'A free, independent travel companion for The Gambia, with Senegal side-trips. Everything works offline once loaded. No account, no tracking.',
  'settings.version': 'Content version {date}',
  'settings.offlineReady': 'Ready to use offline',
} as const;

export type MessageKey = keyof typeof en;
