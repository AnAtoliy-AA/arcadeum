'use client';

import { useTranslation } from '@/shared/i18n/useTranslation';
import {
  LobbyChoice,
  LobbyHostOnlyNote,
  LobbyOptionGroup,
  LobbyOptionStack,
} from '@/features/games/ui/LobbyOptionKit';
import { GameThemePicker } from '@/features/games/ui/GameThemePicker';
import { useRoomOptions } from '@/features/games/hooks/useRoomOptions';
import {
  DIFFICULTIES,
  MODES,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import type { TowerDefenseUiOptions } from '../types';

export const TOWER_DEFENSE_LOBBY_THEME = {
  fallbackLightGradient:
    'linear-gradient(90deg, #f8fafc 0%, #e2e8f0 50%, #f8fafc 100%)',
  buttonGradient: 'linear-gradient(135deg, #16a34a 0%, #166534 100%)',
};

interface Props {
  options: TowerDefenseUiOptions;
  roomId: string;
  userId: string;
  isHost: boolean;
}

export function TowerDefenseLobbyOptions({
  options,
  roomId,
  userId,
  isHost,
}: Props) {
  const { t } = useTranslation();
  const { setOption } = useRoomOptions({ roomId, userId });

  const items = MODES.map((mode) => ({
    id: mode,
    label: t(`games.tower_defense_v1.variants.${mode}.name`),
    description: t(`games.tower_defense_v1.variants.${mode}.description`),
    testId: `td-mode-${mode}`,
  }));

  const levels = DIFFICULTIES.map((level) => ({
    id: level,
    label: t(`games.tower_defense_v1.lobby.difficulty.${level}.name`),
    description: t(
      `games.tower_defense_v1.lobby.difficulty.${level}.description`,
    ),
    testId: `td-difficulty-${level}`,
  }));

  return (
    <LobbyOptionStack>
      <LobbyHostOnlyNote show={!isHost} />
      <LobbyOptionGroup
        title={t('games.tower_defense_v1.lobby.mode')}
        hint={t('games.tower_defense_v1.lobby.modeHint')}
      >
        <LobbyChoice
          items={items}
          value={options.mode}
          disabled={!isHost}
          aria-label={t('games.tower_defense_v1.lobby.mode')}
          showDescription={false}
          onChange={(mode) => setOption({ mode })}
        />
      </LobbyOptionGroup>
      <LobbyOptionGroup
        title={t('games.tower_defense_v1.lobby.difficultyTitle')}
        hint={t('games.tower_defense_v1.lobby.difficultyHint')}
      >
        <LobbyChoice
          items={levels}
          value={options.difficulty}
          disabled={!isHost}
          aria-label={t('games.tower_defense_v1.lobby.difficultyTitle')}
          onChange={(difficulty) => setOption({ difficulty })}
        />
      </LobbyOptionGroup>
      <LobbyOptionGroup title={t('games.create.sectionVariant')}>
        <GameThemePicker
          selectedTheme={options.theme}
          onSelect={(themeId) =>
            setOption({ theme: themeId, variant: themeId })
          }
          disabled={!isHost}
        />
      </LobbyOptionGroup>
    </LobbyOptionStack>
  );
}
