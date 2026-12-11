"use client";

import { usePathname } from "next/navigation";
import UniverseNav from "@/components/universe/UniverseNav";
import UniverseFooter from "@/components/universe/UniverseFooter";
import CustomCursor from "@/components/CustomCursor";

// Stage 2: the shared Digital Universe chrome (UniverseNav + UniverseFooter)
// renders on every page except the auth/admin routes, which keep rendering
// with no chrome at all — exactly as the old Navbar/Footer did. The old
// components are NOT deleted yet (later stages remove them); they are
// simply no longer mounted in this layout path.
//
// `chrome` comes from the root layout (server): hasJournal (published-post
// count — see src/lib/journal.js), profile + socials (verified data from
// profile.json / socials.json). If the layout has not supplied it (e.g. a
// test render), the chrome falls back to hidden-Journal + built-in
// fallbacks in UniverseFooter.
const HIDE_NAV_ROUTES = ["/dashboard", "/login"];

export default function LayoutContent({ children, chrome }) {
  const pathname = usePathname();
  const isDashboard = HIDE_NAV_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(r + "/")
  );
  const hasJournal = chrome?.hasJournal ?? false;

  return (
    <>
      {!isDashboard && <CustomCursor />}
      {!isDashboard && <UniverseNav hasJournal={hasJournal} />}
      <main className="min-h-screen">{children}</main>
      {!isDashboard && (
        <UniverseFooter
          profile={chrome?.profile}
          socials={chrome?.socials}
          hasJournal={hasJournal}
        />
      )}
    </>
  );
}
