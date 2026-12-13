import type { LegalDocContent } from '../../types';

export const legalNoticeFr: LegalDocContent = {
  title: 'Mentions légales',
  summary: 'Qui exploite {{appName}} et comment nous joindre.',
  sections: [
    {
      id: 'operator',
      title: '1. Éditeur du service',
      blocks: [
        {
          list: [
            'Nom : {{legalName}}',
            'Forme juridique : {{legalForm}}',
            'Adresse : {{address}}',
            'Numéro d’immatriculation : {{registrationNumber}}',
            'Registre : {{register}}',
            'TVA ou identifiant fiscal : {{vatId}}',
            'Responsable de la publication : {{representative}}',
          ],
        },
      ],
    },
    {
      id: 'contact',
      title: '2. Contact',
      blocks: [
        {
          list: [
            'E-mail : {{email}}',
            'Notifications juridiques : {{legalEmail}}',
            'Questions de confidentialité : {{privacyEmail}}',
            'Téléphone : {{phone}}',
            'Horaires du support : {{workingHours}}',
          ],
        },
        {
          link: 'contact',
          label: 'Formulaire de contact',
        },
      ],
    },
    {
      id: 'representatives',
      title: '3. Contacts protection des données',
      blocks: [
        {
          list: [
            'Délégué à la protection des données : {{dpoContact}}',
            'Représentant dans l’UE : {{euRepresentative}}',
            'Représentant au Royaume-Uni : {{ukRepresentative}}',
          ],
        },
        {
          link: 'privacy',
          label: 'Politique de confidentialité',
        },
      ],
    },
    {
      id: 'disputes',
      title: '4. Litiges de consommation',
      blocks: [
        {
          p: 'En cas de réclamation, contactez-nous d’abord à {{email}}. Nous ne participons pas actuellement à une procédure de médiation de la consommation. Vous conservez le droit de saisir les tribunaux ou l’autorité de protection des consommateurs de votre pays.',
        },
      ],
    },
    {
      id: 'content',
      title: '5. Responsabilité du contenu et des liens',
      blocks: [
        {
          p: 'Nous préparons le contenu de ce service avec soin, mais ne pouvons garantir qu’il soit toujours complet et à jour. Les joueurs sont responsables de ce qu’ils publient. Si vous voyez un contenu illicite, signalez-le-nous et nous agirons rapidement.',
        },
        {
          p: 'Nos pages contiennent des liens vers d’autres sites. Nous ne sommes pas responsables de leur contenu. Si nous apprenons qu’une page liée est illicite, nous retirons le lien.',
        },
      ],
    },
    {
      id: 'copyright',
      title: '6. Droits d’auteur',
      blocks: [
        {
          p: 'Les jeux, textes, graphismes et le code de {{appName}} sont protégés par le droit d’auteur. Les composants open source sont utilisés sous leurs propres licences.',
        },
        {
          link: 'terms',
          label: 'Conditions d’utilisation',
        },
      ],
    },
  ],
};
