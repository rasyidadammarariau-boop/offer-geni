export type OfferStatus = "pending" | "completed" | "rejected";

export interface UserOffer {
  id: string;
  user_id: string;
  offer_id: number;
  status: OfferStatus;
  payout: number;
  created_at: string;
  updated_at: string;
  // Joined from offers table
  offer_name?: string;
  offer_picture?: string;
}

export interface DashboardStats {
  totalEarnings: number;
  completedOffers: number;
  pendingOffers: number;
  totalOffers: number;
}

