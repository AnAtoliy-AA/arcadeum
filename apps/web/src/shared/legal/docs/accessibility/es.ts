import type { LegalDocContent } from '../../types';

export const accessibilityEs: LegalDocContent = {
  title: 'Declaración de Accesibilidad',
  summary:
    'Queremos que todo el mundo pueda jugar a {{appName}}. Esta declaración explica lo accesible que es hoy el servicio, qué no funciona bien todavía y cómo informarnos de problemas.',
  sections: [
    {
      id: 'commitment',
      title: '1. Nuestro compromiso',
      blocks: [
        {
          p: 'Nuestro objetivo es cumplir las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.1 nivel AA, el estándar que usan la Ley Europea de Accesibilidad y la norma EN 301 549. Esta declaración cubre el sitio web y la app web de {{appName}}.',
        },
      ],
    },
    {
      id: 'status',
      title: '2. Estado de conformidad',
      blocks: [
        {
          p: 'El servicio es parcialmente conforme con WCAG 2.1 AA. Esto significa que la mayoría de las páginas cumplen el estándar, pero algunas partes todavía no. Se indican a continuación.',
        },
      ],
    },
    {
      id: 'features',
      title: '3. Lo que hacemos',
      blocks: [
        {
          list: [
            'Las páginas usan encabezados, regiones y etiquetas semánticas para que los lectores de pantalla puedan recorrerlas.',
            'La mayoría de los controles funcionan con teclado y muestran un indicador de foco visible.',
            'Los ajustes ofrecen paletas para daltonismo (deuteranopía, protanopía, tritanopía), un modo de alto contraste para los tableros y temas claro y oscuro.',
            'Las animaciones respetan el ajuste "reducir movimiento" de tu dispositivo cuando es posible.',
            'El diseño se adapta a móviles, tabletas y ordenadores.',
            'En cada cambio de código se ejecutan pruebas automáticas de accesibilidad (axe) en las páginas principales.',
          ],
        },
      ],
    },
    {
      id: 'limitations',
      title: '4. Limitaciones conocidas',
      blocks: [
        {
          list: [
            'Tableros de juego: algunos juegos son difíciles o imposibles de jugar solo con lector de pantalla o teclado, y algunas jugadas requieren arrastrar y soltar. No todos los tableros describen su estado con texto.',
            'Límites de tiempo: algunos juegos en tiempo real y multijugador tienen temporizadores de turno que no se pueden desactivar, porque otros jugadores están esperando.',
            'Actualizaciones en directo: el chat y los eventos del juego se actualizan en tiempo real y no siempre se anuncian a los lectores de pantalla.',
            'Contraste de color: algunos temas decorativos y piezas pueden no alcanzar el contraste requerido. Usa las opciones predeterminadas o de alto contraste para obtener el mejor resultado.',
            'Contenido de terceros: las páginas de pago (por ejemplo PayPal), las carteras cripto y los vídeos integrados los proporcionan otras empresas, y no podemos controlar por completo su accesibilidad.',
          ],
        },
        {
          p: 'Estamos trabajando en estos problemas y actualizaremos esta declaración cuando se resuelvan.',
        },
      ],
    },
    {
      id: 'compatibility',
      title: '5. Compatibilidad',
      blocks: [
        {
          p: 'El servicio está diseñado para funcionar con las versiones actuales de Chrome, Edge, Firefox y Safari en ordenador y móvil, con lectores de pantalla como NVDA, JAWS, VoiceOver y TalkBack. Puede no funcionar bien en navegadores antiguos.',
        },
      ],
    },
    {
      id: 'feedback',
      title: '6. Comentarios y ayuda',
      blocks: [
        {
          p: 'Si tienes problemas para usar alguna parte del servicio o necesitas contenido en otro formato, escribe a {{email}}. Indica la página, lo que intentabas hacer y el dispositivo o tecnología de apoyo que usas. Intentamos responder en un plazo de 5 días hábiles.',
        },
        {
          link: 'contact',
          label: 'Contactar',
        },
      ],
    },
    {
      id: 'enforcement',
      title: '7. Si no estás satisfecho',
      blocks: [
        {
          p: 'Si nuestra respuesta no resuelve el problema, puedes acudir a la autoridad responsable de accesibilidad o de consumo de tu país.',
        },
      ],
    },
    {
      id: 'assessment',
      title: '8. Cómo preparamos esta declaración',
      blocks: [
        {
          p: 'Esta declaración se basa en nuestra propia evaluación: pruebas automáticas y revisiones manuales con teclado y lectores de pantalla. La última revisión corresponde a la fecha que aparece al principio de esta página.',
        },
      ],
    },
  ],
};
