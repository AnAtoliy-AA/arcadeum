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
  },
  docsUi: {
    badge: 'Mentions juridiques',
    lastUpdated: 'Dernière mise à jour : {{date}}',
    version: 'Version {{version}}',
    onThisPage: 'Sur cette page',
    notProvided: '[non encore communiqué]',
  },
  privacy: {
    title: 'Politique de Confidentialité',
    lastUpdated: 'Dernière mise à jour : 16 août 2026',
    sections: {
      introduction: {
        title: '1. Introduction',
        content:
          '{{appName}} ("nous", "notre") s\'engage à protéger votre vie privée. Cette Politique de Confidentialité explique comment nous collectons, utilisons, divulguons et protégeons vos informations lorsque vous utilisez notre site web et nos applications mobiles.',
      },
      dataCollection: {
        title: '2. Informations que Nous Collectons',
        intro: "Nous pouvons collecter les types d'informations suivants :",
        items: {
          account:
            "Informations de Compte : Nom, adresse email, nom d'utilisateur et photo de profil lors de l'inscription",
          payment:
            'Informations de Paiement : Détails du mode de paiement traités de manière sécurisée par nos prestataires de paiement',
          usage:
            "Données d'Utilisation : Historique de jeu, préférences et modèles d'interaction",
          device:
            "Informations sur l'Appareil : Type d'appareil, système d'exploitation et identifiants uniques",
          communications:
            'Communications : Messages envoyés via nos fonctionnalités de chat en jeu',
        },
      },
      dataUsage: {
        title: '3. Comment Nous Utilisons Vos Informations',
        intro:
          'Nous utilisons les informations collectées aux fins suivantes :',
        items: [
          'Fournir, maintenir et améliorer nos services de jeux',
          'Traiter les transactions et envoyer les notifications associées',
          'Personnaliser votre expérience de jeu',
          'Communiquer avec vous concernant les mises à jour, promotions et support',
          'Détecter et prévenir la fraude, les abus et les problèmes de sécurité',
          'Respecter les obligations légales',
        ],
      },
      dataSharing: {
        title: '4. Partage et Divulgation des Données',
        intro:
          'Nous ne vendons pas vos informations personnelles. Nous pouvons partager vos données avec :',
        items: {
          serviceProviders:
            'Prestataires de Services : Tiers qui aident à exploiter notre plateforme (processeurs de paiement, hébergeurs)',
          legal:
            "Exigences Légales : Lorsque la loi l'exige ou pour protéger nos droits",
          businessTransfers:
            "Transferts Commerciaux : Dans le cadre d'une fusion, acquisition ou vente d'actifs",
        },
      },
      dataSecurity: {
        title: '5. Sécurité des Données',
        content:
          "Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos informations personnelles, notamment le chiffrement, les serveurs sécurisés et les contrôles d'accès. Cependant, aucune méthode de transmission sur Internet n'est sécurisée à 100%.",
      },
      dataRetention: {
        title: '6. Conservation des Données',
        content:
          'Nous conservons vos informations personnelles aussi longtemps que nécessaire pour fournir nos services et atteindre les objectifs décrits dans cette politique. Vous pouvez demander la suppression de votre compte et des données associées à tout moment.',
      },
      userRights: {
        title: '7. Vos Droits',
        intro:
          'Vous disposez des droits suivants concernant vos données personnelles :',
        items: {
          access: 'Accès : Demander une copie de vos données personnelles',
          correction:
            'Correction : Demander la correction de données inexactes',
          deletion: 'Suppression : Demander la suppression de vos données',
          portability:
            'Portability : Demander le transfert de vos données vers un autre service',
          objection:
            "Opposition : S'opposer à certaines activités de traitement",
        },
        contact:
          'Pour exercer ces droits, veuillez nous contacter via notre page de support.',
      },
      cookies: {
        title: '8. Cookies et Suivi',
        content:
          'Nous utilisons des cookies strictement nécessaires et un stockage similaire pour faire fonctionner le service : connexion, sécurité, jeu en invité, parties sauvegardées, langue et thème. Le stockage optionnel de préférences et de mesure d’audience, ainsi que notre fournisseur de mesure d’audience (PostHog, Plausible ou Vercel Web Analytics), ne sont utilisés qu’avec votre consentement lorsque la loi l’exige, et jamais à des fins publicitaires. Nous respectons les signaux Global Privacy Control comme un refus de la mesure d’audience et de toute vente ou partage de données personnelles. La Politique de cookies liste chaque cookie et élément de stockage avec sa finalité, sa catégorie, sa durée et son fournisseur, et vous pouvez modifier votre choix à tout moment via « Paramètres des cookies » en bas de page.',
        policyLink: 'Lire la Politique de cookies',
        settingsButton: 'Paramètres des cookies',
      },
      children: {
        title: '9. Confidentialité des Enfants',
        content:
          "Nos services sont destinés aux utilisateurs de 18 ans et plus. Nous ne collectons pas sciemment d'informations personnelles auprès d'enfants de moins de 18 ans. Si nous apprenons que nous avons collecté de telles données, nous les supprimerons rapidement.",
      },
      internationalTransfers: {
        title: '10. Transferts Internationaux de Données',
        content:
          'Vos informations peuvent être transférées et traitées dans des pays en dehors de votre résidence. Nous nous assurons que des garanties appropriées sont en place pour ces transferts.',
      },
      policyChanges: {
        title: '11. Modifications de Cette Politique',
        content:
          'Nous pouvons mettre à jour cette Politique de Confidentialité de temps en temps. Nous vous informerons des changements importants en publiant la nouvelle politique sur cette page et en mettant à jour la date de "Dernière mise à jour".',
      },
      contact: {
        title: '12. Nous Contacter',
        content:
          'Si vous avez des questions ou des préoccupations concernant cette Politique de Confidentialité, veuillez nous contacter via notre page de support ou nous envoyer un email à {{email}}.',
      },
    },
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
            "Écrivez à {{email}} depuis l'adresse liée à votre compte et demandez sa suppression. La suppression est définitive et efface votre profil, vos statistiques, votre liste d'amis et votre historique de parties, sauf les données que la loi nous oblige à conserver (par exemple les enregistrements de paiement).",
        },
        multiplayerLag: {
          question: 'Pourquoi mon jeu lague en multijoueur ?',
          answer:
            'Le lag vient généralement de la connexion réseau. Essayez une connexion filaire ou un Wi-Fi plus stable, fermez les autres applications qui utilisent Internet et rechargez le jeu. Si le problème persiste, écrivez-nous en indiquant votre navigateur, votre appareil et votre localisation approximative.',
        },
        reportPlayer: {
          question: 'Comment signaler un autre joueur ?',
          answer:
            "Écrivez à {{email}} en indiquant le pseudo du joueur, ce qui s'est passé et quand. Les captures d'écran aident. Vous pouvez aussi bloquer un joueur et gérer les joueurs bloqués dans les Paramètres.",
        },
      },
    },
  },
};

export const legalMessagesFr = fr;
