export const adminEconomyFr = {
  title: "Paramètres d'économie",
  subtitle:
    "Remplacez les valeurs d'économie à la volée. Les changements prennent effet après le TTL du cache (60 s par défaut) ou après rafraîchissement.",
  loading: 'Chargement…',
  empty: "Aucun paramètre d'économie trouvé.",
  keys: {
    game_win_coin_reward: {
      name: 'Récompense de victoire',
      description: "Pièces créditées à chaque gagnant à la fin d'une partie.",
    },
    gem_to_coin_rate: {
      name: 'Taux gemmes-pièces',
      description: 'Nombre de pièces obtenues par gemme convertie.',
    },
    referral_reward_coins_per: {
      name: 'Bonus de parrainage',
      description: 'Pièces créditées au parrain pour chaque filleul confirmé.',
    },
    referral_tier_1_bonus_coins: {
      name: 'Bonus palier 1 (3 invités)',
      description:
        'Bonus unique de pièces lorsque le parrain atteint 3 parrainages réussis.',
    },
    referral_tier_2_bonus_coins: {
      name: 'Bonus palier 2 (5 invités)',
      description:
        'Bonus unique de pièces lorsque le parrain atteint 5 parrainages réussis.',
    },
    referral_tier_3_bonus_coins: {
      name: 'Bonus palier 3 (10 invités)',
      description:
        'Bonus unique de pièces lorsque le parrain atteint 10 parrainages réussis.',
    },
    daily_reward_day_1: {
      name: 'Récompense quotidienne - Jour 1',
      description: 'Pièces attribuées le premier jour de la série de 7 jours.',
    },
    daily_reward_day_2: {
      name: 'Récompense quotidienne - Jour 2',
      description: 'Pièces attribuées le deuxième jour de la série de 7 jours.',
    },
    daily_reward_day_3: {
      name: 'Récompense quotidienne - Jour 3',
      description:
        'Pièces attribuées le troisième jour de la série de 7 jours.',
    },
    daily_reward_day_4: {
      name: 'Récompense quotidienne - Jour 4',
      description:
        'Pièces attribuées le quatrième jour de la série de 7 jours.',
    },
    daily_reward_day_5: {
      name: 'Récompense quotidienne - Jour 5',
      description:
        'Pièces attribuées le cinquième jour de la série de 7 jours.',
    },
    daily_reward_day_6: {
      name: 'Récompense quotidienne - Jour 6',
      description: 'Pièces attribuées le sixième jour de la série de 7 jours.',
    },
    daily_reward_day_7: {
      name: 'Récompense quotidienne - Jour 7',
      description: 'Pièces attribuées le septième jour de la série de 7 jours.',
    },
    daily_reward_day_7_bonus_gems: {
      name: 'Récompense quotidienne - Bonus de gemmes Jour 7',
      description:
        'Gemmes attribuées en plus des pièces au Jour 7 de la série.',
    },
    shop_allow_gems: {
      name: 'Boutique : autoriser les gemmes',
      description: "Autoriser l'utilisation des gemmes dans la boutique.",
    },
    shop_allow_arcadeum: {
      name: 'Boutique : autoriser Arcadeum',
      description: "Autoriser l'utilisation d'Arcadeum dans la boutique.",
    },
    gems_allow_arcadeum: {
      name: 'Gemmes : autoriser Arcadeum',
      description: 'Autoriser la conversion des gemmes en Arcadeum.',
    },
    gem_to_usd_rate: {
      name: 'Taux gemmes-USD',
      description: "Taux de conversion d'une gemme en dollars américains.",
    },
    arcadeum_discount_percent: {
      name: 'Réduction Arcadeum (%)',
      description: "Pourcentage de réduction lors de l'achat avec Arcadeum.",
    },
    geo_block_enabled: {
      name: 'Blocage géographique',
      description: "Activer le blocage d'accès par géolocalisation.",
    },
    vpn_detection_enabled: {
      name: 'Détection VPN',
      description: 'Activer la détection et le blocage des connexions VPN.',
    },
    sanctions_block_enabled: {
      name: 'Blocage lié aux sanctions',
      description:
        'Bloquer les paiements en argent réel et en ARC depuis les juridictions sous sanctions globales (liste définie par SANCTIONED_COUNTRIES / SANCTIONED_REGIONS).',
    },
    geo_block_fail_closed: {
      name: 'Géoblocage strict',
      description:
        'Refuser les paiements si la localisation ne peut pas être déterminée. Désactivé : les paiements sont autorisés si la vérification échoue.',
    },
    gem_to_coin_conversion_enabled: {
      name: 'Conversion des gemmes en pièces',
      description:
        'Autoriser les joueurs à convertir des gemmes achetées en pièces.',
    },
    paid_tournament_entry_enabled: {
      name: 'Inscription payante aux tournois',
      description:
        "Autoriser les tournois avec frais d'inscription. Les blocages par région utilisent PAID_TOURNAMENT_BLOCKED_COUNTRIES.",
    },
    signup_reward_coins: {
      name: "Récompense d'inscription : pièces",
      description:
        'Nombre de pièces attribuées à un nouvel utilisateur lors de son inscription.',
    },
    signup_reward_gems: {
      name: "Récompense d'inscription : gemmes",
      description:
        'Nombre de gemmes attribuées à un nouvel utilisateur lors de son inscription.',
    },
    social_reward_gems: {
      name: 'Récompense abonnement réseaux : gemmes',
      description:
        'Nombre de gemmes attribuées par abonnement/suivi à chaque réseau social.',
    },
    challenge_inviter_reward_coins: {
      name: "Récompense de défi d'ami - pièces",
      description:
        "Pièces gagnées une seule fois par l'invitant quand un ami termine une partie via son lien. Comptes inscrits uniquement. 0 désactive.",
    },
    challenge_inviter_daily_cap_coins: {
      name: "Récompense de défi d'ami - plafond quotidien",
      description:
        "Maximum de pièces de défi qu'un joueur peut gagner par jour UTC.",
    },
  },
  table: {
    key: 'Paramètre',
    current: 'Valeur actuelle',
    default: 'Défaut',
    source: 'Source',
    lastChanged: 'Dernière modification',
    actions: 'Actions',
  },
  sources: {
    override: 'Remplacement admin',
    env: "Variable d'environnement",
    default: 'Valeur par défaut',
  },
  buttons: {
    edit: 'Modifier',
    reset: 'Réinitialiser',
    history: 'Historique',
    refreshCache: 'Rafraîchir le cache',
  },
  editDialog: {
    title: 'Modifier {{key}}',
    currentLabel: 'Actuel',
    newValueLabel: 'Nouvelle valeur',
    save: 'Enregistrer',
    cancel: 'Annuler',
    reset: 'Réinitialiser',
    enable: 'Activer',
    disable: 'Désactiver',
  },
  auditDrawer: {
    title: 'Historique de {{key}}',
    empty: "Aucun changement pour l'instant.",
    from: 'De',
    to: 'À',
    changedBy: '{{name}}',
    changedAt: '{{date}}',
  },
  errors: {
    invalidValue:
      'La valeur doit être un entier non négatif inférieur à 1 000 000.',
    keyNotFound: 'Paramètre inconnu.',
    forbidden: "Vous n'avez pas la permission.",
    generic: 'Impossible de sauvegarder. Veuillez réessayer.',
  },
  toasts: {
    saved: 'Enregistré {{key}} = {{value}}.',
    reset: 'Réinitialisé {{key}} à la valeur par défaut.',
    cacheCleared: 'Cache vidé sur cette instance.',
  },
};
