import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Jahir Ali Khan — Portfolio",
  description: "AI training, web development and science communication.",
  icons: { icon: "/favicon.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
