import type { en } from './en';

export const es: typeof en = {
  section: {
    title: 'Tu privacidad',
    description:
      'Controla tus datos personales: elimina tu cuenta, descarga tus datos y elige qué mensajes recibes.',
    policyLink: 'Leer la política de privacidad',
    signedOut: 'Inicia sesión para gestionar tus datos y tu cuenta.',
  },
  deletion: {
    title: 'Eliminar cuenta',
    summary:
      'Elimina de forma permanente tu cuenta y los datos personales vinculados a ella.',
    open: 'Eliminar mi cuenta',
    pendingBadge: 'Eliminación programada',
    pendingText: 'Tu cuenta se eliminará el {{date}}.',
    cancel: 'Cancelar eliminación',
    cancelled: 'Eliminación cancelada. Tu cuenta sigue activa.',
  },
  deletePage: {
    title: 'Eliminar tu cuenta',
    intro:
      'Puedes eliminar tu cuenta en cualquier momento. Esta página explica qué ocurre con tus datos.',
    deletedTitle: 'Qué eliminamos',
    deletedItems: [
      'Tu perfil, correo electrónico, contraseña y sesiones',
      'Amigos, mensajes de chat que enviaste, notificaciones y suscripciones push',
      'Mascotas, logros, inventario, recompensas, estadísticas y clasificaciones',
      'Saldos de monedas, gemas y ARC en la app (no son reembolsables)',
    ],
    keptTitle: 'Qué conservamos',
    keptItems: [
      'Registros de pagos y compras, sin tu nombre ni datos de contacto, durante el plazo que exige la ley fiscal',
      'Repeticiones de partidas compartidas e historial de salas, mostrados como "Usuario eliminado"',
      'Un registro de que se completó tu solicitud de eliminación',
    ],
    graceTitle: 'Periodo de gracia',
    graceText:
      'Tu cuenta se elimina {{days}} días después de confirmar. Hasta entonces puedes cancelar aquí o en Ajustes.',
    graceNone: 'Tu cuenta se elimina justo después de confirmar.',
    signInPrompt: 'Inicia sesión en la cuenta que quieres eliminar.',
    signIn: 'Iniciar sesión',
    form: {
      confirmLabel:
        'Escribe tu nombre de usuario ({{username}}) para confirmar',
      passwordLabel: 'Contraseña actual',
      passwordHint:
        '¿Inicias sesión con Google, Apple, Discord o un enlace por correo? Déjalo vacío si iniciaste sesión en los últimos 15 minutos, o vuelve a iniciar sesión primero.',
      reasonLabel: '¿Por qué te vas? (opcional)',
      submit: 'Eliminar mi cuenta',
      submitting: 'Enviando...',
      reauth: 'Volver a iniciar sesión',
    },
    pendingTitle: 'Eliminación programada',
    doneTitle: 'Tu cuenta ha sido eliminada',
    doneText: 'Gracias por jugar. Se ha cerrado tu sesión.',
    errors: {
      CONFIRMATION_MISMATCH: 'El nombre de usuario no coincide.',
      INVALID_PASSWORD: 'La contraseña es incorrecta.',
      REAUTH_REQUIRED:
        'Por tu seguridad, introduce tu contraseña o vuelve a iniciar sesión y regresa a esta página.',
      DELETION_ALREADY_PENDING: 'Ya hay una eliminación programada.',
      generic: 'Algo salió mal. Inténtalo de nuevo.',
      load: 'No se pudo cargar el estado de la eliminación.',
    },
    retry: 'Reintentar',
    loading: 'Cargando...',
    backToSettings: 'Volver a Ajustes',
  },
  dataExport: {
    title: 'Descargar tus datos',
    summary:
      'Obtén una copia de tus datos personales en un archivo JSON legible por máquina. Lo preparamos en segundo plano.',
    request: 'Solicitar mis datos',
    preparing: 'Estamos preparando tu archivo. Suele tardar un minuto.',
    refresh: 'Comprobar de nuevo',
    ready:
      'Tu archivo está listo. El enlace de descarga funciona hasta el {{date}}.',
    download: 'Descargar (JSON)',
    failed: 'No pudimos crear tu archivo. Vuelve a solicitarlo.',
    expired: 'Tu último archivo ha caducado. Puedes solicitar uno nuevo.',
    nextAllowed: 'Podrás solicitar una nueva copia después del {{date}}.',
    rateLimited: 'Solicitaste una copia hace poco. Inténtalo más tarde.',
    error: 'Algo salió mal. Inténtalo de nuevo.',
    loadError: 'No se pudo cargar el estado de la exportación.',
    loading: 'Cargando...',
    retry: 'Reintentar',
  },
  marketing: {
    title: 'Novedades y ofertas',
    summary:
      'Elige qué mensajes opcionales quieres recibir. Los mensajes de seguridad, cuenta y compras se envían siempre.',
    emailLabel: 'Correos de marketing',
    emailDescription: 'Novedades, eventos y ofertas especiales por correo.',
    pushLabel: 'Notificaciones promocionales',
    pushDescription: 'Ofertas y promociones como notificaciones push.',
    updatedAt: '(cambiado el {{date}})',
    saveError: 'No se pudo guardar tu elección. Inténtalo de nuevo.',
    loadError: 'No se pudieron cargar tus preferencias.',
    loading: 'Cargando...',
    retry: 'Reintentar',
  },
  unsubscribe: {
    title: 'Darse de baja',
    working: 'Actualizando tus preferencias...',
    doneTitle: 'Te has dado de baja.',
    doneText: 'Ya no recibirás correos de marketing de nuestra parte.',
    invalid:
      'Este enlace para darse de baja no es válido. Puedes cambiar tus opciones en Ajustes.',
    missing:
      'Este enlace está incompleto. Puedes cambiar tus opciones en Ajustes.',
    manage: 'Gestionar preferencias',
  },
  admin: {
    navLabel: 'Eliminación de cuentas',
    title: 'Solicitudes de eliminación de cuentas',
    description:
      'Solicitudes de usuarios, administradores y de la política de conservación. Procesar elimina la cuenta ahora; cancelar la conserva.',
    filterLabel: 'Filtrar por estado',
    all: 'Todas',
    statuses: {
      pending: 'Pendiente',
      processing: 'En proceso',
      completed: 'Completada',
      failed: 'Fallida',
      cancelled: 'Cancelada',
    },
    sources: {
      user: 'Usuario',
      admin: 'Administrador',
      retention: 'Política de conservación',
    },
    columns: {
      user: 'Usuario',
      status: 'Estado',
      source: 'Origen',
      requested: 'Solicitada',
      scheduled: 'Programada para',
      completed: 'Cerrada',
      actions: 'Acciones',
    },
    process: 'Eliminar ahora',
    cancel: 'Cancelar',
    confirmProcess: '¿Eliminar esta cuenta ahora? No se puede deshacer.',
    confirmCancel: '¿Cancelar esta solicitud de eliminación?',
    empty: 'No hay solicitudes en esta vista.',
    unknownUser: 'Usuario desconocido',
    loadError: 'No se pudieron cargar las solicitudes.',
    actionError: 'La acción falló. Inténtalo de nuevo.',
    retry: 'Reintentar',
    loading: 'Cargando...',
  },
};
