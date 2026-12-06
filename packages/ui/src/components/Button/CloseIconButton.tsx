import { CloseIcon } from '../Icons';
import { cx } from '../../utils/cx';
import { Button } from './Button';
import type { ButtonProps } from './types';

export interface CloseIconButtonProps {
  /** Accessible name (pass a translated string). */
  'aria-label': string;
  onClick?: ButtonProps['onClick'];
  size?: ButtonProps['size'];
  /** Pixel size of the X glyph. */
  iconSize?: number;
  title?: string;
  disabled?: boolean;
  className?: string;
  'data-testid'?: string;
}

/**
 * Shared close (X) control. The glyph turns 90deg on hover and keyboard
 * focus and a further quarter turn while pressed; the rotation is removed
 * under `prefers-reduced-motion`. Only the glyph moves, so the focus ring
 * and hit area stay put.
 */
export const CloseIconButton = ({
  'aria-label': ariaLabel,
  onClick,
  size = 'sm',
  iconSize = 20,
  title,
  disabled,
  className,
  'data-testid': dataTestId,
}: CloseIconButtonProps) => (
  <Button
    variant="icon"
    size={size}
    onClick={onClick}
    aria-label={ariaLabel}
    title={title}
    disabled={disabled}
    data-testid={dataTestId}
    className={cx('group shrink-0', className)}
  >
    <span
      aria-hidden="true"
      data-testid="close-icon-glyph"
      className="inline-flex transition-transform duration-200 ease-out motion-reduce:transition-none motion-safe:group-hover:rotate-90 motion-safe:group-focus-visible:rotate-90 motion-safe:group-active:rotate-180"
    >
      <CloseIcon size={iconSize} />
    </span>
  </Button>
);
