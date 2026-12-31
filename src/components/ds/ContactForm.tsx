// ContactForm (Phase 3 step P3-6; decision 0063). The contact form that
// sends: Formspree's useForm supplies the state, and ContactFormView draws it.
// Used by the Contact page. The design-system gallery uses ContactFormDemo,
// which sends nothing.
import { useForm } from "@formspree/react";
import ContactFormView from "./ContactFormView";

export default function ContactForm({ formId }: { formId: string }) {
  const [state, handleSubmit] = useForm(formId);
  return (
    <ContactFormView
      state={{
        submitting: state.submitting,
        succeeded: state.succeeded,
        formErrors: state.errors?.getFormErrors() ?? [],
        fieldErrors: (field) => state.errors?.getFieldErrors(field) ?? [],
      }}
      onSubmit={handleSubmit}
      successLine="I'll get back to you as soon as I can."
      // Without the script (not loaded yet, or JavaScript off), the browser
      // posts the form to Formspree itself, which shows its own thank-you
      // page (decision 0066). With the script, useForm sends it instead.
      action={`https://formspree.io/f/${formId}`}
    />
  );
}
