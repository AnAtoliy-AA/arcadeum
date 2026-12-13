import type { CookieConsentI18n, CookiePolicyI18n } from './en';

export const cookieConsentEs: CookieConsentI18n = {
  banner: {
    ariaLabel: 'Consentimiento de cookies',
    title: 'Tus opciones de privacidad',
    description:
      'Usamos cookies estrictamente necesarias para que Arcadeum funcione. Con tu permiso, también usamos cookies opcionales y almacenamiento similar para recordar tus preferencias y medir cómo se usa el sitio. Puedes cambiar tu elección en cualquier momento desde "Configuración de cookies" en el pie de página.',
    descriptionOptOut:
      'Usamos cookies estrictamente necesarias para que Arcadeum funcione y analítica respetuosa con la privacidad para mejorarlo. Puedes desactivar la analítica ahora o en cualquier momento desde "Configuración de cookies" en el pie de página.',
    gpcNotice:
      'Tu navegador envió una señal Global Privacy Control. La tratamos como una exclusión de la analítica y de cualquier venta o cesión de tus datos.',
    acceptAll: 'Aceptar todo',
    rejectAll: 'Rechazar todo',
    customize: 'Personalizar',
    policyLink: 'Política de cookies',
  },
  dialog: {
    title: 'Configuración de cookies',
    intro:
      'Elige qué cookies y almacenamiento opcionales podemos usar. Los elementos estrictamente necesarios siempre están activos porque el sitio no funciona sin ellos.',
    save: 'Guardar elección',
    acceptAll: 'Aceptar todo',
    rejectAll: 'Rechazar todo',
    close: 'Cerrar',
    alwaysOn: 'Siempre activo',
    on: 'SÍ',
    off: 'NO',
    gpcLocked: 'Desactivado por tu señal Global Privacy Control.',
    lastSaved: 'Guardado: {{date}}',
    policyLink: 'Ver todas las cookies en la Política de cookies',
  },
  categories: {
    necessary: {
      title: 'Estrictamente necesarias',
      description:
        'Inicio de sesión, seguridad, juego como invitado, partidas guardadas, idioma y tema, y recordar esta elección.',
    },
    preferences: {
      title: 'Preferencias',
      description:
        'Recuerdan el diseño y la visualización, los avisos cerrados y los tutoriales vistos. Si las rechazas, se borran al final de cada visita.',
    },
    analytics: {
      title: 'Analítica',
      description:
        'Nos ayudan a entender qué juegos y páginas se usan para mejorarlos. Incluye PostHog, Plausible, Vercel Web Analytics y Speed Insights, según la configuración.',
    },
    marketing: {
      title: 'Marketing',
      description:
        'Etiquetas publicitarias o de redes sociales que miden campañas o personalizan anuncios. Arcadeum no usa ninguna hoy y te preguntará antes de añadirlas.',
    },
  },
  footerLink: 'Configuración de cookies',
  table: {
    caption: 'Cookies y almacenamiento que usamos',
    name: 'Nombre',
    purpose: 'Finalidad',
    category: 'Categoría',
    type: 'Tipo',
    duration: 'Duración',
    party: 'Origen',
    provider: 'Proveedor',
    first: 'Propia',
    third: 'De terceros',
    session: 'Sesión',
    persistent: 'Hasta que la borres',
    days: '{{count}} días',
    minutes: '{{count}} minutos',
    conditional: 'Solo cuando este proveedor de analítica está activado.',
    noMarketing: 'Actualmente no hay cookies ni etiquetas de marketing.',
    manage: 'Cambiar la configuración de cookies',
    kinds: {
      cookie: 'Cookie',
      localStorage: 'Almacenamiento local',
      sessionStorage: 'Almacenamiento de sesión',
      cacheStorage: 'Almacenamiento en caché',
      none: 'Nada almacenado (sin cookies)',
    },
  },
  inventory: {
    consent:
      'Guarda tus elecciones de cookies, su versión y cuándo las hiciste.',
    privacySignals:
      'Recuerda tu país y tu señal Global Privacy Control durante la visita para aplicar las reglas correctas.',
    authAccess:
      'Mantiene tu sesión iniciada de forma segura (cifrada, HTTP-only).',
    authRefresh:
      'Renueva tu sesión sin pedir la contraseña (cifrada, HTTP-only).',
    sessionTokens: 'Mantiene tu sesión sincronizada entre pestañas.',
    sessionTab:
      'Coordina el inicio de sesión entre pestañas y protege el acceso con redes sociales.',
    guestId:
      'Te permite jugar como invitado y conservar tu progreso sin cuenta.',
    guestIdStorage: 'Copia en el navegador de tu identificador de invitado.',
    languageTheme: 'Recuerda el idioma y el tema que elegiste.',
    settings: 'Recuerda los ajustes de sonido, música, accesibilidad y tema.',
    gameProgress:
      'Guarda tu progreso, puntuaciones, rachas y resultados de problemas en este dispositivo.',
    paymentNote:
      'Conserva la nota que escribiste mientras se completa un pago.',
    offlineGames: 'Almacena los juegos descargados para jugar sin conexión.',
    plausibleOptOut:
      'Indica a Plausible que no cuente tus visitas tras rechazar la analítica.',
    dismissedNotices: 'Recuerda los anuncios que cerraste.',
    dismissedNoticesStorage:
      'Recuerda avisos cerrados, tutoriales vistos y el último nivel visto.',
    uiLayout: 'Recuerda la posición del chat, del reproductor y de la mascota.',
    chessDisplay:
      'Recuerda tu tablero, piezas, sonidos y coordenadas de ajedrez.',
    attribution:
      'Registra qué campaña o enlace de invitación te trajo, para medir nuestra difusión.',
    posthogCookie:
      'Analítica de PostHog: un identificador aleatorio para contar visitas y sesiones.',
    posthogStorage: 'Analítica de PostHog: datos de sesión y configuración.',
    plausible:
      'Estadísticas agregadas de páginas vistas sin cookies. No se guarda ningún identificador.',
    vercelAnalytics:
      'Estadísticas agregadas de visitas y rendimiento de nuestro alojamiento, sin cookies.',
  },
};

