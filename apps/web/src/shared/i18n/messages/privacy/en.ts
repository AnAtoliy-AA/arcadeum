export const en = {
  section: {
    title: 'Your privacy',
    description:
      'Control your personal data: delete your account, download your data and choose which messages you get.',
    policyLink: 'Read the privacy policy',
    signedOut: 'Sign in to manage your data and account.',
  },
  deletion: {
    title: 'Delete account',
    summary:
      'Permanently delete your account and the personal data linked to it.',
    open: 'Delete my account',
    pendingBadge: 'Deletion scheduled',
    pendingText: 'Your account will be deleted on {date}.',
    cancel: 'Cancel deletion',
    cancelled: 'Deletion cancelled. Your account stays active.',
  },
  deletePage: {
    title: 'Delete your account',
    intro:
      'You can delete your account at any time. This page explains what happens to your data.',
    deletedTitle: 'What we delete',
    deletedItems: [
      'Your profile, email address, password and sign-in sessions',
      'Friends, chat messages you sent, notifications and push subscriptions',
      'Pets, achievements, inventory, rewards, stats and leaderboard entries',
      'Coins, gems and ARC balances in the app (they cannot be refunded)',
    ],
    keptTitle: 'What we keep',
    keptItems: [
      'Payment and purchase records, without your name or contact details, for the period required by tax law',
      'Shared game replays and room history, shown as "Deleted user"',
      'A record that your deletion request was completed',
    ],
    graceTitle: 'Grace period',
    graceText:
      'Your account is deleted {days} days after you confirm. Until then you can cancel here or in Settings.',
    graceNone: 'Your account is deleted right after you confirm.',
    signInPrompt: 'Sign in to the account you want to delete.',
    signIn: 'Sign in',
    form: {
      confirmLabel: 'Type your username ({username}) to confirm',
      passwordLabel: 'Current password',
      passwordHint:
        'Signed in with Google, Apple, Discord or an email link? Leave this empty if you signed in within the last 15 minutes, or sign in again first.',
      reasonLabel: 'Why are you leaving? (optional)',
      submit: 'Delete my account',
      submitting: 'Submitting...',
      reauth: 'Sign in again',
    },
    pendingTitle: 'Deletion scheduled',
    doneTitle: 'Your account has been deleted',
    doneText: 'Thank you for playing. You have been signed out.',
    errors: {
      CONFIRMATION_MISMATCH: 'The username does not match.',
      INVALID_PASSWORD: 'The password is incorrect.',
      REAUTH_REQUIRED:
        'For your security, enter your password or sign in again, then come back to this page.',
      DELETION_ALREADY_PENDING: 'A deletion is already scheduled.',
      generic: 'Something went wrong. Please try again.',
      load: 'Could not load your deletion status.',
    },
    retry: 'Try again',
    loading: 'Loading...',
    backToSettings: 'Back to settings',
  },
  dataExport: {
    title: 'Download your data',
    summary:
      'Get a copy of your personal data as a machine-readable JSON file. We prepare it in the background.',
    request: 'Request my data',
    preparing: 'We are preparing your file. This usually takes a minute.',
    refresh: 'Check again',
    ready: 'Your file is ready. The download link works until {date}.',
    download: 'Download (JSON)',
    failed: 'We could not create your file. Please request it again.',
    expired: 'Your last file has expired. Request a new one any time.',
    nextAllowed: 'You can request a new copy after {date}.',
    rateLimited: 'You requested a copy recently. Please try again later.',
    error: 'Something went wrong. Please try again.',
    loadError: 'Could not load your data export status.',
    loading: 'Loading...',
    retry: 'Try again',
  },
  marketing: {
    title: 'News and offers',
    summary:
      'Choose which optional messages you want. Security, account and purchase messages are always sent.',
    emailLabel: 'Marketing emails',
    emailDescription: 'News, events and special offers by email.',
    pushLabel: 'Promotional notifications',
    pushDescription: 'Offers and promotions as push notifications.',
    updatedAt: '(changed {date})',
    saveError: 'Could not save your choice. Please try again.',
    loadError: 'Could not load your preferences.',
    loading: 'Loading...',
    retry: 'Try again',
  },
  unsubscribe: {
    title: 'Unsubscribe',
    working: 'Updating your preferences...',
    doneTitle: 'You are unsubscribed.',
    doneText: 'You will no longer receive marketing emails from us.',
    invalid:
      'This unsubscribe link is not valid. You can change your choices in Settings.',
    missing:
      'This link is incomplete. You can change your choices in Settings.',
    manage: 'Manage preferences',
  },
};
