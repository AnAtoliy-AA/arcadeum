/**
 * Age gate copy (auth.ageGate.*). Neutral wording: never hints at the
 * minimum age before the user answers, and never nudges toward an answer.
 */
export const ageGateEn = {
  legend: 'Date of birth',
  month: 'Month',
  year: 'Year',
  monthPlaceholder: 'Select month',
  yearPlaceholder: 'Select year',
  hint: 'We ask once to apply the right protections. We keep only your birth month and year.',
  required: 'Please select your month and year of birth.',
  invalid: 'Please select a valid date of birth.',
  underMinimum:
    'Sorry, you need to be at least {{age}} to create an account on {{appName}}.',
  promptTitle: 'When were you born?',
  promptBody:
    'We ask once so {{appName}} can set up the right protections for your age.',
  promptVisibility:
    'Until you answer, other players see you as "Private player" and some features stay limited.',
  promptPrivacy: 'We only keep your birth month and year, never the full date.',
  promptChooseBoth: 'Choose a month and a year to continue.',
  submit: 'Continue',
  submitting: 'Saving...',
  signOut: 'Sign out',
  error: 'Could not save your answer. Please try again.',
  lockedTitle: 'Account unavailable',
  lockedBody:
    'You need to be at least {{age}} to use an account on {{appName}}, so this account has been locked. If this is a mistake, contact support.',
  guestTitle: 'Confirm your age to chat',
  guestBody: 'Guests confirm their month and year of birth before using chat.',
  guestBlocked: 'Chat is not available for this guest session.',
  guestSubmit: 'Confirm',
  restricted: {
    undeclared: 'Confirm your date of birth to use this feature.',
    purchases: 'Purchases are not available for this account.',
    crypto: 'Crypto features are not available for this account.',
    prizeTournaments: 'Prize tournaments are not available for this account.',
    chat: 'Chat is not available for this account.',
    generic: 'This feature is not available for this account.',
  },
  admin: {
    button: 'Age',
    title: 'Age status',
    loading: 'Loading age status...',
    error: 'Could not load the age status.',
    declared: 'Declared',
    notDeclared: 'Not declared yet',
    band: 'Band',
    birth: 'Birth month and year',
    age: 'Age (lower bound)',
    country: 'Country',
    consentAge: 'Digital consent age',
    source: 'Source',
    declaredAt: 'Declared at',
    mode: 'Policy mode',
    reset: 'Reset declaration',
    resetHint:
      'The user will be asked again on next sign-in. An age lock is lifted.',
    close: 'Close',
    unknown: 'Unknown',
    bands: {
      undeclared: 'Undeclared (restricted)',
      under_minimum: 'Under minimum age (locked)',
      minor_restricted: 'Minor, restricted mode',
      minor: 'Minor',
      adult: 'Adult',
    },
    sources: {
      registration: 'Registration',
      sign_in_prompt: 'Sign-in prompt',
      guest: 'Guest',
      admin: 'Admin',
    },
  },
};

type AgeGateMessages = typeof ageGateEn;

