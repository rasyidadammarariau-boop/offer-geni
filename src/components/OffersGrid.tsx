import { useState } from "react";
import { useOffers } from "@/hooks/useOffers";
import OfferCard from "./OfferCard";
import { Loader2, AlertCircle, Filter, Smartphone, Monitor, Globe } from "lucide-react";

const OffersGrid = () => {
  const { data, isLoading, error } = useOffers();
  const [filter, setFilter] = useState<"all" | "android" | "iphone">("all");

  const filteredOffers = data?.offers?.filter((offer) => {
    if (filter === "all") return true;
    return offer.device.toLowerCase().includes(filter);
  }) || [];

  if (isLoading) {
    return (
      <section id="offers" className="py-16 px-4">
        <div className="container">
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <div className="absolute inset-0 h-12 w-12 animate-ping rounded-full bg-primary/20" />
            </div>
            <p className="mt-4 text-muted-foreground">Memuat offers...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="offers" className="py-16 px-4">
        <div className="container">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">Gagal Memuat Offers</h3>
            <p className="text-muted-foreground">Terjadi kesalahan saat memuat data. Silakan coba lagi.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="offers" className="py-16 px-4 bg-background">
      <div className="container">
        {/* Section Header */}
        <div className="mb-10 text-center">
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">
            Offers <span className="text-gradient-money">Tersedia</span>
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Pilih offer yang sesuai dengan perangkatmu dan mulai hasilkan uang sekarang
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setFilter("all")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
              filter === "all"
                ? "bg-gradient-money text-primary-foreground shadow-glow"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            <Globe className="h-4 w-4" />
            Semua
          </button>
          <button
            onClick={() => setFilter("android")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
              filter === "android"
                ? "bg-gradient-money text-primary-foreground shadow-glow"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            <Smartphone className="h-4 w-4" />
            Android
          </button>
          <button
            onClick={() => setFilter("iphone")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
              filter === "iphone"
                ? "bg-gradient-money text-primary-foreground shadow-glow"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            <Smartphone className="h-4 w-4" />
            iPhone
          </button>
        </div>

        {/* Offers Count */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Menampilkan <span className="font-semibold text-foreground">{filteredOffers.length}</span> offers
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Filter className="h-4 w-4" />
            <span>Urutkan: Terbaru</span>
          </div>
        </div>

        {/* Offers Grid */}
        {filteredOffers.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredOffers.map((offer, index) => (
              <OfferCard key={offer.offerid} offer={offer} index={index} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Filter className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">Tidak Ada Offers</h3>
            <p className="text-muted-foreground">Tidak ada offers yang sesuai dengan filter yang dipilih.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default OffersGrid;
