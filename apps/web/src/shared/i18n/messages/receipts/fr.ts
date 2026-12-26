import type { en } from './en';

export const fr: typeof en = {
  list: {
    title: 'Achats et reçus',
    description:
      'Tout ce que vous avez acheté avec PayPal ou ARC. Ouvrez un reçu pour voir les détails, l’imprimer ou l’enregistrer en PDF.',
    signedOut: 'Connectez-vous pour voir vos achats et vos reçus.',
    loading: 'Chargement de vos achats...',
    error: 'Impossible de charger vos achats. Veuillez réessayer.',
    retry: 'Réessayer',
    emptyTitle: 'Aucun achat pour le moment',
    empty:
      'Quand vous achèterez des gemmes ou des articles de la boutique, vos reçus apparaîtront ici. Rien à voir pour l’instant, et c’est très bien ainsi.',
    emptyAction: 'Voir la boutique',
    columns: {
      date: 'Date',
      item: 'Article',
      amount: 'Montant',
      method: 'Payé avec',
      status: 'Statut',
      receipt: 'Reçu',
    },
    view: 'Voir le reçu',
    viewAria: 'Voir le reçu {{number}}',
    more: 'et {{count}} de plus',
    privacyNote:
      'Les reçus sont conservés pendant la durée exigée par la loi, même si vous supprimez votre compte (votre nom et votre email sont supprimés).',
    pagination: {
      label: 'Pages de reçus',
      previous: 'Précédent',
      next: 'Suivant',
      pageOf: 'Page {{page}} sur {{pages}}',
    },
  },
  method: { paypal: 'PayPal', arc: 'ARC' },
  status: { paid: 'Payé' },
  detail: {
    title: 'Reçu',
    back: 'Retour aux achats',
    loading: 'Chargement de votre reçu...',
    error: 'Impossible de charger ce reçu. Veuillez réessayer.',
    notFoundTitle: 'Reçu introuvable',
    notFound:
      'Ce reçu n’existe pas ou n’appartient pas à votre compte. Vérifiez le numéro ou retournez à vos achats.',
    signedOut: 'Connectez-vous pour voir ce reçu.',
    number: 'Numéro de reçu',
    issuedOn: 'Date d’achat',
    status: 'Statut',
    paidWith: 'Payé avec',
    items: 'Articles',
    quantity: 'Qté',
    total: 'Total payé',
    usdEquivalent: 'Environ {{amount}} au moment de l’achat',
    taxIncluded:
      'Taxes : le total est le prix final et inclut les taxes applicables.',
    taxExcluded:
      'Taxes : les taxes, le cas échéant, sont indiquées séparément par le prestataire de paiement.',
    transaction: 'Signature de la transaction',
    viewOnExplorer: 'Voir sur l’explorateur Solana',
    explorerDevnet: 'Réseau de test (devnet)',
    seller: 'Vendeur',
    sellerName: 'Nom',
    sellerAddress: 'Adresse',
    sellerRegistration: 'Numéro d’immatriculation',
    sellerTaxId: 'Numéro fiscal',
    sellerContact: 'Contact',
    virtualNoticeTitle: 'Articles et monnaie virtuels',
    virtualNotice:
      'Les gemmes, pièces, soldes de jeu en ARC et articles de la boutique sont virtuels. Ils n’ont aucune valeur monétaire réelle et ne peuvent être ni échangés contre de l’argent ni retirés.',
    waiverTitle: 'Livraison immédiate et rétractation',
    waiverAccepted:
      'Le {{date}}, vous avez demandé la livraison immédiate et confirmé perdre votre droit de rétractation dès que la livraison commence.',
    waiverMissing:
      'Aucune renonciation au droit de rétractation n’a été enregistrée pour cet achat.',
    termsTitle: 'Conditions d’utilisation',
    termsAccepted:
      'Version des conditions acceptée : {{version}} (le {{date}}).',
    termsAcceptedNoDate: 'Version des conditions acceptée : {{version}}.',
    termsMissing:
      'Aucune version des conditions n’a été enregistrée pour cet achat.',
    print: 'Télécharger ou imprimer',
    printHint:
      'Choisissez « Enregistrer au format PDF » dans la fenêtre d’impression pour télécharger une copie PDF.',
    helpTitle: 'Besoin d’aide ou d’un remboursement ?',
    helpBody:
      'Notre équipe examine les remboursements un par un. Envoyez-nous un message avec le numéro de ce reçu déjà rempli et nous reviendrons vers vous.',
    helpContact: 'Nous contacter à propos de ce reçu',
    helpRefunds: 'Lire la politique de remboursement',
    copyright: 'Reçu généré par Arcadeum.',
  },
  contactPrefill: {
    subject: 'Aide pour le reçu {{number}}',
    message:
      'Numéro de reçu : {{number}}\n\nComment pouvons-nous vous aider ? ',
  },
  links: {
    purchases: 'Achats et reçus',
    purchasesHint: 'Consultez vos achats et téléchargez vos reçus.',
    privacyTitle: 'Achats et reçus',
    privacySummary:
      'Consultez vos achats et téléchargez vos reçus. Les reçus sont conservés pendant la durée légalement requise.',
    privacyOpen: 'Ouvrir mes reçus',
  },
};
