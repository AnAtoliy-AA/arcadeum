import { appConfig } from '../../../../config/app-config';

const APP = appConfig.appName;

export const frMessages = {
  sea_battle_v1: {
    name: 'Bataille Navale',
    a11y: {
      yourFleet: 'Votre flotte',
      opponentBoard: 'Plateau de {{player}}',
      cell: '{{cell}}, {{state}}',
      empty: 'vide',
      ship: 'votre navire',
      hit: 'touché',
      miss: 'manqué',
      sunk: 'navire coulé',
      shot: 'Tir en {{cell}} sur le plateau de {{player}} : {{result}}',
      shots: '{{count}} nouveaux tirs sur le plateau de {{player}}',
      sunkShip: 'Un navire du plateau de {{player}} a été coulé',
    },
    description: 'Jeu de combat naval classique jusqu’à 6 joueurs',
    colors: {
      ship: 'Navire',
      hit: 'Touché',
      miss: 'Manqué',
      empty: 'Vide',
    },
    challengePlayer: 'Défier {{name}} à la Bataille Navale ?',
    tutorial: {
      s1: {
        title: 'Cachez votre flotte',
        body: 'Placez vos cinq navires sur votre grille avant la bataille. Ils ne peuvent ni se chevaucher ni se toucher - cliquez pour placer, pivotez avec le bouton.',
      },
      s2: {
        title: 'Feu à volonté',
        body: 'À votre tour, cliquez sur une case des eaux adverses. Les touches sont marquées en rouge, les ratés en blanc - triangulez et traquez-les.',
      },
      s3: {
        title: 'Coulez pour gagner',
        body: 'Chaque case d’un navire doit être touchée avant qu’il coule. Coulez toute la flotte ennemie pour remporter la victoire.',
      },
      s4: {
        title: 'Poste de combat',
        body: 'Ajustez son et musique, passez en plein écran pour y voir plus clair ou ouvrez le livre des Règles en pleine bataille depuis ce panneau.',
      },
    },
    rules: {
      title: 'Règles du Jeu',
      headers: {
        objective: 'Objectif',
        gameplay: 'Système de jeu',
        placement: 'Placement des navires',
        battle: 'Phase de bataille',
        ships: 'Votre flotte',
      },
      objective:
        'Coulez tous les navires ennemis avant qu’ils ne coulent les vôtres ! Le dernier joueur avec des navires restants gagne.',
      gameplay:
        'Le jeu se déroule en deux phases : Placement des navires et Bataille. D’abord, placez secrètement vos navires on votre grille 10×10. Ensuite, tirez à tour de rôle sur les grilles adverses pour trouver et couler leurs navires.',
      placement:
        'Placez les 5 navires sur votre grille avant le début de la bataille. Les navires ne peuvent pas se chevaucher ou se toucher. Cliquez pour placer, faites pivoter avec le bouton.',
      battle:
        "À votre tour, cliquez sur la grille d'un adversaire pour tirer. Les touches sont marquées en rouge, les ratés en blanc. Quand toutes les cases d'un navire sont touchées, il coule !",
      ships: `• Porte-avions (5 cases) - Le plus grand navire
• Cuirassé (4 cases) - Croiseur lourd
• Croiseur (3 cases) - Navire d'attaque rapide
• Sous-marin (3 cases) - Vaisseau furtif
• Destroyer (2 cases) - Petit mais agile`,
    },
    variants: {
      classic: {
        name: 'Classique',
        description: 'Thème traditionnel de bataille navale',
      },
      modern: {
        name: 'Moderne II',
        description: 'Guerre navale moderne',
      },
      pixel: {
        name: 'Pixel Art',
        description: 'Style pixel art rétro',
      },
      cartoon: {
        name: 'Dessin Animé',
        description: 'Personnages de dessins animés amusants',
      },
      cyber: {
        name: 'Guerre néon high-tech',
        description: 'Cyberpunk',
      },
      vintage: {
        name: 'Vintage',
        description: 'Ancienne carte maritime',
      },
      nebula: {
        name: 'Nébuleuse',
        description: 'Flote de l’espace lointain',
      },
      forest: {
        name: 'Forêt',
        description: 'Opérations de camouflage',
      },
      sunset: {
        name: 'Coucher de Soleil',
        description: 'Engagement au crépuscule',
      },
      monochrome: {
        name: 'Noir',
        description: 'Style monochrome élégant',
      },
    },
    table: {
      state: {
        yourBoard: 'Votre Plateau',
        opponentBoard: 'Plateau Adverse',
        shipsRemaining: 'Navires Restants',
        shipsPalette: 'Navires à Placer',
        vertical: 'Vertical',
        horizontal: 'Horizontal',
        cells: 'Cases',
      },
      players: {
        you: 'Vous',
        alive: 'En vie',
        eliminated: 'Éliminé',
        yourTurn: 'À vous de jouer',
        yourTurnAttack: '🎯 C’est votre tour - Attaquez un adversaire !',
        placeShips: 'Placez vos navires',
        waitingFor: 'En attente de {{player}}...',
        targetBadge: 'Cible',
        defendingBadge: 'En défense',
        opponentBadge: 'Adversaire',
      },
      phase: {
        lobby: 'Salon',
        placement: 'Placement des navires',
        battle: 'Bataille',
        completed: 'Partie terminée',
      },
      actions: {
        start: 'Démarrer la partie',
        starting: 'Démarrage...',
        confirmPlacement: 'Confirmer le placement',
        rotate: 'Pivoter',
        challenge: 'Défi',
        fire: 'Feu !',
        autoPlace: 'Placement auto',
        randomize: 'Aléatoire',
        resetPlacement: 'Réinitialiser',
        waitingForOthers: 'En attente des autres...',
        dragHint: 'Glisser sur le plateau · Cliquer pour sélectionner',
      },
      attack: {
        hit: 'Touché !',
        miss: 'Manqué',
        sunk: 'Coulé !',
        shipSunk: '{{ship}} a été coulé !',
      },
      lobby: {
        players: 'Joueurs',
        waitingToStart: 'En attente du début de la partie...',
        playersInLobby: 'Joueurs dans le salon',
        needTwoPlayers: 'Au moins 2 joueurs requis',
        maxFourPlayers: 'Maximum 4 joueurs',
        hostCanStart: "Cliquez sur 'Démarrer' quand vous êtes prêt",
        waitingForHost: 'En attente du démarrage par l’hôte',
        hostControls: 'Contrôles de l’hôte',
        theme: 'Thème',
        roomInfo: 'Infos de la salle',
        host: 'Hôte',
      },
      victory: {
        title: 'Victoire !',
        message: 'Vous avez coulé tous les navires ennemis !',
      },
      defeat: {
        title: 'Défaite',
        message: 'Tous vos navires ont été coulés.',
      },
      controlPanel: {
        spectating: 'Observation',
        fullscreen: 'Plein écran',
        exitFullscreen: 'Quitter le plein écran',
        enterFullscreen: 'Entrer en plein écran',
        rules: 'Règles',
        leaveRoom: 'Quitter',
        leaveConfirmMessage:
          'Êtes-vous sûr de vouloir quitter la partie ? Vous serez retiré de la liste des participants.',
        exitRoom: 'Sortir',
        exitRoomTooltip: 'Retourner au lobby tout en restant dans le jeu',
        leaveGameTooltip: 'Vous retirer du jeu et retourner au lobby',
      },
      chat: {
        title: 'Chat de Bataille',
        empty: 'Pas encore de messages',
        send: 'Envoyer',
        show: 'Afficher le Chat',
        hide: 'Masquer le Chat',
        placeholder: 'Écrivez un message...',
      },
      fieldStatus: {
        yourField: 'Votre Champ',
        opponentField: 'Champ Adverse',
        explored: 'Exploré',
        unexplored: 'Non Exploré',
        hits: 'Touches',
        misses: 'Ratés',
        damaged: 'endommagé',
        opened: 'ouvert',
        shipsAlive: 'Navires Vivants',
        shipsSunk: 'Navires Coulés',
        shipCells: 'Cases de Navires',
      },
    },
    teamMode: {
      enableLabel: 'Mode équipe',
      disableLabel: 'Désactiver le mode équipe',
      hideShipsLabel: 'Masquer les navires aux coéquipiers',
      teammateBadge: 'Coéquipier',
      cannotAttackTeammate: 'Impossible d’attaquer un coéquipier',
      description:
        'Jouez en équipes. Définissez le nombre d’équipes et leurs tailles - les joueurs peuvent choisir ou être assignés par l’hôte.',
      setup: {
        title: 'Configuration des équipes',
        teamNamePlaceholder: 'Nom de l’équipe',
        teamColorLabel: 'Couleur',
        slotCountLabel: 'Cases',
        addTeam: 'Ajouter une équipe',
        removeTeam: 'Supprimer l’équipe',
        addBot: 'Ajouter un bot',
        removeBot: 'Supprimer',
        totalSlots: 'Cases totales : {{used}} / {{max}}',
        maxPlayers: 'Max. joueurs :',
        minTeamsHint: 'Au moins 2 équipes requises',
        maxTeamsHint: 'Jusqu’à 4 équipes (chacune avec au moins 2 joueurs)',
        minSizeHint: 'Chaque équipe nécessite au moins 2 cases',
      },
      slots: {
        joinTeam: 'Rejoindre l’équipe',
        leaveTeam: 'Quitter l’équipe',
        moveTo: 'Déplacer vers {{team}}',
        botLabel: 'Bot',
        emptySlot: 'Place libre',
      },
      unassigned: {
        title: 'Non assigné',
        empty: 'Tout le monde est dans une équipe',
      },
      start: {
        disabledNotFull:
          'Toutes les places doivent être remplies avant de commencer',
        disabledNotEnoughTeams: 'Au moins 2 équipes requises',
      },
      errors: {
        roomFull: 'La salle ne peut pas dépasser 8 joueurs en mode équipe',
        teamFull: 'Cette équipe est pleine',
        teamNotFound: 'Équipe introuvable',
        notHost: 'Seul l’hôte peut modifier la configuration des équipes',
      },
      chat: {
        channelTeam: 'Équipe',
        channelAll: 'Tous',
        channelPrivate: 'Privé',
      },
      banner: {
        eliminatedSpectator:
          'Vous avez été éliminé. Vous pouvez toujours discuter avec votre équipe et regarder la bataille.',
        teamWon: 'Victoire de {{team}} !',
      },
    },
    landing: {
      meta: {
        title: `Bataille Navale en Ligne Gratuite (Touché-Coulé) - Jouer à 2 avec un Ami ou IA | ${APP}`,
        description: `Jouez à la Bataille Navale (touché-coulé) en ligne multijoueur gratuit sur ${APP}. Créez une salle pour 2 à 4 joueurs avec un ami ou affrontez l’ordinateur (IA) sur grille 10x10. Sans inscription.`,
        ogTitle:
          'Bataille Navale en Ligne Gratuite (Touché-Coulé) - Multijoueur sans inscription',
        ogDescription:
          'Placez votre flotte, tirez sur les grilles ennemies et coulez tous leurs navires. Jouez en ligne gratuitement avec un ami ou contre l’IA.',
        keywords:
          'bataille navale en ligne, bataille navale gratuite, touche coule en ligne, jeux bataille navale en ligne, bataille navale avec un ami, bataille navale multijoueur, jeu de bataille navale gratuit',
      },
      hero: {
        title: 'Bataille Navale',
        tagline: 'Jouez à la Bataille Navale en ligne - gratuit et multijoueur',
        intro: `La Bataille Navale est le jeu de combat naval intemporel où deux amiraux ou plus placent secrètement leurs flottes sur une grille 10×10 et échangent des salves jusqu’à ce qu’une seule flotte reste à flot. Sur ${APP}, vous pouvez jouer à la Bataille Navale directement dans votre navigateur - sans téléchargement, sans inscription - avec des amis, des inconnus ou des bots IA.`,
        ctaPlay: 'Créer une salle de Bataille Navale',
        ctaRooms: 'Voir les salles ouvertes',
        ctaQuickplay: 'Jouer contre l’IA maintenant',
        ctaQuickplayError: 'Impossible de lancer la partie - réessayez',
        ctaPlayHuman: 'Trouver un adversaire',
        ctaGroupLabel: 'Démarrage rapide de Bataille Navale',
        eyebrow: 'Gratuit · 2-4 joueurs · Sans inscription',
        chips: [
          'Dans le navigateur',
          'Jouez contre des bots IA',
          'Mode équipes',
          '10+ thèmes',
        ],
      },
      sections: {
        highlightsKicker: `Pourquoi ${APP}`,
        howToKicker: 'Quatre étapes · ~20 minutes',
        themesKicker: 'Choisissez votre flotte',
        themesTitle: '10+ thèmes, un seul jeu',
        themesLead:
          'Dix styles de plateau, à vous de choisir. Même jeu, ambiance différente - changez à tout moment dans le lobby.',
        rulesKicker: 'Référence',
        strategyKicker: 'Affûtez votre visée',
        aboutKicker: 'À propos du jeu',
        faqKicker: 'FAQ',
      },
      strategy: {
        title: 'Stratégie de Bataille Navale : comment gagner plus souvent',
        intro:
          'La Bataille Navale (Battleship) est un jeu de probabilités et d’élimination progressive. Quelques habitudes séparent le joueur occasionnel de l’amiral qui coule en premier, partie après partie.',
        tips: {
          hunt: {
            title: 'Traquez puis achevez vos touches',
            body: 'Après une touche, tirez sur les cases adjacentes dans l’une des quatre directions jusqu’à couler le navire. Dès qu’il sombre, reprenez votre schéma de recherche : la confirmation du naufrage indique quelles cases voisines peuvent être ignorées.',
          },
          parity: {
            title: 'Cherchez en damier',
            body: 'Le navire le plus court mesure deux cases ; tirer en damier garantit donc de toucher chaque navire sans inspecter toutes les cases. Cela divise presque par deux le nombre d’essais avant la première touche.',
          },
          edges: {
            title: 'Évitez les bords et les lignes évidentes',
            body: 'Coller au bord paraît sûr, mais les adversaires humains ratissent le périmètre d’abord car les navires y ont moins de directions de fuite. Décollez votre flotte d’une ou deux cases du cadre.',
          },
          spread: {
            title: 'Dispersez, ne groupez pas',
            body: 'Placez chaque navire dans son propre quadrant quand vous le pouvez. Une flotte serrée s’effondre en chaîne : une seule touche heureuse offre à l’adversaire deux ou trois naufrages d’affilée.',
          },
          memory: {
            title: 'Notez les tirs manqués, pas seulement les touches',
            body: `Les manqués sont des informations. Mémorisez les zones mortes et l’espace de recherche se réduit de moitié à mi-partie. La plupart des thèmes ${APP} affichent déjà les marqueurs de tirs ratés.`,
          },
        },
      },
      about: {
        title: 'À propos de la Bataille Navale',
        paragraphs: [
          'La Bataille Navale, connue dans le monde sous le nom de Battleship, est l’un des plus anciens jeux de stratégie sur grille encore joués. Bien avant les plateaux en plastique, les règles se dessinaient sur des cahiers à carreaux : deux adversaires, deux grilles secrètes de 10×10, et le simple frisson d’annoncer une coordonnée à la fois.',
          'Au milieu du XXᵉ siècle, le jeu est passé du papier au plastique et est devenu un classique des soirées familiales, avant de migrer sur les écrans - versions électroniques de poche, adaptations PC, et désormais multijoueur natif au navigateur.',
          `${APP} conserve la grille originale de 10×10 et la flotte de cinq navires, puis ajoute ce que la version papier n’a jamais eu : matchmaking instantané, adversaires IA, mode équipe, dix thèmes visuels et liens de lobby partageables. Que vous cherchiez une partie rapide contre l’ordinateur ou un duel plus long contre un humain, les règles restent celles que les amiraux discutent depuis un siècle.`,
        ],
      },
      board: {
        label: 'Aperçu en direct',
        cycleHint: 'Cliquez pour changer de thème',
        cycleAriaLabel: 'Changer l’aperçu du thème, actuellement {{variant}}',
      },
      highlights: {
        title: `Pourquoi jouer à la Bataille Navale sur ${APP}`,
        players: {
          title: '2 à 4 joueurs',
          body: 'Duels en tête-à-tête ou mêlée jusqu’à quatre amiraux par salle.',
        },
        teams: {
          title: 'Mode équipes',
          body: 'Jusqu’à quatre équipes avec plateaux partagés, chat d’équipe privé et option navires cachés.',
        },
        themes: {
          title: 'Plus de 10 thèmes',
          body: 'Classique, moderne, pixel-art, cyberpunk, nébuleuse, vintage, coucher de soleil et plus.',
        },
        free: {
          title: 'Gratuit et instantané',
          body: 'Aucune installation, aucun paywall. Ouvrez une salle et partagez le lien.',
        },
      },
      howToPlay: {
        title: 'Comment jouer à la Bataille Navale',
        steps: {
          create: {
            title: '1. Créez une salle',
            body: 'Choisissez un thème, invitez des amis ou ajoutez des bots IA, et choisissez le duel ou le mode équipes.',
          },
          place: {
            title: '2. Placez votre flotte',
            body: 'Glissez vos cinq navires sur votre grille 10×10. Les navires ne peuvent pas se chevaucher ni se toucher.',
          },
          fire: {
            title: '3. Tirez sur l’ennemi',
            body: 'À tour de rôle, choisissez une case sur la grille de chaque adversaire. Touches en rouge, ratés en blanc.',
          },
          win: {
            title: '4. Coulez-les tous',
            body: 'Le dernier amiral avec au moins un navire à flot remporte la bataille.',
          },
        },
      },
      faq: {
        title: 'Questions fréquentes',
        items: {
          free: {
            question: 'La Bataille Navale est-elle gratuite ?',
            answer: `Oui. La Bataille Navale sur ${APP} est entièrement gratuite et se joue dans le navigateur sans téléchargement.`,
          },
          players: {
            question: 'Combien de joueurs peuvent jouer ?',
            answer:
              'De deux à quatre joueurs par salle. Le mode équipes permet jusqu’à quatre équipes de deux joueurs ou plus.',
          },
          friends: {
            question:
              'Comment jouer à la Bataille Navale en ligne avec un ami ?',
            answer:
              'Cliquez sur « Créer une salle », configurez votre partie et partagez le lien avec votre ami pour commencer immédiatement sans inscription.',
          },
          shipsCount: {
            question:
              'Combien de navires et de cases dans la Bataille Navale ?',
            answer:
              'Le jeu se déroule sur une grille 10×10 (100 cases). La flotte comprend des navires de 1 à 4 cases (cuirassé, croiseurs, destroyers et sous-marins). Les navires ne peuvent pas se toucher.',
          },
          bestPlacement: {
            question: 'Quel est le meilleur placement à la Bataille Navale ?',
            answer:
              'La tactique du périmètre (grands navires placés sur les bords) combinée à la dispersion aléatoire des sous-marins au centre est la plus difficile à déjouer pour l’adversaire.',
          },
          ai: {
            question: 'Puis-je jouer contre l’ordinateur ?',
            answer:
              'Oui. Vous pouvez remplir n’importe quelle place vide avec un bot IA pour vous entraîner seul ou compléter un petit groupe.',
          },
          duration: {
            question: 'Combien de temps dure une partie ?',
            answer:
              'Une partie typique dure environ 20 minutes, selon le nombre de joueurs et la vitesse des tirs.',
          },
          rules: {
            question: 'Quelles sont les règles de la Bataille Navale ?',
            answer:
              'Chaque joueur place secrètement une flotte sur une grille 10×10, puis les joueurs tirent à tour de rôle sur une case de la grille de chaque adversaire. Les touches sont marquées en rouge, les ratés en blanc. Quand toutes les cases d’un navire sont touchées, il coule. Le dernier joueur avec au moins un navire à flot gagne.',
          },
          parity: {
            question:
              'Qu’est-ce que la recherche par parité dans la Bataille Navale ?',
            answer:
              'Comme tout navire multi-cases occupe au moins deux cases consécutives, cibler un motif de damier en alternant les cases garantit de localiser chaque bateau en réduisant le nombre de tirs de moitié.',
          },
          mobile: {
            question: 'Peut-on jouer à la Bataille Navale sur mobile ?',
            answer:
              'Oui. La Bataille Navale tourne directement dans votre navigateur mobile avec commandes tactiles, création de salon instantanée et sans installation.',
          },
        },
      },
      finalCta: {
        title: 'Prêt à jouer ?',
        subtitle:
          'Ouvrez une salle et partagez le lien - votre flotte vous attend.',
      },
      breadcrumb: {
        home: 'Accueil',
        games: 'Jeux',
        seaBattle: 'Bataille Navale',
      },
    },
  },
};
