# Elitism

Jurnal film pribadi (Vue 3 + Vite). Data tersimpan di localStorage.

```
npm install
npm run dev      # buka alamat yang muncul, biasanya http://localhost:5173
npm run build    # hasil ada di folder dist
```

## Poster otomatis (TMDB)

1. Daftar gratis di https://www.themoviedb.org, lalu buka Settings > API dan minta API key (pilih Developer / penggunaan pribadi).
2. Salin **API Key** (32 karakter).
3. Di folder proyek, buat file bernama `.env` (salin dari `.env.example`) dan isi:
   ```
   VITE_TMDB_KEY=kunci_kamu_di_sini
   ```
4. Hentikan server (Ctrl+C) lalu jalankan `npm run dev` lagi. File `.env` hanya dibaca saat server dimulai.

Setelah itu film dan watchlist yang belum punya poster akan dicari otomatis, dan kolom judul di form menampilkan saran dari TMDB.

Struktur: `src/store.js` (state + aksi), `src/tmdb.js` (API TMDB), `src/utils.js` (helper), `src/components/` (satu file per halaman), `src/style.css` (semua gaya).
