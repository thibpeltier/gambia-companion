import type { MessageKey } from './en';

/** French UI strings. TypeScript fails the build if a key is missing. */
export const fr: Record<MessageKey, string> = {
  'app.name': 'Gambia Companion',
  'app.tagline': 'Votre guide hors ligne de la Gambie',

  'nav.home': 'Accueil',
  'nav.explore': 'Explorer',
  'nav.practical': 'Pratique',
  'nav.phrases': 'Phrases',
  'nav.saved': 'Favoris',
  'nav.settings': 'Réglages',
  'nav.back': 'Retour',

  'home.preview': 'Version préliminaire. Les contenus sont vérifiés sur place en janvier 2027.',
  'home.quick': 'Pour commencer',
  'home.featured': 'À ne pas manquer',
  'home.seeAll': 'Voir tous les lieux',
  'home.prices': 'Prix',
  'home.read': 'Lire',

  'explore.title': 'Explorer',
  'explore.search': 'Rechercher un lieu',
  'explore.allCategories': 'Tout',
  'explore.allAreas': 'Toutes les zones',
  'explore.area': 'Zone',
  'explore.none': 'Aucun lieu ne correspond. Essayez d’enlever les filtres.',
  'explore.count': '{n} lieux',

  'category.beach': 'Plages',
  'category.nature': 'Nature',
  'category.wildlife': 'Faune',
  'category.culture': 'Culture',
  'category.history': 'Histoire',
  'category.food': 'Cuisine',
  'category.nightlife': 'Sorties',
  'category.market': 'Marchés',
  'category.excursion': 'Excursions',

  'country.SN': 'Sénégal',

  'place.tips': 'Conseils',
  'place.cost': 'Prix habituel',
  'place.bestTime': 'Meilleur moment',
  'place.gettingThere': 'Y aller',
  'place.toConfirm': 'À confirmer',
  'place.openMaps': 'Ouvrir dans Plans',
  'place.save': 'Enregistrer',
  'place.saved': 'Enregistré',
  'place.notFound': 'Lieu introuvable.',

  'status.draft': 'Pas encore vérifié',
  'status.verified': 'Vérifié le {date}',

  'practical.title': 'Pratique',
  'practical.intro': 'Ce que les grandes applis de voyage oublient.',
  'practical.notFound': 'Guide introuvable.',

  'prices.title': 'Combien ça coûte',
  'prices.intro': 'Les prix habituels, pour savoir ce qui est juste. Convenez toujours du prix avant.',
  'prices.tbc': 'À vérifier',
  'prices.cat.transport': 'Transports',
  'prices.cat.excursions': 'Excursions et guides',
  'prices.cat.food-drink': 'Manger et boire',
  'prices.cat.shopping': 'Achats',
  'prices.cat.connectivity': 'Téléphone et données',
  'prices.cat.other': 'Autres',

  'phrases.title': 'Phrases',
  'phrases.intro': 'Quelques mots font toute la différence, surtout les salutations.',
  'phrases.mandinka': 'Mandinka',
  'phrases.wolof': 'Wolof',
  'phrases.unknown': '—',
  'phrases.note': 'L’orthographe varie. Ces phrases sont en cours de vérification auprès de locuteurs gambiens.',
  'phrases.cat.greetings': 'Salutations',
  'phrases.cat.courtesy': 'Politesse',
  'phrases.cat.shopping': 'Achats',
  'phrases.cat.getting-around': 'Se déplacer',
  'phrases.cat.emergency': 'Urgence',

  'saved.title': 'Favoris',
  'saved.empty': 'Les lieux enregistrés apparaissent ici, même hors ligne.',
  'saved.browse': 'Parcourir les lieux',

  'settings.title': 'Réglages',
  'settings.language': 'Langue',
  'settings.about': 'À propos',
  'settings.aboutText':
    'Un compagnon de voyage gratuit et indépendant pour la Gambie, avec des escapades au Sénégal. Tout fonctionne hors ligne une fois chargé. Sans compte, sans pistage.',
  'settings.version': 'Contenu du {date}',
  'settings.offlineReady': 'Prêt à fonctionner hors ligne',
};
