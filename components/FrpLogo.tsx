/** FRP brand mark — static SVG lockup and icon. */

const LOGO_BLOCKS = [
  { x: 2, y: 22, w: 7, h: 7, fill: "#F97316", rx: 1 },
  { x: 11, y: 22, w: 7, h: 7, fill: "#FB923C", rx: 1 },
  { x: 20, y: 14, w: 7, h: 7, fill: "#FDBA74", rx: 1 },
  { x: 11, y: 14, w: 7, h: 7, fill: "#F97316", rx: 1, opacity: 0.92 },
  { x: 2, y: 14, w: 7, h: 7, fill: "#EA580C", rx: 1, opacity: 0.88 },
  { x: 20, y: 6, w: 7, h: 7, fill: "#FED7AA", rx: 1 },
] as const;

function FrpLogoMarkStatic({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={`shrink-0 ${className}`} aria-hidden>
      {LOGO_BLOCKS.map((block, index) => (
        <rect
          key={index}
          x={block.x}
          y={block.y}
          width={block.w}
          height={block.h}
          rx={block.rx}
          fill={block.fill}
          fillOpacity={"opacity" in block ? block.opacity : 1}
        />
      ))}
    </svg>
  );
}

export function FrpLogo({
  className,
  variant = "icon",
}: {
  className?: string;
  /** `lockup` = mark + FRP / ENGINEERING. `icon` = mark only. */
  variant?: "icon" | "lockup";
}) {
  const markClass = "h-9 w-9";

  if (variant === "lockup") {
    return (
      <div
        className={`flex shrink-0 items-center gap-2.5 ${className ?? ""}`}
        aria-label="FRP Engineering"
      >
        <FrpLogoMarkStatic className={markClass} />
        <div className="leading-none">
          <span className="block text-base font-bold tracking-tight text-[#111827]">
            FRP
          </span>
          <span className="mt-0.5 block text-[9px] font-medium uppercase tracking-[0.18em] text-slate-400">
            Engineering
          </span>
        </div>
      </div>
    );
  }

  return <FrpLogoMarkStatic className={className ?? markClass} />;
}
