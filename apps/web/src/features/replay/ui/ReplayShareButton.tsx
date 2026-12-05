'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button, CheckIcon, ShareIcon } from '@arcadeum/ui';
import type { TranslationKey } from '@/shared/i18n/useTranslation';

interface ReplayShareButtonProps {
  replayId: string;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

export function ReplayShareButton({ replayId, t }: ReplayShareButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleShare = useCallback(async () => {
    const url = `${window.location.origin}/replay/${replayId}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: t('games.replay.share.title'), url });
        return;
      } catch {
        // Cancelled or unsupported: fall back to copying the link.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard blocked: nothing else to do.
    }
  }, [replayId, t]);

  return (
    <Button
      variant={copied ? 'primary' : 'secondary'}
      size="md"
      onClick={handleShare}
      className="shrink-0 gap-2 self-start px-4 sm:self-auto"
      data-testid="replay-share"
    >
      <span className="flex items-center gap-2">
        {copied ? <CheckIcon size={16} /> : <ShareIcon size={16} />}
        <span>
          {copied
            ? t('games.replay.share.copied')
            : t('games.replay.share.button')}
        </span>
      </span>
    </Button>
  );
}
