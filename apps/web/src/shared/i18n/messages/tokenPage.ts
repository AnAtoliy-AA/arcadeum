import type { DeepPartial } from '../base-types';

export interface TokenPageMessages {
  heroBadge: string;
  viewWallet: string;
  marketCap: string;
  totalSupply: string;
  created: string;
  treasuryArc: string;
  treasurySol: string;
  treasuryTooltip: string;
  riskWarning: {
    title: string;
    body: string;
    notAdvice: string;
  };
  howToSpend: {
    title: string;
    subtitle: string;
    shopItems: {
      title: string;
      description: string;
    };
    profileCustomization: {
      title: string;
      description: string;
    };
    connectWallet: {
      title: string;
      description: string;
    };
  };
  community: {
    title: string;
    subtitle: string;
  };
  disclaimer: string;
  loadError: string;
  retry: string;
}

export const en: TokenPageMessages = {
  heroBadge: 'Solana Token',
  viewWallet: 'View Wallet',
  marketCap: 'Market Cap',
  totalSupply: 'Total Supply',
  created: 'Created',
  treasuryArc: 'Treasury ARC',
  treasurySol: 'Treasury SOL',
  treasuryTooltip:
    'Treasury wallet of the platform. All transactions are on-chain and publicly visible.',
  riskWarning: {
    title: 'Important: crypto-asset risk',
    body: 'ARC is a crypto token on the Solana blockchain. Its value can fall sharply or to zero, it may become impossible to sell, and payments on the blockchain cannot be reversed. We make no promise about its price, liquidity or future value, and ARC does not give you any rights to profits, revenue or ownership in the platform. Only use ARC for in-app purchases, and only with amounts you can afford to lose. Crypto-assets may be restricted where you live.',
    notAdvice:
      'Nothing on this page is investment, financial, legal or tax advice.',
  },
  howToSpend: {
    title: 'How to Spend',
    subtitle: 'Use your tokens to customize your profile and stand out',
    shopItems: {
      title: 'Shop Items',
      description:
        'Purchase avatars, badges, name colors, and other cosmetics from the shop.',
    },
    profileCustomization: {
      title: 'Profile Customization',
      description:
        'Equip your purchased items to personalize your profile and stand out in matches.',
    },
    connectWallet: {
      title: 'Connect Wallet',
      description:
        'Connect your Phantom wallet and send ARC tokens to use them for shop purchases on the platform.',
    },
  },
  community: {
    title: 'Community',
    subtitle: 'Join our community and stay updated',
  },
  disclaimer:
    'ARCADEUM tokens are utility assets for in-platform use only. They have no inherent monetary value and are not investments. All purchases are final.',
  loadError: 'Token data is temporarily unavailable.',
  retry: 'Try again',
};

export const ru: DeepPartial<TokenPageMessages> = {
  heroBadge: 'Токен Solana',
  viewWallet: 'Посмотреть кошелёк',
  marketCap: 'Рыночная капитализация',
  totalSupply: 'Общее предложение',
  created: 'Создано',
  treasuryArc: 'Казна ARC',
  treasurySol: 'Казна SOL',
  treasuryTooltip:
    'Кошелёк казны платформы. Все транзакции записаны в блокчейне и публично видны.',
  riskWarning: {
    title: 'Важно: риски криптоактивов',
    body: 'ARC - это криптотокен в блокчейне Solana. Его стоимость может резко упасть или обнулиться, его может быть невозможно продать, а платежи в блокчейне нельзя отменить. Мы не даём никаких обещаний относительно его цены, ликвидности или будущей стоимости, и ARC не даёт прав на прибыль, доход или долю в платформе. Используйте ARC только для покупок в приложении и только в суммах, потерю которых вы можете себе позволить. В вашей стране криптоактивы могут быть ограничены.',
    notAdvice:
      'Ничто на этой странице не является инвестиционной, финансовой, юридической или налоговой консультацией.',
  },
  howToSpend: {
    title: 'Как потратить',
    subtitle: 'Используйте токены для настройки профиля и выделения',
    shopItems: {
      title: 'Товары магазина',
      description:
        'Покупайте аватары, значки, цвета имён и другие косметические товары в магазине.',
    },
    profileCustomization: {
      title: 'Настройка профиля',
      description:
        'Экипируйте купленные товары для персонализации профиля и выделения в матчах.',
    },
    connectWallet: {
      title: 'Подключить кошелёк',
      description:
        'Подключите кошелёк Phantom и отправьте токены ARC для использования в покупках на платформе.',
    },
  },
  community: {
    title: 'Сообщество',
    subtitle: 'Присоединяйтесь к нашему сообществу и будьте в курсе',
  },
  disclaimer:
    'Токены ARCADEUM - это утилитарные активы для использования только на платформе. Они не имеют внутренней денежной ценности и не являются инвестициями. Все покупки являются окончательными.',
  loadError: 'Данные токена временно недоступны.',
  retry: 'Повторить',
};

