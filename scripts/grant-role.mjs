// Gives an existing account a staff role. The person must have registered on the site first.
//   npm run admin:grant -- owner@example.com admin
// Roles: admin | manager | staff | customer
import pg from "pg";

const [email, role = "admin"] = process.argv.slice(2);
const ROLES = ["admin", "manager", "staff", "customer"];

if (!email || !ROLES.includes(role)) {
  console.error("Usage: npm run admin:grant -- <email> [admin|manager|staff|customer]");
  process.exit(1);
}

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
});
await client.connect();
try {
  const { rowCount } = await client.query(
    `update "user" set role = $1, "updatedAt" = now() where lower(email) = lower($2)`,
    [role, email]
  );
  if (!rowCount) {
    console.error(`No account found for ${email}. Register on the site first, then re-run.`);
    process.exitCode = 1;
  } else {
    console.log(`${email} is now "${role}".`);
  }
} finally {
  await client.end();
}
