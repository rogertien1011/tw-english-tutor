import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { to, subject, body } = await req.json();
    if (!to || !body) throw new Error("Missing 'to' or 'body'");

    const gasWebhook = Deno.env.get("GAS_MAIL_WEBHOOK_URL");
    const resendKey = Deno.env.get("RESEND_API_KEY");

    if (gasWebhook) {
      const res = await fetch(gasWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, subject, body }),
      });
      if (!res.ok) throw new Error("GAS webhook failed");
      return new Response(JSON.stringify({ ok: true, via: "gas" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: Deno.env.get("RESEND_FROM") || "Tutor <onboarding@resend.dev>",
          to: [to],
          subject: subject || "英文家教測驗卷與訂正詳解",
          text: body,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      return new Response(JSON.stringify({ ok: true, via: "resend" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error("Neither GAS_MAIL_WEBHOOK_URL nor RESEND_API_KEY is configured");
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
