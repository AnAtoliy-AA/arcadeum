import type { CookieConsentI18n, CookiePolicyI18n } from './en';

export const cookieConsentFr: CookieConsentI18n = {
  banner: {
    ariaLabel: 'Consentement aux cookies',
    title: 'Vos choix de confidentialité',
    description:
      'Nous utilisons des cookies strictement nécessaires au fonctionnement d’Arcadeum. Avec votre accord, nous utilisons aussi des cookies optionnels et un stockage similaire pour mémoriser vos préférences et mesurer l’utilisation du site. Vous pouvez modifier votre choix à tout moment via « Paramètres des cookies » en bas de page.',
    descriptionOptOut:
      'Nous utilisons des cookies strictement nécessaires au fonctionnement d’Arcadeum et une mesure d’audience respectueuse de la vie privée pour l’améliorer. Vous pouvez désactiver la mesure d’audience maintenant ou à tout moment via « Paramètres des cookies » en bas de page.',
    gpcNotice:
      'Votre navigateur a envoyé un signal Global Privacy Control. Nous le traitons comme un refus de la mesure d’audience et de toute vente ou partage de vos données.',
    acceptAll: 'Tout accepter',
    rejectAll: 'Tout refuser',
    customize: 'Personnaliser',
    policyLink: 'Politique de cookies',
  },
  dialog: {
    title: 'Paramètres des cookies',
    intro:
      'Choisissez les cookies et le stockage optionnels que nous pouvons utiliser. Les éléments strictement nécessaires restent toujours actifs, car le site ne fonctionne pas sans eux.',
    save: 'Enregistrer mes choix',
    acceptAll: 'Tout accepter',
    rejectAll: 'Tout refuser',
    close: 'Fermer',
    alwaysOn: 'Toujours actif',
    on: 'OUI',
    off: 'NON',
    gpcLocked: 'Désactivé par votre signal Global Privacy Control.',
    lastSaved: 'Enregistré le : {{date}}',
    policyLink: 'Voir tous les cookies dans la Politique de cookies',
  },
  categories: {
    necessary: {
      title: 'Strictement nécessaires',
      description:
        'Connexion, sécurité, jeu en invité, parties sauvegardées, langue et thème, et mémorisation de ce choix.',
    },
    preferences: {
      title: 'Préférences',
      description:
        'Mémorisent la mise en page et l’affichage, les annonces fermées et les tutoriels vus. En cas de refus, ils sont effacés à la fin de chaque visite.',
    },
    analytics: {
      title: 'Mesure d’audience',
      description:
        'Nous aident à comprendre quels jeux et pages sont utilisés afin de les améliorer. Comprend PostHog, Plausible, Vercel Web Analytics et Speed Insights, selon la configuration.',
    },
    marketing: {
      title: 'Marketing',
      description:
        'Balises publicitaires ou de réseaux sociaux qui mesurent les campagnes ou personnalisent les annonces. Arcadeum n’en utilise aucune aujourd’hui et vous demandera avant d’en ajouter.',
    },
  },
  footerLink: 'Paramètres des cookies',
  table: {
    caption: 'Cookies et stockage utilisés',
    name: 'Nom',
    purpose: 'Finalité',
    category: 'Catégorie',
    type: 'Type',
    duration: 'Durée',
    party: 'Origine',
    provider: 'Fournisseur',
    first: 'Interne',
    third: 'Tiers',
    session: 'Session',
    persistent: 'Jusqu’à suppression',
    days: '{{count}} jours',
    minutes: '{{count}} minutes',
    conditional:
      'Uniquement si ce fournisseur de mesure d’audience est activé.',
    noMarketing: 'Il n’y a actuellement aucun cookie ni balise marketing.',
    manage: 'Modifier les paramètres des cookies',
    kinds: {
      cookie: 'Cookie',
      localStorage: 'Stockage local',
      sessionStorage: 'Stockage de session',
      cacheStorage: 'Stockage en cache',
      none: 'Rien n’est stocké (sans cookie)',
    },
  },
  inventory: {
    consent: 'Enregistre vos choix de cookies, leur version et leur date.',
    privacySignals:
      'Mémorise votre pays et votre signal Global Privacy Control pendant la visite pour appliquer les bonnes règles.',
    authAccess: 'Vous garde connecté en toute sécurité (chiffré, HTTP-only).',
    authRefresh:
      'Renouvelle votre connexion sans redemander le mot de passe (chiffré, HTTP-only).',
    sessionTokens: 'Synchronise votre session entre les onglets ouverts.',
    sessionTab:
      'Coordonne la connexion entre onglets et protège la connexion via les réseaux sociaux.',
    guestId:
      'Permet de jouer en invité et de garder votre progression sans compte.',
    guestIdStorage: 'Copie dans le navigateur de votre identifiant invité.',
    languageTheme: 'Mémorise la langue et le thème choisis.',
    settings: 'Mémorise les réglages de son, musique, accessibilité et thème.',
    gameProgress:
      'Enregistre votre progression, vos scores, séries et résultats de problèmes sur cet appareil.',
    paymentNote:
      'Conserve la note saisie pendant la finalisation d’un paiement.',
    offlineGames: 'Stocke les jeux téléchargés pour jouer hors ligne.',
    plausibleOptOut:
      'Indique à Plausible de ne pas compter vos visites après un refus de la mesure d’audience.',
    dismissedNotices: 'Mémorise les annonces fermées.',
    dismissedNoticesStorage:
      'Mémorise les invites fermées, les tutoriels vus et le dernier niveau vu.',
    uiLayout: 'Mémorise la position du chat, du lecteur et du compagnon.',
    chessDisplay: 'Mémorise votre échiquier, vos pièces, sons et coordonnées.',
    attribution:
      'Enregistre la campagne ou le lien d’invitation qui vous a amené, pour mesurer notre communication.',
    posthogCookie:
      'Mesure d’audience PostHog : un identifiant aléatoire pour compter visites et sessions.',
    posthogStorage:
      'Mesure d’audience PostHog : données de session et de réglages.',
    plausible:
      'Statistiques agrégées de pages vues sans cookie. Aucun identifiant n’est stocké.',
    vercelAnalytics:
      'Statistiques agrégées de visites et de performance fournies par notre hébergeur, sans cookie.',
  },
};

