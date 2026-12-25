// ContactFormDemo (decision 0063). The contact form for the design-system
// gallery: it looks and behaves like ContactForm, but sends nothing and
// doesn't load Formspree. Submitting it shows the success panel.
import { useState } from "react";
import ContactFormView from "./ContactFormView";

export default function ContactFormDemo() {
  const [succeeded, setSucceeded] = useState(false);
  return (
    <ContactFormView
      state={{ submitting: false, succeeded, formErrors: [], fieldErrors: () => [] }}
      onSubmit={(event) => {
        event.preventDefault();
        setSucceeded(true);
      }}
      successLine="This is the design-system gallery, so nothing was sent."
    />
  );
}
