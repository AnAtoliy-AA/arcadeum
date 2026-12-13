import type { DeepPartial } from '../base-types';

export interface CheckoutConsentMessages {
  title: string;
  item: string;
  total: string;
  taxIncluded: string;
  taxMayApply: string;
  currencyNote: string;
  virtualCurrencyNotice: string;
  waiverLabel: string;
  waiverRequired: string;
  confirm: string;
  cancel: string;
  arcRisk: {
    title: string;
    intro: string;
    acceptRisk: string;
    notAdvice: string;
    adult: string;
    confirm: string;
    allRequired: string;
    saveError: string;
    loadError: string;
    loading: string;
    retry: string;
  };
  paypal: {
    buy: string;
    redirecting: string;
  };
  card: {
    gems: string;
    bonus: string;
    totalGems: string;
    orArc: string;
    payWithArc: string;
  };
  errors: {
    regionBlocked: string;
    cryptoRestricted: string;
    vpnBlocked: string;
    unverified: string;
    ageRestricted: string;
    ageUndeclared: string;
    riskAckRequired: string;
    notFound: string;
    inactive: string;
    unavailable: string;
    generic: string;
  };
}

export const en: CheckoutConsentMessages = {
  title: 'Review your purchase',
  item: 'Item',
  total: 'Total to pay',
  taxIncluded: 'Final price. All applicable taxes are included.',
  taxMayApply:
    'Taxes may be added by the payment provider depending on where you live.',
  currencyNote:
    'Charged in {{currency}}. Your bank may add its own currency conversion fee.',
  virtualCurrencyNotice:
    'Gems, coins and other virtual items have no real-world monetary value. They cannot be exchanged for money, cashed out or withdrawn.',
  waiverLabel:
    'I want my purchase delivered immediately. I understand that I lose my right of withdrawal once delivery starts.',
  waiverRequired: 'Please tick this box to continue.',
  confirm: 'Continue to payment',
  cancel: 'Cancel',
  arcRisk: {
    title: 'Before your first ARC payment',
    intro:
      'ARC is a crypto token. Please read and confirm the following before paying with ARC.',
    acceptRisk:
      'I understand that ARC can lose all of its value, may be impossible to sell, and that payments on the blockchain cannot be reversed.',
    notAdvice:
      'I understand that ARC is not an investment and that nothing in Arcadeum is investment, financial, legal or tax advice.',
    adult: 'I confirm that I am 18 years old or older.',
    confirm: 'Confirm and continue',
    allRequired: 'Please tick all three boxes to continue.',
    saveError: 'We could not save your confirmation. Please try again.',
    loadError: 'We could not load the payment requirements.',
    loading: 'Checking payment requirements...',
    retry: 'Try again',
  },
  paypal: {
    buy: 'Buy with PayPal',
    redirecting: 'Redirecting to PayPal...',
  },
  card: {
    gems: 'gems',
    bonus: '+{{count}} bonus',
    totalGems: 'Total: {{count}} gems',
    orArc: 'or {{amount}} ARC',
    payWithArc: 'Pay with ARC',
  },
  errors: {
    regionBlocked: 'Purchases are not available in your region.',
    cryptoRestricted: 'ARC payments are not available in your region.',
    vpnBlocked: 'Please turn off your VPN or proxy to pay with ARC.',
    unverified: 'We could not verify your location. Please try again later.',
    ageRestricted: 'You must be 18 or older to make this purchase.',
    ageUndeclared: 'Please confirm your age in your profile before buying.',
    riskAckRequired: 'Please confirm the ARC risk notice first.',
    notFound: 'This package was not found.',
    inactive: 'This package is no longer available.',
    unavailable: 'PayPal is unavailable. Please try again later.',
    generic: 'Something went wrong. Please try again.',
  },
};

