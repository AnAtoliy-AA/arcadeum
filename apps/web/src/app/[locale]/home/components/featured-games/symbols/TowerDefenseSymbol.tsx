import type { SVGProps } from 'react';

interface TowerDefenseSymbolProps extends SVGProps<SVGSVGElement> {
  className?: string;
}

export function TowerDefenseSymbol({ className }: TowerDefenseSymbolProps) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Enemy path */}
      <path
        d="M 4 50 H 38 V 32 H 18 V 18 H 60"
        opacity="0.3"
        strokeLinejoin="round"
        strokeWidth="6"
      />
      {/* Tower */}
      <path
        d="M 40 14 V 6 h 4 v 4 h 4 V 6 h 4 v 4 h 4 V 6 h 4 v 8 z M 42 14 v 14 h 16 V 14"
        fill="currentColor"
        fillOpacity="0.35"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      {/* Enemies */}
      <circle cx="12" cy="50" fill="#ef4444" r="4" strokeWidth="1.5" />
      <circle cx="26" cy="50" fill="#ef4444" r="4" strokeWidth="1.5" />
      <circle cx="38" cy="40" fill="#a855f7" r="5" strokeWidth="1.5" />
    </svg>
  );
}
