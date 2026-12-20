// Copies existing accounts into Firebase Authentication, keeping ids and passwords.
//   npm run firebase:import            preview, changes nothing
//   npm run firebase:import -- --yes   import
// Safe to re-run: accounts already in Firebase are skipped.
import pg from "pg";
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
const emulator = !!process.env.FIREBASE_AUTH_EMULATOR_HOST;
if (!projectId || (!emulator && (!clientEmail || !privateKey))) {
  console.error("Add the Firebase values from .env.example to .env.local first.");
  process.exit(1);
}
initializeApp(emulator ? { projectId } : { projectId, credential: cert({ projectId, clientEmail, privateKey }) });
const auth = getAuth();

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
});
await client.connect();
try {
  const { rows } = await client.query(
    `select u.id, u.name, u.email, u."emailVerified", a.password
       from "user" u
       left join account a on a."userId" = u.id and a."providerId" = 'credential'
      order by u."createdAt"`
  );

  const existing = new Set();
  for (let i = 0; i < rows.length; i += 100) {
    const found = await auth.getUsers(rows.slice(i, i + 100).map((r) => ({ uid: r.id })));
    found.users.forEach((u) => existing.add(u.uid));
  }
  const pending = rows.filter((r) => !existing.has(r.id));
  console.log(`Project ${projectId}: ${rows.length} accounts, ${existing.size} already in Firebase, ${pending.length} to import.`);

  if (pending.length && !process.argv.includes("--yes")) {
    console.log("Preview only. Re-run with `-- --yes` to import.");
  } else {
    for (let i = 0; i < pending.length; i += 500) {
      const batch = pending.slice(i, i + 500);
      const result = await auth.importUsers(
        batch.map((r) => {
          const [salt, key] = (r.password ?? "").split(":");
          return {
            uid: r.id,
            email: r.email,
            emailVerified: r.emailVerified,
            displayName: r.name,
            // The old hashes use the salt's hex text itself as the salt bytes.
            ...(salt && key
              ? { passwordHash: Buffer.from(key, "hex"), passwordSalt: Buffer.from(salt, "utf8") }
              : {}),
          };
        }),
        {
          hash: {
            algorithm: "STANDARD_SCRYPT",
            memoryCost: 16384,
            blockSize: 16,
            parallelization: 1,
            derivedKeyLength: 64,
          },
        }
      );
      console.log(`Imported ${result.successCount}, failed ${result.failureCount}.`);
      for (const e of result.errors) console.error(`  account ${batch[e.index].id}: ${e.error.message}`);
      if (result.failureCount) process.exitCode = 1;
    }
  }
} finally {
  await client.end();
}
