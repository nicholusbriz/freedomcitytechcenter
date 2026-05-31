/** Server-only environment variables used by API routes */
export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/** Resend sandbox sender — only delivers to your Resend account email until a domain is verified. */
const RESEND_SANDBOX_FROM = 'onboarding@resend.dev';

const PLACEHOLDER_FROM_PATTERN = /yourdomain\.com|example\.com|changeme|placeholder/i;

export function getResendConfig() {
  const configuredFrom = process.env.RESEND_FROM_EMAIL?.trim();
  const from =
    configuredFrom && !PLACEHOLDER_FROM_PATTERN.test(configuredFrom)
      ? configuredFrom
      : RESEND_SANDBOX_FROM;

  if (configuredFrom && from !== configuredFrom) {
    console.warn(
      `[email] RESEND_FROM_EMAIL "${configuredFrom}" looks like a placeholder. Using ${RESEND_SANDBOX_FROM} instead.`
    );
  }

  return {
    apiKey: requireEnv('RESEND_API_KEY'),
    from,
  };
}

export function getMongoUri(): string {
  return requireEnv('MONGODB_URI');
}

export function getJwtSecret(): string {
  return requireEnv('JWT_SECRET');
}
