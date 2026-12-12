import UniverseButton from "./UniverseButton";

/**
 * LoadingState / EmptyState / ErrorState — typographic states matching the
 * screens. Deliberately icon-free: a mono eyebrow label, a Cormorant
 * headline, and quiet body copy on the midnight surface. No spinners-as-
 * decoration (loading uses a single transform-only spinner dot row is
 * unnecessary — the word itself is the state; callers that need a visible
 * indicator can pass one, but the default stays typographic).
 *
 * All three are centred, work at any width, and are safe under
 * prefers-reduced-motion (no animation by default).
 */

function StateShell({ eyebrow, eyebrowClass, title, description, children }) {
  return (
    <div className="flex flex-col items-center gap-4 px-5 py-16 text-center">
      <span className={`font-label text-label-md ${eyebrowClass}`}>{eyebrow}</span>
      <h3 className="font-headline text-headline-md text-universe-on-surface text-balance">
        {title}
      </h3>
      {description ? (
        <p className="max-w-md font-body text-body-md text-universe-on-surface-variant text-pretty">
          {description}
        </p>
      ) : null}
      {children}
    </div>
  );
}

export function LoadingState({
  title = "Charting the course",
  description = "Content is on its way.",
}) {
  return (
    <div role="status" aria-live="polite">
      <StateShell
        eyebrow="Loading"
        eyebrowClass="text-universe-secondary"
        title={title}
        description={description}
      />
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  description,
  actionLabel,
  onAction,
  actionHref,
}) {
  return (
    <StateShell
      eyebrow="Empty"
      eyebrowClass="text-universe-on-surface-variant"
      title={title}
      description={description}
    >
      {actionLabel ? (
        <UniverseButton variant="secondary" href={actionHref} onClick={onAction}>
          {actionLabel}
        </UniverseButton>
      ) : null}
    </StateShell>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "This part of the universe did not load. Please try again.",
  onRetry,
  retryLabel = "Try Again",
}) {
  return (
    <div role="alert">
      <StateShell
        eyebrow="Error"
        eyebrowClass="text-universe-error"
        title={title}
        description={description}
      >
        {onRetry ? (
          <UniverseButton variant="secondary" onClick={onRetry}>
            {retryLabel}
          </UniverseButton>
        ) : null}
      </StateShell>
    </div>
  );
}
