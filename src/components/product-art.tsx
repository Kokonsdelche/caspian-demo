import type { ArtKind } from "@/lib/catalog";

export function ProductArt({
  tone,
  ink,
  kind,
  label,
}: {
  tone: string;
  ink: string;
  kind: ArtKind;
  label: string;
}) {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label={label}>
      <rect width="400" height="500" fill={tone} />
      <circle cx="300" cy="90" r="90" fill={ink} opacity="0.08" />
      <circle cx="70" cy="420" r="120" fill={ink} opacity="0.08" />
      {kind === "bar" && (
        <g>
          <rect x="78" y="150" width="244" height="168" rx="28" fill={ink} />
          <rect x="108" y="188" width="150" height="10" rx="5" fill={tone} opacity="0.55" />
          <rect x="108" y="214" width="96" height="8" rx="4" fill={tone} opacity="0.35" />
        </g>
      )}
      {kind === "jar" && (
        <g>
          <rect x="150" y="118" width="100" height="22" rx="6" fill={ink} />
          <rect x="128" y="140" width="144" height="210" rx="46" fill={ink} />
          <rect x="156" y="196" width="88" height="8" rx="4" fill={tone} opacity="0.45" />
        </g>
      )}
      {kind === "spray" && (
        <g>
          <rect x="176" y="96" width="48" height="28" rx="6" fill={ink} />
          <rect x="214" y="84" width="46" height="12" rx="6" fill={ink} />
          <rect x="150" y="124" width="100" height="230" rx="36" fill={ink} />
          <rect x="174" y="190" width="52" height="8" rx="4" fill={tone} opacity="0.4" />
        </g>
      )}
      {kind === "mini" && (
        <g>
          <rect x="184" y="150" width="32" height="16" rx="4" fill={ink} />
          <rect x="168" y="166" width="64" height="150" rx="22" fill={ink} />
        </g>
      )}
    </svg>
  );
}
