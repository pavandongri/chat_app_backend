import http from "node:http";
import app from "./app.js";
import { config } from "./config/index.js";
import { attachSocketServer } from "./realtime/socketServer.js";

const server = http.createServer(app);
attachSocketServer(server);

server.listen(config.port, () => {
  console.log(`Server listening on port ${config.port} (${config.env})`);
});
