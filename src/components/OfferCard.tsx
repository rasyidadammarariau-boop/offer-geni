import { Smartphone, Monitor, DollarSign, MapPin, ExternalLink } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useUserOffers } from "@/hooks/useUserOffers";
import { toast } from "sonner";
import type { Offer } from "@/types/offer";

interface OfferCardProps {
  offer: Offer;
  index: number;
}

const OfferCard = ({ offer, index }: OfferCardProps) => {
  const { user } = useAuth();
  const { addOffer } = useUserOffers(user?.id);

  const handleOfferClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (user) {
      try {
        await addOffer.mutateAsync({
          offerId: offer.offerid,
          payout: parseFloat(offer.payout),
        });
        toast.success("Offer ditambahkan ke dashboard!");
      } catch (error) {
        console.error("Error tracking offer:", error);
        // Still allow navigation even if tracking fails
      }
    }
    // If not logged in, just navigate normally
  };
  const getDeviceIcon = (device: string) => {
    if (device.toLowerCase().includes("android") || device.toLowerCase().includes("iphone")) {
      return <Smartphone className="h-3.5 w-3.5" />;
    }
    return <Monitor className="h-3.5 w-3.5" />;
  };

  const formatCountries = (countries: string) => {
    const countryList = countries.split(",").map(c => c.trim());
    if (countryList.length > 3) {
      return `${countryList.slice(0, 3).join(", ")} +${countryList.length - 3}`;
    }
    return countries;
  };

  return (
    <div 
      className="card-offer group"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      {/* Shimmer effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 animate-shimmer pointer-events-none" />
      
      <div className="relative p-5">
        {/* Header with image and payout */}
        <div className="flex items-start gap-4 mb-4">
          <div className="relative flex-shrink-0">
            <div className="h-16 w-16 rounded-xl overflow-hidden bg-muted border border-border">
              <img 
                src={offer.picture} 
                alt={offer.name_short}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://via.placeholder.com/64?text=App";
                }}
              />
            </div>
            <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-primary flex items-center justify-center">
              <DollarSign className="h-2.5 w-2.5 text-primary-foreground" />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground truncate mb-1">
              {offer.name_short}
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="badge-payout">
                ${offer.payout}
              </span>
              <span className="text-xs text-muted-foreground font-mono">
                EPC: ${offer.epc}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {offer.adcopy}
        </p>

        {/* Tags */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          <span className="badge-device">
            {getDeviceIcon(offer.device)}
            <span>{offer.device}</span>
          </span>
          <span className="badge-device">
            <MapPin className="h-3 w-3" />
            <span>{formatCountries(offer.country)}</span>
          </span>
        </div>

        {/* CTA Button */}
        <a 
          href={offer.link} 
          target="_blank" 
          rel="noopener noreferrer"
          className="btn-earn w-full"
          onClick={handleOfferClick}
        >
          <span>Dapatkan ${offer.payout}</span>
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
};

export default OfferCard;
