import type { moderationDsaEn } from './en';

export const moderationDsaEs: typeof moderationDsaEn = {
  dsa: {
    title: 'Punto de contacto de la Ley de Servicios Digitales',
    metaDescription:
      'Cómo pueden contactar las autoridades y los usuarios con {{appName}} según la Ley de Servicios Digitales de la UE.',
    intro:
      'Esta página indica nuestro punto único de contacto según los artículos 11 y 12 de la Ley de Servicios Digitales de la UE (DSA).',
    authoritiesTitle: 'Para autoridades (art. 11)',
    authoritiesBody:
      'Las autoridades de los Estados miembros, la Comisión Europea y la Junta Europea de Servicios Digitales pueden contactarnos electrónicamente en la dirección siguiente.',
    usersTitle: 'Para usuarios (art. 12)',
    usersBody:
      'Los usuarios pueden escribirnos directamente a la dirección siguiente. No necesitas cuenta y una persona lee cada mensaje.',
    emailLabel: 'Correo',
    languagesLabel: 'Idiomas aceptados',
    responseLabel: 'Tiempo de respuesta habitual',
    providerLabel: 'Prestador del servicio',
    addressLabel: 'Dirección',
    representativeLabel: 'Representante legal en la UE (art. 13)',
    notProvided: '[aún no facilitado]',
    reportTitle: 'Denunciar contenido ilegal',
    reportBody:
      'Usa nuestro formulario de aviso para señalar contenido que consideres ilegal. Los jugadores con sesión iniciada también pueden denunciar jugadores y mensajes en la app.',
    reportCta: 'Abrir el formulario de aviso',
    decisionsTitle: 'Decisiones y apelaciones',
    decisionsBody:
      'Si restringimos tu cuenta o contenido, te enviamos una exposición de motivos. Puedes apelar en un plazo de seis meses en tu página Denuncias y decisiones, acudir a un órgano certificado de resolución extrajudicial de litigios o a los tribunales.',
    decisionsCta: 'Denuncias y decisiones',
  },
  notice: {
    title: 'Denunciar contenido ilegal',
    metaDescription:
      'Informa a {{appName}} sobre contenido que consideres ilegal. Revisamos cada aviso.',
    intro:
      'Usa este formulario para informarnos de contenido en {{appName}} que consideres ilegal (art. 16 DSA). Revisamos cada aviso y te comunicamos nuestra decisión.',
    inAppHint:
      '¿Has iniciado sesión? También puedes denunciar jugadores y mensajes desde el chat.',
    locationLabel: '¿Dónde está el contenido?',
    locationHint:
      'Pega la URL exacta o describe dónde encontrarlo (sala de juego, nombre del jugador, hora del mensaje).',
    reasonLabel: 'Tipo de contenido ilegal',
    reasonPlaceholder: 'Elige un tipo',
    explanationLabel: '¿Por qué es ilegal?',
    explanationHint:
      'Explica claramente por qué crees que este contenido es ilegal. Al menos 20 caracteres.',
    nameLabel: 'Tu nombre',
    emailLabel: 'Tu correo',
    contactHint:
      'Obligatorio, salvo en avisos sobre material de abuso sexual infantil. Solo lo usamos para gestionar este aviso.',
    authorityLabel:
      'Lo envío en nombre de una autoridad o de un alertador fiable',
    goodFaithLabel:
      'Confirmo de buena fe que la información y las alegaciones de este aviso son exactas y completas.',
    submit: 'Enviar aviso',
    submitting: 'Enviando...',
    successTitle: 'Aviso recibido',
    successBody:
      'Tu referencia es {{reference}}. Guárdala para consultar el estado de tu aviso abajo.',
    errors: {
      location: 'Indica dónde está el contenido.',
      reason: 'Elige el tipo de contenido ilegal.',
      explanation:
        'Explica por qué el contenido es ilegal (al menos 20 caracteres).',
      contact: 'Introduce tu nombre y un correo válido.',
      goodFaith: 'Confirma la declaración de buena fe.',
      rateLimited:
        'Demasiados avisos desde esta conexión. Inténtalo más tarde.',
      generic: 'No se pudo enviar el aviso. Inténtalo de nuevo.',
    },
    statusTitle: 'Consultar un aviso',
    statusLabel: 'Referencia',
    statusCta: 'Consultar estado',
    statusNotFound: 'No hay ningún aviso con esta referencia.',
    statusError: 'No se pudo consultar el estado. Inténtalo de nuevo.',
    statusResult: '{{outcome}}. Recibido el {{date}}.',
  },
};
