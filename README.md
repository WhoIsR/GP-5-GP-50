# GP-5 / GP-50 Web Editor — Full Functional

Editor web untuk pedal **Valeton GP-5 / GP-50**: konek ke pedal lewat **Web Bluetooth (BLE)** atau **Web MIDI (USB)**, baca & tulis patch, edit semua parameter efek, ubah urutan blok, global settings, CTL/footswitch, tempo/tap, halaman Scenes, dan konversi preset GP-5 ↔ GP-50 — semua jalan di browser, tanpa backend.

**Live:** https://whoisr.github.io/GP-5-GP-50/

> Kode aplikasi berasal dari editor web publik `https://rvalladares.com/gp5/gpeditor/` (unofficial, tidak berafiliasi dengan Valeton). Kredit untuk pembuat aslinya; repo ini cuma kemasan + build static-nya.

## Halaman

| Halaman | URL lokal | Koneksi |
|---|---|---|
| GP-5 / GP-50 Editor | `/` atau `/gp5/gpeditor/` | Web Bluetooth |
| USB Editor | `/gp5/gpeditor/usb.html` | Web MIDI |
| Scenes (USB) | `/gp5/gpscenes/` | Web MIDI |
| Scenes (Bluetooth) | `/gp5/gpscenes/bt.html` | Web Bluetooth |
| Preset Converter | `/gp5/gp5converter/` | Offline (file .prst) |

## Struktur repo

```
build.mjs          skrip build (Node)
src/
  pages/           HTML hasil capture (editor, usb, scenes, scenes_bt, converter, meta.json)
  editor.js        aplikasi editor (BLE) — dari situs asli
  scenes.js        aplikasi scenes USB
  scenes_bt.js     aplikasi scenes Bluetooth
  converter.js     aplikasi converter preset
  *.css            stylesheet
dist/              hasil build siap pakai (sudah di-commit)
```

## Prasyarat

- Node.js 18+ (hanya kalau mau build ulang)
- Browser: **Chrome / Edge** (desktop atau Android) untuk Web Bluetooth & Web MIDI. Di iPhone/iPad pakai browser **Bluefy** untuk Bluetooth.
- Pedal GP-5 / GP-50 menyala. Tutup Valeton Suite / app lain yang pakai pedal (hanya satu koneksi).
- Web Bluetooth butuh **HTTPS** atau `localhost` — hosting di Vercel/Netlify/Cloudflare Pages/GitHub Pages sudah HTTPS.

## Instalasi & build

```bash
npm install
npm run build
```

Build menghasilkan `dist/` (sudah ikut di-commit; langkah ini opsional kalau cuma mau menjalankan).

## Cara menjalankan

Situs harus dibuka lewat web server (bukan `file://`), karena navigasi pakai path dan Web Bluetooth butuh origin yang valid.

```bash
npx serve dist
# atau
python -m http.server 8000 -d dist
```

Buka `http://localhost:3000/`. Terus pencet **Connect** → pilih pedal GP-5/GP-50 → semua parameter kebaca dari pedal.

Alur singkat:
1. **Connect** → pilih perangkat pedal (Bluetooth) atau izinkan MIDI (USB). Model GP-5/GP-50 terdeteksi otomatis.
2. Edit slider / pilih efek / aktif-matikan blok → perubahan langsung dikirim ke pedal.
3. **Save** menulis patch + nama ke pedal; panah patch buat pindah preset.
4. **Converter** (`/gp5/gp5converter/`): pilih file `.prst` GP-5/GP-50 → convert → download.

## Deploy (otomatis)

Setiap push ke branch `main` → GitHub Actions (`.github/workflows/pages.yml`) otomatis `npm ci` + `npm run build` lalu deploy isi `dist/` ke GitHub Pages.

Live: https://whoisr.github.io/GP-5-GP-50/

Manual lokal kalau perlu: `npm run build` lalu copy `dist/` ke branch `gh-pages`.

## Catatan

- Tanpa pedal, UI tetap kebuka tapi kontrol terkunci sampai Connect sukses.
- Semua pemrosesan (BLE/MIDI, konversi preset) terjadi di browser; tidak ada server/data yang dikirim keluar.
- Ini aplikasi unofficial, bukan produk Valeton.
