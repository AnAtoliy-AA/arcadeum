import { appConfig } from '../../../config/app-config';
import type { DeepPartial } from '../../base-types';
import type { SeoMessages } from './en';

const APP = appConfig.appName;

export const es: DeepPartial<SeoMessages> = {
  home: {
    title: `${APP} - Juegos de mesa, cartas y minijuegos gratis online`,
    description: `Juega gratis a juegos de mesa, juegos de cartas y minijuegos multijugador con amigos en ${APP}. Ajedrez, Batalla Naval, Damas, Cascade, 2048 y más - crea una sala y juega en tu navegador. Sin descargas.`,
    badge: 'Juega con amigos o con IA',
  },
  games: {
    title: `Juegos de Mesa, Cartas y Minijuegos Gratis · ${APP}`,
    description: `Explora el catálogo completo de juegos multijugador online en ${APP}. Juega ajedrez, batalla naval, damas, cascade, 2048 y más en tu navegador sin descargas.`,
  },
  rooms: {
    title: `Salas de Juego en Vivo · ${APP}`,
    description: `Explora salas de juego activas en ${APP}. Únete a partidas abiertas con jugadores de todo el mundo o crea salas privadas para amigos.`,
  },
  gameCreate: {
    title: `Crear una sala · ${APP}`,
    description: `Configura una nueva sala pública o privada en ${APP}. Elige un juego, selecciona una variante e invita a tus amigos a jugar en segundos.`,
  },
  gameRoom: {
    title: `Sala de juego · ${APP}`,
    description: `Únete a una sala en vivo en ${APP}, toma asiento y empieza a jugar - o conviértete en espectador.`,
  },
  arcadePetLanding: {
    title: `ArcadePet - Mascota virtual gratis en línea · ${APP}`,
    description: `Cría, alimenta, entrena y evoluciona tu mascota virtual de píxeles en ${APP}. Gana premios jugando, juega minijuegos y sube de nivel.`,
  },
  criticalLanding: {
    title: `Critical · Juego de cartas explosivo gratis en línea · ${APP}`,
    description: `Juega gratis a Critical en línea en ${APP} - un juego de cartas estratégico donde robas, desactivas y sobrevives a la explosión. 2–5 jugadores, IA, mazos temáticos. Sin descarga, sin registro.`,
  },
  glimwormLanding: {
    title: `Glimworm · Juego de serpientes en arena gratis · ${APP}`,
    description: `Juega gratis a Glimworm en línea en ${APP} - un juego de arena de gusanos luminosos en tiempo real para hasta 10 jugadores. Desliza, sobrevive, come las luces. Desde el navegador, sin descarga.`,
  },
  ticTacToeLanding: {
    title: `Tres en raya · Multijugador · Tableros 3×3 – 9×9 · ${APP}`,
    description: `Juega al tres en raya multijugador en ${APP} - seis variantes temáticas, 2–4 jugadores, modo equipos opcional, bots desde el primer día. Gratis, salas instantáneas, sin descarga.`,
  },
  cascadeLanding: {
    title: `Cascade · Juego de cartas multijugador de descarte · ${APP}`,
    description: `Juega a Cascade en ${APP} - un juego de cartas de descarte con cadenas de Roba-Dos y Comodín +4 y cuatro temas visuales. 2–10 jugadores, salas instantáneas gratis, sin descarga.`,
  },
  chessLanding: {
    title: `Ajedrez · Multijugador · Estándar y Chess960 · ${APP}`,
    description: `Juega ajedrez en ${APP} - variantes estándar y Chess960, controles de tiempo, bots IA. Gratis, salas instantáneas, sin descargas.`,
  },
  checkersLanding: {
    title: `Damas · Multijugador · ${APP}`,
    description: `Juega damas en ${APP} - tablero 8×8 con capturas forzadas, saltos múltiples y promoción a rey. Gratis, salas instantáneas.`,
  },
  catDashLanding: {
    title: `Cat Dash · Carrera de gatos multijugador · ${APP}`,
    description: `Juega Cat Dash en ${APP} - carreras de gatos con dados, habilidades únicas y pistas temáticas. 2–6 jugadores, gratis.`,
  },
  pachisiLanding: {
    title: `Pachisi (Ludo) · Juego de mesa de carrera gratis · ${APP}`,
    description: `Juega Pachisi en línea en ${APP} - saca un seis, captura rivales, esquiva peligros y lleva tus cuatro fichas a casa. 2–4 jugadores, bots IA, salas gratis.`,
  },
  towerDefenseLanding: {
    title: `Defensa de torres · Juego de estrategia cooperativo gratis · ${APP}`,
    description: `Juega a Defensa de torres online en ${APP}: construye y mejora torres, forma equipo con amigos o bots y sobrevive a todas las oleadas. 1-4 jugadores, salas gratis al instante.`,
  },
  backgammonLanding: {
    title: `Backgammon · Juego de mesa multijugador gratis · ${APP}`,
    description: `Juega Backgammon en línea en ${APP} - tablero clásico de 24 puntos, dados, capturas al bar y bots IA. Gratis, sin descargas.`,
  },
  heartsLanding: {
    title: `Corazones · Juego de cartas multijugador gratis · ${APP}`,
    description: `Juega Corazones en línea en ${APP} - clásico juego de cartas de 4 jugadores con pass, Corazones, Reina de Espadas y oponentes IA. Gratis.`,
  },
  spadesLanding: {
    title: `Espadas · Juego de cartas multijugador gratis · ${APP}`,
    description: `Juega Espadas en línea en ${APP} - clásico juego de cartas por parejas de 4 jugadores con apuestas, Nil, bolsas y oponentes IA. Gratis.`,
  },
  seaBattleLanding: {
    title: `Batalla Naval Online Gratis (Hundir la Flota) · ${APP}`,
    description: `Juega a Batalla Naval online gratis en ${APP}. Partida rápida contra el bot, busca oponente o invita a tus amigos a una sala privada sin descargas.`,
  },
  battleshipLanding: {
    title: `Batalla Naval Online - Juega Gratis con Amigos o IA · ${APP}`,
    description: `Juega a Batalla Naval online gratis en ${APP}. Partida rápida contra el bot, encuentra un oponente o invita a amigos a una sala privada en una cuadrícula 10×10.`,
  },
  goLanding: {
    title: `Go · Juego de Tablero Multijugador Online Gratis · ${APP}`,
    description: `Juega al Go online en ${APP} - Baduk/Weiqi clásico en tableros de 9×9, 13×13 y 19×19 con capturas, regla de ko, puntuación por área e IA. Salas instantáneas gratis.`,
  },

  solitaireLanding: {
    title: `Solitario · Juego de Cartas Klondike Gratis Online · ${APP}`,
    description: `Juega al Solitario (Klondike) online en ${APP} - el rompecabezas de cartas clásico para un jugador con puntuación, cronómetro y progreso guardado. Gratis, instantáneo, sin descarga.`,
  },
  minesweeperLanding: {
    title: `Buscaminas · Juego de Rompecabezas Clásico Gratis Online · ${APP}`,
    description: `Juega al Buscaminas online en ${APP} - tableros de principiante a experto con banderas, cronómetro y progreso guardado. Gratis, instantáneo, sin descarga.`,
  },
  minesweeperPlay: {
    title: `Jugar Buscaminas · ${APP}`,
    description: `Juega al Buscaminas en ${APP} - revela casillas seguras, marca minas y limpia el tablero. De principiante a experto, gratis.`,
  },
  sudokuLanding: {
    title: `Sudoku · Juego de Rompecabezas Numérico Gratis Online · ${APP}`,
    description: `Juega al Sudoku online en ${APP} - niveles fácil, medio y difícil con solución única, notas a lápiz y progreso guardado. Gratis, instantáneo, sin descarga.`,
  },
  game2048Landing: {
    title: `2048 · Juego de Rompecabezas de Fichas Gratis Online · ${APP}`,
    description: `Juega al 2048 online en ${APP} - desliza y fusiona fichas numeradas en una cuadrícula 4×4, bate tu récord y sigue más allá del 2048. Gratis, instantáneo, sin descarga.`,
  },
  settings: {
    title: `Ajustes · ${APP}`,
    description: `Personaliza tu experiencia en ${APP}: apariencia, tema, idioma y preferencias de descarga.`,
  },
  history: {
    title: `Historial de partidas · ${APP}`,
    description: `Revisa tus partidas anteriores en ${APP}, repite sesiones y vuelve a vivir los resultados con amigos.`,
  },
  stats: {
    title: `Estadísticas del jugador · ${APP}`,
    description: `Sigue tus estadísticas en ${APP}: partidas jugadas, victorias, derrotas y progresión en cada juego.`,
  },
  referrals: {
    title: `Invita a amigos · Recompensas por referidos · ${APP}`,
    description: `Invita a tus amigos a ${APP} y gana recompensas por referidos. Comparte tu enlace y desbloquea ventajas cosméticas.`,
  },
  leaderboards: {
    title: `Clasificaciones · ${APP}`,
    description: `Mira quién está arriba en cada modo de juego de ${APP}. Sube en las clasificaciones y compite con amigos.`,
  },
  friends: {
    title: `Amigos · ${APP}`,
    description: `Administra tu lista de amigos en ${APP}, envía solicitudes y mira quién está en línea.`,
  },
  clans: {
    title: `Clanes · ${APP}`,
    description: `Únete o crea clanes en ${APP}, forma equipo con otros jugadores, escala en las clasificaciones de clanes y domina junto.`,
  },
  events: {
    title: `Noches de juego comunitarias y eventos · ${APP}`,
    description: `Únete a noches de juegos comunitarias programadas en ${APP}. Compite en juegos destacados, sube en la tabla de clasificación en vivo y gana recompensas exclusivas.`,
  },
  tournaments: {
    title: `Torneos · ${APP}`,
    description: `Compite en torneos programados en ${APP}, sigue los brackets en vivo y descubre los próximos eventos.`,
  },
  rewards: {
    title: `Recompensas diarias · ${APP}`,
    description: `Reclama recompensas diarias en ${APP}: gana monedas, sellos y cosméticos simplemente por pasar cada día.`,
  },
  wallet: {
    title: `Cartera y saldo · ${APP}`,
    description: `Gestiona tu cartera de ${APP}: consulta tu saldo de monedas, el historial de transacciones y tu inventario cosmético.`,
  },
  token: {
    title: `Token · ${APP}`,
    description: `Descubre el token ${APP} en Solana: gana jugando o en premios de torneos, gástalos en la tienda.`,
  },
  shop: {
    title: `Tienda · Cosméticos y mejoras · ${APP}`,
    description: `Explora la tienda de ${APP}: desbloquea avatares, insignias, colores de nombre y packs para personalizar tu perfil.`,
  },
  payment: {
    title: `Pago · ${APP}`,
    description: `Recarga tu saldo en ${APP} de forma segura o compra una suscripción. Procesado por proveedores de pago de confianza.`,
  },
  paymentSuccess: {
    title: `Pago exitoso · ${APP}`,
    description: `Tu pago en ${APP} se ha completado correctamente. Tu saldo se ha actualizado y puedes volver a jugar.`,
  },
  paymentCancel: {
    title: `Pago cancelado · ${APP}`,
    description: `Tu pago en ${APP} fue cancelado. No se realizaron cargos; puedes intentarlo de nuevo cuando quieras.`,
  },
  notes: {
    title: `Mensajes de la comunidad · ${APP}`,
    description: `Lee los mensajes de apoyo de la comunidad de ${APP} - y añade el tuyo si has contribuido al proyecto.`,
  },
  chats: {
    title: `Chats · ${APP}`,
    description: `Continúa tus conversaciones en ${APP}: envía mensajes a amigos, organiza partidas y mantén la charla entre juegos.`,
  },
  chat: {
    title: `Chat · ${APP}`,
    description: `Mensajería directa en ${APP}: habla con amigos, coordina partidas y comparte notas rápidas.`,
  },
  authForgot: {
    title: `Forgot Password · ${APP}`,
    description: `Reset your ${APP} password.`,
  },
  authReset: {
    title: `Reset Password · ${APP}`,
    description: `Set a new password for your ${APP} account.`,
  },
  auth: {
    title: `Iniciar sesión · ${APP}`,
    description: `Inicia sesión en ${APP} o crea una cuenta para unirte a partidas, seguir tu progreso y chatear con amigos.`,
  },
  support: {
    title: `Soporte · ${APP}`,
    description: `¿Necesitas ayuda con ${APP}? Consulta las preguntas frecuentes, contacta a nuestro equipo o apoya el proyecto.`,
  },
  contact: {
    title: `Contáctanos · ${APP}`,
    description: `¿Tienes comentarios, un reporte de error o una idea de colaboración? Contacta al equipo de ${APP}: leemos cada mensaje.`,
  },
  help: {
    title: `Centro de ayuda · ${APP}`,
    description: `Explora el centro de ayuda de ${APP} con guías sobre cuentas, juegos y solución de problemas.`,
  },
  terms: {
    title: `Términos del servicio · ${APP}`,
    description: `Consulta los términos del servicio que rigen el uso de la plataforma ${APP}.`,
  },
  privacy: {
    title: `Política de privacidad · ${APP}`,
    description: `Descubre cómo ${APP} recopila, utiliza y protege tus datos personales, explicado en lenguaje claro.`,
  },
  cookies: {
    title: `Política de cookies · ${APP}`,
    description: `Cómo usa ${APP} las cookies y tecnologías similares, y cómo puedes controlarlas.`,
  },
  refunds: {
    title: `Política de Reembolsos · ${APP}`,
    description: `Cómo funcionan los reembolsos y el derecho de desistimiento de 14 días para compras en ${APP}.`,
  },
  legalNotice: {
    title: `Aviso Legal · ${APP}`,
    description: `Quién opera ${APP}: datos de la empresa, contacto e información legal.`,
  },
  accessibility: {
    title: `Declaración de Accesibilidad · ${APP}`,
    description: `Lo accesible que es ${APP}, sus limitaciones conocidas y cómo informar de problemas de accesibilidad.`,
  },
  licenses: {
    title: `Licencias de código abierto · ${APP}`,
    description: `Software de código abierto que usa ${APP} y sus licencias.`,
  },
  legal: {
    title: `Documentos legales · ${APP}`,
    description: `Todos los documentos legales de ${APP} con su versión actual y última actualización.`,
  },
  blog: {
    title: `Blog · ${APP}`,
    description: `Novedades, notas internas y análisis de funciones del equipo de ${APP}.`,
  },
  community: {
    title: `Comunidad · ${APP}`,
    description: `Únete a la comunidad de ${APP}: Discord, Telegram y nuestros canales para jugadores y patrocinadores.`,
  },
  developers: {
    title: `Desarrolladores · ${APP}`,
    description: `Conoce al equipo que está construyendo ${APP} y descubre cómo participar.`,
  },
  features: {
    title: `Características de la Plataforma · ${APP}`,
    description: `Descubre todas las características de ${APP} - 20+ juegos multijugador, rankings, funciones sociales, economía, seguridad y SEO.`,
  },
  admin: {
    title: `Admin · ${APP}`,
    description: `Controles administrativos de ${APP}.`,
  },
  playerProfile: {
    title: `Perfil del jugador · ${APP}`,
    description: `Consulta el rango, las estadísticas y las partidas recientes de este jugador en ${APP}.`,
  },
  dailyChessPuzzle: {
    title: `Problema Diario de Ajedrez · Desafío Diario Gratis · ${APP}`,
    description: `Resuelve el problema diario de ajedrez gratis en ${APP}. Un nuevo problema táctico cada 24 horas con seguimiento de racha diaria y progreso de puntuación.`,
  },
  notFound: {
    title: `Página no encontrada · ${APP}`,
    description: `La página que buscas no existe en ${APP}. Explora nuestros juegos o vuelve al inicio.`,
  },
};
