'use client';

import { useState } from 'react';
import { Button } from '@arcadeum/ui';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { AdminAgeStatusDialog } from './AdminAgeStatusDialog';

/** Admin users table: opens the user's age status dialog. */
export function AdminAgeButton({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        data-testid={`age-open-${userId}`}
      >
        {t('auth.ageGate.admin.button')}
      </Button>
      {open && (
        <AdminAgeStatusDialog userId={userId} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
