import type { DeepPartial } from '../base-types';

export const en = {
  dashboard: {
    title: 'Invite Friends',
    subtitle:
      'Share your referral code with friends. Earn cosmetic badges and early access to upcoming decks!',
  },
  shareCard: {
    title: 'Your Referral Code',
    copy: 'Copy',
    copied: 'Copied!',
    linkLabel: 'Share link:',
  },
  progressCard: {
    title: 'Your Progress',
    nextAt: 'Next reward at {{count}} invites',
    allUnlocked: 'All rewards unlocked! 🎉',
    friendsInvited: 'Friends invited',
    remaining: '{{count}} more to go',
  },
  rewardsCard: {
    title: 'Rewards',
    tierTitle: 'Invite {{count}} friends',
    unlocked: 'Unlocked',
    locked: 'Locked',
  },
  unauthenticated: {
    title: 'Sign in to invite friends and earn rewards',
  },
  loading: 'Loading referrals...',
  error: {
    title: 'Could not load referral data',
  },
  nav: {
    inviteFriends: 'Invite Friends',
  },
  coinReward: {
    perFriend: '+{{coins}} coins per friend',
    tierBonus: '+{{coins}} coin bonus',
    totalEarnedLabel: 'Coins earned from referrals',
  },
  challenge: {
    eyebrow: 'Friend challenge',
    titleNamed: '{{name}} challenges you to {{game}}',
    titleAnon: 'A friend challenges you to {{game}}',
    subtitle: 'Your friend is waiting. Join in one tap and start playing.',
    accept: 'Accept challenge',
    accepting: 'Joining...',
    stepsTitle: 'How it works',
    step1: 'Tap accept. No account needed.',
    step2: 'Play the match as a guest.',
    step3: 'Sign up afterwards to save your results and earn rewards.',
    guestNote:
      'Guests play for free. Chat unlocks after you confirm your age. Nothing to buy.',
    endedTitle: 'This challenge has ended',
    endedBody: 'The match is over, but you can start your own {{game}} game.',
    expiredTitle: 'This challenge link expired',
    expiredBody:
      'Links stay valid for 7 days. Ask your friend for a new one or start a game yourself.',
    notFoundTitle: 'Challenge not found',
    notFoundBody:
      'The link may be mistyped. Browse our games and start one yourself.',
    playOwn: 'Play {{game}}',
    browseGames: 'Browse games',
    error: 'Could not join the challenge. Please try again.',
    shareTitle: 'Challenge me in {{game}}!',
    shareText: 'I challenge you to {{game}}! Think you can beat me?',
  },
};

export const es = {
  dashboard: {
    title: 'Invitar Amigos',
    subtitle:
      '¡Comparte tu código de referencia con amigos. Gana insignias cosméticas y acceso anticipado a los próximos mazos!',
  },
  shareCard: {
    title: 'Tu Código de Referencia',
    copy: 'Copiar',
    copied: '¡Copiado!',
    linkLabel: 'Enlace para compartir:',
  },
  progressCard: {
    title: 'Tu Progreso',
    nextAt: 'Próxima recompensa a {{count}} invitaciones',
    allUnlocked: '¡Todas las recompensas desbloqueadas! 🎉',
    friendsInvited: 'Amigos invitados',
    remaining: '{{count}} más por lograr',
  },
  rewardsCard: {
    title: 'Recompensas',
    tierTitle: 'Invita a {{count}} amigos',
    unlocked: 'Desbloqueado',
    locked: 'Bloqueado',
  },
  unauthenticated: {
    title: 'Inicia sesión para invitar amigos y ganar recompensas',
  },
  loading: 'Cargando referencias...',
  error: {
    title: 'No se pudieron cargar los datos de referencia',
  },
  nav: {
    inviteFriends: 'Invitar Amigos',
  },
  coinReward: {
    perFriend: '+{{coins}} monedas por amigo',
    tierBonus: 'Bono de +{{coins}} monedas',
    totalEarnedLabel: 'Monedas ganadas por referidos',
  },
  challenge: {
    eyebrow: 'Desafío de un amigo',
    titleNamed: '{{name}} te desafía a {{game}}',
    titleAnon: 'Un amigo te desafía a {{game}}',
    subtitle:
      'Tu amigo te está esperando. Únete con un toque y empieza a jugar.',
    accept: 'Aceptar desafío',
    accepting: 'Uniéndote...',
    stepsTitle: 'Cómo funciona',
    step1: 'Toca aceptar. No necesitas cuenta.',
    step2: 'Juega la partida como invitado.',
    step3:
      'Después regístrate para guardar tus resultados y ganar recompensas.',
    guestNote:
      'Los invitados juegan gratis. El chat se activa al confirmar tu edad. No hay nada que comprar.',
    endedTitle: 'Este desafío ha terminado',
    endedBody:
      'La partida terminó, pero puedes empezar tu propia partida de {{game}}.',
    expiredTitle: 'El enlace del desafío caducó',
    expiredBody:
      'Los enlaces valen 7 días. Pide uno nuevo a tu amigo o empieza una partida tú mismo.',
    notFoundTitle: 'Desafío no encontrado',
    notFoundBody:
      'Puede que el enlace tenga un error. Explora los juegos y empieza uno.',
    playOwn: 'Jugar a {{game}}',
    browseGames: 'Ver juegos',
    error: 'No se pudo unir al desafío. Inténtalo de nuevo.',
    shareTitle: '¡Juega conmigo a {{game}}!',
    shareText: '¡Te desafío a {{game}}! ¿Crees que puedes ganarme?',
  },
};

