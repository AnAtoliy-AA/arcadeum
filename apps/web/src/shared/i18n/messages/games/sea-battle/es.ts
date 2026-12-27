import { appConfig } from '../../../../config/app-config';

const APP = appConfig.appName;

export const esMessages = {
  sea_battle_v1: {
    name: 'Batalla Naval',
    a11y: {
      yourFleet: 'Tu flota',
      opponentBoard: 'Tablero de {{player}}',
      cell: '{{cell}}, {{state}}',
      empty: 'vacía',
      ship: 'tu barco',
      hit: 'impacto',
      miss: 'agua',
      sunk: 'barco hundido',
      shot: 'Disparo a {{cell}} en el tablero de {{player}}: {{result}}',
      shots: '{{count}} disparos nuevos en el tablero de {{player}}',
      sunkShip: 'Se hundió un barco en el tablero de {{player}}',
    },
    description: 'Clásico juego de combate naval para hasta 6 jugadores',
    colors: {
      ship: 'Barco',
      hit: 'Impacto',
      miss: 'Fallo',
      empty: 'Vacío',
    },
    challengePlayer: '¿Desafiar a {{name}} a Batalla Naval?',
    tutorial: {
      s1: {
        title: 'Esconde tu flota',
        body: 'Coloca los cinco barcos en tu cuadrícula antes de la batalla. No pueden solaparse ni tocarse - haz clic para colocar y gira con el botón.',
      },
      s2: {
        title: 'Fuego a discreción',
        body: 'En tu turno haz clic en una casilla de las aguas del rival. Los impactos se marcan en rojo, los fallos en blanco - triangula y cázalos.',
      },
      s3: {
        title: 'Hunde para ganar',
        body: 'Todas las casillas de un barco deben recibir impacto para hundirlo. Hunde toda la flota enemiga para llevarte la victoria.',
      },
      s4: {
        title: 'Puesto de batalla',
        body: 'Ajusta el sonido y la música, ve a pantalla completa para ver mejor o abre el libro de Reglas en plena batalla desde este panel.',
      },
    },
    rules: {
      title: 'Reglas del Juego',
      headers: {
        objective: 'Objetivo',
        gameplay: 'Jugabilidad',
        placement: 'Colocación de Barcos',
        battle: 'Fase de Batalla',
        ships: 'Tu Flota',
      },
      objective:
        '¡Hunde todos los barcos enemigos antes de que hundan los tuyos! El último jugador con barcos restantes gana.',
      gameplay:
        'El juego tiene dos fases: Colocación y Batalla. Primero, coloca secretamente tus barcos en tu cuadrícula de 10×10. Luego turnaos para disparar a las cuadrículas de los oponentes para encontrar y hundir sus barcos.',
      placement:
        'Coloca los 5 barcos en tu cuadrícula antes de que comience la batalla. Los barcos no pueden superponerse ni tocarse. Haz clic para colocar, usa el botón para rotar.',
      battle:
        'En tu turno, haz clic en la cuadrícula de un oponente para disparar. Los aciertos se marcan en rojo, los fallos en blanco. ¡Cuando todas las celdas de un barco son golpeadas, se hunde!',
      ships: `• Portaaviones (5 celdas) - El barco más grande
• Acorazado (4 celdas) - Crucero pesado
• Crucero (3 celdas) - Barco de ataque rápido
• Submarino (3 celdas) - Embarcación sigilosa
• Destructor (2 celdas) - Pequeño pero ágil`,
    },
    variants: {
      classic: {
        name: 'Clásico',
        description: 'Tema tradicional de batalla naval',
      },
      modern: {
        name: 'Moderno II',
        description: 'Guerra naval moderna',
      },
      pixel: {
        name: 'Pixel Art',
        description: 'Estilo pixel art retro',
      },
      cartoon: {
        name: 'Dibujos animados',
        description: 'Divertidos personajes de dibujos animados',
      },
      cyber: {
        name: 'Cyberpunk',
        description: 'Guerra de neón de alta tecnología',
      },
      vintage: {
        name: 'Vintage',
        description: 'Viejo mapa marítimo',
      },
      nebula: {
        name: 'Nebulosa',
        description: 'Flota del espacio profundo',
      },
      forest: {
        name: 'Bosque',
        description: 'Operaciones de camuflaje',
      },
      sunset: {
        name: 'Atardecer',
        description: 'Compromiso al atardecer',
      },
      monochrome: {
        name: 'Noir',
        description: 'Estilo monocromático elegante',
      },
    },
    table: {
      state: {
        yourBoard: 'Tu tablero',
        opponentBoard: 'Tablero oponente',
        shipsRemaining: 'Barcos restantes',
        shipsPalette: 'Barcos para colocar',
        vertical: 'Vertical',
        horizontal: 'Horizontal',
        cells: 'Celdas',
      },
      players: {
        you: 'Tú',
        alive: 'Vivo',
        eliminated: 'Eliminado',
        yourTurn: 'Tu turno',
        yourTurnAttack: '🎯 ¡Tu turno! - ¡Ataca a un oponente!',
        placeShips: 'Coloca tus barcos',
        waitingFor: 'Esperando a {{player}}...',
        targetBadge: 'Objetivo',
        defendingBadge: 'Defendiendo',
        opponentBadge: 'Oponente',
      },
      phase: {
        lobby: 'Vestíbulo',
        placement: 'Colocación',
        battle: 'Batalla',
        completed: 'Juego Terminado',
      },
      actions: {
        start: 'Iniciar Juego',
        starting: 'Iniciando...',
        confirmPlacement: 'Confirmar Colocación',
        rotate: 'Rotar',
        challenge: 'Desafío',
        fire: '¡Fuego!',
        autoPlace: 'Auto Colocar',
        randomize: 'Aleatorio',
        resetPlacement: 'Reiniciar',
        waitingForOthers: 'Esperando a otros...',
        dragHint: 'Arrastra al tablero · Haz clic para seleccionar',
      },
      attack: {
        hit: '¡Impacto!',
        miss: 'Fallo',
        sunk: '¡Hundido!',
        shipSunk: '¡{{ship}} ha sido hundido!',
      },
      lobby: {
        players: 'Jugadores',
        waitingToStart: 'Esperando a que comience el juego...',
        playersInLobby: 'Jugadores en el vestíbulo',
        needTwoPlayers: 'Se necesitan al menos 2 jugadores',
        maxFourPlayers: 'Máximo 4 jugadores',
        hostCanStart: "Haz clic en 'Iniciar Juego' cuando estés listo",
        waitingForHost: 'Esperando al anfitrión',
        hostControls: 'Controles del Anfitrión',
        theme: 'Tema',
        roomInfo: 'Información de la Sala',
        host: 'Anfitrión',
      },
      victory: {
        title: '¡Victoria!',
        message: '¡Has hundido todos los barcos enemigos!',
      },
      defeat: {
        title: 'Derrota',
        message: 'Todos tus barcos han sido hundidos.',
      },
      controlPanel: {
        spectating: 'Espectando',
        fullscreen: 'Pantalla completa',
        exitFullscreen: 'Salir de pantalla completa',
        enterFullscreen: 'Entrar en pantalla completa',
        rules: 'Reglas',
        leaveRoom: 'Salir',
        leaveConfirmMessage:
          '¿Estás seguro de que quieres salir de la partida? Serás eliminado de la lista de participantes.',
        exitRoom: 'Salir',
        exitRoomTooltip: 'Volver al vestíbulo pero mantenerte en el juego',
        leaveGameTooltip: 'Eliminarte del juego y volver al vestíbulo',
      },
      chat: {
        title: 'Chat de Batalla',
        empty: 'No hay mensajes aún',
        send: 'Enviar',
        show: 'Mostrar Chat',
        hide: 'Ocultar Chat',
        placeholder: 'Escribe un mensaje...',
      },
      fieldStatus: {
        yourField: 'Tu Campo',
        opponentField: 'Campo Oponente',
        explored: 'Explorado',
        unexplored: 'No Explorado',
        hits: 'Impactos',
        misses: 'Fallos',
        damaged: 'dañado',
        opened: 'abierto',
        shipsAlive: 'Barcos Vivos',
        shipsSunk: 'Barcos Hundidos',
        shipCells: 'Celdas de Barcos',
      },
    },
    teamMode: {
      enableLabel: 'Modo equipo',
      disableLabel: 'Desactivar modo equipo',
      hideShipsLabel: 'Ocultar barcos a tus compañeros',
      teammateBadge: 'Compañero',
      cannotAttackTeammate: 'No puedes atacar a un compañero',
      description:
        'Juega en equipos. Configura el número de equipos y los tamaños - los jugadores pueden elegir o ser asignados por el anfitrión.',
      setup: {
        title: 'Configuración de equipos',
        teamNamePlaceholder: 'Nombre del equipo',
        teamColorLabel: 'Color',
        slotCountLabel: 'Espacios',
        addTeam: 'Añadir equipo',
        removeTeam: 'Eliminar equipo',
        addBot: 'Añadir bot',
        removeBot: 'Eliminar',
        totalSlots: 'Espacios totales: {{used}} / {{max}}',
        maxPlayers: 'Máx. jugadores:',
        minTeamsHint: 'Se requieren al menos 2 equipos',
        maxTeamsHint: 'Hasta 4 equipos (cada uno con al menos 2 jugadores)',
        minSizeHint: 'Cada equipo necesita al menos 2 espacios',
      },
      slots: {
        joinTeam: 'Unirse al equipo',
        leaveTeam: 'Salir del equipo',
        moveTo: 'Mover a {{team}}',
        botLabel: 'Bot',
        emptySlot: 'Espacio libre',
      },
      unassigned: {
        title: 'Sin asignar',
        empty: 'Todos están en un equipo',
      },
      start: {
        disabledNotFull:
          'Todos los espacios deben estar ocupados antes de iniciar',
        disabledNotEnoughTeams: 'Se requieren al menos 2 equipos',
      },
      errors: {
        roomFull: 'La sala no puede superar 8 jugadores en modo equipo',
        teamFull: 'Este equipo está lleno',
        teamNotFound: 'Equipo no encontrado',
        notHost: 'Solo el anfitrión puede cambiar la configuración del equipo',
      },
      chat: {
        channelTeam: 'Equipo',
        channelAll: 'Todos',
        channelPrivate: 'Privado',
      },
      banner: {
        eliminatedSpectator:
          'Has sido eliminado. Aún puedes chatear con tu equipo y ver la batalla.',
        teamWon: '¡{{team}} gana!',
      },
    },
    landing: {
      meta: {
        title: `Batalla Naval Online Gratis (Hundir la Flota) - Jugar con Amigos o Bot | ${APP}`,
        description: `Juega a Batalla Naval (Hundir la Flota) online gratis sin registro en ${APP}. Modos para 2-4 jugadores: reta a tus amigos por enlace o compite contra la IA. Mejores tácticas y más de 10 temas visuales.`,
        ogTitle:
          'Batalla Naval Online Gratis (Hundir la Flota) - Multijugador con Amigos o IA',
        ogDescription:
          'Coloca tu flota en la cuadrícula 10×10, dispara a las coordenadas enemigas y hunde todos los barcos. Juega gratis en el navegador sin descargas.',
        keywords:
          'batalla naval, batalla naval online, jugar batalla naval, hundir la flota online, batalla naval gratis, jugar batalla naval con amigos, batalla naval multijugador',
      },
      hero: {
        title: 'Batalla Naval',
        tagline:
          'Juega al clásico Batalla Naval online - gratis y multijugador',
        intro: `Batalla Naval es el atemporal juego de combate naval en el que dos o más almirantes colocan sus flotas en secreto sobre una cuadrícula 10×10 y se intercambian salvas hasta que sólo queda una flota a flote. En ${APP} puedes jugar a Batalla Naval directamente en el navegador - sin descargas ni registros - con amigos, desconocidos o contra bots de IA.`,
        ctaPlay: 'Crear una sala de Batalla Naval',
        ctaRooms: 'Ver salas abiertas',
        ctaQuickplay: 'Jugar contra IA ahora',
        ctaQuickplayError: 'No se pudo iniciar la partida - inténtalo de nuevo',
        ctaPlayHuman: 'Buscar oponente humano',
        ctaGroupLabel: 'Inicio rápido de Batalla Naval',
        eyebrow: 'Gratis · 2-4 jugadores · Sin registro',
        chips: [
          'En el navegador',
          'Juega contra bots IA',
          'Modo equipos',
          '10+ temas',
        ],
      },
      sections: {
        highlightsKicker: `Por qué ${APP}`,
        howToKicker: 'Cuatro pasos · ~20 minutos',
        themesKicker: 'Elige tu flota',
        themesTitle: '10+ temas, un solo juego',
        themesLead:
          'Diez estilos de tablero, tú eliges. Mismo juego, distinto ambiente - cámbialo cuando quieras en el lobby.',
        rulesKicker: 'Referencia',
        strategyKicker: 'Afina tu puntería',
        aboutKicker: 'Sobre el juego',
        faqKicker: 'FAQ',
      },
      strategy: {
        title: 'Estrategia de Batalla Naval: cómo ganar más partidas',
        intro:
          'La Batalla Naval (Battleship) es un juego de probabilidades y eliminación progresiva. Unos pocos hábitos separan al jugador casual del almirante que hunde primero una y otra vez.',
        tips: {
          hunt: {
            title: 'Caza y remata tras un impacto',
            body: 'Después de un impacto, dispara a las casillas adyacentes en una de las cuatro direcciones hasta que el barco se hunda. En cuanto caiga, vuelve a tu patrón de búsqueda: la confirmación del hundimiento te indica qué casillas vecinas puedes ignorar.',
          },
          parity: {
            title: 'Busca en patrón de damero',
            body: 'El barco más corto ocupa dos casillas, así que disparar en damero garantiza tocar cada barco sin revisar todas las casillas. Reduce casi a la mitad lo que necesitas probar antes del primer impacto.',
          },
          edges: {
            title: 'Evita los bordes y las líneas obvias',
            body: 'Pegarse al borde parece seguro, pero los rivales humanos peinan primero el perímetro porque allí los barcos tienen menos huida posible. Aleja tu flota uno o dos espacios del margen.',
          },
          spread: {
            title: 'Distribuye, no agrupes',
            body: 'Pon cada barco en su propio cuadrante cuando puedas. Una flota agrupada se desploma en cadena: un solo impacto afortunado le regala al rival dos o tres hundimientos seguidos.',
          },
          memory: {
            title: 'Recuerda los fallos, no solo los impactos',
            body: `Los fallos también informan. Marca mentalmente las zonas muertas y, a mitad de partida, habrás reducido a la mitad el espacio de búsqueda. La mayoría de los temas de ${APP} ya marcan los fallos por ti.`,
          },
        },
      },
      about: {
        title: 'Sobre la Batalla Naval',
        paragraphs: [
          'La Batalla Naval, conocida internacionalmente como Battleship, es uno de los juegos de estrategia sobre cuadrícula más antiguos que aún se juegan. Mucho antes de los tableros de plástico, las reglas se dibujaban en hojas a cuadros: dos rivales, dos rejillas secretas de 10×10 y la emoción de cantar coordenadas una a una.',
          'A mediados del siglo XX la partida saltó del papel al plástico y se convirtió en clásico de las noches en familia, antes de pasar a las pantallas - versiones electrónicas de bolsillo, adaptaciones de PC y, ahora, multijugador nativo en el navegador.',
          `${APP} conserva la rejilla original de 10×10 y la flota de cinco barcos, pero añade lo que la versión en papel nunca tuvo: emparejamiento instantáneo, oponentes con IA, modo en equipos, diez temas visuales y enlaces de lobby que puedes compartir. Tanto si buscas una partida rápida contra el ordenador como una más larga contra otra persona, las reglas son las mismas que llevan un siglo discutiendo los almirantes.`,
        ],
      },
      board: {
        label: 'Vista previa en vivo',
        cycleHint: 'Toca para cambiar de tema',
        cycleAriaLabel: 'Cambiar vista previa de tema, actualmente {{variant}}',
      },
      highlights: {
        title: `Por qué jugar a Batalla Naval en ${APP}`,
        players: {
          title: '2 a 4 jugadores',
          body: 'Duelos cara a cara o batalla campal con hasta cuatro almirantes por sala.',
        },
        teams: {
          title: 'Modo equipos',
          body: 'Hasta cuatro equipos con tableros compartidos, chat de equipo privado y barcos ocultos opcionales.',
        },
        themes: {
          title: 'Más de 10 temas',
          body: 'Clásico, moderno, pixel-art, ciberpunk, nebulosa, vintage, atardecer y más.',
        },
        free: {
          title: 'Gratis e instantáneo',
          body: 'Sin instalaciones ni muros de pago. Abre una sala y comparte el enlace.',
        },
      },
      howToPlay: {
        title: 'Cómo jugar a Batalla Naval',
        steps: {
          create: {
            title: '1. Crea una sala',
            body: 'Elige un tema, invita amigos o añade bots de IA, elige duelo o modo equipos.',
          },
          place: {
            title: '2. Coloca tu flota',
            body: 'Arrastra tus cinco barcos a tu cuadrícula 10×10. Los barcos no pueden superponerse ni tocarse.',
          },
          fire: {
            title: '3. Dispara al enemigo',
            body: 'Por turnos elige una celda en la cuadrícula de cada oponente. Aciertos en rojo, fallos en blanco.',
          },
          win: {
            title: '4. Húndelos a todos',
            body: 'Gana el último almirante con al menos un barco a flote.',
          },
        },
      },
      faq: {
        title: 'Preguntas frecuentes',
        items: {
          free: {
            question: '¿Batalla Naval es gratis?',
            answer: `Sí. Batalla Naval en ${APP} es totalmente gratis y se juega en el navegador sin descargas.`,
          },
          players: {
            question: '¿Cuántos jugadores puede tener una partida?',
            answer:
              'De dos a cuatro jugadores por sala. El modo equipos permite hasta cuatro equipos de dos o más jugadores.',
          },
          friends: {
            question: '¿Cómo jugar a Batalla Naval online con amigos?',
            answer:
              'Haz clic en «Crear sala», elige la configuración y comparte el enlace directo con tu amigo para jugar al instante sin registro.',
          },
          shipsCount: {
            question: '¿Cuántos barcos y casillas hay en Batalla Naval?',
            answer:
              'El juego utiliza una cuadrícula de 10×10 (100 casillas). La flota está compuesta por barcos de 1 a 4 casillas (acorazados, cruceros, destructores y submarinos) que no pueden tocarse.',
          },
          bestPlacement: {
            question:
              '¿Cuál es la mejor colocación de barcos en Batalla Naval?',
            answer:
              'La táctica más eficaz consiste en alinear los barcos grandes a lo largo de los bordes exteriores del tablero y dispersar los submarinos de 1 casilla en el centro.',
          },
          ai: {
            question: '¿Puedo jugar contra la computadora?',
            answer:
              'Sí. Puedes rellenar cualquier hueco con un bot de IA para practicar solo o completar un grupo pequeño.',
          },
          duration: {
            question: '¿Cuánto dura una partida de Batalla Naval?',
            answer:
              'Una partida típica dura unos 20 minutos, dependiendo del número de jugadores y la rapidez con la que disparen.',
          },
          rules: {
            question: '¿Cuáles son las reglas de Batalla Naval?',
            answer:
              'Cada jugador coloca en secreto una flota en una cuadrícula 10×10, luego los jugadores se turnan para disparar a una celda en la cuadrícula de cada oponente. Los aciertos se marcan en rojo y los fallos en blanco. Cuando todas las celdas de un barco son alcanzadas, el barco se hunde. Gana el último jugador con al menos un barco a flote.',
          },
          parity: {
            question:
              '¿Qué es el método de búsqueda por paridad en Batalla Naval?',
            answer:
              'Dado que los barcos de varias celdas ocupan al menos dos casillas adyacentes, disparar según un patrón de tablero de ajedrez garantiza encontrar todos los barcos reduciendo los turnos de búsqueda a la mitad.',
          },
          mobile: {
            question: '¿Puedo jugar a Batalla Naval en móviles?',
            answer:
              'Sí. Batalla Naval funciona directamente en el navegador de tu móvil con controles táctiles optimizados, enlaces instantáneos y sin descargas.',
          },
        },
      },
      finalCta: {
        title: '¿Listo para jugar?',
        subtitle: 'Abre una sala y comparte el enlace - tu flota te espera.',
      },
      breadcrumb: {
        home: 'Inicio',
        games: 'Juegos',
        seaBattle: 'Batalla Naval',
      },
    },
  },
};
