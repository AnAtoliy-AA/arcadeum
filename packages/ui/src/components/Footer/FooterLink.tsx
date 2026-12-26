import { cx } from '../../utils/cx';

export type FooterLinkProps = {
  /** Omit to render a button (for actions such as opening a dialog). */
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  children?: React.ReactNode;
  className?: string;
  'data-testid'?: string;
};

export function FooterLink({
  href,
  onClick,
  children,
  className,
  'data-testid': dataTestId,
}: FooterLinkProps) {
  const classes = cx(
    'no-underline transition-all duration-200',
    'text-[15px] leading-6 text-[var(--color)] opacity-85',
    'hover:translate-x-1 hover:text-[var(--primaryFg)] hover:opacity-100',
    'active:scale-[0.98] active:opacity-80',
    className,
  );

  if (href === undefined) {
    return (
      <button
        type="button"
        onClick={onClick}
        data-testid={dataTestId}
        className={cx(
          'cursor-pointer border-0 bg-transparent p-0 text-left font-[inherit]',
          classes,
        )}
      >
        {children}
      </button>
    );
  }

  return (
    <a href={href} onClick={onClick} data-testid={dataTestId} className={classes}>
      {children}
    </a>
  );
}
