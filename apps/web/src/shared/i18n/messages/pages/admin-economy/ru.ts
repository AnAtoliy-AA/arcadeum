export const adminEconomyRu = {
  title: 'Настройки экономики',
  subtitle:
    'Переопределяйте значения экономики в реальном времени. Изменения применяются после истечения TTL кеша (по умолчанию 60 с) или после его обновления.',
  loading: 'Загрузка…',
  empty: 'Настройки экономики не найдены.',
  keys: {
    game_win_coin_reward: {
      name: 'Награда за победу',
      description:
        'Монеты, начисляемые каждому победителю по завершении игровой сессии.',
    },
    gem_to_coin_rate: {
      name: 'Курс гемов в монеты',
      description: 'Сколько монет даёт один гем при конвертации.',
    },
    referral_reward_coins_per: {
      name: 'Бонус за приглашение',
      description: 'Монеты, начисляемые пригласившему за каждого нового друга.',
    },
    referral_tier_1_bonus_coins: {
      name: 'Бонус уровня 1 (3 друга)',
      description:
        'Разовый бонус монет, когда пригласивший достигает 3 успешных приглашений.',
    },
    referral_tier_2_bonus_coins: {
      name: 'Бонус уровня 2 (5 друзей)',
      description:
        'Разовый бонус монет, когда пригласивший достигает 5 успешных приглашений.',
    },
    referral_tier_3_bonus_coins: {
      name: 'Бонус уровня 3 (10 друзей)',
      description:
        'Разовый бонус монет, когда пригласивший достигает 10 успешных приглашений.',
    },
    daily_reward_day_1: {
      name: 'Ежедневная награда - День 1',
      description: 'Монеты за первый день 7-дневной серии входов.',
    },
    daily_reward_day_2: {
      name: 'Ежедневная награда - День 2',
      description: 'Монеты за второй день 7-дневной серии входов.',
    },
    daily_reward_day_3: {
      name: 'Ежедневная награда - День 3',
      description: 'Монеты за третий день 7-дневной серии входов.',
    },
    daily_reward_day_4: {
      name: 'Ежедневная награда - День 4',
      description: 'Монеты за четвёртый день 7-дневной серии входов.',
    },
    daily_reward_day_5: {
      name: 'Ежедневная награда - День 5',
      description: 'Монеты за пятый день 7-дневной серии входов.',
    },
    daily_reward_day_6: {
      name: 'Ежедневная награда - День 6',
      description: 'Монеты за шестой день 7-дневной серии входов.',
    },
    daily_reward_day_7: {
      name: 'Ежедневная награда - День 7',
      description: 'Монеты за седьмой день 7-дневной серии входов.',
    },
    daily_reward_day_7_bonus_gems: {
      name: 'Ежедневная награда - Бонус гемов за День 7',
      description:
        'Гемы, начисляемые в дополнение к монетам на 7-й день серии.',
    },
    shop_allow_gems: {
      name: 'Магазин: разрешить гемы',
      description: 'Разрешить использование гемов в магазине.',
    },
    shop_allow_arcadeum: {
      name: 'Магазин: разрешить Arcadeum',
      description: 'Разрешить использование Arcadeum в магазине.',
    },
    gems_allow_arcadeum: {
      name: 'Гемы: разрешить Arcadeum',
      description: 'Разрешить конвертацию гемов в Arcadeum.',
    },
    gem_to_usd_rate: {
      name: 'Курс гемов в USD',
      description: 'Курс конвертации одного гема в доллары США.',
    },
    arcadeum_discount_percent: {
      name: 'Скидка Arcadeum (%)',
      description: 'Процент скидки при покупке за Arcadeum.',
    },
    geo_block_enabled: {
      name: 'Гео-блокировка',
      description: 'Включить блокировку доступа по геолокации.',
    },
    vpn_detection_enabled: {
      name: 'Обнаружение VPN',
      description: 'Включить обнаружение и блокировку VPN-соединений.',
    },
    sanctions_block_enabled: {
      name: 'Санкционная блокировка',
      description:
        'Блокировать платежи и ARC-платежи из юрисдикций под всеобъемлющими санкциями (список задаётся через SANCTIONED_COUNTRIES / SANCTIONED_REGIONS).',
    },
    geo_block_fail_closed: {
      name: 'Строгий режим геоблокировки',
      description:
        'Отклонять платежи, если местоположение не удалось определить. Если выключено, платежи разрешены при сбое проверки.',
    },
    gem_to_coin_conversion_enabled: {
      name: 'Обмен гемов на монеты',
      description: 'Разрешить игрокам обменивать купленные гемы на монеты.',
    },
    paid_tournament_entry_enabled: {
      name: 'Платный вход в турниры',
      description:
        'Разрешить турниры со вступительным взносом. Блокировка по регионам задаётся через PAID_TOURNAMENT_BLOCKED_COUNTRIES.',
    },
    signup_reward_coins: {
      name: 'Награда за регистрацию: монеты',
      description:
        'Количество монет, начисляемых новому пользователю при регистрации.',
    },
    signup_reward_gems: {
      name: 'Награда за регистрацию: гемы',
      description:
        'Количество гемов, начисляемых новому пользователю при регистрации.',
    },
    social_reward_gems: {
      name: 'Награда за подписку на соцсеть: гемы',
      description:
        'Количество гемов, начисляемых за подписку на каждую социальную сеть.',
    },
  },
  table: {
    key: 'Настройка',
    current: 'Текущее значение',
    default: 'По умолчанию',
    source: 'Источник',
    lastChanged: 'Последнее изменен��е',
    actions: 'Действия',
  },
  sources: {
    override: 'Переопределено админом',
    env: 'Переменная среды',
    default: 'Значение по умолчанию',
  },
  buttons: {
    edit: 'Редактировать',
    reset: 'Сбросить до умолчания',
    history: 'История',
    refreshCache: 'Обновить кеш',
  },
  editDialog: {
    title: 'Редактировать {{key}}',
    currentLabel: 'Текущее',
    newValueLabel: 'Новое значение',
    save: 'Сохранить',
    cancel: 'Отмена',
    reset: 'Сбросить до умолчания',
    enable: 'Включить',
    disable: 'Выключить',
  },
  auditDrawer: {
    title: 'История: {{key}}',
    empty: 'Изменений пока нет.',
    from: 'Из',
    to: 'В',
    changedBy: '{{name}}',
    changedAt: '{{date}}',
  },
  errors: {
    invalidValue:
      'Значение должно быть неотрицательным целым числом не более 1 000 000.',
    keyNotFound: 'Неизвестная настройка.',
    forbidden: 'У вас нет прав.',
    generic: 'Не удалось сохранить. Повторите попытку.',
  },
  toasts: {
    saved: 'Сохранено {{key}} = {{value}}.',
    reset: 'Сброшено {{key}} до умолчания.',
    cacheCleared: 'Кеш очищен на этом ��кземпляре.',
  },
};
