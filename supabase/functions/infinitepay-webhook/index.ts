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
    const orderNsu = String(event.order_nsu || "").slice(0, 128);
    const transactionNsu = String(event.transaction_nsu || "").slice(0, 128);
    const slug = String(event.invoice_slug || event.slug || "").slice(0, 256);
    const eventName = String(event.event || event.type || "").toLowerCase();
    if (!orderNsu) return new Response("Missing order_nsu", { status: 400 });
    if (eventName && !["paid", "refunded"].includes(eventName)) return new Response("ok", { status: 200 });
    if (!transactionNsu || !slug) return new Response("ok", { status: 200 });

    // Webhooks are unsigned. Access is granted only after independent payment_check validation.
    const { base, headers } = getAdmin();
    const orderRes = await fetch(
      `${base}/rest/v1/pe360_payment_orders?select=id,owner_id,plan_code,amount_cents,status,created_at,invoice_slug,transaction_nsu&order_nsu=eq.${encodeURIComponent(orderNsu)}&limit=1`,
      { headers },
    );
    if (!orderRes.ok) throw new Error("Order lookup failed");
    const rows = await orderRes.json();
    const order = rows[0];
    if (!order || !["pending", "paid"].includes(order.status)) return new Response("ok", { status: 200 });

    if (eventName === "refunded") {
      if (!["pending", "paid"].includes(order.status) ||
          (order.status === "paid" && (order.transaction_nsu !== transactionNsu || order.invoice_slug !== slug))) {
        console.warn("Refund event does not match an eligible order", orderNsu);
        return new Response("ok", { status: 200 });
      }
      const refundCheckRes = await fetch("https://api.checkout.infinitepay.io/payment_check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: "portellareis", order_nsu: orderNsu, transaction_nsu: transactionNsu, slug }),
      });
      if (!refundCheckRes.ok) throw new Error("InfinitePay refund verification is temporarily unavailable");
      const refundCheck = await refundCheckRes.json();
      if (refundCheck.success !== true || refundCheck.paid !== false ||
          Number(refundCheck.amount) !== Number(order.amount_cents)) {
        console.warn("Refund not independently confirmed for order", orderNsu);
        return new Response("ok", { status: 200 });
      }
      const refundRes = await fetch(`${base}/rest/v1/rpc/pe360_process_refunded_order`, {
        method: "POST",
        headers,
        body: JSON.stringify({ p_order_id: order.id, p_transaction_nsu: transactionNsu, p_invoice_slug: slug }),
      });
      if (!refundRes.ok) throw new Error("Verified refund could not be committed");
      return new Response("ok", { status: 200 });
    }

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
    if (!checkRes.ok) {
      throw new Error("InfinitePay payment_check is temporarily unavailable");
    }
    const check = await checkRes.json();
    if (check.success !== true || check.paid !== true ||
        Number(check.amount) !== Number(order.amount_cents)) {
      console.warn("InfinitePay payment not confirmed for order", orderNsu);
      return new Response("ok", { status: 200 });
    }

    const grantRes = await fetch(`${base}/rest/v1/rpc/pe360_confirm_paid_order`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_order_id: order.id,
        p_invoice_slug: slug,
        p_transaction_nsu: transactionNsu,
        p_capture_method: String(check.capture_method || event.capture_method || "").slice(0, 100),
        p_receipt_url: String(event.receipt_url || "").slice(0, 2048),
      }),
    });
    if (!grantRes.ok) {
      console.error("Could not atomically confirm payment and grant entitlement", orderNsu, grantRes.status);
      throw new Error("Payment confirmation could not be committed");
    }
    return new Response("ok", { status: 200 });
  } catch (e) {
    console.error("infinitepay-webhook:", e);
    return new Response("temporary error", { status: 500 });
  }
});
