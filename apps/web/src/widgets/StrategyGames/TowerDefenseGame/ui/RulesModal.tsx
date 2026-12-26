'use client';

import { useTranslation } from '@/shared/i18n/useTranslation';
import { GameRulesModal } from '@/features/games/ui/GameRulesModal';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export function RulesModal({ open, onClose }: RulesModalProps) {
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
  ];
  return (
    <GameRulesModal
      open={open}
      onClose={onClose}
      title={t('games.tower_defense_v1.rules.title')}
      icon="🏰"
      rules={rules}
    />
  );
}