export const es: DeepPartial<TokenPageMessages> = {
  heroBadge: 'Token Solana',
  viewWallet: 'Ver Monedero',
  marketCap: 'Capitalización de Mercado',
  totalSupply: 'Suministro Total',
  created: 'Creado',
  treasuryArc: 'Tesoro ARC',
  treasurySol: 'Tesoro SOL',
  treasuryTooltip:
    'Monedero de tesorería de la plataforma. Todas las transacciones están en cadena y son públicas.',
  riskWarning: {
    title: 'Importante: riesgo de los criptoactivos',
    body: 'ARC es un token cripto en la cadena de bloques Solana. Su valor puede caer bruscamente o llegar a cero, puede resultar imposible venderlo y los pagos en la cadena de bloques no se pueden revertir. No hacemos ninguna promesa sobre su precio, liquidez o valor futuro, y ARC no te da derecho a beneficios, ingresos ni propiedad en la plataforma. Usa ARC solo para compras dentro de la aplicación y solo con importes que puedas permitirte perder. Los criptoactivos pueden estar restringidos donde vives.',
    notAdvice:
      'Nada en esta página es asesoramiento de inversión, financiero, legal ni fiscal.',
  },
  howToSpend: {
    title: 'Cómo Gastar',
    subtitle: 'Usa tus tokens para personalizar tu perfil y destacar',
    shopItems: {
      title: 'Artículos de Tienda',
      description:
        'Compra avatares, insignias, colores de nombre y otros cosméticos en la tienda.',
    },
    profileCustomization: {
      title: 'Personalización de Perfil',
      description:
        'Equipa tus artículos comprados para personalizar tu perfil y destacar en los partidos.',
    },
    connectWallet: {
      title: 'Conectar Monedero',
      description:
        'Conecta tu monedero Phantom y envía tokens ARC para usarlos en compras en la plataforma.',
    },
  },
  community: {
    title: 'Comunidad',
    subtitle: 'Únete a nuestra comunidad y mantente actualizado',
  },
  disclaimer:
    'Los tokens ARCADEUM son activos utilitarios solo para uso en la plataforma. No tienen valor monetario inherente y no son inversiones. Todas las compras son finales.',
  loadError: 'Los datos del token no están disponibles temporalmente.',
  retry: 'Reintentar',
};

