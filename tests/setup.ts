import { execSync } from "node:child_process";
import fs from "node:fs";

const databaseUrl = process.env.DATABASE_URL ?? "file:./test.db?connection_limit=1";
process.env.DATABASE_URL = databaseUrl;
process.env.AUTH_SECRET = process.env.AUTH_SECRET ?? "test-secret-equ-rental-cs3151-group8-32chars";

for (const file of ["prisma/test.db", "prisma/test.db-journal"]) {
  fs.rmSync(file, { force: true });
}

execSync("npx prisma migrate deploy", {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: databaseUrl },
});
