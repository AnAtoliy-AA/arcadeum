import { replayViewerRu } from './replay-viewer-ru';

export const replayRu = {
  viewer: replayViewerRu,
  loading: 'Загрузка повтора…',
  error: 'Повтор не найден',
  controls: {
    progress: 'Прогресс повтора',
    first: 'В начало',
    prev: 'Предыдущий ход',
    play: 'Воспроизвести',
    pause: 'Пауза',
    next: 'Следующий ход',
    last: 'В конец',
    stepCounter: 'Ход {{current}} / {{total}}',
  },
  header: {
    title: 'Повтор: {{game}}',
    draw: 'Ничья',
    winner: '{{name}} победил(а)',
    moves: '{{count}} ходов',
    duration: '{{min}}м {{sec}}с',
  },
  share: {
    title: 'Повтор игры',
    button: 'Поделиться',
    copied: 'Скопировано!',
  },
  card: {
    draw: 'Ничья',
    won: '{{name}} победил(а)',
    moves: '{{count}} ходов',
    duration: '{{min}}м',
    watch: 'Смотреть повтор',
  },
  list: {
    title: 'Повторы игр',
    total: '{{count}} повторов',
    empty: 'Повторов пока нет',
    prev: 'Назад',
    next: 'Далее',
    page: 'Страница {{current}} / {{total}}',
    filter: {
      all: 'Все игры',
      chess: 'Шахматы',
      checkers: 'Шашки',
      ticTacToe: 'Крестики-нолики',
      backgammon: 'Нарды',
      go: 'Го',
    },
  },
};