export const ageGateRu: AgeGateMessages = {
  legend: 'Дата рождения',
  month: 'Месяц',
  year: 'Год',
  monthPlaceholder: 'Выберите месяц',
  yearPlaceholder: 'Выберите год',
  hint: 'Мы спрашиваем один раз, чтобы применить нужные меры защиты. Мы храним только месяц и год рождения.',
  required: 'Выберите месяц и год рождения.',
  invalid: 'Выберите корректную дату рождения.',
  underMinimum:
    'К сожалению, для создания аккаунта в {{appName}} вам должно быть не менее {{age}} лет.',
  promptTitle: 'Когда вы родились?',
  promptBody:
    'Мы спрашиваем один раз, чтобы {{appName}} настроил подходящую для вашего возраста защиту.',
  promptVisibility:
    'Пока вы не ответите, другие игроки видят вас как «Скрытый игрок», а часть функций ограничена.',
  promptPrivacy: 'Мы храним только месяц и год рождения, без точной даты.',
  promptChooseBoth: 'Выберите месяц и год, чтобы продолжить.',
  submit: 'Продолжить',
  submitting: 'Сохранение...',
  signOut: 'Выйти',
  error: 'Не удалось сохранить ответ. Попробуйте ещё раз.',
  lockedTitle: 'Аккаунт недоступен',
  lockedBody:
    'Для использования аккаунта в {{appName}} вам должно быть не менее {{age}} лет, поэтому этот аккаунт заблокирован. Если это ошибка, свяжитесь с поддержкой.',
  guestTitle: 'Подтвердите возраст, чтобы пользоваться чатом',
  guestBody:
    'Гости подтверждают месяц и год рождения перед использованием чата.',
  guestBlocked: 'Чат недоступен для этой гостевой сессии.',
  guestSubmit: 'Подтвердить',
  restricted: {
    undeclared: 'Подтвердите дату рождения, чтобы пользоваться этой функцией.',
    purchases: 'Покупки недоступны для этого аккаунта.',
    crypto: 'Криптовалютные функции недоступны для этого аккаунта.',
    prizeTournaments: 'Призовые турниры недоступны для этого аккаунта.',
    chat: 'Чат недоступен для этого аккаунта.',
    generic: 'Эта функция недоступна для этого аккаунта.',
  },
  admin: {
    button: 'Возраст',
    title: 'Возрастной статус',
    loading: 'Загрузка возрастного статуса...',
    error: 'Не удалось загрузить возрастной статус.',
    declared: 'Указан',
    notDeclared: 'Ещё не указан',
    band: 'Категория',
    birth: 'Месяц и год рождения',
    age: 'Возраст (не менее)',
    country: 'Страна',
    consentAge: 'Возраст цифрового согласия',
    source: 'Источник',
    declaredAt: 'Дата указания',
    mode: 'Режим политики',
    reset: 'Сбросить ответ',
    resetHint:
      'Пользователя спросят снова при следующем входе. Возрастная блокировка снимается.',
    close: 'Закрыть',
    unknown: 'Неизвестно',
    bands: {
      undeclared: 'Не указан (ограничен)',
      under_minimum: 'Младше минимального возраста (заблокирован)',
      minor_restricted: 'Несовершеннолетний, ограниченный режим',
      minor: 'Несовершеннолетний',
      adult: 'Взрослый',
    },
    sources: {
      registration: 'Регистрация',
      sign_in_prompt: 'Запрос при входе',
      guest: 'Гость',
      admin: 'Администратор',
    },
  },
};

export const ageGateEs: AgeGateMessages = {
  legend: 'Fecha de nacimiento',
  month: 'Mes',
  year: 'Año',
  monthPlaceholder: 'Selecciona el mes',
  yearPlaceholder: 'Selecciona el año',
  hint: 'Lo preguntamos una sola vez para aplicar las protecciones adecuadas. Solo guardamos tu mes y año de nacimiento.',
  required: 'Selecciona tu mes y año de nacimiento.',
  invalid: 'Selecciona una fecha de nacimiento válida.',
  underMinimum:
    'Lo sentimos, necesitas tener al menos {{age}} años para crear una cuenta en {{appName}}.',
  promptTitle: '¿Cuándo naciste?',
  promptBody:
    'Lo preguntamos una sola vez para que {{appName}} aplique las protecciones adecuadas a tu edad.',
  promptVisibility:
    'Hasta que respondas, otros jugadores te ven como «Jugador privado» y algunas funciones siguen limitadas.',
  promptPrivacy:
    'Solo guardamos tu mes y año de nacimiento, nunca la fecha completa.',
  promptChooseBoth: 'Elige un mes y un año para continuar.',
  submit: 'Continuar',
  submitting: 'Guardando...',
  signOut: 'Cerrar sesión',
  error: 'No se pudo guardar tu respuesta. Inténtalo de nuevo.',
  lockedTitle: 'Cuenta no disponible',
  lockedBody:
    'Necesitas tener al menos {{age}} años para usar una cuenta en {{appName}}, por lo que esta cuenta se ha bloqueado. Si es un error, contacta con soporte.',
  guestTitle: 'Confirma tu edad para usar el chat',
  guestBody:
    'Los invitados confirman su mes y año de nacimiento antes de usar el chat.',
  guestBlocked: 'El chat no está disponible para esta sesión de invitado.',
  guestSubmit: 'Confirmar',
  restricted: {
    undeclared: 'Confirma tu fecha de nacimiento para usar esta función.',
    purchases: 'Las compras no están disponibles para esta cuenta.',
    crypto:
      'Las funciones de criptomonedas no están disponibles para esta cuenta.',
    prizeTournaments:
      'Los torneos con premios no están disponibles para esta cuenta.',
    chat: 'El chat no está disponible para esta cuenta.',
    generic: 'Esta función no está disponible para esta cuenta.',
  },
  admin: {
    button: 'Edad',
    title: 'Estado de edad',
    loading: 'Cargando estado de edad...',
    error: 'No se pudo cargar el estado de edad.',
    declared: 'Declarada',
    notDeclared: 'Aún no declarada',
    band: 'Categoría',
    birth: 'Mes y año de nacimiento',
    age: 'Edad (mínima)',
    country: 'País',
    consentAge: 'Edad de consentimiento digital',
    source: 'Origen',
    declaredAt: 'Declarada el',
    mode: 'Modo de la política',
    reset: 'Restablecer declaración',
    resetHint:
      'Se le volverá a preguntar al usuario en el próximo inicio de sesión. Se levanta el bloqueo por edad.',
    close: 'Cerrar',
    unknown: 'Desconocido',
    bands: {
      undeclared: 'No declarada (restringida)',
      under_minimum: 'Menor de la edad mínima (bloqueada)',
      minor_restricted: 'Menor, modo restringido',
      minor: 'Menor',
      adult: 'Adulto',
    },
    sources: {
      registration: 'Registro',
      sign_in_prompt: 'Solicitud al iniciar sesión',
      guest: 'Invitado',
      admin: 'Administrador',
    },
  },
};

