import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { FloatingAssistant } from "@/components/assistant/FloatingAssistant";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CourseAI — The Learning Atlas",
  description:
    "Build a learning path around your skills, schedule, and career direction with transparent course matches and an interactive career roadmap.",
  openGraph: {
    title: "CourseAI — The Learning Atlas",
    description: "A thoughtful route from your current skills to your next career chapter.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col font-sans pb-16 lg:pb-0">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Navbar />
        <main id="main-content" className="flex-1 max-w-content mx-auto w-full px-4 sm:px-7 lg:px-10 py-7 sm:py-10">
          {children}
        </main>
        <Footer />
        <MobileNav />
        <FloatingAssistant />
      </body>
    </html>
  );
}
