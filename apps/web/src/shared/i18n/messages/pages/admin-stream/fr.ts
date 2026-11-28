export const adminStreamFr = {
  title: 'Direct',
  subtitle:
    'Pilotez la diffusion 24h/24 de bot contre bot : démarrer, arrêter, passer une partie et régler la rotation, l’overlay et la vidéo.',
  loading: 'Chargement des réglages du direct...',
  loadError: 'Impossible de charger les réglages du direct.',
  retry: 'Réessayer',
  keyNotice:
    'La clé de diffusion et l’URL RTMP ne sont jamais stockées ici ni renvoyées par l’API. Elles restent dans l’environnement du serveur de diffusion.',
  status: {
    title: 'État',
    live: 'En direct',
    stopped: 'Arrêté',
    stopping: 'Arrêt après cette partie',
    killed: 'Arrêté par le fichier d’arrêt',
    offline: 'Serveur de diffusion hors ligne',
    starting: 'Démarrage',
    unknown: 'Inconnu',
    currentGame: 'Partie en cours',
    noGame: 'Entre deux parties',
    uptime: 'Durée de fonctionnement',
    fps: 'Images par seconde',
    gamesPlayed: 'Parties jouées',
    restarts: 'Redémarrages de l’encodeur',
    lastRestart: 'Motif du dernier redémarrage',
    lastError: 'Dernière erreur',
    noError: 'Aucune erreur récente',
    lastReport: 'Dernier rapport {{time}}',
    dryRun: 'Essai (pas de vraie diffusion)',
    appliedVersion: 'Version de configuration appliquée',
    savedVersion: 'Version enregistrée',
    upToDate: 'Prise en compte par le serveur de diffusion',
    pending:
      'En attente que le serveur de diffusion applique la version {{version}}',
    pendingCommands: 'Commandes en attente : {{count}}',
    refresh: 'Actualiser',
    recentErrors: 'Erreurs récentes',
  },
  controls: {
    title: 'Commandes',
    start: 'Démarrer la diffusion',
    stop: 'Arrêter la diffusion',
    skip: 'Passer la partie en cours',
    restartBrowser: 'Redémarrer le navigateur',
    failed: 'Impossible d’envoyer la commande.',
    forbidden: 'Vous n’avez pas l’autorisation de piloter la diffusion.',
    confirmTitle: 'Arrêter le direct ?',
    confirmBody:
      'Les spectateurs verront la diffusion se terminer. Vous pouvez la relancer à tout moment.',
    gracefulLabel: 'Terminer d’abord la partie en cours',
    gracefulHint:
      'Désactivé, la diffusion s’arrête en quelques secondes, comme avec le fichier d’arrêt.',
    confirmStop: 'Arrêter la diffusion',
    cancel: 'Annuler',
    queueStart: 'Mettre le démarrage en file',
    offlineHint:
      'Le serveur de diffusion est hors ligne. Le démarrage est enregistré et ne s’exécute que lorsque le serveur se connecte.',
    sentCommand:
      'Commande envoyée ({{command}}). Le serveur l’exécute en quelques secondes.',
    queuedCommand:
      '{{command}} est en file d’attente, mais le serveur de diffusion est hors ligne, donc personne ne l’exécute encore.',
    startSaved:
      'Le démarrage est enregistré : la diffusion commence automatiquement dès que le serveur se connecte.',
    stopSaved:
      'L’arrêt est enregistré : la diffusion restera coupée quand le serveur se connectera.',
    dismiss: 'Fermer',
  },
  offline: {
    title:
      'Serveur de diffusion hors ligne : les commandes attendent en file jusqu’à sa connexion',
    neverReported:
      'Le serveur de diffusion (stream director) ne s’est jamais connecté à ce backend : rien n’est diffusé et personne n’exécute les boutons ci-dessous.',
    stale:
      'Le serveur de diffusion a envoyé son dernier rapport à {{time}} et ne répond plus depuis : personne n’exécute les commandes pour le moment.',
    meaning:
      'Ce que cela signifie : Démarrer, Arrêter, Passer et Redémarrer le navigateur sont seulement enregistrés ici dans une file. Le serveur de diffusion est un programme séparé sur la VM qui lit cette file toutes les quelques secondes.',
    expiry:
      'Les commandes en file expirent après 2 minutes si personne ne les récupère. Démarrer et Arrêter sont aussi enregistrés comme état souhaité, que la diffusion suivra dès la connexion du serveur.',
    setupTitle: 'Comment mettre le serveur de diffusion en ligne',
    setupIntro:
      'Un opérateur ayant accès à la VM le configure une seule fois :',
    show: 'Afficher les étapes',
    hide: 'Masquer les étapes',
    docLink: 'Ouvrir le guide complet (apps/stream-director/README.md)',
    steps: {
      packages:
        'Installez les paquets : sudo apt install ffmpeg xvfb pulseaudio pulseaudio-utils; pnpm --filter web exec playwright install --with-deps chromium',
      build:
        'Compilez le serveur de diffusion : pnpm --filter stream-director build',
      user: 'Créez l’utilisateur de diffusion : STREAM_BOT_PASSWORD=... node apps/stream-director/dist/setup-stream-user.js',
      env: 'Créez /etc/arcadeum-stream/stream.env (chmod 600) avec STREAM_BE_URL, STREAM_WEB_URL, STREAM_BOT_PASSWORD et STREAM_SERVICE_TOKEN (la même valeur que dans l’env du backend). Laissez STREAM_RTMP_URL vide pour un essai d’abord.',
      music:
        'Placez de la musique sous licence dans le dossier défini par STREAM_MUSIC_DIR (facultatif).',
      service:
        'Installez systemd/arcadeum-stream.service dans /etc/systemd/system/ et démarrez-le : sudo systemctl enable --now arcadeum-stream',
      check:
        'Vérifiez sur la VM : curl -s localhost:9477. Cette page affichera le serveur en ligne en 10 secondes environ.',
    },
  },
  commands: {
    title: 'Commandes en file',
    loading: 'Chargement des commandes...',
    loadError: 'Impossible de charger les commandes.',
    empty: 'Aucune commande pour le moment.',
    graceful: '(après la partie en cours)',
    queuedAt: 'En file depuis {{time}}',
    expiresAt: 'expire à {{time}}',
    expiredAt: 'expirée à {{time}}',
    pickedUpAt: 'récupérée à {{time}}',
    finishedAt: 'terminée à {{time}}',
    state: {
      pending: 'En attente du serveur',
      picked_up: 'Récupérée',
      done: 'Terminée',
      failed: 'Échec',
      expired: 'Expirée',
    },
    type: {
      start: 'Démarrer',
      stop: 'Arrêter',
      skip: 'Passer la partie',
      restart_browser: 'Redémarrer le navigateur',
    },
  },
  form: {
    save: 'Enregistrer les réglages',
    saving: 'Enregistrement...',
    discard: 'Annuler les modifications',
    saved: 'Réglages enregistrés. Version {{version}}.',
    unsaved: 'Vous avez des modifications non enregistrées.',
    leaveWarning:
      'Vous avez des modifications non enregistrées. Quitter sans enregistrer ?',
    hasErrors: 'Corrigez les champs signalés avant d’enregistrer.',
    saveFailed: 'Impossible d’enregistrer les réglages.',
    conflict:
      'Quelqu’un a enregistré des réglages plus récents. Rechargez-les puis réappliquez vos modifications.',
    reload: 'Charger les derniers',
    forbidden:
      'Vous n’avez pas l’autorisation de modifier les réglages du direct.',
    lastSaved: 'Enregistré {{time}} par {{who}}',
    neverSaved: 'Valeurs par défaut (jamais enregistré)',
    liveNote: 'Immédiat : s’applique à la partie en cours',
    nextGameNote:
      'Partie suivante : s’applique au début de la prochaine partie',
    restartNote:
      'Entre deux parties : redémarre l’encodeur vidéo (brève coupure)',
    sections: {
      general: 'Général',
      bot: 'Bots et rythme',
      games: 'Jeux',
      overlay: 'Overlay',
      audio: 'Musique',
      video: 'Vidéo',
    },
    enabled: 'Diffusion activée',
    enabledHint:
      'Désactivé, le serveur de diffusion reste au repos. Utilisez Démarrer et Arrêter ci-dessus pour agir tout de suite.',
    difficulty: 'Difficulté des bots',
    difficultyHint:
      'La Bataille navale joue toujours au niveau expert, quel que soit ce réglage.',
    moveDelay: 'Délai de coup du bot',
    secondsBetween: 'Pause entre les parties',
    joinUrl: 'Lien et cible du QR code',
    joinUrlHint: 'Laissez vide pour utiliser l’adresse du site par défaut.',
    showQr: 'Afficher le QR code',
    bannerText: 'Texte de la bannière',
    bannerHint: 'Court message à l’écran. Pas de liens, pas de grossièretés.',
    parts: 'Éléments visibles de l’overlay',
    musicVolume: 'Volume de la musique',
    tracks: 'Noms de pistes autorisés',
    tracksHint:
      'Un nom de fichier par ligne, par exemple Chill Loop.mp3. Vide autorise toutes les pistes du serveur. Les fichiers restent sur le serveur.',
    resolution: 'Résolution',
    fps: 'Fréquence d’images',
    bitrate: 'Débit vidéo',
    preset: 'Préréglage de l’encodeur',
    presetHint:
      'Les préréglages rapides consomment moins de CPU mais l’image est un peu moins belle.',
    sceneLanguage: 'Langue de la scène',
    sceneLanguageHint: 'Seul l’anglais est disponible pour l’instant.',
    units: { ms: 'ms', s: 's', min: 'min', kbps: 'kb/s', fps: 'i/s', pct: '%' },
    range: 'Plage autorisée : de {{min}} à {{max}}',
    options: {
      difficulty: {
        medium: 'Moyenne',
        hard: 'Difficile',
        expert: 'Expert',
        master: 'Maître',
      },
      parts: {
        players: 'Cartes des joueurs',
        status: 'Statut du tour',
        cta: 'Appel à rejoindre',
        moves: 'Compteur de coups',
        arc: 'Étiquette ARC',
      },
      resolution: { '720p': '720p (1280x720)', '1080p': '1080p (1920x1080)' },
      language: { en: 'Anglais' },
    },
  },
  games: {
    caption: 'Jeux dans la rotation',
    game: 'Jeu',
    enabled: 'Actif',
    weight: 'Poids',
    weightHint: 'Plus le poids est élevé, plus le jeu est choisi souvent.',
    themes: 'Thèmes',
    maxDuration: 'Durée max. (min)',
    enableGame: 'Activer {{game}}',
    themesFor: 'Thèmes de {{game}}',
    weightFor: 'Poids de {{game}}',
    durationFor: 'Durée max. de {{game}}',
    noneSelected: 'Choisissez au moins un thème',
  },
  audit: {
    title: 'Modifications récentes',
    empty: 'Aucune modification pour l’instant.',
    loading: 'Chargement des modifications...',
    loadError: 'Impossible de charger l’historique des modifications.',
    by: '{{who}}, {{time}}',
    command: 'Commande : {{name}}',
    version: 'v{{version}}',
    from: 'de',
    to: 'à',
    more: 'et {{count}} de plus',
  },
  errors: {
    range: 'Saisissez une valeur de {{min}} à {{max}}.',
    integer: 'Saisissez un nombre entier.',
    bannerLong: '{{max}} caractères au maximum.',
    bannerInvalid: 'Retirez les liens, le balisage et les tirets longs.',
    urlInvalid: 'Saisissez une adresse http ou https complète.',
    tracksInvalid:
      'Utilisez de simples noms de fichier, {{max}} au maximum, sans dossier.',
    minGames: 'Gardez au moins {{min}} jeux activés.',
    themesRequired: 'Choisissez au moins un thème.',
    bannerProfanity: 'Le texte de la bannière n’est pas autorisé.',
  },
};
