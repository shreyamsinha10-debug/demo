import Image from "next/image";

/** FRP brand lockup — official static mark from brand assets. */

const LOCKUP_SRC = "/frp-logo-lockup.png";

const LOCKUP_HEIGHT = {
  default: "h-9 sm:h-10",
  header: "h-11 sm:h-12",
} as const;

export function FrpLogo({
  className,
  variant = "icon",
  size = "default",
}: {
  className?: string;
  /** `lockup` = full mark + FRP / ENGINEERING. `icon` = mark only (cropped from lockup). */
  variant?: "icon" | "lockup";
  /** `header` = slightly larger lockup for the top bar only. */
  size?: "default" | "header";
}) {
  if (variant === "lockup") {
    return (
      <Image
        src={LOCKUP_SRC}
        alt="FRP Engineering"
        width={200}
        height={48}
        className={`w-auto shrink-0 object-contain object-left ${LOCKUP_HEIGHT[size]} ${className ?? ""}`}
        priority
      />
    );
  }

  return (
    <Image
      src={LOCKUP_SRC}
      alt=""
      width={40}
      height={40}
      className={`h-9 w-9 shrink-0 object-cover object-left ${className ?? ""}`}
      aria-hidden
    />
  );
}
