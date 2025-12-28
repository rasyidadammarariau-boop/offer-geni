# Setup Environment Variables

## File .env untuk Development

Buat file `.env` atau `.env.local` di root project dengan isi:

```env
# Supabase Configuration (untuk frontend)
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key

# Offers API Token (untuk Edge Functions)
OFFERS_API_TOKEN=your-api-key-here
```

## Cara Setup

### 1. Copy file contoh
```bash
cp .env.example .env
```

### 2. Edit file .env
Isi dengan nilai yang sesuai:
- `VITE_SUPABASE_URL`: URL project Supabase Anda
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Anon key dari Supabase Dashboard
- `OFFERS_API_TOKEN`: API key dari Offers API

### 3. Untuk Development Lokal

Jika menggunakan Supabase CLI untuk development lokal:
```bash
# Install Supabase CLI jika belum
npm install -g supabase

# Login ke Supabase
supabase login

# Link project
supabase link --project-ref your-project-ref

# Set secret untuk local development
supabase secrets set OFFERS_API_TOKEN=your-api-key-here
```

Atau gunakan file `.env.local` yang akan dibaca otomatis oleh Supabase CLI.

### 4. Untuk Production

Set secret di Supabase Dashboard:
1. Buka Supabase Dashboard
2. Project Settings → Edge Functions → Secrets
3. Add secret: `OFFERS_API_TOKEN`
4. Value: API key Anda

## Catatan Penting

- ✅ File `.env` dan `.env.local` sudah di-ignore di `.gitignore`
- ✅ Jangan commit file `.env` yang berisi API keys
- ✅ Gunakan `.env.example` sebagai template (tanpa nilai sensitif)
- ✅ Untuk production, selalu gunakan Supabase Dashboard Secrets

## Troubleshooting

### Edge Function tidak bisa membaca OFFERS_API_TOKEN

**Development:**
- Pastikan file `.env` atau `.env.local` ada di root project
- Restart Supabase CLI: `supabase functions serve`
- Cek dengan: `supabase secrets list`

**Production:**
- Pastikan secret sudah di-set di Supabase Dashboard
- Cek di: Project Settings → Edge Functions → Secrets
- Redeploy Edge Function setelah set secret

### Vite tidak membaca VITE_SUPABASE_URL

- Pastikan variable dimulai dengan `VITE_` untuk Vite
- Restart dev server setelah mengubah `.env`
- Cek di browser console: `import.meta.env.VITE_SUPABASE_URL`

