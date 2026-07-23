import { pool } from "../config/db.js";

async function seed() {
  console.log("No seed data defined yet.");
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
