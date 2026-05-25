import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Appplit — AI Job Matching",
  description: "AI-powered job aggregation, matching, and application tracking platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
