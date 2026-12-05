'use client';

import { useState, lazy, Suspense } from 'react';
import { Button } from '@arcadeum/ui';
import type { ButtonVariant } from '@arcadeum/ui';

const GamePickerModal = lazy(() =>
  import('@/features/games/ui/GamePickerModal').then((m) => ({
    default: m.GamePickerModal,
  })),
);

interface Props {
  label: string;
  testId: string;
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

/** Opens the game picker (quick match / play vs bot). */
export function LivePulsePickerButton({
  label,
  testId,
  variant = 'primary',
  fullWidth,
}: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant={variant}
        size="sm"
        fullWidth={fullWidth}
        data-testid={testId}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      {open && (
        <Suspense fallback={null}>
          <GamePickerModal open={open} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
