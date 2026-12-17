import "jsr:@supabase/functions-js/edge-runtime.d.ts";

function getAdmin() {
  const secretRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
  const secret = secretRaw ? JSON.parse(secretRaw).default : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!secret) throw new Error("Supabase server key unavailable");
  const headers: Record<string,string> = { apikey: secret, "Content-Type": "application/json" };
  if (!secretRaw) headers.Authorization = `Bearer ${secret}`;
  return { base: Deno.env.get("SUPABASE_URL")!, headers };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const event = await req.json();
    const orderNsu = String(event.order_nsu || "");
    const transactionNsu = String(event.transaction_nsu || "");
    const slug = String(event.invoice_slug || event.slug || "");
    const eventName = String(event.event || event.type || "");
    if (!orderNsu) return new Response("Missing order_nsu", { status: 400 });

    // InfinitePay webhooks are unsigned: never grant access based on this payload alone.
    if (eventName && eventName !== "paid") return new Response("ok", { status: 200 });
    if (!transactionNsu || !slug) return new Response("ok", { status: 200 });

    const { base, headers } = getAdmin();
    const orderRes = await fetch(
      `${base}/rest/v1/pe360_payment_orders?select=id,amount_cents,status&order_nsu=eq.${encodeURIComponent(orderNsu)}&limit=1`,
      { headers },
    );
    if (!orderRes.ok) throw new Error("Order lookup failed");
    const rows = await orderRes.json();
    const order = rows[0];
    if (!order || order.status === "paid") return new Response("ok", { status: 200 });

    const checkRes = await fetch("https://api.checkout.infinitepay.io/payment_check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        handle: "portellareis",
        order_nsu: orderNsu,
        transaction_nsu: transactionNsu,
        slug,
      }),
    });
    const check = await checkRes.json();
    if (!checkRes.ok || check.success !== true || check.paid !== true ||
        Number(check.amount) !== Number(order.amount_cents)) {
      console.warn("InfinitePay payment not confirmed for order", orderNsu);
      return new Response("ok", { status: 200 });
    }

    const patchRes = await fetch(
      `${base}/rest/v1/pe360_payment_orders?order_nsu=eq.${encodeURIComponent(orderNsu)}&status=eq.pending`,
      {
        method: "PATCH",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({
          status: "paid",
          invoice_slug: slug,
          transaction_nsu: transactionNsu,
          capture_method: String(check.capture_method || event.capture_method || ""),
          receipt_url: String(event.receipt_url || ""),
          updated_at: new Date().toISOString(),
        }),
      },
    );
    if (!patchRes.ok) throw new Error("Could not update paid order");
    return new Response("ok", { status: 200 });
  } catch (e) {
    console.error("infinitepay-webhook:", e);
    return new Response("temporary error", { status: 500 });
  }
});
