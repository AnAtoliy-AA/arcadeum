import type { LegalMessages } from './types';

export const fr: LegalMessages = {
  nav: {
    terms: 'Conditions',
    privacy: 'Confidentialité',
    contact: 'Contact',
  },
  licensesPage: {
    badge: 'Open source',
    title: 'Licences open source',
    intro:
      'L’application web utilise {{count}} paquets open source. Nous remercions leurs auteurs. Cette liste est générée à partir de nos dépendances à chaque compilation.',
    fullText: 'Textes complets des licences et notices',
    summaryTitle: 'Licences utilisées',
    listTitle: 'Paquets',
    empty: 'La liste des paquets n’est pas disponible dans cette version.',
    colPackage: 'Paquet',
    colVersion: 'Version',
    colLicense: 'Licence',
  },
  hub: {
    title: 'Documents juridiques',
    intro:
      'Tous les documents qui s’appliquent lorsque vous utilisez {{appName}}, avec leur version actuelle et la date de dernière mise à jour.',
    updated: 'Dernière mise à jour : {{date}}',
    version: 'Version {{version}}',
    terms: 'Conditions d’utilisation',
    privacy: 'Politique de confidentialité',
    cookies: 'Politique de cookies',
    refunds: 'Politique de remboursement et de rétractation',
    legalNotice: 'Mentions légales',
    accessibility: 'Déclaration d’accessibilité',
    licenses: 'Licences open source',
    accountDelete: 'Supprimer votre compte',
    dsaContact: 'Point de contact DSA',
    reportContent: 'Signaler un contenu illicite',
  },
  termsPrompt: {
    firstTitle: 'Veuillez lire nos Conditions',
    updatedTitle: 'Nous avons mis à jour nos Conditions',
    body: 'Pour continuer à utiliser votre compte, lisez et acceptez les Conditions d’utilisation (mises à jour le {{date}}).',
    termsLink: 'Conditions d’utilisation',
    privacyLink: 'Politique de confidentialité',
    checkbox: 'J’ai lu et j’accepte les Conditions d’utilisation.',
    error: 'Impossible d’enregistrer votre choix. Veuillez réessayer.',
    declineHint:
      'Si vous ne les acceptez pas, vous pouvez vous déconnecter et nous demander de supprimer votre compte.',
    signOut: 'Se déconnecter',
    saving: 'Enregistrement...',
    accept: 'Accepter et continuer',
    acceptHint: 'Cochez la case ci-dessus pour continuer.',
  },
  docsUi: {
    badge: 'Mentions juridiques',
    lastUpdated: 'Dernière mise à jour : {{date}}',
    version: 'Version {{version}}',
    onThisPage: 'Sur cette page',
    notProvided: '[non encore communiqué]',
  },
  privacy: {
    sections: {
      cookies: {
        title: '8. Cookies et Suivi',
        content:
          'Nous utilisons des cookies strictement nécessaires et un stockage similaire pour faire fonctionner le service : connexion, sécurité, jeu en invité, parties sauvegardées, langue et thème. Le stockage optionnel de préférences et de mesure d’audience, ainsi que notre fournisseur de mesure d’audience (PostHog, Plausible ou Vercel Web Analytics), ne sont utilisés qu’avec votre consentement lorsque la loi l’exige, et jamais à des fins publicitaires. Nous respectons les signaux Global Privacy Control comme un refus de la mesure d’audience et de toute vente ou partage de données personnelles. La Politique de cookies liste chaque cookie et élément de stockage avec sa finalité, sa catégorie, sa durée et son fournisseur, et vous pouvez modifier votre choix à tout moment via « Paramètres des cookies » en bas de page.',
        policyLink: 'Lire la Politique de cookies',
        settingsButton: 'Paramètres des cookies',
      },
    },
  },
  privacyChoices: {
    title: 'Vos choix de confidentialité',
    body: 'Nous ne vendons pas vos informations personnelles et ne les partageons pas pour de la publicité comportementale intercontextuelle. Vous pouvez tout de même enregistrer votre opposition, qui couvre aussi toute utilisation marketing future.',
    gpcOn:
      'Votre navigateur envoie un signal Global Privacy Control. Nous le traitons comme une opposition.',
    optedOut:
      'Vous vous êtes opposé à la vente et au partage de vos informations personnelles.',
    notOptedOut:
      'Vous ne vous êtes pas opposé. Dans tous les cas, rien n’est vendu ni partagé.',
    button: 'Ne pas vendre ni partager mes informations personnelles',
  },
  contact: {
    title: 'Nous Contacter',
    tagline:
      "Des questions, des commentaires ou besoin d'aide ? Nous sommes là pour vous aider.",
    sections: {
      getInTouch: {
        title: 'Nous Joindre',
        email: 'Email',
        workingHours: "Heures d'Ouverture",
        responseTime: 'Délai de Réponse',
        responseValue: "Jusqu'à 2 jours ouvrés",
      },
      hero: {
        eyebrow: 'Support joueurs',
        title: 'Nous sommes dans la même équipe.',
        tagline:
          "Posez une question, signalez un bug, partagez une idée - nous lisons chaque message et toute l'équipe joue aux jeux que nous publions.",
        languages: '{{count}} langues',
      },
      stats: {
        matchesPlayed: 'Parties jouées',
        languagesSupported: 'Langues prises en charge',
        languagesSupportedValue: '5',
      },
      channels: {
        discord: {
          title: 'Discord',
          sub: 'Chat en direct · {{count}} membres',
          memberCount: '',
        },
        x: { title: '@_arcadeum_', sub: 'Les DMs sont ouverts' },
        twitter: { title: '@_arcadeum_', sub: 'Les DMs sont ouverts' },
        instagram: { title: 'Instagram', sub: 'Actus et captures' },
        telegram: { title: 'Telegram', sub: 't.me/arcadeum' },
        github: {
          title: 'GitHub Issues',
          sub: 'Bugs et demandes de fonctionnalités',
        },
      },
      form: {
        title: "Écrivez à l'équipe",
        subtitle: 'Message direct',
        repliesNote: 'Les réponses arrivent sur votre email',
        nameLabel: 'Votre Nom',
        namePlaceholder: 'Entrez votre nom',
        emailLabel: 'Adresse Email',
        emailPlaceholder: 'Entrez votre email',
        subjectLabel: 'Sujet',
        subjectPlaceholder: "De quoi s'agit-il ?",
        messageLabel: 'Message',
        messagePlaceholder: 'Dites-nous comment nous pouvons vous aider...',
        name: 'Votre nom',
        email: 'Email',
        subject: 'Sujet',
        message: 'Message',
        privacy: 'Confidentiel - nous ne partageons jamais votre email.',
        submit: 'Lancer le message',
        submitting: 'Envoi…',
        successTitle: 'Message parti.',
        successBody:
          "Merci pour votre message. Nous essayons de répondre sous 2 jours ouvrés à l'adresse e-mail indiquée.",
        sendAnother: 'Envoyer un autre',
        openMail: 'Ouvrir dans votre messagerie',
        errorTitle: "Impossible d'envoyer votre message",
        errorBody:
          'Quelque chose a mal tourné de notre côté. Réessayez ou ouvrez votre messagerie pour envoyer directement.',
        tryAgain: 'Réessayer',
        success:
          '✓ Merci ! Votre message a été envoyé. Nous vous répondrons bientôt.',
      },
      side: {
        responseTime: 'Délai de réponse habituel',
        responseTimeValue: "Jusqu'à 2 jours ouvrés",
        workingHours: 'Heures de travail',
        devsLabel: 'Pour les développeurs',
        devsTitle: 'Bugs et intégration',
        devsBody:
          "Les bugs reproductibles, les problèmes d'API et les questions sur le SDK sont suivis sur GitHub.",
        openIssue: 'Ouvrir un ticket',
        press: 'Presse et partenariats',
        pressBody: 'Pour les médias, créateurs et studios partenaires.',
      },
      common: {
        questionsLabel: 'Questions fréquentes',
      },
      tips: {
        label: 'Réponses plus rapides',
        title: 'Aidez-nous à vous répondre plus vite',
        orderId:
          'Indiquez votre numéro de commande pour les remboursements ou paiements - on retrouve le reçu instantanément.',
        bugs: 'Pour les bugs : étapes de reproduction, navigateur et appareil. Plus c’est précis, plus on triage vite.',
        screenshots:
          'Les captures d’écran sont les bienvenues - collez-les directement dans le message, pas besoin de pièces jointes.',
        account:
          "Pour les soucis de connexion ou de compte - indiquez l'email d'inscription pour qu'on retrouve votre compte.",
        urgent:
          "Urgent ? Ajoutez « urgent » à l'objet pour que nous puissions le traiter en priorité.",
        language:
          'Écrivez dans la langue de votre choix - on répond en EN, RU, ES, FR, BY.',
        footer:
          'Chaque message est lu par un humain de notre équipe - pas de chatbot, pas de réponse auto.',
      },
      faq: {
        title: 'Nous y avons peut-être déjà répondu',
        browse: "Centre d'aide",
        refund: {
          question: 'Puis-je obtenir un remboursement ?',
          answer:
            "Le remboursement dépend de l'article et du droit de la consommation de votre pays. Écrivez à {{email}} avec votre numéro de commande et nous examinerons votre demande.",
        },
        password: {
          question: 'Comment réinitialiser mon mot de passe ?',
          answer:
            "Utilisez le lien « Mot de passe oublié » sur l'écran de connexion. L'email arrive en environ une minute - vérifiez les spams. Si votre email a changé, contactez le support.",
        },
        deleteAccount: {
          question: 'Comment supprimer mon compte ?',
          answer:
            'Allez dans les Paramètres, ouvrez Confidentialité et choisissez Supprimer le compte, ou utilisez la page de suppression de compte. La suppression est définitive et efface votre profil, vos statistiques, votre liste d’amis et votre historique de parties, sauf les données que la loi nous oblige à conserver (par exemple les enregistrements de paiement). Si vous ne pouvez pas vous connecter, écrivez à {{email}} depuis l’adresse liée à votre compte.',
        },
        multiplayerLag: {
          question: 'Pourquoi mon jeu lague en multijoueur ?',
          answer:
            'Le lag vient généralement de la connexion réseau. Essayez une connexion filaire ou un Wi-Fi plus stable, fermez les autres applications qui utilisent Internet et rechargez le jeu. Si le problème persiste, écrivez-nous en indiquant votre navigateur, votre appareil et votre localisation approximative.',
        },
        reportPlayer: {
          question: 'Comment signaler un autre joueur ?',
          answer:
            'Utilisez Signaler dans le menu du chat ou des messages à côté du pseudo du joueur : choisissez un motif, ajoutez des détails si vous le souhaitez et décidez de le bloquer ou non. Une personne de notre équipe examine chaque signalement. Vous pouvez suivre vos signalements et nos décisions dans les Paramètres, rubrique Signalements et décisions. Vous pouvez aussi écrire à {{email}}.',
        },
      },
    },
  },
};

export const legalMessagesFr = fr;