export const ageGateFr: AgeGateMessages = {
  legend: 'Date de naissance',
  month: 'Mois',
  year: 'Année',
  monthPlaceholder: 'Choisir le mois',
  yearPlaceholder: "Choisir l'année",
  hint: 'Nous le demandons une seule fois pour appliquer les protections adaptées. Nous ne conservons que votre mois et votre année de naissance.',
  required: 'Veuillez choisir votre mois et votre année de naissance.',
  invalid: 'Veuillez choisir une date de naissance valide.',
  underMinimum:
    'Désolé, vous devez avoir au moins {{age}} ans pour créer un compte sur {{appName}}.',
  promptTitle: 'Quand êtes-vous né(e) ?',
  promptBody:
    'Nous le demandons une seule fois pour que {{appName}} applique les protections adaptées à votre âge.',
  promptVisibility:
    "Tant que vous n'avez pas répondu, les autres joueurs vous voient comme « Joueur privé » et certaines fonctions restent limitées.",
  promptPrivacy:
    'Nous ne conservons que votre mois et votre année de naissance, jamais la date complète.',
  promptChooseBoth: 'Choisissez un mois et une année pour continuer.',
  submit: 'Continuer',
  submitting: 'Enregistrement...',
  signOut: 'Se déconnecter',
  error: "Impossible d'enregistrer votre réponse. Veuillez réessayer.",
  lockedTitle: 'Compte indisponible',
  lockedBody:
    "Vous devez avoir au moins {{age}} ans pour utiliser un compte sur {{appName}}, ce compte a donc été bloqué. S'il s'agit d'une erreur, contactez le support.",
  guestTitle: 'Confirmez votre âge pour utiliser le chat',
  guestBody:
    "Les invités confirment leur mois et leur année de naissance avant d'utiliser le chat.",
  guestBlocked: "Le chat n'est pas disponible pour cette session invité.",
  guestSubmit: 'Confirmer',
  restricted: {
    undeclared:
      'Confirmez votre date de naissance pour utiliser cette fonctionnalité.',
    purchases: 'Les achats ne sont pas disponibles pour ce compte.',
    crypto:
      'Les fonctionnalités crypto ne sont pas disponibles pour ce compte.',
    prizeTournaments:
      'Les tournois à prix ne sont pas disponibles pour ce compte.',
    chat: "Le chat n'est pas disponible pour ce compte.",
    generic: "Cette fonctionnalité n'est pas disponible pour ce compte.",
  },
  admin: {
    button: 'Âge',
    title: "Statut d'âge",
    loading: "Chargement du statut d'âge...",
    error: "Impossible de charger le statut d'âge.",
    declared: 'Déclaré',
    notDeclared: 'Pas encore déclaré',
    band: 'Catégorie',
    birth: 'Mois et année de naissance',
    age: 'Âge (minimum)',
    country: 'Pays',
    consentAge: 'Âge du consentement numérique',
    source: 'Origine',
    declaredAt: 'Déclaré le',
    mode: 'Mode de la politique',
    reset: 'Réinitialiser la déclaration',
    resetHint:
      "La question sera reposée à la prochaine connexion. Le blocage lié à l'âge est levé.",
    close: 'Fermer',
    unknown: 'Inconnu',
    bands: {
      undeclared: 'Non déclaré (restreint)',
      under_minimum: "Sous l'âge minimum (bloqué)",
      minor_restricted: 'Mineur, mode restreint',
      minor: 'Mineur',
      adult: 'Adulte',
    },
    sources: {
      registration: 'Inscription',
      sign_in_prompt: 'Demande à la connexion',
      guest: 'Invité',
      admin: 'Administrateur',
    },
  },
};

