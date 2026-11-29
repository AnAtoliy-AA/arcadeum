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
    pendingText: 'Votre compte sera supprimé le {date}.',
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
      'Votre compte est supprimé {days} jours après votre confirmation. D’ici là, vous pouvez annuler ici ou dans les Paramètres.',
    graceNone: 'Votre compte est supprimé dès votre confirmation.',
    signInPrompt: 'Connectez-vous au compte que vous voulez supprimer.',
    signIn: 'Se connecter',
    form: {
      confirmLabel:
        'Saisissez votre nom d’utilisateur ({username}) pour confirmer',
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
