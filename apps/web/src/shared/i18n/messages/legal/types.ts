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
};

export type LegalDocsUiMessages = {
  badge?: string;
  lastUpdated?: string;
  version?: string;
  onThisPage?: string;
  notProvided?: string;
};

export type PrivacyMessages = {
  title?: string;
  lastUpdated?: string;
  sections?: {
    introduction?: {
      title?: string;
      content?: string;
    };
    dataCollection?: {
      title?: string;
      intro?: string;
      items?: {
        account?: string;
        payment?: string;
        usage?: string;
        device?: string;
        communications?: string;
      };
    };
    dataUsage?: {
      title?: string;
      intro?: string;
      items?: string[];
    };
    dataSharing?: {
      title?: string;
      intro?: string;
      items?: {
        serviceProviders?: string;
        legal?: string;
        businessTransfers?: string;
      };
    };
    dataSecurity?: {
      title?: string;
      content?: string;
    };
    dataRetention?: {
      title?: string;
      content?: string;
    };
    userRights?: {
      title?: string;
      intro?: string;
      items?: {
        access?: string;
        correction?: string;
        deletion?: string;
        portability?: string;
        objection?: string;
      };
      contact?: string;
    };
    cookies?: {
      title?: string;
      content?: string;
      policyLink?: string;
      settingsButton?: string;
    };
    children?: {
      title?: string;
      content?: string;
    };
    internationalTransfers?: {
      title?: string;
      content?: string;
    };
    policyChanges?: {
      title?: string;
      content?: string;
    };
    contact?: {
      title?: string;
      content?: string;
    };
  };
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
  contact?: ContactMessages;
};
