// Creates (or resets) the master admin account in MongoDB.
//
//   npm run create-admin
//   npm run create-admin -- --email you@example.com --name "Your Name"
//
// Email defaults to ADMIN_EMAIL from .env. The password is asked for interactively
// (hidden input), or taken from ADMIN_PASSWORD if set (for non-interactive use).
// Re-running for an existing email promotes it to admin, approves it and resets its password.
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";
import readline from "node:readline";

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (s) => {
        if (s.startsWith(question)) rl.output.write(question);
        else if (s.includes("\n") || s.includes("\r")) rl.output.write("\n");
        else rl.output.write("*".repeat(s.length));
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "jovies";
if (!uri) throw new Error("Missing MONGODB_URI in .env");

const email = (arg("email") || process.env.ADMIN_EMAIL || (await ask("Admin email: "))).trim().toLowerCase();
const name = (arg("name") || (await ask("Display name [Admin]: ")) || "Admin").trim();

let password = process.env.ADMIN_PASSWORD;
if (!password) {
  password = await ask("Password (min 8 chars): ", { hidden: true });
  const again = await ask("Repeat password: ", { hidden: true });
  if (password !== again) throw new Error("Passwords do not match");
}
if (!email.includes("@")) throw new Error("Invalid email");
if (password.length < 8) throw new Error("Password must be at least 8 characters");

const client = await new MongoClient(uri).connect();
try {
  const col = client.db(dbName).collection("users");
  await col.createIndex({ email: 1 }, { unique: true });
  const now = new Date();
  const res = await col.updateOne(
    { email },
    {
      $set: {
        name,
        passwordHash: await bcrypt.hash(password, 12),
        role: "admin",
        status: "approved",
        reviewedAt: now,
        reviewedBy: "create-admin script",
      },
      $setOnInsert: { email, createdAt: now },
    },
    { upsert: true }
  );
  console.log(
    res.upsertedCount
      ? `Created master admin ${email} in ${dbName}.users`
      : `Updated existing user ${email}: now an approved admin, password reset`
  );
} finally {
  await client.close();
}
