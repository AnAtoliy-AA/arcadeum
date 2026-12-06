export const adminXpBackfillFr = {
  title: 'XP Backfill',
  subtitle:
    "Crédite l'XP des parties terminées qui ne l'ont jamais reçue. L'étape 1 crédite les parties en ligne terminées sans récompenses d'après-match (XP et statistiques, une fois par partie). L'étape 2 complète l'XP selon les statistiques de chaque joueur. Utilise les réglages XP de chaque jeu.",
  form: {
    submit: 'Lancer le Backfill',
    dryRun: 'Essai (aperçu uniquement)',
    submitting: 'Exécution...',
  },
  result: {
    success: 'Backfill terminé avec succès !',
    dryRun: 'Essai terminé - aucune modification effectuée.',
    affected: 'Utilisateurs mis à jour',
    skipped: 'Utilisateurs ignorés',
    details: 'Détails',
    noUsers: 'Aucun utilisateur avec des statistiques de jeu trouvé.',
    close: 'Fermer',
  },
  sessions: {
    title: 'Parties en ligne (jamais récompensées)',
    scanned: 'Sessions vérifiées',
    credited: 'Sessions créditées',
    players: 'Joueurs',
    playerResults: 'Résultats de joueurs',
    totalXp: 'XP total',
    alreadyInStats: 'Déjà dans les stats (étape 2)',
    failures: 'Écritures échouées (voir logs serveur)',
    range: 'Dates des parties',
    skipped: 'Sessions ignorées',
    none: 'Aucune partie en ligne non récompensée.',
    game: 'Jeu',
    sessions: 'Sessions',
    results: 'V / D / N',
    xp: 'XP',
    statsTitle: 'Complément par statistiques (étape 2)',
  },
  confirm: {
    title: 'Confirmer le XP Backfill',
    message:
      "L'XP des parties en ligne terminées sans récompense sera créditée et l'XP sera complétée selon les statistiques. Chaque partie n'est créditée qu'une fois ; relancer n'ajoute rien. Continuer ?",
    confirm: 'Confirmer',
    cancel: 'Annuler',
  },
};

export type AdminXpBackfillI18n = typeof adminXpBackfillFr;
