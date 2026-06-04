/** FRP brand mark — static SVG (header) or animated GIF (sidebar). */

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

/** Animated GIF from public/frp-logo.gif (sidebar — same as earlier build). */
function FrpLogoMarkAnimated({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <img
      src="/frp-logo.gif"
      alt=""
      className={`shrink-0 object-contain ${className}`}
      width={40}
      height={40}
      decoding="async"
      aria-hidden
    />
  );
}

export function FrpLogo({
  className,
  variant = "icon",
  animated = false,
}: {
  className?: string;
  /** `lockup` = mark + FRP / ENGINEERING. `icon` = mark only. */
  variant?: "icon" | "lockup";
  /** Sidebar: plays animated GIF. Header: leave false for static SVG. */
  animated?: boolean;
}) {
  const markClass = animated ? "h-10 w-10" : "h-9 w-9";

  if (variant === "lockup") {
    return (
      <div
        className={`flex shrink-0 items-center gap-2.5 ${className ?? ""}`}
        aria-label="FRP Engineering"
      >
        {animated ? (
          <FrpLogoMarkAnimated className={markClass} />
        ) : (
          <FrpLogoMarkStatic className={markClass} />
        )}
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

  return animated ? (
    <FrpLogoMarkAnimated className={className ?? markClass} />
  ) : (
    <FrpLogoMarkStatic className={className ?? markClass} />
  );
}
