import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/std@0.168.0/dotenv/load.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

// Konfigurasi API
const APPLOCKED_ENDPOINT = "https://applocked.org/api/v2";

// Konfigurasi Affiliate IDs (opsional, untuk validasi jika aff_id diberikan)
const AFF_IDS: Record<string, string> = {
  abx2sw: "abx2sw",
  pcng2s2: "pcng2s2",
};

/**
 * Ambil IP client yang real, bukan localhost
 */
async function getClientIp(req: Request): Promise<string> {
  // Cek X-Forwarded-For header (jika ada proxy/load balancer)
  const xForwardedFor = req.headers.get("x-forwarded-for");
  if (xForwardedFor) {
    const ip = xForwardedFor.split(",")[0].trim();
    if (ip) return ip;
  }

  // Cek X-Real-IP header (jika ada reverse proxy seperti nginx)
  const xRealIp = req.headers.get("x-real-ip");
  if (xRealIp) {
    return xRealIp;
  }

  // Gunakan CF-Connecting-IP jika ada (Cloudflare)
  const cfConnectingIp = req.headers.get("cf-connecting-ip");
  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  // Default IP
  let ip = "127.0.0.1";

  // Jika localhost saat development, ambil IP publik dari service eksternal
  try {
    const response = await fetch("https://api.ipify.org?format=json", {
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const data = await response.json();
      if (data.ip) return data.ip;
    }
  } catch {
    // Fallback ke IP default jika gagal
  }

  return ip;
}

/* =======================
   SERVER
======================= */
serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const path = url.pathname;

  // Route: GET /api/offers
  if (path === "/api/offers" && req.method === "GET") {
    return handleGetOffers(req, url);
  }

  // Route: GET /health
  if (path === "/health" && req.method === "GET") {
    return new Response(
      JSON.stringify({
        status: "healthy",
        service: "Applocked Deno API",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // 404 Not Found
  return new Response(
    JSON.stringify({
      success: false,
      error: "Endpoint not found",
    }),
    {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
});

/**
 * Handle GET /api/offers endpoint
 */
async function handleGetOffers(req: Request, url: URL) {
  try {
    const apiToken = Deno.env.get("OFFERS_API_TOKEN");

    if (!apiToken) {
      console.warn("OFFERS_API_TOKEN not found");
      return new Response(
        JSON.stringify({
          success: false,
          error: "API token missing",
          offers: null,
        }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const queryParams = Object.fromEntries(url.searchParams);

    // Ambil aff_id jika ada (opsional)
    const affId = queryParams.aff_id;

    // Validasi aff_id hanya jika diberikan
    if (affId && !(affId in AFF_IDS)) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `Invalid aff_id. Available: ${Object.keys(AFF_IDS).join(", ")}`,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Ambil IP dan User Agent otomatis dari request
    const clientIp = await getClientIp(req);
    const userAgent =
      req.headers.get("user-agent") ||
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

    // Validasi parameter wajib
    if (!clientIp) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "IP address is required",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!userAgent) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "User agent is required",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Siapkan parameter untuk Applocked API
    const apiParams = new URLSearchParams({
      ip: clientIp,
      user_agent: userAgent,
    });

    // Tambahkan aff_id jika diberikan
    if (affId) {
      apiParams.append("aff_id", affId);
    }

    // Tambahkan parameter optional jika ada
    // ctype: Optional String - Bitwise flag (1=CPI, 2=CPA, 4=PIN, 8=VID)
    // max: Optional Integer - Maximum number of offers to return
    // min: Optional Integer - Minimum number of offers to return
    // aff_sub4, aff_sub5: Optional String - Additional data for advanced users
    const optionalParams = ["ctype", "max", "min", "aff_sub4", "aff_sub5"];
    optionalParams.forEach((param) => {
      const value = queryParams[param];
      if (value) {
        apiParams.append(param, String(value));
      }
    });

    // Buat URL lengkap
    const apiUrl = `${APPLOCKED_ENDPOINT}?${apiParams.toString()}`;

    // Lakukan request ke Applocked API
    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${apiToken}`,
      },
      signal: AbortSignal.timeout(10000),
    });

    const text = await response.text();

    // Check for error
    if (!response.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `Applocked API returned status code ${response.status}`,
        }),
        {
          status: response.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Parse JSON response
    const data = JSON.parse(text);

    // Tambahkan aff_id ke response untuk tracking (jika ada)
    if (data.success && Array.isArray(data.offers)) {
      if (affId) {
        data.aff_id = affId;
      }
      data.total_offers = data.offers.length;
    }

    // Return response
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Error fetching offers:", err);

    // Handle timeout
    if (err instanceof Error && err.name === "TimeoutError") {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Request timeout",
        }),
        {
          status: 504,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Return error response
    return new Response(
      JSON.stringify({
        success: false,
        error: err instanceof Error ? err.message : "Unknown error",
        offers: null,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
}