export const ru: DeepPartial<CheckoutConsentMessages> = {
  title: 'Проверьте покупку',
  item: 'Товар',
  total: 'Итого к оплате',
  taxIncluded: 'Окончательная цена. Все применимые налоги включены.',
  taxMayApply:
    'Платёжный сервис может добавить налоги в зависимости от вашего места жительства.',
  currencyNote:
    'Списание в {{currency}}. Ваш банк может взять собственную комиссию за конвертацию.',
  virtualCurrencyNotice:
    'Гемы, монеты и другие виртуальные предметы не имеют реальной денежной стоимости. Их нельзя обменять на деньги, обналичить или вывести.',
  waiverLabel:
    'Я хочу получить покупку немедленно. Я понимаю, что теряю право на отказ от покупки после начала доставки.',
  waiverRequired: 'Отметьте этот пункт, чтобы продолжить.',
  confirm: 'Перейти к оплате',
  cancel: 'Отмена',
  arcRisk: {
    title: 'Перед первой оплатой ARC',
    intro:
      'ARC - это криптотокен. Пожалуйста, прочитайте и подтвердите следующее перед оплатой ARC.',
    acceptRisk:
      'Я понимаю, что ARC может полностью потерять стоимость, его может быть невозможно продать, а платежи в блокчейне нельзя отменить.',
    notAdvice:
      'Я понимаю, что ARC не является инвестицией и что ничто в Arcadeum не является инвестиционной, финансовой, юридической или налоговой консультацией.',
    adult: 'Я подтверждаю, что мне 18 лет или больше.',
    confirm: 'Подтвердить и продолжить',
    allRequired: 'Отметьте все три пункта, чтобы продолжить.',
    saveError: 'Не удалось сохранить подтверждение. Попробуйте ещё раз.',
    loadError: 'Не удалось загрузить условия оплаты.',
    loading: 'Проверяем условия оплаты...',
    retry: 'Повторить',
  },
  paypal: {
    buy: 'Купить через PayPal',
    redirecting: 'Переход в PayPal...',
  },
  card: {
    gems: 'гемов',
    bonus: '+{{count}} бонус',
    totalGems: 'Всего: {{count}} гемов',
    orArc: 'или {{amount}} ARC',
    payWithArc: 'Оплатить ARC',
  },
  errors: {
    regionBlocked: 'Покупки недоступны в вашем регионе.',
    cryptoRestricted: 'Оплата ARC недоступна в вашем регионе.',
    vpnBlocked: 'Отключите VPN или прокси, чтобы оплатить ARC.',
    unverified: 'Не удалось определить ваше местоположение. Попробуйте позже.',
    ageRestricted: 'Для этой покупки вам должно быть 18 лет или больше.',
    ageUndeclared: 'Подтвердите свой возраст в профиле перед покупкой.',
    riskAckRequired: 'Сначала подтвердите уведомление о рисках ARC.',
    notFound: 'Пакет не найден.',
    inactive: 'Этот пакет больше недоступен.',
    unavailable: 'PayPal недоступен. Попробуйте позже.',
    generic: 'Что-то пошло не так. Попробуйте ещё раз.',
  },
};

