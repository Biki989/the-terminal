interface HeritageDividerProps {
  variant?: "railway" | "heritage";
  className?: string;
}

export function HeritageDivider({ variant = "railway", className = "" }: HeritageDividerProps) {
  return (
    <div
      aria-hidden="true"
      data-variant={variant}
      className={`lavender-mist-rule ${className}`}
    />
  );
}
