export const APP_NAME = "Muhasebeci";

/**
 * Muhasebeci mark: an "M" whose right peak rises higher than the left,
 * so it also reads as a line chart going up.
 */
export function LogoMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polyline
        points="5,18.5 5,8.5 12,14.5 19,5 19,18.5"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="5" r="2.1" fill="currentColor" />
    </svg>
  );
}

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-violet-600 text-white shadow-md">
        <LogoMark size={20} />
      </span>
      <span className={"text-lg font-bold tracking-tight " + (onDark ? "text-white" : "text-foreground")}>
        {APP_NAME}
      </span>
    </span>
  );
}
