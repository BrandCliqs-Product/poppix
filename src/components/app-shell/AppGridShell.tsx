"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

interface AppGridShellProps {
  leftRail: ReactNode;
  rightRail: ReactNode;
  children: ReactNode;
}

export function AppGridShell({
  leftRail,
  rightRail,
  children,
}: AppGridShellProps) {
  const pathname = usePathname();
  const isChat = pathname.startsWith("/chat");

  return (
    <div className={`pp-grid ${isChat ? "pp-grid-no-right" : ""}`}>
      {leftRail}
      <main className="pp-main">{children}</main>
      {!isChat && rightRail}
    </div>
  );
}
