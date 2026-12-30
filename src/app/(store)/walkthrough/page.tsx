import type { Metadata } from "next";
import { HeroScroll } from "@/components/home/HeroScroll";

export const metadata: Metadata = { title: "Walk through a home", description: "Scroll through a home styled by Atmosfere, room by room." };

/** The scroll-driven film of a home, kept as its own page. */
export default function Walkthrough() {
  return <HeroScroll />;
}
