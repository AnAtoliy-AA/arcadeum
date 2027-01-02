export const frMessages = {
  tower_defense_v1: {
    name: 'Tower Defense',
    description:
      'Tower defense coopératif au tour par tour : construisez, améliorez et tenez bon face à chaque vague',
    summary:
      'Faites équipe, placez des tours le long du chemin ennemi et survivez à toutes les vagues avant que la base ne tombe.',
    variants: {
      quick: { name: 'Rapide', description: '6 vagues' },
      classic: { name: 'Classique', description: '12 vagues' },
      marathon: { name: 'Marathon', description: '20 vagues' },
      endless: { name: 'Sans fin', description: "Jusqu'à la chute de la base" },
    },
    landing: {
      meta: {
        title: 'Tower Defense - Jeu de stratégie coopératif gratuit | Arcadeum',
        description:
          'Jouez gratuitement à Tower Defense en ligne sur Arcadeum. Construisez et améliorez des tours, jouez avec des amis ou des bots et survivez à toutes les vagues. 1 à 4 joueurs, sans téléchargement.',
        keywords:
          'tower defense, jeu de stratégie, coopératif, multijoueur, en ligne, gratuit, tour par tour, vagues',
      },
      hero: {
        title: 'Tower Defense',
        subtitle:
          "Construisez des tours, améliorez votre défense et protégez la base vague après vague d'ennemis.",
        ctaQuickplay: "Jouer contre l'IA",
        ctaQuickplayError: 'Échec de la création de la partie',
        createRoom: 'Créer un salon',
        browseRooms: 'Parcourir les salons',
      },
      highlights: {
        players: {
          title: '1 à 4 joueurs',
          body: 'Défendez seul ou faites équipe avec des amis et des bots',
        },
        towers: {
          title: '5 types de tours',
          body: "Tours flèche, canon, givre, sniper et tesla avec trois niveaux d'amélioration",
        },
        waves: {
          title: 'Vagues croissantes',
          body: 'Coureurs, tanks et boss mettent votre défense à l’épreuve à chaque tour',
        },
        coop: {
          title: 'Stratégie coopérative',
          body: 'Partagez une base, dépensez votre propre or et gagnez ensemble',
        },
      },
      steps: {
        create: {
          title: 'Créez un salon',
          body: 'Choisissez un mode (6, 12, 20 vagues ou sans fin), une difficulté et un thème.',
        },
        join: {
          title: 'Invitez votre équipe',
          body: 'Partagez le lien du salon ou ajoutez des bots pour remplir les places.',
        },
        play: {
          title: 'Construisez et défendez',
          body: 'Placez des tours pendant votre tour, puis regardez la vague se dérouler.',
        },
      },
      themes: {
        title: 'Choisissez votre champ de bataille',
        subtitle:
          'Chaque thème change l’apparence de la carte, des tours et des effets.',
      },
      sections: {
        faqTitle: 'FAQ Tower Defense',
        faqKicker: 'Questions',
        rulesKicker: 'Règles',
        themesKicker: 'Thèmes',
        themesCta: 'Jouer ce thème',
        highlightsTitle: 'Pourquoi vous allez l’adorer',
        highlightsKicker: 'Points forts',
        howToPlayTitle: 'Comment jouer à Tower Defense',
        howToPlayKicker: 'Pour commencer',
        howToPlayIntro:
          'Construisez à tour de rôle, puis regardez la vague. Survivez à toutes pour gagner ensemble.',
        finalCtaTitle: 'Prêt à défendre la base ?',
        finalCtaSubtitle:
          'Lancez un salon gratuit en quelques secondes. Aucun téléchargement.',
        backToGames: 'Retour aux jeux',
        heroEyebrow: 'Stratégie coopérative',
        heroIntro:
          "Placez des tours à flèches, canon, glace et sniper, améliorez-les avec l'or de vos victoires et arrêtez chaque ennemi avant qu'il n'atteigne la base.",
        heroCategory: 'Stratégie',
        playersBadge: '1 à 4 joueurs',
        durationBadge: '10-25 min',
        difficultyBadge: 'Moyenne',
        chipTowers: '5 types de tours',
        chipWaves: 'Vagues de boss',
        chipCoop: 'Coopératif',
        chipAiBots: 'Bots IA',
        tipCreate: 'Rapide est une excellente première partie.',
        tipJoin: 'Les bots peuvent occuper toute place libre.',
        tipPlay: 'Les virages du chemin sont les meilleurs emplacements.',
      },
      faq: {
        rules: {
          question: 'Comment fonctionne Tower Defense ?',
          answer:
            "Les joueurs dépensent à tour de rôle de l'or pour construire et améliorer des tours. Quand tout le monde a terminé son tour, la vague se lance automatiquement et vos tours tirent sur les ennemis du chemin.",
        },
        coop: {
          question: 'Est-ce coopératif ou compétitif ?',
          answer:
            'Entièrement coopératif. Tous les joueurs partagent une base. Vous gagnez ensemble en survivant à toutes les vagues, et perdez ensemble si la base tombe.',
        },
        solo: {
          question: 'Puis-je jouer seul ?',
          answer:
            'Oui. Jouez seul ou ajoutez des bots IA comme coéquipiers. Les ennemis sont un peu plus coriaces avec plus de joueurs.',
        },
        towers: {
          question: 'À quoi servent les tours ?',
          answer:
            'Les tours flèche sont bon marché et rapides. Les canons infligent des dégâts de zone aux ennemis terrestres. Les tours de givre ralentissent. Les snipers frappent fort de loin. Les tesla enchaînent la foudre entre les ennemis, et vous réglez chaque tour sur le premier, le dernier, le plus fort ou le plus proche. Chaque tour peut être améliorée deux fois.',
        },
        gold: {
          question: "Comment gagner de l'or ?",
          answer:
            "Vous gagnez de l'or quand vos tours battent des ennemis, et tout le monde reçoit un bonus pour chaque vague terminée. Dépensez-le en nouvelles tours ou en améliorations.",
        },
        modes: {
          question: 'Combien de temps dure une partie ?',
          answer:
            "Rapide compte 6 vagues, Classique 12, Marathon 20 et Sans fin dure jusqu'à la chute de la base. Choisissez Facile, Normal ou Difficile. La plupart des parties durent de 10 à 25 minutes.",
        },
        offline: {
          question: 'Puis-je jouer hors ligne ?',
          answer:
            'Oui. Tower Defense fonctionne hors ligne contre des bots IA une fois le jeu chargé.',
        },
        free: {
          question: 'Est-ce gratuit ?',
          answer: 'Oui. Tower Defense est gratuit et sans téléchargement.',
        },
      },
    },
    lobby: {
      difficultyTitle: 'Difficulté',
      difficultyHint:
        "Change l'or de départ, la vie de la base et la robustesse des ennemis.",
      difficulty: {
        easy: {
          name: 'Facile',
          description: "Plus d'or et de vie de base, ennemis plus faibles",
        },
        normal: { name: 'Normal', description: 'Le défi standard' },
        hard: {
          name: 'Difficile',
          description: "Moins d'or et de vie de base, ennemis plus coriaces",
        },
      },
      mode: 'Durée de la partie',
      modeHint: 'Le nombre de vagues que votre équipe doit survivre.',
      startWithBots: 'Démarrer avec des bots',
    },
    game: {
      boardAria: 'Carte de tower defense, {{width}} par {{height}} cases',
      tileAria: 'Case {{x}}, {{y}}',
      pathAria: 'Chemin ennemi, case {{x}}, {{y}}',
      towerAria: 'Tour {{tower}}, niveau {{level}}, case {{x}}, {{y}}',
      yourTurn:
        'Votre tour : construisez et améliorez, puis terminez votre tour',
      waiting: 'En attente que {{name}} termine de construire',
      waveLabel: 'Vague {{wave}} / {{total}}',
      waveLabelEndless: 'Vague {{wave}}',
      baseLabel: 'Base',
      goldLabel: 'Or',
      killsLabel: 'Victoires',
      endTurn: 'Terminer le tour',
      startWave: 'Lancer la vague',
      ready: 'Prêt',
      building: 'Construit',
      you: 'Vous',
      nextWave: 'Prochaine vague : {{count}} ennemis',
      bossIncoming: 'Un boss arrive',
      replaying: 'Vague {{wave}} en cours',
      skip: 'Passer',
      playback: 'Lecture',
      pause: 'Pause',
      resume: 'Reprendre',
      speedAria: 'Vitesse de lecture {{speed}}x',
      previewLabel: 'Ennemis de la vague {{wave}}',
      pickTower: 'Choisissez une tour, puis touchez une case libre',
      placing: 'Placement : {{tower}}. Touchez une case libre.',
      cancelPlacing: 'Annuler',
      notEnoughGold: "Pas assez d'or",
      notYourTurn: 'Attendez votre tour',
      summary: {
        title: 'Vague {{wave}} terminée',
        killed: '{{killed}} sur {{total}} vaincus',
        leaked: '{{count}} sont passés',
        baseDamage: 'La base a subi {{damage}} dégâts',
        earned: 'Vos victoires : +{{gold}} or',
        bonus: 'Bonus de vague : +{{gold}} or',
        dismiss: 'Continuer',
      },
      sound: 'Effets sonores',
      invalidTile:
        "On ne peut construire que sur l'herbe, pas sur le chemin des ennemis",
      banner: 'Vague {{wave}}',
      bannerBoss: 'Vague de boss {{wave}}',
      hint: {
        title: 'Pour commencer',
        step1:
          "Choisissez une tour ci-dessous, puis touchez une case d'herbe pour la construire.",
        step2: 'Les virages du chemin sont les meilleurs endroits.',
        step3: 'Appuyez sur Lancer la vague quand vous êtes prêt.',
        rules: 'Comment jouer',
        dismiss: 'Compris',
      },
      autoStart: 'Lancement automatique des vagues',
      autoStartIn: 'Prochaine vague dans {{seconds}} s',
      confirm: {
        label: 'Confirmer la construction',
        build: 'Construire {{tower}} ({{cost}})',
      },
      target: {
        first: 'Premier',
        last: 'Dernier',
        strongest: 'Plus fort',
        closest: 'Plus proche',
        firstHint: "L'ennemi le plus avancé sur le chemin",
        lastHint: "L'ennemi le plus proche de l'entrée",
        strongestHint: "L'ennemi avec le plus de vie",
        closestHint: "L'ennemi le plus proche de cette tour",
      },
      info: {
        target: 'Cible',
        level: 'Niveau {{level}}',
        maxLevel: 'Niveau max',
        damage: 'Dégâts',
        range: 'Portée',
        rate: 'Cadence',
        rateValue: 'Tous les {{steps}} pas',
        owner: 'Construite par {{name}}',
        upgrade: 'Améliorer ({{cost}})',
        sell: 'Vendre (+{{gold}})',
        close: 'Fermer',
        ownOnly: 'Seul son constructeur peut modifier cette tour',
      },
      announce: {
        yourTurn: 'À vous de construire',
        waveStarted: 'La vague {{wave}} commence',
        waveCleared: 'Vague {{wave}} terminée',
        towerBuilt: '{{tower}} construite sur la case {{x}}, {{y}}',
        towerUpgraded: '{{tower}} améliorée au niveau {{level}}',
        towerSold: '{{tower}} vendue',
        waveResult:
          'Vague {{wave}} terminée : {{killed}} sur {{total}} vaincus, santé de la base {{health}}',
        won: 'Base défendue',
        lost: 'Base tombée',
      },
      stats: {
        defeated: 'Ennemis vaincus',
        goldSpent: 'Or dépensé',
        newBest: 'Nouveau record',
        best: 'Meilleure partie',
        bestValue: '{{waves}} vagues en {{level}}',
        waves: 'Vagues survécues',
        towers: 'Tours construites',
        kills: 'Ennemis vaincus',
      },
    },
    towers: {
      arrow: {
        name: 'Flèches',
        description: 'Peu chère et rapide. Un choix polyvalent.',
      },
      cannon: {
        name: 'Canon',
        description: 'Les dégâts de zone touchent les groupes d’ennemis.',
      },
      frost: {
        name: 'Glace',
        description:
          'Ralentit les ennemis pour que les autres tours les achèvent.',
      },
      sniper: {
        name: 'Sniper',
        description: 'Grande portée et gros dégâts, mais recharge lente.',
      },
      tesla: {
        name: 'Tesla',
        description: 'La foudre en chaîne saute sur les ennemis proches.',
      },
    },
    enemies: {
      grunt: 'Soldat',
      runner: 'Coureur',
      tank: 'Tank',
      boss: 'Boss',
      armored: 'Blindé',
      flyer: 'Volant',
    },
    rules: {
      title: 'Règles de Tower Defense',
      objectiveTitle: 'Objectif',
      objective:
        "Travaillez ensemble pour empêcher tout ennemi d'atteindre la base. Survivez à toutes les vagues du mode choisi pour gagner. Si la santé partagée de la base tombe à zéro, tout le monde perd.",
      buildTitle: 'Construction',
      build:
        "À votre tour, dépensez de l'or pour placer des tours sur toute case libre hors du chemin, améliorez vos tours jusqu'au niveau 3 ou vendez-les pour un remboursement partiel. Appuyez sur Terminer le tour quand vous avez fini.",
      wavesTitle: 'Vagues',
      waves:
        'Quand tous les joueurs ont terminé leur tour, la vague se lance. Les ennemis suivent le chemin et vos tours tirent sur le plus proche de la base. Ceux qui arrivent au bout blessent la base. Une vague sur cinq apporte un boss.',
      goldTitle: 'Or',
      gold: "Vous gagnez de l'or quand vos tours battent des ennemis, et chacun reçoit un bonus par vague terminée. Dépensez-le bien : dans les virages du chemin, les tours couvrent plus de terrain.",
      towersTitle: 'Tours',
      towersBody:
        "Flèche : bon marché et rapide. Canon : dégâts de zone, sol uniquement. Givre : ralentit les ennemis. Sniper : grande portée et gros dégâts. Tesla : la foudre en chaîne touche jusqu'à trois ennemis. Réglez chaque tour sur le premier, le dernier, le plus fort ou le plus proche.",
      enemiesTitle: 'Ennemis',
      enemies:
        'Les coureurs sont rapides. Les tanks sont lents et résistants. Les blindés ignorent les coups faibles : utilisez canons, snipers et améliorations. Les volants passent au-dessus des canons : gardez des flèches, du givre, des tesla ou des snipers à proximité. Un boss arrive toutes les cinq vagues.',
    },
    gameOver: {
      won: 'Base défendue',
      lost: 'Base tombée',
      draw: 'Partie terminée',
      messages: {
        won: 'Votre équipe a survécu à toutes les vagues. Bien défendu !',
        lost: "L'ennemi a percé la défense. Reconstruisez et réessayez.",
        draw: 'La partie est terminée.',
      },
    },
  },
};
