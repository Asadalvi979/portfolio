/**
 * src/components/universe/motion — shared cinematic motion infrastructure
 * (Stage A, Premium Cinematic Motion Upgrade).
 *
 * Later stages consume these primitives; no page imports them yet except
 * the shell wiring (MotionProvider + AmbientMotionToggle in LayoutContent /
 * UniverseFooter). Nothing here changes a composition, route, data layer,
 * or visual — the primitives are invisible until a stage wires them in.
 */
export {
  MotionProvider,
  AmbientMotionToggle,
  useMotion,
  useAmbientActive,
} from "./MotionProvider";
export { usePointerParallax } from "./usePointerParallax";
export { ParallaxLayer } from "./ParallaxLayer";
export { MaskedReveal } from "./MaskedReveal";
export { OrbitalDraw, OrbitalEllipse, OrbitalCircle } from "./OrbitalDraw";
export { TravelTransition } from "./TravelTransition";
export { ImageReveal } from "./ImageReveal";
