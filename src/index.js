import http from "node:http";
import app from "./app.js";
import { config } from "./config/index.js";
import { attachSocketServer } from "./realtime/socketServer.js";
import { verifyDbConnection } from "./config/db.js";
import { logger } from "./utils/logger.js";

async function start() {
  try {
    await verifyDbConnection();
    logger.info("Database connection verified");
  } catch (err) {
    logger.error(`Database connection failed: ${err.message}`);
    process.exit(1);
  }

  const server = http.createServer(app);
  attachSocketServer(server);

  server.listen(config.port, () => {
    logger.info(`Server listening on port ${config.port} (${config.env})`);
  });
}

start();
