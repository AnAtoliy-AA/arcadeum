'use client';

import { memo, useCallback, useMemo, useState } from 'react';
import { GameWidgetContainer } from '@/features/games/ui/GameWidgetContainer';
import { GameEndModals } from '@/features/games/ui/GameEndModals';
import {
  useGameChatIntegration,
  useGameChatSend,
  useGameEndState,
  useGameResult,
  useGameRoomActions,
} from '@/features/games/hooks';
import { resolveDisplayName } from '@/features/games/lib/resolveDisplayName';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { TOWER_STATS } from '@arcadeum/games-core/games/tower-defense/tower-defense.constants';
import type { TowerDefenseGameProps, TowerType } from '../types';
import { useTowerDefenseState } from '../hooks/useTowerDefenseState';
import { useTowerDefenseActions } from '../hooks/useTowerDefenseActions';
import { useWaveReplay } from '../hooks/useWaveReplay';
import { useTowerDefenseAnnouncement } from '../hooks/useTowerDefenseAnnouncement';
import { resolveTowerDefenseOptions } from '../lib/options';
import { TOWER_DEFENSE_THEMES } from '../lib/constants';
import { getTowerDefenseTheme } from '../lib/theme';
import { TowerDefenseThemeProvider } from '../lib/TowerDefenseThemeContext';
import { TowerDefenseLobby } from './TowerDefenseLobby';
import { TowerDefenseBoard } from './TowerDefenseBoard';
import { TowerPalette } from './TowerPalette';
import { TowerInfoPanel } from './TowerInfoPanel';
import { WaveHud } from './WaveHud';
import { PlayersStrip } from './PlayersStrip';
import { WaveSummary } from './WaveSummary';
import { RulesModal } from './RulesModal';
import { FirstTimeHint } from './FirstTimeHint';
import { useTowerDefenseFeel } from '../hooks/useTowerDefenseFeel';
import { playTdSound } from '../lib/sfx';

