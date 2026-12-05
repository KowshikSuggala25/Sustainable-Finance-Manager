// @ts-expect-error Deno resolves npm: imports in Supabase Edge Functions.
import DescopeClient from "npm:@descope/node-sdk@2.22.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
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

const makeProof = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
};

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);

  try {
    const { mobile, code, purpose } = await request.json();
    if (
      typeof mobile !== "string" ||
      !/^\+[1-9]\d{7,14}$/.test(mobile) ||
      typeof code !== "string" ||
      !/^\d{4,8}$/.test(code) ||
      !["signup", "update"].includes(purpose)
    ) {
      return jsonResponse({ error: "Invalid verification request." }, 400);
    }

    let userId: string | undefined;
    if (purpose === "update") {
      const authorization = request.headers.get("Authorization");
      const supabaseUrl = Deno.env.get("SUPABASE_URL");
      const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
      if (!authorization || !supabaseUrl || !supabaseAnonKey) {
        return jsonResponse({ error: "Sign in before updating your phone number." }, 401);
      }

      const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
        global: { headers: { Authorization: authorization } },
      });
      const { data, error } = await supabaseAuth.auth.getUser();
      if (error || !data.user) return jsonResponse({ error: "Authentication required." }, 401);
      userId = data.user.id;
    }

    const projectId = Deno.env.get("DESCOPE_PROJECT_ID") ?? Deno.env.get("VITE_DESCOPE_PROJECT_ID");
    if (!projectId) return jsonResponse({ error: "Descope project ID is not configured for this function." }, 500);

    const descope = DescopeClient({ projectId });
    const verification = await descope.otp.verify.sms(mobile, code);
    if (!verification.ok) return jsonResponse({ error: "The verification code is invalid or expired." }, 400);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: "Phone verification storage is not configured." }, 500);
    }
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    if (purpose === "signup") {
      const proof = makeProof();
      const { error } = await supabaseAdmin
        .from("pending_phone_verifications")
        .insert({ proof, phone: mobile, expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString() });
      if (error) throw error;
      return jsonResponse({ verified: true, proof });
    }

    const { data, error } = await supabaseAdmin
      .from("profiles")
      .update({ mobile_number: mobile, mobile_verified: true, updated_at: new Date().toISOString() })
      .eq("id", userId)
      .select("id")
      .single();
    if (error || !data) throw error ?? new Error("Profile not found.");

    return jsonResponse({ verified: true });
  } catch (error) {
    console.error("Unable to verify Descope OTP.", error);
    return jsonResponse({ error: "Unable to verify the code. Please try again." }, 500);
  }
});
