import "dotenv/config";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

export const env = {
  DATABASE_URL: databaseUrl,
  PORT: Number(process.env.PORT ?? 3000),
};
