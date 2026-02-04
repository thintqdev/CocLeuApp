import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "CocLeuApp | Next Generation Platform",
  description: "Experience the power of modern web applications with CocLeuApp.",
  keywords: ["Next.js", "React", "TypeScript", "Modern Web", "CocLeuApp"],
  authors: [{ name: "Antigravity" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main style={{ paddingTop: '72px' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
