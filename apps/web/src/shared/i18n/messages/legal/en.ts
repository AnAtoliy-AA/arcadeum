import type { LegalMessages } from './types';

export const en: LegalMessages = {
  nav: {
    terms: 'Terms',
    privacy: 'Privacy',
    contact: 'Contact',
  },
  licensesPage: {
    badge: 'Open source',
    title: 'Open-source licences',
    intro:
      'The web app uses {{count}} open-source packages. We thank their authors. This list is generated from our dependencies at every build.',
    fullText: 'Full licence texts and notices',
    summaryTitle: 'Licences used',
    listTitle: 'Packages',
    empty: 'The package list is not available in this build.',
    colPackage: 'Package',
    colVersion: 'Version',
    colLicense: 'Licence',
  },
  hub: {
    title: 'Legal documents',
    intro:
      'All documents that apply when you use {{appName}}, with their current version and the date of the last update.',
    updated: 'Last updated: {{date}}',
    version: 'Version {{version}}',
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    cookies: 'Cookie Policy',
    refunds: 'Refund and Withdrawal Policy',
    legalNotice: 'Legal Notice',
    accessibility: 'Accessibility Statement',
    licenses: 'Open-source Licences',
    accountDelete: 'Delete your account',
    dsaContact: 'DSA contact point',
    reportContent: 'Report illegal content',
  },
  termsPrompt: {
    firstTitle: 'Please review our Terms',
    updatedTitle: 'We updated our Terms',
    body: 'To keep using your account, please read and accept the Terms of Service (updated {{date}}).',
    termsLink: 'Terms of Service',
    privacyLink: 'Privacy Policy',
    checkbox: 'I have read and accept the Terms of Service.',
    error: 'Could not save your choice. Please try again.',
    declineHint:
      'If you do not accept, you can sign out and ask us to delete your account.',
    signOut: 'Sign out',
    saving: 'Saving...',
    accept: 'Accept and continue',
    acceptHint: 'Tick the box above to continue.',
  },
  docsUi: {
    badge: 'Legal',
    lastUpdated: 'Last updated: {{date}}',
    version: 'Version {{version}}',
    onThisPage: 'On this page',
    notProvided: '[not yet provided]',
  },
  privacy: {
    sections: {
      cookies: {
        title: '8. Cookies and Tracking',
        content:
          'We use strictly necessary cookies and similar storage to run the service: sign-in, security, guest play, saved games, language and theme. Optional preference and analytics storage, and our analytics provider (PostHog, Plausible or Vercel Web Analytics), are used only with your consent where the law requires it, and never for advertising. We honor Global Privacy Control signals as an opt-out of analytics and of any sale or sharing of personal data. The Cookie Policy lists every cookie and storage item with its purpose, category, duration and provider, and you can change your choice at any time from "Cookie settings" in the footer.',
        policyLink: 'Read the Cookie Policy',
        settingsButton: 'Cookie settings',
      },
    },
  },
  privacyChoices: {
    title: 'Your privacy choices',
    body: 'We do not sell your personal information or share it for cross-context behavioural advertising. You can still record your choice to opt out, which also covers any future marketing use.',
    gpcOn:
      'Your browser sends a Global Privacy Control signal. We treat it as an opt-out.',
    optedOut:
      'You have opted out of the sale and sharing of your personal information.',
    notOptedOut:
      'You have not opted out. Nothing is sold or shared either way.',
    button: 'Do not sell or share my personal information',
  },
  contact: {
    title: 'Contact Us',
    tagline: "Have questions, feedback, or need support? We're here to help.",
    sections: {
      getInTouch: {
        title: 'Get in Touch',
        email: 'Email',
        workingHours: 'Working Hours',
        responseTime: 'Response Time',
        responseValue: 'Up to 2 business days',
      },
      hero: {
        eyebrow: 'Player support',
        title: "We're on the same team.",
        tagline:
          'Drop a question, report a bug, hand us a feature idea - we read every message and the whole team plays the games we ship.',
        languages: '{{count}} languages',
      },
      stats: {
        matchesPlayed: 'Matches played',
        languagesSupported: 'Languages supported',
        languagesSupportedValue: '5',
      },
      channels: {
        discord: {
          title: 'Discord',
          sub: 'Live chat · {{count}} members',
          memberCount: '',
        },
        x: { title: '@_arcadeum_', sub: 'DMs are open' },
        twitter: { title: '@_arcadeum_', sub: 'DMs are open' },
        instagram: { title: 'Instagram', sub: 'Daily updates & screenshots' },
        telegram: { title: 'Telegram', sub: 't.me/arcadeum' },
        github: { title: 'GitHub Issues', sub: 'Bugs & feature requests' },
      },
      form: {
        title: 'Send the team a message',
        subtitle: 'Direct message',
        repliesNote: 'Replies hit your email',
        nameLabel: 'Your Name',
        namePlaceholder: 'Enter your name',
        emailLabel: 'Email Address',
        emailPlaceholder: 'Enter your email',
        subjectLabel: 'Subject',
        subjectPlaceholder: 'What is this about?',
        messageLabel: 'Message',
        messagePlaceholder: 'Tell us how we can help...',
        name: 'Your name',
        email: 'Email',
        subject: 'Subject',
        message: 'Message',
        privacy: 'Private - we never share your email.',
        submit: 'Launch message',
        submitting: 'Sending…',
        successTitle: 'Message away.',
        successBody:
          'Thanks for writing. We aim to reply within 2 business days to the email you entered.',
        sendAnother: 'Send another',
        openMail: 'Open in your mail app',
        errorTitle: "We couldn't send your message",
        errorBody:
          'Something went wrong on our end. You can try again, or open your mail app to send directly.',
        tryAgain: 'Try again',
        success:
          "✓ Thank you! Your message has been sent. We'll get back to you soon.",
      },
      side: {
        responseTime: 'Typical reply time',
        responseTimeValue: 'Up to 2 business days',
        workingHours: 'Working hours',
        devsLabel: 'For developers',
        devsTitle: 'Bugs & integration',
        devsBody:
          'Reproducible bugs, API issues, and SDK questions are tracked in GitHub.',
        openIssue: 'Open an issue',
        press: 'Press & partnerships',
        pressBody: 'For media, creators, and partner studios.',
      },
      common: {
        questionsLabel: 'Common questions',
      },
      tips: {
        label: 'Faster replies',
        title: 'Help us help you faster',
        orderId:
          'Include your order ID for refund or payment questions - we can pull the receipt instantly.',
        bugs: 'For bugs: steps to reproduce, your browser, and your device. The more specific, the faster we triage.',
        screenshots:
          'Screenshots are welcome - paste them straight into the message field, no need to attach.',
        account:
          'For login or account issues, include the email you registered with so we can match the account.',
        urgent:
          "Time-sensitive? Add 'urgent' to the subject so we can prioritize it.",
        language:
          'Write in whichever language you think in - we answer in EN, RU, ES, FR, BY.',
        footer:
          'Every message is read by a human on our team - no chatbots, no autoresponders.',
      },
      faq: {
        title: 'Maybe we already answered this',
        browse: 'Browse help center',
        refund: {
          question: 'Can I get a refund on a purchase?',
          answer:
            'Refunds depend on the item and on consumer law in your country. Email {{email}} with your order ID and we will review your request.',
        },
        password: {
          question: 'How do I reset my password?',
          answer:
            "Use the 'Forgot password' link on the sign-in screen. The reset email arrives in about a minute - check spam if it doesn't show up. If your email changed, contact support.",
        },
        deleteAccount: {
          question: 'How can I delete my account?',
          answer:
            'Go to Settings, open Privacy, and choose Delete account, or use the account deletion page. Deletion is permanent and removes your profile, stats, friends list, and game history, except records we must keep by law (for example, payment records). If you cannot sign in, email {{email}} from the address linked to your account.',
        },
        multiplayerLag: {
          question: 'Why is my game laggy in multiplayer?',
          answer:
            'Lag usually comes from the network connection. Try a wired or more stable Wi-Fi connection, close other apps that use the internet, and reload the game. If it continues, send us a message with your browser, device, and approximate location.',
        },
        reportPlayer: {
          question: 'How do I report another player?',
          answer:
            "Use Report in the chat or message menu next to the player's name: pick a reason, add details if you like, and choose whether to also block them. A person on our team reviews every report. You can follow your reports and our decisions in Settings under Reports and decisions. You can also email {{email}}.",
        },
      },
    },
  },
};

export const legalMessagesEn = en;
