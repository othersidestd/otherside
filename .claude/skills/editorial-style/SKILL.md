---
name: editorial-style
description: Gaya editing utama channel ini, yaitu "arsip editorial": kertas putih keabuan, foto hitam-putih, aksen merah, judul serif besar, headline grotesk tebal dengan blok merah, label mono ala dokumen, polaroid, kartu 3D, dan subtitle karaoke. Pakai untuk SEMUA permintaan edit video naratif/VO (Shorts/Reels/TikTok) kecuali user minta gaya lain, dan saat user bilang "gaya referensi", "style kita", "kayak yang biasa", "bebas utang style".
---

# Gaya Editorial Arsip

Referensi: video "Bebas Utang dari Konten" (40 detik, 9:16). Render: `node tools/editorial/render.mjs project.json` (tambah `--preview` untuk cek cepat 12 fps). Kurang lebih 5 detik render per 1 detik video.

## DNA gaya (jangan dilanggar)

- **Tema**: niche dark psychology/psikologi pakai `"theme": "dark"` di project.json. Latar tinta hitam `#0D0D0D`, teks tulang `#ECEBE6`, merah tetap sama. Polaroid dan kartu putih tetap putih sebagai "cetakan arsip". Ilustrasi cutout untuk tema gelap: siluet abu-abu menengah (bukan hitam), tanpa lapisan grain di area transparan.

- **Palet**: kertas `#EDEDEA` (vignette dan grain halus), tinta `#121212`, merah `#FA381E`. Tidak ada warna lain. Semua foto/video hitam-putih kontras tinggi.
- **Tipografi**:
  - Serif Playfair Display Black untuk judul emosional/masa lalu (cover, "DULU,").
  - Grotesk Archivo Black huruf kapital, tracking rapat, untuk poin/masa kini.
  - Mono JetBrains untuk label kecil (kicker, header, caption).
  - Inter Bold untuk subtitle.
- **Header tetap**: `N°01 — BAB` di kiri dan `SERIES / TAHUN` di kanan, garis tipis, garis merah progres scene.
- **Subtitle karaoke**: kotak putih di bawah, maksimal 4 kata. Kata yang sedang diucapkan merah, yang sudah lewat hitam, yang belum abu-abu. Potongan tidak menyeberang ke scene lain.
- **Aksen merah**: kata kunci di judul (`*kata*`), blok merah di belakang satu baris headline, tag merah miring, stempel serif dilingkari spidol, tanda X coretan.
- **Gerak**:
  - Teks naik dari blur, polaroid jatuh dengan rotasi kecil, kartu 3D flip satu per satu.
  - Kamera push-in pelan 4,5% per scene, kartu dan foto blur melayang di latar.
  - Ganti scene dengan hard cut **tanpa whoosh** (user tidak suka whoosh apa pun).
- **Audio**: VO tetap jelas, tapi SFX HARUS terdengar (user mengeluh SFX tenggelam). Default: semua SFX +6 dB (`sfx_db`), ducking ringan (ratio 2,5) saat VO bicara, plafon −4 dBFS. Target: puncak SFX setara puncak VO. Musik tetap ditekan kuat di bawah VO. **Jangan pakai whoosh/soft_whoosh sama sekali.** SFX otomatis menempel ke elemen yang muncul: `pop` saat judul serif/tag merah/blok merah muncul, `camera_flash` saat polaroid jatuh, `page_flip` tiap kartu, `low_hit` di stempel (−12 sampai −16 dB). Atur lewat `audio.sfx_db` (geser semua SFX, misalnya −4) dan `audio.sfx_ceiling_db`. Master −14 LUFS, puncak −1 dBTP.

## Struktur cerita (seperti referensi)

1. **Cover**: judul serif 2 baris, foto subjek di bawah, stempel penegas ("BUKAN MITOS!").
2. **Dulu/masalah**: scene `serif`, kata-kata masalah bertebaran samar, tag merah satu per satu, properti cutout.
3. **Titik balik dan proses**: beberapa scene `polaroid` (satu kalimat VO per scene, foto arsip berbeda).
4. **Kunci**: scene `cards` ("KUNCINYA / 1 / YAITU— / JAWABAN").
5. **Penutup**: `polaroid` dengan headline penutup dan CTA.

Satu scene untuk satu kalimat VO, sekitar 3–5 detik.

## project.json

```json
{
  "series": "BEBAS UTANG / 2026",
  "output": "final.mp4",
  "audio": {"voice": "vo.mp3", "music": "bed.mp3", "music_db": -18},
  "archive": ["foto1.jpg", "foto2.jpg"],
  "scenes": [ ... ]
}
```
`archive` = foto yang ikut melayang blur di latar. Path relatif ke file JSON. Media boleh .jpg/.png/.mp4.

Tipe scene (semua punya `dur`, `chapter`, `sub`, dan opsional `sub_words: [["kata", detik], ...]` untuk timing persis serta `sfx: [{"t", "name", "gain_db"}]`):