export const ageGateBy: AgeGateMessages = {
  legend: 'Дата нараджэння',
  month: 'Месяц',
  year: 'Год',
  monthPlaceholder: 'Абярыце месяц',
  yearPlaceholder: 'Абярыце год',
  hint: 'Мы пытаемся адзін раз, каб ужыць патрэбныя меры абароны. Мы захоўваем толькі месяц і год нараджэння.',
  required: 'Абярыце месяц і год нараджэння.',
  invalid: 'Абярыце карэктную дату нараджэння.',
  underMinimum:
    'На жаль, каб стварыць акаўнт у {{appName}}, вам павінна быць не менш за {{age}} гадоў.',
  promptTitle: 'Калі вы нарадзіліся?',
  promptBody:
    'Мы пытаемся адзін раз, каб {{appName}} наладзіў абарону, патрэбную для вашага ўзросту.',
  promptVisibility:
    'Пакуль вы не адкажаце, іншыя гульцы бачаць вас як «Схаваны гулец», а частка функцый абмежавана.',
  promptPrivacy:
    'Мы захоўваем толькі месяц і год нараджэння, без дакладнай даты.',
  promptChooseBoth: 'Абярыце месяц і год, каб працягнуць.',
  submit: 'Працягнуць',
  submitting: 'Захаванне...',
  signOut: 'Выйсці',
  error: 'Не ўдалося захаваць адказ. Паспрабуйце яшчэ раз.',
  lockedTitle: 'Акаўнт недаступны',
  lockedBody:
    'Каб карыстацца акаўнтам у {{appName}}, вам павінна быць не менш за {{age}} гадоў, таму гэты акаўнт заблакаваны. Калі гэта памылка, звярніцеся ў падтрымку.',
  guestTitle: 'Пацвердзіце ўзрост, каб карыстацца чатам',
  guestBody:
    'Госці пацвярджаюць месяц і год нараджэння перад выкарыстаннем чата.',
  guestBlocked: 'Чат недаступны для гэтай гасцявой сесіі.',
  guestSubmit: 'Пацвердзіць',
  restricted: {
    undeclared: 'Пацвердзіце дату нараджэння, каб карыстацца гэтай функцыяй.',
    purchases: 'Пакупкі недаступныя для гэтага акаўнта.',
    crypto: 'Крыптавалютныя функцыі недаступныя для гэтага акаўнта.',
    prizeTournaments: 'Прызавыя турніры недаступныя для гэтага акаўнта.',
    chat: 'Чат недаступны для гэтага акаўнта.',
    generic: 'Гэтая функцыя недаступная для гэтага акаўнта.',
  },
  admin: {
    button: 'Узрост',
    title: 'Узроставы статус',
    loading: 'Загрузка ўзроставага статусу...',
    error: 'Не ўдалося загрузіць узроставы статус.',
    declared: 'Пазначаны',
    notDeclared: 'Яшчэ не пазначаны',
    band: 'Катэгорыя',
    birth: 'Месяц і год нараджэння',
    age: 'Узрост (не менш за)',
    country: 'Краіна',
    consentAge: 'Узрост лічбавай згоды',
    source: 'Крыніца',
    declaredAt: 'Дата',
    mode: 'Рэжым палітыкі',
    reset: 'Скінуць адказ',
    resetHint:
      'Карыстальніка спытаюць зноў пры наступным уваходзе. Узроставая блакіроўка здымаецца.',
    close: 'Закрыць',
    unknown: 'Невядома',
    bands: {
      undeclared: 'Не пазначаны (абмежаваны)',
      under_minimum: 'Маладзейшы за мінімальны ўзрост (заблакаваны)',
      minor_restricted: 'Непаўналетні, абмежаваны рэжым',
      minor: 'Непаўналетні',
      adult: 'Дарослы',
    },
    sources: {
      registration: 'Рэгістрацыя',
      sign_in_prompt: 'Запыт пры ўваходзе',
      guest: 'Госць',
      admin: 'Адміністратар',
    },
  },
};
