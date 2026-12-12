/**
 * Chip — mono label-md pill, full radius, from the screens.
 *
 * Variants (static chips: `px-3 py-1`; interactive button chips:
 * `min-h-[44px] px-4 py-2` — 44px touch target, Stage 7):
 * - tag:    static tech tag — bg-surface-container-high, text-tertiary,
 *           border-outline-variant (Galaxy preview chips).
 * - gold:   tag with the Stitch detail-panel highlight — gold border +
 *           gold text (first two technologies of a constellation).
 * - filter: toggleable — selected: gold-filled pill with dark text
 *           (Stitch active pill); unselected: text-on-surface-variant on
 *           surface-low (Journey filter chips).
 * - action: clickable pill, same look as filter.
 * - input:  tag with a remove button (×) — use for removable selections.
 *
 * Icon chips render an optional leading node (e.g. a small dot or symbol).
 */
const BASE =
  "inline-flex items-center gap-1.5 rounded-full border font-label text-label-md " +
  "transition-colors duration-state-change ease-state-change";

const STYLES = {
  tag: "border-universe-outline-variant bg-universe-surface-container-high text-universe-tertiary",
  // Stitch detail-panel highlight: the first technologies in a
  // constellation render gold-bordered (gold text on surface-high).
  gold: "border-universe-primary/60 bg-universe-surface-container-high text-universe-primary",
  filter:
    "border-universe-outline-variant bg-universe-surface-container-low text-universe-on-surface-variant " +
    "hover:text-universe-on-surface",
  // Stitch active pill: gold-FILLED with dark text — not gold text on
  // dark (that was the round-2 gap). Applies to every filter chip:
  // constellation categories and Journey filters alike.
  "filter-selected":
    "border-universe-primary bg-universe-primary text-universe-on-primary",
  action:
    "border-universe-outline-variant bg-universe-surface-container-low text-universe-on-surface-variant " +
    "hover:border-universe-primary hover:text-universe-primary",
  input:
    "border-universe-outline-variant bg-universe-surface-container-high text-universe-on-surface",
};

export default function Chip({
  children,
  variant = "tag",
  icon,
  selected = false,
  onClick,
  onRemove,
  removable = false,
  className = "",
  ...rest
}) {
  const isFilter = variant === "filter";
  const style =
    isFilter && selected
      ? STYLES["filter-selected"]
      : STYLES[variant] ?? STYLES.tag;
  const classes = `${BASE} ${style} ${className}`.trim();

  const inner = (
    <>
      {icon ? <span aria-hidden="true" className="inline-flex shrink-0">{icon}</span> : null}
      <span>{children}</span>
      {removable ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          aria-label={`Remove ${typeof children === "string" ? children : "chip"}`}
          className="ml-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-universe-on-surface-variant hover:text-universe-primary"
        >
          <span aria-hidden="true" className="text-[13px] leading-none">×</span>
        </button>
      ) : null}
    </>
  );

  if (onClick || isFilter) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={isFilter ? selected : undefined}
        // Interactive chips are touch targets: 44px minimum height
        // (Stage 7). Static tag chips keep their compact pill size.
        className={`${classes} min-h-[44px] px-4 py-2`}
        {...rest}
      >
        {inner}
      </button>
    );
  }

  return (
    <span className={`${classes} px-3 py-1`} {...rest}>
      {inner}
    </span>
  );
}
