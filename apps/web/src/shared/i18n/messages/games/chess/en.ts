import { enBoard, enSettings } from './board-en';
import { enClock } from './clock-en';
import { enControls } from './controls-en';
import { enTools } from './tools-en';
import { enEndReasons } from './end-reasons-en';
import { enMoveList } from './move-list-en';
import { enPlay } from './play-en';
import { enPuzzleA11y } from './puzzle-a11y-en';
import { enThemes } from './themes-en';

export const enMessages = {
  chess_v1: {
    moveList: enMoveList,
    board: enBoard,
    settings: enSettings,
    clock: enClock,
    controls: enControls,
    tools: enTools,
    endReason: enEndReasons,
    play: enPlay,
    puzzleA11y: enPuzzleA11y,
    puzzleThemes: enThemes,
    name: 'Chess',
    description:
      'The classic strategy board game with full rules including castling, en passant, and promotion',
    summary:
      'Challenge friends or bots to a game of chess with standard or Chess960 variants and optional time controls.',
    landing: {
      meta: {
        title:
          'Play Chess Online Free - Stockfish 19, 20 AI Bots, 6 Variants | Arcadeum',
        description:
          'Play chess online free with Stockfish 19 engine, 20 AI bot personalities, 6 variants (Chess960, Crazyhouse, Atomic), Puzzle Rush, live analysis, game review with accuracy scores, endgame tablebases, tournaments, and auto-matchmaking - no signup, no download.',
        keywords:
          'play chess online free, chess game online, multiplayer chess, chess960, bullet chess, blitz chess, rapid chess, daily chess, stockfish 19, chess puzzles, puzzle rush, chess analysis, endgame tablebase, syzygy, play chess with friends, online chess engine, AI chess bot, chess variants, atomic chess, crazyhouse, king of the hill, three-check chess, chess tournaments, chess clubs, online chess game, real-time chess, chess without signup, free chess no download, chess game review, accuracy scores chess',
        howToPlayTitle: 'How to play {{gameName}}',
      },
      hero: {
        title: 'Chess - The Ultimate Strategy Game',
        subtitle:
          'Powered by Stockfish 19. Bullet, blitz, rapid, daily, and Chess960. Play against friends, 20 AI personalities, or the entire community.',
        createRoom: 'Create a room',
        ctaQuickplay: 'Play vs AI now',
        ctaQuickplayError: "Couldn't start a game - try again",
        browseRooms: 'Browse rooms',
        backToGames: '← Games',
      },
      highlights: {
        players: {
          title: '2 players + 20 AI bots',
          body: 'Challenge a friend or pick from 20 unique bot personalities rated 400–2800, each with distinct play styles and opening repertoires.',
        },
        variants: {
          title: '6 game variants',
          body: 'Standard, Chess960, King of the Hill, Three-Check, Crazyhouse, and Atomic - each with unique win conditions.',
        },
        clock: {
          title: 'Every time control',
          body: 'Bullet (1+0, 2+1), Blitz (3+0, 5+0, 5+3), Rapid (10+0, 15+10), Classical (30+0), and Daily correspondence (1–14 days per move).',
        },
      },
      steps: {
        create: {
          title: 'Create a room',
          body: 'Pick a variant, time control, and visual theme. Public or invite-only.',
        },
        join: {
          title: 'Invite a friend or add a bot',
          body: 'Share the link, use Quick Play matchmaking, or start with a bot for instant play.',
        },
        play: {
          title: 'Play, analyze, and improve',
          body: 'Real-time Stockfish 19 analysis, takeback, PGN import, and post-game review with accuracy scores.',
        },
      },
      faq: {
        chess960: {
          question: 'What is Chess960?',
          answer:
            'Chess960 (Fischer Random) uses a randomized starting position with 960 possible setups. The castling rules are adapted, but all other chess rules remain the same.',
        },
        clock: {
          question: 'How do time controls work?',
          answer:
            'Each player has a clock. When it is your turn, your clock counts down. If your time runs out, you lose. Some controls add time after each move (increment). Bullet games run 1–2 minutes, blitz 3–5 minutes, rapid 10–15 minutes.',
        },
        promotion: {
          question: 'How does pawn promotion work?',
          answer:
            'When a pawn reaches the opposite end of the board, you must promote it to a queen, rook, bishop, or knight.',
        },
        stockfish: {
          question: 'What is Stockfish 19?',
          answer:
            "Stockfish 19 is the latest release of the world's strongest open-source chess engine. It uses the SFNNv16 neural network architecture and powers all live analysis, game review, and AI bot difficulty on Arcadeum Games.",
        },
        takeback: {
          question: 'Can I undo a move?',
          answer:
            'Yes - use the Takeback button to request an undo. Your opponent must accept before the move is reverted. Available in both casual and rated games.',
        },
        puzzlerush: {
          question: 'What is Puzzle Rush?',
          answer:
            'Puzzle Rush is a timed puzzle mode. In Survival, you get 3 lives and try to solve as many puzzles as possible. In Timed mode, you have 3 minutes to solve as many as you can.',
        },
        tablebases: {
          question: 'What are Syzygy endgame tablebases?',
          answer:
            'Syzygy endgame tablebases provide mathematically perfect play for any position with 7 or fewer pieces on the board, showing instant theoretical win, draw, or loss.',
        },
        mobile: {
          question: 'Can I play chess on mobile without installing an app?',
          answer:
            'Yes. Arcadeum Games runs entirely in any modern mobile browser with full touch controls, responsive board resizing, and smooth piece dragging.',
        },
        pgn: {
          question: 'Can I import and export PGN or FEN positions?',
          answer:
            'Yes. The analysis board supports one-click PGN copy/paste, FEN position setup, and custom board editing for post-game study.',
        },
        free: {
          question: 'Is chess analysis and game review really 100% free?',
          answer:
            'Yes. Full-depth Stockfish 19 analysis, evaluation graphs, accuracy scores, and mistake classification are completely free with zero limits or paywalls.',
        },
      },
      advantages: {
        kicker: 'Why Players Choose Arcadeum Games',
        title: 'Everything you need to play, learn, and improve',
        items: [
          {
            key: 'engine',
            title: 'Stockfish 19 Engine',
            body: 'Live analysis powered by Stockfish 19 with the SFNNv16 neural network - the strongest open-source chess engine available. Real-time eval during every game.',
          },
          {
            key: 'bots',
            title: '20 AI Bot Personalities',
            body: 'Not just difficulty levels - 20 unique characters with distinct play styles, opening repertoires, time management, and personality-driven chat. Rated 400–2800.',
          },
          {
            key: 'variants',
            title: '6 Game Variants',
            body: 'Standard, Chess960 (Fischer Random), King of the Hill, Three-Check, Crazyhouse, and Atomic - each with unique win conditions and strategies.',
          },
          {
            key: 'friction',
            title: 'Zero Friction',
            body: 'No signup, no download, no app store. Open your browser and start playing in seconds. Works on any device with a web browser.',
          },
          {
            key: 'puzzles',
            title: 'Puzzle Rush & Tactics',
            body: 'Survival and timed puzzle modes, daily puzzles, themed tactical sets, and rating-tracked puzzle solving with streak tracking.',
          },
          {
            key: 'analysis',
            title: 'Game Review & Analysis',
            body: 'Post-game accuracy scores with A–F grades, move classification (brilliant/great/good/inaccuracy/mistake/blunder), evaluation graphs, and key moment detection.',
          },
          {
            key: 'tablebases',
            title: 'Endgame Tablebases',
            body: 'Syzygy tablebase lookup for positions with 7 or fewer pieces - perfect endgame play powered by the same databases used by grandmasters.',
          },
          {
            key: 'broadcast',
            title: 'Live Broadcast & Spectator',
            body: 'Watch live games with real-time engine evaluation, viewer counts, and spectator overlays. Broadcast your own games to the community.',
          },
          {
            key: 'training',
            title: 'Training Tools',
            body: 'Built-in coordinate trainer, board editor with presets, analysis board with multi-PV engine lines, and opening explorer with win/draw/loss statistics.',
          },
          {
            key: 'cosmetics',
            title: 'Board Themes & Cosmetics',
            body: 'Customize your experience with visual themes, board designs, piece sets, and seasonal cosmetic rewards through the Battle Pass.',
          },
          {
            key: 'battlepass',
            title: 'Seasonal Battle Pass',
            body: 'Earn XP from every game, level up through 50 tiers, and unlock exclusive rewards including coins, cosmetics, emotes, and titles.',
          },
          {
            key: 'anticheat',
            title: 'Fair Play Guaranteed',
            body: 'Advanced anti-cheat system with engine match rate analysis, move time variance detection, and statistical deviation monitoring for fair, competitive games.',
          },
        ],
      },
    },
    lobby: {
      variant: 'Variant',
      timeControl: 'Time control',
      timeControlHint:
        'Clock time for each player. Pick No clock for a relaxed game',
      unlimited: 'Unlimited',
      startWithBots: 'Start with bots',
      waitingForPlayers: 'Waiting for players…',
      minPlayers: 'Minimum 2 players',
      standard: 'Standard',
      chess960: 'Chess960',
      kingOfTheHill: 'King of the Hill',
      threeCheck: 'Three-Check',
      crazyhouse: 'Crazyhouse',
      atomic: 'Atomic',
      standardDesc: 'Classic starting position',
      chess960Desc: 'Randomized starting position',
      kingOfTheHillDesc: 'Win by reaching the center squares',
      threeCheckDesc: 'Win by checking 3 times',
      crazyhouseDesc: 'Captured pieces can be dropped',
      atomicDesc: 'Captures explode surrounding pieces',
      noClock: 'No clock',
      unlimitedTime: 'Unlimited time',
      bullet: 'Bullet',
      blitz: 'Blitz',
      rapid: 'Rapid',
      classical: 'Classical',
      daily: 'Daily',
      daysPerMove: '{{days}} day(s) per move',
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
      botPersonality: 'Bot Personality',
      selectBot: 'Select a bot',
    },
    profile: {
      notFound: 'Profile not found',
      games: 'Games',
      winRate: 'Win Rate',
      puzzleRating: 'Puzzle Rating',
      puzzlesSolved: 'Puzzles Solved',
      ratings: 'Ratings',
      style: 'Play Style',
      noGames: 'No games played yet',
      recentGames: 'Recent Games',
      challenge: 'Challenge',
    },
    clubs: {
      search: 'Search clubs...',
      noClubs: 'No clubs found',
      members: 'members',
    },
    spectator: {
      viewers: 'viewers',
      joinGame: 'Join Game',
    },
    matchmaking: {
      quickPlay: 'Quick Play',
      searching: 'Searching... {{time}}',
      position: '#{{position}} in queue',
      rating: 'Rating: {{rating}}',
      cancelled: 'Search cancelled',
    },
    history: {
      title: 'Game History',
      rating: 'Rating',
      peak: 'Peak',
      winRate: 'Win Rate',
      ratingTrend: 'Rating Trend',
      results: 'Results',
      topOpenings: 'Top Openings',
      recentGames: 'Recent Games',
      noGames: 'No games played yet',
    },
    tutorial: {
      s1: {
        title: 'Checkmate the king',
        body: 'Move your pieces across the 8×8 board to attack the enemy king. Trap it so it cannot escape and you win by checkmate.',
      },
      s2: {
        title: 'Moving pieces',
        body: 'Click one of your pieces to highlight its legal squares, then click a destination. Castling, en passant and promotion are all supported.',
      },
      s3: {
        title: 'Watch the clock',
        body: 'Your clock counts down on your turn - running out of time loses the game. Sound, music and share options live in this panel.',
      },
      s4: {
        title: 'Help when you need it',
        body: 'Open the Rules book any time for a refresher, use hints where available, and chat with your opponent while you play.',
      },
    },
    rules: {
      title: 'Chess Rules',
      objective: 'Objective',
      piecesText:
        '♔ King: one square in any direction. ♕ Queen: any distance, straight or diagonal. ♖ Rook: straight lines. ♗ Bishop: diagonals. ♘ Knight: an L-shaped jump. ♙ Pawn: one step forward (two from its start square), captures diagonally.',
      objectiveText:
        "Checkmate your opponent's king. The king is in checkmate when it is in check and there is no legal move to escape.",
      pieces: 'Pieces',
      special: 'Special Moves',
      castling:
        'King moves two squares toward a rook, and the rook jumps over the king. Must be unobstructed, king not in check, and neither piece moved.',
      enPassant:
        'A pawn can capture an opposing pawn that just moved two squares forward, as if it moved only one.',
      promotion:
        'A pawn reaching the opposite end promotes to a queen, rook, bishop, or knight.',
      drawConditions: 'Draw Conditions',
      drawStalemate: 'Stalemate (no legal moves, not in check)',
      drawFiftyMove: '50-move rule (50 moves without captures or pawn moves)',
      drawRepetition: 'Threefold repetition',
      drawMaterial: 'Insufficient material',
      gotIt: 'Got it',
    },
    gameOver: {
      won: 'You won!',
      lost: 'You lost.',
      draw: 'Draw.',
      messages: {
        won: 'Checkmate! You defeated your opponent. Ready for another round?',
        lost: 'Checkmate! Your opponent won. Want a rematch?',
        draw: 'The game ended in a draw. Try a different variant?',
      },
    },
    analysis: {
      title: 'Post-game analysis',
      view: 'View analysis',
      back: 'Back to result',
      centipawns: 'cp',
      empty: 'Not enough moves to analyze.',
      summary: {
        inaccuracies: 'Inaccuracies',
        mistakes: 'Mistakes',
        blunders: 'Blunders',
        turningPoint: 'Turning point',
        finalEval: 'Final evaluation',
      },
      quality: {
        good: 'Good',
        inaccuracy: 'Inaccuracy',
        mistake: 'Mistake',
        blunder: 'Blunder',
      },
    },
    review: {
      title: 'Game Review',
      accuracy: 'Accuracy',
      grade: 'Grade',
      moveBreakdown: 'Move Breakdown',
      evaluation: 'Evaluation',
      keyMoments: 'Key Moments',
    },
    coach: {
      title: 'Coach hints',
      hint: 'Hint',
      move: 'Suggested move: {{symbol}} to {{square}}',
      capture: 'Suggested move: {{symbol}} to {{square}}, capturing {{target}}',
      castleKing: 'Suggested move: castle kingside',
      castleQueen: 'Suggested move: castle queenside',
      promote:
        'Suggested move: {{symbol}} to {{square}}, promote to {{promotion}}',
    },
    actions: {
      move: 'Move piece',
      resign: 'Resign',
      rematch: 'Rematch',
      leave: 'Leave',
      draw: 'Draw',
      drawOffered: 'Draw Offered',
      acceptDraw: 'Accept Draw',
      declineDraw: 'Decline',
      takeback: 'Takeback',
      takebackOffered: 'Takeback Offered',
      acceptTakeback: 'Accept Takeback',
      declineTakeback: 'Decline',
      moveList: 'Move List',
      copyPGN: 'Copy PGN',
      importPgn: 'Import PGN',
    },
    chat: {
      move: '{{name}} moved {{notation}}',
      check: '{{name}} is in check!',
      checkmate: '{{name}} wins by checkmate!',
      castle: '{{name}} castled',
      capture: '{{name}} captured {{piece}}',
      promotion: '{{name}} promoted to {{piece}}',
      resign: '{{name}} resigned',
      draw: 'Game ended in a draw',
      joined: '{{name}} joined.',
      left: '{{name}} left.',
    },
    errors: {
      notYourTurn: 'Not your turn yet.',
      invalidMove: 'That is not a legal move.',
      gameOver: 'The game has ended.',
      gameNotStarted: 'The game has not started.',
    },
    status: {
      turn: "{{player}}'s turn",
      yourTurn: 'Your turn',
      movePlayed: '{{player}} played {{move}}',
      white: 'White',
      black: 'Black',
      toMove: 'to move',
      check: 'Check!',
      checkmate: 'Checkmate!',
      winner: '{{player}} won',
      draw: 'Draw',
      moves: '{{count}} moves',
      promotionTitle: 'Promote pawn to:',
      promotionHint: 'Choose the piece your pawn becomes',
      collapse: 'Collapse',
      showAll: 'Show all ({{count}})',
      copied: 'Copied!',
      spectating: 'Spectating',
      boardLabel: 'Chess board, {{color}} to move',
    },
    puzzles: {
      title: 'Chess Puzzles',
      subtitle: 'Solve tactical puzzles to improve your rating',
      loading: 'Loading puzzle...',
      noPuzzles: 'No puzzles available',
      yourTurn: 'Your turn - find the best move',
      opponentThinking: 'Opponent is thinking...',
      correct: 'Correct!',
      incorrect: 'Incorrect - try again',
      nextPuzzle: 'Next Puzzle',
      getHint: 'Get Hint',
      themes: 'Themes',
      rating: 'Rating',
      streak: '{{count}} streak',
      daily: 'Daily Puzzle',
      rated: 'Rated Puzzles',
      themed: 'Themed Puzzles',
    },
    puzzleRush: {
      title: 'Puzzle Rush',
      subtitle: 'Solve as many puzzles as you can',
      survival: 'Survival Mode',
      survivalDesc: '3 lives - one wrong and you lose a life',
      timed: 'Timed Mode',
      timedDesc: '3 minutes - solve as many as possible',
      gameOver: "Time's up!",
      playAgain: 'Play Again',
      endRun: 'End Run',
      score: 'Score',
      bestStreak: 'Best Streak',
      time: 'Time',
      leaderboardTitle: 'Leaderboard',
      viewLeaderboard: 'View Leaderboard',
      newPersonalBest: 'New Personal Best!',
      shareScore: 'Share Brag Card',
      dailyModeTitle: 'Daily Tactical',
    },
    tournament: {
      title: 'Chess Tournaments',
      join: 'Join',
      leave: 'Leave',
      arena: 'Arena',
      swiss: 'Swiss',
      live: 'LIVE NOW',
      upcoming: 'UPCOMING',
      completed: 'COMPLETED',
      players: 'Players',
      timeControl: 'Time Control',
      duration: 'Duration',
      rounds: 'Rounds',
      prize: 'Prize',
      noTournaments: 'No tournaments available yet.',
      standings: {
        title: 'Standings',
        player: 'Player',
        points: 'Pts',
        score: 'Score',
        streak: 'Str',
        wins: 'W',
        draws: 'D',
        losses: 'L',
      },
      timer: {
        startsIn: 'Starts in',
        timeRemaining: 'Time remaining',
        ended: 'Tournament ended',
      },
    },
  },
};
