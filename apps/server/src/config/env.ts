import "dotenv/config";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

/** 쉼표로 구분한 허용 origin. 기본값은 로컬 client(5173)·admin(5174) 개발 서버다. */
const corsOrigins = (
  process.env.CORS_ORIGINS ?? "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

export const env = {
  DATABASE_URL: databaseUrl,
  PORT: port,
  CORS_ORIGINS: corsOrigins,
  /**
   * 관리자 API(`/api/admin`)를 열지 여부. 아직 인증이 없으므로 로컬에서만 켠다.
   * 명시적으로 "true"일 때만 열리며, 배포 환경에는 설정하지 않는다.
   */
  ADMIN_API_ENABLED: process.env.ADMIN_API_ENABLED === "true",
};
