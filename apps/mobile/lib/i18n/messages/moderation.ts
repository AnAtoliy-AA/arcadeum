import type { TranslationMap } from '../types';

export const moderationMessages = {
  en: {
    report: {
      action: 'Report',
      title: 'Report {{name}}',
      titleGeneric: 'Report content',
      intro:
        'Tell us what is wrong. Reports are confidential: we never tell the reported person who reported them.',
      reasonLabel: 'Reason',
      detailsLabel: 'Details (optional)',
      detailsHint: 'Anything that helps a moderator. Up to {{max}} characters.',
      preview: 'Reported content',
      alsoBlock: 'Also block this user',
      submit: 'Send report',
      submitting: 'Sending...',
      cancel: 'Cancel',
      close: 'Close',
      success:
        'Thanks. Your report {{reference}} was sent. We will let you know the outcome.',
      duplicate: 'You already reported this. Reference: {{reference}}.',
      limit: 'You have sent many reports today. Please try again tomorrow.',
      error: 'Could not send the report. Please try again.',
      reasonRequired: 'Choose a reason.',
    },
    reasons: {
      spam: 'Spam or advertising',
      harassment: 'Harassment or bullying',
      hate_speech: 'Hate speech',
      sexual_content: 'Sexual content',
      violence_threats: 'Violence or threats',
      self_harm: 'Self-harm or suicide',
      child_safety: 'Child safety',
      cheating: 'Cheating or exploits',
      impersonation: 'Impersonation',
      inappropriate_name: 'Inappropriate name or avatar',
      scam_fraud: 'Scam or fraud',
      illegal_content: 'Other illegal content',
      other: 'Something else',
    },
    block: {
      action: 'Block user',
      confirmTitle: 'Block {{name}}?',
      confirmBody:
        'You will no longer see their chat messages, and they cannot message you, invite you or send you friend requests. You can unblock them in Settings.',
      confirm: 'Block',
      cancel: 'Cancel',
      done: '{{name}} is blocked.',
      error: 'Could not block this user. Please try again.',
    },
    messageMenu: {
      title: 'Message from {{name}}',
    },
    chat: {
      hiddenBlocked: 'Message from a blocked user',
      blockedBanner: 'You blocked this user. Unblock them in Settings to chat.',
    },
    blockedUsers: {
      title: 'Blocked users',
      description: 'Blocked people cannot message you or send you invites.',
      empty: 'You have not blocked anyone.',
      loading: 'Loading...',
      error: 'Could not load your blocked users.',
      retry: 'Try again',
      unblock: 'Unblock',
      unblockError: 'Could not unblock this user. Please try again.',
      unknownUser: 'Unknown player',
    },
    licenses: {
      title: 'Open-source licences',
      description:
        'The app is built with these open-source packages. Thank you to their authors.',
      empty: 'No licence data available.',
    },
    safety: {
      title: 'Safety and legal',
      description:
        'Report illegal content, read our rules and see how we moderate. These open in your browser.',
      reportContent: 'Report illegal content',
      moderationCenter: 'My reports and decisions',
      dsa: 'Digital Services Act information',
      terms: 'Terms of service',
      privacy: 'Privacy policy',
      cookies: 'Cookie and tracking policy',
      licenses: 'Open-source licences',
      legalNotice: 'Legal notice',
    },
  },
  es: {
    report: {
      action: 'Denunciar',
      title: 'Denunciar a {{name}}',
      titleGeneric: 'Denunciar contenido',
      intro:
        'Cuéntanos qué ocurre. Las denuncias son confidenciales: nunca decimos a la persona denunciada quién la denunció.',
      reasonLabel: 'Motivo',
      detailsLabel: 'Detalles (opcional)',
      detailsHint:
        'Cualquier dato que ayude a un moderador. Hasta {{max}} caracteres.',
      preview: 'Contenido denunciado',
      alsoBlock: 'Bloquear también a este usuario',
      submit: 'Enviar denuncia',
      submitting: 'Enviando...',
      cancel: 'Cancelar',
      close: 'Cerrar',
      success:
        'Gracias. Tu denuncia {{reference}} se envió. Te avisaremos del resultado.',
      duplicate: 'Ya denunciaste esto. Referencia: {{reference}}.',
      limit: 'Has enviado muchas denuncias hoy. Inténtalo de nuevo mañana.',
      error: 'No se pudo enviar la denuncia. Inténtalo de nuevo.',
      reasonRequired: 'Elige un motivo.',
    },
    reasons: {
      spam: 'Spam o publicidad',
      harassment: 'Acoso o intimidación',
      hate_speech: 'Discurso de odio',
      sexual_content: 'Contenido sexual',
      violence_threats: 'Violencia o amenazas',
      self_harm: 'Autolesión o suicidio',
      child_safety: 'Seguridad infantil',
      cheating: 'Trampas o exploits',
      impersonation: 'Suplantación de identidad',
      inappropriate_name: 'Nombre o avatar inapropiado',
      scam_fraud: 'Estafa o fraude',
      illegal_content: 'Otro contenido ilegal',
      other: 'Otra cosa',
    },
    block: {
      action: 'Bloquear usuario',
      confirmTitle: '¿Bloquear a {{name}}?',
      confirmBody:
        'Dejarás de ver sus mensajes de chat y no podrá escribirte, invitarte ni enviarte solicitudes de amistad. Puedes desbloquearlo en Ajustes.',
      confirm: 'Bloquear',
      cancel: 'Cancelar',
      done: '{{name}} está bloqueado.',
      error: 'No se pudo bloquear al usuario. Inténtalo de nuevo.',
    },
    messageMenu: {
      title: 'Mensaje de {{name}}',
    },
    chat: {
      hiddenBlocked: 'Mensaje de un usuario bloqueado',
      blockedBanner:
        'Has bloqueado a este usuario. Desbloquéalo en Ajustes para chatear.',
    },
    blockedUsers: {
      title: 'Usuarios bloqueados',
      description:
        'Las personas bloqueadas no pueden escribirte ni enviarte invitaciones.',
      empty: 'No has bloqueado a nadie.',
      loading: 'Cargando...',
      error: 'No se pudieron cargar tus usuarios bloqueados.',
      retry: 'Reintentar',
      unblock: 'Desbloquear',
      unblockError: 'No se pudo desbloquear al usuario. Inténtalo de nuevo.',
      unknownUser: 'Jugador desconocido',
    },
    licenses: {
      title: 'Licencias de código abierto',
      description:
        'La app está creada con estos paquetes de código abierto. Gracias a sus autores.',
      empty: 'No hay datos de licencias disponibles.',
    },
    safety: {
      title: 'Seguridad y legal',
      description:
        'Denuncia contenido ilegal, lee nuestras normas y mira cómo moderamos. Se abren en tu navegador.',
      reportContent: 'Denunciar contenido ilegal',
      moderationCenter: 'Mis denuncias y decisiones',
      dsa: 'Información sobre la Ley de Servicios Digitales',
      terms: 'Términos del servicio',
      privacy: 'Política de privacidad',
      cookies: 'Política de cookies y seguimiento',
      licenses: 'Licencias de código abierto',
      legalNotice: 'Aviso legal',
    },
  },
  fr: {
    report: {
      action: 'Signaler',
      title: 'Signaler {{name}}',
      titleGeneric: 'Signaler un contenu',
      intro:
        "Dites-nous ce qui ne va pas. Les signalements sont confidentiels : nous ne disons jamais à la personne signalée qui l'a signalée.",
      reasonLabel: 'Motif',
      detailsLabel: 'Détails (facultatif)',
      detailsHint:
        "Tout ce qui aide un modérateur. Jusqu'à {{max}} caractères.",
      preview: 'Contenu signalé',
      alsoBlock: 'Bloquer aussi cet utilisateur',
      submit: 'Envoyer le signalement',
      submitting: 'Envoi...',
      cancel: 'Annuler',
      close: 'Fermer',
      success:
        'Merci. Votre signalement {{reference}} a été envoyé. Nous vous informerons du résultat.',
      duplicate: 'Vous avez déjà signalé ceci. Référence : {{reference}}.',
      limit:
        "Vous avez envoyé beaucoup de signalements aujourd'hui. Réessayez demain.",
      error: "Impossible d'envoyer le signalement. Veuillez réessayer.",
      reasonRequired: 'Choisissez un motif.',
    },
    reasons: {
      spam: 'Spam ou publicité',
      harassment: 'Harcèlement ou intimidation',
      hate_speech: 'Discours haineux',
      sexual_content: 'Contenu sexuel',
      violence_threats: 'Violence ou menaces',
      self_harm: 'Automutilation ou suicide',
      child_safety: 'Sécurité des enfants',
      cheating: 'Triche ou exploits',
      impersonation: "Usurpation d'identité",
      inappropriate_name: 'Nom ou avatar inapproprié',
      scam_fraud: 'Arnaque ou fraude',
      illegal_content: 'Autre contenu illégal',
      other: 'Autre chose',
    },
    block: {
      action: "Bloquer l'utilisateur",
      confirmTitle: 'Bloquer {{name}} ?',
      confirmBody:
        "Vous ne verrez plus ses messages et il ne pourra plus vous écrire, vous inviter ni vous envoyer de demandes d'ami. Vous pouvez le débloquer dans les Paramètres.",
      confirm: 'Bloquer',
      cancel: 'Annuler',
      done: '{{name}} est bloqué.',
      error: 'Impossible de bloquer cet utilisateur. Veuillez réessayer.',
    },
    messageMenu: {
      title: 'Message de {{name}}',
    },
    chat: {
      hiddenBlocked: 'Message d’un utilisateur bloqué',
      blockedBanner:
        'Vous avez bloqué cet utilisateur. Débloquez-le dans les Paramètres pour discuter.',
    },
    blockedUsers: {
      title: 'Utilisateurs bloqués',
      description:
        'Les personnes bloquées ne peuvent pas vous écrire ni vous envoyer d’invitations.',
      empty: "Vous n'avez bloqué personne.",
      loading: 'Chargement...',
      error: 'Impossible de charger vos utilisateurs bloqués.',
      retry: 'Réessayer',
      unblock: 'Débloquer',
      unblockError:
        'Impossible de débloquer cet utilisateur. Veuillez réessayer.',
      unknownUser: 'Joueur inconnu',
    },
    licenses: {
      title: 'Licences open source',
      description:
        "L'application est construite avec ces paquets open source. Merci à leurs auteurs.",
      empty: 'Aucune donnée de licence disponible.',
    },
    safety: {
      title: 'Sécurité et mentions légales',
      description:
        "Signalez un contenu illégal, lisez nos règles et découvrez comment nous modérons. S'ouvre dans votre navigateur.",
      reportContent: 'Signaler un contenu illégal',
      moderationCenter: 'Mes signalements et décisions',
      dsa: 'Informations sur le règlement sur les services numériques',
      terms: "Conditions d'utilisation",
      privacy: 'Politique de confidentialité',
      cookies: 'Politique de cookies et de suivi',
      licenses: 'Licences open source',
      legalNotice: 'Mentions légales',
    },
  },
} as const satisfies TranslationMap;
