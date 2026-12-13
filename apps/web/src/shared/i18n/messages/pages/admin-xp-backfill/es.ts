export const adminXpBackfillEs = {
  title: 'XP Backfill',
  subtitle:
    'Otorga XP por partidas terminadas que nunca lo recibieron. El paso 1 acredita partidas en vivo terminadas sin recompensas post-partida (XP y estadísticas, una vez por partida). El paso 2 completa el XP según las estadísticas de cada jugador. Usa la configuración de XP de cada juego.',
  form: {
    submit: 'Ejecutar Backfill',
    dryRun: 'Prueba (solo vista previa)',
    submitting: 'Ejecutando...',
  },
  result: {
    success: 'Backfill completado con éxito.',
    dryRun: 'Prueba completada - no se realizaron cambios.',
    affected: 'Usuarios actualizados',
    skipped: 'Usuarios omitidos',
    details: 'Detalles',
    noUsers: 'No se encontraron usuarios con estadísticas de juego.',
    close: 'Cerrar',
  },
  sessions: {
    title: 'Partidas en vivo (sin recompensa)',
    scanned: 'Sesiones revisadas',
    credited: 'Sesiones acreditadas',
    players: 'Jugadores',
    playerResults: 'Resultados de jugadores',
    totalXp: 'XP total',
    alreadyInStats: 'Ya en estadísticas (paso 2)',
    failures: 'Escrituras fallidas (ver logs del servidor)',
    range: 'Fechas de partidas',
    skipped: 'Sesiones omitidas',
    none: 'No hay partidas en vivo sin recompensa.',
    game: 'Juego',
    sessions: 'Sesiones',
    results: 'G / P / E',
    xp: 'XP',
    statsTitle: 'Ajuste por estadísticas (paso 2)',
  },
  confirm: {
    title: 'Confirmar XP Backfill',
    message:
      'Se acreditará XP por partidas en vivo terminadas sin recompensa y se completará el XP según las estadísticas. Cada partida se acredita una sola vez; repetirlo no añade nada. ¿Continuar?',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
  },
};

export type AdminXpBackfillI18n = typeof adminXpBackfillEs;
