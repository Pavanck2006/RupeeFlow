import User from "../models/User.model.js";

export const isDemoLoginEnabled = () =>
  process.env.DEMO_LOGIN_ENABLED === "true";

export const getDemoCredentials = () => {
  if (!isDemoLoginEnabled()) return null;

  const email = process.env.DEMO_LOGIN_EMAIL?.trim().toLowerCase();
  const password = process.env.DEMO_LOGIN_PASSWORD;
  if (!email || !password) {
    throw new Error(
      "DEMO_LOGIN_EMAIL and DEMO_LOGIN_PASSWORD are required when demo login is enabled."
    );
  }

  return { email, password };
};

export const ensureDemoAccount = async () => {
  const credentials = getDemoCredentials();
  if (!credentials) return;

  const existingUser = await User.findOne({ email: credentials.email }).select(
    "+password"
  );
  if (existingUser) {
    if (!existingUser.isDemo) {
      throw new Error(
        "DEMO_LOGIN_EMAIL is already assigned to a non-demo user. Choose a separate demo email."
      );
    }
    if (!(await existingUser.matchPassword(credentials.password))) {
      throw new Error(
        "The existing demo account password does not match DEMO_LOGIN_PASSWORD."
      );
    }
    return;
  }

  await User.create({
    name: "RupeeFlow Demo",
    email: credentials.email,
    password: credentials.password,
    isDemo: true,
  });
  console.log("Demo account provisioned in MongoDB");
};
