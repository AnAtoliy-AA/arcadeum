import type { LegalMessages } from './types';

export const fr: LegalMessages = {
  nav: {
    terms: 'Conditions',
    privacy: 'Confidentialité',
    contact: 'Contact',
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
          "Nous utilisons des cookies et des technologies similaires pour améliorer votre expérience, analyser les modèles d'utilisation et mémoriser vos préférences. Vous pouvez contrôler les paramètres des cookies via votre navigateur.",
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
        responseValue: 'Sous 24-48 heures',
      },
      hero: {
        eyebrow: 'Support joueurs',
        title: 'Nous sommes dans la même équipe.',
        tagline:
          "Posez une question, signalez un bug, partagez une idée - nous lisons chaque message et toute l'équipe joue aux jeux que nous publions.",
        statusOk: 'Tous les systèmes opérationnels',
        medianReply: '~ {{hours}} h de réponse médiane',
        humansOnline: '{{count}} personnes en ligne',
        languages: '{{count}} langues',
      },
      stats: {
        ticketsResolved: 'Tickets résolus ce mois-ci',
        avgRating: 'Note moyenne du support',
        languagesSupported: 'Langues prises en charge',
        slaHit: 'Taux de SLA respecté',
        ticketsResolvedValue: '2 840',
        avgRatingValue: '4,9 ★',
        languagesSupportedValue: '5',
        slaHitValue: '98 %',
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
          'Réponse attendue sous 4 heures. Une copie a été envoyée sur votre email.',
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
        onCall: 'En service maintenant',
        onCallTeam: 'Maria, Anatoliy +{{extra}}',
        onCallRegion: 'Support · EU + LATAM',
        medianFirstReply: 'Médiane première réponse',
        medianFirstReplyValue: '4 h',
        workingHours: 'Heures de travail',
        coverage: 'Couverture',
        coverageValue: 'GMT-5 → GMT+8',
        devsLabel: 'Pour les développeurs',
        devsTitle: 'Bugs et intégration',
        devsBody:
          'Les bugs reproductibles, problèmes API et questions SDK sont suivis sur GitHub. Triage sous 24 heures.',
        openIssue: 'Ouvrir un ticket',
        press: 'Presse et partenariats',
        pressEmail: 'hello@arcadeum.games',
        pressBody: 'Pour les médias, créateurs et studios partenaires.',
        statusLabel: 'État des systèmes',
        statusTitle: 'Tous les systèmes opérationnels',
        statusBody: '99,98 % de disponibilité sur les 30 derniers jours.',
        statusLinkLabel: 'Voir la page de statut',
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
          "Urgent ? Ajoutez « urgent » à l'objet et on l'envoie à l'équipe de garde.",
        language:
          'Écrivez dans la langue de votre choix - on répond en EN, RU, ES, FR, BY.',
        footer:
          'Chaque message est lu par un humain de notre équipe - pas de chatbot, pas de réponse auto.',
      },
      ticker: {
        label: 'Flux QG en direct',
      },
      faq: {
        title: 'Nous y avons peut-être déjà répondu',
        browse: "Centre d'aide",
        refund: {
          question: 'Puis-je obtenir un remboursement ?',
          answer:
            "L'éligibilité au remboursement dépend de l'article et du temps écoulé. Contactez {{email}} avec votre numéro de commande et nous reviendrons vers vous sous un jour ouvré.",
        },
        password: {
          question: 'Comment réinitialiser mon mot de passe ?',
          answer:
            "Utilisez le lien « Mot de passe oublié » sur l'écran de connexion. L'email arrive en environ une minute - vérifiez les spams. Si votre email a changé, contactez le support.",
        },
        deleteAccount: {
          question: 'Comment supprimer mon compte ?',
          answer:
            "La suppression de compte est définitive et efface vos statistiques, votre liste d'amis et votre historique. Écrivez à {{email}} depuis l'adresse liée au compte pour démarrer le processus.",
        },
        multiplayerLag: {
          question: 'Pourquoi mon jeu lague en multijoueur ?',
          answer:
            'La plupart des lags viennent du routage régional. Changez votre région de matchmaking dans Paramètres → Réseau, ou consultez status.arcadeum.games.',
        },
        reportPlayer: {
          question: 'Comment signaler un autre joueur ?',
          answer:
            "En jeu, utilisez le menu ⋯ à côté du pseudo → Signaler. L'équipe de modération examine les signalements sous 24 heures.",
        },
      },
    },
  },
};

export const legalMessagesFr = fr;
