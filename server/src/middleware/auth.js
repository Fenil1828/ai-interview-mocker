import crypto from "crypto";
import jwt from "jsonwebtoken";

const jwksCache = new Map();
let lastFetchTime = 0;
const JWKS_TTL_MS = 60 * 60 * 1000; // 1 hour

function getClerkIssuerFromPublishableKey(publishableKey) {
  if (!publishableKey) return null;
  const parts = publishableKey.split("_");
  if (parts.length < 3) return null;
  const encoded = parts.slice(2).join("_");
  const decoded = Buffer.from(encoded, "base64")
    .toString("utf8")
    .replace(/\$$/, "")
    .trim();
  if (!decoded) return null;
  return `https://${decoded}`;
}

async function getPublicKeyForKid(kid, issuer) {
  const now = Date.now();
  if (jwksCache.has(kid) && now - lastFetchTime < JWKS_TTL_MS) {
    return jwksCache.get(kid);
  }

  const res = await fetch(`${issuer}/.well-known/jwks.json`);
  if (!res.ok) {
    throw new Error(`Failed to fetch Clerk JWKS (${res.status})`);
  }
  const { keys } = await res.json();
  jwksCache.clear();
  for (const jwk of keys || []) {
    if (jwk.kid) {
      const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
      jwksCache.set(jwk.kid, publicKey);
    }
  }
  lastFetchTime = now;

  return jwksCache.get(kid) || null;
}

export async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];
  const issuer = getClerkIssuerFromPublishableKey(
    process.env.CLERK_PUBLISHABLE_KEY
  );
  if (!issuer) {
    return res
      .status(500)
      .json({ error: "CLERK_PUBLISHABLE_KEY is not configured in server/.env" });
  }

  try {
    const decodedHeader = jwt.decode(token, { complete: true });
    const kid = decodedHeader?.header?.kid;
    if (!kid) {
      return res.status(401).json({ error: "Invalid token header" });
    }

    const publicKey = await getPublicKeyForKid(kid, issuer);
    if (!publicKey) {
      return res.status(401).json({ error: "Signing key not found" });
    }

    const payload = jwt.verify(token, publicKey, {
      algorithms: ["RS256"],
      issuer,
    });

    req.user = {
      id: payload.sub,
      email: payload.email || payload.primary_email || payload.sub,
    };
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired Clerk token" });
  }
}
