import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { UserOffer, OfferStatus } from "@/types/userOffer";

export const useUserOffers = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  // Fetch user offers
  const { data, isLoading, error } = useQuery({
    queryKey: ["userOffers", userId],
    queryFn: async (): Promise<UserOffer[]> => {
      if (!userId) return [];

      // @ts-ignore - Supabase types need to be regenerated after creating the table
      const { data, error } = await supabase
        .from("user_offers")
        .select(`
          *,
          offers:offer_id (
            name_short,
            picture
          )
        `)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Transform the data to include offer details
      return (data || []).map((item: any) => ({
        ...item,
        offer_name: item.offers?.name_short,
        offer_picture: item.offers?.picture,
      }));
    },
    enabled: !!userId,
  });

  // Add offer tracking
  const addOffer = useMutation({
    mutationFn: async ({ offerId, payout }: { offerId: number; payout: number }) => {
      if (!userId) throw new Error("User not authenticated");

      // Type assertion needed until Supabase types are regenerated
      const { data, error } = await (supabase as any)
        .from("user_offers")
        .insert({
          user_id: userId,
          offer_id: offerId,
          status: "pending",
          payout: payout,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userOffers", userId] });
    },
  });

  // Update offer status
  const updateOfferStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OfferStatus }) => {
      const updateData = {
        status,
        updated_at: new Date().toISOString(),
      };
      // Type assertion needed until Supabase types are regenerated
      const { data, error } = await (supabase as any)
        .from("user_offers")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userOffers", userId] });
    },
  });

  // Calculate dashboard stats
  const stats = {
    totalEarnings: data?.reduce((sum, offer) => {
      return sum + (offer.status === "completed" ? parseFloat(offer.payout.toString()) : 0);
    }, 0) || 0,
    completedOffers: data?.filter((offer) => offer.status === "completed").length || 0,
    pendingOffers: data?.filter((offer) => offer.status === "pending").length || 0,
    totalOffers: data?.length || 0,
  };

  return {
    offers: data || [],
    isLoading,
    error,
    addOffer,
    updateOfferStatus,
    stats,
  };
};

