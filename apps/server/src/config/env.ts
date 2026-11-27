import "dotenv/config";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const corsOrigins = (
  process.env.CORS_ORIGINS ?? "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

export const env = {
  DATABASE_URL: databaseUrl,
  PORT: Number(process.env.PORT ?? 3000),
  CORS_ORIGINS: corsOrigins,
  ADMIN_API_ENABLED: process.env.ADMIN_API_ENABLED === "true",
};
