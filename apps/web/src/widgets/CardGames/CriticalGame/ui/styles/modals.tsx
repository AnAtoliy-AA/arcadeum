import React, { useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties } from 'react';

import { cx } from '@arcadeum/ui/utils/cx';
import {
  Button,
  type GameVariant,
  ModalButton,
  OptionButton,
} from '@arcadeum/ui';
import { Card as BaseCard } from './cards';

export { ModalButton, OptionButton };

function Overlay({
  className,
  onClick,
  'data-testid': testId,
  children,
}: {
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  'data-testid'?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cx(
        'flex flex-col items-stretch fixed top-0 left-0 right-0 bottom-0 bg-black/70 backdrop-blur-sm z-[9999] items-center justify-center',
        className,
      )}
      onClick={onClick}
      data-testid={testId}
    >
      {children}
    </div>
  );
}

interface ModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export function Modal({ open = false, onOpenChange, children }: ModalProps) {
  const handleOverlayClick = useCallback(() => {
    onOpenChange?.(false);
  }, [onOpenChange]);

  if (!open) return null;

  const overlay = (
    <Overlay onClick={handleOverlayClick} data-testid="modal-overlay">
      {children}
    </Overlay>
  );

  if (typeof document !== 'undefined') {
    return createPortal(overlay, document.body);
  }
  return overlay;
}

const MODAL_FRAME_VARIANT_CLASS = {
  cyberpunk: 'rounded-[4px] border-[#c026d3] bg-[rgba(20,0,30,0.95)]',
  underwater: 'border-[#22d3ee] bg-[rgba(8,51,68,0.85)]',
  crime: 'border-[#ef4444]',
  horror: 'border-[#7c3aed]',
  adventure: 'border-[#10b981]',
  'high-altitude-hike': 'border-[#06b6d4]',
  fiver: 'border-[#f59e0b]',
} as const;

function ModalFrame({
  variant,
  className,
  style,
  onClick,
  'data-testid': testId,
  children,
}: {
  variant?: GameVariant | string;
  className?: string;
  style?: CSSProperties;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  'data-testid'?: string;
  children?: React.ReactNode;
}) {
  const key = (variant ?? '') as keyof typeof MODAL_FRAME_VARIANT_CLASS;
  return (
    <div
      data-game-modal=""
      className={cx(
        'flex flex-col items-stretch bg-[#151718] text-[#ecefee] border-2 border-[var(--glassBorderStrong)] rounded-[24px] max-w-[600px] w-full max-h-[90%] relative overflow-hidden z-[10000] max-[480px]:rounded-[16px] max-[480px]:max-h-[85vh] max-[480px]:mx-2',
        MODAL_FRAME_VARIANT_CLASS[key],
        className,
      )}
      style={{ boxShadow: '0 5px 10px rgba(0, 0, 0, 0.3)', ...style }}
      onClick={onClick}
      data-testid={testId}
    >
      {children}
    </div>
  );
}

function ScrollArea({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cx(
        'flex flex-col items-stretch overflow-y-auto p-6 w-full h-full max-[480px]:p-4',
        className,
      )}
    >
      {children}
    </div>
  );
}

export const ModalContent = ({
  children,
  variant,
  onClick,
  style,
  'data-testid': testId,
}: {
  children: React.ReactNode;
  variant?: GameVariant;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  style?: CSSProperties;
  'data-testid'?: string;
}) => {
  return (
    <ModalFrame
      variant={variant}
      style={style}
      data-testid={testId}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
    >
      <ScrollArea>{children}</ScrollArea>
    </ModalFrame>
  );
};

const MODAL_ACCENT_BORDER_CLASS = {
  cyberpunk: 'border-b-[#06b6d4]',
  underwater: 'border-b-[#22d3ee]',
  crime: 'border-b-[#ef4444]',
  horror: 'border-b-[#7c3aed]',
  adventure: 'border-b-[#10b981]',
  'high-altitude-hike': 'border-b-[#06b6d4]',
  fiver: 'border-b-[#f59e0b]',
} as const;

