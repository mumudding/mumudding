import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env } from "../config/env.js";

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
});

pool.on("error", (error) => {
  console.error("Idle PostgreSQL client error", error);
});

export const db = drizzle({ client: pool });
