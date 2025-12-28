# Debug API Integration

## Masalah: Data dari API tidak muncul, hanya sample data

Jika Anda melihat hanya sample data yang muncul, ikuti langkah-langkah debugging berikut:

## 1. Cek Environment Variable

### Development (Lokal)
```bash
# Pastikan file .env ada dan berisi:
OFFERS_API_TOKEN=your-api-key-here
```

### Production (Supabase)
1. Buka Supabase Dashboard
2. Project Settings → Edge Functions → Secrets
3. Pastikan `OFFERS_API_TOKEN` sudah di-set

## 2. Cek Logs Edge Function

### Di Supabase Dashboard:
1. Buka **Edge Functions** → **get-offers**
2. Klik **Logs** tab
3. Cari log dengan emoji:
   - ✅ = API berhasil
   - ⚠️ = Fallback ke sample data
   - ❌ = Error

### Log yang harus dicari:
```
✅ Successfully fetched offers from API: X offers
```
atau
```
⚠️ Falling back to sample data
❌ API returned error status: 401
```

## 3. Cek Response dari API

Di logs, Anda akan melihat:
- `API Response status: 200` (berhasil) atau `401/403/500` (error)
- `API Response body` - lihat apa yang dikembalikan API
- `Parsed API response` - struktur data yang diterima

## 4. Kemungkinan Masalah

### A. API Token Salah
**Gejala**: Status 401 Unauthorized
**Solusi**: 
- Pastikan token benar di `.env` atau Supabase Secrets
- Cek apakah token masih valid

### B. Format Request Salah
**Gejala**: Status 400 Bad Request
**Solusi**:
- Cek di logs: `Calling API:` - pastikan URL dan params benar
- Pastikan `ip` dan `user_agent` dikirim

### C. API Mengembalikan Error
**Gejala**: Status 200 tapi `success: false` atau `error` di response
**Solusi**:
- Lihat `error` message di response
- Cek apakah IP atau user_agent valid

### D. Response Format Berbeda
**Gejala**: Status 200 tapi tidak ada `offers` array
**Solusi**:
- Cek struktur response di logs
- Mungkin API mengembalikan format berbeda dari yang diharapkan

## 5. Test API Langsung

Untuk memastikan API bekerja, test dengan curl:

```bash
curl -X GET "https://petflix21.blogspot.com/api/v2?ip=127.0.0.1&user_agent=Test" \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json"
```

## 6. Force Debug Mode

Untuk melihat lebih detail, tambahkan di Edge Function:

```typescript
console.log('Full API URL:', apiUrl);
console.log('Request headers:', {
  Authorization: `Bearer ${apiToken.substring(0, 10)}...`,
});
```

## 7. Checklist

- [ ] `OFFERS_API_TOKEN` sudah di-set di `.env` atau Supabase Secrets
- [ ] Token valid dan tidak expired
- [ ] IP dan user_agent dikirim dengan benar
- [ ] Cek logs di Supabase Dashboard
- [ ] API endpoint benar: `https://petflix21.blogspot.com/api/v2`
- [ ] Response dari API memiliki format yang benar

## 8. Solusi Sementara

Jika API tidak bisa digunakan, sample data akan otomatis digunakan. Untuk production, pastikan API token dan konfigurasi sudah benar.

## 9. Contact Support

Jika masih bermasalah setelah semua langkah di atas:
1. Screenshot logs dari Supabase Dashboard
2. Screenshot response dari API (jika ada)
3. Cek apakah API key masih aktif

