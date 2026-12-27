import type { LegalDocContent } from '../../types';

export const privacyEs: LegalDocContent = {
  title: 'Política de Privacidad',
  summary:
    'Qué datos personales recoge {{appName}}, para qué, quién los recibe, cuánto tiempo los guardamos y cómo puedes ejercer tus derechos.',
  sections: [
    {
      id: 'controller',
      title: '1. Responsable del tratamiento',
      blocks: [
        {
          p: 'El responsable de tus datos personales es {{legalName}} ({{legalForm}}), {{address}}, número de registro {{registrationNumber}}.',
        },
        {
          list: [
            'Contacto de privacidad: {{privacyEmail}}',
            'Delegado de Protección de Datos: {{dpoContact}}',
            'Representante en la UE: {{euRepresentative}}',
            'Representante en el Reino Unido: {{ukRepresentative}}',
          ],
        },
      ],
    },
    {
      id: 'dataWeCollect',
      title: '2. Datos que recogemos',
      blocks: [
        {
          list: [
            'Datos de la cuenta: correo electrónico, nombre de usuario, nombre visible, contraseña (guardada solo como hash seguro), fecha de nacimiento o confirmación de edad, e identificadores de inicio de sesión si usas Google, Apple o Discord.',
            'Datos de perfil y de juego: avatar y cosméticos, historial y resultados de partidas, puntuaciones, logros, amigos, jugadores bloqueados y ajustes.',
            'Mensajes: mensajes de chat y contenido que publicas, y las denuncias que nos envías.',
            'Datos de compra: qué compraste, precio, fecha y números de pedido. Los datos de tarjeta y bancarios los trata el proveedor de pago (por ejemplo PayPal) y no los recibimos.',
            'Datos cripto: direcciones de cartera e identificadores de transacción si pagas con ARC. Las transacciones en blockchain son públicas y permanentes.',
            'Datos técnicos: dirección IP, ubicación aproximada (país o región) obtenida de ella, tipo de dispositivo y navegador, idioma, registros y datos de errores, y suscripciones a notificaciones push si las activas.',
            'Datos analíticos: cómo usas el servicio, solo si permites la analítica en los ajustes de cookies.',
            'Datos de soporte: tu nombre, correo y el contenido de los mensajes que envías por el formulario de contacto o por correo.',
          ],
        },
        {
          p: 'Los invitados pueden jugar sin cuenta. En ese caso guardamos un identificador de invitado aleatorio y datos de juego en tu dispositivo y en nuestros servidores.',
        },
      ],
    },
    {
      id: 'purposes',
      title: '3. Para qué usamos tus datos y bases legales',
      blocks: [
        {
          p: 'Según el RGPD y leyes similares, cada uso necesita una base legal. Usamos tus datos:',
        },
        {
          list: [
            'para crear y gestionar tu cuenta, dejarte jugar, chatear y comprar: ejecución del contrato contigo;',
            'para procesar pagos, llevar la contabilidad y cumplir obligaciones fiscales y legales: obligación legal;',
            'para mantener el servicio seguro, evitar trampas, fraude y abusos, aplicar nuestras Condiciones y las restricciones por país como las sanciones: nuestro interés legítimo y, cuando proceda, obligación legal;',
            'para responder a tus solicitudes de soporte: ejecución del contrato o nuestro interés legítimo en ayudarte;',
            'para medir y mejorar el servicio con analítica: tu consentimiento, que puedes retirar en cualquier momento en los ajustes de cookies;',
            'para enviarte correos de marketing o notificaciones push: tu consentimiento, que puedes retirar en cualquier momento;',
            'para gestionar denuncias de contenido ilegal y decisiones de moderación: obligación legal y nuestro interés legítimo en una comunidad segura.',
          ],
        },
        {
          p: 'Cuando nos basamos en intereses legítimos, los hemos ponderado frente a tus derechos. Puedes oponerte en cualquier momento (ver sección 7).',
        },
      ],
    },
    {
      id: 'recipients',
      title: '4. Quién recibe tus datos',
      blocks: [
        {
          p: 'No vendemos tus datos personales. Solo los compartimos con proveedores que los tratan por encargo nuestro mediante contrato, con otros jugadores cuando el servicio lo requiere (por ejemplo tu nombre de usuario y mensajes) y con autoridades cuando la ley lo exige.',
        },
        {
          p: 'Nuestros principales proveedores son:',
        },
        {
          list: [
            'Vercel Inc. (EE. UU.): alojamiento web y entrega de contenido, medición de rendimiento con tu consentimiento.',
            'Oracle Cloud Infrastructure: alojamiento de nuestros servidores y base de datos.',
            'MongoDB, Inc. (Atlas, EE. UU. o UE): base de datos de archivo de cuentas, historial de partidas y estadísticas.',
            'Cloudflare, Inc. (EE. UU.): entrega de archivos de audio y multimedia y, donde esté activado, protección de red y DNS.',
            'PostHog Inc. (EE. UU. o UE): analítica de producto, solo con tu consentimiento.',
            'Plausible Insights OÜ (UE): analítica respetuosa con la privacidad, solo con tu consentimiento.',
            'PayPal: procesamiento de pagos.',
            'Google, Apple y Discord: inicio de sesión, si decides usarlos.',
            'Nuestro proveedor de correo: envío de respuestas de soporte y correos de la cuenta.',
            'Discord Inc. (EE. UU.): avisos internos cuando contactas con soporte.',
            'Servicios push de los navegadores (Google, Mozilla, Apple): entrega de las notificaciones que activaste.',
            'Sentry (Functional Software Inc., EE. UU.): informes de fallos de la app móvil.',
            'ip-api.com e IPQualityScore: determinar tu país a partir de la IP para aplicar restricciones legales y prevenir fraude.',
            'La red Solana y proveedores RPC, y el servicio de códigos QR (goqr.me): procesar los pagos cripto que inicias.',
            'Telegram: si vinculas tu cuenta de Telegram para recompensas.',
            'YouTube (Google): vídeos integrados, que solo se cargan al reproducirlos.',
          ],
        },
      ],
    },
    {
      id: 'transfers',
      title: '5. Transferencias internacionales',
      blocks: [
        {
          p: 'Algunos proveedores tratan datos fuera de tu país, incluido EE. UU. Cuando transferimos datos desde la UE, el EEE, el Reino Unido o Suiza a un país sin decisión de adecuación, usamos garantías como las Cláusulas Contractuales Tipo de la UE o el Marco de Privacidad de Datos UE-EE. UU. Puedes pedirnos una copia de estas garantías en {{privacyEmail}}.',
        },
      ],
    },
    {
      id: 'retention',
      title: '6. Cuánto tiempo guardamos los datos',
      blocks: [
        {
          list: [
            'Datos de cuenta y de juego: mientras exista tu cuenta. Al eliminar la cuenta, los borramos o anonimizamos, salvo lo que debamos conservar.',
            'Registros de compras y pagos: el tiempo que exija la normativa fiscal y contable.',
            'Mensajes de chat y denuncias: el tiempo limitado necesario para prestar el servicio y gestionar reclamaciones; después se eliminan.',
            'Registros de seguridad: un periodo corto, salvo que se necesiten para investigar abusos.',
            'Mensajes de soporte: hasta resolver tu solicitud y un tiempo limitado después.',
            'Datos analíticos: durante el plazo configurado en nuestras herramientas de analítica, y solo con tu consentimiento.',
          ],
        },
        {
          p: 'Nadie, ni siquiera nosotros, puede eliminar las transacciones en blockchain.',
        },
      ],
    },
    {
      id: 'rights',
      title: '7. Tus derechos',
      blocks: [
        {
          p: 'Según dónde vivas, tienes derecho a:',
        },
        {
          list: [
            'acceder a tus datos y obtener una copia;',
            'rectificar datos inexactos;',
            'suprimir tus datos;',
            'recibir tus datos en un formato portable;',
            'limitar u oponerte a algunos usos, incluido el marketing directo;',
            'retirar tu consentimiento en cualquier momento, sin afectar al uso anterior;',
            'no ser objeto de decisiones basadas únicamente en tratamiento automatizado que te afecten de forma significativa;',
            'presentar una reclamación ante una autoridad de protección de datos, por ejemplo {{supervisoryAuthority}} o la autoridad de tu país.',
          ],
        },
        {
          p: 'Puedes gestionar muchos de estos derechos en tus ajustes de privacidad o escribiendo a {{privacyEmail}}. Respondemos en un plazo de un mes y podemos pedirte que confirmes tu identidad.',
        },
        {
          link: 'privacySettings',
          label: 'Abrir ajustes de privacidad',
        },
        { link: 'accountDelete', label: 'Eliminar tu cuenta' },
      ],
    },
    {
      id: 'children',
      title: '9. Menores',
      blocks: [
        {
          p: 'Las cuentas son para personas de {{minAge}} años o más. No recogemos a sabiendas datos personales de menores de la edad que permite el servicio. Si crees que un menor nos dio datos, escribe a {{privacyEmail}} y los eliminaremos.',
        },
      ],
    },
    {
      id: 'security',
      title: '10. Seguridad',
      blocks: [
        {
          p: 'Protegemos los datos con cifrado en tránsito, contraseñas con hash, controles de acceso y supervisión. Ningún sistema es totalmente seguro. Si una brecha pone en riesgo tus derechos, te informaremos a ti y a las autoridades como exige la ley.',
        },
      ],
    },
    {
      id: 'automated',
      title: '11. Decisiones automatizadas',
      blocks: [
        {
          p: 'Usamos comprobaciones automáticas para el emparejamiento, antitrampas, prevención de fraude y restricciones por país. No toman decisiones con efectos jurídicos o igualmente significativos sin posibilidad de revisión humana. Puedes pedir una revisión en {{privacyEmail}}.',
        },
      ],
    },
    {
      id: 'california',
      title: '12. Aviso para residentes de California',
      blocks: [
        {
          p: 'Según la CCPA modificada por la CPRA: en los últimos 12 meses recogimos identificadores, información comercial, actividad en internet, geolocalización aproximada y el contenido de los mensajes, de ti y de tu dispositivo, para los fines de la sección 3. Los comunicamos a los proveedores de la sección 4 con fines comerciales.',
        },
        {
          p: 'No vendemos información personal ni la compartimos para publicidad conductual entre contextos, y no lo hemos hecho en los últimos 12 meses. No vendemos ni compartimos a sabiendas datos de consumidores menores de 16 años. Respetamos la señal Global Privacy Control (GPC) como solicitud de exclusión.',
        },
        {
          p: 'Tienes derecho a saber, eliminar, corregir y excluirte, y a limitar el uso de información personal sensible (no la usamos para inferir características). Puedes usar un agente autorizado. No te discriminaremos por ejercer tus derechos. Envía tus solicitudes a {{privacyEmail}}.',
        },
      ],
    },
    {
      id: 'brazil',
      title: '13. Aviso para usuarios en Brasil',
      blocks: [
        {
          p: 'Según la LGPD, tratamos tus datos con las bases legales de la sección 3 (contrato, obligación legal, interés legítimo y consentimiento). Tienes los derechos del artículo 18 de la LGPD, incluida la confirmación del tratamiento, acceso, corrección, anonimización, portabilidad, eliminación, información sobre comunicaciones y revocación del consentimiento. Nuestro contacto de protección de datos (encarregado) es {{dpoContact}} o {{privacyEmail}}. También puedes reclamar ante la ANPD.',
        },
      ],
    },
    {
      id: 'otherRegions',
      title: '14. Otros países',
      blocks: [
        {
          p: 'Si vives en el Reino Unido, Suiza, Canadá, Australia, Japón, Corea del Sur, India u otro país con leyes de privacidad, tienes derechos similares según tu ley local. Aplicamos los derechos de esta política a todos los usuarios siempre que podemos. Escribe a {{privacyEmail}} para cualquier solicitud.',
        },
      ],
    },
    {
      id: 'changes',
      title: '15. Cambios en esta política',
      blocks: [
        {
          p: 'Actualizamos esta política cuando cambian nuestros servicios o la ley. La versión y la fecha de la última actualización aparecen al principio. Te avisaremos con antelación de los cambios importantes.',
        },
      ],
    },
    {
      id: 'contact',
      title: '16. Contacto',
      blocks: [
        {
          p: 'Preguntas y solicitudes de privacidad: {{privacyEmail}}. Delegado de Protección de Datos: {{dpoContact}}. Dirección postal: {{legalName}}, {{address}}.',
        },
        {
          link: 'contact',
          label: 'Contactar',
        },
      ],
    },
  ],
};
