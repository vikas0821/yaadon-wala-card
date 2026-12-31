// Returns the saved cards, only with the right username and password.
// Set ADMIN_USER and ADMIN_PASSWORD in Vercel's Environment Variables.
import { createHash, timingSafeEqual } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const headers = { "Cache-Control": "no-store" };
const reply = (body, status = 200) => Response.json(body, { status, headers });

const same = (given, expected) =>
  timingSafeEqual(...[given, expected].map((v) => createHash("sha256").update(String(v)).digest()));

export async function POST(request) {
  const { ADMIN_USER, ADMIN_PASSWORD, DATABASE_URL } = process.env;
  if (!ADMIN_USER || !ADMIN_PASSWORD) return reply({ error: "Admin login is not set up in Vercel yet." }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return reply({ error: "Invalid request" }, 400);
  }

  const userOk = same(body?.user ?? "", ADMIN_USER);
  const passwordOk = same(body?.password ?? "", ADMIN_PASSWORD);
  if (!userOk || !passwordOk) {
    await new Promise((resolve) => setTimeout(resolve, 1500)); // slows down guessing
    return reply({ error: "Wrong username or password." }, 401);
  }

  try {
    const sql = neon(DATABASE_URL);
    const [{ total }] = await sql`SELECT count(*)::int AS total FROM cards`;
    const cards = await sql`SELECT to_name, from_name, kind, lang, created_at
                            FROM cards ORDER BY created_at DESC LIMIT 1000`;
    return reply({ total, cards });
  } catch (error) {
    if (error.code === "42P01") return reply({ total: 0, cards: [] }); // no card saved yet
    console.error("Could not read cards", error);
    return reply({ error: "Could not read the database." }, 500);
  }
}
