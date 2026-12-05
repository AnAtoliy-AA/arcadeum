'use client';

import { useId, useState } from 'react';
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Notice,
} from '@arcadeum/ui';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { moderationApi } from '../api';
import { useModerationStore } from '../store/moderationStore';
import { useModT } from './useModT';

interface BlockUserButtonProps {
  userId: string;
  name: string;
  size?: 'sm' | 'md';
  onBlocked?: () => void;
}

/** "Block" button with a confirmation dialog explaining what blocking does. */
export function BlockUserButton({
  userId,
  name,
  size = 'sm',
  onBlocked,
}: BlockUserButtonProps) {
  const t = useModT();
  const titleId = useId();
  const { snapshot } = useSessionTokens();
  const isBlocked = useModerationStore((s) => s.blockedIds.includes(userId));
  const addBlocked = useModerationStore((s) => s.addBlocked);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  if (!snapshot.accessToken || snapshot.userId === userId || isBlocked) {
    return null;
  }

  const confirm = async () => {
    setPending(true);
    setError(false);
    try {
      await moderationApi.blockUser(userId, {
        token: snapshot.accessToken || undefined,
      });
      addBlocked(userId);
      setOpen(false);
      onBlocked?.();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        size={size}
        onClick={() => setOpen(true)}
        aria-label={t('block.actionAria', { name })}
        data-testid="block-user-button"
      >
        {t('block.action')}
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        ariaLabelledBy={titleId}
      >
        <ModalContent maxWidth={440} data-testid="block-dialog">
          <ModalHeader onClose={() => setOpen(false)}>
            <ModalTitle id={titleId}>
              {t('block.confirmTitle', { name })}
            </ModalTitle>
          </ModalHeader>
          <ModalBody>
            <p className="m-0 text-sm">{t('block.confirmBody')}</p>
            {error ? (
              <Notice tone="danger" className="mt-3">
                {t('block.error')}
              </Notice>
            ) : null}
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {t('block.cancel')}
            </Button>
            <Button
              variant="danger"
              onClick={() => void confirm()}
              disabled={pending}
              data-testid="block-confirm"
            >
              {t('block.confirm')}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}
