import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { translate } from '@/features/moderation/__tests__/testUtils';

vi.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: translate }),
}));
vi.mock('@/entities/session/model/useSessionTokens', () => ({
  useSessionTokens: () => ({
    snapshot: { accessToken: 'tok', userId: 'me' },
    hydrated: true,
  }),
}));
vi.mock('@/shared/ui/PlayerAvatar', () => ({
  EquippedPlayerAvatar: ({ name }: { name?: string }) =>
    React.createElement('span', null, name),
}));
vi.mock('@/features/shop/hooks/useEquippedCosmetics', () => ({
  useEquippedCosmetics: () => ({ nameColor: null }),
}));

import { ChatLogItem } from '../ChatLogItem';
import { useModerationStore } from '@/features/moderation/store/moderationStore';
import type { ChatLogEntry } from '../../store/gameChatStore';

const log = {
  id: 'm1',
  type: 'message',
  message: 'hello there',
  senderId: 'bob',
  createdAt: '2026-11-01T00:00:00.000Z',
  scope: 'all',
} as ChatLogEntry;

describe('ChatLogItem moderation', () => {
  beforeEach(() => useModerationStore.getState().reset());

  it('offers a report button on other players messages', () => {
    render(<ChatLogItem log={log} senderName="Bob" currentUserId="me" />);
    fireEvent.click(screen.getByTestId('report-message-button'));
    expect(useModerationStore.getState().reportTarget).toMatchObject({
      targetType: 'room_message',
      targetId: 'm1',
      blockUserId: 'bob',
      preview: 'hello there',
    });
  });

  it('does not offer reporting your own messages', () => {
    render(
      <ChatLogItem
        log={{ ...log, senderId: 'me' }}
        senderName="Me"
        currentUserId="me"
      />,
    );
    expect(screen.queryByTestId('report-message-button')).toBeNull();
  });

  it('hides messages from blocked users', () => {
    useModerationStore.getState().setBlockedIds(['bob']);
    const { container } = render(
      <ChatLogItem log={log} senderName="Bob" currentUserId="me" />,
    );
    expect(container.textContent).not.toContain('hello there');
  });
});
