export const adminXpBackfillEn = {
  title: 'XP Backfill',
  subtitle:
    "Credit XP for finished games that never received it. Step 1 credits finished live games whose post-match rewards never ran (XP and stats, once per game). Step 2 tops up XP to match each player's game stats. Uses the admin XP settings per game.",
  form: {
    submit: 'Run Backfill',
    dryRun: 'Dry Run (preview only)',
    submitting: 'Running...',
  },
  result: {
    success: 'Backfill completed successfully!',
    dryRun: 'Dry run completed - no changes were made.',
    affected: 'Users updated',
    skipped: 'Users skipped',
    details: 'Details',
    noUsers: 'No users with game stats found.',
    close: 'Close',
  },
  sessions: {
    title: 'Live games (never rewarded)',
    scanned: 'Sessions checked',
    credited: 'Sessions credited',
    players: 'Players',
    playerResults: 'Player results',
    totalXp: 'Total XP',
    alreadyInStats: 'Already in stats (paid in step 2)',
    failures: 'Failed writes (see server logs)',
    range: 'Game dates',
    skipped: 'Skipped sessions',
    none: 'No unrewarded live games found.',
    game: 'Game',
    sessions: 'Sessions',
    results: 'W / L / D',
    xp: 'XP',
    statsTitle: 'Stats top-up (step 2)',
  },
  confirm: {
    title: 'Confirm XP Backfill',
    message:
      'This will credit XP for finished live games that were never rewarded and top up XP from game stats. Each game is credited once; running it again adds nothing. Continue?',
    confirm: 'Confirm',
    cancel: 'Cancel',
  },
};

export type AdminXpBackfillI18n = typeof adminXpBackfillEn;