export const fr = {
  dashboard: {
    title: 'Inviter des Amis',
    subtitle:
      'Partagez votre code de parrainage avec vos amis. Gagnez des badges cosmétiques et un accès anticipé aux prochains jeux!',
  },
  shareCard: {
    title: 'Votre Code de Parrainage',
    copy: 'Copier',
    copied: 'Copié!',
    linkLabel: 'Lien de partage:',
  },
  progressCard: {
    title: 'Votre Progression',
    nextAt: 'Prochaine récompense à {{count}} invitations',
    allUnlocked: 'Toutes les récompenses débloquées! 🎉',
    friendsInvited: 'Amis invités',
    remaining: 'Encore {{count}}',
  },
  rewardsCard: {
    title: 'Récompenses',
    tierTitle: 'Invitez {{count}} amis',
    unlocked: 'Débloqué',
    locked: 'Verrouillé',
  },
  unauthenticated: {
    title: 'Connectez-vous pour inviter des amis et gagner des récompenses',
  },
  loading: 'Chargement des parrainages...',
  error: {
    title: 'Impossible de charger les données de parrainage',
  },
  nav: {
    inviteFriends: 'Inviter des Amis',
  },
  coinReward: {
    perFriend: '+{{coins}} pièces par ami',
    tierBonus: 'Bonus de +{{coins}} pièces',
    totalEarnedLabel: 'Pièces gagnées via parrainage',
  },
  challenge: {
    eyebrow: "Défi d'un ami",
    titleNamed: '{{name}} vous défie à {{game}}',
    titleAnon: 'Un ami vous défie à {{game}}',
    subtitle: 'Votre ami vous attend. Rejoignez-le en un clic et jouez.',
    accept: 'Accepter le défi',
    accepting: 'Connexion...',
    stepsTitle: 'Comment ça marche',
    step1: 'Touchez accepter. Aucun compte requis.',
    step2: "Jouez la partie en tant qu'invité.",
    step3:
      'Inscrivez-vous ensuite pour sauvegarder vos résultats et gagner des récompenses.',
    guestNote:
      "Les invités jouent gratuitement. Le chat s'active après confirmation de votre âge. Rien à acheter.",
    endedTitle: 'Ce défi est terminé',
    endedBody:
      'La partie est finie, mais vous pouvez lancer votre propre partie de {{game}}.',
    expiredTitle: 'Le lien du défi a expiré',
    expiredBody:
      'Les liens restent valables 7 jours. Demandez-en un nouveau à votre ami ou lancez une partie.',
    notFoundTitle: 'Défi introuvable',
    notFoundBody:
      'Le lien contient peut-être une erreur. Parcourez les jeux et lancez-en un.',
    playOwn: 'Jouer à {{game}}',
    browseGames: 'Voir les jeux',
    error: 'Impossible de rejoindre le défi. Réessayez.',
    shareTitle: 'Joue contre moi à {{game}} !',
    shareText: 'Je te défie à {{game}} ! Tu crois pouvoir me battre ?',
  },
};

export const ru = {
  dashboard: {
    title: 'Пригласить друзей',
    subtitle:
      'Поделитесь реферальным кодом с друзьями. Получайте косметические значки и ранний доступ к предстоящим колодам!',
  },
  shareCard: {
    title: 'Ваш реферальный код',
    copy: 'Копировать',
    copied: 'Скопировано!',
    linkLabel: 'Ссылка для приглашения:',
  },
  progressCard: {
    title: 'Ваш прогресс',
    nextAt: 'Следующая награда при {{count}} приглашении(ях)',
    allUnlocked: 'Все награды разблокированы! 🎉',
    friendsInvited: 'Друзей приглашено',
    remaining: 'Ещё {{count}}',
  },
  rewardsCard: {
    title: 'Награды',
    tierTitle: 'Пригласите {{count}} друзей',
    unlocked: 'Разблокировано',
    locked: 'Заблокировано',
  },
  unauthenticated: {
    title: 'Войдите, чтобы приглашать друзей и получать награды',
  },
  loading: 'Загрузка рефералов...',
  error: {
    title: 'Не удалось загрузить данные о рефералах',
  },
  nav: {
    inviteFriends: 'Пригласить друзей',
  },
  coinReward: {
    perFriend: '+{{coins}} монет за друга',
    tierBonus: '+{{coins}} монет бонусом',
    totalEarnedLabel: 'Монеты заработанные за приглашения',
  },
  challenge: {
    eyebrow: 'Вызов от друга',
    titleNamed: '{{name}} бросает вам вызов в игре {{game}}',
    titleAnon: 'Друг бросает вам вызов в игре {{game}}',
    subtitle:
      'Друг уже ждёт. Присоединяйтесь одним нажатием и начинайте играть.',
    accept: 'Принять вызов',
    accepting: 'Подключаемся...',
    stepsTitle: 'Как это работает',
    step1: 'Нажмите «Принять». Аккаунт не нужен.',
    step2: 'Сыграйте партию как гость.',
    step3:
      'После игры зарегистрируйтесь, чтобы сохранить результаты и получать награды.',
    guestNote:
      'Гости играют бесплатно. Чат открывается после подтверждения возраста. Ничего покупать не нужно.',
    endedTitle: 'Этот вызов завершён',
    endedBody: 'Партия окончена, но вы можете начать свою игру {{game}}.',
    expiredTitle: 'Срок действия ссылки истёк',
    expiredBody:
      'Ссылки действуют 7 дней. Попросите друга прислать новую или начните игру сами.',
    notFoundTitle: 'Вызов не найден',
    notFoundBody:
      'Возможно, в ссылке опечатка. Выберите игру в каталоге и начните сами.',
    playOwn: 'Играть в {{game}}',
    browseGames: 'Каталог игр',
    error: 'Не удалось принять вызов. Попробуйте ещё раз.',
    shareTitle: 'Сыграй со мной в {{game}}!',
    shareText: 'Бросаю тебе вызов в {{game}}! Сможешь меня обыграть?',
  },
};

