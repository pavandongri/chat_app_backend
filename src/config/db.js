import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { config } from "./index.js";
import * as schema from "../db/schema/index.js";

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
});

export const db = drizzle(pool, { schema });
