import type { Metadata } from "next";
import type { ReactNode } from "react";
import "reveal.js/reveal.css";
import "reveal.js/theme/black.css";
import "driver.js/dist/driver.css";
import "./globals.css";
import "../public/game/presentation-preview.css";

export const metadata: Metadata = {
  title: "Gem Runner | Selector Switchyard",
  description: "Shape the course with CSS, then watch the runner test your plan.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
