import type { LegalDocContent } from '../../types';

export const refundsFr: LegalDocContent = {
  title: 'Politique de remboursement et de rétractation',
  summary:
    'Comment fonctionnent les remboursements des gemmes, passes, autres articles numériques et parrainages sur {{appName}}, et comment exercer votre droit légal de rétractation.',
  sections: [
    {
      id: 'overview',
      title: '1. Ce que couvre cette politique',
      blocks: [
        {
          p: 'Cette politique s’applique aux contenus numériques que vous nous achetez directement sur le web, comme la monnaie virtuelle (gemmes), les passes et les cosmétiques, ainsi qu’aux parrainages récurrents. Elle fait partie de nos Conditions d’utilisation. Les achats ne sont pas disponibles depuis certains pays et régions en raison de sanctions.',
        },
        {
          p: 'Rien dans cette politique ne limite les droits que vous donne le droit de la consommation de votre pays.',
        },
      ],
    },
    {
      id: 'withdrawal',
      title: '2. Votre droit de rétractation de 14 jours',
      blocks: [
        {
          p: 'Si vous êtes un consommateur dans l’UE, au Royaume-Uni ou dans un pays ayant une loi similaire, vous pouvez vous rétracter d’un achat en ligne dans un délai de 14 jours sans donner de motif. Les 14 jours commencent le jour de l’achat.',
        },
        {
          p: 'Les articles numériques sont livrés immédiatement sur votre compte. C’est pourquoi, au moment du paiement, nous vous demandons de confirmer deux choses avant de payer :',
        },
        {
          note: '« Je veux recevoir mon achat immédiatement. Je comprends que je perds mon droit de rétractation dès le début de la livraison. »',
        },
        {
          p: 'Les contenus numériques ne sont vendus qu’avec une livraison immédiate : vous devez donc donner cette confirmation pour acheter. Votre droit de rétractation prend fin lorsque l’article est livré sur votre compte.',
        },
        {
          p: 'Les parrainages récurrents ne fournissent pas de contenu numérique. Si vous annulez un parrainage dans les 14 jours suivant son début, nous le remboursons moins la part correspondant aux jours écoulés.',
        },
        {
          p: 'L’e-mail de confirmation de votre achat reprend cette confirmation et l’heure à laquelle vous l’avez donnée.',
        },
      ],
    },
    {
      id: 'howToWithdraw',
      title: '3. Comment vous rétracter',
      blocks: [
        {
          p: 'Envoyez-nous une déclaration claire par e-mail à {{email}}. Vous pouvez utiliser ce modèle, sans obligation :',
        },
        {
          note: 'À {{legalName}}, {{address}}, {{email}} : Je vous notifie par la présente ma rétractation du contrat portant sur le contenu ou service numérique suivant : [article], commandé le [date]. Nom : [votre nom]. E-mail du compte : [e-mail]. Numéro de commande : [numéro]. Date : [aujourd’hui].',
        },
        {
          p: 'Il suffit d’envoyer votre message avant la fin des 14 jours.',
        },
      ],
    },
    {
      id: 'unusedCurrency',
      title: '4. Monnaie virtuelle non utilisée',
      blocks: [
        {
          p: 'En plus de vos droits légaux, si vous n’avez rien dépensé de la monnaie virtuelle d’un achat, vous pouvez demander le remboursement de cet achat dans les {{refundDays}} jours qui suivent.',
        },
      ],
    },
    {
      id: 'faulty',
      title: '5. Articles non reçus ou défectueux',
      blocks: [
        {
          p: 'Si un article que vous avez payé n’arrive pas, ne fonctionne pas ou ne correspond pas à sa description, contactez-nous. Nous le livrerons à nouveau ou réglerons le problème. Si nous ne pouvons pas le faire dans un délai raisonnable, vous serez remboursé intégralement. C’est votre droit légal, indépendant du délai de 14 jours.',
        },
      ],
    },
    {
      id: 'otherCases',
      title: '6. Autres remboursements',
      blocks: [
        {
          p: 'Nous remboursons aussi dans les cas suivants :',
        },
        {
          list: [
            'vous avez été débité deux fois pour la même commande ;',
            'quelqu’un a fait un achat sur votre compte sans votre autorisation (prévenez-nous dès que vous le remarquez) ;',
            'nous annulons un événement payant ou fermons votre compte sans motif valable au titre des Conditions.',
          ],
        },
        {
          p: 'Dans les autres cas, nous pouvons refuser un remboursement, par exemple pour des articles déjà utilisés ou en cas de signes d’abus ou de fraude.',
        },
      ],
    },
    {
      id: 'subscriptions',
      title: '7. Annuler un parrainage',
      blocks: [
        {
          p: 'Les parrainages sont des paiements récurrents gérés via PayPal. Vous pouvez les annuler à tout moment depuis votre compte PayPal ou en nous écrivant. Ils cessent alors de se renouveler. L’annulation ne rembourse pas les paiements passés, sauf dans les cas prévus à la section 2 ou lorsque la loi l’exige.',
        },
      ],
    },
    {
      id: 'crypto',
      title: '8. Achats payés en ARC',
      blocks: [
        {
          p: 'Les paiements en ARC sont définitifs une fois confirmés sur la blockchain. Si un achat payé en ARC échoue ou n’est pas livré, nous livrerons l’article ou créditerons la valeur équivalente en gemmes, à notre choix. Un retour manuel d’ARC vers le portefeuille payeur peut être proposé au cas par cas. Les frais de réseau ne sont pas remboursés.',
        },
      ],
    },
    {
      id: 'appStores',
      title: '9. Achats dans les boutiques d’applications',
      blocks: [
        {
          p: 'Si vous avez acheté via l’Apple App Store ou Google Play, la boutique a traité le paiement et gère les remboursements selon ses propres règles. Merci de demander le remboursement à la boutique.',
        },
      ],
    },
    {
      id: 'howToRequest',
      title: '10. Comment demander un remboursement',
      blocks: [
        {
          p: 'Écrivez à {{email}} depuis l’adresse liée à votre compte. Indiquez votre numéro de commande, la date et le problème. Nous répondons dès que possible.',
        },
        {
          p: 'Notre équipe examine chaque demande et verse manuellement les remboursements acceptés sur le moyen de paiement d’origine sous 14 jours après acceptation. Lorsque nous remboursons un achat de monnaie ou d’objets virtuels, nous les retirons de votre compte.',
        },
        {
          p: 'Contactez-nous avant d’ouvrir une rétrofacturation ou un litige de paiement. Une rétrofacturation pour un achat déjà livré peut entraîner le retrait des articles de votre compte.',
        },
        {
          link: 'contact',
          label: 'Contacter l’assistance',
        },
      ],
    },
  ],
};
