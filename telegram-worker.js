// Cloudflare Worker: принимает заявку с сайта и отправляет её в Telegram.
// В Cloudflare задайте секреты BOT_TOKEN и CHAT_ID (не вставляйте их в HTML/JS сайта).
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
    try {
      const body = await request.json();
      const message = String(body.message || "").slice(0, 3500);
      if (!message || !env.BOT_TOKEN || !env.CHAT_ID) {
        return new Response("Worker is not configured", { status: 400, headers: cors });
      }
      const telegramResponse = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: env.CHAT_ID, text: message })
      });
      if (!telegramResponse.ok) return new Response("Telegram delivery failed", { status: 502, headers: cors });
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
    } catch {
      return new Response("Bad request", { status: 400, headers: cors });
    }
  }
};
