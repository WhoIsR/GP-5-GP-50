# GP-5 / GP-50 Editor — Static Rebuild

Rebuild statis (HTML/CSS/JS) dari situs editor **Valeton GP-5 / GP-50** di `https://rvalladares.com/gp5/gpeditor/`, dibuat lewat proses clean-room rebuild. Situs di-*generate* dengan Node.js memakai Bootstrap 5.3.8 + stylesheet & skrip sendiri.

Berisi 5 halaman:

| Halaman | URL lokal |
|---|---|
| GP-5 / GP-50 Editor (Bluetooth) | `/` atau `/gp5/gpeditor/` |
| USB Editor | `/gp5/gpeditor/usb.html` |
| Scenes | `/gp5/gpscenes/` |
| Scenes Bluetooth | `/gp5/gpscenes/bt.html` |
| Preset Converter | `/gp5/gp5converter/` |

## Struktur repo

```
build.mjs          skrip build (Node, tanpa bundler)
package.json       dependensi: bootstrap 5.3.8
src/
  pages/           markup halaman hasil capture (editor, usb, scenes, scenes_bt, converter, meta.json)
  editor.css/.js   gaya & perilaku editor
  scenes.css       tambahan gaya untuk halaman scenes
  converter.css/.js gaya & perilaku halaman converter
dist/              hasil build siap pakai (sudah di-commit, bisa langsung di-serve / deploy)
```

## Prasyarat

- [Node.js](https://nodejs.org) 18 atau lebih baru (termasuk npm)

## Instalasi & build

```bash
npm install
npm run build
```

Build menghasilkan folder `dist/` (folder lama dihapus lalu ditulis ulang).

## Cara menjalankan

Situs ini wajib dibuka lewat web server (bukan `file://`), karena navigasi antar halaman memakai path.

```bash
npx serve dist
# atau
python -m http.server 8000 -d dist
```

Lalu buka `http://localhost:3000/` (atau `http://localhost:8000/`). Untuk halaman lain, lihat tabel URL di atas.

`dist/` sudah di-commit, jadi kalau hanya mau menjalankan tanpa build: langsung serve folder `dist/` dengan perintah di atas.

## Deploy

Folder `dist/` adalah situs statis biasa — bisa ditaruh di GitHub Pages, Netlify, Vercel, Cloudflare Pages, atau web server apa pun (Nginx/Apache). Tidak butuh server-side.

## Catatan & keterbatasan

Ini situs statis, bukan aplikasi yang tersambung ke pedal:

- Koneksi **Web Bluetooth / Web MIDI** ke pedal GP-5/GP-50, pembacaan/menulis patch, dan konversi preset **tidak benar-benar dijalankan** — UI-nya saja (mode live, slider, readout, prompt connect, file picker).
- Halaman **Preset Converter** hanya versi sederhana: membaca nama file/preset lalu mengganti tag model, bukan konversi biner penuh seperti aslinya.
- Form dan tautan tidak tersambung ke layanan apa pun.
- Gambar/ikon memakai placeholder; aset gambar asli tidak disalin.
- Tampilan sudah dicek terhadap situs asli di lebar 1440 / 768 / 390 px (kecocokan ~98%).

## Asal

Dibuat ulang berdasarkan tampilan dan perilaku `https://rvalladares.com/gp5/gpeditor/` beserta halaman-halaman turunannya.
