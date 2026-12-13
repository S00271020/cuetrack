export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters");
  }
  return secret;
}
type JwtDuration = `${number}${"s" | "m" | "h" | "d"}`;


export function getJwtExpiry(): JwtDuration {
  const expiry = process.env.JWT_EXPIRES_IN ?? "1h";

  // Require a unit because jsonwebtoken treats a bare numeric string as milliseconds.
  if (!/^[1-9]\d*[smhd]$/.test(expiry)) {
    throw new Error("JWT_EXPIRES_IN must be a positive duration such as 30m or 1h");
  }

  return expiry as JwtDuration;
}
