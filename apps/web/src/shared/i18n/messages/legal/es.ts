import type { LegalMessages } from './types';

export const es: LegalMessages = {
  nav: {
    terms: 'Términos',
    privacy: 'Privacidad',
    contact: 'Contacto',
  },
  terms: {
    title: 'Términos y Condiciones',
    lastUpdated: 'Última actualización: 16 de agosto de 2026',
    sections: {
      agreement: {
        title: '1. Aceptación de los Términos',
        content:
          'Al acceder o utilizar {{appName}}, acepta estar sujeto a estos Términos y Condiciones. Si no está de acuerdo con estos términos, por favor no utilice nuestros servicios.',
      },
      companyInfo: {
        title: '2. Información de la Empresa',
        companyName: 'Nombre de la Empresa:',
        legalName: 'Razón Social:',
        idCode: 'Código de Identificación:',
        contactEmail: 'Correo de Contacto:',
        workingHours: 'Horario de Atención:',
      },
      services: {
        title: '3. Descripción de los Servicios',
        intro:
          '{{appName}} proporciona una plataforma de juegos multijugador en línea que ofrece juegos de cartas de entretenimiento. Nuestros servicios incluyen:',
        items: [
          'Acceso a juegos de cartas multijugador a través de aplicaciones web y móviles',
          'Moneda virtual y funciones premium en el juego',
          'Creación y gestión de salas de juego',
          'Experiencia de juego multijugador en tiempo real',
        ],
      },
      accounts: {
        title: '4. Cuentas de Usuario y Elegibilidad',
        intro:
          'Para usar ciertas funciones de {{appName}}, debe registrarse para obtener una cuenta. Al registrarse, confirma que tiene al menos 18 años de edad (o la mayoría de edad legal en su jurisdicción) y acepta:',
        items: [
          'Confirmar que tiene al menos 18 años de edad o más',
          'Proporcionar información de registro precisa y completa',
          'Mantener la seguridad de las credenciales de su cuenta',
          'Ser responsable de todas las actividades bajo su cuenta',
          'Notificarnos inmediatamente de cualquier acceso no autorizado',
        ],
      },
      delivery: {
        title: '5. Productos Digitales y Entrega',
        content:
          'Todos los productos ofrecidos en {{appName}} son servicios digitales entregados electrónicamente. Tras el pago exitoso, el acceso al contenido comprado se otorga inmediatamente. Los productos digitales incluyen moneda virtual, suscripciones premium y funciones en la aplicación.',
      },
      payment: {
        title: '6. Términos de Pago',
        content:
          'Los pagos se procesan de forma segura a través de nuestros proveedores de pago autorizados. Todos los precios se muestran en la moneda aplicable al momento del pago. Al realizar una compra, nos autoriza a cobrar a su método de pago seleccionado.',
      },
      refund: {
        title: '7. Política de Reembolso',
        intro:
          'Debido a la naturaleza digital de nuestros productos, los reembolsos se manejan de la siguiente manera:',
        items: {
          virtualCurrency:
            'Moneda virtual no utilizada: Elegible para reembolso dentro de los 14 días posteriores a la compra',
          subscriptions:
            'Suscripciones: Reembolsables dentro de las 48 horas si no se utilizaron funciones premium',
          technicalIssues:
            'Problemas técnicos: Reembolso completo si no podemos resolver el problema',
          processingTime:
            'Tiempo de procesamiento: Los reembolsos se procesan en 5-10 días hábiles',
        },
        contact:
          'Para solicitar un reembolso, contáctenos a través de nuestra página de soporte.',
      },
      acceptableUse: {
        title: '8. Uso Aceptable y Juego Limpio',
        intro: 'Usted acepta no:',
        items: [
          'Usar el servicio para cualquier propósito ilegal',
          'Acosar, abusar o dañar a otros usuarios',
          'Intentar explotar, hackear o interrumpir el servicio',
          'Crear múltiples cuentas para abusar de promociones o farmear monedas',
          'Usar herramientas automatizadas, scripts o bots',
          'Realizar traspaso intencional de fichas (chip dumping), amaño de partidas o derrotas deliberadas para transferir monedas o rango',
          'Confabularse con otros jugadores para manipular partidas, botes, torneos o clasificaciones',
        ],
      },
      intellectualProperty: {
        title: '9. Propiedad Intelectual',
        content:
          'Todo el contenido, marcas registradas y propiedad intelectual en {{appName}} son propiedad nuestra o de nuestros licenciantes. No puede copiar, modificar o distribuir nuestro contenido sin consentimiento previo por escrito.',
      },
      liability: {
        title: '10. Limitación de Responsabilidad',
        content:
          '{{appName}} se proporciona "tal cual" sin garantías de ningún tipo. No somos responsables de ningún daño indirecto, incidental o consecuente que surja del uso del servicio.',
      },
      crypto: {
        title: '11. Criptomonedas y Activos Digitales',
        content:
          'Los tokens ARCADEUM y los puntos virtuales son activos de utilidad destinados exclusivamente para el entretenimiento dentro de nuestra plataforma de juegos basados en habilidades. No tienen valor monetario inherente fuera de la plataforma. Los usuarios son los únicos responsables del cumplimiento de las obligaciones fiscales y regulatorias de criptomonedas en su localidad. Arcadeum Games no garantiza el valor de ningún activo digital y los usuarios no deben tratarlos como inversiones.',
      },
      arcPayments: {
        title: '12. Pagos con Tokens ARC',
        content:
          'Arcadeum Games acepta tokens ARCADEUM (ARC) en la blockchain Solana como pago por bienes y servicios virtuales. Al usar pagos con ARC, usted reconoce y acepta lo siguiente:',
        items: [
          'Los precios de los tokens ARC se calculan dinámicamente en base al tipo de cambio actual en USD y pueden fluctuar según las condiciones del mercado.',
          'El porcentaje de descuento aplicado a los pagos con ARC es establecido por Arcadeum Games y puede ser modificado en cualquier momento sin previo aviso.',
          'Todas las transacciones ARC son irreversibles una vez confirmadas en la blockchain Solana. Arcadeum Games no puede revertir, reembolsar o cancelar pagos ARC confirmados.',
          'Usted es el único responsable de verificar la exactitud de la dirección de la billetera del destinatario y el monto de la transacción antes de enviar tokens ARC.',
          'Arcadeum Games no es responsable de los fondos enviados a direcciones incorrectas o perdidos debido a errores de billetera.',
          'La dirección de la billetera del tesoro para pagos ARC se muestra durante el pago. Siempre verifique que esta dirección coincida con la que se muestra en el sitio oficial de Arcadeum Games.',
          'Los tokens ARC utilizados para pagos se convierten en moneda virtual de la plataforma (gems) al tipo de cambio actual. Las gems convertidas no tienen valor en efectivo y no pueden convertirse de nuevo a ARC o a cualquier moneda fiduciaria.',
          'Los usuarios son responsables de todas las tarifas de red (gas) asociadas con las transacciones ARC.',
          'Arcadeum Games se reserva el derecho de suspender o desactivar los pagos ARC en cualquier momento por mantenimiento, seguridad o razones regulatorias.',
        ],
      },
      noCashout: {
        title: '13. Sin Retiro de Efectivo',
        content:
          'Los tokens ARC, gems, monedas y todas las demás monedas virtuales y artículos de la plataforma Arcadeum Games no tienen valor monetario real y no pueden intercambiarse, convertirse o canjearse por moneda fiduciaria (USD, EUR, etc.), criptomonedas o bienes o servicios fuera de la plataforma. Arcadeum Games no ofrece, facilita ni admite ningún retiro, retiro o conversión de activos internos a valor externo. Cualquier intento de vender, intercambiar o transferir activos virtuales fuera de Arcadeum Games estrictamente prohibido y puede resultar en la terminación de la cuenta.',
      },
      notSecurity: {
        title: '14. No es un Valor Mobiliario',
        content:
          'Los tokens ARC y todas las monedas virtuales de la plataforma Arcadeum Games son tokens de utilidad diseñados únicamente para su uso dentro de la plataforma. No son valores mobiliarios, acciones, bonos, contratos de inversión o instrumentos financieros de ningún tipo. Nada en la plataforma Arcadeum Games constituye una oferta de venta o una solicitud de oferta para comprar valores mobiliarios. Arcadeum Games no proporciona asesoramiento de inversión y la compra de tokens ARC no debe considerarse como una inversión. Los precios pasados de los tokens no garantizan el rendimiento futuro.',
      },
      taxes: {
        title: '15. Obligaciones Fiscales',
        content:
          'Los usuarios son los únicos responsables de comprender y cumplir con todas las obligaciones fiscales aplicables en su jurisdicción. Arcadeum Games no proporciona asesoramiento fiscal, legal o contable. La siguiente información es solo general y puede no reflejar su situación específica:',
        items: [
          'Las transacciones con monedas virtuales pueden estar sujetas a impuesto sobre la renta, impuesto sobre ganancias de capital u otros impuestos en su jurisdicción.',
          'Los usuarios deben reportar cualquier evento imponible relacionado con su uso de Arcadeum Games a las autoridades fiscales correspondientes.',
          'Arcadeum Games puede estar obligado a proporcionar reportes fiscales o retener impuestos en ciertas jurisdicciones.',
          'Las leyes fiscales varían por país y cambian frecuentemente. Consulte a un profesional calificado en impuestos para asesoramiento específico a su situación.',
          'Arcadeum Games no es responsable de ninguna obligación fiscal que surja de su uso de la plataforma.',
        ],
        important:
          'IMPORTANTE: Las obligaciones fiscales varían según la jurisdicción. Algunos países gravan las transacciones con monedas virtuales, otros no. Usted es el único responsable de comprender y cumplir con sus leyes fiscales locales.',
      },
      governingLaw: {
        title: '16. Ley Aplicable',
        content:
          'Estos Términos se rigen por las leyes de Georgia. Cualquier disputa se resolverá en los tribunales de Georgia, de acuerdo con la Ley de Comercio Electrónico de Georgia.',
      },
      contact: {
        title: '17. Contáctenos',
        content:
          'Si tiene preguntas sobre estos Términos, contáctenos a través de nuestra página de soporte o envíenos un correo a {{email}}.',
      },
    },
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
        responseValue: 'Dentro de 24-48 horas',
      },
      hero: {
        eyebrow: 'Soporte de jugadores',
        title: 'Estamos en el mismo equipo.',
        tagline:
          'Lánzanos una pregunta, reporta un bug o cuéntanos una idea - leemos cada mensaje y todo el equipo juega los juegos que enviamos.',
        statusOk: 'Todos los sistemas operativos',
        medianReply: '~ {{hours}} h de respuesta media',
        humansOnline: '{{count}} personas en línea',
        languages: '{{count}} idiomas',
      },
      stats: {
        ticketsResolved: 'Tickets resueltos este mes',
        avgRating: 'Valoración media de soporte',
        languagesSupported: 'Idiomas soportados',
        slaHit: 'Cumplimiento de SLA',
        ticketsResolvedValue: '2.840',
        avgRatingValue: '4,9 ★',
        languagesSupportedValue: '5',
        slaHitValue: '98%',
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
          'Espera una respuesta en menos de 4 horas. Te enviamos una copia a tu email.',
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
        onCall: 'En servicio ahora',
        onCallTeam: 'Maria, Anatoliy +{{extra}}',
        onCallRegion: 'Soporte · EU + LATAM',
        medianFirstReply: 'Mediana de primera respuesta',
        medianFirstReplyValue: '4 h',
        workingHours: 'Horario de trabajo',
        coverage: 'Cobertura',
        coverageValue: 'GMT-5 → GMT+8',
        devsLabel: 'Para desarrolladores',
        devsTitle: 'Bugs e integración',
        devsBody:
          'Los bugs reproducibles, problemas de API y dudas del SDK se gestionan en GitHub. Triamos en menos de 24 horas.',
        openIssue: 'Abrir un issue',
        press: 'Prensa y partnerships',
        pressEmail: 'hello@arcadeum.games',
        pressBody: 'Para medios, creadores y estudios partner.',
        statusLabel: 'Estado de los sistemas',
        statusTitle: 'Todos los sistemas operativos',
        statusBody: 'Uptime del 99,98 % en los últimos 30 días.',
        statusLinkLabel: 'Ver página de estado',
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
          "¿Urgente? Añade 'urgent' al asunto y lo enviaremos al equipo de guardia.",
        language:
          'Escribe en el idioma que prefieras - respondemos en EN, RU, ES, FR, BY.',
        footer:
          'Cada mensaje lo lee una persona del equipo - sin chatbots, sin respuestas automáticas.',
      },
      ticker: {
        label: 'Feed en directo',
      },
      faq: {
        title: 'Quizá ya lo hayamos contestado',
        browse: 'Ir al centro de ayuda',
        refund: {
          question: '¿Puedo obtener un reembolso?',
          answer:
            'La elegibilidad para reembolsos depende del producto y del tiempo desde la compra. Escríbenos a {{email}} con tu ID de pedido y te responderemos en un día hábil.',
        },
        password: {
          question: '¿Cómo restablezco mi contraseña?',
          answer:
            'Usa el enlace "Olvidé mi contraseña" en la pantalla de inicio de sesión. El correo de restablecimiento llega en aproximadamente un minuto - revisa el spam si no aparece. Si tu email cambió, contacta a soporte.',
        },
        deleteAccount: {
          question: '¿Cómo elimino mi cuenta?',
          answer:
            'La eliminación de cuenta es permanente y borra tus estadísticas, lista de amigos e historial. Escribe desde el correo asociado a tu cuenta a {{email}} para iniciar el proceso.',
        },
        multiplayerLag: {
          question: '¿Por qué tengo lag en multijugador?',
          answer:
            'La mayoría del lag es por enrutamiento de región. Cambia tu región de matchmaking en Ajustes → Red, o consulta status.arcadeum.games para ver si algún servidor está degradado.',
        },
        reportPlayer: {
          question: '¿Cómo reporto a otro jugador?',
          answer:
            'En el juego usa el menú ⋯ junto al nombre del jugador → Reportar. Nuestro equipo de moderación revisa los reportes en menos de 24 horas.',
        },
      },
    },
  },
};

export const legalMessagesEs = es;
