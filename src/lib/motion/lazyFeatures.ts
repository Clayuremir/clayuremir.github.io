/** Feature bundle for <LazyMotion features={loadMotionFeatures}> — fetched on demand, not in the startup bundle. */
export const loadMotionFeatures = () => import("./features").then((module) => module.default);
