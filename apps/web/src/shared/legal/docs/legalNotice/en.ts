import type { LegalDocContent } from '../../types';

export const legalNoticeEn: LegalDocContent = {
  title: 'Legal Notice',
  summary:
    'Who operates {{appName}} and how to reach us. Also known as the imprint.',
  sections: [
    {
      id: 'operator',
      title: '1. Service provider',
      blocks: [
        {
          list: [
            'Name: {{legalName}}',
            'Legal form: {{legalForm}}',
            'Address: {{address}}',
            'Registration number: {{registrationNumber}}',
            'Register: {{register}}',
            'VAT or tax ID: {{vatId}}',
            'Responsible person: {{representative}}',
          ],
        },
      ],
    },
    {
      id: 'contact',
      title: '2. Contact',
      blocks: [
        {
          list: [
            'Email: {{email}}',
            'Legal notices: {{legalEmail}}',
            'Privacy questions: {{privacyEmail}}',
            'Phone: {{phone}}',
            'Support hours: {{workingHours}}',
          ],
        },
        { link: 'contact', label: 'Contact form' },
      ],
    },
    {
      id: 'representatives',
      title: '3. Data protection contacts',
      blocks: [
        {
          list: [
            'Data Protection Officer: {{dpoContact}}',
            'Representative in the EU: {{euRepresentative}}',
            'Representative in the UK: {{ukRepresentative}}',
          ],
        },
        { link: 'privacy', label: 'Privacy Policy' },
      ],
    },
    {
      id: 'disputes',
      title: '4. Consumer disputes',
      blocks: [
        {
          p: 'If you have a complaint, please contact us first at {{email}}. We are not currently taking part in dispute resolution proceedings before a consumer arbitration board. You keep the right to go to court or contact the consumer protection authority in your country.',
        },
      ],
    },
    {
      id: 'content',
      title: '5. Responsibility for content and links',
      blocks: [
        {
          p: 'We prepare the content of this service with care, but we cannot guarantee that it is always complete and up to date. Players are responsible for what they post. If you see illegal content, please tell us and we will act quickly.',
        },
        {
          p: 'Our pages contain links to other websites. We are not responsible for their content. If we learn that a linked page is illegal, we remove the link.',
        },
      ],
    },
    {
      id: 'copyright',
      title: '6. Copyright',
      blocks: [
        {
          p: 'The games, texts, graphics, and code of {{appName}} are protected by copyright. Open-source components are used under their own licences.',
        },
        { link: 'terms', label: 'Terms of Service' },
      ],
    },
  ],
};
