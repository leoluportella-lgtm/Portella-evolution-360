import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

function getKeys() {
  const publishableRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  const publishable = publishableRaw ? JSON.parse(publishableRaw).default : Deno.env.get("SUPABASE_ANON_KEY");
  const secretRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
  const secret = secretRaw ? JSON.parse(secretRaw).default : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!publishable || !secret) throw new Error("Supabase server keys are unavailable");
  return { publishable, secret, isNewSecret: Boolean(secretRaw) };
}
function adminHeaders(secret: string, isNewSecret: boolean, extra: Record<string,string> = {}) {
  const h: Record<string,string> = { apikey: secret, "Content-Type": "application/json", ...extra };
  if (!isNewSecret) h.Authorization = `Bearer ${secret}`;
  return h;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);
  try {
    const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Faça login para continuar." }, 401);
    const { publishable, secret, isNewSecret } = getKeys();
    const base = Deno.env.get("SUPABASE_URL")!;
    const authRes = await fetch(`${base}/auth/v1/user`, {
      headers: { apikey: publishable, Authorization: `Bearer ${token}` },
    });
    if (!authRes.ok) return json({ error: "Sessão inválida. Entre novamente." }, 401);
    const user = await authRes.json();
    const body = await req.json();
    const planCode = String(body.plan_code || "");
    if (!["athlete_premium", "academy_professor"].includes(planCode)) {
      return json({ error: "Plano inválido." }, 400);
    }
    const infinitePayKey = Deno.env.get("INFINITEPAY_API_KEY")?.trim();
    if (!infinitePayKey || !infinitePayKey.startsWith("inchk_")) {
      return json({ error: "A chave privada do Checkout Integrado não está configurada corretamente. Nenhuma cobrança foi criada." }, 503);
    }
    const headers = adminHeaders(secret, isNewSecret);
    const planRes = await fetch(`${base}/rest/v1/pe360_plan_catalog?select=plan_code,display_name,amount_cents&plan_code=eq.${planCode}&active=eq.true&limit=1`, { headers });
    if (!planRes.ok) throw new Error("Não foi possível consultar o catálogo de planos.");
    const plans = await planRes.json();
    const plan = plans[0];
    if (!plan || !Number.isInteger(plan.amount_cents) || plan.amount_cents < 100) {
      return json({ error: "Este plano está indisponível ou ainda não tem preço configurado. Nenhuma cobrança foi criada.", code: "PLAN_PRICE_NOT_CONFIGURED" }, 409);
    }
    const entitlementRes = await fetch(`${base}/rest/v1/pe360_entitlements?select=plan_code,status,starts_at,expires_at&user_id=eq.${encodeURIComponent(user.id)}&limit=1`, { headers });
    if (!entitlementRes.ok) throw new Error("Não foi possível validar o acesso atual.");
    const currentEntitlements = await entitlementRes.json();
    const current = currentEntitlements[0];
    const currentActive = !!current && current.status === "active" &&
      ["premium", "academy"].includes(current.plan_code) &&
      !!current.starts_at && Date.parse(current.starts_at) <= Date.now() &&
      !!current.expires_at && Date.parse(current.expires_at) > Date.now();
    const targetPlan = planCode === "athlete_premium" ? "premium" : "academy";
    if (currentActive && current.plan_code !== targetPlan) {
      return json({ error: "Você já possui outro plano ativo. Aguarde o vencimento ou solicite suporte antes de trocar de plano.", code: "ACTIVE_DIFFERENT_PLAN" }, 409);
    }
    const orderNsu = crypto.randomUUID();
    const orderRes = await fetch(`${base}/rest/v1/pe360_payment_orders`, {
      method: "POST",
      headers: adminHeaders(secret, isNewSecret, { Prefer: "return=representation" }),
      body: JSON.stringify({
        owner_id: user.id, plan_code: planCode, amount_cents: plan.amount_cents,
        status: "pending", order_nsu: orderNsu,
      }),
    });
    if (!orderRes.ok) throw new Error("Não foi possível registrar o pedido com segurança.");
    const orderRows = await orderRes.json();
    const webhookUrl = `${base}/functions/v1/infinitepay-webhook`;
    const payRes = await fetch("https://api.checkout.infinitepay.io/links", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Api-Key": infinitePayKey },
      body: JSON.stringify({
        order_nsu: orderNsu,
        redirect_url: "https://leoluportella-lgtm.github.io/Portella-evolution-360/",
        webhook: { url: webhookUrl, events: ["paid", "refunded"] },
        items: [{ quantity: 1, price: plan.amount_cents, description: `PORTELLA EVOLUTION 360 — ${plan.display_name}` }],
        options: {
          single_payment: true,
          valid_until: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        },
      }),
    });
    let payData: { url?: string } = {};
    try { payData = await payRes.json(); } catch { /* A resposta pode não ser JSON; o pedido será marcado como falha abaixo. */ }
    if (!payRes.ok || !payData.url) {
      await fetch(`${base}/rest/v1/pe360_payment_orders?order_nsu=eq.${orderNsu}`, {
        method: "PATCH", headers: adminHeaders(secret, isNewSecret),
        body: JSON.stringify({ status: "failed", updated_at: new Date().toISOString() }),
      });
      return json({ error: "A InfinitePay não conseguiu gerar o link agora. Tente novamente." }, 502);
    }
    const savedLink = await fetch(`${base}/rest/v1/pe360_payment_orders?order_nsu=eq.${orderNsu}`, {
      method: "PATCH", headers: adminHeaders(secret, isNewSecret),
      body: JSON.stringify({ checkout_url: payData.url, updated_at: new Date().toISOString() }),
    });
    if (!savedLink.ok) console.error("Checkout URL could not be persisted for order", orderNsu);
    return json({ checkout_url: payData.url, order_nsu: orderNsu, amount_cents: plan.amount_cents });
  } catch (e) {
    console.error("infinitepay-checkout:", e);
    return json({ error: "Não foi possível iniciar o pagamento." }, 500);
  }
});
