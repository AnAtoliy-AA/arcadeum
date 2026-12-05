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
    pendingText: 'Tu cuenta se eliminará el {date}.',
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
      'Tu cuenta se elimina {days} días después de confirmar. Hasta entonces puedes cancelar aquí o en Ajustes.',
    graceNone: 'Tu cuenta se elimina justo después de confirmar.',
    signInPrompt: 'Inicia sesión en la cuenta que quieres eliminar.',
    signIn: 'Iniciar sesión',
    form: {
      confirmLabel: 'Escribe tu nombre de usuario ({username}) para confirmar',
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
};
