// Vercel Edge Function — trusted time source for the New Year 2027 unlock.
// GET /api/time  →  { "now": <epoch ms>, "iso": "<ISO 8601>" }
export const config = { runtime: "edge" };

export default function handler() {
  const now = Date.now();
  return new Response(JSON.stringify({ now, iso: new Date(now).toISOString() }), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store, max-age=0",
      "access-control-allow-origin": "*",
    },
  });
}
