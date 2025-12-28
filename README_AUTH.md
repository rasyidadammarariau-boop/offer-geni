# Setup Authentication & Dashboard

## Database Setup

1. **Jalankan Migration SQL**

   Buka Supabase Dashboard dan jalankan SQL migration yang ada di:
   ```
   supabase/migrations/create_user_offers_table.sql
   ```

   Atau jalankan SQL berikut di SQL Editor di Supabase:

   ```sql
   -- Create user_offers table to track user's offers
   CREATE TABLE IF NOT EXISTS public.user_offers (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
     offer_id INTEGER NOT NULL,
     status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rejected')),
     payout DECIMAL(10, 2) NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
     UNIQUE(user_id, offer_id)
   );

   -- Create indexes
   CREATE INDEX IF NOT EXISTS idx_user_offers_user_id ON public.user_offers(user_id);
   CREATE INDEX IF NOT EXISTS idx_user_offers_status ON public.user_offers(status);
   CREATE INDEX IF NOT EXISTS idx_user_offers_created_at ON public.user_offers(created_at DESC);

   -- Enable RLS
   ALTER TABLE public.user_offers ENABLE ROW LEVEL SECURITY;

   -- Create policies
   CREATE POLICY "Users can view their own offers"
     ON public.user_offers FOR SELECT
     USING (auth.uid() = user_id);

   CREATE POLICY "Users can insert their own offers"
     ON public.user_offers FOR INSERT
     WITH CHECK (auth.uid() = user_id);

   CREATE POLICY "Users can update their own offers"
     ON public.user_offers FOR UPDATE
     USING (auth.uid() = user_id)
     WITH CHECK (auth.uid() = user_id);

   -- Create trigger function
   CREATE OR REPLACE FUNCTION update_updated_at_column()
   RETURNS TRIGGER AS $$
   BEGIN
     NEW.updated_at = timezone('utc'::text, now());
     RETURN NEW;
   END;
   $$ language 'plpgsql';

   -- Create trigger
   CREATE TRIGGER update_user_offers_updated_at
     BEFORE UPDATE ON public.user_offers
     FOR EACH ROW
     EXECUTE FUNCTION update_updated_at_column();
   ```

2. **Update Types (Optional)**

   Jika menggunakan Supabase CLI, jalankan:
   ```bash
   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/integrations/supabase/types.ts
   ```

   Atau types sudah diupdate manual di `src/integrations/supabase/types.ts`.

## Fitur yang Tersedia

### Authentication
- ✅ Login dengan email & password
- ✅ Register akun baru
- ✅ Logout
- ✅ Protected routes untuk dashboard

### Dashboard
- ✅ Total penghasilan dari offers yang selesai
- ✅ Jumlah offers yang selesai
- ✅ Jumlah offers dalam proses
- ✅ Total offers yang dikerjakan
- ✅ Riwayat semua offers dengan status

### Offer Tracking
- ✅ Otomatis track offer ketika user klik link offer
- ✅ Status: pending, completed, rejected
- ✅ Update status offer

## Cara Menggunakan

1. **Daftar Akun Baru**
   - Klik "Daftar" di navbar
   - Isi email dan password
   - Setelah berhasil, login dengan akun tersebut

2. **Akses Dashboard**
   - Setelah login, klik "Dashboard" di navbar
   - Atau akses langsung ke `/dashboard`

3. **Track Offers**
   - Klik tombol "Dapatkan $X" pada offer card
   - Offer akan otomatis ditambahkan ke dashboard dengan status "pending"
   - Update status di dashboard jika diperlukan

## Routes

- `/` - Halaman utama dengan offers
- `/login` - Halaman login
- `/register` - Halaman registrasi
- `/dashboard` - Dashboard (protected, requires login)

