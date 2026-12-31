// ContactFormView (Phase 3 step P3-6; spec C8; decision 0063).
// The contact form's markup, restyled for the design system. It shows the
// state it is given and sends nothing itself; two wrappers supply the state:
// - ContactForm: Formspree's useForm. The Contact page uses it.
// - ContactFormDemo: local state that sends nothing. The design-system
//   gallery uses it.
// Field errors are shown next to the field (linked with aria-describedby)
// and in a summary with role="alert".
//
// The form always posts (method="post"), so what a visitor types never goes
// into a page address, even if it is submitted before its script has loaded
// or with JavaScript off. With `action`, that plain submission also sends:
// ContactForm points it at Formspree (decision 0066).
import type { FormEvent } from "react";
import "./islands.css";

type Message = { message: string };
type FieldName = "name" | "email" | "message";

/** What the form shows: whether it is sending or sent, and any errors. */
export interface ContactFormState {
  submitting: boolean;
  succeeded: boolean;
  formErrors: readonly Message[];
  fieldErrors: (field: FieldName) => readonly Message[];
}

const FIELDS = [
  { name: "name", label: "Name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "message", label: "Message", type: "textarea", autoComplete: "off" },
] as const;

function WarningMark() {
  // Archivo has no warning glyph, so the mark is an SVG in the markup (spec C8).
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 1 15 14H1Z" fill="var(--color-yellow)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M8 6v3.5M8 11.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function ContactFormView({
  state,
  onSubmit,
  successLine,
  action,
}: {
  state: ContactFormState;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** The line under "Thanks for reaching out!" once the form has been sent. */
  successLine: string;
  /** Where the form posts when its script isn't running. */
  action?: string;
}) {
  if (state.succeeded) {
    return (
      <div className="ds-success" role="status">
        <h3 className="type-title">Thanks for reaching out!</h3>
        <p className="type-body">{successLine}</p>
      </div>
    );
  }

  const formErrors = state.formErrors;
  const fieldErrors = FIELDS.map((f) => ({ ...f, errors: state.fieldErrors(f.name) }));
  const hasErrors = formErrors.length > 0 || fieldErrors.some((f) => f.errors.length > 0);

  return (
    <form className="ds-form" method="post" action={action} onSubmit={onSubmit}>
      {hasErrors && (
        <div className="ds-summary" role="alert">
          <p className="ds-error"><WarningMark />The message wasn't sent.</p>
          <ul className="type-body-sm">
            {formErrors.map((e, i) => <li key={`form-${i}`}>{e.message}</li>)}
            {fieldErrors.flatMap((f) => f.errors.map((e, i) => <li key={`${f.name}-${i}`}><a href={`#cf-${f.name}`}>{f.label}: {e.message}</a></li>))}
          </ul>
        </div>
      )}
      {fieldErrors.map((f) => {
        const id = `cf-${f.name}`;
        const errorId = `${id}-error`;
        const invalid = f.errors.length > 0;
        const common = {
          id,
          name: f.name,
          required: true,
          autoComplete: f.autoComplete,
          className: "ds-input",
          "aria-invalid": invalid ? true : undefined,
          "aria-describedby": invalid ? errorId : undefined,
        };
        return (
          <div className="ds-field" key={f.name}>
            <label className="ds-label" htmlFor={id}>{f.label}</label>
            {f.type === "textarea" ? <textarea rows={5} {...common} /> : <input type={f.type} {...common} />}
            {invalid && (
              <p className="ds-error" id={errorId}><WarningMark />{f.errors.map((e) => e.message).join(" ")}</p>
            )}
          </div>
        );
      })}
      <button
        type="submit"
        className="ds-submit press"
        aria-disabled={state.submitting ? true : undefined}
        onClick={(e) => { if (state.submitting) e.preventDefault(); }}
      >
        {state.submitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
