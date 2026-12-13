/**
 * Notification i18n strings for push payload rendering.
 *
 * SOURCE OF TRUTH lives in:
 *   apps/web/src/shared/i18n/messages/notifications.ts
 *
 * Keep both files in sync. The BE copy exists so the push payload can be
 * rendered server-side without importing across packages. Same keys, same
 * params, same five locales (en / ru / es / fr / by).
 */

export type SupportedLocale = 'en' | 'ru' | 'es' | 'fr' | 'by';
export const SUPPORTED_LOCALES: readonly SupportedLocale[] = [
  'en',
  'ru',
  'es',
  'fr',
  'by',
] as const;

export type NotificationBundle = {
  notifications: {
    daily_reward_ready: { title: string; body: string };
    tournament_starting_soon: { title: string; body: string };
    tournament_registration_opened: { title: string; body: string };
    announcement_new: { title: string; body: string };
    friend_request: { title: string; body: string };
    friend_accepted: { title: string; body: string };
    game_invitation: { title: string; body: string };
    rematch_accepted: { title: string; body: string };
    rematch_declined: { title: string; body: string };
    gift_received: { title: string; body: string };
    moderation_report_actioned: { title: string; body: string };
    moderation_report_dismissed: { title: string; body: string };
    moderation_decision: { title: string; body: string };
    moderation_appeal_upheld: { title: string; body: string };
    moderation_appeal_reversed: { title: string; body: string };
  };
};

const en: NotificationBundle = {
  notifications: {
    daily_reward_ready: {
      title: 'Daily reward ready',
      body: 'Your streak is waiting - claim it now.',
    },
    tournament_starting_soon: {
      title: '{{name}} starts in {{minutes}} min',
      body: 'Get in before the bracket locks.',
    },
    tournament_registration_opened: {
      title: 'New tournament: {{name}}',
      body: 'Registration is open. Tap to view.',
    },
    announcement_new: {
      title: '{{title}}',
      body: '{{excerpt}}',
    },
    friend_request: {
      title: 'New friend request',
      body: '{{username}} wants to be your friend.',
    },
    friend_accepted: {
      title: 'Friend request accepted',
      body: '{{username}} accepted your friend request.',
    },
    game_invitation: {
      title: 'Game invitation',
      body: '{{hostName}} invited you to play {{gameId}}.',
    },
    rematch_accepted: {
      title: 'Rematch accepted',
      body: '{{opponentName}} accepted your rematch. Join game!',
    },
    rematch_declined: {
      title: 'Rematch declined',
      body: '{{opponentName}} declined the rematch.',
    },
    gift_received: {
      title: 'Gift from {{senderName}}',
      body: '{{itemName}}: {{message}}',
    },
    moderation_report_actioned: {
      title: 'Report {{reference}} reviewed',
      body: 'Thanks. We reviewed your report and took action under our rules.',
    },
    moderation_report_dismissed: {
      title: 'Report {{reference}} reviewed',
      body: 'We reviewed your report and found no violation of our rules.',
    },
    moderation_decision: {
      title: 'Moderation decision on your account',
      body: 'A moderator restricted your account or content. Open to read the reasons and how to appeal.',
    },
    moderation_appeal_upheld: {
      title: 'Appeal reviewed',
      body: 'We reviewed your appeal and kept the original decision.',
    },
    moderation_appeal_reversed: {
      title: 'Appeal accepted',
      body: 'We reviewed your appeal and reversed the decision.',
    },
  },
};

