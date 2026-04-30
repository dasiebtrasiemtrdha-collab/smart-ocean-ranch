export function getAllowedOrigins() {
  return (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function isAllowedOrigin(origin: string | undefined) {
  const allowedOrigins = getAllowedOrigins();
  return !origin || allowedOrigins.includes(origin);
}
