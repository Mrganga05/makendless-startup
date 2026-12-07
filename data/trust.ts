/* Proof on the home page. Real numbers and real client words only, each with the client's OK - never invented.
   While a list is empty its section is hidden automatically (components/home/TrustStrip.tsx, components/Testimonials.tsx). */
export type Stat = { value: string; label: string };
export type Testimonial = { quote: string; name: string; business: string; service: "CREATE" | "BUILD" | "GROW" };

export const stats: Stat[] = []; // { value: "50+", label: "Reels edited" }
export const testimonials: Testimonial[] = []; // { quote, name, business, service: "CREATE"|"BUILD"|"GROW" }
