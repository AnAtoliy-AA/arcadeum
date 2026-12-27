'use client';

import { memo } from 'react';
import { CloseIcon, Button } from '@arcadeum/ui';
import {
  useTranslation,
  type TranslationKey,
} from '@/shared/i18n/useTranslation';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  CloseButton,
  ModalActions,
} from './SharedModal';

export interface RuleSection {
  title: string;
  body: string;
  badge?: string;
}

/** The numbered rule cards, shared by the modal and the inline panel. */
export function RulesList({ rules }: { rules: RuleSection[] }) {
  return (
    <>
      {rules.map((rule, idx) => (
        <div
          key={rule.title}
          className="group relative flex gap-3.5 rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] p-3.5 transition-all hover:border-[var(--glassBorderStrong)] hover:bg-[var(--glassBgHover)]"
        >
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--primary)]/30 bg-[var(--primary)]/15 text-xs font-bold text-[var(--color)]">
            {rule.badge || idx + 1}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h4 className="text-sm font-bold text-[var(--color)] transition-colors group-hover:text-[var(--primaryFg)]">
              {rule.title}
            </h4>
            <p className="text-xs leading-relaxed text-[var(--textSecondary)]">
              {rule.body}
            </p>
          </div>
        </div>
      ))}
    </>
  );
}

export interface GameRulesModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: string;
  variant?: string;
  rules: RuleSection[];
  /** Render only the rule cards (no modal chrome) for the lobby panel. */
  panel?: boolean;
}

export const GameRulesModal = memo(function GameRulesModal({
  open,
  onClose,
  title,
  subtitle,
  icon = '📖',
  variant,
  rules,
  panel,
}: GameRulesModalProps) {
  const { t } = useTranslation();

  if (panel) return <RulesList rules={rules} />;
  if (!open) return null;

  return (
    <Modal open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <ModalContent
        maxWidth={560}
        variant={variant}
        data-testid="rules-modal"
        header={
          <ModalHeader variant={variant} className="p-5 pb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--glassBorder)] bg-[var(--backgroundHover)] text-xl shadow-inner">
                {icon}
              </div>
              <div className="flex flex-col">
                <ModalTitle variant={variant} className="text-xl">
                  {title}
                </ModalTitle>
                {subtitle ? (
                  <span className="text-xs text-[var(--textSecondary)]">
                    {subtitle}
                  </span>
                ) : null}
              </div>
            </div>
            <CloseButton
              onClick={onClose}
              aria-label="Close modal"
              title="Close"
              data-testid="modal-close-button"
            >
              <CloseIcon size={20} />
            </CloseButton>
          </ModalHeader>
        }
        footer={
          <ModalActions className="shrink-0 justify-end p-5 pt-3 border-t border-[var(--glassBorder)]">
            <Button
              variant="primary"
              size="sm"
              onClick={onClose}
              data-testid="rules-modal-got-it-button"
              className="px-6 text-xs font-semibold"
            >
              {t('common.actions.close' as TranslationKey) || 'Close'}
            </Button>
          </ModalActions>
        }
      >
        <div className="flex flex-col gap-3 py-2">
          <RulesList rules={rules} />
        </div>
      </ModalContent>
    </Modal>
  );
});
