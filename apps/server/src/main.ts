import { app } from "./app.js";
import { env } from "./config/env.js";
import { db } from "./db/client.js";

const SHUTDOWN_TIMEOUT_MS = 10_000;

// Express 5는 listen 실패(예: EADDRINUSE)도 이 콜백에 error로 전달한다.
const server = app.listen(env.PORT, "0.0.0.0", (error) => {
  if (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
  console.log(`Server running on port ${env.PORT}`);
});

let shuttingDown = false;

function shutdown(signal: NodeJS.Signals) {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  console.log(`${signal} received, shutting down`);

  setTimeout(() => {
    console.error(`Shutdown timed out after ${SHUTDOWN_TIMEOUT_MS}ms`);
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();

  server.close((closeError) => {
    if (closeError) {
      console.error("Failed to close HTTP server", closeError);
    }
    db.$client.end().then(
      () => process.exit(closeError ? 1 : 0),
      (poolError: unknown) => {
        console.error("Failed to close PostgreSQL pool", poolError);
        process.exit(1);
      },
    );
  });
}

process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
