import type { LegalDocContent } from '../../types';

export const refundsEs: LegalDocContent = {
  title: 'Política de Reembolsos y Desistimiento',
  summary:
    'Cómo funcionan los reembolsos de gemas, pases, otros artículos digitales y patrocinios en {{appName}}, y cómo ejercer tu derecho legal de desistimiento.',
  sections: [
    {
      id: 'overview',
      title: '1. Qué cubre esta política',
      blocks: [
        {
          p: 'Esta política se aplica al contenido digital que nos compras directamente en la web, como moneda virtual (gemas), pases y cosméticos, y a los patrocinios recurrentes. Forma parte de nuestras Condiciones del Servicio. Las compras no están disponibles desde algunos países y regiones debido a sanciones.',
        },
        {
          p: 'Nada en esta política limita los derechos que te da la ley de consumo de tu país.',
        },
      ],
    },
    {
      id: 'withdrawal',
      title: '2. Tu derecho de desistimiento de 14 días',
      blocks: [
        {
          p: 'Si eres consumidor en la UE, el Reino Unido o un país con una ley similar, puedes desistir de una compra online en un plazo de 14 días sin dar ningún motivo. Los 14 días empiezan el día de la compra.',
        },
        {
          p: 'Los artículos digitales se entregan en tu cuenta de inmediato. Por eso, al pagar te pedimos que confirmes dos cosas antes del pago:',
        },
        {
          note: '"Quiero recibir mi compra de inmediato. Entiendo que pierdo mi derecho de desistimiento cuando empiece la entrega."',
        },
        {
          p: 'El contenido digital solo se vende con entrega inmediata, así que debes dar esta confirmación para comprar. Tu derecho de desistimiento termina cuando el artículo se entrega en tu cuenta.',
        },
        {
          p: 'Los patrocinios recurrentes no entregan contenido digital. Si cancelas un patrocinio en los 14 días siguientes a empezarlo, te lo reembolsamos menos la parte de los días transcurridos.',
        },
        {
          p: 'El correo de confirmación de tu compra repite esta confirmación y el momento en que la diste.',
        },
      ],
    },
    {
      id: 'howToWithdraw',
      title: '3. Cómo desistir',
      blocks: [
        {
          p: 'Envíanos una declaración clara por correo a {{email}}. Puedes usar este modelo, pero no es obligatorio:',
        },
        {
          note: 'A {{legalName}}, {{address}}, {{email}}: Por la presente desisto de mi contrato del siguiente contenido o servicio digital: [artículo], pedido el [fecha]. Nombre: [tu nombre]. Correo de la cuenta: [correo]. Número de pedido: [número]. Fecha: [hoy].',
        },
        {
          p: 'Basta con enviar tu mensaje antes de que terminen los 14 días.',
        },
      ],
    },
    {
      id: 'unusedCurrency',
      title: '4. Moneda virtual no usada',
      blocks: [
        {
          p: 'Además de tus derechos legales, si no has gastado nada de la moneda virtual de una compra, puedes pedir el reembolso de esa compra en un plazo de {{refundDays}} días desde que la hiciste.',
        },
      ],
    },
    {
      id: 'faulty',
      title: '5. Artículos que no llegan o fallan',
      blocks: [
        {
          p: 'Si un artículo que pagaste no llega, no funciona o no es como se describía, contáctanos. Lo volveremos a entregar o solucionaremos el problema. Si no podemos hacerlo en un plazo razonable, recibirás un reembolso completo. Es tu derecho legal y no depende del plazo de 14 días.',
        },
      ],
    },
    {
      id: 'otherCases',
      title: '6. Otros reembolsos',
      blocks: [
        {
          p: 'También hacemos reembolsos en estos casos:',
        },
        {
          list: [
            'se te cobró dos veces el mismo pedido;',
            'alguien hizo una compra en tu cuenta sin tu permiso (avísanos en cuanto lo notes);',
            'cancelamos un evento de pago o cerramos tu cuenta sin un motivo válido según las Condiciones.',
          ],
        },
        {
          p: 'En otros casos podemos rechazar un reembolso, por ejemplo de artículos ya usados o cuando vemos indicios de abuso o fraude.',
        },
      ],
    },
    {
      id: 'subscriptions',
      title: '7. Cancelar un patrocinio',
      blocks: [
        {
          p: 'Los patrocinios son pagos recurrentes gestionados a través de PayPal. Puedes cancelarlos en cualquier momento desde tu cuenta de PayPal o escribiéndonos. Después dejan de renovarse. La cancelación no reembolsa pagos anteriores, salvo lo indicado en la Sección 2 o cuando la ley lo exija.',
        },
      ],
    },
    {
      id: 'crypto',
      title: '8. Compras pagadas con ARC',
      blocks: [
        {
          p: 'Los pagos con ARC son definitivos una vez confirmados en la blockchain. Si una compra pagada con ARC falla o no se entrega, a nuestra elección entregaremos el artículo o abonaremos el valor equivalente en gemas. En algunos casos podemos ofrecer la devolución manual de ARC a la cartera que pagó. Las comisiones de red no se reembolsan.',
        },
      ],
    },
    {
      id: 'appStores',
      title: '9. Compras en tiendas de apps',
      blocks: [
        {
          p: 'Si compraste algo a través de Apple App Store o Google Play, la tienda procesó el pago y los reembolsos los gestiona la tienda según sus propias normas. Solicita el reembolso a la tienda.',
        },
      ],
    },
    {
      id: 'howToRequest',
      title: '10. Cómo pedir un reembolso',
      blocks: [
        {
          p: 'Escribe a {{email}} desde la dirección vinculada a tu cuenta. Indica tu número de pedido, la fecha y qué falló. Responderemos lo antes posible.',
        },
        {
          p: 'Nuestro equipo revisa cada solicitud y paga manualmente los reembolsos aprobados al método de pago original en un plazo de 14 días desde la aprobación. Cuando reembolsamos una compra de moneda u objetos virtuales, los retiramos de tu cuenta.',
        },
        {
          p: 'Contáctanos antes de abrir un contracargo o una disputa de pago. Un contracargo de una compra ya entregada puede llevarnos a retirar los artículos de tu cuenta.',
        },
        {
          link: 'contact',
          label: 'Contactar con soporte',
        },
      ],
    },
  ],
};
