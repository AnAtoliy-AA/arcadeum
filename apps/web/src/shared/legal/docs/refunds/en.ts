import type { LegalDocContent } from '../../types';

export const refundsEn: LegalDocContent = {
  title: 'Refund and Withdrawal Policy',
  summary:
    'How refunds work for gems, passes, other digital items, and sponsorships on {{appName}}, and how to use your legal right of withdrawal.',
  sections: [
    {
      id: 'overview',
      title: '1. What this policy covers',
      blocks: [
        {
          p: 'This policy applies to digital content you buy directly from us on the web, such as virtual currency (gems), passes, and cosmetics, and to recurring sponsorships. It is part of our Terms of Service. Purchases are not available from some countries and regions because of sanctions.',
        },
        {
          p: 'Nothing in this policy limits the rights you have under the consumer law of your country.',
        },
      ],
    },
    {
      id: 'withdrawal',
      title: '2. Your 14-day right of withdrawal',
      blocks: [
        {
          p: 'If you are a consumer in the EU, the UK, or a country with a similar law, you can withdraw from an online purchase within 14 days without giving a reason. The 14 days start on the day of the purchase.',
        },
        {
          p: 'Digital items are delivered to your account immediately. Because of this, at checkout we ask you to confirm two things before you pay:',
        },
        {
          note: '"I want my purchase delivered immediately. I understand that I lose my right of withdrawal once delivery starts."',
        },
        {
          p: 'Digital content is only sold with immediate delivery, so you must give this confirmation to buy. Your right of withdrawal then ends when the item is delivered to your account.',
        },
        {
          p: 'Recurring sponsorships do not deliver digital content. If you cancel a sponsorship within 14 days of starting it, we refund it minus the part for the days that have passed.',
        },
        {
          p: 'Your purchase confirmation email repeats this confirmation and the time you gave it.',
        },
      ],
    },
    {
      id: 'howToWithdraw',
      title: '3. How to withdraw',
      blocks: [
        {
          p: 'Send us a clear statement by email to {{email}}. You can use this model text, but you do not have to:',
        },
        {
          note: 'To {{legalName}}, {{address}}, {{email}}: I hereby withdraw from my contract for the following digital content or service: [item], ordered on [date]. Name: [your name]. Account email: [email]. Order ID: [order ID]. Date: [today].',
        },
        {
          p: 'It is enough to send your message before the 14 days end.',
        },
      ],
    },
    {
      id: 'unusedCurrency',
      title: '4. Unused virtual currency',
      blocks: [
        {
          p: 'In addition to your legal rights, if you have not spent any of the virtual currency from a purchase, you can ask for a refund of that purchase within {{refundDays}} days of buying it.',
        },
      ],
    },
    {
      id: 'faulty',
      title: '5. Missing or faulty items',
      blocks: [
        {
          p: 'If an item you paid for does not arrive, does not work, or is not as described, contact us. We will deliver it again or fix the problem. If we cannot do that within a reasonable time, you get a full refund. This is your legal right and does not depend on the 14-day period.',
        },
      ],
    },
    {
      id: 'otherCases',
      title: '6. Other refunds',
      blocks: [
        {
          p: 'We also refund in these cases:',
        },
        {
          list: [
            'you were charged twice for the same order;',
            'someone made a purchase on your account without your permission (tell us as soon as you notice);',
            'we cancel a paid event or close your account without a good reason under the Terms.',
          ],
        },
        {
          p: 'In other cases we may refuse a refund, for example for items you have already used, or where we see signs of abuse or fraud.',
        },
      ],
    },
    {
      id: 'subscriptions',
      title: '7. Cancelling a sponsorship',
      blocks: [
        {
          p: 'Sponsorships are recurring payments managed through PayPal. You can cancel at any time in your PayPal account or by contacting us. The sponsorship then stops renewing. Cancelling does not refund past payments, except as described in Section 2 or where the law requires.',
        },
      ],
    },
    {
      id: 'crypto',
      title: '8. Purchases paid with ARC',
      blocks: [
        {
          p: 'ARC payments are final once confirmed on the blockchain. If a purchase paid with ARC fails or is not delivered, we will, at our choice, deliver the item or credit the equivalent value in gems. A manual return of ARC to the paying wallet may be offered case by case. Network fees are not refunded.',
        },
      ],
    },
    {
      id: 'appStores',
      title: '9. Purchases in app stores',
      blocks: [
        {
          p: 'If you bought something through the Apple App Store or Google Play, the store processed the payment, and refunds are handled by the store under its own rules. Please request the refund from the store.',
        },
      ],
    },
    {
      id: 'howToRequest',
      title: '10. How to ask for a refund',
      blocks: [
        {
          p: 'Email {{email}} from the address linked to your account. Include your order ID, the date, and what went wrong. We reply as soon as we can.',
        },
        {
          p: 'Our team reviews each request and issues approved refunds by hand to the original payment method within 14 days of approval. When we refund a purchase of virtual currency or items, we remove them from your account.',
        },
        {
          p: 'Please contact us before opening a chargeback or payment dispute. A chargeback for a purchase that was delivered may lead us to remove the items from your account.',
        },
        {
          link: 'contact',
          label: 'Contact support',
        },
      ],
    },
  ],
};
