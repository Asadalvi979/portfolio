"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import UniverseNav from "@/components/universe/UniverseNav";
import UniverseFooter from "@/components/universe/UniverseFooter";
import CustomCursor from "@/components/CustomCursor";
import { MOTION, useReducedMotion } from "@/lib/universe-motion";
import { MotionProvider } from "@/components/universe/motion/MotionProvider";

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
  const reducedMotion = useReducedMotion();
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
          Stage 7 page transition — ENTER-ONLY, keyed by pathname.
          The incoming destination fades + settles 8px in 320ms
          (surface-enter token, transform/opacity only), reusing the
          UniverseMap's camera-settle language; reduced motion renders
          the page instantly with no movement. The whisper of scale
          (0.995 → 1) is the camera-pan half of the travel feel — the
          page arrives from slightly farther away instead of fading in
          flat. Exit transitions were deliberately NOT attempted: App
          Router unmounts the outgoing page on navigation, so an
          AnimatePresence exit would need layout-level route interception
          and risks blocking or flashing content. The map's own 450ms
          pan/fade already carries the "travelling" moment on Origin
          departures; every other departure gets this enter choreography.
          Navigation is never blocked behind an animation — content is
          interactive from the first frame.
        */}
        <motion.div
          key={pathname}
          initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.995 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: MOTION.surfaceEnter.duration, ease: MOTION.surfaceEnter.ease }}
        >
          {children}
        </motion.div>
      </main>
      {!isDashboard && <UniverseFooter />}
    </MotionProvider>
  );
}