| type | field |
|---|---|
| `cover` | `kicker`, `title: ["BARIS1","BARIS2"]`, `title_size` (px, default 250), `media`, `stamp`, `stamp_at`, `stamp_y` (px) |
| `serif` | `title`, `title_size` (px, default 230), `subtitle` (pakai `*merah*`), `scatter: [kata samar]`, `media` (PNG cutout, menempel ke bawah), `polaroid`, `polaroid_label`, `tags: ["teks" atau {"text", "at"}]` |
| `polaroid` | `lines: [{"k": kicker mono}, {"h": headline}, {"hr": headline blok merah}]` (opsional `at` per baris), `media`, `caption`, `label` |
| `cards` | `cards: [{"style": "black/red/white", "text", "big", "media", "meta", "at"}]`, maksimal 4 kartu. Teks kartu maksimal ~13 karakter; sisanya taruh di `meta`. |

Contoh lengkap: `examples/editorial_project.json`. Contoh nyata dengan timing dari VO dan ilustrasi buatan sendiri: `projects/mum-effect/` (`build.py` + `props.mjs`).

Media bernama `*.color.*` (misalnya `bom.color.png`) tetap berwarna, karena di situ aksen merahnya. Media lain otomatis dibuat hitam-putih.

**Tanpa foto?** Gambar ilustrasi SVG sendiri sesuai isi naskah (siluet, objek simbolik, latar foto gelap dengan spotlight dan grain, aksen merah hanya di 1 elemen), seperti `projects/mum-effect/props.mjs`.

## Alur kerja

1. Minta atau terima: VO (atau naskah), foto/klip subjek, PNG cutout opsional, dan musik.
2. Pecah VO jadi kalimat, satu kalimat untuk satu scene. Pilih tipe scene mengikuti struktur di atas. Tulis headline sebagai ringkasan 1–3 kata dari kalimat itu, bukan salinan VO.
3. Kalau ada VO, jalankan `ffmpeg -af silencedetect=n=-35dB:d=0.18` untuk mencari jeda, cocokkan tiap potongan bicara dengan kalimat/klausa naskah, lalu bagi waktu kata menurut panjangnya (lihat `projects/mum-effect/build.py`). Potong scene di tengah jeda, dan atur `at` tiap elemen ke waktu kata kuncinya diucapkan.
4. Render `--preview`, cek frame (subtitle tidak menutupi wajah atau teks, tidak ada teks terpotong), lalu render final.
5. QC dengan Kinocut (`video_info`, cek loudness), lalu minta user review sebelum upload.

## SFX dan musik dari Artlist (konektor Artlist aktif)

- Cari dengan `search_sfx` / `search_music` (untuk niche psikologi: dark ambient, minimal, 60–80 BPM, instrumental), lalu `download_track` dengan format wav. **Setiap download memotong kuota harian user**, jadi download hanya yang dipakai.
- Simpan di `assets/licensed/` (di-ignore git karena lisensi Artlist melarang distribusi ulang) dengan nama kit: `pop.wav`, `camera_flash.wav`, `page_flip.wav`, `low_hit.wav`, `counting.wav`, `fire_ignite.wav`, dan seterusnya. Renderer memakai file di sana lebih dulu, dan kalau tidak ada, memakai kit sintetis di `assets/sfx/`.
- Normalisasi puncak tiap SFX ke −1 dBFS setelah download, karena level file Artlist berbeda-beda.
- Musik: `audio.music` menunjuk ke file di `assets/licensed/`, `music_db` −20 (otomatis turun di bawah VO, fade in 1 detik dan fade out 2 detik).
- SFX panjang dipotong dengan `"dur"` di entri `sfx` (ada fade out 0,4 detik).
- Host `cms-artifacts.artlist.io` sudah diizinkan di environment cloud "otherside".

## Alur cepat per video (paket .rar berisi VO + naskah)

1. Ekstrak .rar (RAR5) dengan `node-unrar-js` (7z Debian tidak bisa RAR5). Salin VO ke `<workdir>/vo.mp3` dan naskah ke `<workdir>/script.txt`.
2. Buat `projects/<slug>/props.mjs` (ilustrasi, pakai `tools/editorial/props_lib.mjs`) dan `projects/<slug>/build.py` (scene, pakai `tools/editorial/build_lib.py`). Contoh lengkap: `projects/silent-parenting/`, `duck-syndrome/`, `small-minded/`, `never-shrink/`.
   - `Timeline(vo, script)` menghitung timing tiap kata otomatis (DP: potongan bicara dari silencedetect dicocokkan ke tanda baca; selisih ≤0,06 detik dari penyelarasan manual).
   - `cut_before("kata")` = titik potong scene di tengah jeda sebelum kata itu. `at("kata", setelah_detik)` = waktu kata diucapkan, dipakai untuk `at` elemen dan `sfx.t` (detik absolut; `build()` mengubahnya jadi relatif scene).
3. `node props.mjs <workdir>`, `python3 build.py <workdir>`, render `--preview`, cek contact sheet (judul serif ≤ ~8 huruf di 230 px; lebih panjang pakai `title_size`), lalu render final.