export const es: DeepPartial<CheckoutConsentMessages> = {
  title: 'Revisa tu compra',
  item: 'Artículo',
  total: 'Total a pagar',
  taxIncluded: 'Precio final. Incluye todos los impuestos aplicables.',
  taxMayApply: 'El proveedor de pago puede añadir impuestos según dónde vivas.',
  currencyNote:
    'Se cobra en {{currency}}. Tu banco puede aplicar su propia comisión por conversión de moneda.',
  virtualCurrencyNotice:
    'Las gemas, monedas y demás artículos virtuales no tienen valor monetario real. No se pueden cambiar por dinero, cobrar ni retirar.',
  waiverLabel:
    'Quiero recibir mi compra de inmediato. Entiendo que pierdo mi derecho de desistimiento una vez que comienza la entrega.',
  waiverRequired: 'Marca esta casilla para continuar.',
  confirm: 'Continuar al pago',
  cancel: 'Cancelar',
  arcRisk: {
    title: 'Antes de tu primer pago con ARC',
    intro:
      'ARC es un token cripto. Lee y confirma lo siguiente antes de pagar con ARC.',
    acceptRisk:
      'Entiendo que ARC puede perder todo su valor, que puede ser imposible venderlo y que los pagos en la cadena de bloques no se pueden revertir.',
    notAdvice:
      'Entiendo que ARC no es una inversión y que nada en Arcadeum es asesoramiento de inversión, financiero, legal ni fiscal.',
    adult: 'Confirmo que tengo 18 años o más.',
    confirm: 'Confirmar y continuar',
    allRequired: 'Marca las tres casillas para continuar.',
    saveError: 'No pudimos guardar tu confirmación. Inténtalo de nuevo.',
    loadError: 'No pudimos cargar los requisitos de pago.',
    loading: 'Comprobando los requisitos de pago...',
    retry: 'Reintentar',
  },
  paypal: {
    buy: 'Comprar con PayPal',
    redirecting: 'Redirigiendo a PayPal...',
  },
  card: {
    gems: 'gemas',
    bonus: '+{{count}} de bonificación',
    totalGems: 'Total: {{count}} gemas',
    orArc: 'o {{amount}} ARC',
    payWithArc: 'Pagar con ARC',
  },
  errors: {
    regionBlocked: 'Las compras no están disponibles en tu región.',
    cryptoRestricted: 'Los pagos con ARC no están disponibles en tu región.',
    vpnBlocked: 'Desactiva tu VPN o proxy para pagar con ARC.',
    unverified: 'No pudimos verificar tu ubicación. Inténtalo más tarde.',
    ageRestricted: 'Debes tener 18 años o más para hacer esta compra.',
    ageUndeclared: 'Confirma tu edad en tu perfil antes de comprar.',
    riskAckRequired: 'Primero confirma el aviso de riesgos de ARC.',
    notFound: 'No se encontró este paquete.',
    inactive: 'Este paquete ya no está disponible.',
    unavailable: 'PayPal no está disponible. Inténtalo más tarde.',
    generic: 'Algo salió mal. Inténtalo de nuevo.',
  },
};

export const fr: DeepPartial<CheckoutConsentMessages> = {
  title: 'Vérifiez votre achat',
  item: 'Article',
  total: 'Total à payer',
  taxIncluded: 'Prix final. Toutes les taxes applicables sont incluses.',
  taxMayApply:
    'Des taxes peuvent être ajoutées par le prestataire de paiement selon votre lieu de résidence.',
  currencyNote:
    'Débité en {{currency}}. Votre banque peut appliquer ses propres frais de conversion.',
  virtualCurrencyNotice:
    "Les gemmes, pièces et autres objets virtuels n'ont aucune valeur monétaire réelle. Ils ne peuvent pas être échangés contre de l'argent, encaissés ni retirés.",
  waiverLabel:
    'Je souhaite que mon achat me soit livré immédiatement. Je comprends que je perds mon droit de rétractation dès le début de la livraison.',
  waiverRequired: 'Cochez cette case pour continuer.',
  confirm: 'Continuer vers le paiement',
  cancel: 'Annuler',
  arcRisk: {
    title: 'Avant votre premier paiement en ARC',
    intro:
      'ARC est un jeton crypto. Lisez et confirmez ce qui suit avant de payer en ARC.',
    acceptRisk:
      "Je comprends qu'ARC peut perdre toute sa valeur, qu'il peut devenir impossible de le vendre et que les paiements sur la blockchain sont irréversibles.",
    notAdvice:
      "Je comprends qu'ARC n'est pas un investissement et que rien dans Arcadeum ne constitue un conseil en investissement, financier, juridique ou fiscal.",
    adult: 'Je confirme avoir 18 ans ou plus.',
    confirm: 'Confirmer et continuer',
    allRequired: 'Cochez les trois cases pour continuer.',
    saveError: "Impossible d'enregistrer votre confirmation. Réessayez.",
    loadError: 'Impossible de charger les conditions de paiement.',
    loading: 'Vérification des conditions de paiement...',
    retry: 'Réessayer',
  },
  paypal: {
    buy: 'Acheter avec PayPal',
    redirecting: 'Redirection vers PayPal...',
  },
  card: {
    gems: 'gemmes',
    bonus: '+{{count}} en bonus',
    totalGems: 'Total : {{count}} gemmes',
    orArc: 'ou {{amount}} ARC',
    payWithArc: 'Payer en ARC',
  },
  errors: {
    regionBlocked: 'Les achats ne sont pas disponibles dans votre région.',
    cryptoRestricted:
      'Les paiements en ARC ne sont pas disponibles dans votre région.',
    vpnBlocked: 'Désactivez votre VPN ou proxy pour payer en ARC.',
    unverified:
      'Impossible de vérifier votre localisation. Réessayez plus tard.',
    ageRestricted: 'Vous devez avoir 18 ans ou plus pour effectuer cet achat.',
    ageUndeclared: 'Confirmez votre âge dans votre profil avant d’acheter.',
    riskAckRequired: "Confirmez d'abord l'avis sur les risques d'ARC.",
    notFound: 'Ce pack est introuvable.',
    inactive: "Ce pack n'est plus disponible.",
    unavailable: 'PayPal est indisponible. Réessayez plus tard.',
    generic: "Une erreur s'est produite. Réessayez.",
  },
};

