/* "Why MAKENDLESS": four points, each one a claim the site already makes (prices, WhatsApp confirmation, payment,
   free small changes). The texts come from data/pricing.ts where they exist there. */
import { COPY } from "../../data/pricing";

const I = {
  price: "M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Zm5-4.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z",
  chat: "M20 12.5a7.5 7.5 0 0 1-11 6.6L4 20l1-4.4A7.5 7.5 0 1 1 20 12.5ZM8.5 12.5l2.2 2.2 4.8-4.8",
  half: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0v18",
  edit: "M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4",
};
const POINTS = [
  { icon: I.price, title: "Fixed prices on our website", text: "Every service shows its price and delivery time before you ask." },
  { icon: I.chat, title: "Price confirmed on WhatsApp before work starts", text: COPY.payment[2] },
  { icon: I.half, title: "Pay 50% to start", text: COPY.payment[0] },
  { icon: I.edit, title: "Small changes always free", text: "Text, images, colors and small fixes. We only charge for new work." },
];

export default function WhyUs() {
  return (
    <section id="why" data-tone="light" aria-labelledby="why-title" className="bg-paper px-5 text-dark md:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="section-label">Why MAKENDLESS</p>
        <h2 id="why-title" className="home-h2">One team. Fixed prices. No surprises.</h2>
        <ul className="why-grid">
          {POINTS.map((p) => (
            <li key={p.title} className="why-card">
              <span className="why-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={p.icon} /></svg></span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
