import type { LegalDocContent } from '../../types';

export const accessibilityFr: LegalDocContent = {
  title: 'Déclaration d’accessibilité',
  summary:
    'Nous voulons que tout le monde puisse jouer à {{appName}}. Cette déclaration explique le niveau d’accessibilité actuel du service, ce qui ne fonctionne pas encore bien et comment nous signaler un problème.',
  sections: [
    {
      id: 'commitment',
      title: '1. Notre engagement',
      blocks: [
        {
          p: 'Nous visons la conformité aux Règles pour l’accessibilité des contenus Web (WCAG) 2.1 niveau AA, la norme utilisée par l’Acte européen sur l’accessibilité et l’EN 301 549. Cette déclaration couvre le site et l’application web {{appName}}.',
        },
      ],
    },
    {
      id: 'status',
      title: '2. État de conformité',
      blocks: [
        {
          p: 'Le service est partiellement conforme aux WCAG 2.1 AA. La plupart des pages respectent la norme, mais certaines parties pas encore. Elles sont listées ci-dessous.',
        },
      ],
    },
    {
      id: 'features',
      title: '3. Ce que nous faisons',
      blocks: [
        {
          list: [
            'Les pages utilisent des titres, des repères et des libellés sémantiques pour permettre la navigation avec un lecteur d’écran.',
            'La plupart des commandes fonctionnent au clavier et affichent un indicateur de focus visible.',
            'Les paramètres proposent des palettes pour daltoniens (deutéranopie, protanopie, tritanopie), un mode contraste élevé pour les plateaux de jeu, ainsi que des thèmes clair et sombre.',
            'Les animations respectent le réglage « réduire les animations » de votre appareil lorsque c’est possible.',
            'La mise en page s’adapte aux téléphones, tablettes et ordinateurs.',
            'Des tests d’accessibilité automatiques (axe) s’exécutent sur les pages clés à chaque modification du code.',
          ],
        },
      ],
    },
    {
      id: 'limitations',
      title: '4. Limites connues',
      blocks: [
        {
          list: [
            'Plateaux de jeu : certains jeux sont difficiles ou impossibles à jouer uniquement au lecteur d’écran ou au clavier, et certains coups demandent un glisser-déposer. Tous les plateaux ne décrivent pas leur état sous forme de texte.',
            'Limites de temps : certains jeux en temps réel et multijoueurs ont des minuteurs de tour qui ne peuvent pas être désactivés, car d’autres joueurs attendent.',
            'Mises à jour en direct : le chat et les événements de jeu se mettent à jour en temps réel et ne sont pas toujours annoncés aux lecteurs d’écran.',
            'Contraste des couleurs : certains thèmes décoratifs et pièces de jeu peuvent ne pas atteindre le contraste requis. Utilisez les options par défaut ou à contraste élevé pour un meilleur résultat.',
            'Contenus tiers : les pages de paiement (par exemple PayPal), les portefeuilles crypto et les vidéos intégrées sont fournis par d’autres sociétés, et nous ne pouvons pas contrôler entièrement leur accessibilité.',
          ],
        },
        {
          p: 'Nous travaillons sur ces points et mettrons à jour cette déclaration une fois corrigés.',
        },
      ],
    },
    {
      id: 'compatibility',
      title: '5. Compatibilité',
      blocks: [
        {
          p: 'Le service est conçu pour fonctionner avec les versions actuelles de Chrome, Edge, Firefox et Safari sur ordinateur et mobile, avec des lecteurs d’écran comme NVDA, JAWS, VoiceOver et TalkBack. Il peut mal fonctionner sur des navigateurs anciens.',
        },
      ],
    },
    {
      id: 'feedback',
      title: '6. Retour d’information et aide',
      blocks: [
        {
          p: 'Si vous avez du mal à utiliser une partie du service ou avez besoin d’un contenu dans un autre format, écrivez à {{email}}. Indiquez la page, ce que vous essayiez de faire et l’appareil ou la technologie d’assistance utilisés. Nous nous efforçons de répondre sous 5 jours ouvrés.',
        },
        {
          link: 'contact',
          label: 'Nous contacter',
        },
      ],
    },
    {
      id: 'enforcement',
      title: '7. Si vous n’êtes pas satisfait',
      blocks: [
        {
          p: 'Si notre réponse ne règle pas le problème, vous pouvez contacter l’autorité chargée de l’accessibilité ou de la protection des consommateurs de votre pays.',
        },
      ],
    },
    {
      id: 'assessment',
      title: '8. Établissement de cette déclaration',
      blocks: [
        {
          p: 'Cette déclaration repose sur notre propre évaluation : tests automatiques et vérifications manuelles au clavier et avec des lecteurs d’écran. La date de la dernière révision figure en haut de cette page.',
        },
      ],
    },
  ],
};
