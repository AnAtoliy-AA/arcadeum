import type { LegalDocContent } from '../../types';

export const termsFr: LegalDocContent = {
  title: "Conditions d'utilisation",
  summary:
    "Ces Conditions sont l'accord entre vous et l'exploitant de {{appName}}. Elles expliquent votre compte, les règles de jeu, le fonctionnement des achats et des objets virtuels, et vos droits.",
  sections: [
    {
      id: 'agreement',
      title: '1. À propos de ces Conditions',
      blocks: [
        {
          p: 'En créant un compte, en achetant quoi que ce soit ou en utilisant de toute autre manière {{appName}} sur le web ou dans nos applications mobiles (le « Service »), vous acceptez ces Conditions. Si vous ne les acceptez pas, n’utilisez pas le Service.',
        },
        {
          p: 'Notre Politique de confidentialité explique comment nous traitons les données personnelles. C’est un document distinct qui ne fait pas partie de ce contrat.',
        },
        { link: 'privacy', label: 'Lire la Politique de confidentialité' },
      ],
    },
    {
      id: 'operator',
      title: '2. Qui sommes-nous',
      blocks: [
        {
          p: 'Le Service est exploité par {{legalName}} ({{legalForm}}), numéro d’immatriculation {{registrationNumber}}, adresse {{address}} (« nous »).',
        },
        {
          p: 'Contact : {{email}}. Notifications juridiques : {{legalEmail}}.',
        },
      ],
    },
    {
      id: 'eligibility',
      title: '3. Qui peut utiliser le Service',
      blocks: [
        {
          p: 'Vous devez avoir au moins {{minAge}} ans, ou l’âge de la majorité dans votre pays s’il est plus élevé, pour créer un compte ou faire des achats.',
        },
        {
          p: 'Vous ne pouvez pas utiliser le Service si la loi de votre pays ne le permet pas ou si vous faites l’objet de sanctions. Certaines fonctions, comme les paiements en crypto, les tournois payants ou les prix, peuvent être indisponibles dans certains pays. Nous pouvons utiliser votre adresse IP pour appliquer ces restrictions.',
        },
      ],
    },
    {
      id: 'accounts',
      title: '4. Votre compte',
      blocks: [
        {
          list: [
            'Donnez des informations exactes et tenez-les à jour.',
            'Protégez votre mot de passe et vos moyens de connexion. Vous êtes responsable de l’activité de votre compte.',
            'Une personne par compte. Ne vendez, ne partagez et ne transférez pas votre compte.',
            'Prévenez-nous à {{email}} si vous pensez que quelqu’un d’autre a accès à votre compte.',
          ],
        },
        {
          p: 'Vous pouvez cesser d’utiliser le Service à tout moment et nous demander de supprimer votre compte.',
        },
      ],
    },
    {
      id: 'acceptableUse',
      title: '5. Règles de conduite',
      blocks: [
        { p: 'Lorsque vous utilisez le Service, vous ne devez pas :' },
        {
          list: [
            'enfreindre la loi ou aider quelqu’un à le faire ;',
            'harceler, menacer, intimider ou discriminer d’autres personnes ;',
            'publier du contenu illégal, sexuel, violent, haineux ou trompeur, du spam ou les données personnelles d’autrui ;',
            'tricher, utiliser des bots, des scripts ou des clients modifiés, ou exploiter des bugs ;',
            'vous entendre avec d’autres joueurs, donner des jetons, truquer des parties ou perdre exprès pour transférer de la monnaie ou du classement ;',
            'créer plusieurs comptes pour abuser des récompenses, promotions ou sanctions ;',
            'vendre, acheter ou échanger des comptes, de la monnaie virtuelle ou des objets en dehors du Service ;',
            'pirater, surcharger, aspirer les données ou perturber le Service ou sa sécurité ;',
            'vous faire passer pour nous, notre équipe ou une autre personne.',
          ],
        },
        {
          p: 'Si vous trouvez un bug ou une faille de sécurité, signalez-le-nous au lieu de l’exploiter.',
        },
      ],
    },
    {
      id: 'userContent',
      title: '6. Votre contenu',
      blocks: [
        {
          p: 'Ce que vous publiez, comme les messages de chat, les noms, les avatars et les puzzles personnalisés (« Votre Contenu »), reste à vous.',
        },
        {
          p: 'Vous nous accordez une licence mondiale, non exclusive et gratuite pour héberger, stocker, copier, afficher et adapter Votre Contenu uniquement dans la mesure nécessaire pour faire fonctionner, afficher et améliorer le Service, par exemple pour montrer vos messages aux autres joueurs ou le replay d’une partie. La licence prend fin lorsque Votre Contenu est supprimé, sauf pour les copies que la loi nous oblige à garder, les sauvegardes conservées pendant une durée limitée et le contenu que d’autres joueurs ont déjà partagé.',
        },
        {
          p: 'Vous confirmez avoir le droit de publier Votre Contenu et qu’il ne viole ni ces Conditions ni les droits d’autrui.',
        },
      ],
    },
    {
      id: 'moderation',
      title: '7. Signalements, modération et recours',
      blocks: [
        {
          p: 'Vous pouvez signaler un contenu ou un joueur qui enfreint ces Conditions ou la loi avec l’option Signaler dans les chats et messages, ou en écrivant à {{email}}. Indiquez ce qui s’est passé, où et quand.',
        },
        {
          p: 'Nous pouvons retirer du contenu, limiter des fonctions ou suspendre des comptes qui enfreignent ces Conditions ou la loi. Dans ce cas, nous vous dirons ce que nous avons fait et pourquoi, sauf si la loi ou la sécurité l’empêche. Vous pouvez consulter nos décisions et demander un réexamen sur la page Signalements et décisions des Paramètres, ou en écrivant à {{email}}.',
        },
      ],
    },
    {
      id: 'virtualItems',
      title: '8. Monnaie et objets virtuels',
      blocks: [
        {
          p: 'Le Service propose des monnaies virtuelles (comme les gemmes et les pièces) et des objets virtuels (comme des cosmétiques et des passes). Certains se gagnent en jouant, d’autres s’achètent.',
        },
        {
          list: [
            'La monnaie et les objets virtuels sont une licence limitée, personnelle et non transférable pour les utiliser dans le Service. Vous n’en êtes pas propriétaire, et ce ne sont ni de l’argent ni des biens.',
            'Ils n’ont aucune valeur réelle. Ils ne peuvent pas être retirés, encaissés ou échangés contre de l’argent, des cryptos ou quoi que ce soit de valeur en dehors du Service, ni auprès de nous ni auprès de tiers.',
            'Ils ne peuvent pas être transférés, offerts ou échangés vers un autre compte, sauf si une fonction du Service le permet clairement.',
            'Nous pouvons modifier les prix, les taux et le fonctionnement des objets, par exemple pour équilibrer un jeu. Si nous arrêtons le Service, nous vous préviendrons dans un délai raisonnable et traiterons la monnaie payante non utilisée comme la loi l’exige.',
            'Nous pouvons retirer la monnaie ou les objets obtenus par triche, bugs, fraude, rétrofacturation ou autre violation de ces Conditions.',
          ],
        },
      ],
    },
    {
      id: 'purchases',
      title: '9. Achats, prix et taxes',
      blocks: [
        {
          p: 'Les paiements sont traités par nos prestataires de paiement (par exemple PayPal) selon leurs propres conditions. Nous affichons le prix et la devise avant le paiement. Lorsque la loi l’exige, le prix inclut les taxes comme la TVA.',
        },
        {
          p: 'Le contenu numérique est livré sur votre compte juste après le paiement. Si quelque chose n’arrive pas, écrivez à {{email}} avec votre numéro de commande.',
        },
        {
          p: 'Les parrainages récurrents sont gérés via PayPal et se renouvellent automatiquement jusqu’à leur annulation. Vous pouvez les annuler à tout moment depuis votre compte PayPal ou en nous écrivant. Nous vous informerons à l’avance de tout changement de prix.',
        },
      ],
    },
    {
      id: 'refunds',
      title: '10. Remboursements et droit de rétractation',
      blocks: [
        {
          p: 'Si vous êtes un consommateur dans l’UE, au Royaume-Uni ou dans un pays ayant une loi similaire, vous disposez normalement de 14 jours pour vous rétracter d’un achat en ligne. Pour un contenu numérique fourni immédiatement, vous perdez ce droit dès le début de la fourniture, mais seulement si vous avez demandé la fourniture immédiate et confirmé comprendre que vous perdez ce droit. Nous vous le demandons au moment du paiement.',
        },
        {
          p: 'Notre Politique de remboursement explique quand nous remboursons. Rien dans ces Conditions ne limite les droits que vous donne le droit de la consommation de votre pays, y compris pour un contenu numérique défectueux.',
        },
        { link: 'refunds', label: 'Lire la Politique de remboursement' },
      ],
    },
    {
      id: 'tournaments',
      title: '11. Tournois, événements et prix',
      blocks: [
        {
          p: 'Chaque tournoi ou événement a ses propres règles, affichées avant l’inscription : qui peut participer, les frais d’entrée (le cas échéant), la façon de désigner les gagnants et les prix.',
        },
        {
          list: [
            'Sauf si les règles de l’événement disent clairement le contraire, les prix sont de la monnaie ou des objets virtuels sans valeur réelle.',
            'Les règles de l’événement peuvent limiter la participation selon l’âge ou le pays. Les événements sont nuls là où la loi les interdit.',
            'Nous pouvons vérifier les résultats et disqualifier les joueurs qui trichent, s’entendent ou enfreignent ces Conditions, et retenir ou reprendre leurs prix.',
            'Nous pouvons annuler ou modifier un événement pour des raisons techniques, juridiques ou d’équité. Si nous annulons un événement payant, nous remboursons les frais d’entrée.',
          ],
        },
      ],
    },
    {
      id: 'crypto',
      title: '12. Jeton ARC et paiements en crypto',
      blocks: [
        {
          p: 'Lorsque c’est disponible, vous pouvez payer des biens virtuels avec le jeton ARC sur la blockchain Solana. Les paiements en crypto sont facultatifs.',
        },
        {
          list: [
            'Rien sur le Service n’est un conseil en investissement, financier, juridique ou fiscal. Nous ne proposons pas ARC comme un investissement, et vous ne devriez pas l’acheter dans l’espoir d’un profit.',
            'Les prix des cryptos sont très volatils. ARC peut perdre une partie ou la totalité de sa valeur, et nous ne garantissons aucune valeur, aucun prix ni aucune liquidité.',
            'Les paiements sur la blockchain sont irréversibles. Vérifiez l’adresse et le montant avant d’envoyer. Nous ne pouvons pas récupérer des jetons envoyés à une mauvaise adresse ou perdus à cause d’erreurs de portefeuille, et les frais de réseau sont à votre charge.',
            'Le prix en ARC au paiement est calculé à partir d’un taux de marché au moment du paiement et peut changer à tout moment.',
            'Les paiements en crypto sont convertis en monnaie virtuelle, soumise à la section 8. Ils ne peuvent pas être reconvertis en ARC ou en argent.',
            'Il vous appartient de vérifier que les cryptos sont légales pour vous là où vous vivez et de payer les impôts éventuels. Les fonctions crypto ne sont pas disponibles dans certains pays, et nous pouvons les bloquer lorsque la loi l’exige.',
            'Les crypto-actifs ne sont généralement pas couverts par les systèmes de garantie des dépôts ou d’indemnisation des investisseurs.',
          ],
        },
        {
          p: 'Nous pouvons suspendre ou arrêter les paiements en crypto à tout moment, par exemple pour des raisons de sécurité, de maintenance ou juridiques.',
        },
      ],
    },
    {
      id: 'taxes',
      title: '13. Impôts et taxes',
      blocks: [
        {
          p: 'Vous êtes responsable des impôts qui vous concernent, par exemple sur les opérations en crypto. Nous ne donnons pas de conseils fiscaux. Lorsque la loi nous oblige à percevoir une taxe sur une vente, nous l’incluons dans le prix.',
        },
      ],
    },
    {
      id: 'ip',
      title: '14. Notre propriété intellectuelle',
      blocks: [
        {
          p: 'Le Service, ses jeux, logiciels, graphismes, sons et sa marque nous appartiennent ou appartiennent à nos concédants. Nous vous accordons une licence personnelle, non exclusive, non transférable et révocable pour utiliser le Service pour votre propre divertissement selon ces Conditions. Les logiciels open source inclus dans le Service sont soumis à leurs propres licences.',
        },
      ],
    },
    {
      id: 'availability',
      title: '15. Évolutions du Service',
      blocks: [
        {
          p: 'Nous améliorons sans cesse le Service : les fonctions, jeux et objets peuvent donc changer ou disparaître. Nous faisons en sorte que le Service reste disponible, mais il peut parfois être interrompu pour maintenance, mises à jour ou raisons indépendantes de notre volonté.',
        },
      ],
    },
    {
      id: 'termination',
      title: '16. Suspension et résiliation',
      blocks: [
        {
          p: 'Vous pouvez cesser d’utiliser le Service et nous demander de supprimer votre compte à tout moment.',
        },
        {
          p: 'Nous pouvons suspendre ou fermer votre compte en cas de violation grave ou répétée de ces Conditions, si la loi l’exige, ou pour protéger d’autres joueurs ou le Service. Sauf si cela est illégal ou dangereux, nous vous dirons pourquoi et vous permettrons de répondre. Si nous fermons votre compte sans motif valable au titre de ces Conditions, nous rembourserons la monnaie payante non utilisée.',
        },
        {
          p: 'À la fermeture de votre compte, votre licence d’utilisation de la monnaie et des objets virtuels prend fin. Les sections qui, par nature, doivent continuer à s’appliquer (par exemple 12, 17, 18 et 19) restent en vigueur.',
        },
      ],
    },
    {
      id: 'disclaimers',
      title: '17. Exclusion de garanties',
      blocks: [
        {
          p: 'Le Service est destiné au divertissement. Dans la mesure permise par la loi, nous le fournissons « en l’état » et « selon disponibilité », sans promettre qu’il sera toujours disponible, sans erreur ou adapté à vos besoins. Vos droits légaux de consommateur ne sont pas affectés.',
        },
      ],
    },
    {
      id: 'liability',
      title: '18. Limitation de responsabilité',
      blocks: [
        {
          p: 'Nous ne sommes pas responsables des pertes qui n’étaient pas raisonnablement prévisibles, du manque à gagner ni des pertes causées par votre violation de ces Conditions. Dans la mesure permise par la loi, notre responsabilité totale envers vous est limitée au montant que vous nous avez payé au cours des 12 mois précédant la réclamation.',
        },
        {
          p: 'Rien dans ces Conditions ne limite une responsabilité que la loi ne permet pas de limiter, par exemple en cas de décès ou de dommage corporel causé par négligence, de fraude, ni vos droits impératifs de consommateur.',
        },
      ],
    },
    {
      id: 'law',
      title: '19. Droit applicable et litiges',
      blocks: [
        {
          p: 'Ces Conditions sont régies par le droit de {{governingLaw}}. Si vous êtes consommateur, vous conservez aussi la protection des règles impératives du pays où vous vivez et vous pouvez saisir les tribunaux de ce pays.',
        },
        {
          p: 'Contactez-nous d’abord à {{legalEmail}}. La plupart des problèmes se règlent ainsi rapidement.',
        },
      ],
    },
    {
      id: 'changes',
      title: '20. Modifications de ces Conditions',
      blocks: [
        {
          p: 'Nous pouvons mettre à jour ces Conditions, par exemple quand nous ajoutons des fonctions ou que la loi change. La version et la date de la dernière mise à jour figurent en haut de cette page.',
        },
        {
          p: 'En cas de changement important, nous vous préviendrons à l’avance et vous demanderons d’accepter les nouvelles Conditions lors de votre prochaine connexion. Si vous ne les acceptez pas, vous pouvez cesser d’utiliser le Service et nous demander de supprimer votre compte.',
        },
      ],
    },
    {
      id: 'general',
      title: '21. Dispositions générales',
      blocks: [
        {
          list: [
            'Si une partie de ces Conditions n’est pas valable, le reste continue de s’appliquer.',
            'Si nous n’exerçons pas immédiatement un droit, nous n’y renonçons pas.',
            'Vous ne pouvez pas transférer vos droits au titre de ces Conditions. Nous pouvons transférer les nôtres à une autre société qui reprend le Service, sans réduire vos droits.',
            'Ces Conditions existent en plusieurs langues. En cas de différence, la version dans votre langue s’applique à vous lorsque la loi l’exige ; sinon, la version anglaise s’applique.',
          ],
        },
      ],
    },
    {
      id: 'contact',
      title: '22. Contact',
      blocks: [
        {
          p: 'Questions sur ces Conditions : {{legalEmail}}. Assistance : {{email}}.',
        },
        { link: 'contact', label: 'Nous contacter' },
      ],
    },
  ],
};
