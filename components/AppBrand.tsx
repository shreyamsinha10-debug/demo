export function AppBrand({
  className,
  size = "default",
}: {
  className?: string;
  size?: "default" | "sidebar" | "loading";
}) {
  const sizeClass =
    size === "sidebar"
      ? "text-lg"
      : size === "loading"
        ? "text-2xl"
        : "text-base";

  return (
    <span
      className={`font-semibold tracking-tight text-slate-900 ${sizeClass} ${className ?? ""}`}
    >
      BMSMan
    </span>
  );
}
