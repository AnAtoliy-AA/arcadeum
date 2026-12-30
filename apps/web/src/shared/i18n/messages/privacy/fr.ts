import type { en } from './en';

export const fr: typeof en = {
  section: {
    title: 'Votre vie privée',
    description:
      'Gérez vos données personnelles : supprimez votre compte, téléchargez vos données et choisissez les messages que vous recevez.',
    policyLink: 'Lire la politique de confidentialité',
    signedOut: 'Connectez-vous pour gérer vos données et votre compte.',
  },
  deletion: {
    title: 'Supprimer le compte',
    summary:
      'Supprimer définitivement votre compte et les données personnelles qui y sont liées.',
    open: 'Supprimer mon compte',
    pendingBadge: 'Suppression programmée',
    pendingText: 'Votre compte sera supprimé le {{date}}.',
    cancel: 'Annuler la suppression',
    cancelled: 'Suppression annulée. Votre compte reste actif.',
  },
  deletePage: {
    title: 'Supprimer votre compte',
    intro:
      'Vous pouvez supprimer votre compte à tout moment. Cette page explique ce qu’il advient de vos données.',
    deletedTitle: 'Ce que nous supprimons',
    deletedItems: [
      'Votre profil, adresse e-mail, mot de passe et sessions de connexion',
      'Amis, messages que vous avez envoyés, notifications et abonnements push',
      'Animaux, succès, inventaire, récompenses, statistiques et classements',
      'Soldes de pièces, gemmes et ARC dans l’app (non remboursables)',
    ],
    keptTitle: 'Ce que nous conservons',
    keptItems: [
      'Les enregistrements de paiements et d’achats, sans votre nom ni vos coordonnées, pendant la durée imposée par la loi fiscale',
      'Les replays de parties partagées et l’historique des salons, affichés comme « Utilisateur supprimé »',
      'Une trace indiquant que votre demande de suppression a été traitée',
    ],
    graceTitle: 'Délai de grâce',
    graceText:
      'Votre compte est supprimé {{days}} jours après votre confirmation. D’ici là, vous pouvez annuler ici ou dans les Paramètres.',
    graceNone: 'Votre compte est supprimé dès votre confirmation.',
    signInPrompt: 'Connectez-vous au compte que vous voulez supprimer.',
    signIn: 'Se connecter',
    form: {
      confirmLabel:
        'Saisissez votre nom d’utilisateur ({{username}}) pour confirmer',
      passwordLabel: 'Mot de passe actuel',
      passwordHint:
        'Connexion avec Google, Apple, Discord ou un lien e-mail ? Laissez vide si vous vous êtes connecté au cours des 15 dernières minutes, ou reconnectez-vous d’abord.',
      reasonLabel: 'Pourquoi partez-vous ? (facultatif)',
      submit: 'Supprimer mon compte',
      submitting: 'Envoi...',
      reauth: 'Se reconnecter',
    },
    pendingTitle: 'Suppression programmée',
    doneTitle: 'Votre compte a été supprimé',
    doneText: 'Merci d’avoir joué. Vous avez été déconnecté.',
    errors: {
      CONFIRMATION_MISMATCH: 'Le nom d’utilisateur ne correspond pas.',
      INVALID_PASSWORD: 'Le mot de passe est incorrect.',
      REAUTH_REQUIRED:
        'Pour votre sécurité, saisissez votre mot de passe ou reconnectez-vous, puis revenez sur cette page.',
      DELETION_ALREADY_PENDING: 'Une suppression est déjà programmée.',
      generic: 'Une erreur est survenue. Veuillez réessayer.',
      load: 'Impossible de charger l’état de la suppression.',
    },
    retry: 'Réessayer',
    loading: 'Chargement...',
    backToSettings: 'Retour aux paramètres',
  },
  dataExport: {
    title: 'Télécharger vos données',
    summary:
      'Obtenez une copie de vos données personnelles dans un fichier JSON lisible par machine. Nous le préparons en arrière-plan.',
    request: 'Demander mes données',
    preparing:
      'Nous préparons votre fichier. Cela prend généralement une minute.',
    refresh: 'Vérifier à nouveau',
    ready:
      'Votre fichier est prêt. Le lien de téléchargement fonctionne jusqu’au {{date}}.',
    download: 'Télécharger (JSON)',
    failed: 'Impossible de créer votre fichier. Veuillez refaire la demande.',
    expired:
      'Votre dernier fichier a expiré. Vous pouvez en demander un nouveau.',
    nextAllowed: 'Vous pourrez demander une nouvelle copie après le {{date}}.',
    rateLimited: 'Vous avez demandé une copie récemment. Réessayez plus tard.',
    error: 'Une erreur est survenue. Veuillez réessayer.',
    loadError: 'Impossible de charger l’état de l’export.',
    loading: 'Chargement...',
    retry: 'Réessayer',
  },
  marketing: {
    title: 'Actualités et offres',
    summary:
      'Choisissez les messages facultatifs que vous souhaitez recevoir. Les messages de sécurité, de compte et d’achat sont toujours envoyés.',
    emailLabel: 'E-mails marketing',
    emailDescription: 'Actualités, événements et offres spéciales par e-mail.',
    pushLabel: 'Notifications promotionnelles',
    pushDescription: 'Offres et promotions en notifications push.',
    updatedAt: '(modifié le {{date}})',
    saveError: 'Impossible d’enregistrer votre choix. Veuillez réessayer.',
    loadError: 'Impossible de charger vos préférences.',
    loading: 'Chargement...',
    retry: 'Réessayer',
  },
  unsubscribe: {
    title: 'Se désabonner',
    working: 'Mise à jour de vos préférences...',
    doneTitle: 'Vous êtes désabonné.',
    doneText: 'Vous ne recevrez plus d’e-mails marketing de notre part.',
    invalid:
      'Ce lien de désabonnement n’est pas valide. Vous pouvez modifier vos choix dans les Paramètres.',
    missing:
      'Ce lien est incomplet. Vous pouvez modifier vos choix dans les Paramètres.',
    manage: 'Gérer les préférences',
  },
  admin: {
    navLabel: 'Suppressions de comptes',
    title: 'Demandes de suppression de compte',
    description:
      'Demandes des utilisateurs, des administrateurs et de la politique de conservation. Traiter supprime le compte immédiatement ; annuler le conserve.',
    filterLabel: 'Filtrer par statut',
    all: 'Toutes',
    statuses: {
      pending: 'En attente',
      processing: 'En cours',
      completed: 'Terminée',
      failed: 'Échec',
      cancelled: 'Annulée',
    },
    sources: {
      user: 'Utilisateur',
      admin: 'Administrateur',
      retention: 'Politique de conservation',
    },
    columns: {
      user: 'Utilisateur',
      status: 'Statut',
      source: 'Origine',
      requested: 'Demandée',
      scheduled: 'Prévue le',
      completed: 'Clôturée',
      actions: 'Actions',
    },
    process: 'Supprimer maintenant',
    cancel: 'Annuler',
    confirmProcess: 'Supprimer ce compte maintenant ? Action irréversible.',
    confirmCancel: 'Annuler cette demande de suppression ?',
    empty: 'Aucune demande dans cette vue.',
    unknownUser: 'Utilisateur inconnu',
    loadError: 'Impossible de charger les demandes.',
    actionError: 'L’action a échoué. Veuillez réessayer.',
    retry: 'Réessayer',
    loading: 'Chargement...',
  },
};
