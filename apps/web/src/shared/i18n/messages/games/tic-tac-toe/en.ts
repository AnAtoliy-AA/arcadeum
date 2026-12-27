export const enMessages = {
  tic_tac_toe_v1: {
    name: 'Tic-Tac-Toe',
    description: 'Classic 3-in-a-row with themed variants and 3×3 – 9×9 boards',
    summary:
      'Drop a mark, line up the win-length, and play across six themed variants.',
    variants: {
      classic: {
        name: 'Classic',
        description: 'Crisp black grid on paper white',
      },
      neon: { name: 'Neon', description: 'Glowing violet and cyan marks' },
      paper: { name: 'Paper', description: 'Handwritten on warm parchment' },
      pixel: { name: 'Pixel', description: 'Retro 8-bit greens' },
      chalkboard: {
        name: 'Chalkboard',
        description: 'Loose chalk strokes on slate',
      },
      retro: { name: 'Retro TV', description: 'Sunset amber and warm red' },
    },
    landing: {
      meta: {
        title: 'Tic-Tac-Toe - multiplayer with 3×3, 5×5, 7×7, 9×9 boards',
        description:
          'Play multiplayer Tic-Tac-Toe online. Six themed variants, 2–5 players, optional teams, bots from day one. Free, instant rooms, no install.',
        keywords:
          'tic tac toe, tic-tac-toe online, multiplayer tic tac toe, gomoku, 5 in a row, board games',
      },
      hero: {
        title: 'Tic-Tac-Toe - picked, polished, multiplayer',
        subtitle:
          'Themed boards, teams, and bots. Hop in alone or with friends, on 3×3 through 9×9.',
        ctaQuickplay: 'Play vs AI now',
        ctaQuickplayError: "Couldn't start a game - try again",
        createRoom: 'Create a room',
        browseRooms: 'Browse rooms',
      },
      highlights: {
        players: {
          title: '2–5 players',
          body: 'Free-for-all or teams; bots fill empty seats so you never wait.',
        },
        sizes: {
          title: '4 board sizes',
          body: '3×3 quick rounds up to 9×9 epic five-in-a-row games.',
        },
        themes: {
          title: '6 themed variants',
          body: 'Classic, Neon, Paper, Pixel, Chalkboard, Retro TV.',
        },
      },
      steps: {
        create: {
          title: 'Create a room',
          body: 'Pick a variant and board size. Public or invite-only.',
        },
        join: {
          title: 'Invite a friend or add a bot',
          body: 'Share the link or click “Start with bots” for instant play.',
        },
        play: {
          title: 'Play and chat',
          body: 'Take turns, line up the win-length, and chat through every move.',
        },
      },
      themes: {
        title: 'Pick a vibe',
        subtitle: 'Each theme restyles the board, marks, and grid.',
      },
      faq: {
        sizes: {
          question: 'How does board size change the rules?',
          answer:
            'The win-length scales with the board: 3 in a row on 3×3, 4 in a row on 5×5, 5 in a row on both 7×7 and 9×9.',
        },
        teams: {
          question: 'Can we play in teams?',
          answer:
            'Yes - toggle team mode in the lobby. Up to 4 players split into two teams; team members share a mark and alternate turns.',
        },
        bots: {
          question: 'Are the bots good?',
          answer:
            'On 3×3 the bot plays perfect minimax - it never loses. On 5×5 it blocks immediate threats and biases the centre. On 7×7 and 9×9 it plays a fast win/block heuristic with random spacing.',
        },
        firstPlayerAdvantage: {
          question: 'Does the first player have an advantage in Tic-Tac-Toe?',
          answer:
            'In classic 3×3, perfect play from both players always leads to a draw. However, the first player who occupies a corner has the most strategic fork opportunities.',
        },
        forkStrategy: {
          question: 'What is a fork in Tic-Tac-Toe?',
          answer:
            'A fork is a move that threatens to win in two different directions at once, making it impossible for the opponent to block both threats.',
        },
        infinityMode: {
          question: 'How does the Infinity board mode work?',
          answer:
            'On Infinity boards, the grid expands dynamically as players place marks near the outer boundaries, ensuring games never end in stalemate.',
        },
        friends: {
          question: 'How do I invite friends to play Tic-Tac-Toe?',
          answer:
            'Click Create Room, choose your grid size (3×3 up to 9×9 or Infinity), and copy your room link to play in any web browser.',
        },
        drawStrategy: {
          question: 'Can a player always force a draw in 3×3?',
          answer:
            'Yes. By securing the center or counter-occupying opposite corners against an opening corner move, the second player can always guarantee a draw.',
        },
        mobile: {
          question: 'Can I play Tic-Tac-Toe on mobile devices?',
          answer:
            'Yes. Tic-Tac-Toe features instant responsive touch controls with tap feedback on any smartphone or tablet.',
        },
        free: {
          question: 'Is Tic-Tac-Toe free on Arcadeum?',
          answer:
            'Yes. Tic-Tac-Toe is 100% free with multiple visual themes, team modes, and zero ads interrupting play.',
        },
      },
    },
    lobby: {
      boardSize: 'Board size',
      maxPlayersShort: 'up to {{n}}',
      teamMode: 'Team mode',
      teamModeHint: 'Players are split into teams that play together',
      expansionMarginHint:
        'How far the board grows when a move lands near its edge',
      winLengthLabel: 'Marks in a row to win',
      startWithBots: 'Start with bots',
      addBot: 'Add bot',
      waitingForPlayers: 'Waiting for players…',
      minPlayers: 'Minimum 2 players',
      infinityLabel: 'Infinity',
      expansionMargin: 'Expansion margin',
      winCondition: 'Win condition',
      inARow: '{{n}} in a row',
    },
    tutorial: {
      s1: {
        title: 'Claim your cells',
        body: 'Take turns marking empty cells. On small boards three in a row wins; bigger boards ask for longer lines.',
      },
      s2: {
        title: 'Mind the win length',
        body: '3×3 needs 3 in a row, 5×5 needs 4, and 7×7 or 9×9 need 5 - horizontally, vertically or diagonally.',
      },
      s3: {
        title: 'Infinity mode',
        body: 'On Infinity boards the grid expands whenever someone plays near the edge - no draws, ever.',
      },
      s4: {
        title: 'Talk strategy',
        body: 'Use table chat to banter, fire quick emotes to react, and open the Rules book for a refresher.',
      },
    },
    rules: {
      title: 'Rules',
      objective:
        'Be the first to place your mark in {{winLength}} cells in a row - horizontal, vertical, or diagonal.',
      objectiveInfinity:
        'Be the first to place your mark in {{winLength}} cells in a row. The board starts at 9×9 and expands by {{margin}} cells when you play near the edge.',
      steps:
        '• On your turn, click an empty cell.\n• Win by completing a line.\n• If the board fills up with no winner, the round is a draw.',
      winLengths:
        'Win-length per board: 3×3 → 3, 5×5 → 4, 7×7 → 5, 9×9 → 5, ∞ → configurable.',
      infinityDescription:
        'In Infinity mode, the board starts at 9×9 and automatically expands by {{margin}} cells in every direction when a mark is placed near the edge. The game never ends in a draw - the board keeps growing until someone wins.',
      headers: {
        objective: 'Objective',
        howToPlay: 'How to play',
        boardSizes: 'Board sizes',
        infinityMode: 'Infinity mode',
      },
      inARow: '{{n}} in a row',
    },
    gameOver: {
      won: 'You won!',
      lost: 'You lost.',
      draw: 'Draw.',
      you: 'You',
      team: '{{name}} team',
      messages: {
        won: 'You completed the line first. Ready for another round?',
        lost: 'The other side closed the line. Want a rematch?',
        draw: 'Neither side could close a line. Try a different board?',
      },
    },
    actions: {
      place: 'Place mark',
      rematch: 'Rematch',
      leave: 'Leave',
      forfeit: 'Forfeit',
    },
    chat: {
      markPlaced: '{{name}} placed a mark at ({{row}},{{col}})',
      won: '{{name}} wins the round!',
      draw: 'Round ends in a draw.',
      joined: '{{name}} joined.',
      left: '{{name}} left.',
      forfeit: '{{name}} forfeited.',
    },
    errors: {
      notYourTurn: 'Not your turn yet.',
      cellTaken: 'That cell is already taken.',
      gameOver: 'The game has ended.',
      gameNotStarted: 'The game has not started.',
    },
    status: {
      turn: '{{player}}’s turn',
      yourTurn: 'Your turn',
      waiting: 'Waiting for the opponent...',
      winner: '{{player}} won',
      draw: 'Draw',
    },
    a11y: {
      board:
        'Tic-Tac-Toe {{size}} by {{size}} board. Use the arrow keys to move and Enter or Space to place a mark.',
      cellEmpty: 'Row {{row}}, column {{col}}: empty',
      cellMark: 'Row {{row}}, column {{col}}: {{mark}}',
      movePlayed: '{{name}} played {{mark}} on {{cell}}',
    },
    score: {
      x: 'X wins',
      o: 'O wins',
      draws: 'Draws',
    },
  },
};
