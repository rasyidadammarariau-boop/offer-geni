# API Integration Guide

## Overview

Edge Function `get-offers` telah diupdate untuk mengikuti format API yang sama dengan contoh PHP. API memerlukan parameter **wajib**:
- `ip` - IP address client (REQUIRED)
- `user_agent` - User agent browser client (REQUIRED)

## Implementasi

### Edge Function (`supabase/functions/get-offers/index.ts`)

Edge Function akan:
1. Extract IP dari request headers (prioritas):
   - `x-forwarded-for` (untuk proxy/load balancer)
   - `x-real-ip`
   - `cf-connecting-ip` (Cloudflare)
   - `x-client-ip`
   - Fallback: `127.0.0.1`

2. Extract User Agent dari:
   - Request body (jika dikirim dari client)
   - Headers: `user-agent` atau `x-user-agent`
   - Fallback: Default user agent string

3. Build query parameters untuk API:
   ```typescript
   const apiParams = new URLSearchParams({
     ip: clientIp,
     user_agent: userAgent,
     // Optional: ctype, max, etc.
   });
   ```

4. Call API dengan format:
   ```
   GET https://petflix21.blogspot.com/api/v2?ip=CLIENT_IP&user_agent=USER_AGENT
   Headers: Authorization: Bearer {API_TOKEN}
   ```

### Client Hook (`src/hooks/useOffers.ts`)

Hook mengirim `user_agent` dari client menggunakan `navigator.userAgent`:
```typescript
body: {
  user_agent: navigator.userAgent,
}
```

## Parameter Optional

API juga mendukung parameter optional:
- `ctype` - Content type filter
- `max` - Maximum number of offers

Dapat dikirim melalui:
- Query parameters: `?ctype=mobile&max=10`
- Request body: `{ ctype: 'mobile', max: 10 }`

## Contoh Penggunaan

### Dari Client (Automatic)
```typescript
const { data } = useOffers();
// IP dan user_agent otomatis dikirim
```

### Manual Call dengan Optional Params
```typescript
const { data, error } = await supabase.functions.invoke("get-offers", {
  method: "POST",
  body: {
    user_agent: navigator.userAgent,
    ctype: "mobile",
    max: 20,
  },
});
```

## Environment Variables

### Development (Lokal)

Untuk development lokal dengan Supabase CLI:

1. Buat file `.env.local` di root project:
   ```bash
   OFFERS_API_TOKEN=your-api-key-here
   ```

2. Atau gunakan file `.env`:
   ```bash
   OFFERS_API_TOKEN=your-api-key-here
   ```

3. Supabase CLI akan otomatis membaca dari `.env.local` atau `.env` saat menjalankan Edge Functions lokal.

4. **PENTING**: Pastikan `.env` dan `.env.local` sudah ada di `.gitignore` (sudah termasuk).

### Production (Supabase Cloud)

Untuk production, set `OFFERS_API_TOKEN` sebagai secret di Supabase Dashboard:

1. Buka Supabase Dashboard
2. Go to **Project Settings** → **Edge Functions** → **Secrets**
3. Klik **Add new secret**
4. Name: `OFFERS_API_TOKEN`
5. Value: Masukkan API key Anda
6. Klik **Save**

**Catatan**: 
- Untuk development lokal, gunakan `.env` atau `.env.local`
- Untuk production, gunakan Supabase Dashboard Secrets
- Jangan commit file `.env` ke git (sudah di-ignore)

## Testing

Untuk test API integration:
1. Pastikan `OFFERS_API_TOKEN` sudah di-set
2. Check logs di Supabase Dashboard untuk melihat:
   - IP yang digunakan
   - User agent yang dikirim
   - Response dari API

## Troubleshooting

### IP tidak terdeteksi
- Edge Function akan menggunakan IP dari headers
- Jika masih `127.0.0.1`, kemungkinan request melalui proxy
- Cek headers `x-forwarded-for` atau `x-real-ip`

### User Agent tidak terdeteksi
- Pastikan client mengirim `navigator.userAgent`
- Cek di browser console: `navigator.userAgent`
- Edge Function akan fallback ke default jika tidak ditemukan

### API Error
- Pastikan `OFFERS_API_TOKEN` valid
- Cek format request sesuai dokumentasi API
- Lihat error di Supabase Function logs