const ru: NotificationBundle = {
  notifications: {
    daily_reward_ready: {
      title: 'Награда дня готова',
      body: 'Не теряйте серию - заберите награду.',
    },
    tournament_starting_soon: {
      title: '{{name}} начнётся через {{minutes}} мин',
      body: 'Успейте присоединиться до закрытия сетки.',
    },
    tournament_registration_opened: {
      title: 'Новый турнир: {{name}}',
      body: 'Регистрация открыта. Нажмите, чтобы посмотреть.',
    },
    announcement_new: {
      title: '{{title}}',
      body: '{{excerpt}}',
    },
    friend_request: {
      title: 'Новая заявка в друзья',
      body: '{{username}} хочет добавить вас в друзья.',
    },
    friend_accepted: {
      title: 'Заявка в друзья принята',
      body: '{{username}} принял вашу заявку в друзья.',
    },
    game_invitation: {
      title: 'Приглашение в игру',
      body: '{{hostName}} пригласил вас в игру {{gameId}}.',
    },
    rematch_accepted: {
      title: 'Реванш принят',
      body: '{{opponentName}} принял реванш. Войдите в игру!',
    },
    rematch_declined: {
      title: 'Реванш отклонён',
      body: '{{opponentName}} отклонил реванш.',
    },
    gift_received: {
      title: 'Подарок от {{senderName}}',
      body: '{{itemName}}: {{message}}',
    },
    moderation_report_actioned: {
      title: 'Жалоба {{reference}} рассмотрена',
      body: 'Спасибо. Мы рассмотрели вашу жалобу и приняли меры по нашим правилам.',
    },
    moderation_report_dismissed: {
      title: 'Жалоба {{reference}} рассмотрена',
      body: 'Мы рассмотрели вашу жалобу и не нашли нарушений правил.',
    },
    moderation_decision: {
      title: 'Решение модерации по вашему аккаунту',
      body: 'Модератор ограничил ваш аккаунт или контент. Откройте, чтобы узнать причины и как подать апелляцию.',
    },
    moderation_appeal_upheld: {
      title: 'Апелляция рассмотрена',
      body: 'Мы рассмотрели вашу апелляцию и оставили решение в силе.',
    },
    moderation_appeal_reversed: {
      title: 'Апелляция принята',
      body: 'Мы рассмотрели вашу апелляцию и отменили решение.',
    },
  },
};

const es: NotificationBundle = {
  notifications: {
    daily_reward_ready: {
      title: 'Recompensa diaria lista',
      body: 'Tu racha te espera - recógela ahora.',
    },
    tournament_starting_soon: {
      title: '{{name}} comienza en {{minutes}} min',
      body: 'Entra antes de que se cierre el cuadro.',
    },
    tournament_registration_opened: {
      title: 'Nuevo torneo: {{name}}',
      body: 'La inscripción está abierta. Toca para ver.',
    },
    announcement_new: {
      title: '{{title}}',
      body: '{{excerpt}}',
    },
    friend_request: {
      title: 'Nueva solicitud de amistad',
      body: '{{username}} quiere ser tu amigo.',
    },
    friend_accepted: {
      title: 'Solicitud de amistad aceptada',
      body: '{{username}} aceptó tu solicitud de amistad.',
    },
    game_invitation: {
      title: 'Invitación a jugar',
      body: '{{hostName}} te invitó a jugar {{gameId}}.',
    },
    rematch_accepted: {
      title: 'Revancha aceptada',
      body: '{{opponentName}} aceptó tu revancha. ¡Únete a la partida!',
    },
    rematch_declined: {
      title: 'Revancha rechazada',
      body: '{{opponentName}} rechazó la revancha.',
    },
    gift_received: {
      title: 'Regalo de {{senderName}}',
      body: '{{itemName}}: {{message}}',
    },
    moderation_report_actioned: {
      title: 'Denuncia {{reference}} revisada',
      body: 'Gracias. Revisamos tu denuncia y tomamos medidas según nuestras normas.',
    },
    moderation_report_dismissed: {
      title: 'Denuncia {{reference}} revisada',
      body: 'Revisamos tu denuncia y no encontramos ninguna infracción de nuestras normas.',
    },
    moderation_decision: {
      title: 'Decisión de moderación sobre tu cuenta',
      body: 'Un moderador restringió tu cuenta o contenido. Ábrelo para ver los motivos y cómo apelar.',
    },
    moderation_appeal_upheld: {
      title: 'Apelación revisada',
      body: 'Revisamos tu apelación y mantuvimos la decisión original.',
    },
    moderation_appeal_reversed: {
      title: 'Apelación aceptada',
      body: 'Revisamos tu apelación y revertimos la decisión.',
    },
  },
};

