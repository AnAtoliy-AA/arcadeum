import type { LegalDocContent } from '../../types';

export const termsEn: LegalDocContent = {
  title: 'Terms of Service',
  summary:
    'These Terms are the agreement between you and the operator of {{appName}}. They explain your account, the rules for playing, how purchases and virtual items work, and your rights.',
  sections: [
    {
      id: 'agreement',
      title: '1. About these Terms',
      blocks: [
        {
          p: 'By creating an account, buying anything, or otherwise using {{appName}} on the web or in our mobile apps (the "Service"), you agree to these Terms. If you do not agree, do not use the Service.',
        },
        {
          p: 'Our Privacy Policy explains how we handle personal data. It is a separate document and is not part of this contract.',
        },
        { link: 'privacy', label: 'Read the Privacy Policy' },
      ],
    },
    {
      id: 'operator',
      title: '2. Who we are',
      blocks: [
        {
          p: 'The Service is operated by {{legalName}} ({{legalForm}}), registration number {{registrationNumber}}, address {{address}} ("we", "us").',
        },
        { p: 'Contact: {{email}}. Legal notices: {{legalEmail}}.' },
      ],
    },
    {
      id: 'eligibility',
      title: '3. Who can use the Service',
      blocks: [
        {
          p: 'You must be at least {{minAge}} years old, or the age of majority where you live if that is higher, to create an account or make purchases.',
        },
        {
          p: 'You may not use the Service if the law where you live does not allow it, or if you are subject to sanctions. Some features, such as crypto payments, paid tournaments or prizes, may be unavailable in some countries. We may use your IP address to apply these restrictions.',
        },
      ],
    },
    {
      id: 'accounts',
      title: '4. Your account',
      blocks: [
        {
          list: [
            'Give accurate information and keep it up to date.',
            'Keep your password and sign-in methods secure. You are responsible for activity on your account.',
            'One person per account. Do not sell, share, or transfer your account.',
            'Tell us at {{email}} if you think someone else has access to your account.',
          ],
        },
        {
          p: 'You can stop using the Service at any time and ask us to delete your account.',
        },
      ],
    },
    {
      id: 'acceptableUse',
      title: '5. Rules of conduct',
      blocks: [
        { p: 'When you use the Service, you must not:' },
        {
          list: [
            'break the law or help someone else break it;',
            'harass, threaten, bully, or discriminate against other people;',
            'post illegal, sexual, violent, hateful, or misleading content, spam, or other people’s personal data;',
            'cheat, use bots, scripts, or modified clients, or exploit bugs;',
            'collude, dump chips, fix matches, or lose on purpose to move currency or rating;',
            'create several accounts to abuse rewards, promotions, or bans;',
            'sell, buy, or trade accounts, virtual currency, or items outside the Service;',
            'hack, overload, scrape, or disrupt the Service or its security;',
            'impersonate us, our staff, or another person.',
          ],
        },
        {
          p: 'If you find a bug or a security issue, please report it to us instead of using it.',
        },
      ],
    },
    {
      id: 'userContent',
      title: '6. Your content',
      blocks: [
        {
          p: 'You keep ownership of what you post, such as chat messages, names, avatars, and custom puzzles ("Your Content").',
        },
        {
          p: 'You give us a worldwide, non-exclusive, royalty-free licence to host, store, copy, display, and adapt Your Content only as needed to run, show, and improve the Service, for example to show your messages to other players or show a game replay. The licence ends when Your Content is deleted, except for copies we must keep by law, backups kept for a limited time, and content other players have already shared.',
        },
        {
          p: 'You confirm that you have the rights to post Your Content and that it does not break these Terms or anyone else’s rights.',
        },
      ],
    },
    {
      id: 'moderation',
      title: '7. Reports, moderation, and appeals',
      blocks: [
        {
          p: 'You can report content or players that break these Terms or the law with the Report option in chats and messages, or by contacting us at {{email}}. Include what happened, where, and when.',
        },
        {
          p: 'We may remove content, limit features, or suspend accounts that break these Terms or the law. When we do, we will tell you what we did and why, unless the law or safety reasons prevent it. You can see our decisions and ask for a review on the Reports and decisions page in Settings, or by writing to {{email}}.',
        },
      ],
    },
    {
      id: 'virtualItems',
      title: '8. Virtual currency and items',
      blocks: [
        {
          p: 'The Service has virtual currencies (such as gems and coins) and virtual items (such as cosmetics and passes). You can earn some of them by playing and buy others.',
        },
        {
          list: [
            'Virtual currency and items are a limited, personal, non-transferable licence to use them inside the Service. You do not own them, and they are not money or property.',
            'They have no real-world value. They cannot be cashed out, withdrawn, or exchanged for money, crypto, or anything of value outside the Service, by us or anyone else.',
            'They cannot be transferred, gifted, or traded to another account unless a feature of the Service clearly allows it.',
            'We may change prices, rates, and the way items work, for example to balance a game. If we stop the Service, we will give reasonable notice and handle unused paid currency as required by law.',
            'We may remove currency or items obtained through cheating, bugs, fraud, chargebacks, or other breaches of these Terms.',
          ],
        },
      ],
    },
    {
      id: 'purchases',
      title: '9. Purchases, prices, and taxes',
      blocks: [
        {
          p: 'Payments are handled by our payment providers (for example PayPal) under their own terms. We show the price and currency before you pay. Where the law requires it, the price includes taxes such as VAT.',
        },
        {
          p: 'Digital content is delivered to your account right after payment. If something does not arrive, contact us at {{email}} with your order ID.',
        },
        {
          p: 'Recurring sponsorships are managed through PayPal and renew automatically until you cancel. You can cancel at any time in your PayPal account or by contacting us. We will tell you about price changes in advance.',
        },
      ],
    },
    {
      id: 'refunds',
      title: '10. Refunds and right of withdrawal',
      blocks: [
        {
          p: 'If you are a consumer in the EU, the UK, or a country with a similar law, you normally have 14 days to withdraw from an online purchase. For digital content delivered immediately, you lose that right once delivery starts, but only if you asked for immediate delivery and confirmed that you understand you lose the right. We ask for this at checkout.',
        },
        {
          p: 'Our Refund Policy explains when we give refunds. Nothing in these Terms limits the rights you have under the consumer law of your country, including for faulty digital content.',
        },
        { link: 'refunds', label: 'Read the Refund Policy' },
      ],
    },
    {
      id: 'tournaments',
      title: '11. Tournaments, events, and prizes',
      blocks: [
        {
          p: 'Each tournament or event has its own rules, shown before you join: who can enter, the entry fee (if any), how winners are decided, and the prizes.',
        },
        {
          list: [
            'Unless the event rules clearly say otherwise, prizes are virtual currency or virtual items with no real-world value.',
            'Event rules may limit entry by age or country. Events are void where the law prohibits them.',
            'We may check results and disqualify players who cheat, collude, or break these Terms, and we may withhold or take back their prizes.',
            'We may cancel or change an event for technical, legal, or fairness reasons. If we cancel a paid event, we return the entry fee.',
          ],
        },
      ],
    },
    {
      id: 'crypto',
      title: '12. ARC token and crypto payments',
      blocks: [
        {
          p: 'Where available, you can pay for virtual goods with the ARC token on the Solana blockchain. Crypto payments are optional.',
        },
        {
          list: [
            'Nothing on the Service is investment, financial, legal, or tax advice. We do not offer ARC as an investment, and you should not buy it expecting profit.',
            'Crypto prices are very volatile. ARC can lose some or all of its value, and we do not guarantee any value, price, or liquidity.',
            'Blockchain payments are irreversible. Check the address and amount before you send. We cannot recover tokens sent to the wrong address or lost because of wallet errors, and you pay any network fees.',
            'The ARC price at checkout is calculated from a market rate when you pay and may change at any time.',
            'Crypto payments are converted into virtual currency, which follows Section 8. They cannot be converted back into ARC or money.',
            'You are responsible for making sure crypto is legal for you where you live and for any taxes. Crypto features are not available in some countries, and we may block them where the law requires.',
            'Crypto assets are usually not protected by deposit guarantee or investor compensation schemes.',
          ],
        },
        {
          p: 'We may pause or end crypto payments at any time, for example for security, maintenance, or legal reasons.',
        },
      ],
    },
    {
      id: 'taxes',
      title: '13. Taxes',
      blocks: [
        {
          p: 'You are responsible for any taxes that apply to you, for example on crypto transactions. We do not give tax advice. Where the law requires us to collect taxes on a sale, we include them in the price.',
        },
      ],
    },
    {
      id: 'ip',
      title: '14. Our intellectual property',
      blocks: [
        {
          p: 'The Service, its games, software, graphics, sounds, and brand belong to us or our licensors. We give you a personal, non-exclusive, non-transferable, revocable licence to use the Service for your own entertainment under these Terms. Open-source software included in the Service is licensed under its own licences.',
        },
      ],
    },
    {
      id: 'availability',
      title: '15. Changes to the Service',
      blocks: [
        {
          p: 'We keep improving the Service, so features, games, and items may change or be removed. We try to keep the Service available, but it may sometimes be interrupted for maintenance, updates, or reasons beyond our control.',
        },
      ],
    },
    {
      id: 'termination',
      title: '16. Suspension and termination',
      blocks: [
        {
          p: 'You can stop using the Service and ask us to delete your account at any time.',
        },
        {
          p: 'We may suspend or close your account if you seriously or repeatedly break these Terms, if the law requires it, or to protect other players or the Service. Unless it would be unlawful or unsafe, we will tell you why and give you a chance to respond. If we close your account without a good reason under these Terms, we will refund unused paid currency.',
        },
        {
          p: 'When your account is closed, your licence to use virtual currency and items ends. Sections that by their nature should continue (for example 12, 17, 18, and 19) continue to apply.',
        },
      ],
    },
    {
      id: 'disclaimers',
      title: '17. Disclaimers',
      blocks: [
        {
          p: 'The Service is provided for entertainment. To the extent the law allows, we provide it "as is" and "as available", without promises that it will always be available, error-free, or meet your needs. Your statutory rights as a consumer are not affected.',
        },
      ],
    },
    {
      id: 'liability',
      title: '18. Limitation of liability',
      blocks: [
        {
          p: 'We are not liable for losses that were not reasonably foreseeable, for loss of profit, or for losses caused by your breach of these Terms. To the extent the law allows, our total liability to you is limited to the amount you paid us in the 12 months before the claim.',
        },
        {
          p: 'Nothing in these Terms limits liability that cannot be limited by law, for example for death or personal injury caused by negligence, for fraud, or your mandatory rights as a consumer.',
        },
      ],
    },
    {
      id: 'law',
      title: '19. Governing law and disputes',
      blocks: [
        {
          p: 'These Terms are governed by the laws of {{governingLaw}}. If you are a consumer, you also keep the protection of the mandatory laws of the country where you live, and you can bring a claim in the courts of that country.',
        },
        {
          p: 'Please contact us first at {{legalEmail}}. Most problems can be solved quickly that way.',
        },
      ],
    },
    {
      id: 'changes',
      title: '20. Changes to these Terms',
      blocks: [
        {
          p: 'We may update these Terms, for example when we add features or the law changes. The version and the date of the last update are shown at the top of this page.',
        },
        {
          p: 'If we make an important change, we will tell you in advance and ask you to accept the new Terms the next time you sign in. If you do not accept, you can stop using the Service and ask us to delete your account.',
        },
      ],
    },
    {
      id: 'general',
      title: '21. General',
      blocks: [
        {
          list: [
            'If a part of these Terms is invalid, the rest still applies.',
            'If we do not enforce a right immediately, we do not give it up.',
            'You may not transfer your rights under these Terms. We may transfer ours to another company that takes over the Service, and this will not reduce your rights.',
            'These Terms are available in several languages. If versions differ, the version in your language applies to you where the law requires; otherwise the English version applies.',
          ],
        },
      ],
    },
    {
      id: 'contact',
      title: '22. Contact',
      blocks: [
        {
          p: 'Questions about these Terms: {{legalEmail}}. Support: {{email}}.',
        },
        { link: 'contact', label: 'Contact us' },
      ],
    },
  ],
};
