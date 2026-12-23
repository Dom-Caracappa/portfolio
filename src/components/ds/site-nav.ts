// Site navigation for the design-system chrome (Phase 3 step P3-5).
// One list feeds the masthead and the footer.
//
// A destination without an href has no page yet: it renders as plain text,
// not a link (owner's decision, P3-5). Since Portfolio V1 every destination
// has its page, at the addresses in the content model (§5, Q3).
import type { Destination } from "./palette";

export interface NavLink {
  label: string;
  href?: string;
}

export interface DestinationLink extends NavLink {
  destination: Destination;
}

export const destinationLinks: DestinationLink[] = [
  { label: "Practice", destination: "practice", href: "/practice/" },
  { label: "Work", destination: "work", href: "/work/" },
  { label: "Laboratory", destination: "lab", href: "/lab/" },
  { label: "Journal", destination: "journal", href: "/journal/" },
];

export const aboutLink: NavLink = { label: "About", href: "/about/" };
export const contactLink: NavLink = { label: "Contact", href: "/contact/" };
export const linkedInLink: NavLink = { label: "LinkedIn", href: "https://www.linkedin.com/in/dom-caracappa" };
// RSS joins the footer when a feed exists (Phase 4).
