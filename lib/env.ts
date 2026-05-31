/** Server-only environment variables used by API routes */
export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/** Nodemailer configuration */
export function getNodemailerConfig() {
  return {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: requireEnv('SMTP_USER'),
      pass: requireEnv('SMTP_PASSWORD'),
    },
    from: process.env.SMTP_FROM || requireEnv('SMTP_USER'),
  };
}

export function getMongoUri(): string {
  return requireEnv('MONGODB_URI');
}

export function getJwtSecret(): string {
  return requireEnv('JWT_SECRET');
}
