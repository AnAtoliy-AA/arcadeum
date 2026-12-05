// Cookie consent banner, settings dialog, cookie table and cookie policy.
// Inventory purpose keys must match `id`s in features/consent/model/inventory.ts.

export const cookieConsentEn = {
  banner: {
    ariaLabel: 'Cookie consent',
    title: 'Your privacy choices',
    description:
      'We use strictly necessary cookies to run Arcadeum. With your permission we also use optional cookies and similar storage to remember preferences and to measure how the site is used. You can change your choice at any time from "Cookie settings" in the footer.',
    descriptionOptOut:
      'We use strictly necessary cookies to run Arcadeum and privacy-friendly analytics to improve it. You can turn analytics off now or at any time from "Cookie settings" in the footer.',
    gpcNotice:
      'Your browser sent a Global Privacy Control signal. We treat it as an opt-out of analytics and of any sale or sharing of your data.',
    acceptAll: 'Accept all',
    rejectAll: 'Reject all',
    customize: 'Customize',
    policyLink: 'Cookie Policy',
  },
  dialog: {
    title: 'Cookie settings',
    intro:
      'Choose which optional cookies and storage we may use. Strictly necessary items are always on because the site cannot work without them.',
    save: 'Save choices',
    acceptAll: 'Accept all',
    rejectAll: 'Reject all',
    close: 'Close',
    alwaysOn: 'Always on',
    on: 'ON',
    off: 'OFF',
    gpcLocked: 'Turned off by your Global Privacy Control signal.',
    lastSaved: 'Last saved: {{date}}',
    policyLink: 'See every cookie in the Cookie Policy',
  },
  categories: {
    necessary: {
      title: 'Strictly necessary',
      description:
        'Sign-in, security, guest play, your saved games, language and theme, and remembering this choice.',
    },
    preferences: {
      title: 'Preferences',
      description:
        'Remember layout and display choices, dismissed notices and tutorials you have seen. Declining clears them at the end of each visit.',
    },
    analytics: {
      title: 'Analytics',
      description:
        'Help us understand which games and pages are used so we can improve them. Includes PostHog, Plausible, Vercel Web Analytics and Speed Insights, depending on configuration.',
    },
    marketing: {
      title: 'Marketing',
      description:
        'Advertising or social media tags that measure campaigns or personalize ads. Arcadeum uses none today and will ask you before adding any.',
    },
  },
  footerLink: 'Cookie settings',
  table: {
    caption: 'Cookies and storage we use',
    name: 'Name',
    purpose: 'Purpose',
    category: 'Category',
    type: 'Type',
    duration: 'Duration',
    party: 'Party',
    provider: 'Provider',
    first: 'First party',
    third: 'Third party',
    session: 'Session',
    persistent: 'Until you clear it',
    days: '{{count}} days',
    minutes: '{{count}} minutes',
    conditional: 'Only when this analytics provider is enabled.',
    noMarketing: 'There are currently no marketing cookies or tags.',
    manage: 'Change cookie settings',
    kinds: {
      cookie: 'Cookie',
      localStorage: 'Local storage',
      sessionStorage: 'Session storage',
      cacheStorage: 'Cache storage',
      none: 'Nothing stored (cookieless)',
    },
  },
  inventory: {
    consent:
      'Stores your cookie choices, their version and when you made them.',
    privacySignals:
      'Remembers your country and Global Privacy Control signal for this visit so the right privacy rules apply.',
    authAccess: 'Keeps you signed in securely (encrypted, HTTP-only).',
    authRefresh:
      'Renews your sign-in without asking for your password (encrypted, HTTP-only).',
    sessionTokens: 'Keeps your session in sync across open tabs.',
    sessionTab: 'Coordinates sign-in between tabs and protects social sign-in.',
    guestId:
      'Lets you play as a guest and keep your progress without an account.',
    guestIdStorage: 'Browser copy of your guest identifier.',
    languageTheme: 'Remembers the language and theme you chose.',
    settings: 'Remembers sound, music, accessibility and theme settings.',
    gameProgress:
      'Saves your game progress, scores, streaks and puzzle results on this device.',
    paymentNote: 'Keeps the note you entered while a payment is completed.',
    offlineGames: 'Stores games you downloaded for offline play.',
    plausibleOptOut:
      'Tells Plausible not to count your visits after you decline analytics.',
    dismissedNotices: 'Remembers announcements you dismissed.',
    dismissedNoticesStorage:
      'Remembers dismissed prompts, tutorials you have seen and your last seen level.',
    uiLayout: 'Remembers chat, music player and pet widget positions.',
    chessDisplay: 'Remembers your chess board, pieces, sounds and coordinates.',
    attribution:
      'Records which campaign or invite link brought you here, to measure our outreach.',
    posthogCookie:
      'PostHog product analytics: a random identifier to count visits and sessions.',
    posthogStorage: 'PostHog product analytics: session and settings data.',
    plausible:
      'Cookieless, aggregated page view statistics. No identifier is stored.',
    vercelAnalytics:
      'Cookieless, aggregated visit and page performance statistics from our host.',
  },
};

export type CookieConsentI18n = typeof cookieConsentEn;

export const cookiePolicyEn = {
  title: 'Cookie Policy',
  lastUpdated: 'Last updated: November 29, 2026',
  badge: 'Trust and Transparency',
  intro:
    'How Arcadeum uses cookies and similar storage, why, for how long, and how you stay in control.',
  tocTitle: 'On this page',
  links: {
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    contact: 'Contact Support',
  },
  sections: {
    whatAreCookies: {
      title: 'What are cookies?',
      content:
        'Cookies are small text files a website stores in your browser. Similar technologies such as local storage, session storage and cache storage work the same way. This policy covers all of them.',
    },
    howWeUse: {
      title: 'How we use them',
      intro: 'Everything we store belongs to one of four categories:',
      items: [
        'Strictly necessary: sign-in, security, guest play, saved games, language and theme, and your cookie choice. These are always on.',
        'Preferences: layout and display choices, dismissed notices and seen tutorials. Optional.',
        'Analytics: measuring how the site is used so we can improve it. Optional.',
        'Marketing: advertising or social media tags. We use none today.',
      ],
    },
    yourChoice: {
      title: 'Your choice',
      content:
        'On your first visit a banner lets you accept all, reject all or customize optional categories, with equal prominence. In the EU, EEA, UK, Switzerland, Brazil and other regions that require prior consent (and whenever we cannot tell your region), nothing optional runs until you agree. Elsewhere, privacy-friendly analytics may run until you object.',
    },
    gpc: {
      title: 'Global Privacy Control',
      content:
        'If your browser sends a Global Privacy Control (GPC) signal, we treat it as an opt-out of analytics and of any sale or sharing of personal data, as required by California and other US state laws. We do not sell your personal data.',
    },
    thirdParty: {
      title: 'Third-party services',
      content:
        'Depending on configuration we use one analytics provider: PostHog (EU cloud by default, uses cookies), Plausible (cookieless) or Vercel Web Analytics and Speed Insights (cookieless). All of them wait for your analytics consent. We do not use advertising or social media tracking pixels.',
    },
    managing: {
      title: 'Changing your mind',
      content:
        'Use "Cookie settings" in the footer or the button below at any time. When you decline a category, we delete its cookies and storage. You can also delete cookies in your browser settings; strictly necessary items will be recreated when needed.',
    },
    contact: {
      title: 'Questions?',
      content:
        'If you have any questions about cookies or your privacy, contact us through the support page.',
    },
  },
};

export type CookiePolicyI18n = typeof cookiePolicyEn;
