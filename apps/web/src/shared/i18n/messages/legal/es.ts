import type { LegalMessages } from './types';

export const es: LegalMessages = {
  nav: {
    terms: 'Términos',
    privacy: 'Privacidad',
    contact: 'Contacto',
  },
  licensesPage: {
    badge: 'Código abierto',
    title: 'Licencias de código abierto',
    intro:
      'La app web usa {{count}} paquetes de código abierto. Agradecemos a sus autores. Esta lista se genera a partir de nuestras dependencias en cada compilación.',
    fullText: 'Textos completos de licencias y avisos',
    summaryTitle: 'Licencias usadas',
    listTitle: 'Paquetes',
    empty: 'La lista de paquetes no está disponible en esta versión.',
    colPackage: 'Paquete',
    colVersion: 'Versión',
    colLicense: 'Licencia',
  },
  hub: {
    title: 'Documentos legales',
    intro:
      'Todos los documentos que se aplican cuando usas {{appName}}, con su versión actual y la fecha de la última actualización.',
    updated: 'Última actualización: {{date}}',
    version: 'Versión {{version}}',
    terms: 'Condiciones del Servicio',
    privacy: 'Política de Privacidad',
    cookies: 'Política de cookies',
    refunds: 'Política de Reembolsos y Desistimiento',
    legalNotice: 'Aviso Legal',
    accessibility: 'Declaración de Accesibilidad',
    licenses: 'Licencias de código abierto',
  },
  termsPrompt: {
    firstTitle: 'Revisa nuestras Condiciones',
    updatedTitle: 'Hemos actualizado nuestras Condiciones',
    body: 'Para seguir usando tu cuenta, lee y acepta las Condiciones del Servicio (actualizadas el {{date}}).',
    termsLink: 'Condiciones del Servicio',
    privacyLink: 'Política de Privacidad',
    checkbox: 'He leído y acepto las Condiciones del Servicio.',
    error: 'No se pudo guardar tu elección. Inténtalo de nuevo.',
    declineHint:
      'Si no las aceptas, puedes cerrar sesión y pedirnos que eliminemos tu cuenta.',
    signOut: 'Cerrar sesión',
    saving: 'Guardando...',
    accept: 'Aceptar y continuar',
  },
  docsUi: {
    badge: 'Legal',
    lastUpdated: 'Última actualización: {{date}}',
    version: 'Versión {{version}}',
    onThisPage: 'En esta página',
    notProvided: '[pendiente de indicar]',
  },
  privacy: {
    title: 'Política de Privacidad',
    lastUpdated: 'Última actualización: 16 de agosto de 2026',
    sections: {
      introduction: {
        title: '1. Introducción',
        content:
          '{{appName}} ("nosotros", "nos" o "nuestro") está comprometido a proteger su privacidad. Esta Política de Privacidad explica cómo recopilamos, usamos, divulgamos y protegemos su información cuando utiliza nuestro sitio web y aplicaciones móviles.',
      },
      dataCollection: {
        title: '2. Información que Recopilamos',
        intro: 'Podemos recopilar los siguientes tipos de información:',
        items: {
          account:
            'Información de la Cuenta: Nombre, dirección de correo electrónico, nombre de usuario y foto de perfil al registrarse',
          payment:
            'Información de Pago: Detalles del método de pago procesados de forma segura por nuestros proveedores de pago',
          usage:
            'Datos de Uso: Historial de juegos, preferencias y patrones de interacción',
          device:
            'Información del Dispositivo: Tipo de dispositivo, sistema operativo e identificadores únicos',
          communications:
            'Comunicaciones: Mensajes enviados a través de nuestras funciones de chat en el juego',
        },
      },
      dataUsage: {
        title: '3. Cómo Usamos Su Información',
        intro:
          'Usamos la información recopilada para los siguientes propósitos:',
        items: [
          'Proporcionar, mantener y mejorar nuestros servicios de juegos',
          'Procesar transacciones y enviar notificaciones relacionadas',
          'Personalizar su experiencia de juego',
          'Comunicarnos con usted sobre actualizaciones, promociones y soporte',
          'Detectar y prevenir fraudes, abusos y problemas de seguridad',
          'Cumplir con obligaciones legales',
        ],
      },
      dataSharing: {
        title: '4. Compartir y Divulgación de Datos',
        intro:
          'No vendemos su información personal. Podemos compartir sus datos con:',
        items: {
          serviceProviders:
            'Proveedores de Servicios: Terceros que ayudan a operar nuestra plataforma (procesadores de pago, proveedores de alojamiento)',
          legal:
            'Requisitos Legales: Cuando lo exija la ley o para proteger nuestros derechos',
          businessTransfers:
            'Transferencias Comerciales: En conexión con una fusión, adquisición o venta de activos',
        },
      },
      dataSecurity: {
        title: '5. Seguridad de los Datos',
        content:
          'Implementamos medidas técnicas y organizativas apropiadas para proteger su información personal, incluyendo cifrado, servidores seguros y controles de acceso. Sin embargo, ningún método de transmisión por Internet es 100% seguro.',
      },
      dataRetention: {
        title: '6. Retención de Datos',
        content:
          'Retenemos su información personal durante el tiempo necesario para proporcionar nuestros servicios y cumplir los propósitos descritos en esta política. Puede solicitar la eliminación de su cuenta y datos asociados en cualquier momento.',
      },
      userRights: {
        title: '7. Sus Derechos',
        intro: 'Tiene los siguientes derechos respecto a sus datos personales:',
        items: {
          access: 'Acceso: Solicitar una copia de sus datos personales',
          correction: 'Corrección: Solicitar la corrección de datos inexactos',
          deletion: 'Eliminación: Solicitar la eliminación de sus datos',
          portability:
            'Portability: Solicitar la transferencia de sus datos a otro servicio',
          objection:
            'Objeción: Oponerse a ciertas actividades de procesamiento',
        },
        contact:
          'Para ejercer estos derechos, contáctenos a través de nuestra página de soporte.',
      },
      cookies: {
        title: '8. Cookies y Rastreo',
        content:
          'Usamos cookies estrictamente necesarias y almacenamiento similar para prestar el servicio: inicio de sesión, seguridad, juego como invitado, partidas guardadas, idioma y tema. El almacenamiento opcional de preferencias y analítica, y nuestro proveedor de analítica (PostHog, Plausible o Vercel Web Analytics), solo se usan con tu consentimiento cuando la ley lo exige, y nunca para publicidad. Respetamos las señales Global Privacy Control como una exclusión de la analítica y de cualquier venta o cesión de datos personales. La Política de cookies enumera cada cookie y elemento de almacenamiento con su finalidad, categoría, duración y proveedor, y puedes cambiar tu elección en cualquier momento desde "Configuración de cookies" en el pie de página.',
        policyLink: 'Leer la Política de cookies',
        settingsButton: 'Configuración de cookies',
      },
      children: {
        title: '9. Privacidad de los Niños',
        content:
          'Nuestros servicios están destinados a usuarios de 18 años o más. No recopilamos intencionalmente información personal de niños menores de 18 años. Si descubrimos que hemos recopilado dichos datos, los eliminaremos de inmediato.',
      },
      internationalTransfers: {
        title: '10. Transferencias Internacionales de Datos',
        content:
          'Su información puede ser transferida y procesada en países fuera de su residencia. Nos aseguramos de que existan salvaguardas apropiadas para dichas transferencias.',
      },
      policyChanges: {
        title: '11. Cambios a Esta Política',
        content:
          'Podemos actualizar esta Política de Privacidad de vez en cuando. Le notificaremos de cambios significativos publicando la nueva política en esta página y actualizando la fecha de "Última actualización".',
      },
      contact: {
        title: '12. Contáctenos',
        content:
          'Si tiene preguntas o inquietudes sobre esta Política de Privacidad, contáctenos a través de nuestra página de soporte o envíenos un correo a {{email}}.',
      },
    },
  },
  contact: {
    title: 'Contáctenos',
    tagline:
      '¿Tiene preguntas, comentarios o necesita soporte? Estamos aquí para ayudar.',
    sections: {
      getInTouch: {
        title: 'Póngase en Contacto',
        email: 'Correo Electrónico',
        workingHours: 'Horario de Atención',
        responseTime: 'Tiempo de Respuesta',
        responseValue: 'Hasta 2 días hábiles',
      },
      hero: {
        eyebrow: 'Soporte de jugadores',
        title: 'Estamos en el mismo equipo.',
        tagline:
          'Lánzanos una pregunta, reporta un bug o cuéntanos una idea - leemos cada mensaje y todo el equipo juega los juegos que enviamos.',
        languages: '{{count}} idiomas',
      },
      stats: {
        matchesPlayed: 'Partidas jugadas',
        languagesSupported: 'Idiomas soportados',
        languagesSupportedValue: '5',
      },
      channels: {
        discord: {
          title: 'Discord',
          sub: 'Chat en vivo · {{count}} miembros',
          memberCount: '',
        },
        x: { title: '@_arcadeum_', sub: 'DMs abiertos' },
        twitter: { title: '@_arcadeum_', sub: 'DMs abiertos' },
        instagram: { title: 'Instagram', sub: 'Novedades y capturas' },
        telegram: { title: 'Telegram', sub: 't.me/arcadeum' },
        github: {
          title: 'GitHub Issues',
          sub: 'Bugs y solicitudes de funciones',
        },
      },
      form: {
        title: 'Envía un mensaje al equipo',
        subtitle: 'Mensaje directo',
        repliesNote: 'Las respuestas llegarán a tu email',
        nameLabel: 'Su Nombre',
        namePlaceholder: 'Ingrese su nombre',
        emailLabel: 'Dirección de Correo',
        emailPlaceholder: 'Ingrese su correo',
        subjectLabel: 'Asunto',
        subjectPlaceholder: '¿De qué se trata?',
        messageLabel: 'Mensaje',
        messagePlaceholder: 'Cuéntenos cómo podemos ayudar...',
        name: 'Tu nombre',
        email: 'Email',
        subject: 'Asunto',
        message: 'Mensaje',
        privacy: 'Privado - nunca compartimos tu email.',
        submit: 'Lanzar mensaje',
        submitting: 'Enviando…',
        successTitle: 'Mensaje enviado.',
        successBody:
          'Gracias por escribirnos. Intentamos responder en un plazo de 2 días hábiles al correo que indicaste.',
        sendAnother: 'Enviar otro',
        openMail: 'Abrir en tu app de correo',
        errorTitle: 'No pudimos enviar tu mensaje',
        errorBody:
          'Algo salió mal de nuestro lado. Puedes intentarlo de nuevo o abrir tu app de correo para enviarlo directamente.',
        tryAgain: 'Intentar de nuevo',
        success:
          '✓ ¡Gracias! Su mensaje ha sido enviado. Nos pondremos en contacto pronto.',
      },
      side: {
        responseTime: 'Tiempo de respuesta habitual',
        responseTimeValue: 'Hasta 2 días hábiles',
        workingHours: 'Horario de trabajo',
        devsLabel: 'Para desarrolladores',
        devsTitle: 'Bugs e integración',
        devsBody:
          'Los errores reproducibles, los problemas de API y las preguntas sobre el SDK se gestionan en GitHub.',
        openIssue: 'Abrir un issue',
        press: 'Prensa y partnerships',
        pressBody: 'Para medios, creadores y estudios partner.',
      },
      common: {
        questionsLabel: 'Preguntas comunes',
      },
      tips: {
        label: 'Respuestas más rápidas',
        title: 'Ayúdanos a responderte antes',
        orderId:
          'Incluye el ID de pedido para reembolsos o pagos - encontramos el recibo al instante.',
        bugs: 'Para bugs: pasos para reproducir, navegador y dispositivo. Cuanto más concreto, mejor.',
        screenshots:
          'Las capturas son bienvenidas - pégalas directamente en el campo del mensaje, sin adjuntar.',
        account:
          'Para problemas de acceso o cuenta - añade el email con el que te registraste para que podamos localizarla.',
        urgent:
          "¿Es urgente? Añade 'urgent' al asunto para que podamos darle prioridad.",
        language:
          'Escribe en el idioma que prefieras - respondemos en EN, RU, ES, FR, BY.',
        footer:
          'Cada mensaje lo lee una persona del equipo - sin chatbots, sin respuestas automáticas.',
      },
      faq: {
        title: 'Quizá ya lo hayamos contestado',
        browse: 'Ir al centro de ayuda',
        refund: {
          question: '¿Puedo obtener un reembolso?',
          answer:
            'Los reembolsos dependen del artículo y de la ley de consumo de tu país. Escribe a {{email}} con tu número de pedido y revisaremos tu solicitud.',
        },
        password: {
          question: '¿Cómo restablezco mi contraseña?',
          answer:
            'Usa el enlace "Olvidé mi contraseña" en la pantalla de inicio de sesión. El correo de restablecimiento llega en aproximadamente un minuto - revisa el spam si no aparece. Si tu email cambió, contacta a soporte.',
        },
        deleteAccount: {
          question: '¿Cómo elimino mi cuenta?',
          answer:
            'Escribe a {{email}} desde la dirección vinculada a tu cuenta y pide que la eliminemos. La eliminación es permanente y borra tu perfil, estadísticas, lista de amigos e historial de partidas, salvo los registros que la ley nos obliga a conservar (por ejemplo, los registros de pago).',
        },
        multiplayerLag: {
          question: '¿Por qué tengo lag en multijugador?',
          answer:
            'El retraso suele deberse a la conexión de red. Prueba una conexión por cable o una Wi-Fi más estable, cierra otras apps que usen internet y recarga el juego. Si continúa, escríbenos indicando tu navegador, dispositivo y ubicación aproximada.',
        },
        reportPlayer: {
          question: '¿Cómo reporto a otro jugador?',
          answer:
            'Escribe a {{email}} con el nombre del jugador, qué pasó y cuándo. Las capturas de pantalla ayudan. También puedes bloquear a un jugador y gestionar los jugadores bloqueados en Ajustes.',
        },
      },
    },
  },
};

export const legalMessagesEs = es;
