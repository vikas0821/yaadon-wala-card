// Saves one row for each card a visitor makes. View the data in the Neon console.
import { neon } from "@neondatabase/serverless";

const KINDS = ["colleague", "boss", "friend", "family", "elder", "special"];
const LANGS = ["en", "hi"];

let tableReady;

const clean = (value) => (typeof value === "string" ? value.trim().slice(0, 24) : "");

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const to = clean(body?.to);
  const from = clean(body?.from);
  if (!to || !KINDS.includes(body.kind) || !LANGS.includes(body.lang)) {
    return Response.json({ error: "Invalid card details" }, { status: 400 });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);
    tableReady ??= sql`
      CREATE TABLE IF NOT EXISTS cards (
        id BIGSERIAL PRIMARY KEY,
        to_name TEXT NOT NULL,
        from_name TEXT,
        kind TEXT NOT NULL,
        lang TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
    await tableReady;
    await sql`INSERT INTO cards (to_name, from_name, kind, lang)
              VALUES (${to}, ${from || null}, ${body.kind}, ${body.lang})`;
    return new Response(null, { status: 204 });
  } catch (error) {
    tableReady = undefined; // try creating the table again next time
    console.error("Could not save card", error);
    return Response.json({ error: "Could not save" }, { status: 500 });
  }
}
