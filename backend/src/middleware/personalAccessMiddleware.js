import { createPublicKey } from "node:crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.model.js";
import { isProduction } from "../config/runtime.js";

const KEY_CACHE_TTL_MS = 5 * 60 * 1000;
let cachedKeys = new Map();
let cachedKeysExpireAt = 0;

const getAccessIssuer = () => {
  const configuredDomain = process.env.CLOUDFLARE_ACCESS_TEAM_DOMAIN?.trim();
  if (!configuredDomain) {
    throw new Error("CLOUDFLARE_ACCESS_TEAM_DOMAIN is not configured.");
  }

  const host = configuredDomain
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
  if (!/^[a-z0-9.-]+$/i.test(host)) {
    throw new Error("CLOUDFLARE_ACCESS_TEAM_DOMAIN is invalid.");
  }

  return `https://${host}`;
};

const loadAccessKey = async (kid, issuer, refresh = false) => {
  if (!refresh && Date.now() < cachedKeysExpireAt && cachedKeys.has(kid)) {
    return cachedKeys.get(kid);
  }

  if (refresh || Date.now() >= cachedKeysExpireAt) {
    const response = await fetch(`${issuer}/cdn-cgi/access/certs`);
    if (!response.ok) {
      throw new Error(`Cloudflare Access JWKS request failed (${response.status}).`);
    }

    const jwks = await response.json();
    const keys = new Map(
      (jwks.keys || [])
        .filter((key) => key.kty === "RSA" && key.kid)
        .map((key) => [key.kid, createPublicKey({ key, format: "jwk" })])
    );
    cachedKeys = keys;
    cachedKeysExpireAt = Date.now() + KEY_CACHE_TTL_MS;
  }

  return cachedKeys.get(kid) || null;
};

const verifyAccessToken = async (token) => {
  const audience = process.env.CLOUDFLARE_ACCESS_AUD?.trim();
  if (!audience) {
    throw new Error("CLOUDFLARE_ACCESS_AUD is not configured.");
  }

  const issuer = getAccessIssuer();
  const decoded = jwt.decode(token, { complete: true });
  if (!decoded || decoded.header.alg !== "RS256" || !decoded.header.kid) {
    return null;
  }

  let publicKey = await loadAccessKey(decoded.header.kid, issuer);
  if (!publicKey) {
    publicKey = await loadAccessKey(decoded.header.kid, issuer, true);
  }
  if (!publicKey) return null;

  return jwt.verify(token, publicKey, {
    algorithms: ["RS256"],
    audience,
    issuer,
  });
};

const reject = (res, status, error) =>
  res.status(status).json({ success: false, error });

export const personalAccess = async (req, res, next) => {
  try {
    const email = process.env.PERSONAL_USER_EMAIL?.trim().toLowerCase();
    if (!email) {
      return reject(res, 503, "Personal profile is not configured.");
    }

    if (isProduction()) {
      const token = req.get("Cf-Access-Jwt-Assertion");
      if (!token) {
        return reject(res, 401, "Private access gateway required.");
      }

      const identity = await verifyAccessToken(token);
      if (!identity || identity.email?.trim().toLowerCase() !== email) {
        return reject(res, 403, "This access identity is not authorized.");
      }
    }

    const user = await User.findOne({ email, isDemo: { $ne: true } });
    if (!user) {
      return reject(res, 503, "Personal profile account was not found.");
    }

    req.user = user;
    req.personalProfileName = process.env.PERSONAL_PROFILE_NAME?.trim() || "Pavan C K";
    return next();
  } catch (error) {
    return next(error);
  }
};
