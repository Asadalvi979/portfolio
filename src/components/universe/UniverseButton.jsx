/**
 * UniverseButton — the Digital Universe button.
 * From the screens: full radius, label-lg (Lato bold 14px), 150ms state
 * motion, champagne fill for primary, hairline outline for secondary,
 * 44px circular icon button. Minimum touch target 44px.
 *
 * Variants:
 * - primary:   bg-primary text-on-primary, hover bg-primary-container
 * - secondary: bg-surface-container-high, border-outline-variant,
 *              hover border-primary / text-primary
 * - ghost:     transparent, hover text-primary (text links / quiet actions)
 * - icon:      44px circle, surface-low bg, outline-variant border
 *
 * Renders an <a> when `href` is given, otherwise a <button>.
 * Loading shows a spinner (transform-only) and disables interaction.
 */
const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-body text-label-lg " +
  "transition-colors duration-state-change ease-state-change " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS = {
  primary: "bg-universe-primary text-universe-on-primary hover:bg-universe-primary-container",
  secondary:
    "bg-universe-surface-container-high text-universe-on-surface border border-universe-outline-variant " +
    "hover:border-universe-primary hover:text-universe-primary",
  ghost: "bg-transparent text-universe-on-surface-variant hover:text-universe-primary",
  icon: "bg-universe-surface-container-low text-universe-primary border border-universe-outline-variant " +
    "hover:border-universe-primary",
};

const SIZES = {
  md: "min-h-[44px] px-6 py-3",
  sm: "min-h-[40px] px-4 py-2",
  icon: "h-11 w-11 p-0",
};

function Spinner({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}

export default function UniverseButton({
  children,
  variant = "primary",
  size = "md",
  href,
  icon,
  loading = false,
  disabled = false,
  className = "",
  type,
  ...rest
}) {
  const classes = `${BASE} ${VARIANTS[variant] ?? VARIANTS.primary} ${
    variant === "icon" ? SIZES.icon : SIZES[size] ?? SIZES.md
  } ${className}`.trim();

  const content = (
    <>
      {loading ? <Spinner /> : null}
      {icon && !loading ? <span aria-hidden="true" className="inline-flex shrink-0">{icon}</span> : null}
      {children}
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes} aria-disabled={disabled || loading || undefined} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type ?? "button"}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
}
