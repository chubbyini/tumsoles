import { inquiryInputSchema } from "@/domain/validation";
import { logWhatsAppInquiry } from "@/lib/catalogue-repository";

/**
 * Validates and persists a shopper WhatsApp Inquiry payload.
 * Returns 201 even if persistence fails transiently so WhatsApp handoff stays non-blocking.
 */
export async function POST(req: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = inquiryInputSchema.safeParse(body);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Invalid WhatsApp Inquiry payload";
    return Response.json({ error: message }, { status: 400 });
  }

  try {
    await logWhatsAppInquiry(parsed.data);
    return Response.json({ ok: true, persisted: true }, { status: 201 });
  } catch (error) {
    console.warn("Failed to persist WhatsApp Inquiry log:", error);
    return Response.json({ ok: true, persisted: false }, { status: 201 });
  }
}
