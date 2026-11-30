'use client';

import { Button } from '@arcadeum/ui';
import { useConsentStore } from '../model/consentStore';

/** Re-opens the consent dialog (cookie policy, privacy policy). */
export function CookieSettingsButton({
  label,
  testId = 'cookie-settings-open',
}: {
  label: string;
  testId?: string;
}) {
  const openSettings = useConsentStore((s) => s.openSettings);
  const init = useConsentStore((s) => s.init);
  return (
    <Button
      variant="secondary"
      size="md"
      aria-haspopup="dialog"
      data-testid={testId}
      onClick={() => {
        init();
        openSettings();
      }}
    >
      {label}
    </Button>
  );
}