const fr: NotificationBundle = {
  notifications: {
    daily_reward_ready: {
      title: 'Récompense quotidienne prête',
      body: 'Ta série t\u2019attend - récupère-la maintenant.',
    },
    tournament_starting_soon: {
      title: '{{name}} commence dans {{minutes}} min',
      body: 'Inscris-toi avant la fermeture du tableau.',
    },
    tournament_registration_opened: {
      title: 'Nouveau tournoi : {{name}}',
      body: 'Les inscriptions sont ouvertes. Touche pour voir.',
    },
    announcement_new: {
      title: '{{title}}',
      body: '{{excerpt}}',
    },
    friend_request: {
      title: "Nouvelle demande d'ami",
      body: '{{username}} veut être votre ami.',
    },
    friend_accepted: {
      title: "Demande d'ami acceptée",
      body: "{{username}} a accepté votre demande d'ami.",
    },
    game_invitation: {
      title: 'Invitation à jouer',
      body: '{{hostName}} vous a invité à jouer à {{gameId}}.',
    },
    rematch_accepted: {
      title: 'Revanche acceptée',
      body: '{{opponentName}} a accepté votre revanche. Rejoignez la partie !',
    },
    rematch_declined: {
      title: 'Revanche refusée',
      body: '{{opponentName}} a refusé la revanche.',
    },
    gift_received: {
      title: 'Cadeau de {{senderName}}',
      body: '{{itemName}}: {{message}}',
    },
    moderation_report_actioned: {
      title: 'Signalement {{reference}} examiné',
      body: 'Merci. Nous avons examiné votre signalement et pris des mesures conformément à nos règles.',
    },
    moderation_report_dismissed: {
      title: 'Signalement {{reference}} examiné',
      body: "Nous avons examiné votre signalement et n'avons constaté aucune infraction à nos règles.",
    },
    moderation_decision: {
      title: 'Décision de modération concernant votre compte',
      body: 'Un modérateur a restreint votre compte ou votre contenu. Ouvrez pour lire les motifs et comment faire appel.',
    },
    moderation_appeal_upheld: {
      title: 'Recours examiné',
      body: 'Nous avons examiné votre recours et maintenu la décision initiale.',
    },
    moderation_appeal_reversed: {
      title: 'Recours accepté',
      body: 'Nous avons examiné votre recours et annulé la décision.',
    },
  },
};

const by: NotificationBundle = {
  notifications: {
    daily_reward_ready: {
      title: 'Узнагарода дня гатовая',
      body: 'Не губіце серыю - забярыце ўзнагароду.',
    },
    tournament_starting_soon: {
      title: '{{name}} пачнецца праз {{minutes}} хв',
      body: 'Паспейце далучыцца да закрыцця сеткі.',
    },
    tournament_registration_opened: {
      title: 'Новы турнір: {{name}}',
      body: 'Рэгістрацыя адкрыта. Націсніце, каб паглядзець.',
    },
    announcement_new: {
      title: '{{title}}',
      body: '{{excerpt}}',
    },
    friend_request: {
      title: 'Новы запыт у сябры',
      body: '{{username}} хоча стаць вашым сябром.',
    },
    friend_accepted: {
      title: 'Запыт у сябры прыняты',
      body: '{{username}} прыняў ваш запыт у сябры.',
    },
    game_invitation: {
      title: 'Запрашэнне ў гульню',
      body: '{{hostName}} запрасіў вас пагуляць у {{gameId}}.',
    },
    rematch_accepted: {
      title: 'Рэванш прыняты',
      body: '{{opponentName}} прыняў рэванш. Далучайцеся да гульні!',
    },
    rematch_declined: {
      title: 'Рэванш адхілены',
      body: '{{opponentName}} адхіліў рэванш.',
    },
    gift_received: {
      title: 'Падарунак ад {{senderName}}',
      body: '{{itemName}}: {{message}}',
    },
    moderation_report_actioned: {
      title: 'Скарга {{reference}} разгледжана',
      body: 'Дзякуй. Мы разгледзелі вашу скаргу і прынялі меры паводле нашых правілаў.',
    },
    moderation_report_dismissed: {
      title: 'Скарга {{reference}} разгледжана',
      body: 'Мы разгледзелі вашу скаргу і не знайшлі парушэнняў правілаў.',
    },
    moderation_decision: {
      title: 'Рашэнне мадэрацыі па вашым акаўнце',
      body: 'Мадэратар абмежаваў ваш акаўнт або кантэнт. Адкрыйце, каб даведацца прычыны і як падаць апеляцыю.',
    },
    moderation_appeal_upheld: {
      title: 'Апеляцыя разгледжана',
      body: 'Мы разгледзелі вашу апеляцыю і пакінулі рашэнне ў сіле.',
    },
    moderation_appeal_reversed: {
      title: 'Апеляцыя прынята',
      body: 'Мы разгледзелі вашу апеляцыю і адмянілі рашэнне.',
    },
  },
};

export const NOTIFICATIONS_MESSAGES: Record<
  SupportedLocale,
  NotificationBundle
> = {
  en,
  ru,
  es,
  fr,
  by,
};
