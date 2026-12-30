export const frMessages = {
  sudoku_v1: {
    name: 'Sudoku',
    description:
      'Sudoku classique - remplissez la grille 9×9 pour que chaque ligne, colonne et bloc contienne les chiffres 1–9 une seule fois',
    summary:
      'Le casse-tête chiffré préféré du monde : logique pure, trois difficultés et annotations au crayon incluses.',
    board: {
      loading: 'Préparation…',
    },
    a11y: {
      board:
        'Sudoku, grille de 9 sur 9. Les flèches déplacent, les chiffres de 1 à 9 saisissent un nombre, Retour arrière ou Suppr efface, N active les notes, Contrôle Z annule.',
      cellEmpty: 'Ligne {{row}}, colonne {{col}} : vide',
      cellGiven: 'Ligne {{row}}, colonne {{col}} : {{value}}, donné',
      cellValue: 'Ligne {{row}}, colonne {{col}} : {{value}}',
      cellNotes: 'Ligne {{row}}, colonne {{col}} : vide, notes {{notes}}',
      conflict: 'en conflit avec une autre case',
      valueSet: 'Ligne {{row}} colonne {{col}} : {{value}} placé',
      valueCleared: 'Ligne {{row}} colonne {{col}} effacée',
      noteAdded: 'Note {{value}} ajoutée ligne {{row}} colonne {{col}}',
      noteRemoved: 'Note {{value}} retirée ligne {{row}} colonne {{col}}',
      mistake: 'Incorrect. Erreurs : {{count}}',
      won: 'Puzzle résolu ! Toutes les cases sont correctes',
      keys: 'Flèches pour se déplacer, 1 à 9 pour saisir, Retour arrière efface, N notes',
    },
    hud: {
      time: 'Temps',
      mistakes: 'Erreurs',
      newGame: 'Nouvelle partie',
      difficulty: 'Difficulté',
    },
    difficulty: {
      easy: 'Facile',
      medium: 'Moyen',
      hard: 'Difficile',
    },
    controls: {
      notes: 'Notes',
      notesHint:
        'Activez les annotations - les chiffres s’inscrivent dans la case comme candidats, pas comme réponses',
      erase: 'Effacer',
      placeDigit: 'Placer le chiffre {{digit}}',
      noteDigit: 'Note {{digit}}',
      autoNotes: 'Candidats',
      autoNotesHint: 'Remplir tous les candidats valides dans les cases vides',
      hint: 'Indice',
      hintHint: 'Obtenir un indice logique pour le prochain coup',
      applyHint: 'Appliquer l’indice',
      dismissHint: 'Fermer',
      highlightErrors: 'Mettre en évidence les erreurs',
      cellFirst: 'Case d’abord',
      digitFirst: 'Chiffre d’abord',
      switchToCellFirst: 'Passer en mode case d’abord',
      switchToDigitFirst: 'Passer en mode rapide par chiffre',
      hintNakedSingle:
        'Candidat unique : {{digit}} est le seul chiffre valide pour cette case.',
      hintHiddenSingle:
        'Candidat caché : {{digit}} ne peut aller qu’ici dans son groupe.',
      hintDirect: 'Placement direct : {{digit}} va dans cette case.',
    },
    result: {
      wonTitle: 'Résolu !',
      wonBody:
        'Grille complétée avec {{mistakes}} erreur(s) en chemin. Bien joué.',
      flawlessBody: 'Résolution impeccable - pas une seule erreur.',
      playAgain: 'Rejouer',
    },
    milestone: {
      title: 'Étape franchie !',
      title_50: 'À mi-chemin !',
      title_75: 'Dernière ligne droite : 75% !',
      badge: 'Étape',
      badge_50: 'Mi-chemin',
      badge_75: 'Dernière ligne droite',
      body_50: 'Vous avez résolu 50% de la grille. Continuez !',
      body_75: 'Il ne reste plus qu un quart à compléter !',
      keepGoing: 'Continuer',
    },
    rules: {
      objective:
        'Remplissez toute la grille 9×9 pour que chaque ligne, chaque colonne et chaque bloc 3×3 contiennent les chiffres de 1 à 9 exactement une fois.',
      gameplay:
        'Touchez une case puis choisissez un chiffre sur le pavé ou au clavier. Passez en mode Notes pour annoter les candidats avant de trancher.',
      scoring:
        'Les erreurs se comptent mais restent visibles à corriger - l’objectif est une résolution propre et rapide.',
    },
    landing: {
      tagline: 'Solo · Sans inscription',
      meta: {
        title: 'Sudoku - Jeu de puzzle de chiffres gratuit en ligne | Arcadeum',
        description:
          'Jouez gratuitement au Sudoku en ligne sur Arcadeum. Niveaux facile, moyen et difficile à solution unique, crayon, clavier et progression sauvegardée. Sans téléchargement ni inscription.',
        keywords:
          'sudoku, puzzle de chiffres, jeu de logique, solo, gratuit, en ligne, jeu navigateur, sudoku en ligne',
      },
      hero: {
        title: 'Sudoku',
        subtitle:
          'Le casse-tête logique 9×9 classique avec des niveaux de difficulté soignés, des annotations et aucune publicité.',
        ctaPlay: 'Jouer maintenant',
      },
      features: {
        solo: {
          title: 'Vraiment solo',
          body: 'Ni comptes ni salles d’attente - une nouvelle grille unique en un clic.',
        },
        progress: {
          title: 'Progression sauvegardée',
          body: 'Fermez l’onglet en pleine résolution et retrouvez la grille exactement comme vous l’avez laissée.',
        },
        stats: {
          title: 'Résultats suivis',
          body: 'Chaque grille terminée alimente automatiquement votre tableau de statistiques Arcadeum.',
        },
      },
      faq: {
        q1: {
          question: 'Le Sudoku est-il gratuit ?',
          answer:
            'Oui - le Sudoku d’Arcadeum est entièrement gratuit, sans téléchargement et sans compte pour commencer.',
        },
        q2: {
          question: 'Chaque grille a-t-elle une solution unique ?',
          answer:
            'Oui. Chaque grille générée est vérifiée : elle n’admet qu’une seule solution, accessible par pur raisonnement.',
        },
        q3: {
          question: 'Peut-on jouer sur mobile ?',
          answer:
            'Bien sûr. Le pavé numérique est adapté au tactile et le mode Notes permet de noter les candidats comme sur papier.',
        },
        q4: {
          question: 'Quelles sont les règles fondamentales du Sudoku ?',
          answer:
            'Remplissez la grille 9×9 pour que chaque ligne, colonne et région 3×3 contienne les chiffres de 1 à 9 sans répétition.',
        },
        q5: {
          question: 'Comment le mode Notes aide-t-il à résoudre les grilles ?',
          answer:
            'Le mode Notes permet d’inscrire des candidats au crayon dans les cases vides pour suivre facilement les options possibles.',
        },
        q6: {
          question: 'Que sont les singles nus et les singles cachés ?',
          answer:
            'Un single nu est une case où un seul chiffre est autorisé ; un single caché est un chiffre qui ne peut aller que dans une seule case d’une unité.',
        },
        q7: {
          question: 'Faut-il deviner au hasard pour réussir ?',
          answer:
            'Jamais. Chaque grille sur Arcadeum est mathématiquement vérifiée pour offrir une solution unique déductible par pure logique.',
        },
        q8: {
          question: 'Quels niveaux de difficulté sont proposés ?',
          answer:
            'Choisissez parmi Facile (accessible), Moyen (déduction équilibrée) et Difficile (requiert des techniques d’élimination avancées).',
        },
        q9: {
          question: 'Le jeu signale-t-il les conflits de chiffres ?',
          answer:
            'Oui. Une mise en évidence facultative des conflits vous prévient aussitôt lorsqu’un chiffre fait doublon dans une ligne ou une région.',
        },
        q10: {
          question: 'Les temps de résolution sont-ils enregistrés ?',
          answer:
            'Oui. Chaque succès est mesuré par le chronomètre et consigné dans vos statistiques personnelles sur Arcadeum.',
        },
      },
      steps: {
        create: {
          title: 'Choisissez la difficulté',
          body: 'Les grilles faciles comptent environ quarante indices ; les difficiles descendent vers vingt-six.',
        },
        join: {
          title: 'Scannez les lignes',
          body: 'Trouvez par élimination où va un chiffre - touchez la case puis son numéro sur le pavé.',
        },
        play: {
          title: 'Complétez la grille',
          body: 'Servez-vous des Notes pour suivre les candidats et remplissez chaque case de 1 à 9 sans doublon.',
        },
      },
    },
  },
};
