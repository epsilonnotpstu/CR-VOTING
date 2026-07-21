// Usage: npx tsx scripts/hash-password.ts my-strong-password
import bcrypt from "bcryptjs";

const password = process.argv[2];

if (!password) {
  console.error("Usage: npx tsx scripts/hash-password.ts <password>");
  process.exit(1);
}
if (password.length < 8) {
  console.error("Choose a password of at least 8 characters.");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);

// Next.js expands $VAR inside .env values, so the $ signs in a bcrypt hash
// must be escaped as \$ there. Railway/other dashboards take the raw hash.
console.log("\nAdd this line to your .env file:\n");
console.log(`ADMIN_PASSWORD_HASH="${hash.replaceAll("$", "\\$")}"\n`);
console.log(
  "If you set it in a hosting dashboard (Railway) instead, use the raw value:\n"
);
console.log(`${hash}\n`);
