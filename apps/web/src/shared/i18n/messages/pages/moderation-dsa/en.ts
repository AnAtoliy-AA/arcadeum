export const moderationDsaEn = {
  dsa: {
    title: 'Digital Services Act contact point',
    metaDescription:
      'How authorities and users can contact {{appName}} under the EU Digital Services Act.',
    intro:
      'This page names our single point of contact under Articles 11 and 12 of the EU Digital Services Act (DSA).',
    authoritiesTitle: 'For authorities (Art. 11)',
    authoritiesBody:
      'Member State authorities, the European Commission and the European Board for Digital Services can contact us electronically at the address below.',
    usersTitle: 'For users (Art. 12)',
    usersBody:
      'Users can reach us directly at the address below. You do not need an account, and a person reads every message.',
    emailLabel: 'Email',
    languagesLabel: 'Languages we accept',
    responseLabel: 'Typical response time',
    providerLabel: 'Service provider',
    addressLabel: 'Address',
    representativeLabel: 'Legal representative in the EU (Art. 13)',
    notProvided: '[not yet provided]',
    reportTitle: 'Report illegal content',
    reportBody:
      'Use our notice form to flag content you believe is illegal. Signed-in players can also report players and messages directly in the app.',
    reportCta: 'Open the notice form',
    decisionsTitle: 'Decisions and appeals',
    decisionsBody:
      'If we restrict your account or content, we send you a statement of reasons. You can appeal within six months on your Reports and decisions page, use a certified out-of-court dispute settlement body, or go to court.',
    decisionsCta: 'Reports and decisions',
  },
  notice: {
    title: 'Report illegal content',
    metaDescription:
      'Tell {{appName}} about content you believe is illegal. We review every notice.',
    intro:
      'Use this form to tell us about content on {{appName}} that you believe is illegal (DSA Art. 16). We review every notice and tell you our decision.',
    inAppHint:
      'Signed in? You can also report players and messages directly from the chat.',
    locationLabel: 'Where is the content?',
    locationHint:
      'Paste the exact URL, or describe where to find it (game room, player name, time of the message).',
    reasonLabel: 'Type of illegal content',
    reasonPlaceholder: 'Choose a type',
    explanationLabel: 'Why is it illegal?',
    explanationHint:
      'Explain clearly why you believe this content is illegal. At least 20 characters.',
    nameLabel: 'Your name',
    emailLabel: 'Your email',
    contactHint:
      'Required, except for notices about child sexual abuse material. We use them only to handle this notice.',
    authorityLabel:
      'I am sending this on behalf of an authority or a trusted flagger',
    goodFaithLabel:
      'I confirm in good faith that the information and allegations in this notice are accurate and complete.',
    submit: 'Send notice',
    submitting: 'Sending...',
    successTitle: 'Notice received',
    successBody:
      'Your reference is {{reference}}. Keep it to check the status of your notice below.',
    errors: {
      location: 'Tell us where the content is.',
      reason: 'Choose the type of illegal content.',
      explanation:
        'Explain why the content is illegal (at least 20 characters).',
      contact: 'Enter your name and a valid email.',
      goodFaith: 'Please confirm the good faith statement.',
      rateLimited:
        'Too many notices from this connection. Please try again later.',
      generic: 'Could not send the notice. Please try again.',
    },
    statusTitle: 'Check a notice',
    statusLabel: 'Reference',
    statusCta: 'Check status',
    statusNotFound: 'No notice found with this reference.',
    statusError: 'Could not check the status. Please try again.',
    statusResult: '{{outcome}}. Received {{date}}.',
  },
};