export const cookiePolicyFr: CookiePolicyI18n = {
  title: 'Politique de cookies',
  lastUpdated: 'Dernière mise à jour : 29 novembre 2026',
  badge: 'Confiance et transparence',
  intro:
    'Comment Arcadeum utilise les cookies et le stockage similaire, pourquoi, pour combien de temps et comment vous gardez le contrôle.',
  tocTitle: 'Sur cette page',
  links: {
    terms: 'Conditions d’utilisation',
    privacy: 'Politique de confidentialité',
    contact: 'Contacter le support',
  },
  sections: {
    whatAreCookies: {
      title: 'Qu’est-ce qu’un cookie ?',
      content:
        'Les cookies sont de petits fichiers texte qu’un site enregistre dans votre navigateur. Des technologies similaires comme le stockage local, le stockage de session et le cache fonctionnent de la même façon. Cette politique les couvre toutes.',
    },
    howWeUse: {
      title: 'Notre utilisation',
      intro: 'Tout ce que nous stockons relève de l’une de quatre catégories :',
      items: [
        'Strictement nécessaires : connexion, sécurité, jeu en invité, parties sauvegardées, langue et thème, et votre choix de cookies. Toujours actifs.',
        'Préférences : mise en page et affichage, annonces fermées et tutoriels vus. Optionnels.',
        'Mesure d’audience : comprendre l’utilisation du site pour l’améliorer. Optionnels.',
        'Marketing : balises publicitaires ou de réseaux sociaux. Nous n’en utilisons aucune aujourd’hui.',
      ],
    },
    yourChoice: {
      title: 'Votre choix',
      content:
        'Lors de votre première visite, un bandeau vous permet de tout accepter, tout refuser ou personnaliser les catégories, avec la même visibilité. Dans l’UE, l’EEE, au Royaume-Uni, en Suisse, au Brésil et dans les autres régions exigeant un consentement préalable (ainsi que lorsque votre région est inconnue), rien d’optionnel ne fonctionne sans votre accord. Ailleurs, une mesure d’audience respectueuse de la vie privée peut fonctionner jusqu’à votre opposition.',
    },
    gpc: {
      title: 'Global Privacy Control',
      content:
        'Si votre navigateur envoie un signal Global Privacy Control (GPC), nous le traitons comme un refus de la mesure d’audience et de toute vente ou partage de données personnelles, comme l’exigent la Californie et d’autres États américains. Nous ne vendons pas vos données personnelles.',
    },
    thirdParty: {
      title: 'Services tiers',
      content:
        'Selon la configuration, nous utilisons un seul fournisseur de mesure d’audience : PostHog (cloud UE par défaut, avec cookies), Plausible (sans cookie) ou Vercel Web Analytics et Speed Insights (sans cookie). Tous attendent votre consentement. Nous n’utilisons aucun pixel publicitaire ou de réseau social.',
    },
    managing: {
      title: 'Changer d’avis',
      content:
        'Utilisez « Paramètres des cookies » en bas de page ou le bouton ci-dessous à tout moment. Lorsque vous refusez une catégorie, nous supprimons ses cookies et son stockage. Vous pouvez aussi supprimer les cookies dans votre navigateur ; les éléments strictement nécessaires seront recréés au besoin.',
    },
    contact: {
      title: 'Des questions ?',
      content:
        'Pour toute question sur les cookies ou votre vie privée, contactez-nous via la page d’assistance.',
    },
  },
};
