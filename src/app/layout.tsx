import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OPEN EDUCATION — Knowledge Without Boundaries",
  description: "An open learning platform connecting knowledge, people, and AI-assisted education.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
