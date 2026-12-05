import type { DeepPartial } from '../base-types';

export interface SignInGateMessages {
  title: string;
  body: string;
  expiredBody: string;
  signIn: string;
  cancel: string;
}

export const en: SignInGateMessages = {
  title: 'Sign in to continue',
  body: 'You need an account to buy items and gems. Sign in and we will bring you right back here.',
  expiredBody:
    'Your session has ended. Sign in again to finish this purchase. Nothing was charged.',
  signIn: 'Sign in',
  cancel: 'Not now',
};

export const ru: DeepPartial<SignInGateMessages> = {
  title: 'Войдите, чтобы продолжить',
  body: 'Чтобы покупать предметы и гемы, нужен аккаунт. Войдите, и мы сразу вернем вас сюда.',
  expiredBody:
    'Ваша сессия завершилась. Войдите снова, чтобы завершить покупку. Ничего не списано.',
  signIn: 'Войти',
  cancel: 'Не сейчас',
};

export const es: DeepPartial<SignInGateMessages> = {
  title: 'Inicia sesión para continuar',
  body: 'Necesitas una cuenta para comprar objetos y gemas. Inicia sesión y te traeremos de vuelta aquí.',
  expiredBody:
    'Tu sesión ha terminado. Vuelve a iniciar sesión para completar esta compra. No se ha cobrado nada.',
  signIn: 'Iniciar sesión',
  cancel: 'Ahora no',
};

export const fr: DeepPartial<SignInGateMessages> = {
  title: 'Connectez-vous pour continuer',
  body: 'Un compte est nécessaire pour acheter des objets et des gemmes. Connectez-vous et nous vous ramènerons ici.',
  expiredBody:
    'Votre session a expiré. Reconnectez-vous pour terminer cet achat. Rien n’a été débité.',
  signIn: 'Se connecter',
  cancel: 'Plus tard',
};

export const by: DeepPartial<SignInGateMessages> = {
  title: 'Увайдзіце, каб працягнуць',
  body: 'Каб купляць прадметы і гемы, патрэбны акаўнт. Увайдзіце, і мы адразу вернем вас сюды.',
  expiredBody:
    'Ваша сесія скончылася. Увайдзіце зноў, каб завяршыць пакупку. Нічога не спісана.',
  signIn: 'Увайсці',
  cancel: 'Не зараз',
};
