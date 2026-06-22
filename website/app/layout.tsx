import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Part Time Pathways",
  description: "AI-Based Part-Time Job Matching and Booking Platform"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
