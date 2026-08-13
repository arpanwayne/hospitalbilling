require("dotenv").config();
const fs = require("fs");

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "change-this-in-production") {
  console.warn(
    "WARNING: JWT_SECRET is missing or still set to the placeholder value. " +
      "Set a strong, random JWT_SECRET in your .env before going to production."
  );
}
if (!process.env.DATABASE_URL) {
  console.error("FATAL: DATABASE_URL is not set. Copy backend/.env.example to backend/.env and fill it in.");
  process.exit(1);
}

const { STORAGE_DIR } = require("./lib/pdf");
fs.mkdirSync(STORAGE_DIR, { recursive: true });

const app = require("./app");

const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, () => console.log(`Hospital Billing API listening on :${PORT}`));

process.on("SIGTERM", () => server.close(() => process.exit(0)));
process.on("SIGINT", () => server.close(() => process.exit(0)));
