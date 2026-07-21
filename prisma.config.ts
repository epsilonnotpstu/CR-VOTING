import { defineConfig } from "prisma/config";

// Load .env for the Prisma CLI (Node 20.12+ built-in, no dotenv needed).
try {
  process.loadEnvFile();
} catch {
  // .env may be absent (e.g. CI sets env vars directly)
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
