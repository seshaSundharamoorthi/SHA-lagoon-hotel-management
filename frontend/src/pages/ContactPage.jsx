import { Helmet } from "react-helmet-async";
import useScrollReveal from "../hooks/useScrollReveal.js";

export function ContactDetails() {
  const contactRef = useScrollReveal();

  return (
    <section className="contact-section contact-page scroll-reveal" id="contact" ref={contactRef}>
      <div className="contact-heading">
        <p className="eyebrow">Get in touch</p>
        <h1>Contact SHA lagoon</h1>
        <p>These sample contact details are for the project demo.</p>
      </div>
      <div className="contact-details">
        <div>
          <p className="contact-label">PHONE</p>
          <a href="tel:+910000000000">+91 00000 00000</a>
        </div>
        <div>
          <p className="contact-label">EMAIL</p>
          <a href="mailto:hello@shalagoon.example">hello@shalagoon.example</a>
        </div>
        <div>
          <p className="contact-label">ADDRESS</p>
          <address>00 Beach Road, White Town, Puducherry 605001, India</address>
        </div>
      </div>
    </section>
  );
}

export default function ContactPage() {
  return (
    <>
      <Helmet>
        <title>Contact SHA lagoon</title>
        <meta name="description" content="Contact SHA lagoon for information about stays in Tamil Nadu and Puducherry." />
      </Helmet>
      <ContactDetails />
    </>
  );
}