export const by = {
  dashboard: {
    title: 'Запрасіць сяброў',
    subtitle:
      'Падзяліцеся рэферальным кодам з сябрамі. Атрымлівайце касметычныя значкі і ранні доступ да будучых калод!',
  },
  shareCard: {
    title: 'Ваш рэферальны код',
    copy: 'Капіяваць',
    copied: 'Скапіявана!',
    linkLabel: 'Спасылка для запрашэння:',
  },
  progressCard: {
    title: 'Ваш прагрэс',
    nextAt: 'Наступная ўзнагарода пры {{count}} запрашэнні(ях)',
    allUnlocked: 'Усе ўзнагароды разблакіраваны! 🎉',
    friendsInvited: 'Сяброў запрошана',
    remaining: 'Яшчэ {{count}}',
  },
  rewardsCard: {
    title: 'Узнагароды',
    tierTitle: 'Запрасіце {{count}} сяброў',
    unlocked: 'Разблакіравана',
    locked: 'Заблакіравана',
  },
  unauthenticated: {
    title: 'Увайдзіце, каб запрашаць сяброў і атрымліваць узнагароды',
  },
  loading: 'Загрузка рэфералаў...',
  error: {
    title: 'Не ўдалося загрузіць дадзеныя пра рэфералы',
  },
  nav: {
    inviteFriends: 'Запрасіць сяброў',
  },
  coinReward: {
    perFriend: '+{{coins}} манет за сябра',
    tierBonus: '+{{coins}} манет бонусам',
    totalEarnedLabel: 'Манеты заробленыя за запрашэнні',
  },
  challenge: {
    eyebrow: 'Выклік ад сябра',
    titleNamed: '{{name}} кідае вам выклік у гульні {{game}}',
    titleAnon: 'Сябар кідае вам выклік у гульні {{game}}',
    subtitle: 'Сябар ужо чакае. Далучайцеся адным націскам і пачынайце гуляць.',
    accept: 'Прыняць выклік',
    accepting: 'Далучаемся...',
    stepsTitle: 'Як гэта працуе',
    step1: 'Націсніце «Прыняць». Акаўнт не патрэбны.',
    step2: 'Згуляйце партыю як госць.',
    step3:
      'Пасля гульні зарэгіструйцеся, каб захаваць вынікі і атрымліваць узнагароды.',
    guestNote:
      'Госці гуляюць бясплатна. Чат адкрываецца пасля пацверджання ўзросту. Нічога купляць не трэба.',
    endedTitle: 'Гэты выклік завершаны',
    endedBody: 'Партыя скончана, але вы можаце пачаць сваю гульню {{game}}.',
    expiredTitle: 'Тэрмін дзеяння спасылкі скончыўся',
    expiredBody:
      'Спасылкі дзейнічаюць 7 дзён. Папрасіце сябра даслаць новую або пачніце гульню самі.',
    notFoundTitle: 'Выклік не знойдзены',
    notFoundBody:
      'Магчыма, у спасылцы памылка. Выберыце гульню ў каталогу і пачніце самі.',
    playOwn: 'Гуляць у {{game}}',
    browseGames: 'Каталог гульняў',
    error: 'Не атрымалася прыняць выклік. Паспрабуйце яшчэ раз.',
    shareTitle: 'Згуляй са мной у {{game}}!',
    shareText: 'Кідаю табе выклік у {{game}}! Зможаш мяне абыграць?',
  },
};

export const referralsMessages = {
  en,
  es,
  fr,
  ru,
  by,
} as const;

export type ReferralsMessages = DeepPartial<typeof en>;