export const cookiePolicyEs: CookiePolicyI18n = {
  title: 'Política de cookies',
  lastUpdated: 'Última actualización: 29 de noviembre de 2026',
  badge: 'Confianza y transparencia',
  intro:
    'Cómo usa Arcadeum las cookies y el almacenamiento similar, para qué, durante cuánto tiempo y cómo mantienes el control.',
  tocTitle: 'En esta página',
  links: {
    terms: 'Términos del servicio',
    privacy: 'Política de privacidad',
    contact: 'Contactar con soporte',
  },
  sections: {
    whatAreCookies: {
      title: '¿Qué son las cookies?',
      content:
        'Las cookies son pequeños archivos de texto que un sitio guarda en tu navegador. Tecnologías similares como el almacenamiento local, el de sesión y la caché funcionan igual. Esta política las cubre todas.',
    },
    howWeUse: {
      title: 'Cómo las usamos',
      intro: 'Todo lo que guardamos pertenece a una de cuatro categorías:',
      items: [
        'Estrictamente necesarias: inicio de sesión, seguridad, juego como invitado, partidas guardadas, idioma y tema, y tu elección de cookies. Siempre activas.',
        'Preferencias: diseño y visualización, avisos cerrados y tutoriales vistos. Opcionales.',
        'Analítica: medir cómo se usa el sitio para mejorarlo. Opcionales.',
        'Marketing: etiquetas publicitarias o de redes sociales. Hoy no usamos ninguna.',
      ],
    },
    yourChoice: {
      title: 'Tu elección',
      content:
        'En tu primera visita, un banner te permite aceptar todo, rechazar todo o personalizar las categorías, con la misma visibilidad. En la UE, el EEE, el Reino Unido, Suiza, Brasil y otras regiones que exigen consentimiento previo (y siempre que no podamos saber tu región), no se ejecuta nada opcional hasta que aceptes. En otros lugares, la analítica respetuosa con la privacidad puede funcionar hasta que te opongas.',
    },
    gpc: {
      title: 'Global Privacy Control',
      content:
        'Si tu navegador envía una señal Global Privacy Control (GPC), la tratamos como una exclusión de la analítica y de cualquier venta o cesión de datos personales, como exigen las leyes de California y de otros estados de EE. UU. No vendemos tus datos personales.',
    },
    thirdParty: {
      title: 'Servicios de terceros',
      content:
        'Según la configuración usamos un proveedor de analítica: PostHog (nube de la UE por defecto, usa cookies), Plausible (sin cookies) o Vercel Web Analytics y Speed Insights (sin cookies). Todos esperan tu consentimiento de analítica. No usamos píxeles de seguimiento publicitarios ni de redes sociales.',
    },
    managing: {
      title: 'Cambiar de opinión',
      content:
        'Usa "Configuración de cookies" en el pie de página o el botón de abajo en cualquier momento. Cuando rechazas una categoría, borramos sus cookies y su almacenamiento. También puedes borrar las cookies en tu navegador; las estrictamente necesarias se volverán a crear cuando hagan falta.',
    },
    contact: {
      title: '¿Preguntas?',
      content:
        'Si tienes preguntas sobre las cookies o tu privacidad, contáctanos a través de la página de soporte.',
    },
  },
};