export const by: DeepPartial<CheckoutConsentMessages> = {
  title: 'Праверце пакупку',
  item: 'Тавар',
  total: 'Разам да аплаты',
  taxIncluded: 'Канчатковая цана. Усе прыдатныя падаткі ўключаны.',
  taxMayApply:
    'Плацежны сэрвіс можа дадаць падаткі ў залежнасці ад месца вашага пражывання.',
  currencyNote:
    'Спісанне ў {{currency}}. Ваш банк можа ўзяць уласную камісію за канвертацыю.',
  virtualCurrencyNotice:
    'Гемы, манеты і іншыя віртуальныя прадметы не маюць рэальнага грашовага кошту. Іх нельга абмяняць на грошы, абнаявіць або вывесці.',
  waiverLabel:
    'Я хачу атрымаць пакупку неадкладна. Я разумею, што губляю права на адмову ад пакупкі пасля пачатку дастаўкі.',
  waiverRequired: 'Адзначце гэты пункт, каб працягнуць.',
  confirm: 'Перайсці да аплаты',
  cancel: 'Адмена',
  arcRisk: {
    title: 'Перад першай аплатай ARC',
    intro:
      'ARC - гэта крыптатокен. Калі ласка, прачытайце і пацвердзіце наступнае перад аплатай ARC.',
    acceptRisk:
      'Я разумею, што ARC можа цалкам страціць кошт, яго можа быць немагчыма прадаць, а плацяжы ў блокчейне нельга адмяніць.',
    notAdvice:
      "Я разумею, што ARC не з'яўляецца інвестыцыяй і што нішто ў Arcadeum не з'яўляецца інвестыцыйнай, фінансавай, юрыдычнай або падатковай кансультацыяй.",
    adult: 'Я пацвярджаю, што мне 18 гадоў або больш.',
    confirm: 'Пацвердзіць і працягнуць',
    allRequired: 'Адзначце ўсе тры пункты, каб працягнуць.',
    saveError: 'Не ўдалося захаваць пацвярджэнне. Паспрабуйце яшчэ раз.',
    loadError: 'Не ўдалося загрузіць умовы аплаты.',
    loading: 'Правяраем умовы аплаты...',
    retry: 'Паўтарыць',
  },
  paypal: {
    buy: 'Купіць праз PayPal',
    redirecting: 'Пераход у PayPal...',
  },
  card: {
    gems: 'гемаў',
    bonus: '+{{count}} бонус',
    totalGems: 'Усяго: {{count}} гемаў',
    orArc: 'або {{amount}} ARC',
    payWithArc: 'Аплаціць ARC',
  },
  errors: {
    regionBlocked: 'Пакупкі недаступныя ў вашым рэгіёне.',
    cryptoRestricted: 'Аплата ARC недаступная ў вашым рэгіёне.',
    vpnBlocked: 'Адключыце VPN або проксі, каб аплаціць ARC.',
    unverified:
      'Не ўдалося вызначыць ваша месцазнаходжанне. Паспрабуйце пазней.',
    ageRestricted: 'Для гэтай пакупкі вам павінна быць 18 гадоў або больш.',
    ageUndeclared: 'Пацвердзіце свой узрост у профілі перад пакупкай.',
    riskAckRequired: 'Спачатку пацвердзіце апавяшчэнне пра рызыкі ARC.',
    notFound: 'Пакет не знойдзены.',
    inactive: 'Гэты пакет больш недаступны.',
    unavailable: 'PayPal недаступны. Паспрабуйце пазней.',
    generic: 'Нешта пайшло не так. Паспрабуйце яшчэ раз.',
  },
};
