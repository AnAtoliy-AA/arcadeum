export const esMessages = {
  tower_defense_v1: {
    name: 'Defensa de torres',
    description:
      'Defensa de torres cooperativa por turnos: construye, mejora y resiste todas las oleadas',
    summary:
      'Forma equipo, coloca torres a lo largo del camino enemigo y sobrevive a todas las oleadas antes de que caiga la base.',
    variants: {
      quick: { name: 'Rápida', description: '6 oleadas' },
      classic: { name: 'Clásica', description: '12 oleadas' },
      marathon: { name: 'Maratón', description: '20 oleadas' },
      endless: { name: 'Infinito', description: 'Hasta que caiga la base' },
    },
    landing: {
      meta: {
        title:
          'Defensa de torres - Juego de estrategia cooperativo gratis | Arcadeum',
        description:
          'Juega a Defensa de torres online gratis en Arcadeum. Construye y mejora torres, juega con amigos o bots y sobrevive a todas las oleadas. 1-4 jugadores, sin descargas.',
        keywords:
          'defensa de torres, juego de estrategia, cooperativo, multijugador, online, gratis, por turnos, oleadas',
      },
      hero: {
        title: 'Defensa de torres',
        subtitle:
          'Construye torres, mejora tu defensa y protege la base oleada tras oleada de enemigos.',
        ctaQuickplay: 'Jugar contra la IA',
        ctaQuickplayError: 'No se pudo crear la partida',
        createRoom: 'Crear sala',
        browseRooms: 'Ver salas',
      },
      highlights: {
        players: {
          title: '1-4 jugadores',
          body: 'Defiende solo o forma equipo con amigos y bots',
        },
        towers: {
          title: '5 tipos de torre',
          body: 'Torres de flechas, cañón, hielo, francotirador y tesla con tres niveles de mejora',
        },
        waves: {
          title: 'Oleadas crecientes',
          body: 'Corredores, tanques y jefes ponen a prueba tu defensa cada ronda',
        },
        coop: {
          title: 'Estrategia cooperativa',
          body: 'Compartid una base, gasta tu propio oro y ganad juntos',
        },
      },
      steps: {
        create: {
          title: 'Crea una sala',
          body: 'Elige un modo (6, 12, 20 oleadas o infinito), una dificultad y un tema.',
        },
        join: {
          title: 'Invita a tu equipo',
          body: 'Comparte el enlace de la sala o añade bots para completar los asientos.',
        },
        play: {
          title: 'Construye y defiende',
          body: 'Coloca torres en tu turno y mira cómo se desarrolla la oleada.',
        },
      },
      themes: {
        title: 'Elige tu campo de batalla',
        subtitle:
          'Cada tema cambia el aspecto del mapa, las torres y los efectos.',
      },
      sections: {
        faqTitle: 'Preguntas frecuentes de Defensa de torres',
        faqKicker: 'Preguntas',
        rulesKicker: 'Reglas',
        themesKicker: 'Temas',
        themesCta: 'Jugar con este tema',
        highlightsTitle: 'Por qué te va a encantar',
        highlightsKicker: 'Destacados',
        howToPlayTitle: 'Cómo jugar a Defensa de torres',
        howToPlayKicker: 'Empieza',
        howToPlayIntro:
          'Construid por turnos y mirad la oleada. Sobrevivid a todas para ganar juntos.',
        finalCtaTitle: '¿Listo para defender la base?',
        finalCtaSubtitle: 'Crea una sala gratis en segundos. Sin descargas.',
        backToGames: 'Volver a los juegos',
        heroEyebrow: 'Estrategia cooperativa',
        heroIntro:
          'Coloca torres de flechas, cañón, hielo y francotirador, mejóralas con el oro de tus derrotas y detén a cada enemigo antes de que llegue a la base.',
        heroCategory: 'Estrategia',
        playersBadge: '1-4 jugadores',
        durationBadge: '10-25 min',
        difficultyBadge: 'Media',
        chipTowers: '5 tipos de torre',
        chipWaves: 'Oleadas de jefe',
        chipCoop: 'Cooperativo',
        chipAiBots: 'Bots de IA',
        tipCreate: 'Rápida es una gran primera partida.',
        tipJoin: 'Los bots pueden ocupar cualquier asiento libre.',
        tipPlay: 'Las curvas del camino son los mejores sitios.',
      },
      faq: {
        rules: {
          question: '¿Cómo funciona Defensa de torres?',
          answer:
            'Los jugadores se turnan para gastar oro en construir y mejorar torres. Cuando todos terminan su turno, la oleada se ejecuta sola y tus torres disparan a los enemigos del camino.',
        },
        coop: {
          question: '¿Es cooperativo o competitivo?',
          answer:
            'Es totalmente cooperativo. Todos comparten una base. Ganáis juntos si sobrevivís a todas las oleadas y perdéis juntos si la base cae.',
        },
        solo: {
          question: '¿Puedo jugar solo?',
          answer:
            'Sí. Juega solo o añade bots de IA como compañeros. Los enemigos son algo más duros con más jugadores.',
        },
        towers: {
          question: '¿Qué hacen las torres?',
          answer:
            'Las torres de flechas son baratas y rápidas. Los cañones dañan en área a los enemigos terrestres. Las de hielo ralentizan. Los francotiradores golpean fuerte desde lejos. Las tesla lanzan rayos en cadena entre enemigos, y puedes elegir para cada torre el primer, último, más fuerte o más cercano enemigo. Cada torre se puede mejorar dos veces.',
        },
        gold: {
          question: '¿Cómo consigo oro?',
          answer:
            'Ganas oro cuando tus torres derrotan enemigos y todos reciben una bonificación al superar una oleada. Gástalo en torres nuevas o mejoras.',
        },
        modes: {
          question: '¿Cuánto dura una partida?',
          answer:
            'Rápido tiene 6 oleadas, Clásico 12, Maratón 20 e Infinito dura hasta que cae la base. Elige Fácil, Normal o Difícil. La mayoría de las partidas duran de 10 a 25 minutos.',
        },
        offline: {
          question: '¿Puedo jugar sin conexión?',
          answer:
            'Sí. Defensa de torres funciona sin conexión contra bots de IA una vez cargado el juego.',
        },
        free: {
          question: '¿Es gratis?',
          answer: 'Sí. Defensa de torres es gratis y no requiere descarga.',
        },
      },
    },
    lobby: {
      difficultyTitle: 'Dificultad',
      difficultyHint:
        'Cambia el oro inicial, la vida de la base y la dureza de los enemigos.',
      difficulty: {
        easy: {
          name: 'Fácil',
          description: 'Más oro y vida de base, enemigos más débiles',
        },
        normal: { name: 'Normal', description: 'El reto estándar' },
        hard: {
          name: 'Difícil',
          description: 'Menos oro y vida de base, enemigos más duros',
        },
      },
      mode: 'Duración de la partida',
      modeHint: 'Cuántas oleadas debe sobrevivir tu equipo.',
      startWithBots: 'Empezar con bots',
    },
    game: {
      boardAria: 'Mapa de defensa de torres, {{width}} por {{height}} casillas',
      tileAria: 'Casilla {{x}}, {{y}}',
      pathAria: 'Camino enemigo, casilla {{x}}, {{y}}',
      towerAria: 'Torre {{tower}}, nivel {{level}}, casilla {{x}}, {{y}}',
      yourTurn: 'Tu turno: construye y mejora, luego termina tu turno',
      waiting: 'Esperando a que {{name}} termine de construir',
      waveLabel: 'Oleada {{wave}} / {{total}}',
      waveLabelEndless: 'Oleada {{wave}}',
      baseLabel: 'Base',
      goldLabel: 'Oro',
      killsLabel: 'Bajas',
      endTurn: 'Terminar turno',
      startWave: 'Iniciar oleada',
      ready: 'Listo',
      building: 'Construyendo',
      you: 'Tú',
      nextWave: 'Próxima oleada: {{count}} enemigos',
      bossIncoming: 'Llega un jefe',
      replaying: 'Oleada {{wave}} en curso',
      skip: 'Saltar',
      playback: 'Reproducción',
      pause: 'Pausa',
      resume: 'Reanudar',
      speedAria: 'Velocidad de reproducción {{speed}}x',
      previewLabel: 'Enemigos de la oleada {{wave}}',
      pickTower: 'Elige una torre y toca una casilla libre',
      placing: 'Colocando {{tower}}. Toca una casilla libre.',
      cancelPlacing: 'Cancelar',
      notEnoughGold: 'No tienes oro suficiente',
      notYourTurn: 'Espera tu turno',
      summary: {
        title: 'Oleada {{wave}} completada',
        killed: '{{killed}} de {{total}} derrotados',
        leaked: '{{count}} lograron pasar',
        baseDamage: 'La base recibió {{damage}} de daño',
        earned: 'Tus bajas: +{{gold}} de oro',
        bonus: 'Bonificación de oleada: +{{gold}} de oro',
        dismiss: 'Continuar',
      },
      sound: 'Efectos de sonido',
      invalidTile:
        'Solo puedes construir en casillas de hierba, no en el camino enemigo',
      banner: 'Oleada {{wave}}',
      bannerBoss: 'Oleada de jefe {{wave}}',
      hint: {
        title: 'Cómo empezar',
        step1:
          'Elige una torre abajo y toca una casilla de hierba para construirla.',
        step2: 'Las curvas del camino son los mejores sitios.',
        step3: 'Pulsa Iniciar oleada cuando estés listo.',
        rules: 'Cómo jugar',
        dismiss: 'Entendido',
      },
      autoStart: 'Inicio automático de oleadas',
      autoStartIn: 'Próxima oleada en {{seconds}} s',
      confirm: {
        label: 'Confirmar construcción',
        build: 'Construir {{tower}} ({{cost}})',
      },
      target: {
        first: 'Primero',
        last: 'Último',
        strongest: 'Más fuerte',
        closest: 'Más cercano',
        firstHint: 'El enemigo más avanzado en el camino',
        lastHint: 'El enemigo más cercano a la entrada',
        strongestHint: 'El enemigo con más vida',
        closestHint: 'El enemigo más cercano a esta torre',
      },
      info: {
        target: 'Objetivo',
        level: 'Nivel {{level}}',
        maxLevel: 'Nivel máximo',
        damage: 'Daño',
        range: 'Alcance',
        rate: 'Cadencia',
        rateValue: 'Cada {{steps}} pasos',
        owner: 'Construida por {{name}}',
        upgrade: 'Mejorar ({{cost}})',
        sell: 'Vender (+{{gold}})',
        close: 'Cerrar',
        ownOnly: 'Solo quien la construyó puede cambiar esta torre',
      },
      announce: {
        yourTurn: 'Te toca construir',
        waveStarted: 'Comenzó la oleada {{wave}}',
        waveCleared: 'Oleada {{wave}} completada',
        towerBuilt: '{{tower}} construida en la casilla {{x}}, {{y}}',
        towerUpgraded: '{{tower}} mejorada al nivel {{level}}',
        towerSold: '{{tower}} vendida',
        waveResult:
          'Oleada {{wave}} completada: {{killed}} de {{total}} derrotados, salud de la base {{health}}',
        won: 'Base defendida',
        lost: 'La base ha caído',
      },
      stats: {
        defeated: 'Enemigos derrotados',
        goldSpent: 'Oro gastado',
        newBest: 'Nueva mejor partida',
        best: 'Mejor partida',
        bestValue: '{{waves}} oleadas en {{level}}',
        waves: 'Oleadas superadas',
        towers: 'Torres construidas',
        kills: 'Derrotas',
      },
    },
    towers: {
      arrow: {
        name: 'Flechas',
        description: 'Barata y rápida. Una opción versátil.',
      },
      cannon: {
        name: 'Cañón',
        description: 'El daño en área alcanza a grupos de enemigos.',
      },
      frost: {
        name: 'Hielo',
        description:
          'Ralentiza a los enemigos para que otras torres los rematen.',
      },
      sniper: {
        name: 'Francotirador',
        description: 'Gran alcance y daño, pero recarga lento.',
      },
      tesla: {
        name: 'Tesla',
        description: 'El rayo en cadena salta a los enemigos cercanos.',
      },
    },
    enemies: {
      grunt: 'Soldado',
      runner: 'Corredor',
      tank: 'Tanque',
      boss: 'Jefe',
      armored: 'Blindado',
      flyer: 'Volador',
    },
    rules: {
      title: 'Reglas de Defensa de torres',
      objectiveTitle: 'Objetivo',
      objective:
        'Colaborad para que ningún enemigo llegue a la base. Sobrevivid a todas las oleadas del modo elegido para ganar. Si la salud compartida de la base llega a cero, todos pierden.',
      buildTitle: 'Construcción',
      build:
        'En tu turno, gasta oro para colocar torres en cualquier casilla libre que no sea el camino, mejora tus torres hasta el nivel 3 o véndelas por un reembolso parcial. Pulsa Terminar turno cuando acabes.',
      wavesTitle: 'Oleadas',
      waves:
        'Cuando todos los jugadores terminan su turno, se ejecuta la oleada. Los enemigos siguen el camino y tus torres disparan al más cercano a la base. Los que llegan al final dañan la base. Cada quinta oleada trae un jefe.',
      goldTitle: 'Oro',
      gold: 'Ganas oro cuando tus torres derrotan enemigos y todos reciben una bonificación por cada oleada superada. Gástalo con cabeza: en las curvas del camino las torres alcanzan más tramo.',
      towersTitle: 'Torres',
      towersBody:
        'Flecha: barata y rápida. Cañón: daño en área, solo terrestre. Hielo: ralentiza enemigos. Francotirador: gran alcance y daño. Tesla: el rayo en cadena golpea hasta a tres enemigos. Elige para cada torre el primer, último, más fuerte o más cercano enemigo.',
      enemiesTitle: 'Enemigos',
      enemies:
        'Los corredores son rápidos. Los tanques son lentos y resistentes. Los blindados ignoran los golpes débiles, así que usa cañones, francotiradores y mejoras. Los voladores esquivan los cañones, así que mantén cerca flechas, hielo, tesla o francotiradores. Cada quinta oleada llega un jefe.',
    },
    gameOver: {
      won: 'Base defendida',
      lost: 'Base caída',
      draw: 'Fin de la partida',
      messages: {
        won: 'Tu equipo sobrevivió a todas las oleadas. ¡Bien defendido!',
        lost: 'El enemigo ha roto la defensa. Reconstruye e inténtalo de nuevo.',
        draw: 'La partida terminó.',
      },
    },
  },
};
