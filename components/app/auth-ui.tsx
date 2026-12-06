import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@/components/icons";

// Building blocks shared by the app's forms.

const boxClass =
  "w-full rounded-[10px] border border-line-200 bg-white px-3.5 py-2.5 text-[16px] text-navy-900 transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 aria-invalid:border-crimson-600";

export const inputClass = `mt-1.5 ${boxClass}`;

/** A field's error message, under the field: crimson, a stronger red than the terracotta notices. */
export const errorTextClass = "text-sm font-medium text-crimson-600";

/** A native select with its own chevron, inset from the edge like the text padding. */
export function Select({ className = "", children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative mt-1.5">
      <select className={`${boxClass} appearance-none pe-11 ${className}`} {...props}>
        {children}
      </select>
      <Icon
        name="chevronDown"
        className="pointer-events-none absolute end-3.5 top-1/2 size-5 -translate-y-1/2 text-slate-500"
      />
    </div>
  );
}

export function Field({
  id,
  label,
  error,
  hint,
  badge,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  /** A tag at the end of the label row, read as part of the label. */
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className={`text-[15px] font-semibold text-navy-900 ${badge ? "flex flex-wrap items-center justify-between gap-x-3 gap-y-1" : "block"}`}
      >
        {label}
        {badge}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className={`mt-1.5 ${errorTextClass}`}>
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-sm text-slate-600">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** aria props tying an input to its error, or else its hint. */
export function describe(id: string, error?: string, hasHint = false) {
  return {
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-error` : hasHint ? `${id}-hint` : undefined,
  };
}

export function SubmitButton({ pending, pendingLabel, className = "", children, ...props }: ComponentProps<"button"> & {
  pending: boolean;
  pendingLabel: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className={`inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-teal-600 px-6 text-base font-semibold text-white shadow-soft transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-70 ${className}`}
      {...props}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}

const noticeStyles = {
  error: "border-terracotta-600/30 bg-terracotta-100 text-terracotta-600",
  warning: "border-amber-500/40 bg-amber-100 text-navy-900",
  success: "border-teal-600/30 bg-teal-100/50 text-navy-900",
};

/** A form-level message: an error, a warning, or a success notice. */
export function Notice({ tone = "error", children }: { tone?: keyof typeof noticeStyles; children: ReactNode }) {
  const styles = noticeStyles[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-[10px] border px-4 py-3 text-[15px] ${styles}`}>
      {children}
    </p>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-600" role="separator">
      <span className="h-px flex-1 bg-line-200" />
      {label}
      <span className="h-px flex-1 bg-line-200" />
    </div>
  );
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/**
 * On the login page: tags the way the user logged in last time. Neutral, so it
 * reads as a reminder rather than a success.
 */
export function LastUsedBadge({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span
      className={`rounded-full border border-line-200 bg-sand-50 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-slate-600 ${className}`}
    >
      {label}
    </span>
  );
}

/**
 * "By continuing, you agree to the [Terms of use] and the [Privacy policy]."
 * The bracketed parts become links to the given pages, in order.
 */
export function ConsentNote({ message, hrefs }: { message: string; hrefs: string[] }) {
  return (
    <p className="text-center text-sm text-slate-600">
      {message.split(/\[(.+?)\]/g).map((part, i) =>
        i % 2 === 1 ? (
          <a key={i} href={hrefs[(i - 1) / 2]} className="font-medium text-teal-700 underline underline-offset-2">
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </p>
  );
}
