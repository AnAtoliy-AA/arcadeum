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
  },
  docsUi: {
    badge: 'Legal',
    lastUpdated: 'Last updated: {{date}}',
    version: 'Version {{version}}',
    onThisPage: 'On this page',
    notProvided: '[not yet provided]',
  },
  privacy: {
    title: 'Privacy Policy',
    lastUpdated: 'Last updated: August 16, 2026',
    sections: {
      introduction: {
        title: '1. Introduction',
        content:
          '{{appName}} ("we", "us", or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website and mobile applications.',
      },
      dataCollection: {
        title: '2. Information We Collect',
        intro: 'We may collect the following types of information:',
        items: {
          account:
            'Account Information: Name, email address, username, and profile picture when you register',
          payment:
            'Payment Information: Payment method details processed securely by our payment providers',
          usage:
            'Usage Data: Game history, preferences, and interaction patterns',
          device:
            'Device Information: Device type, operating system, and unique identifiers',
          communications:
            'Communications: Messages sent through our in-game chat features',
        },
      },
      dataUsage: {
        title: '3. How We Use Your Information',
        intro: 'We use the collected information for the following purposes:',
        items: [
          'Provide, maintain, and improve our gaming services',
          'Process transactions and send related notifications',
          'Personalize your gaming experience',
          'Communicate with you about updates, promotions, and support',
          'Detect and prevent fraud, abuse, and security issues',
          'Comply with legal obligations',
        ],
      },
      dataSharing: {
        title: '4. Data Sharing and Disclosure',
        intro:
          'We do not sell your personal information. We may share your data with:',
        items: {
          serviceProviders:
            'Service Providers: Third parties who assist in operating our platform (payment processors, hosting providers)',
          legal:
            'Legal Requirements: When required by law or to protect our rights',
          businessTransfers:
            'Business Transfers: In connection with a merger, acquisition, or sale of assets',
        },
      },
      dataSecurity: {
        title: '5. Data Security',
        content:
          'We implement appropriate technical and organizational measures to protect your personal information, including encryption, secure servers, and access controls. However, no method of transmission over the Internet is 100% secure.',
      },
      dataRetention: {
        title: '6. Data Retention',
        content:
          'We retain your personal information for as long as necessary to provide our services and fulfill the purposes described in this policy. You may request deletion of your account and associated data at any time.',
      },
      userRights: {
        title: '7. Your Rights',
        intro: 'You have the following rights regarding your personal data:',
        items: {
          access: 'Access: Request a copy of your personal data',
          correction: 'Correction: Request correction of inaccurate data',
          deletion: 'Deletion: Request deletion of your data',
          portability:
            'Portability: Request transfer of your data to another service',
          objection: 'Objection: Object to certain processing activities',
        },
        contact:
          'To exercise these rights, please contact us through our support page.',
      },
      cookies: {
        title: '8. Cookies and Tracking',
        content:
          'We use strictly necessary cookies and similar storage to run the service: sign-in, security, guest play, saved games, language and theme. Optional preference and analytics storage, and our analytics provider (PostHog, Plausible or Vercel Web Analytics), are used only with your consent where the law requires it, and never for advertising. We honor Global Privacy Control signals as an opt-out of analytics and of any sale or sharing of personal data. The Cookie Policy lists every cookie and storage item with its purpose, category, duration and provider, and you can change your choice at any time from "Cookie settings" in the footer.',
        policyLink: 'Read the Cookie Policy',
        settingsButton: 'Cookie settings',
      },
      children: {
        title: "9. Children's Privacy",
        content:
          'Our services are intended for users aged 18 and older. We do not knowingly collect personal information from children under 18. If we learn that we have collected such data, we will delete it promptly.',
      },
      internationalTransfers: {
        title: '10. International Data Transfers',
        content:
          'Your information may be transferred to and processed in countries outside your residence. We ensure appropriate safeguards are in place for such transfers.',
      },
      policyChanges: {
        title: '11. Changes to This Policy',
        content:
          'We may update this Privacy Policy from time to time. We will notify you of significant changes by posting the new policy on this page and updating the "Last updated" date.',
      },
      contact: {
        title: '12. Contact Us',
        content:
          'If you have questions or concerns about this Privacy Policy, please contact us through our support page or email us at {{email}}.',
      },
    },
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
            'Email {{email}} from the address linked to your account and ask us to delete it. Deletion is permanent and removes your profile, stats, friends list, and game history, except records we must keep by law (for example, payment records).',
        },
        multiplayerLag: {
          question: 'Why is my game laggy in multiplayer?',
          answer:
            'Lag usually comes from the network connection. Try a wired or more stable Wi-Fi connection, close other apps that use the internet, and reload the game. If it continues, send us a message with your browser, device, and approximate location.',
        },
        reportPlayer: {
          question: 'How do I report another player?',
          answer:
            "Email {{email}} with the player's username, what happened, and when. Screenshots help. You can also block a player and manage blocked players in Settings.",
        },
      },
    },
  },
};

export const legalMessagesEn = en;
