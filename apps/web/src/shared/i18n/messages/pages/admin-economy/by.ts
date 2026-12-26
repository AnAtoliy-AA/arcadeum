// Belarusian mirrors Russian for these short admin labels.
export const adminEconomyBy = {
  title: 'Настройкі эканомікі',
  subtitle:
    'Перавызначайце значэнні эканомікі ў рэальным часе. Змены прымяняюцца пасля заканчэння TTL кэша (па змаўчанні 60 с) або пасля яго абнаўлення.',
  loading: 'Загрузка…',
  empty: 'Настройкі эканомікі не знойдзены.',
  keys: {
    game_win_coin_reward: {
      name: 'Узнагарода за перамогу',
      description:
        'Манеты, якія налічваюцца кожнаму пераможцу пасля заканчэння гульнявой сесіі.',
    },
    gem_to_coin_rate: {
      name: 'Курс гемаў у манеты',
      description: 'Колькі манет дае адзін гем пры канвертацыі.',
    },
    referral_reward_coins_per: {
      name: 'Бонус за рэферала',
      description:
        'Манеты, якія атрымлівае запрашальнік за кожнага паспяховага рэферала.',
    },
    referral_tier_1_bonus_coins: {
      name: 'Бонус узроўню 1 (3 запрошаных)',
      description:
        'Аднаразовы бонус манет, калі запрашальнік дасягае 3 паспяховых запрашэнняў.',
    },
    referral_tier_2_bonus_coins: {
      name: 'Бонус узроўню 2 (5 запрошаных)',
      description:
        'Аднаразовы бонус манет, калі запрашальнік дасягае 5 паспяховых запрашэнняў.',
    },
    referral_tier_3_bonus_coins: {
      name: 'Бонус узроўню 3 (10 запрошаных)',
      description:
        'Аднаразовы бонус манет, калі запрашальнік дасягае 10 паспяховых запрашэнняў.',
    },
    daily_reward_day_1: {
      name: 'Штодзённая ўзнагарода - Дзень 1',
      description: 'Манеты за першы дзень 7-дзённай серыі ўваходаў.',
    },
    daily_reward_day_2: {
      name: 'Штодзённая ўзнагарода - Дзень 2',
      description: 'Манеты за другі дзень 7-дзённай серыі ўваходаў.',
    },
    daily_reward_day_3: {
      name: 'Штодзённая ўзнагарода - Дзень 3',
      description: 'Манеты за трэці дзень 7-дзённай серыі ўваходаў.',
    },
    daily_reward_day_4: {
      name: 'Штодзённая ўзнагарода - Дзень 4',
      description: 'Манеты за чацвёрты дзень 7-дзённай серыі ўваходаў.',
    },
    daily_reward_day_5: {
      name: 'Штодзённая ўзнагарода - Дзень 5',
      description: 'Манеты за пяты дзень 7-дзённай серыі ўваходаў.',
    },
    daily_reward_day_6: {
      name: 'Штодзённая ўзнагарода - Дзень 6',
      description: 'Манеты за шосты дзень 7-дзённай серыі ўваходаў.',
    },
    daily_reward_day_7: {
      name: 'Штодзённая ўзнагарода - Дзень 7',
      description: 'Манеты за сёмы дзень 7-дзённай серыі ўваходаў.',
    },
    daily_reward_day_7_bonus_gems: {
      name: 'Штодзённая ўзнагарода - Бонус гемаў за Дзень 7',
      description:
        'Гемы, якія налічваюцца дадаткова да манет на 7-ы дзень серыі.',
    },
    shop_allow_gems: {
      name: 'Крама: дазволіць гемы',
      description: 'Дазволіць выкарыстанне гемаў у краме.',
    },
    shop_allow_arcadeum: {
      name: 'Крама: дазволіць Arcadeum',
      description: 'Дазволіць выкарыстанне Arcadeum у краме.',
    },
    gems_allow_arcadeum: {
      name: 'Гемы: дазволіць Arcadeum',
      description: 'Дазволіць канвертацыю гемаў у Arcadeum.',
    },
    gem_to_usd_rate: {
      name: 'Курс гемаў у USD',
      description: 'Курс канвертацыі аднаго гема ў долары ЗША.',
    },
    arcadeum_discount_percent: {
      name: 'Зніжка Arcadeum (%)',
      description: 'Працэнт зніжкі пры пакупцы за Arcadeum.',
    },
    geo_block_enabled: {
      name: 'Геа-блокіроўка',
      description: 'Уключыць блакіроўку доступу па геалакацыі.',
    },
    vpn_detection_enabled: {
      name: 'Выяўленне VPN',
      description: 'Уключыць выяўленне і блакіроўку VPN-злучэнняў.',
    },
    sanctions_block_enabled: {
      name: 'Санкцыйная блакіроўка',
      description:
        'Блакаваць плацяжы і ARC-плацяжы з юрысдыкцый пад усеабдымнымі санкцыямі (спіс задаецца праз SANCTIONED_COUNTRIES / SANCTIONED_REGIONS).',
    },
    geo_block_fail_closed: {
      name: 'Строгі рэжым геаблакіроўкі',
      description:
        'Адхіляць плацяжы, калі месцазнаходжанне не ўдалося вызначыць. Калі выключана, плацяжы дазволены пры збоі праверкі.',
    },
    gem_to_coin_conversion_enabled: {
      name: 'Абмен гемаў на манеты',
      description: 'Дазволіць гульцам абменьваць набытыя гемы на манеты.',
    },
    paid_tournament_entry_enabled: {
      name: 'Платны ўваход у турніры',
      description:
        'Дазволіць турніры з уступным узносам. Блакіроўка па рэгіёнах задаецца праз PAID_TOURNAMENT_BLOCKED_COUNTRIES.',
    },
    signup_reward_coins: {
      name: 'Узнагарода за рэгістрацыю: манеты',
      description:
        'Колькасць манет, якія налічваюцца новаму карыстальніку пры рэгістрацыі.',
    },
    signup_reward_gems: {
      name: 'Узнагарода за рэгістрацыю: гемы',
      description:
        'Колькасць гемаў, якія налічваюцца новаму карыстальніку пры рэгістрацыі.',
    },
    social_reward_gems: {
      name: 'Узнагарода за падпіску на сацсетку: гемы',
      description:
        'Колькасць гемаў, якія налічваюцца за падпіску на кожную сацыяльную сетку.',
    },
    challenge_inviter_reward_coins: {
      name: 'Узнагарода за выклік сябру - манеты',
      description:
        'Манеты запрашаючаму адзін раз, калі сябар завяршае гульню па спасылцы-выкліку. Толькі для зарэгістраваных. 0 адключае.',
    },
    challenge_inviter_daily_cap_coins: {
      name: 'Узнагарода за выклік сябру - дзённы ліміт',
      description:
        'Максімум манет за выклікі, якія адзін гулец можа атрымаць за суткі (UTC).',
    },
  },
  table: {
    key: 'Настройка',
    current: 'Бягучае значэнне',
    default: 'Па змаўчанні',
    source: 'Крыніца',
    lastChanged: 'Апошняя змена',
    actions: 'Дзеянні',
  },
  sources: {
    override: 'Змена адміністратарам',
    env: 'Зменная асяроддзя',
    default: 'Значэнне па змаўчанні',
  },
  buttons: {
    edit: 'Рэдагаваць',
    reset: 'Скінуць да змаўчання',
    history: 'Гісторыя',
    refreshCache: 'Абнавіць кэш',
  },
  editDialog: {
    title: 'Рэдагаваць {{key}}',
    currentLabel: 'Бягучае',
    newValueLabel: 'Новае значэнне',
    save: 'Захаваць',
    cancel: 'Адмена',
    reset: 'Скінуць да змаўчання',
    enable: 'Уключыць',
    disable: 'Выключыць',
  },
  auditDrawer: {
    title: 'Гісторыя: {{key}}',
    empty: 'Змен пакуль няма.',
    from: 'З',
    to: 'У',
    changedBy: '{{name}}',
    changedAt: '{{date}}',
  },
  errors: {
    invalidValue: 'Значэнне мусіць быць неадмоўным цэлым лікам да 1 000 000.',
    keyNotFound: 'Невядомая настройка.',
    forbidden: 'У вас няма правоў.',
    generic: 'Не ўдалося захаваць. Паўтарыце спробу.',
  },
  toasts: {
    saved: 'Захавана {{key}} = {{value}}.',
    reset: 'Скінута {{key}} да змаўчання.',
    cacheCleared: 'Кэш ачышчаны на гэтым экзэмпляры.',
  },
};
