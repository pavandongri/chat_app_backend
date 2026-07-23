import { createInterface } from "node:readline/promises";
import { spawnSync } from "node:child_process";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const rawName = (await rl.question("Migration name: ")).trim();
rl.close();

if (!rawName) {
  console.error("Migration name is required.");
  process.exit(1);
}

const name = rawName
  .toLowerCase()
  .replace(/\s+/g, "_")
  .replace(/[^a-z0-9_]/g, "");

if (!name) {
  console.error(
    `"${rawName}" has no valid characters for a migration name (use letters, numbers, spaces, underscores).`
  );
  process.exit(1);
}

const result = spawnSync("npx", ["drizzle-kit", "generate", `--name=${name}`], {
  stdio: "inherit",
  shell: process.platform === "win32",
});

process.exit(result.status ?? 1);
