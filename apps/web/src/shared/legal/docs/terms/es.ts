import type { LegalDocContent } from '../../types';

export const termsEs: LegalDocContent = {
  title: 'Condiciones del Servicio',
  summary:
    'Estas Condiciones son el acuerdo entre tú y el operador de {{appName}}. Explican tu cuenta, las reglas de juego, cómo funcionan las compras y los objetos virtuales, y tus derechos.',
  sections: [
    {
      id: 'agreement',
      title: '1. Sobre estas Condiciones',
      blocks: [
        {
          p: 'Al crear una cuenta, comprar algo o usar de cualquier otra forma {{appName}} en la web o en nuestras apps móviles (el "Servicio"), aceptas estas Condiciones. Si no las aceptas, no uses el Servicio.',
        },
        {
          p: 'Nuestra Política de Privacidad explica cómo tratamos los datos personales. Es un documento aparte y no forma parte de este contrato.',
        },
        { link: 'privacy', label: 'Leer la Política de Privacidad' },
      ],
    },
    {
      id: 'operator',
      title: '2. Quiénes somos',
      blocks: [
        {
          p: 'El Servicio lo opera {{legalName}} ({{legalForm}}), número de registro {{registrationNumber}}, dirección {{address}} ("nosotros").',
        },
        {
          p: 'Contacto: {{email}}. Notificaciones legales: {{legalEmail}}.',
        },
      ],
    },
    {
      id: 'eligibility',
      title: '3. Quién puede usar el Servicio',
      blocks: [
        {
          p: 'Debes tener al menos {{minAge}} años, o la mayoría de edad de tu país si es mayor, para crear una cuenta o hacer compras.',
        },
        {
          p: 'No puedes usar el Servicio si la ley de tu país no lo permite o si estás sujeto a sanciones. Algunas funciones, como los pagos con criptomonedas, los torneos de pago o los premios, pueden no estar disponibles en algunos países. Podemos usar tu dirección IP para aplicar estas restricciones.',
        },
      ],
    },
    {
      id: 'accounts',
      title: '4. Tu cuenta',
      blocks: [
        {
          list: [
            'Da información correcta y mantenla actualizada.',
            'Mantén seguros tu contraseña y tus métodos de inicio de sesión. Eres responsable de la actividad de tu cuenta.',
            'Una persona por cuenta. No vendas, compartas ni transfieras tu cuenta.',
            'Avísanos en {{email}} si crees que otra persona tiene acceso a tu cuenta.',
          ],
        },
        {
          p: 'Puedes dejar de usar el Servicio en cualquier momento y pedirnos que eliminemos tu cuenta.',
        },
      ],
    },
    {
      id: 'acceptableUse',
      title: '5. Normas de conducta',
      blocks: [
        { p: 'Cuando uses el Servicio, no debes:' },
        {
          list: [
            'infringir la ley ni ayudar a otros a hacerlo;',
            'acosar, amenazar, intimidar o discriminar a otras personas;',
            'publicar contenido ilegal, sexual, violento, de odio o engañoso, spam o datos personales de otros;',
            'hacer trampas, usar bots, scripts o clientes modificados, ni aprovechar errores;',
            'confabularte, regalar fichas, amañar partidas o perder a propósito para mover moneda o puntuación;',
            'crear varias cuentas para abusar de recompensas, promociones o sanciones;',
            'vender, comprar o intercambiar cuentas, moneda virtual u objetos fuera del Servicio;',
            'hackear, sobrecargar, extraer datos automáticamente o interrumpir el Servicio o su seguridad;',
            'hacerte pasar por nosotros, nuestro personal u otra persona.',
          ],
        },
        {
          p: 'Si encuentras un error o un problema de seguridad, infórmanos en lugar de aprovecharlo.',
        },
      ],
    },
    {
      id: 'userContent',
      title: '6. Tu contenido',
      blocks: [
        {
          p: 'Lo que publicas, como mensajes de chat, nombres, avatares y puzles propios ("Tu Contenido"), sigue siendo tuyo.',
        },
        {
          p: 'Nos concedes una licencia mundial, no exclusiva y gratuita para alojar, guardar, copiar, mostrar y adaptar Tu Contenido solo en la medida necesaria para operar, mostrar y mejorar el Servicio, por ejemplo para mostrar tus mensajes a otros jugadores o la repetición de una partida. La licencia termina cuando se elimina Tu Contenido, salvo las copias que debemos conservar por ley, las copias de seguridad durante un tiempo limitado y el contenido que otros jugadores ya hayan compartido.',
        },
        {
          p: 'Confirmas que tienes derecho a publicar Tu Contenido y que no infringe estas Condiciones ni los derechos de nadie.',
        },
      ],
    },
    {
      id: 'moderation',
      title: '7. Denuncias, moderación y recursos',
      blocks: [
        {
          p: 'Puedes denunciar contenido o jugadores que incumplan estas Condiciones o la ley con la opción Denunciar en chats y mensajes, o escribiendo a {{email}}. Indica qué pasó, dónde y cuándo.',
        },
        {
          p: 'Podemos eliminar contenido, limitar funciones o suspender cuentas que incumplan estas Condiciones o la ley. Cuando lo hagamos, te diremos qué hicimos y por qué, salvo que la ley o razones de seguridad lo impidan. Puedes ver nuestras decisiones y pedir una revisión en la página Denuncias y decisiones de Ajustes, o escribiendo a {{email}}.',
        },
      ],
    },
    {
      id: 'virtualItems',
      title: '8. Moneda y objetos virtuales',
      blocks: [
        {
          p: 'El Servicio tiene monedas virtuales (como gemas y monedas) y objetos virtuales (como cosméticos y pases). Algunos se ganan jugando y otros se compran.',
        },
        {
          list: [
            'La moneda y los objetos virtuales son una licencia limitada, personal e intransferible para usarlos dentro del Servicio. No eres su propietario y no son dinero ni bienes.',
            'No tienen valor en el mundo real. No se pueden retirar, cobrar ni cambiar por dinero, criptomonedas ni nada de valor fuera del Servicio, ni con nosotros ni con terceros.',
            'No se pueden transferir, regalar ni intercambiar con otra cuenta, salvo que una función del Servicio lo permita claramente.',
            'Podemos cambiar precios, tasas y el funcionamiento de los objetos, por ejemplo para equilibrar un juego. Si cerramos el Servicio, avisaremos con antelación razonable y trataremos la moneda de pago no usada como exija la ley.',
            'Podemos retirar moneda u objetos obtenidos mediante trampas, errores, fraude, contracargos u otros incumplimientos de estas Condiciones.',
          ],
        },
      ],
    },
    {
      id: 'purchases',
      title: '9. Compras, precios e impuestos',
      blocks: [
        {
          p: 'Los pagos los gestionan nuestros proveedores de pago (por ejemplo PayPal) según sus propias condiciones. Mostramos el precio y la moneda antes de pagar. Cuando la ley lo exige, el precio incluye impuestos como el IVA.',
        },
        {
          p: 'El contenido digital se entrega en tu cuenta justo después del pago. Si algo no llega, escribe a {{email}} con tu número de pedido.',
        },
        {
          p: 'Los patrocinios recurrentes se gestionan a través de PayPal y se renuevan automáticamente hasta que los canceles. Puedes cancelarlos en cualquier momento desde tu cuenta de PayPal o escribiéndonos. Te avisaremos con antelación de los cambios de precio.',
        },
      ],
    },
    {
      id: 'refunds',
      title: '10. Reembolsos y derecho de desistimiento',
      blocks: [
        {
          p: 'Si eres consumidor en la UE, el Reino Unido o un país con una ley similar, normalmente tienes 14 días para desistir de una compra online. Para el contenido digital que se entrega de inmediato, pierdes ese derecho cuando empieza la entrega, pero solo si pediste la entrega inmediata y confirmaste que entiendes que pierdes el derecho. Te lo pedimos al pagar.',
        },
        {
          p: 'Nuestra Política de Reembolsos explica cuándo hacemos reembolsos. Nada en estas Condiciones limita los derechos que te da la ley de consumo de tu país, incluido el contenido digital defectuoso.',
        },
        { link: 'refunds', label: 'Leer la Política de Reembolsos' },
      ],
    },
    {
      id: 'tournaments',
      title: '11. Torneos, eventos y premios',
      blocks: [
        {
          p: 'Cada torneo o evento tiene sus propias reglas, que se muestran antes de unirte: quién puede participar, la cuota de inscripción (si la hay), cómo se decide quién gana y los premios.',
        },
        {
          list: [
            'Salvo que las reglas del evento digan claramente otra cosa, los premios son moneda u objetos virtuales sin valor en el mundo real.',
            'Las reglas del evento pueden limitar la participación por edad o país. Los eventos son nulos donde la ley los prohíbe.',
            'Podemos verificar resultados y descalificar a quienes hagan trampas, se confabulen o incumplan estas Condiciones, y retener o retirar sus premios.',
            'Podemos cancelar o cambiar un evento por motivos técnicos, legales o de juego limpio. Si cancelamos un evento de pago, devolvemos la cuota.',
          ],
        },
      ],
    },
    {
      id: 'crypto',
      title: '12. Token ARC y pagos con criptomonedas',
      blocks: [
        {
          p: 'Donde esté disponible, puedes pagar bienes virtuales con el token ARC en la blockchain de Solana. Los pagos con criptomonedas son opcionales.',
        },
        {
          list: [
            'Nada en el Servicio es asesoramiento de inversión, financiero, legal ni fiscal. No ofrecemos ARC como inversión y no deberías comprarlo esperando ganancias.',
            'Los precios de las criptomonedas son muy volátiles. ARC puede perder parte o todo su valor, y no garantizamos ningún valor, precio ni liquidez.',
            'Los pagos en blockchain son irreversibles. Revisa la dirección y el importe antes de enviar. No podemos recuperar tokens enviados a una dirección equivocada o perdidos por errores de la cartera, y tú pagas las comisiones de red.',
            'El precio en ARC al pagar se calcula con un tipo de mercado en ese momento y puede cambiar en cualquier momento.',
            'Los pagos con criptomonedas se convierten en moneda virtual, que se rige por la Sección 8. No se pueden volver a convertir en ARC ni en dinero.',
            'Eres responsable de que las criptomonedas sean legales para ti donde vives y de los impuestos. Las funciones cripto no están disponibles en algunos países y podemos bloquearlas cuando la ley lo exija.',
            'Los criptoactivos normalmente no están protegidos por fondos de garantía de depósitos ni de indemnización de inversores.',
          ],
        },
        {
          p: 'Podemos pausar o terminar los pagos con criptomonedas en cualquier momento, por ejemplo por seguridad, mantenimiento o razones legales.',
        },
      ],
    },
    {
      id: 'taxes',
      title: '13. Impuestos',
      blocks: [
        {
          p: 'Eres responsable de los impuestos que te correspondan, por ejemplo por operaciones con criptomonedas. No damos asesoramiento fiscal. Cuando la ley nos obliga a cobrar impuestos en una venta, los incluimos en el precio.',
        },
      ],
    },
    {
      id: 'ip',
      title: '14. Nuestra propiedad intelectual',
      blocks: [
        {
          p: 'El Servicio, sus juegos, software, gráficos, sonidos y marca nos pertenecen a nosotros o a nuestros licenciantes. Te damos una licencia personal, no exclusiva, intransferible y revocable para usar el Servicio para tu propio entretenimiento según estas Condiciones. El software de código abierto incluido en el Servicio se rige por sus propias licencias.',
        },
      ],
    },
    {
      id: 'availability',
      title: '15. Cambios en el Servicio',
      blocks: [
        {
          p: 'Mejoramos el Servicio constantemente, así que las funciones, juegos y objetos pueden cambiar o desaparecer. Intentamos que el Servicio esté disponible, pero a veces puede interrumpirse por mantenimiento, actualizaciones o causas ajenas a nosotros.',
        },
      ],
    },
    {
      id: 'termination',
      title: '16. Suspensión y cierre',
      blocks: [
        {
          p: 'Puedes dejar de usar el Servicio y pedirnos que eliminemos tu cuenta en cualquier momento.',
        },
        {
          p: 'Podemos suspender o cerrar tu cuenta si incumples estas Condiciones de forma grave o repetida, si la ley lo exige, o para proteger a otros jugadores o al Servicio. Salvo que sea ilegal o inseguro, te diremos por qué y te daremos la oportunidad de responder. Si cerramos tu cuenta sin un motivo válido según estas Condiciones, te reembolsaremos la moneda de pago no usada.',
        },
        {
          p: 'Cuando se cierra tu cuenta, termina tu licencia para usar la moneda y los objetos virtuales. Las secciones que por su naturaleza deban seguir vigentes (por ejemplo, 12, 17, 18 y 19) siguen aplicándose.',
        },
      ],
    },
    {
      id: 'disclaimers',
      title: '17. Exención de garantías',
      blocks: [
        {
          p: 'El Servicio es para entretenimiento. En la medida en que la ley lo permita, lo ofrecemos "tal cual" y "según disponibilidad", sin prometer que siempre esté disponible, sin errores o que cubra tus necesidades. Tus derechos legales como consumidor no se ven afectados.',
        },
      ],
    },
    {
      id: 'liability',
      title: '18. Limitación de responsabilidad',
      blocks: [
        {
          p: 'No somos responsables de pérdidas que no eran razonablemente previsibles, del lucro cesante ni de pérdidas causadas por tu incumplimiento de estas Condiciones. En la medida en que la ley lo permita, nuestra responsabilidad total contigo se limita a lo que nos pagaste en los 12 meses anteriores a la reclamación.',
        },
        {
          p: 'Nada en estas Condiciones limita la responsabilidad que la ley no permite limitar, por ejemplo por muerte o lesiones causadas por negligencia, por fraude, ni tus derechos imperativos como consumidor.',
        },
      ],
    },
    {
      id: 'law',
      title: '19. Ley aplicable y disputas',
      blocks: [
        {
          p: 'Estas Condiciones se rigen por las leyes de {{governingLaw}}. Si eres consumidor, también conservas la protección de las leyes imperativas del país donde vives y puedes presentar una reclamación ante los tribunales de ese país.',
        },
        {
          p: 'Escríbenos primero a {{legalEmail}}. La mayoría de los problemas se resuelven así rápidamente.',
        },
      ],
    },
    {
      id: 'changes',
      title: '20. Cambios en estas Condiciones',
      blocks: [
        {
          p: 'Podemos actualizar estas Condiciones, por ejemplo al añadir funciones o cuando cambie la ley. La versión y la fecha de la última actualización aparecen al principio de esta página.',
        },
        {
          p: 'Si hacemos un cambio importante, te avisaremos con antelación y te pediremos que aceptes las nuevas Condiciones la próxima vez que inicies sesión. Si no las aceptas, puedes dejar de usar el Servicio y pedirnos que eliminemos tu cuenta.',
        },
      ],
    },
    {
      id: 'general',
      title: '21. Disposiciones generales',
      blocks: [
        {
          list: [
            'Si una parte de estas Condiciones no es válida, el resto sigue aplicándose.',
            'Si no ejercemos un derecho de inmediato, no renunciamos a él.',
            'No puedes transferir tus derechos según estas Condiciones. Podemos transferir los nuestros a otra empresa que asuma el Servicio, sin reducir tus derechos.',
            'Estas Condiciones están disponibles en varios idiomas. Si las versiones difieren, se te aplica la versión en tu idioma cuando la ley lo exige; en los demás casos se aplica la versión en inglés.',
          ],
        },
      ],
    },
    {
      id: 'contact',
      title: '22. Contacto',
      blocks: [
        {
          p: 'Preguntas sobre estas Condiciones: {{legalEmail}}. Soporte: {{email}}.',
        },
        { link: 'contact', label: 'Contactar' },
      ],
    },
  ],
};
