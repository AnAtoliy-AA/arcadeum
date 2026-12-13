import type { LegalDocContent } from '../../types';

export const accessibilityEn: LegalDocContent = {
  title: 'Accessibility Statement',
  summary:
    'We want everyone to be able to play {{appName}}. This statement explains how accessible the service is today, what does not work well yet, and how to tell us about problems.',
  sections: [
    {
      id: 'commitment',
      title: '1. Our commitment',
      blocks: [
        {
          p: 'We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA, the standard used by the European Accessibility Act and EN 301 549. This statement covers the {{appName}} website and web app.',
        },
      ],
    },
    {
      id: 'status',
      title: '2. Conformance status',
      blocks: [
        {
          p: 'The service is partially conformant with WCAG 2.1 AA. This means most pages meet the standard, but some parts do not yet. They are listed below.',
        },
      ],
    },
    {
      id: 'features',
      title: '3. What we do',
      blocks: [
        {
          list: [
            'Pages use semantic headings, landmarks, and labels so screen readers can navigate them.',
            'Most controls work with a keyboard and show a visible focus indicator.',
            'Settings offer colour-blind palettes (deuteranopia, protanopia, tritanopia) and a high-contrast mode for game boards, plus light and dark themes.',
            'Animations respect the "reduce motion" setting of your device where possible.',
            'The layout adapts to phones, tablets, and desktop screens.',
            'Automated accessibility checks (axe) run on key pages for every code change.',
          ],
        },
      ],
    },
    {
      id: 'limitations',
      title: '4. Known limitations',
      blocks: [
        {
          list: [
            'Game boards: some games are hard or impossible to play with a screen reader or keyboard only, and some moves rely on drag and drop. Not every board describes its state in text.',
            'Time limits: some real-time and multiplayer games have turn timers that cannot be turned off, because other players are waiting.',
            'Live updates: chat and game events update in real time and are not always announced to screen readers.',
            'Colour contrast: some decorative themes and game pieces may not reach the required contrast. Use the default or high-contrast options for the best result.',
            'Third-party content: payment pages (for example PayPal), crypto wallets, and embedded videos are provided by other companies, and we cannot fully control their accessibility.',
          ],
        },
        {
          p: 'We are working on these issues and update this statement when they are fixed.',
        },
      ],
    },
    {
      id: 'compatibility',
      title: '5. Compatibility',
      blocks: [
        {
          p: 'The service is designed to work with current versions of Chrome, Edge, Firefox, and Safari on desktop and mobile, with screen readers such as NVDA, JAWS, VoiceOver, and TalkBack. It may not work well in older browsers.',
        },
      ],
    },
    {
      id: 'feedback',
      title: '6. Feedback and help',
      blocks: [
        {
          p: 'If you have trouble using any part of the service, or need content in another format, write to {{email}}. Please tell us the page, what you tried to do, and the device or assistive technology you use. We aim to reply within 5 business days.',
        },
        { link: 'contact', label: 'Contact us' },
      ],
    },
    {
      id: 'enforcement',
      title: '7. If you are not satisfied',
      blocks: [
        {
          p: 'If our answer does not solve the problem, you can contact the authority responsible for accessibility or consumer protection in your country.',
        },
      ],
    },
    {
      id: 'assessment',
      title: '8. How we prepared this statement',
      blocks: [
        {
          p: 'This statement is based on our own assessment: automated tests and manual checks with a keyboard and screen readers. It was last reviewed on the date shown at the top of this page.',
        },
      ],
    },
  ],
};
