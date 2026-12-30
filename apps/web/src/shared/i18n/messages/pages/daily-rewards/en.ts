export const dailyRewardsEn = {
  title: 'Daily reward',
  subtitle:
    'Claim your reward once per day to keep your 7-day streak going. Miss a day and you start over at Day 1. Day 7 also awards a gem bonus.',
  claim: 'Claim {n} coins',
  gemBonusSuffix: ' + {n} 💎',
  claimed: 'Come back tomorrow',
  signInToClaim: 'Sign in to claim',
  signInToClaimHint:
    'Free daily coins for every player. Sign in to collect yours.',
  nextResetIn: 'Resets in {time}',
  streakLabel: 'Streak: {n} / 7',
  dayLabel: 'Day {n}',
  errors: {
    alreadyClaimed: "You've already claimed today's reward.",
    unauthorized: 'Sign in to claim your daily reward.',
    generic: "Couldn't claim. Please try again.",
  },
  toasts: {
    claimed: 'You claimed {n} coins!',
    gemBonusSuffix: ' + {n} 💎',
  },
  today: {
    title: 'Your day on Arcadeum',
    guestBody:
      'Play one quick game today. No sign-up needed. Sign in later to start a daily streak and earn rewards.',
    playNow: 'Play now',
    streak: '{{n}}-day streak',
    streakHint:
      'Come back every day to grow your streak. Day 7 pays a gem bonus.',
    freezeReady:
      'Streak shield ready ({{n}}): one missed day will not reset your streak.',
    freezeHint:
      'Miss a day and your streak resets. A streak freeze protects it once.',
    getFreeze: 'Get a streak freeze',
    rewardReady: 'Your daily reward is ready. Claim it above.',
    rewardDone: "Today's reward claimed",
    challengesProgress: 'Daily challenges: {{done}} of {{total}} done',
    nextUp: 'Next: {{task}}',
    allDone: 'All done for today. See you tomorrow!',
    coins: 'coins',
    gems: 'gems',
    reminderLabel: 'Remind me when my daily reward is ready',
    reminderConsent:
      'Sends a push notification once a day. This counts as your consent to promotional push messages. You can turn it off here or in Privacy settings at any time.',
    reminderDenied:
      'Notifications are blocked in your browser, so the reminder stays off.',
    reminderError: "Couldn't update the reminder. Please try again.",
  },
};

export type DailyRewardsI18n = typeof dailyRewardsEn;
