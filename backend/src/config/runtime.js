export const DEFAULT_FRONTEND_ORIGIN =
  "https://rupee-flow-ixr1-psi.vercel.app";

export const isProduction = () =>
  process.env.NODE_ENV === "production" || process.env.RENDER === "true";
