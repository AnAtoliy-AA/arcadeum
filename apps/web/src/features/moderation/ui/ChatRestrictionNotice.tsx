'use client';

import { Notice } from '@arcadeum/ui';
import { formatSafeDate } from '@/shared/lib/date';
import type { ChatRestriction } from '../lib/reportErrors';
import { useModT } from './useModT';

/** Explains why the last chat message was refused (mute, block, filter). */
export function ChatRestrictionNotice({
  restriction,
  onDismiss,
}: {
  restriction: ChatRestriction | null;
  onDismiss?: () => void;
}) {
  const t = useModT();
  if (!restriction) return null;
  let text: string;
  if (restriction.reason === 'muted') {
    text = restriction.mutedUntil
      ? t('chat.muted', {
          until: formatSafeDate(restriction.mutedUntil, {
            dateStyle: 'medium',
            timeStyle: 'short',
          }),
        })
      : t('chat.mutedPermanent');
  } else if (restriction.reason === 'blocked') {
    text = t('chat.blocked');
  } else {
    text = t('chat.filtered');
  }
  return (
    <Notice
      tone="warning"
      role="alert"
      onDismiss={onDismiss}
      data-testid="chat-restriction-notice"
    >
      {text}
    </Notice>
  );
}
