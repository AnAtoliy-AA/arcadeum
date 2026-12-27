import type { LegalDocContent } from '../../types';

export const privacyFr: LegalDocContent = {
  title: 'Politique de confidentialité',
  summary:
    'Quelles données personnelles {{appName}} collecte, pourquoi, qui les reçoit, combien de temps nous les gardons et comment exercer vos droits.',
  sections: [
    {
      id: 'controller',
      title: '1. Responsable du traitement',
      blocks: [
        {
          p: 'Le responsable du traitement de vos données personnelles est {{legalName}} ({{legalForm}}), {{address}}, numéro d’immatriculation {{registrationNumber}}.',
        },
        {
          list: [
            'Contact confidentialité : {{privacyEmail}}',
            'Délégué à la protection des données : {{dpoContact}}',
            'Représentant dans l’UE : {{euRepresentative}}',
            'Représentant au Royaume-Uni : {{ukRepresentative}}',
          ],
        },
      ],
    },
    {
      id: 'dataWeCollect',
      title: '2. Données que nous collectons',
      blocks: [
        {
          list: [
            'Données de compte : adresse e-mail, nom d’utilisateur, nom affiché, mot de passe (stocké uniquement sous forme de hachage sécurisé), date de naissance ou confirmation d’âge, et identifiants de connexion si vous utilisez Google, Apple ou Discord.',
            'Données de profil et de jeu : avatar et cosmétiques, historique et résultats des parties, classements, succès, amis, joueurs bloqués et paramètres.',
            'Messages : messages de chat et contenus que vous publiez, ainsi que les signalements que vous nous envoyez.',
            'Données d’achat : ce que vous avez acheté, prix, date et numéros de commande. Les données de carte et bancaires sont traitées par le prestataire de paiement (par exemple PayPal) et nous ne les recevons pas.',
            'Données crypto : adresses de portefeuille et identifiants de transaction si vous payez en ARC. Les transactions sur la blockchain sont publiques et permanentes.',
            'Données techniques : adresse IP, localisation approximative (pays ou région) déduite de celle-ci, type d’appareil et de navigateur, langue, journaux et données d’erreur, et abonnements aux notifications push si vous les activez.',
            'Données d’analyse : votre utilisation du service, uniquement si vous autorisez l’analyse dans les paramètres des cookies.',
            'Données d’assistance : votre nom, votre e-mail et le contenu des messages envoyés via le formulaire de contact ou par e-mail.',
          ],
        },
        {
          p: 'Les invités peuvent jouer sans compte. Nous stockons alors un identifiant d’invité aléatoire et les données de jeu sur votre appareil et sur nos serveurs.',
        },
      ],
    },
    {
      id: 'purposes',
      title: '3. Finalités et bases légales',
      blocks: [
        {
          p: 'Selon le RGPD et les lois similaires, chaque utilisation doit reposer sur une base légale. Nous utilisons vos données :',
        },
        {
          list: [
            'pour créer et gérer votre compte, vous permettre de jouer, de discuter et d’acheter : exécution du contrat ;',
            'pour traiter les paiements, tenir la comptabilité et respecter nos obligations fiscales et légales : obligation légale ;',
            'pour sécuriser le service, empêcher la triche, la fraude et les abus, faire respecter nos Conditions et appliquer des restrictions par pays comme les sanctions : notre intérêt légitime et, le cas échéant, une obligation légale ;',
            'pour répondre à vos demandes d’assistance : exécution du contrat ou notre intérêt légitime à vous aider ;',
            'pour mesurer et améliorer le service grâce à l’analyse : votre consentement, que vous pouvez retirer à tout moment dans les paramètres des cookies ;',
            'pour vous envoyer des e-mails marketing ou des notifications push : votre consentement, que vous pouvez retirer à tout moment ;',
            'pour traiter les signalements de contenus illicites et les décisions de modération : obligation légale et notre intérêt légitime à une communauté sûre.',
          ],
        },
        {
          p: 'Lorsque nous nous fondons sur l’intérêt légitime, nous l’avons mis en balance avec vos droits. Vous pouvez vous y opposer à tout moment (voir section 7).',
        },
      ],
    },
    {
      id: 'recipients',
      title: '4. Destinataires de vos données',
      blocks: [
        {
          p: 'Nous ne vendons pas vos données personnelles. Nous les partageons uniquement avec des prestataires qui les traitent pour nous sous contrat, avec d’autres joueurs lorsque le service l’exige (par exemple votre pseudo et vos messages) et avec les autorités lorsque la loi l’exige.',
        },
        {
          p: 'Nos principaux prestataires sont :',
        },
        {
          list: [
            'Vercel Inc. (États-Unis) : hébergement du site et diffusion des contenus, mesure des performances avec votre consentement.',
            'Oracle Cloud Infrastructure : hébergement de nos serveurs et de notre base de données.',
            'MongoDB, Inc. (Atlas, États-Unis ou UE) : base de données d’archive des comptes, de l’historique des parties et des statistiques.',
            'Cloudflare, Inc. (États-Unis) : diffusion des fichiers audio et média et, lorsqu’il est activé, protection réseau et DNS.',
            'PostHog Inc. (États-Unis ou UE) : analyse produit, uniquement avec votre consentement.',
            'Plausible Insights OÜ (UE) : analyse respectueuse de la vie privée, uniquement avec votre consentement.',
            'PayPal : traitement des paiements.',
            'Google, Apple et Discord : connexion, si vous choisissez de les utiliser.',
            'Notre prestataire e-mail : envoi des réponses de l’assistance et des e-mails liés au compte.',
            'Discord Inc. (États-Unis) : notifications internes lorsque vous contactez l’assistance.',
            'Services push des navigateurs (Google, Mozilla, Apple) : envoi des notifications que vous avez activées.',
            'Sentry (Functional Software Inc., États-Unis) : rapports de plantage de l’application mobile.',
            'ip-api.com et IPQualityScore : déterminer votre pays à partir de l’adresse IP pour appliquer les restrictions légales et prévenir la fraude.',
            'Le réseau Solana et des fournisseurs RPC, ainsi que le service de QR codes (goqr.me) : traitement des paiements crypto que vous lancez.',
            'Telegram : si vous liez votre compte Telegram pour des récompenses.',
            'YouTube (Google) : vidéos intégrées, chargées uniquement lorsque vous les lancez.',
          ],
        },
      ],
    },
    {
      id: 'transfers',
      title: '5. Transferts internationaux',
      blocks: [
        {
          p: 'Certains prestataires traitent des données hors de votre pays, notamment aux États-Unis. Lorsque nous transférons des données depuis l’UE, l’EEE, le Royaume-Uni ou la Suisse vers un pays sans décision d’adéquation, nous utilisons des garanties comme les clauses contractuelles types de l’UE ou le cadre de protection des données UE-États-Unis. Vous pouvez en demander une copie à {{privacyEmail}}.',
        },
      ],
    },
    {
      id: 'retention',
      title: '6. Durée de conservation',
      blocks: [
        {
          list: [
            'Données de compte et de jeu : tant que votre compte existe. À la suppression du compte, nous les supprimons ou les anonymisons, sauf ce que nous devons conserver.',
            'Données d’achat et de paiement : aussi longtemps que l’exige le droit fiscal et comptable.',
            'Messages de chat et signalements : pendant une durée limitée nécessaire au service et au traitement des réclamations, puis supprimés.',
            'Journaux de sécurité : une courte durée, sauf s’ils sont nécessaires pour enquêter sur des abus.',
            'Messages d’assistance : jusqu’à la résolution de votre demande et une durée limitée ensuite.',
            'Données d’analyse : pendant la durée configurée dans nos outils d’analyse, et uniquement avec votre consentement.',
          ],
        },
        {
          p: 'Personne, pas même nous, ne peut supprimer les transactions sur la blockchain.',
        },
      ],
    },
    {
      id: 'rights',
      title: '7. Vos droits',
      blocks: [
        {
          p: 'Selon votre lieu de résidence, vous avez le droit de :',
        },
        {
          list: [
            'accéder à vos données et en obtenir une copie ;',
            'rectifier des données inexactes ;',
            'effacer vos données ;',
            'recevoir vos données dans un format portable ;',
            'limiter certaines utilisations ou vous y opposer, y compris la prospection ;',
            'retirer votre consentement à tout moment, sans effet sur l’utilisation antérieure ;',
            'ne pas faire l’objet de décisions fondées exclusivement sur un traitement automatisé qui vous affectent de manière significative ;',
            'introduire une réclamation auprès d’une autorité de protection des données, par exemple {{supervisoryAuthority}} ou l’autorité de votre pays.',
          ],
        },
        {
          p: 'Vous pouvez gérer beaucoup de ces droits dans vos paramètres de confidentialité ou en écrivant à {{privacyEmail}}. Nous répondons sous un mois et pouvons vous demander de confirmer votre identité.',
        },
        {
          link: 'privacySettings',
          label: 'Ouvrir les paramètres de confidentialité',
        },
        { link: 'accountDelete', label: 'Supprimer votre compte' },
      ],
    },
    {
      id: 'children',
      title: '9. Enfants',
      blocks: [
        {
          p: 'Les comptes sont réservés aux personnes de {{minAge}} ans ou plus. Nous ne collectons pas sciemment de données personnelles d’enfants n’ayant pas l’âge autorisé par le service. Si vous pensez qu’un enfant nous a transmis des données, écrivez à {{privacyEmail}} et nous les supprimerons.',
        },
      ],
    },
    {
      id: 'security',
      title: '10. Sécurité',
      blocks: [
        {
          p: 'Nous protégeons les données par le chiffrement en transit, le hachage des mots de passe, le contrôle des accès et la surveillance. Aucun système n’est parfaitement sûr. Si une violation met vos droits en danger, nous vous en informerons ainsi que les autorités, comme la loi l’exige.',
        },
      ],
    },
    {
      id: 'automated',
      title: '11. Décisions automatisées',
      blocks: [
        {
          p: 'Nous utilisons des contrôles automatiques pour l’appariement, l’anti-triche, la prévention de la fraude et les restrictions par pays. Ils ne prennent pas de décisions produisant des effets juridiques ou similaires sans possibilité de révision humaine. Vous pouvez demander une révision à {{privacyEmail}}.',
        },
      ],
    },
    {
      id: 'california',
      title: '12. Avis pour les résidents de Californie',
      blocks: [
        {
          p: 'Selon le CCPA modifié par le CPRA : au cours des 12 derniers mois, nous avons collecté des identifiants, des informations commerciales, des données d’activité sur internet, une géolocalisation approximative et le contenu des messages, auprès de vous et de votre appareil, pour les finalités de la section 3. Nous les communiquons aux prestataires de la section 4 à des fins professionnelles.',
        },
        {
          p: 'Nous ne vendons pas d’informations personnelles et ne les partageons pas pour de la publicité comportementale intercontextuelle, et ne l’avons pas fait au cours des 12 derniers mois. Nous ne vendons ni ne partageons sciemment les données de consommateurs de moins de 16 ans. Nous respectons le signal Global Privacy Control (GPC) comme demande d’opposition.',
        },
        {
          p: 'Vous avez le droit de savoir, de supprimer, de corriger et de vous opposer, ainsi que de limiter l’utilisation des informations personnelles sensibles (nous ne les utilisons pas pour déduire des caractéristiques). Vous pouvez passer par un mandataire autorisé. Nous ne vous discriminerons pas pour l’exercice de vos droits. Envoyez vos demandes à {{privacyEmail}}.',
        },
      ],
    },
    {
      id: 'brazil',
      title: '13. Avis pour les utilisateurs au Brésil',
      blocks: [
        {
          p: 'Selon la LGPD, nous traitons vos données sur les bases légales de la section 3 (contrat, obligation légale, intérêt légitime et consentement). Vous disposez des droits de l’article 18 de la LGPD, notamment la confirmation du traitement, l’accès, la correction, l’anonymisation, la portabilité, la suppression, l’information sur les partages et la révocation du consentement. Notre contact protection des données (encarregado) est {{dpoContact}} ou {{privacyEmail}}. Vous pouvez aussi saisir l’ANPD.',
        },
      ],
    },
    {
      id: 'otherRegions',
      title: '14. Autres pays',
      blocks: [
        {
          p: 'Si vous vivez au Royaume-Uni, en Suisse, au Canada, en Australie, au Japon, en Corée du Sud, en Inde ou dans un autre pays doté de lois sur la vie privée, vous disposez de droits similaires selon votre loi locale. Nous appliquons les droits de cette politique à tous les utilisateurs dans la mesure du possible. Écrivez à {{privacyEmail}} pour toute demande.',
        },
      ],
    },
    {
      id: 'changes',
      title: '15. Modifications de cette politique',
      blocks: [
        {
          p: 'Nous mettons à jour cette politique lorsque nos services ou la loi changent. La version et la date de dernière mise à jour figurent en haut. Nous vous informerons à l’avance des changements importants.',
        },
      ],
    },
    {
      id: 'contact',
      title: '16. Contact',
      blocks: [
        {
          p: 'Questions et demandes relatives à la confidentialité : {{privacyEmail}}. Délégué à la protection des données : {{dpoContact}}. Adresse postale : {{legalName}}, {{address}}.',
        },
        {
          link: 'contact',
          label: 'Nous contacter',
        },
      ],
    },
  ],
};
