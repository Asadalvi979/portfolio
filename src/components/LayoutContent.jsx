"use client";

import { usePathname } from "next/navigation";
import UniverseNav from "@/components/universe/UniverseNav";
import UniverseFooter from "@/components/universe/UniverseFooter";
import CustomCursor from "@/components/CustomCursor";
import { MotionProvider } from "@/components/universe/motion/MotionProvider";
import { TravelTransition } from "@/components/universe/motion/TravelTransition";

// Stage 2: the shared Digital Universe chrome (UniverseNav + UniverseFooter)
// renders on every page except the auth/admin routes, which keep rendering
// with no chrome at all — exactly as the old Navbar/Footer did. The old
// components were deleted in Stage A (unmounted since Stage 2, confirmed
// unreferenced by grep across src/); they are no longer mounted in this
// layout path.
//
// `chrome` comes from the root layout (server): hasJournal (published-post
// count — see src/lib/journal.js), profile + socials (verified data from
// profile.json / socials.json). If the layout has not supplied it (e.g. a
// test render), the chrome falls back to hidden-Journal. The footer takes
// no props: it is the Stitch slim one-row footer with fixed links.
const HIDE_NAV_ROUTES = ["/dashboard", "/login"];

export default function LayoutContent({ children, chrome }) {
  const pathname = usePathname();
  const isDashboard = HIDE_NAV_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(r + "/")
  );
  const hasJournal = chrome?.hasJournal ?? false;

  return (
    <MotionProvider>
      {!isDashboard && <CustomCursor />}
      {!isDashboard && <UniverseNav hasJournal={hasJournal} />}
      <main className="min-h-screen">
        {/*
          Stage B page travel — TravelTransition, keyed by pathname, is
          the ONE destination-transition for the whole shell, so every
          departure carries the same camera language whether it starts
          from a UniverseMap card, a nav link, the mobile menu, or the
          footer: the incoming destination arrives from slightly closer
          (scale 1.04 → 1, 12px rise, 650ms destination token on the
          shared cinematic easing), and returning to the Origin zooms
          back out instead (direction="out", scale 0.97 → 1).
          The outgoing page fades in 300ms (popLayout, never blocking
          the incoming one). Reduced motion renders the page statically
          with no animation at all (provider-gated, SSR-safe — this also
          retires the old framer useReducedMotion hook here and its
          SSR-null hydration warning). No destination label is passed:
          the label would reserve ~40px of vertical space at the top of
          every page even after fading out; the destination is already
          announced by the nav's active state and the page heading.
          VISUAL ONLY, by design: real Next.js navigation, browser
          history, back navigation and direct URL access are untouched.
          There is no router interception, no artificial delay, and no
          full-screen overlay — if the transition cannot run, navigation
          still works instantly, and content is interactive from the
          first frame (the animation only affects opacity/transform).
          Exit transitions are enter-only in effect for App Router
          navigations: the router unmounts the outgoing page, and
          AnimatePresence only gets its 300ms exit while the new page
          is already arriving.
        */}
        <TravelTransition
          travelKey={pathname}
          direction={pathname === "/" ? "out" : "in"}
        >
          {children}
        </TravelTransition>
      </main>
      {!isDashboard && <UniverseFooter />}
    </MotionProvider>
  );
}
