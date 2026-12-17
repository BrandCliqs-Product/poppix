"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { SpaceId } from "@/data/types";

interface ToastState {
  message: string;
  key: number;
}

interface ContactSubjectState {
  subject: string;
  key: number;
}

interface LandingContextValue {
  toast: ToastState | null;
  showToast: (message: string) => void;
  activeSpace: SpaceId;
  setActiveSpace: (space: SpaceId) => void;
  goToSpace: (space: SpaceId) => void;
  contactSubject: ContactSubjectState | null;
  prefillContact: (subject: string) => void;
}

const LandingContext = createContext<LandingContextValue | null>(null);

export const useLanding = () => {
  const ctx = useContext(LandingContext);
  if (!ctx) {
    throw new Error("useLanding must be used inside LandingProvider");
  }
  return ctx;
};

const scrollToSection = (id: string) => {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

export function LandingProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [activeSpace, setActiveSpace] = useState<SpaceId>("pop-space");
  const [contactSubject, setContactSubject] =
    useState<ContactSubjectState | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );

  const showToast = useCallback((message: string) => {
    clearTimeout(timerRef.current);
    setToast({ message, key: Date.now() });
    timerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const goToSpace = useCallback((space: SpaceId) => {
    setActiveSpace(space);
    scrollToSection("platform");
  }, []);

  const prefillContact = useCallback((subject: string) => {
    setContactSubject({ subject, key: Date.now() });
    scrollToSection("contact");
  }, []);

  return (
    <LandingContext.Provider
      value={{
        toast,
        showToast,
        activeSpace,
        setActiveSpace,
        goToSpace,
        contactSubject,
        prefillContact,
      }}
    >
      {children}
    </LandingContext.Provider>
  );
}
