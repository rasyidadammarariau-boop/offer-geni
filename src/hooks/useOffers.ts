import { useQuery } from "@tanstack/react-query";
import type { OffersResponse } from "@/types/offer";

export interface UseOffersOptions {
  /** Affiliate ID (abx2sw atau pcng2s2) - Optional */
  affId?: string;
  /** Offer type filter: 1=CPI, 2=CPA, 4=PIN, 8=VID. Combine with addition (e.g., 12 = PIN + VID) - Optional */
  ctype?: string | number;
  /** Maximum number of offers to return - Optional */
  max?: number;
  /** Minimum number of offers to return - Optional */
  min?: number;
  /** Additional data for advanced users - Optional */
  affSub4?: string;
  /** Additional data for advanced users - Optional */
  affSub5?: string;
}

export const useOffers = (options?: UseOffersOptions) => {
  return useQuery({
    queryKey: ["offers", options],
    queryFn: async (): Promise<OffersResponse> => {
      // Build query parameters (all optional)
      // IP and User Agent will be automatically extracted by API from request headers
      const params = new URLSearchParams();

      if (options?.affId) {
        params.append("aff_id", options.affId);
      }
      if (options?.ctype !== undefined) {
        params.append("ctype", String(options.ctype));
      }
      if (options?.max !== undefined) {
        params.append("max", String(options.max));
      }
      if (options?.min !== undefined) {
        params.append("min", String(options.min));
      }
      if (options?.affSub4) {
        params.append("aff_sub4", options.affSub4);
      }
      if (options?.affSub5) {
        params.append("aff_sub5", options.affSub5);
      }

      // Get API base URL from environment variable or use default
      // Default to localhost:5000 for development (Flask default port)
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000" || "http://192.168.43.247:5000";
      const apiUrl = `${apiBaseUrl}/api/offers${params.toString() ? `?${params.toString()}` : ""
        }`;

      // Make GET request to API
      // IP and User Agent will be automatically extracted by the API server
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();
      return responseData as OffersResponse;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};
