interface HeritageDividerProps {
  variant?: "railway" | "heritage";
  className?: string;
}

export function HeritageDivider({ variant = "railway", className = "" }: HeritageDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`${variant === "railway" ? "railway-rule" : "heritage-rule"} ${className}`}
    />
  );
}
