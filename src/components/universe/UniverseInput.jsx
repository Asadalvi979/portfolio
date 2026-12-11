import { forwardRef } from "react";

/**
 * UniverseInput / UniverseTextarea — dark-surface form fields from
 * The Signal (contact) screen.
 *
 * Label: mono label-md in warm text, above the field.
 * Field: bg-surface-container-lowest, border-outline-variant, rounded-md,
 * px-4 py-3, body-md, placeholder in outline colour.
 * Focus: border-primary + 1px primary ring.
 * Error: border-error, error message in label-sm below the field.
 * Icon variant: leading node with left padding (pl-11) — e.g. a mail symbol.
 */
const FIELD_BASE =
  "w-full rounded-md border bg-universe-surface-container-lowest px-4 py-3 font-body text-body-md " +
  "text-universe-on-surface placeholder:text-universe-outline " +
  "transition-colors duration-state-change ease-state-change " +
  "focus:border-universe-primary focus:outline-none focus:ring-1 focus:ring-universe-primary " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const FIELD_ERROR = "border-universe-error focus:border-universe-error focus:ring-universe-error";
const FIELD_DEFAULT = "border-universe-outline-variant";

function FieldShell({ id, label, hint, error, required, hideRequiredMark = false, children }) {
  return (
    <div className="flex flex-col gap-2">
      {label ? (
        <label htmlFor={id} className="font-label text-label-md text-universe-on-surface-variant">
          {label}
          {required && !hideRequiredMark ? <span aria-hidden="true" className="text-universe-primary"> *</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="font-label text-label-sm text-universe-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="font-body text-body-sm text-universe-on-surface-variant">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const UniverseInput = forwardRef(function UniverseInput(
  { id, label, hint, error, icon, required, hideRequiredMark = false, className = "", ...rest },
  ref,
) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const field = (
    <input
      ref={ref}
      id={id}
      required={required}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy}
      className={`${FIELD_BASE} ${error ? FIELD_ERROR : FIELD_DEFAULT} ${
        icon ? "pl-11" : ""
      } ${className}`.trim()}
      {...rest}
    />
  );

  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} hideRequiredMark={hideRequiredMark}>
      {icon ? (
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 inline-flex text-universe-outline"
          >
            {icon}
          </span>
          {field}
        </div>
      ) : (
        field
      )}
    </FieldShell>
  );
});

export const UniverseTextarea = forwardRef(function UniverseTextarea(
  { id, label, hint, error, required, hideRequiredMark = false, rows = 5, className = "", ...rest },
  ref,
) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} required={required} hideRequiredMark={hideRequiredMark}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`${FIELD_BASE} resize-y ${error ? FIELD_ERROR : FIELD_DEFAULT} ${className}`.trim()}
        {...rest}
      />
    </FieldShell>
  );
});
