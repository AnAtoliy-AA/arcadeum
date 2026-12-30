'use client';

import { useMemo } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { ReusableGameLobby } from '@/features/games/ui/ReusableGameLobby';
import { withDifficultyDefault } from '@/features/games/ui/lobbyConfig';
import type { GameLobbyHostProps } from '@/features/games/ui/ReusableGameLobby.types';
import { getLobbyTheme } from '@/features/games/ui/lobbyTheme';
import { useEquippedGameTheme } from '@/features/games/hooks/useEquippedGameTheme';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
} from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import { resolveTowerDefenseOptions } from '../lib/options';
import { TOWER_DEFENSE_THEMES } from '../lib/constants';
import { RulesModal } from './RulesModal';
import {
  TOWER_DEFENSE_LOBBY_THEME,
  TowerDefenseLobbyOptions,
} from './TowerDefenseLobbyOptions';

export function TowerDefenseLobby({
  room,
  userId,
  isHost,
  startBusy,
  onStartGame,
  onReorderPlayers,
  onLeaveRoom,
  onDeleteRoom,
  onKickPlayer,
  onRefresh,
  showRulesOpen,
  onShowRulesClose,
}: GameLobbyHostProps) {
  const { t } = useTranslation();
  const equippedTheme = useEquippedGameTheme() ?? 'adventure';
  const options = useMemo(
    () => resolveTowerDefenseOptions(room.gameOptions, equippedTheme),
    [room.gameOptions, equippedTheme],
  );
  const lobbyTheme = useMemo(
    () =>
      getLobbyTheme(
        TOWER_DEFENSE_THEMES,
        options.variant,
        TOWER_DEFENSE_LOBBY_THEME.fallbackLightGradient,
        TOWER_DEFENSE_LOBBY_THEME.buttonGradient,
      ),
    [options.variant],
  );
  const found = TOWER_DEFENSE_THEMES.find((v) => v.id === options.variant);

  return (
    <>
      <ReusableGameLobby
        room={room}
        userId={userId}
        isHost={isHost}
        startBusy={startBusy}
        config={{
          gameName: t('games.tower_defense_v1.name'),
          gameIcon: '🏰',
          variantName: found ? t(found.name) : undefined,
          seats: { min: MIN_PLAYERS, max: MAX_PLAYERS },
          bots: { enabled: true },
          theme: lobbyTheme,
          labels: {
            startWithBotsLabel: t('games.tower_defense_v1.lobby.startWithBots'),
          },
        }}
        optionsSlot={
          <TowerDefenseLobbyOptions
            options={options}
            roomId={room.id}
            userId={userId}
            isHost={isHost}
          />
        }
        onStartGame={withDifficultyDefault(onStartGame)}
        howToPlaySlot={<RulesModal open onClose={() => {}} panel />}
        onLeaveRoom={onLeaveRoom}
        onDeleteRoom={onDeleteRoom}
        onKickPlayer={onKickPlayer}
        onRefresh={onRefresh}
        onReorderPlayers={onReorderPlayers}
      />
      <RulesModal
        open={!!showRulesOpen}
        onClose={onShowRulesClose ?? (() => {})}
      />
    </>
  );
}
