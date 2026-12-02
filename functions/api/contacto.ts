/**
 * Cloudflare Pages Function: POST /api/contacto
 * Respaldo del prospecto del formulario (el formulario además abre WhatsApp).
 * Variable opcional en Cloudflare Pages → Settings → Variables and secrets:
 *   CONTACT_WEBHOOK_URL  (URL que recibe cada prospecto en JSON)
 * Sin esa variable, el prospecto se registra en los logs de la función.
 */
interface Env {
  CONTACT_WEBHOOK_URL?: string;
}

interface Context {
  request: Request;
  env: Env;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const INTENTS = ["Vivir", "Invertir", "Soy asesor inmobiliario"];

export const onRequestPost = async ({ request, env }: Context): Promise<Response> => {
  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return json({ error: "Solicitud inválida." }, 400);
  }

  // Honeypot: si un bot llenó "website", respondemos OK sin hacer nada.
  if (str(data.website)) return json({ ok: true });

  const lead = {
    name: str(data.name),
    phone: str(data.phone, 40),
    email: str(data.email),
    city: str(data.city),
    intent: INTENTS.includes(str(data.intent)) ? str(data.intent) : "",
    createdAt: new Date().toISOString(),
    source: "oxresidencial.com",
  };

  if (!lead.name) return json({ error: "Ingresa tu nombre." }, 422);
  if (!lead.phone || !/^[\d\s()+-]{7,}$/.test(lead.phone)) return json({ error: "Teléfono no válido." }, 422);
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return json({ error: "Correo no válido." }, 422);

  if (!env.CONTACT_WEBHOOK_URL) {
    console.log("[contacto] Nuevo prospecto (sin CONTACT_WEBHOOK_URL):", JSON.stringify(lead));
    return json({ ok: true });
  }

  try {
    const res = await fetch(env.CONTACT_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
    });
    if (!res.ok) throw new Error(`Webhook respondió ${res.status}`);
  } catch (err) {
    console.error("[contacto] Error al reenviar el prospecto:", err);
    return json({ error: "No pudimos enviar tu solicitud." }, 502);
  }

  return json({ ok: true });
};
