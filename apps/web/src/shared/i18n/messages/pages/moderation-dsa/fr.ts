import type { moderationDsaEn } from './en';

export const moderationDsaFr: typeof moderationDsaEn = {
  dsa: {
    title: 'Point de contact au titre du règlement sur les services numériques',
    metaDescription:
      'Comment les autorités et les utilisateurs peuvent contacter {{appName}} au titre du règlement européen sur les services numériques.',
    intro:
      'Cette page indique notre point de contact unique au titre des articles 11 et 12 du règlement européen sur les services numériques (DSA).',
    authoritiesTitle: 'Pour les autorités (art. 11)',
    authoritiesBody:
      'Les autorités des États membres, la Commission européenne et le Comité européen des services numériques peuvent nous contacter par voie électronique à l’adresse ci-dessous.',
    usersTitle: 'Pour les utilisateurs (art. 12)',
    usersBody:
      'Les utilisateurs peuvent nous écrire directement à l’adresse ci-dessous. Aucun compte n’est nécessaire et une personne lit chaque message.',
    emailLabel: 'E-mail',
    languagesLabel: 'Langues acceptées',
    responseLabel: 'Délai de réponse habituel',
    providerLabel: 'Fournisseur du service',
    addressLabel: 'Adresse',
    representativeLabel: 'Représentant légal dans l’UE (art. 13)',
    notProvided: '[pas encore fourni]',
    reportTitle: 'Signaler un contenu illicite',
    reportBody:
      'Utilisez notre formulaire de notification pour signaler un contenu que vous estimez illicite. Les joueurs connectés peuvent aussi signaler des joueurs et des messages directement dans l’application.',
    reportCta: 'Ouvrir le formulaire',
    decisionsTitle: 'Décisions et recours',
    decisionsBody:
      'Si nous restreignons votre compte ou votre contenu, nous vous envoyons un exposé des motifs. Vous pouvez faire appel dans un délai de six mois sur votre page Signalements et décisions, saisir un organisme certifié de règlement extrajudicial des litiges ou la justice.',
    decisionsCta: 'Signalements et décisions',
  },
  notice: {
    title: 'Signaler un contenu illicite',
    metaDescription:
      'Signalez à {{appName}} un contenu que vous estimez illicite. Nous examinons chaque notification.',
    intro:
      'Utilisez ce formulaire pour nous signaler un contenu sur {{appName}} que vous estimez illicite (art. 16 du DSA). Nous examinons chaque notification et vous informons de notre décision.',
    inAppHint:
      'Vous êtes connecté ? Vous pouvez aussi signaler des joueurs et des messages depuis le chat.',
    locationLabel: 'Où se trouve le contenu ?',
    locationHint:
      'Collez l’URL exacte ou décrivez où le trouver (salle de jeu, nom du joueur, heure du message).',
    reasonLabel: 'Type de contenu illicite',
    reasonPlaceholder: 'Choisissez un type',
    explanationLabel: 'Pourquoi est-il illicite ?',
    explanationHint:
      'Expliquez clairement pourquoi vous estimez ce contenu illicite. Au moins 20 caractères.',
    nameLabel: 'Votre nom',
    emailLabel: 'Votre e-mail',
    contactHint:
      'Obligatoire, sauf pour les notifications concernant du matériel d’abus sexuel sur enfant. Utilisé uniquement pour traiter cette notification.',
    authorityLabel:
      'J’envoie ceci au nom d’une autorité ou d’un signaleur de confiance',
    goodFaithLabel:
      'Je confirme de bonne foi que les informations et allégations de cette notification sont exactes et complètes.',
    submit: 'Envoyer la notification',
    submitting: 'Envoi...',
    successTitle: 'Notification reçue',
    successBody:
      'Votre référence est {{reference}}. Conservez-la pour suivre votre notification ci-dessous.',
    errors: {
      location: 'Indiquez où se trouve le contenu.',
      reason: 'Choisissez le type de contenu illicite.',
      explanation:
        'Expliquez pourquoi le contenu est illicite (au moins 20 caractères).',
      contact: 'Indiquez votre nom et un e-mail valide.',
      goodFaith: 'Veuillez confirmer la déclaration de bonne foi.',
      rateLimited:
        'Trop de notifications depuis cette connexion. Réessayez plus tard.',
      generic: 'Impossible d’envoyer la notification. Veuillez réessayer.',
    },
    statusTitle: 'Suivre une notification',
    statusLabel: 'Référence',
    statusCta: 'Voir le statut',
    statusNotFound: 'Aucune notification avec cette référence.',
    statusError: 'Impossible de vérifier le statut. Veuillez réessayer.',
    statusResult: '{{outcome}}. Reçue le {{date}}.',
  },
};
