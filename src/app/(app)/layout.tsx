import { Suspense, type ReactNode } from "react";
import { LeftProfileRail } from "@/components/app-shell/LeftProfileRail";
import { PopCareWidget } from "@/components/app-shell/PopCareWidget";
import { RightRail } from "@/components/app-shell/RightRail";
import { TopNav } from "@/components/app-shell/TopNav";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { getSessionContext } from "@/services/session";

async function AppShellContent({ children }: { children: ReactNode }) {
  const { configured, profile, unreadMessages } = await getSessionContext();

  return (
    <div className="pp-shell">
      <TopNav profile={profile} unreadMessages={unreadMessages} />
      <div className="pp-grid">
        <LeftProfileRail profile={profile} />
        <main className="pp-main">
          {!configured && (
            <ErrorBanner message="Supabase credentials are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, and SUPABASE_SECRET_KEY in .env.local to enable live community features." />
          )}
          <Suspense fallback={<div className="pp-card pp-muted">Loading...</div>}>
            {children}
          </Suspense>
        </main>
        <RightRail />
      </div>
      <PopCareWidget />
    </div>
  );
}

export default function AppShellLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="pp-auth-wrap pp-muted">Loading Poppix...</div>}>
      <AppShellContent>{children}</AppShellContent>
    </Suspense>
  );
}
