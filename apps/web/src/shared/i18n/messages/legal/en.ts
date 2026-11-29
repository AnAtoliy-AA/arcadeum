import type { LegalMessages } from './types';

export const en: LegalMessages = {
  nav: {
    terms: 'Terms',
    privacy: 'Privacy',
    contact: 'Contact',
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
          'We use cookies and similar technologies to enhance your experience, analyze usage patterns, and remember your preferences. You can control cookie settings through your browser.',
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
        responseValue: 'Within 24-48 hours',
      },
      hero: {
        eyebrow: 'Player support',
        title: "We're on the same team.",
        tagline:
          'Drop a question, report a bug, hand us a feature idea - we read every message and the whole team plays the games we ship.',
        statusOk: 'All systems operational',
        medianReply: '~ {{hours}} hr median reply',
        humansOnline: '{{count}} humans online',
        languages: '{{count}} languages',
      },
      stats: {
        ticketsResolved: 'Tickets resolved this month',
        avgRating: 'Avg. support rating',
        languagesSupported: 'Languages supported',
        slaHit: 'SLA hit rate',
        ticketsResolvedValue: '2,840',
        avgRatingValue: '4.9 ★',
        languagesSupportedValue: '5',
        slaHitValue: '98%',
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
          'Expect a reply within 4 hours. We sent a copy to your email.',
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
        onCall: 'On call right now',
        onCallTeam: 'Maria, Anatoliy +{{extra}}',
        onCallRegion: 'Support · EU + LATAM',
        medianFirstReply: 'Median first reply',
        medianFirstReplyValue: '4 hr',
        workingHours: 'Working hours',
        coverage: 'Coverage',
        coverageValue: 'GMT-5 → GMT+8',
        devsLabel: 'For developers',
        devsTitle: 'Bugs & integration',
        devsBody:
          'Reproducible bugs, API issues, and SDK questions are tracked in GitHub. We triage within 24 hours.',
        openIssue: 'Open an issue',
        press: 'Press & partnerships',
        pressEmail: 'hello@arcadeum.games',
        pressBody: 'For media, creators, and partner studios.',
        statusLabel: 'System status',
        statusTitle: 'All systems operational',
        statusBody: '99.98% uptime over the last 30 days.',
        statusLinkLabel: 'View status page',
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
          "Time-sensitive? Add 'urgent' to the subject and we'll route it to the on-call team.",
        language:
          'Write in whichever language you think in - we answer in EN, RU, ES, FR, BY.',
        footer:
          'Every message is read by a human on our team - no chatbots, no autoresponders.',
      },
      ticker: {
        label: 'HQ live feed',
      },
      faq: {
        title: 'Maybe we already answered this',
        browse: 'Browse help center',
        refund: {
          question: 'Can I get a refund on a purchase?',
          answer:
            "Refund eligibility depends on the item and the time since purchase. Reach out to {{email}} with your order ID and we'll get back to you within one business day.",
        },
        password: {
          question: 'How do I reset my password?',
          answer:
            "Use the 'Forgot password' link on the sign-in screen. The reset email arrives in about a minute - check spam if it doesn't show up. If your email changed, contact support.",
        },
        deleteAccount: {
          question: 'How can I delete my account?',
          answer:
            'Account deletion is permanent and removes your stats, friends list, and game history. Email {{email}} from the address tied to your account to begin the process.',
        },
        multiplayerLag: {
          question: 'Why is my game laggy in multiplayer?',
          answer:
            'Most lag is region routing. Switch your matchmaking region in Settings → Network, or check status.arcadeum.games to see if any servers are degraded.',
        },
        reportPlayer: {
          question: 'How do I report another player?',
          answer:
            "Use the in-game ⋯ menu next to the player's name → Report. Our moderation team reviews reports within 24 hours and takes action when our community guidelines are broken.",
        },
      },
    },
  },
};

export const legalMessagesEn = en;
