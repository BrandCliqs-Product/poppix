"use client";

import { LandingProvider } from "@/context/LandingContext";
import { useReveal } from "@/hooks/useReveal";
import { Footer } from "./layout/Footer";
import { Header } from "./layout/Header";
import { AboutSection } from "./sections/AboutSection";
import { ContactSection } from "./sections/ContactSection";
import { CtaBand } from "./sections/CtaBand";
import { HeroSection } from "./sections/HeroSection";
import { PlatformSection } from "./sections/PlatformSection";
import { WhoSection } from "./sections/WhoSection";
import { BackToTop } from "./ui/BackToTop";
import { ScrollProgress } from "./ui/ScrollProgress";
import { Toast } from "./ui/Toast";

function LandingShell() {
  useReveal();

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ScrollProgress />
      <Header />
      <main id="main">
        <HeroSection />
        <WhoSection />
        <PlatformSection />
        <AboutSection />
        <CtaBand />
        <ContactSection />
      </main>
      <Footer />
      <BackToTop />
      <Toast />
    </>
  );
}

export function LandingPage() {
  return (
    <LandingProvider>
      <LandingShell />
    </LandingProvider>
  );
}
