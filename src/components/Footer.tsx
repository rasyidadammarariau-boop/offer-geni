import { Coins, Mail, Shield, Zap } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card py-12 px-4">
      <div className="container">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-money">
                <Coins className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">EarnHub</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Platform penghasil uang terpercaya. Selesaikan offer, dapatkan pembayaran.
            </p>
          </div>

          {/* Features */}
          <div>
            <h4 className="mb-4 font-semibold text-foreground">Keunggulan</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Pembayaran Instan
              </li>
              <li className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                100% Aman & Terpercaya
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                Support 24/7
              </li>
            </ul>
          </div>

          {/* Disclaimer */}
          <div>
            <h4 className="mb-4 font-semibold text-foreground">Disclaimer</h4>
            <p className="text-sm text-muted-foreground">
              Hasil dapat bervariasi. Pendapatan tergantung pada jumlah offer yang diselesaikan dan lokasi geografis Anda.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} EarnHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
