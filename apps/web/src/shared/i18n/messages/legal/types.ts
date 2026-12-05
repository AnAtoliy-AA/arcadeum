export type LicensesPageMessages = {
  badge?: string;
  title?: string;
  intro?: string;
  fullText?: string;
  summaryTitle?: string;
  listTitle?: string;
  empty?: string;
  colPackage?: string;
  colVersion?: string;
  colLicense?: string;
};

export type LegalHubMessages = {
  title?: string;
  intro?: string;
  updated?: string;
  version?: string;
  terms?: string;
  privacy?: string;
  cookies?: string;
  refunds?: string;
  legalNotice?: string;
  accessibility?: string;
  licenses?: string;
  accountDelete?: string;
  dsaContact?: string;
  reportContent?: string;
};

export type TermsPromptMessages = {
  firstTitle?: string;
  updatedTitle?: string;
  body?: string;
  termsLink?: string;
  privacyLink?: string;
  checkbox?: string;
  error?: string;
  declineHint?: string;
  signOut?: string;
  saving?: string;
  accept?: string;
  acceptHint?: string;
};

export type LegalDocsUiMessages = {
  badge?: string;
  lastUpdated?: string;
  version?: string;
  onThisPage?: string;
  notProvided?: string;
};

export type PrivacyMessages = {
  sections?: {
    /** Section 8, owned by the consent workstream. */
    cookies?: {
      title?: string;
      content?: string;
      policyLink?: string;
      settingsButton?: string;
    };
  };
};

export type PrivacyChoicesMessages = {
  title?: string;
  body?: string;
  gpcOn?: string;
  optedOut?: string;
  notOptedOut?: string;
  button?: string;
};

export type FaqEntry = { question?: string; answer?: string };

export type ContactMessages = {
  title?: string;
  tagline?: string;
  sections?: {
    getInTouch?: {
      title?: string;
      email?: string;
      workingHours?: string;
      responseTime?: string;
      responseValue?: string;
    };
    hero?: {
      eyebrow?: string;
      title?: string;
      tagline?: string;
      languages?: string;
    };
    stats?: {
      matchesPlayed?: string;
      languagesSupported?: string;
      languagesSupportedValue?: string;
    };
    channels?: {
      discord?: { title?: string; sub?: string; memberCount?: string };
      x?: { title?: string; sub?: string };
      twitter?: { title?: string; sub?: string };
      instagram?: { title?: string; sub?: string };
      telegram?: { title?: string; sub?: string };
      github?: { title?: string; sub?: string };
    };
    form?: {
      title?: string;
      subtitle?: string;
      repliesNote?: string;
      nameLabel?: string;
      namePlaceholder?: string;
      emailLabel?: string;
      emailPlaceholder?: string;
      subjectLabel?: string;
      subjectPlaceholder?: string;
      messageLabel?: string;
      messagePlaceholder?: string;
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
      privacy?: string;
      submit?: string;
      submitting?: string;
      successTitle?: string;
      successBody?: string;
      sendAnother?: string;
      openMail?: string;
      errorTitle?: string;
      errorBody?: string;
      tryAgain?: string;
      success?: string;
    };
    side?: {
      responseTime?: string;
      responseTimeValue?: string;
      workingHours?: string;
      devsTitle?: string;
      devsBody?: string;
      devsLabel?: string;
      openIssue?: string;
      press?: string;
      pressBody?: string;
    };
    common?: {
      questionsLabel?: string;
    };
    tips?: {
      label?: string;
      title?: string;
      orderId?: string;
      bugs?: string;
      screenshots?: string;
      account?: string;
      urgent?: string;
      language?: string;
      footer?: string;
    };
    faq?: {
      title?: string;
      browse?: string;
      refund?: FaqEntry;
      password?: FaqEntry;
      deleteAccount?: FaqEntry;
      multiplayerLag?: FaqEntry;
      reportPlayer?: FaqEntry;
    };
  };
};

export type LegalMessages = {
  nav?: {
    terms?: string;
    privacy?: string;
    contact?: string;
  };
  docsUi?: LegalDocsUiMessages;
  licensesPage?: LicensesPageMessages;
  hub?: LegalHubMessages;
  termsPrompt?: TermsPromptMessages;
  privacy?: PrivacyMessages;
  privacyChoices?: PrivacyChoicesMessages;
  contact?: ContactMessages;
};
