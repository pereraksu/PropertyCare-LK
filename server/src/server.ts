import app from "./app.js";

import { env } from "./config/env.js";

import {
  connectDatabase,
  disconnectDatabase,
} from "./config/database.js";

import {
  startOverdueExpenseJob,
  stopOverdueExpenseJob,
} from "./jobs/overdueExpense.job.js";

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    const server = app.listen(env.PORT);

    server.once("listening", () => {
      console.log("----------------------------------");
      console.log("PropertyCare LK Backend");
      console.log("----------------------------------");
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Server: http://localhost:${env.PORT}`);
      console.log(
        `Health: http://localhost:${env.PORT}/api/health`,
      );
      console.log("----------------------------------");
      startOverdueExpenseJob();
    });

    server.on("error", async (error) => {
      console.error("Server error:", error);

      try {
        await stopOverdueExpenseJob();
        await disconnectDatabase();
      } finally {
        process.exit(1);
      }
    });

    let isShuttingDown = false;

    function shutdown(signal: string): void {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log(`${signal} received. Shutting down...`);

      const timeout = setTimeout(() => {
        console.error("Shutdown timed out");
        process.exit(1);
      }, 10000);

      timeout.unref();

      const stopJob = stopOverdueExpenseJob();

      server.close(async (error) => {
        try {
          await stopJob;
          await disconnectDatabase();

          clearTimeout(timeout);

          process.exit(error ? 1 : 0);
        } catch (shutdownError) {
          console.error(shutdownError);
          process.exit(1);
        }
      });
    }

    process.on("SIGINT", () => shutdown("SIGINT"));

    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start server:", error);

    process.exit(1);
  }
}

void startServer();