export const fr: DeepPartial<TokenPageMessages> = {
  heroBadge: 'Token Solana',
  viewWallet: 'Voir le Portefeuille',
  marketCap: 'Capitalisation Boursière',
  totalSupply: 'Offre Totale',
  created: 'Créé',
  treasuryArc: 'Trésor ARC',
  treasurySol: 'Trésor SOL',
  treasuryTooltip:
    'Portefeuille de trésorerie de la plateforme. Toutes les transactions sont sur la blockchain et publiques.',
  riskWarning: {
    title: 'Important : risques des crypto-actifs',
    body: "ARC est un jeton crypto sur la blockchain Solana. Sa valeur peut chuter fortement ou tomber à zéro, il peut devenir impossible de le vendre, et les paiements sur la blockchain sont irréversibles. Nous ne faisons aucune promesse sur son prix, sa liquidité ou sa valeur future, et ARC ne vous donne aucun droit aux bénéfices, aux revenus ou à la propriété de la plateforme. Utilisez ARC uniquement pour des achats dans l'application, et seulement avec des montants que vous pouvez vous permettre de perdre. Les crypto-actifs peuvent être restreints là où vous vivez.",
    notAdvice:
      'Rien sur cette page ne constitue un conseil en investissement, financier, juridique ou fiscal.',
  },
  howToSpend: {
    title: 'Comment Dépenser',
    subtitle:
      'Utilisez vos tokens pour personnaliser votre profil et vous démarquer',
    shopItems: {
      title: 'Articles de Boutique',
      description:
        "Achetez des avatars, des badges, des couleurs de nom et d'autres cosmétiques dans la boutique.",
    },
    profileCustomization: {
      title: 'Personnalisation du Profil',
      description:
        'Équipez vos articles achetés pour personnaliser votre profil et vous démarquer dans les matchs.',
    },
    connectWallet: {
      title: 'Connecter le Portefeuille',
      description:
        'Connectez votre portefeuille Phantom et envoyez des tokens ARC pour les utiliser dans les achats sur la plateforme.',
    },
  },
  community: {
    title: 'Communauté',
    subtitle: 'Rejoignez notre communauté et restez informé',
  },
  disclaimer:
    "Les tokens ARCADEUM sont des actifs utilitaires uniquement pour une utilisation sur la plateforme. Ils n'ont pas de valeur monétaire intrinsèque et ne sont pas des investissements. Tous les achats sont définitifs.",
  loadError: 'Les données du token sont temporairement indisponibles.',
  retry: 'Réessayer',
};

export const by: DeepPartial<TokenPageMessages> = {
  heroBadge: 'Токен Solana',
  viewWallet: 'Паглядзець кашалёк',
  marketCap: 'Рыначная капіталізацыя',
  totalSupply: 'Агульная прапанова',
  created: 'Створана',
  treasuryArc: 'Казна ARC',
  treasurySol: 'Казна SOL',
  treasuryTooltip:
    'Кашалёк казны платформы. Усе транзакцыі запісаны ў блокчейне і публічна бачныя.',
  riskWarning: {
    title: 'Важна: рызыкі крыптаактываў',
    body: 'ARC - гэта крыптатокен у блокчейне Solana. Яго кошт можа рэзка ўпасці або стаць нулявым, яго можа быць немагчыма прадаць, а плацяжы ў блокчейне нельга адмяніць. Мы не даём ніякіх абяцанняў адносна яго цаны, ліквіднасці або будучага кошту, і ARC не дае правоў на прыбытак, даход або долю ў платформе. Выкарыстоўвайце ARC толькі для пакупак у праграме і толькі ў сумах, страту якіх вы можаце сабе дазволіць. У вашай краіне крыптаактывы могуць быць абмежаваныя.',
    notAdvice:
      "Нішто на гэтай старонцы не з'яўляецца інвестыцыйнай, фінансавай, юрыдычнай або падатковай кансультацыяй.",
  },
  howToSpend: {
    title: 'Як патраціць',
    subtitle: 'Выкарыстоўвайце токены для налады прафіля і вылучэння',
    shopItems: {
      title: 'Тавары крамы',
      description:
        'Купляйце аватары, значкі, колеры імёнаў і іншыя касметычныя тавары ў краме.',
    },
    profileCustomization: {
      title: 'Налада прафіля',
      description:
        'Экіпіруйце купленыя тавары для персаналізацыі прафіля і вылучэння ў матчах.',
    },
    connectWallet: {
      title: 'Падключыць кашалёк',
      description:
        'Падключыце кашалёк Phantom і адпраўце токены ARC для выкарыстання ў пакупках на платформе.',
    },
  },
  community: {
    title: 'Суполка',
    subtitle: 'Далучайцеся да нашай суполкі і будзеце ў курсе',
  },
  disclaimer:
    "Токены ARCADEUM - гэта ўтылітарныя актывы толькі для выкарыстання на платформе. Яны не маюць унутранай грашовай кошту і не з'яўляюцца інвестыцыямі. Усе пакупкі з'яўляюцца канчатковымі.",
  loadError: 'Даныя токена часова недаступныя.',
  retry: 'Паўтарыць',
};
