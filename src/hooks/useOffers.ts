import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { OffersResponse } from "@/types/offer";

export const useOffers = () => {
  return useQuery({
    queryKey: ["offers"],
    queryFn: async (): Promise<OffersResponse> => {
      const { data, error } = await supabase.functions.invoke("get-offers");
      
      if (error) {
        console.error("Error fetching offers:", error);
        throw error;
      }
      
      return data as OffersResponse;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};
