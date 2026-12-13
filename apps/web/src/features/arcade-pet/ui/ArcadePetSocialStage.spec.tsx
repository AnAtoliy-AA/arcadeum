import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { ArcadePetSocialStage } from './ArcadePetSocialStage';
import { useArcadePetStore } from '../store/useArcadePetStore';
import { useGameStore } from '@/features/games/store/gameStore';
import { mockUseTranslation } from '../test/mock-translation';

let mockPathname = '/en/rooms/room-1';
vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => mockUseTranslation(),
}));

describe('ArcadePetSocialStage', () => {
  const onOpenCare = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = '/en/rooms/room-1';
    useArcadePetStore.setState({
      pet: {
        id: 'test-pet-1',
        name: 'PixelBuddy',
        species: 'cyber_cat',
        stage: 'adult',
        theme: 'cyberpunk',
        stats: {
          hunger: 80,
          happiness: 90,
          energy: 85,
          hygiene: 70,
          discipline: 60,
          health: 100,
          weight: 12,
          level: 3,
          xp: 150,
        },
        timestamps: {
          bornAt: Date.now() - 100000,
          lastInteractedAt: Date.now(),
          lastFedAt: Date.now(),
          lastSleptAt: Date.now(),
          lastCleanedAt: Date.now(),
          lastTrainedAt: Date.now(),
        },
        inventory: {},
        isSleeping: false,
        poopCount: 0,
      },
    });

    useGameStore.setState({
      room: null,
    });
  });

  it('renders local screen companion with pet name', () => {
    render(<ArcadePetSocialStage onOpenCare={onOpenCare} />);

    expect(screen.getByTestId('arcade-pet-social-stage')).toBeInTheDocument();
    expect(
      screen.getByTestId('arcade-pet-local-screen-pet'),
    ).toBeInTheDocument();
    expect(screen.getByText('PixelBuddy')).toBeInTheDocument();
  });

  it('triggers onOpenCare when local pet is clicked', () => {
    render(<ArcadePetSocialStage onOpenCare={onOpenCare} />);

    const localPet = screen.getByTestId('arcade-pet-local-screen-pet');
    fireEvent.click(localPet);

    expect(onOpenCare).toHaveBeenCalledTimes(1);
  });

  it('renders friend pet when another member is present in room', () => {
    useGameStore.setState({
      room: {
        id: 'room-1',
        gameId: 'chess_v1',
        name: 'Friendly Match',
        hostId: 'host-1',
        visibility: 'public',
        playerCount: 2,
        maxPlayers: 2,
        createdAt: new Date().toISOString(),
        status: 'in_progress',
        members: [
          {
            id: 'host-1',
            displayName: 'BobMaster',
            isHost: true,
          },
        ],
      },
    });

    render(
      <ArcadePetSocialStage
        currentUserId="local-player-id"
        onOpenCare={onOpenCare}
      />,
    );

    expect(
      screen.getByTestId('arcade-pet-remote-screen-pet'),
    ).toBeInTheDocument();
    expect(screen.getByText("BobMaster's Pet")).toBeInTheDocument();
  });

  it('does not render remote pet when user is the only member in the room', () => {
    useGameStore.setState({
      room: {
        id: 'room-1',
        gameId: 'chess_v1',
        name: 'Solo Match',
        hostId: 'my-user-id',
        visibility: 'public',
        playerCount: 1,
        maxPlayers: 2,
        createdAt: new Date().toISOString(),
        status: 'in_progress',
        members: [
          {
            id: 'my-user-id',
            displayName: 'Anatoli Aliaksandrau',
            isHost: true,
          },
        ],
      },
    });

    render(
      <ArcadePetSocialStage
        currentUserId="my-user-id"
        onOpenCare={onOpenCare}
      />,
    );

    expect(
      screen.queryByTestId('arcade-pet-remote-screen-pet'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Anatoli Aliaksandrau's Pet"),
    ).not.toBeInTheDocument();
  });

  it('renders home booth and hides roaming pet when pet is at home', () => {
    useArcadePetStore.setState({ isAtHome: true });
    render(<ArcadePetSocialStage onOpenCare={onOpenCare} />);

    expect(screen.getByTestId('arcade-pet-home-booth')).toBeInTheDocument();
    expect(screen.getByTestId('arcade-pet-inside-house')).toBeInTheDocument();
    expect(
      screen.queryByTestId('arcade-pet-local-screen-pet'),
    ).not.toBeInTheDocument();
  });

  it('hides home booth by default when pet is roaming outside', () => {
    useArcadePetStore.setState({ isAtHome: false });
    render(<ArcadePetSocialStage onOpenCare={onOpenCare} />);

    expect(
      screen.queryByTestId('arcade-pet-home-booth'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByTestId('arcade-pet-local-screen-pet'),
    ).toBeInTheDocument();
  });

  it('wakes the pet from the house on click and announces it', () => {
    const { pet } = useArcadePetStore.getState();
    useArcadePetStore.setState({
      pets: pet ? [pet] : [],
      activePetId: pet?.id ?? null,
      isAtHome: true,
      wakeNotice: null,
    });
    render(<ArcadePetSocialStage onOpenCare={onOpenCare} />);

    fireEvent.click(screen.getByTestId('arcade-pet-house-structure'));

    expect(useArcadePetStore.getState().isAtHome).toBe(false);
    expect(screen.getByTestId('arcade-pet-wake-notice')).toHaveTextContent(
      'PixelBuddy woke up!',
    );
    expect(
      screen.getByTestId('arcade-pet-local-screen-pet'),
    ).toBeInTheDocument();
  });

  describe('visiting opponent pet lifecycle', () => {
    const activeRoom = (status: 'in_progress' | 'completed') => ({
      id: 'room-1',
      gameId: 'chess_v1',
      name: 'Duel',
      hostId: 'opponent-id',
      visibility: 'public' as const,
      playerCount: 2,
      maxPlayers: 2,
      createdAt: new Date().toISOString(),
      status,
      members: [
        { id: 'opponent-id', displayName: 'Rival', isHost: true },
        { id: 'me', displayName: 'Me', isHost: false },
      ],
    });

    it('removes the opponent pet when the game is over', () => {
      useGameStore.setState({ room: activeRoom('in_progress') });
      render(
        <ArcadePetSocialStage currentUserId="me" onOpenCare={onOpenCare} />,
      );
      expect(
        screen.getByTestId('arcade-pet-remote-screen-pet'),
      ).toBeInTheDocument();

      act(() => {
        useGameStore.setState({ room: activeRoom('completed') });
      });

      expect(
        screen.queryByTestId('arcade-pet-remote-screen-pet'),
      ).not.toBeInTheDocument();
      expect(
        screen.getByTestId('arcade-pet-local-screen-pet'),
      ).toBeInTheDocument();
    });

    it('removes the opponent pet when the opponent leaves the room', () => {
      useGameStore.setState({ room: activeRoom('in_progress') });
      render(
        <ArcadePetSocialStage currentUserId="me" onOpenCare={onOpenCare} />,
      );
      act(() => {
        const room = activeRoom('in_progress');
        useGameStore.setState({
          room: { ...room, members: room.members.slice(1) },
        });
      });
      expect(
        screen.queryByTestId('arcade-pet-remote-screen-pet'),
      ).not.toBeInTheDocument();
    });

    it('does not carry the opponent pet onto other pages (stale room in store)', () => {
      // The game store keeps the last room after the room socket disconnects.
      useGameStore.setState({ room: activeRoom('in_progress') });
      mockPathname = '/en/games';
      render(
        <ArcadePetSocialStage currentUserId="me" onOpenCare={onOpenCare} />,
      );
      expect(
        screen.queryByTestId('arcade-pet-remote-screen-pet'),
      ).not.toBeInTheDocument();
      expect(
        screen.getByTestId('arcade-pet-local-screen-pet'),
      ).toBeInTheDocument();
    });

    it('shows spectators the same rule (a player pet only while active)', () => {
      useGameStore.setState({ room: activeRoom('in_progress') });
      const { rerender } = render(
        <ArcadePetSocialStage
          currentUserId="spectator"
          onOpenCare={onOpenCare}
        />,
      );
      expect(
        screen.getByTestId('arcade-pet-remote-screen-pet'),
      ).toBeInTheDocument();
      act(() => {
        useGameStore.setState({ room: activeRoom('completed') });
      });
      rerender(
        <ArcadePetSocialStage
          currentUserId="spectator"
          onOpenCare={onOpenCare}
        />,
      );
      expect(
        screen.queryByTestId('arcade-pet-remote-screen-pet'),
      ).not.toBeInTheDocument();
    });

    it('leaves no timers behind after unmount', () => {
      vi.useFakeTimers();
      try {
        useGameStore.setState({ room: activeRoom('in_progress') });
        const { unmount } = render(
          <ArcadePetSocialStage currentUserId="me" onOpenCare={onOpenCare} />,
        );
        expect(vi.getTimerCount()).toBeGreaterThan(0);
        unmount();
        expect(vi.getTimerCount()).toBe(0);
      } finally {
        vi.useRealTimers();
      }
    });

    it('stops the opponent walk timer once the game is over', () => {
      vi.useFakeTimers();
      try {
        useGameStore.setState({ room: activeRoom('in_progress') });
        render(
          <ArcadePetSocialStage currentUserId="me" onOpenCare={onOpenCare} />,
        );
        const withOpponent = vi.getTimerCount();
        act(() => {
          useGameStore.setState({ room: activeRoom('completed') });
        });
        expect(vi.getTimerCount()).toBe(withOpponent - 1);
      } finally {
        vi.useRealTimers();
      }
    });
  });
});
