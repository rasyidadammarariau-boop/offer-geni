export interface Offer {
  offerid: number;
  name: string;
  name_short: string;
  description: string;
  adcopy: string;
  picture: string;
  payout: string;
  country: string;
  device: string;
  link: string;
  epc: string;
}

export interface OffersResponse {
  success: boolean;
  error: string | null;
  offers: Offer[] | null;
  /** Affiliate ID used in the request (if provided) */
  aff_id?: string;
  /** Total number of offers returned */
  total_offers?: number;
}
