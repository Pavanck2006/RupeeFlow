export const DEFAULT_PROFILE_NAME = "Pavan C K";

export const isProduction = () =>
  process.env.NODE_ENV === "production" || process.env.RENDER === "true";