export function ModalHeader({
  className,
  variant,
  children,
}: {
  className?: string;
  variant?: string;
  children?: React.ReactNode;
}) {
  const key = (variant ?? '') as keyof typeof MODAL_ACCENT_BORDER_CLASS;
  return (
    <div
      className={cx(
        'flex flex-row items-stretch justify-between items-center mb-6 pb-4 border-b-2 border-b-[var(--borderColor)]',
        MODAL_ACCENT_BORDER_CLASS[key],
        className,
      )}
    >
      {children}
    </div>
  );
}

const MODAL_ACCENT_TEXT_CLASS = {
  cyberpunk: 'text-[#06b6d4]',
  underwater: 'text-[#22d3ee]',
  crime: 'text-[var(--errorFg)]',
  horror: 'text-[#7c3aed]',
  adventure: 'text-[#10b981]',
  'high-altitude-hike': 'text-[#06b6d4]',
  fiver: 'text-[#f59e0b]',
} as const;

export function ModalTitle({
  className,
  variant,
  children,
}: {
  className?: string;
  variant?: string;
  children?: React.ReactNode;
}) {
  const key = (variant ?? '') as keyof typeof MODAL_ACCENT_TEXT_CLASS;
  return (
    <span
      className={cx(
        'text-[24px] font-bold text-white',
        MODAL_ACCENT_TEXT_CLASS[key],
        className,
      )}
    >
      {children}
    </span>
  );
}

export const CloseButton = ({
  variant,
  children,
  onClick,
  'data-testid': testId,
}: {
  variant?: GameVariant;
  children?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  'data-testid'?: string;
}) => (
  <Button
    className="text-white/80 motion-safe:hover:rotate-90 motion-safe:focus-visible:rotate-90 motion-safe:active:rotate-180 duration-200 hover:text-white hover:bg-white/10"
    variant="icon"
    size="sm"
    gameVariant={variant as GameVariant}
    onClick={onClick}
    data-testid={testId}
  >
    {children}
  </Button>
);

export function ModalSection({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cx('flex flex-col items-stretch mb-6', className)}>
      {children}
    </div>
  );
}

export function SectionLabel({
  className,
  variant,
  children,
}: {
  className?: string;
  variant?: string;
  children?: React.ReactNode;
}) {
  const key = (variant ?? '') as keyof typeof MODAL_ACCENT_TEXT_CLASS;
  return (
    <span
      className={cx(
        'text-[14px] font-semibold uppercase tracking-[0.5px] mb-3 text-amber-400',
        MODAL_ACCENT_TEXT_CLASS[key],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function OptionGrid({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cx(
        'flex flex-row items-stretch flex-wrap gap-3 max-[480px]:flex-col max-[480px]:gap-2',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ModalActions({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cx(
        'flex flex-row items-stretch gap-3 mt-8 max-[480px]:flex-col max-[480px]:gap-2 max-[480px]:mt-6',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ScrollableCardsGrid({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cx(
        'flex flex-wrap justify-center gap-3 max-h-[55vh] overflow-y-auto p-2 max-[480px]:max-h-[40vh] max-[480px]:p-1',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SelectableCard({
  className,
  style,
  selected,
  variant,
  cardType: _cardType,
  index: _index,
  onClick,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  selected?: boolean;
  variant?: string;
  cardType?: unknown;
  index?: unknown;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  children?: React.ReactNode;
}) {
  return (
    <BaseCard
      className={cx(
        'shrink-0',
        selected ? 'scale-[1.05]' : undefined,
        className,
      )}
      style={selected ? { ...style, borderColor: 'white' } : style}
      variant={variant}
      onClick={onClick}
    >
      {children}
    </BaseCard>
  );
}

export function RulesText({
  className,
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <span
      className={cx('leading-[24px] opacity-[0.9]', className)}
      style={style}
    >
      {children}
    </span>
  );
}

export function RulesTextPre({ children }: { children?: React.ReactNode }) {
  return <RulesText className="whitespace-pre-line">{children}</RulesText>;
}
