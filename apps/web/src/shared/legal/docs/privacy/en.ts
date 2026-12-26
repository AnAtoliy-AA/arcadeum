import type { LegalDocContent } from '../../types';

/**
 * Privacy Policy. Section 8 (cookies) is owned by the consent workstream and
 * rendered from `legal.privacy.sections.cookies`; the page inserts it after
 * section 7, and adds the "Your privacy choices" control after section 12.
 */
export const privacyEn: LegalDocContent = {
  title: 'Privacy Policy',
  summary:
    'What personal data {{appName}} collects, why, who receives it, how long we keep it, and how you can use your rights.',
  sections: [
    {
      id: 'controller',
      title: '1. Who is responsible',
      blocks: [
        {
          p: 'The controller of your personal data is {{legalName}} ({{legalForm}}), {{address}}, registration number {{registrationNumber}}.',
        },
        {
          list: [
            'Privacy contact: {{privacyEmail}}',
            'Data Protection Officer: {{dpoContact}}',
            'Representative in the EU: {{euRepresentative}}',
            'Representative in the UK: {{ukRepresentative}}',
          ],
        },
      ],
    },
    {
      id: 'dataWeCollect',
      title: '2. Data we collect',
      blocks: [
        {
          list: [
            'Account data: email address, username, display name, password (stored only as a secure hash), date of birth or age confirmation, and sign-in provider IDs if you use Google, Apple, or Discord.',
            'Profile and game data: avatar and cosmetics, game history and results, ratings, achievements, friends, blocked players, and settings.',
            'Messages: chat messages and content you post, and reports you send us.',
            'Purchase data: what you bought, price, time, and order IDs. Card and bank details are handled by the payment provider (for example PayPal) and we do not receive them.',
            'Crypto data: wallet addresses and transaction IDs if you pay with ARC. Blockchain transactions are public and permanent.',
            'Technical data: IP address, approximate location (country or region) derived from it, device and browser type, language, log and error data, and push notification subscriptions if you turn them on.',
            'Analytics data: how you use the service, only where you allow analytics in the cookie settings.',
            'Support data: your name, email, and the content of messages you send through the contact form or email.',
          ],
        },
        {
          p: 'Guests can play without an account. We then store a random guest ID and game data on your device and on our servers.',
        },
      ],
    },
    {
      id: 'purposes',
      title: '3. Why we use your data and our legal bases',
      blocks: [
        {
          p: 'Under the GDPR and similar laws, we must have a legal basis for each use. We use your data:',
        },
        {
          list: [
            'to create and run your account, let you play, chat, and make purchases: performance of our contract with you;',
            'to process payments, keep accounting records, and meet tax and other legal duties: legal obligation;',
            'to keep the service secure, prevent cheating, fraud, and abuse, enforce our Terms, and apply country restrictions such as sanctions: our legitimate interests and, where required, legal obligation;',
            'to answer your support requests: performance of contract or our legitimate interest in helping you;',
            'to measure and improve the service with analytics: your consent, which you can withdraw at any time in the cookie settings;',
            'to send you marketing emails or push notifications: your consent, which you can withdraw at any time;',
            'to handle reports of illegal content and moderation decisions: legal obligation and our legitimate interest in a safe community.',
          ],
        },
        {
          p: 'Where we rely on legitimate interests, we have weighed them against your rights. You can object at any time (see section 7).',
        },
      ],
    },
    {
      id: 'recipients',
      title: '4. Who receives your data',
      blocks: [
        {
          p: 'We do not sell your personal data. We share it only with service providers who process it for us under contract, with other players where the service requires it (for example your username and messages), and with authorities when the law requires.',
        },
        {
          p: 'Our main service providers are:',
        },
        {
          list: [
            'Vercel Inc. (USA): website hosting and content delivery, performance measurement with your consent.',
            'Oracle Cloud Infrastructure: hosting of our servers and database.',
            'MongoDB, Inc. (Atlas, USA or EU): archive database for accounts, game history, and statistics.',
            'Cloudflare, Inc. (USA): delivery of audio and media files and, where enabled, network protection and DNS.',
            'PostHog Inc. (USA or EU): product analytics, only with your consent.',
            'Plausible Insights OÜ (EU): privacy-friendly analytics, only with your consent.',
            'PayPal: payment processing.',
            'Google, Apple, and Discord: sign-in, if you choose to use them.',
            'Our email provider: sending support replies and account emails.',
            'Discord Inc. (USA): internal notifications when you contact support.',
            'Browser push services (Google, Mozilla, Apple): delivering push notifications you turned on.',
            'Sentry (Functional Software Inc., USA): crash reports from the mobile app.',
            'ip-api.com and IPQualityScore: finding your country from your IP address to apply legal restrictions and prevent fraud.',
            'Solana network and RPC providers, and QR code service (goqr.me): processing crypto payments you start.',
            'Telegram: if you link your Telegram account for rewards.',
            'YouTube (Google): embedded videos, which load only when you play them.',
          ],
        },
      ],
    },
    {
      id: 'transfers',
      title: '5. International transfers',
      blocks: [
        {
          p: 'Some providers process data outside your country, including in the USA. When we transfer data from the EU, EEA, UK, or Switzerland to a country without an adequacy decision, we use safeguards such as the EU Standard Contractual Clauses or the EU-US Data Privacy Framework. You can ask us for a copy of these safeguards at {{privacyEmail}}.',
        },
      ],
    },
    {
      id: 'retention',
      title: '6. How long we keep data',
      blocks: [
        {
          list: [
            'Account and game data: while your account exists. When you delete your account, we delete or anonymise it, except what we must keep.',
            'Purchase and payment records: as long as tax and accounting law requires.',
            'Chat messages and reports: for a limited time needed to run the service and handle complaints, then deleted.',
            'Security logs: for a short period, unless needed to investigate abuse.',
            'Support messages: until your request is resolved and for a limited time afterwards.',
            'Analytics data: for the period set in our analytics tools, and only with your consent.',
          ],
        },
        {
          p: 'Blockchain transactions cannot be deleted by anyone, including us.',
        },
      ],
    },
    {
      id: 'rights',
      title: '7. Your rights',
      blocks: [
        {
          p: 'Depending on where you live, you have the right to:',
        },
        {
          list: [
            'access your data and get a copy;',
            'correct inaccurate data;',
            'delete your data;',
            'receive your data in a portable format;',
            'restrict or object to some uses, including direct marketing;',
            'withdraw consent at any time, without affecting earlier use;',
            'not be subject to decisions based only on automated processing that significantly affect you;',
            'complain to a data protection authority, for example {{supervisoryAuthority}} or the authority where you live.',
          ],
        },
        {
          p: 'You can manage many of these in your privacy settings, or email {{privacyEmail}}. We answer within one month, and we may ask you to confirm your identity.',
        },
        {
          link: 'privacySettings',
          label: 'Open privacy settings',
        },
        { link: 'accountDelete', label: 'Delete your account' },
      ],
    },
    {
      id: 'children',
      title: '9. Children',
      blocks: [
        {
          p: 'Accounts are for people aged {{minAge}} or older. We do not knowingly collect personal data from children below the age that the service allows. If you believe a child gave us data, contact {{privacyEmail}} and we will delete it.',
        },
      ],
    },
    {
      id: 'security',
      title: '10. Security',
      blocks: [
        {
          p: 'We protect data with encryption in transit, hashed passwords, access controls, and monitoring. No system is perfectly secure. If a breach puts your rights at risk, we will inform you and the authorities as the law requires.',
        },
      ],
    },
    {
      id: 'automated',
      title: '11. Automated decisions',
      blocks: [
        {
          p: 'We use automated checks for matchmaking, anti-cheat, fraud prevention, and country restrictions. They do not make decisions with legal or similarly significant effects without the possibility of human review. You can ask for a review at {{privacyEmail}}.',
        },
      ],
    },
    {
      id: 'california',
      title: '12. Notice for California residents',
      blocks: [
        {
          p: 'Under the CCPA as amended by the CPRA: in the last 12 months we collected identifiers, commercial information, internet activity, approximate geolocation, and the content of messages, from you and your device, for the purposes in section 3. We disclose them to service providers listed in section 4 for business purposes.',
        },
        {
          p: 'We do not sell personal information and do not share it for cross-context behavioural advertising, and we have not done so in the last 12 months. We do not knowingly sell or share data of consumers under 16. We honour the Global Privacy Control (GPC) signal as an opt-out request.',
        },
        {
          p: 'You have the right to know, delete, correct, and opt out, and to limit the use of sensitive personal information (we do not use it for inferring characteristics). You can use an authorised agent. We will not discriminate against you for using your rights. Send requests to {{privacyEmail}}.',
        },
      ],
    },
    {
      id: 'brazil',
      title: '13. Notice for users in Brazil',
      blocks: [
        {
          p: 'Under the LGPD, we process your data on the legal bases described in section 3 (contract, legal obligation, legitimate interest, and consent). You have the rights in Article 18 of the LGPD, including confirmation of processing, access, correction, anonymisation, portability, deletion, information about sharing, and revocation of consent. Our contact for data protection (encarregado) is {{dpoContact}}, or {{privacyEmail}}. You can also complain to the ANPD.',
        },
      ],
    },
    {
      id: 'otherRegions',
      title: '14. Other countries',
      blocks: [
        {
          p: 'If you live in the UK, Switzerland, Canada, Australia, Japan, South Korea, India, or another country with privacy laws, you have similar rights under your local law. We apply the rights in this policy to all users where we can. Contact {{privacyEmail}} for any request.',
        },
      ],
    },
    {
      id: 'changes',
      title: '15. Changes to this policy',
      blocks: [
        {
          p: 'We update this policy when our services or the law change. The version and date of the last update are shown at the top. We will tell you about important changes in advance.',
        },
      ],
    },
    {
      id: 'contact',
      title: '16. Contact',
      blocks: [
        {
          p: 'Privacy questions and requests: {{privacyEmail}}. Data Protection Officer: {{dpoContact}}. Postal address: {{legalName}}, {{address}}.',
        },
        {
          link: 'contact',
          label: 'Contact us',
        },
      ],
    },
  ],
};
