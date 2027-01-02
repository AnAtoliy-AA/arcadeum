'use client';

import { useTranslation } from '@/shared/i18n/useTranslation';
import { GameRulesModal } from '@/features/games/ui/GameRulesModal';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
  /** Render only the rule cards (lobby "How to play" panel). */
  panel?: boolean;
}

export function RulesModal({ open, onClose, panel }: RulesModalProps) {
  const { t } = useTranslation();
  const rules = [
    {
      badge: '🎯',
      title: t('games.tower_defense_v1.rules.objectiveTitle'),
      body: t('games.tower_defense_v1.rules.objective'),
    },
    {
      badge: '🏗️',
      title: t('games.tower_defense_v1.rules.buildTitle'),
      body: t('games.tower_defense_v1.rules.build'),
    },
    {
      badge: '🌊',
      title: t('games.tower_defense_v1.rules.wavesTitle'),
      body: t('games.tower_defense_v1.rules.waves'),
    },
    {
      badge: '🪙',
      title: t('games.tower_defense_v1.rules.goldTitle'),
      body: t('games.tower_defense_v1.rules.gold'),
    },
    {
      badge: '🏹',
      title: t('games.tower_defense_v1.rules.towersTitle'),
      body: t('games.tower_defense_v1.rules.towersBody'),
    },
    {
      badge: '👾',
      title: t('games.tower_defense_v1.rules.enemiesTitle'),
      body: t('games.tower_defense_v1.rules.enemies'),
    },
  ];
  return (
    <GameRulesModal
      open={open}
      onClose={onClose}
      title={t('games.tower_defense_v1.rules.title')}
      icon="🏰"
      rules={rules}
      panel={panel}
    />
  );
}
