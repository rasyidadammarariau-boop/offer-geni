import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

app.use((req, res, next) => {
  Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// Konfigurasi API
const APPLOCKED_ENDPOINT = "https://applocked.org/api/v2";

// Konfigurasi Affiliate IDs (opsional, untuk validasi jika aff_id diberikan)
const AFF_IDS = {
  abx2sw: "abx2sw",
  pcng2s2: "pcng2s2",
};

/* =======================
   HELPER FUNCTIONS
======================= */

/**
 * Ambil IP client yang real, bukan localhost
 */
async function getClientIp(req: express.Request): Promise<string> {
  // Cek X-Forwarded-For header (jika ada proxy/load balancer)
  const xForwardedFor = req.headers["x-forwarded-for"];
  if (xForwardedFor) {
    const ip = Array.isArray(xForwardedFor)
      ? xForwardedFor[0]
      : xForwardedFor.split(",")[0].trim();
    if (ip) return ip;
  }

  // Cek X-Real-IP header (jika ada reverse proxy seperti nginx)
  const xRealIp = req.headers["x-real-ip"];
  if (xRealIp) {
    return Array.isArray(xRealIp) ? xRealIp[0] : xRealIp;
  }

  // Gunakan remote address
  let ip = req.socket.remoteAddress || "127.0.0.1";

  // Jika localhost saat development, ambil IP publik dari service eksternal
  if (
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip.startsWith("192.168.") ||
    ip.startsWith("10.")
  ) {
    try {
      const response = await fetch("https://api.ipify.org?format=json", {
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.ip) return data.ip;
      }
    } catch {
      // Fallback ke IP lokal jika gagal
    }
  }

  return ip;
}

/* =======================
   ROUTE
======================= */

/**
 * GET /offers
 * 
 * Endpoint untuk mengambil offers dari Applocked API
 * 
 * Query Parameters (semua optional kecuali yang disebutkan):
 * - aff_id: Optional - Affiliate ID (abx2sw atau pcng2s2)
 * - ctype: Optional String - Bitwise flag untuk filter tipe offer
 *   1 = CPI
 *   2 = CPA
 *   4 = PIN
 *   8 = VID
 *   Example: 12 = 4 (PIN) + 8 (VID)
 *   Note: Does not have any effect if device is desktop
 *   If not included, API will return all offer types
 * - max: Optional Integer - Maximum number of offers to return
 * - min: Optional Integer - Minimum number of offers to return
 *   Note: Setting this may cause blocked offers to show if not enough unblocked offers available
 * - aff_sub4: Optional String - Additional data for advanced users
 * - aff_sub5: Optional String - Additional data for advanced users
 * 
 * Note: IP dan User Agent akan otomatis diambil dari request headers
 */
app.get("/offers", async (req, res) => {
  try {
    const apiToken = process.env.OFFERS_API_TOKEN;

    if (!apiToken) {
      return res.json({
        success: true,
        error: "API token missing, using sample data",
        offers: null,
      });
    }

    // Ambil aff_id jika ada (opsional)
    const affId = req.query.aff_id as string | undefined;

    // Validasi aff_id hanya jika diberikan
    if (affId && !(affId in AFF_IDS)) {
      return res.status(400).json({
        success: false,
        error: `Invalid aff_id. Available: ${Object.keys(AFF_IDS).join(", ")}`,
      });
    }

    // Ambil IP dan User Agent otomatis dari request
    const clientIp = await getClientIp(req);
    const userAgent =
      req.headers["user-agent"] ||
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

    // Validasi parameter wajib
    if (!clientIp) {
      return res.status(400).json({
        success: false,
        error: "IP address is required",
      });
    }

    if (!userAgent) {
      return res.status(400).json({
        success: false,
        error: "User agent is required",
      });
    }

    // Siapkan parameter untuk Applocked API
    const params = new URLSearchParams({
      ip: clientIp,
      user_agent: userAgent,
    });

    // Tambahkan aff_id jika diberikan
    if (affId) {
      params.append("aff_id", affId);
    }

    // Tambahkan parameter optional jika ada
    // ctype: Optional String - Bitwise flag (1=CPI, 2=CPA, 4=PIN, 8=VID)
    //        Example: 12 = 4 (PIN) + 8 (VID)
    //        Note: Does not have any effect if device is desktop
    // max: Optional Integer - Maximum number of offers to return
    // min: Optional Integer - Minimum number of offers to return
    //      Note: Setting this may cause blocked offers to show if not enough unblocked offers available
    // aff_sub4, aff_sub5: Optional String - Additional data for advanced users
    const optionalParams = ["ctype", "max", "min", "aff_sub4", "aff_sub5"];
    optionalParams.forEach((param) => {
      const value = req.query[param];
      if (value) {
        params.append(param, String(value));
      }
    });

    // Buat URL lengkap
    const apiUrl = `${APPLOCKED_ENDPOINT}?${params.toString()}`;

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
      return res.status(response.status).json({
        success: false,
        error: `Applocked API returned status code ${response.status}`,
      });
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
    return res.json(data);
  } catch (err) {
    console.error("Error fetching offers:", err);

    // Handle timeout
    if (err instanceof Error && err.name === "TimeoutError") {
      return res.status(504).json({
        success: false,
        error: "Request timeout",
      });
    }

    // Fallback to sample data
    return res.json({
      success: true,
      error: err instanceof Error ? err.message : "Fallback to sample data",
      offers: null,
    });
  }
});

/* =======================
   START SERVER
======================= */
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
