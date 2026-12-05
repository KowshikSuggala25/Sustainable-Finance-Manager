// @ts-expect-error Deno resolves npm: imports in Supabase Edge Functions.
import DescopeClient from "npm:@descope/node-sdk@2.22.0";
declare const Deno: { env: { get: (name: string) => string | undefined }; serve: (handler: (request: Request) => Response | Promise<Response>) => void };

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);

  try {
    const { mobile } = await request.json();
    if (typeof mobile !== "string" || !/^\+[1-9]\d{7,14}$/.test(mobile)) {
      return jsonResponse({ error: "Enter a valid phone number in international format." }, 400);
    }

    const projectId = Deno.env.get("DESCOPE_PROJECT_ID") ?? Deno.env.get("VITE_DESCOPE_PROJECT_ID");
    if (!projectId) return jsonResponse({ error: "Descope project ID is not configured for this function." }, 500);

    const descope = DescopeClient({ projectId });
    const response = await descope.otp.signUpOrIn.sms(mobile);
    if (!response.ok) {
      return jsonResponse({ error: response.error?.errorDescription ?? "Descope could not send the OTP." }, 400);
    }

    return jsonResponse({ success: true, maskedPhone: response.data?.maskedPhone });
  } catch (error) {
    console.error("Unable to send Descope SMS OTP.", error);
    return jsonResponse({ error: "Unable to send a verification code. Please try again." }, 500);
  }
});
