export const enMessages = {
  tower_defense_v1: {
    name: 'Tower Defense',
    description:
      'Co-op turn-based tower defense - build, upgrade and hold the line against every wave',
    summary:
      'Team up, place towers along the enemy path, and survive every wave before the base falls.',
    variants: {
      quick: { name: 'Quick', description: '6 waves' },
      classic: { name: 'Classic', description: '12 waves' },
      marathon: { name: 'Marathon', description: '20 waves' },
      endless: { name: 'Endless', description: 'Until the base falls' },
    },
    landing: {
      meta: {
        title: 'Tower Defense - Free Online Co-op Strategy Game | Arcadeum',
        description:
          'Play Tower Defense online for free on Arcadeum. Build and upgrade towers, team up with friends or AI bots, and survive every wave. 1-4 players, no download.',
        keywords:
          'tower defense, strategy game, co-op, multiplayer, online, free, turn-based, wave defense',
      },
      hero: {
        title: 'Tower Defense',
        subtitle:
          'Build towers, upgrade your defense and hold the base against wave after wave of enemies.',
        ctaQuickplay: 'Play vs AI',
        ctaQuickplayError: 'Failed to create game',
        createRoom: 'Create Room',
        browseRooms: 'Browse Rooms',
      },
      highlights: {
        players: {
          title: '1-4 Players',
          body: 'Defend solo or team up with friends and AI bots',
        },
        towers: {
          title: '5 tower types',
          body: 'Arrow, cannon, frost, sniper and tesla towers with three upgrade levels',
        },
        waves: {
          title: 'Escalating Waves',
          body: 'Runners, tanks and bosses test your defense every round',
        },
        coop: {
          title: 'Co-op Strategy',
          body: 'Share one base, spend your own gold and win together',
        },
      },
      steps: {
        create: {
          title: 'Create a room',
          body: 'Pick a mode (6, 12, 20 or endless waves), a difficulty and a theme.',
        },
        join: {
          title: 'Invite your team',
          body: 'Share the room link or add AI bots to fill the seats.',
        },
        play: {
          title: 'Build and defend',
          body: 'Place towers on your turn, then watch the wave play out.',
        },
      },
      themes: {
        title: 'Choose your battlefield',
        subtitle: 'Every theme re-skins the map, towers and effects.',
      },
      sections: {
        faqTitle: 'Tower Defense FAQ',
        faqKicker: 'Questions',
        rulesKicker: 'Rules',
        themesKicker: 'Themes',
        themesCta: 'Play this theme',
        highlightsTitle: 'Why you will love it',
        highlightsKicker: 'Highlights',
        howToPlayTitle: 'How to play Tower Defense',
        howToPlayKicker: 'Get started',
        howToPlayIntro:
          'Take turns building, then watch the wave. Survive them all to win together.',
        finalCtaTitle: 'Ready to defend the base?',
        finalCtaSubtitle: 'Start a free room in seconds. No download needed.',
        backToGames: 'Back to games',
        heroEyebrow: 'Co-op strategy',
        heroIntro:
          'Place arrow, cannon, frost and sniper towers, upgrade them with the gold your kills earn, and stop every enemy before it reaches the base.',
        heroCategory: 'Strategy',
        playersBadge: '1-4 players',
        durationBadge: '10-25 min',
        difficultyBadge: 'Medium',
        chipTowers: '5 tower types',
        chipWaves: 'Boss waves',
        chipCoop: 'Co-op',
        chipAiBots: 'AI bots',
        tipCreate: 'Quick is a great first game.',
        tipJoin: 'Bots can fill any empty seat.',
        tipPlay: 'Corners where the path bends are the best spots.',
      },
      faq: {
        rules: {
          question: 'How does Tower Defense work?',
          answer:
            'Players take turns spending gold to build and upgrade towers. When everyone has ended their turn, the wave runs automatically and your towers fire at the enemies on the path.',
        },
        coop: {
          question: 'Is it cooperative or competitive?',
          answer:
            'It is fully cooperative. All players share one base. You win together by surviving every wave, and lose together if the base falls.',
        },
        solo: {
          question: 'Can I play alone?',
          answer:
            'Yes. Play solo, or add AI bots as teammates. Enemies get a little tougher with more players.',
        },
        towers: {
          question: 'What do the towers do?',
          answer:
            'Arrow towers are cheap and fast. Cannons deal splash damage to ground enemies. Frost towers slow enemies. Snipers hit hard from far away. Tesla towers chain lightning between enemies, and you can set each tower to target the first, last, strongest or closest enemy. Each tower can be upgraded twice.',
        },
        gold: {
          question: 'How do I earn gold?',
          answer:
            'You get gold when your towers defeat enemies, and everyone gets a bonus for clearing a wave. Spend it on new towers or upgrades.',
        },
        modes: {
          question: 'How long is a game?',
          answer:
            'Quick has 6 waves, Classic has 12, Marathon has 20 and Endless lasts until the base falls. Pick Easy, Normal or Hard. Most games take 10 to 25 minutes.',
        },
        offline: {
          question: 'Can I play offline?',
          answer:
            'Yes. Tower Defense works offline against AI bots once the game has loaded.',
        },
        free: {
          question: 'Is it free?',
          answer: 'Yes. Tower Defense is free to play with no download.',
        },
      },
    },
    lobby: {
      difficultyTitle: 'Difficulty',
      difficultyHint: 'Changes starting gold, base health and enemy toughness.',
      difficulty: {
        easy: {
          name: 'Easy',
          description: 'More gold and base health, weaker enemies',
        },
        normal: { name: 'Normal', description: 'The standard challenge' },
        hard: {
          name: 'Hard',
          description: 'Less gold and base health, tougher enemies',
        },
      },
      mode: 'Game length',
      modeHint: 'How many waves your team must survive.',
      startWithBots: 'Start with bots',
    },
    game: {
      boardAria: 'Tower defense map, {{width}} by {{height}} tiles',
      tileAria: 'Tile {{x}}, {{y}}',
      pathAria: 'Enemy path, tile {{x}}, {{y}}',
      towerAria: '{{tower}} tower, level {{level}}, tile {{x}}, {{y}}',
      yourTurn: 'Your turn: build and upgrade, then end your turn',
      waiting: 'Waiting for {{name}} to finish building',
      waveLabel: 'Wave {{wave}} / {{total}}',
      waveLabelEndless: 'Wave {{wave}}',
      baseLabel: 'Base',
      goldLabel: 'Gold',
      killsLabel: 'Kills',
      endTurn: 'End turn',
      startWave: 'Start wave',
      ready: 'Ready',
      building: 'Building',
      you: 'You',
      nextWave: 'Next wave: {{count}} enemies',
      bossIncoming: 'Boss incoming',
      replaying: 'Wave {{wave}} in progress',
      skip: 'Skip',
      playback: 'Playback',
      pause: 'Pause',
      resume: 'Resume',
      speedAria: 'Playback speed {{speed}}x',
      previewLabel: 'Wave {{wave}} enemies',
      pickTower: 'Pick a tower, then tap a free tile',
      placing: 'Placing {{tower}}. Tap a free tile.',
      cancelPlacing: 'Cancel',
      notEnoughGold: 'Not enough gold',
      notYourTurn: 'Wait for your turn',
      summary: {
        title: 'Wave {{wave}} complete',
        killed: '{{killed}} of {{total}} defeated',
        leaked: '{{count}} got through',
        baseDamage: 'The base took {{damage}} damage',
        earned: 'Your kills: +{{gold}} gold',
        bonus: 'Wave bonus: +{{gold}} gold',
        dismiss: 'Continue',
      },
      sound: 'Sound effects',
      invalidTile: 'You can only build on grass tiles, not on the enemy path',
      banner: 'Wave {{wave}}',
      bannerBoss: 'Boss wave {{wave}}',
      hint: {
        title: 'How to start',
        step1: 'Pick a tower below, then tap a grass tile to build it.',
        step2: 'Corners where the path bends are the best spots.',
        step3: 'Press Start wave when you are ready.',
        rules: 'How to play',
        dismiss: 'Got it',
      },
      autoStart: 'Auto-start waves',
      autoStartIn: 'Next wave in {{seconds}}s',
      confirm: {
        label: 'Confirm placement',
        build: 'Build {{tower}} ({{cost}})',
      },
      target: {
        first: 'First',
        last: 'Last',
        strongest: 'Strongest',
        closest: 'Closest',
        firstHint: 'Enemy furthest along the path',
        lastHint: 'Enemy closest to the entrance',
        strongestHint: 'Enemy with the most health',
        closestHint: 'Enemy nearest to this tower',
      },
      info: {
        target: 'Targeting',
        level: 'Level {{level}}',
        maxLevel: 'Max level',
        damage: 'Damage',
        range: 'Range',
        rate: 'Fire rate',
        rateValue: 'Every {{steps}} steps',
        owner: 'Built by {{name}}',
        upgrade: 'Upgrade ({{cost}})',
        sell: 'Sell (+{{gold}})',
        close: 'Close',
        ownOnly: 'Only the builder can change this tower',
      },
      announce: {
        yourTurn: 'Your turn to build',
        waveStarted: 'Wave {{wave}} started',
        waveCleared: 'Wave {{wave}} complete',
        towerBuilt: '{{tower}} built at tile {{x}}, {{y}}',
        towerUpgraded: '{{tower}} upgraded to level {{level}}',
        towerSold: '{{tower}} sold',
        waveResult:
          'Wave {{wave}} complete: {{killed}} of {{total}} defeated, base health {{health}}',
        won: 'Base defended',
        lost: 'Base fallen',
      },
      stats: {
        defeated: 'Enemies defeated',
        goldSpent: 'Gold spent',
        newBest: 'New best run',
        best: 'Best run',
        bestValue: '{{waves}} waves on {{level}}',
        waves: 'Waves survived',
        towers: 'Towers built',
        kills: 'Kills',
      },
    },
    towers: {
      arrow: {
        name: 'Arrow',
        description: 'Cheap and fast. A solid all-rounder.',
      },
      cannon: {
        name: 'Cannon',
        description: 'Splash damage hits groups of enemies.',
      },
      frost: {
        name: 'Frost',
        description: 'Slows enemies so other towers can finish them.',
      },
      sniper: {
        name: 'Sniper',
        description: 'Huge range and damage, but reloads slowly.',
      },
      tesla: {
        name: 'Tesla',
        description: 'Chain lightning jumps to nearby enemies.',
      },
    },
    enemies: {
      grunt: 'Grunt',
      runner: 'Runner',
      tank: 'Tank',
      boss: 'Boss',
      armored: 'Armored',
      flyer: 'Flyer',
    },
    rules: {
      title: 'Tower Defense Rules',
      objectiveTitle: 'Objective',
      objective:
        'Work together to stop every enemy from reaching the base. Survive all the waves of the chosen mode to win. If the shared base health reaches zero, everyone loses.',
      buildTitle: 'Building',
      build:
        'On your turn, spend gold to place towers on any free tile that is not on the path, upgrade your own towers up to level 3, or sell them for a partial refund. Press End turn when you are done.',
      wavesTitle: 'Waves',
      waves:
        'When every player has ended their turn, the wave runs. Enemies follow the path and your towers shoot the one closest to the base. Enemies that reach the end damage the base. Every fifth wave brings a boss.',
      goldTitle: 'Gold',
      gold: 'You earn gold when your towers defeat enemies, and everyone gets a bonus for each cleared wave. Spend it wisely: corners where the path bends let towers reach more of it.',
      towersTitle: 'Towers',
      towersBody:
        'Arrow: cheap and fast. Cannon: splash damage, ground only. Frost: slows enemies. Sniper: long range, heavy damage. Tesla: chain lightning hits up to three enemies. Set each tower to target the first, last, strongest or closest enemy.',
      enemiesTitle: 'Enemies',
      enemies:
        'Runners are fast. Tanks are slow and tough. Armored enemies shrug off weak hits, so use cannons, snipers and upgrades. Flyers skip past cannons, so keep arrows, frost, tesla or snipers nearby. A boss arrives every fifth wave.',
    },
    gameOver: {
      won: 'Base defended',
      lost: 'Base fallen',
      draw: 'Game over',
      messages: {
        won: 'Your team survived every wave. Well defended!',
        lost: 'The enemy broke through. Rebuild and try again.',
        draw: 'The game ended.',
      },
    },
  },
};