function TowerDefenseGameImpl({
  roomId,
  room: initialRoom,
  session: initialSession,
  currentUserId,
  isHost,
  showRulesOpen,
  onShowRulesClose,
}: TowerDefenseGameProps) {
  const { t } = useTranslation();
  const {
    room,
    onLeaveRoom,
    onDeleteRoom,
    onKickPlayer,
    onRefresh,
    onReorderPlayers,
  } = useGameRoomActions(roomId, initialRoom);
  const isLobby = room?.status === 'lobby';

  const {
    snapshot,
    currentPlayerId,
    myTurn,
    isGameOver,
    me,
    pendingCount,
    startBusy,
    setStartBusy,
    session,
  } = useTowerDefenseState({ roomId, currentUserId, initialSession });

  const {
    startSession,
    placeTower,
    upgradeTower,
    sellTower,
    setTarget,
    endTurn,
  } = useTowerDefenseActions({
    roomId,
    userId: currentUserId,
    onActionStart: (action) => {
      if (action === 'start') setStartBusy(true);
    },
  });

  const placeTowerSfx = useCallback(
    (type: TowerType, x: number, y: number) => {
      playTdSound('place');
      placeTower(type, x, y);
    },
    [placeTower],
  );

  const options = useMemo(
    () => resolveTowerDefenseOptions(room?.gameOptions),
    [room?.gameOptions],
  );
  const visualTheme = options.theme;
  const theme = useMemo(() => getTowerDefenseTheme(visualTheme), [visualTheme]);
  const variantTokens =
    TOWER_DEFENSE_THEMES.find((v) => v.id === options.variant) ??
    TOWER_DEFENSE_THEMES[0];

  const resolveName = useCallback(
    (id?: string | null) =>
      resolveDisplayName(id, {
        currentUserId,
        members: room?.members,
        playerOrder: snapshot?.playerOrder,
      }),
    [currentUserId, room, snapshot],
  );

  const sendChat = useGameChatSend(roomId, currentUserId, 'tower_defense_v1');
  useGameChatIntegration(snapshot?.logs, sendChat, resolveName);

  const winnerIds = useMemo(
    () =>
      snapshot?.result === 'victory'
        ? snapshot.players.filter((p) => p.alive).map((p) => p.playerId)
        : [],
    [snapshot],
  );
  const { result, resultMessages } = useGameResult({
    session,
    isGameOver,
    currentUserId,
    gameId: 'tower_defense_v1',
    gameOverKey: 'games.tower_defense_v1.gameOver',
    winnerIds,
    isDraw: false,
    t,
  });
  const gameEnd = useGameEndState({
    roomId,
    currentUserId,
    session,
    isGameOver,
    result,
    resultMessages,
  });

  // Wave animation + summary.
  const replay = useWaveReplay(snapshot?.lastWave ?? null);
  const [dismissedWave, setDismissedWave] = useState(0);
  const lastWave = snapshot?.lastWave ?? null;
  const showSummary =
    !!lastWave &&
    !replay.replaying &&
    lastWave.wave > dismissedWave &&
    !isGameOver;

  // Build selection: a tower type to place, or a placed tower to inspect.
  const [placingType, setPlacingType] = useState<TowerType | null>(null);
  const [selectedTowerId, setSelectedTowerId] = useState<number | null>(null);
  const feel = useTowerDefenseFeel({
    replay,
    result: snapshot?.result ?? null,
    t,
  });
  const {
    notice,
    setNotice,
    bannerText,
    hintSeen,
    dismissHint,
    hintRulesOpen,
    setHintRulesOpen,
    handleInvalidCell,
  } = feel;

  const towers = replay.towers ?? snapshot?.towers ?? [];
  const selectedTower =
    selectedTowerId !== null
      ? (snapshot?.towers.find((tw) => tw.id === selectedTowerId) ?? null)
      : null;
  const canBuild = myTurn && !isGameOver && !replay.replaying;
  // A pending placement is void the moment the viewer can no longer build.
  const activePlacing = canBuild ? placingType : null;
  const gold = me?.gold ?? 0;

  const ownerColors = useMemo(() => {
    const map: Record<string, string> = {};
    snapshot?.players.forEach((p, i) => {
      map[p.playerId] = theme.playerColors[i % theme.playerColors.length];
    });
    return map;
  }, [snapshot?.players, theme.playerColors]);

  const clearSelection = useCallback(() => {
    setPlacingType(null);
    setSelectedTowerId(null);
  }, []);

  const handleCellClick = useCallback(
    (x: number, y: number) => {
      if (!activePlacing) {
        setSelectedTowerId(null);
        return;
      }
      const cost = TOWER_STATS[activePlacing].cost;
      if (gold < cost) {
        playTdSound('error');
        setNotice(t('games.tower_defense_v1.game.notEnoughGold'));
        return;
      }
      placeTowerSfx(activePlacing, x, y);
      // Keep the type armed for quick repeat builds while gold lasts.
      if (gold - cost < cost) setPlacingType(null);
    },
    [activePlacing, gold, placeTowerSfx, setNotice, t],
  );

  const handleTowerClick = useCallback((id: number) => {
    setPlacingType(null);
    setSelectedTowerId((prev) => (prev === id ? null : id));
  }, []);

  const handleSelectType = useCallback((type: TowerType | null) => {
    setSelectedTowerId(null);
    setPlacingType(type);
  }, []);

  const announcement = useTowerDefenseAnnouncement({
    snapshot,
    myTurn,
    currentUserId,
  });
  const resultStats = useMemo(() => {
    if (!snapshot || !isGameOver) return undefined;
    const survived =
      snapshot.result === 'victory' && snapshot.totalWaves > 0
        ? snapshot.totalWaves
        : Math.max(0, (snapshot.lastWave?.wave ?? 1) - 1);
    return {
      customStats: [
        {
          id: 'waves',
          label: t('games.tower_defense_v1.game.stats.waves'),
          value:
            snapshot.totalWaves > 0
              ? `${survived} / ${snapshot.totalWaves}`
              : survived,
        },
        {
          id: 'towers',
          label: t('games.tower_defense_v1.game.stats.towers'),
          value: me?.towersBuilt ?? 0,
        },
        {
          id: 'kills',
          label: t('games.tower_defense_v1.game.stats.kills'),
          value: me?.kills ?? 0,
        },
      ],
    };
  }, [snapshot, isGameOver, me, t]);

  if (!room) return null;

  if (isLobby) {
    return (
      <TowerDefenseThemeProvider variant={visualTheme}>
        <TowerDefenseLobby
          room={room}
          userId={currentUserId ?? ''}
          isHost={isHost}
          startBusy={startBusy}
          onStartGame={(opts) => {
            setStartBusy(true);
            startSession({
              withBots: !!opts?.withBots,
              botCount: opts?.botCount,
            });
          }}
          onLeaveRoom={() => onLeaveRoom(currentUserId ?? '')}
          onDeleteRoom={onDeleteRoom}
          onKickPlayer={(userId) => onKickPlayer(userId, currentUserId ?? '')}
          onRefresh={onRefresh}
          onReorderPlayers={onReorderPlayers}
          showRulesOpen={showRulesOpen}
          onShowRulesClose={onShowRulesClose}
        />
      </TowerDefenseThemeProvider>
    );
  }

  const currentName = resolveName(currentPlayerId);
  const statusText = isGameOver
    ? undefined
    : myTurn
      ? t('games.tower_defense_v1.game.yourTurn')
      : t('games.tower_defense_v1.game.waiting', { name: currentName });

  const board = (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-3 p-3">
      {snapshot ? (
        <>
          <WaveHud
            wave={snapshot.wave}
            totalWaves={snapshot.totalWaves}
            baseHealth={snapshot.baseHealth}
            maxBaseHealth={snapshot.maxBaseHealth}
            gold={gold}
            replaying={replay.replaying}
            endsRound={pendingCount <= 1}
            canEndTurn={canBuild}
            isGameOver={isGameOver}
            onEndTurn={() => {
              clearSelection();
              endTurn();
            }}
            onSkipReplay={replay.skip}
            speed={replay.speed}
            paused={replay.paused}
            onSetSpeed={replay.setSpeed}
            onTogglePause={replay.togglePause}
          />
          {statusText ? (
            <p
              data-testid="td-status"
              role="status"
              className={
                notice
                  ? 'text-center text-xs font-semibold text-[#ef4444]'
                  : 'text-center text-xs text-[var(--textSecondary)]'
              }
            >
              {notice
                ? notice
                : activePlacing
                  ? t('games.tower_defense_v1.game.placing', {
                      tower: t(
                        `games.tower_defense_v1.towers.${activePlacing}.name`,
                      ),
                    })
                  : statusText}
            </p>
          ) : null}
          {!hintSeen &&
          canBuild &&
          snapshot.wave === 1 &&
          towers.length === 0 ? (
            <FirstTimeHint
              onOpenRules={() => setHintRulesOpen(true)}
              onDismiss={dismissHint}
            />
          ) : null}
          <TowerDefenseBoard
            towers={towers}
            frame={replay.frame}
            prevFrame={replay.prevFrame}
            banner={bannerText}
            onInvalidCell={handleInvalidCell}
            selectedTowerId={selectedTower?.id ?? null}
            placingType={activePlacing}
            ownerColors={ownerColors}
            disabled={!canBuild}
            stepMs={replay.paused ? 0 : 100 / replay.speed}
            onCellClick={handleCellClick}
            onTowerClick={handleTowerClick}
            onDeselect={clearSelection}
          />
          {selectedTower ? (
            <TowerInfoPanel
              tower={selectedTower}
              ownerName={resolveName(selectedTower.ownerId)}
              isOwner={selectedTower.ownerId === currentUserId}
              canManage={canBuild && selectedTower.ownerId === currentUserId}
              gold={gold}
              onUpgrade={() => {
                playTdSound('upgrade');
                upgradeTower(selectedTower.id);
              }}
              onSell={() => {
                playTdSound('sell');
                sellTower(selectedTower.id);
                setSelectedTowerId(null);
              }}
              onSetTarget={(target) => setTarget(selectedTower.id, target)}
              onClose={clearSelection}
            />
          ) : (
            <TowerPalette
              gold={gold}
              canBuild={canBuild}
              selected={activePlacing}
              onSelect={handleSelectType}
            />
          )}
          {showSummary && lastWave ? (
            <WaveSummary
              report={lastWave}
              currentUserId={currentUserId}
              onDismiss={() => setDismissedWave(lastWave.wave)}
            />
          ) : null}
          <PlayersStrip
            players={snapshot.players}
            endedThisRound={snapshot.endedThisRound}
            currentPlayerId={currentPlayerId}
            currentUserId={currentUserId}
            colors={ownerColors}
            resolveName={resolveName}
          />
        </>
      ) : null}
    </div>
  );

  const modals = (
    <>
      <GameEndModals
        gameEnd={gameEnd}
        players={(snapshot?.players ?? []).map((p) => ({
          playerId: p.playerId,
          displayName: resolveName(p.playerId),
          alive: p.alive,
        }))}
        currentUserId={currentUserId}
        gameName={t('games.tower_defense_v1.name')}
        theme={visualTheme}
        stats={resultStats}
        t={t}
      />
      <RulesModal
        open={!!showRulesOpen || hintRulesOpen}
        onClose={() => {
          setHintRulesOpen(false);
          onShowRulesClose?.();
        }}
      />
    </>
  );

  return (
    <TowerDefenseThemeProvider variant={visualTheme}>
      <GameWidgetContainer
        theme={visualTheme}
        board={board}
        modals={modals}
        variant={options.variant}
        isMyTurn={myTurn}
        isGameOver={isGameOver}
        a11yAnnouncement={announcement}
        headerProps={{
          variantEmoji: variantTokens.emoji,
          title: t('games.tower_defense_v1.name'),
          subtitle: room?.name,
          onToggleResult: gameEnd.toggleResult,
          turn: {
            onClockUserId: currentPlayerId,
            isMyTurn: myTurn,
            isGameOver,
          },
        }}
      />
    </TowerDefenseThemeProvider>
  );
}

export default memo(TowerDefenseGameImpl);
