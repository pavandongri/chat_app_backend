import express from "express";
import cors from "cors";
import helmet from "helmet";
import routes from "./routes/index.js";
import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(logger);

app.use("/", routes);

app.use(notFound);
app.use(errorHandler);

export default app;
