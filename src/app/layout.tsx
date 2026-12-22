import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "../styles/base.css";
import "../styles/header-hero.css";
import "../styles/who-platform.css";
import "../styles/about-cta.css";
import "../styles/contact-footer.css";
import "../styles/animations.css";
import "../styles/previews-core.css";
import "../styles/previews-extra.css";
import "../styles/responsive.css";
import "../styles/app-shell.css";
import "../styles/app-features.css";
import "../styles/theme.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Poppix AI | Marketing that pops. Where marketers pop.",
  description:
    "Poppix AI is a dedicated space for the whole marketing ecosystem: marketers, creators, influencers, agencies and everyone in between.",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cpath d='M14 4h36a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H26L12 60V47.5A10 10 0 0 1 4 38V14A10 10 0 0 1 14 4z' fill='%232d2d2b' stroke='%2397c459' stroke-width='3'/%3E%3Cpath d='M24 14h10c6 0 9.5 3 9.5 8s-3.5 8-9.5 8h-5v9h-5z M29 18.5v7h5c2.8 0 4.3-1.3 4.3-3.5s-1.5-3.5-4.3-3.5z' fill='%23fff' fill-rule='evenodd'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#121211",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={plusJakartaSans.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("poppix-theme")==="dark"){document.documentElement.setAttribute("data-theme","dark")}}catch(e){}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
