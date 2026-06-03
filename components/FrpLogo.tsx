/** Animated brand mark — use native img so GIF frames play (not next/image). */
export function FrpLogo({
  className = "h-9 w-9",
}: {
  className?: string;
}) {
  return (
    <img
      src="/frp-logo.gif"
      alt="FRP Engineering"
      className={`shrink-0 object-contain ${className}`}
      width={36}
      height={36}
      decoding="async"
    />
  );
}
