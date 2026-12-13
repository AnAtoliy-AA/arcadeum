'use client';

import { useId } from 'react';
import { Modal, ModalContent } from '@arcadeum/ui';
import { useSignInPromptStore } from '../store/signInPromptStore';
import { SignInRequiredPanel } from './SignInRequiredPanel';

/** Mounted once (RootModals): the app-wide "sign in to continue" dialog. */
export function SignInPromptHost() {
  const open = useSignInPromptStore((s) => s.open);
  const returnTo = useSignInPromptStore((s) => s.returnTo);
  const hide = useSignInPromptStore((s) => s.hide);
  const titleId = useId();

  if (!open) return null;

  return (
    <Modal open onClose={hide} ariaLabelledBy={titleId}>
      <ModalContent maxWidth={380} data-testid="sign-in-prompt-dialog">
        <SignInRequiredPanel
          returnTo={returnTo}
          titleId={titleId}
          onCancel={hide}
        />
      </ModalContent>
    </Modal>
  );
}
