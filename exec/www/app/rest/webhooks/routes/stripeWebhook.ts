import { AppLoadContext } from "@remix-run/cloudflare"
import { loadServerContext } from "@chatrank/api";
import { controllers } from "@chatrank/api";

export const handleEvents = async (request: Request, context: AppLoadContext) => {
  const body = await request.text();
  const ctx = await loadServerContext(context, request)
  const signature = request.headers.get("Stripe-Signature");

  if (!signature) return new Response("No signature", { status: 400 });

  if (typeof signature !== "string") {
    throw new Error("[STRIPE HOOK] Header isn't a string???");
  }

  const event = ctx.services.stripe.webhooks.constructEvent(
    body,
    signature,
    ctx.env.secrets.StripeWebhookSecret
  );

  console.log("[STRIPE HOOK] Event received: ", event);

  const { customer: customerId } = event?.data?.object as {
    customer: string; // Sadly TypeScript does not know this
  };


  if (!customerId || typeof customerId !== "string") {
    console.log("[STRIPE HOOK] Customer ID not found", customerId);
    return new Response("No customer ID", { status: 400 });
  }

  await controllers.stripe.reload(ctx, customerId);
  return new Response("OK", { status: 200 });
}