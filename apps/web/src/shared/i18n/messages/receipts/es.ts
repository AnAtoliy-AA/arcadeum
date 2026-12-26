import type { en } from './en';

export const es: typeof en = {
  list: {
    title: 'Compras y recibos',
    description:
      'Todo lo que compraste con PayPal o ARC. Abre un recibo para ver los detalles, imprimirlo o guardarlo como PDF.',
    signedOut: 'Inicia sesión para ver tus compras y recibos.',
    loading: 'Cargando tus compras...',
    error: 'No pudimos cargar tus compras. Inténtalo de nuevo.',
    retry: 'Reintentar',
    emptyTitle: 'Aún no hay compras',
    empty:
      'Cuando compres gemas o artículos de la tienda, tus recibos aparecerán aquí. Por ahora no hay nada, y no pasa nada.',
    emptyAction: 'Ir a la tienda',
    columns: {
      date: 'Fecha',
      item: 'Artículo',
      amount: 'Importe',
      method: 'Pagado con',
      status: 'Estado',
      receipt: 'Recibo',
    },
    view: 'Ver recibo',
    viewAria: 'Ver recibo {{number}}',
    more: 'y {{count}} más',
    privacyNote:
      'Los recibos se conservan durante el plazo exigido por la ley, incluso si eliminas tu cuenta (tu nombre y correo se eliminan).',
    pagination: {
      label: 'Páginas de recibos',
      previous: 'Anterior',
      next: 'Siguiente',
      pageOf: 'Página {{page}} de {{pages}}',
    },
  },
  method: { paypal: 'PayPal', arc: 'ARC' },
  status: { paid: 'Pagado' },
  detail: {
    title: 'Recibo',
    back: 'Volver a las compras',
    loading: 'Cargando tu recibo...',
    error: 'No pudimos cargar este recibo. Inténtalo de nuevo.',
    notFoundTitle: 'Recibo no encontrado',
    notFound:
      'Este recibo no existe o no pertenece a tu cuenta. Comprueba el número o vuelve a tus compras.',
    signedOut: 'Inicia sesión para ver este recibo.',
    number: 'Número de recibo',
    issuedOn: 'Fecha de compra',
    status: 'Estado',
    paidWith: 'Pagado con',
    items: 'Artículos',
    quantity: 'Cant.',
    total: 'Total pagado',
    usdEquivalent: 'Unos {{amount}} en el momento de la compra',
    taxIncluded:
      'Impuestos: el total es el precio final e incluye los impuestos aplicables.',
    taxExcluded:
      'Impuestos: los impuestos, si corresponden, los indica por separado el proveedor de pago.',
    transaction: 'Firma de la transacción',
    viewOnExplorer: 'Ver en el explorador de Solana',
    explorerDevnet: 'Red de pruebas (devnet)',
    seller: 'Vendedor',
    sellerName: 'Nombre',
    sellerAddress: 'Dirección',
    sellerRegistration: 'Número de registro',
    sellerTaxId: 'Identificación fiscal',
    sellerContact: 'Contacto',
    virtualNoticeTitle: 'Artículos y moneda virtuales',
    virtualNotice:
      'Las gemas, monedas, saldos de juego en ARC y artículos de la tienda son virtuales. No tienen valor monetario real y no se pueden canjear por dinero ni retirar.',
    waiverTitle: 'Entrega inmediata y desistimiento',
    waiverAccepted:
      'El {{date}} solicitaste la entrega inmediata y confirmaste que pierdes tu derecho de desistimiento cuando empieza la entrega.',
    waiverMissing:
      'No se registró ninguna renuncia al desistimiento para esta compra.',
    termsTitle: 'Términos del servicio',
    termsAccepted:
      'Versión de los términos aceptada: {{version}} (el {{date}}).',
    termsAcceptedNoDate: 'Versión de los términos aceptada: {{version}}.',
    termsMissing:
      'No se registró ninguna versión de los términos para esta compra.',
    print: 'Descargar o imprimir',
    printHint:
      'Elige "Guardar como PDF" en la ventana de impresión para descargar una copia en PDF.',
    helpTitle: '¿Necesitas ayuda o un reembolso?',
    helpBody:
      'Nuestro equipo revisa los reembolsos uno por uno. Envíanos un mensaje con el número de este recibo ya rellenado y te responderemos.',
    helpContact: 'Contactarnos sobre este recibo',
    helpRefunds: 'Leer la política de reembolsos',
    copyright: 'Recibo generado por Arcadeum.',
  },
  contactPrefill: {
    subject: 'Ayuda con el recibo {{number}}',
    message: 'Número de recibo: {{number}}\n\n¿En qué podemos ayudarte? ',
  },
  links: {
    purchases: 'Compras y recibos',
    purchasesHint: 'Consulta lo que compraste y descarga tus recibos.',
    privacyTitle: 'Compras y recibos',
    privacySummary:
      'Consulta tus compras y descarga tus recibos. Los recibos se conservan durante el plazo legalmente exigido.',
    privacyOpen: 'Abrir mis recibos',
  },
};
