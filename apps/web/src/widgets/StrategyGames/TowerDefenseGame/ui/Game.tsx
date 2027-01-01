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
import { useBuildSelection } from '../hooks/useBuildSelection';
import { useCoarsePointer } from '../hooks/useCoarsePointer';
import {
  AUTO_START_STORAGE_KEY,
  readAutoStart,
  useAutoStart,
} from '../hooks/useAutoStart';
import { PlacementConfirm } from './PlacementConfirm';
import { useBestRun } from '../hooks/useBestRun';
import { buildResultStats } from '../lib/resultStats';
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
  const canBuild = myTurn && !isGameOver && !replay.replaying;
  const gold = me?.gold ?? 0;
  const coarse = useCoarsePointer();
  const [autoStart, setAutoStart] = useState(() =>
    typeof window === 'undefined' ? false : readAutoStart(),
  );
  const toggleAutoStart = useCallback(() => {
    setAutoStart((prev) => {
      try {
        window.localStorage.setItem(AUTO_START_STORAGE_KEY, prev ? '0' : '1');
      } catch {
        // Storage can be blocked; the choice still holds for this visit.
      }
      return !prev;
    });
  }, []);
  const build = useBuildSelection({
    canBuild,
    gold,
    confirmPlacement: coarse,
    onPlace: placeTowerSfx,
    onNotice: setNotice,
    t,
  });
  const {
    activePlacing,
    pending,
    selectedTowerId,
    setSelectedTowerId,
    clearSelection,
    handleCellClick,
    confirmPending,
    cancelPending,
    handleTowerClick,
    handleSelectType,
  } = build;
  const selectedTower =
    selectedTowerId !== null
      ? (snapshot?.towers.find((tw) => tw.id === selectedTowerId) ?? null)
      : null;

  const autoStartLeft = useAutoStart({
    enabled: autoStart,
    // Only between waves: the first wave always waits for the player.
    ready: canBuild && pendingCount <= 1 && (snapshot?.wave ?? 1) > 1,
    activityKey: `${towers.length}:${gold}`,
    onStart: () => {
      clearSelection();
      endTurn();
    },
  });

  const ownerColors = useMemo(() => {
    const map: Record<string, string> = {};
    snapshot?.players.forEach((p, i) => {
      map[p.playerId] = theme.playerColors[i % theme.playerColors.length];
    });
    return map;
  }, [snapshot?.players, theme.playerColors]);

  const announcement = useTowerDefenseAnnouncement({
    snapshot,
    myTurn,
    currentUserId,
  });
  const bestRun = useBestRun(snapshot, isGameOver);
  const resultStats = useMemo(
    () =>
      snapshot && isGameOver
        ? buildResultStats(snapshot, me, t, bestRun)
        : undefined,
    [snapshot, isGameOver, me, t, bestRun],
  );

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
    <div className="mx-auto grid w-full max-w-[900px] grid-cols-1 gap-3 p-3 [@media(orientation:landscape)_and_(max-height:520px)]:max-w-none [@media(orientation:landscape)_and_(max-height:520px)]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      {snapshot ? (
        <>
          <div className="flex min-w-0 flex-col gap-3 [@media(orientation:landscape)_and_(max-height:520px)]:col-start-2 [@media(orientation:landscape)_and_(max-height:520px)]:row-start-1">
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
              autoStart={autoStart}
              onToggleAutoStart={toggleAutoStart}
              autoStartLeft={autoStartLeft}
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
          </div>
          <div className="min-w-0 [@media(orientation:landscape)_and_(max-height:520px)]:col-start-1 [@media(orientation:landscape)_and_(max-height:520px)]:row-span-2 [@media(orientation:landscape)_and_(max-height:520px)]:row-start-1">
            <TowerDefenseBoard
              towers={towers}
              frame={replay.frame}
              prevFrame={replay.prevFrame}
              banner={bannerText}
              onInvalidCell={handleInvalidCell}
              selectedTowerId={selectedTower?.id ?? null}
              placingType={activePlacing}
              pendingCell={pending}
              ownerColors={ownerColors}
              disabled={!canBuild}
              stepMs={replay.paused ? 0 : 100 / replay.speed}
              onCellClick={handleCellClick}
              onTowerClick={handleTowerClick}
              onDeselect={clearSelection}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-3 [@media(orientation:landscape)_and_(max-height:520px)]:col-start-2 [@media(orientation:landscape)_and_(max-height:520px)]:row-start-2">
            {pending && activePlacing ? (
              <PlacementConfirm
                type={activePlacing}
                onConfirm={confirmPending}
                onCancel={cancelPending}
              />
            ) : null}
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
          </div>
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
