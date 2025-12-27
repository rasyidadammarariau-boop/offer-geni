import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import OffersGrid from "@/components/OffersGrid";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <OffersGrid />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
