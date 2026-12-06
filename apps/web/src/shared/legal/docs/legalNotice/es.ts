import type { LegalDocContent } from '../../types';

export const legalNoticeEs: LegalDocContent = {
  title: 'Aviso Legal',
  summary:
    'Quién opera {{appName}} y cómo contactarnos. También se conoce como imprint.',
  sections: [
    {
      id: 'operator',
      title: '1. Prestador del servicio',
      blocks: [
        {
          list: [
            'Nombre: {{legalName}}',
            'Forma jurídica: {{legalForm}}',
            'Dirección: {{address}}',
            'Número de registro: {{registrationNumber}}',
            'Registro: {{register}}',
            'NIF o IVA: {{vatId}}',
            'Persona responsable: {{representative}}',
          ],
        },
      ],
    },
    {
      id: 'contact',
      title: '2. Contacto',
      blocks: [
        {
          list: [
            'Correo: {{email}}',
            'Notificaciones legales: {{legalEmail}}',
            'Preguntas de privacidad: {{privacyEmail}}',
            'Teléfono: {{phone}}',
            'Horario de soporte: {{workingHours}}',
          ],
        },
        {
          link: 'contact',
          label: 'Formulario de contacto',
        },
      ],
    },
    {
      id: 'representatives',
      title: '3. Contactos de protección de datos',
      blocks: [
        {
          list: [
            'Delegado de Protección de Datos: {{dpoContact}}',
            'Representante en la UE: {{euRepresentative}}',
            'Representante en el Reino Unido: {{ukRepresentative}}',
          ],
        },
        {
          link: 'privacy',
          label: 'Política de Privacidad',
        },
      ],
    },
    {
      id: 'disputes',
      title: '4. Disputas de consumo',
      blocks: [
        {
          p: 'Si tienes una reclamación, escríbenos primero a {{email}}. Actualmente no participamos en procedimientos de resolución de conflictos ante una junta arbitral de consumo. Conservas el derecho a acudir a los tribunales o a la autoridad de consumo de tu país.',
        },
      ],
    },
    {
      id: 'content',
      title: '5. Responsabilidad por contenidos y enlaces',
      blocks: [
        {
          p: 'Preparamos el contenido de este servicio con cuidado, pero no podemos garantizar que esté siempre completo y actualizado. Los jugadores son responsables de lo que publican. Si ves contenido ilegal, avísanos y actuaremos rápidamente.',
        },
        {
          p: 'Nuestras páginas contienen enlaces a otros sitios web. No somos responsables de su contenido. Si sabemos que una página enlazada es ilegal, retiramos el enlace.',
        },
      ],
    },
    {
      id: 'copyright',
      title: '6. Derechos de autor',
      blocks: [
        {
          p: 'Los juegos, textos, gráficos y código de {{appName}} están protegidos por derechos de autor. Los componentes de código abierto se usan bajo sus propias licencias.',
        },
        {
          link: 'terms',
          label: 'Condiciones del Servicio',
        },
      ],
    },
  ],
};
