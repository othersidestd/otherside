---
name: shorts-sfx-text
description: Tambah sound effect dan animasi teks yang berpasangan ke video Shorts/Reels/TikTok vertikal, plus review naskah/video pakai 40 skill kreator. Pakai saat user minta "kasih SFX", "tambah sound effect", "animasi teks", "teks muncul", "bikin lebih hidup/engaging", "polish video", "review naskah/konten", atau mengirim video mentah untuk dipoles.
---

# Shorts: SFX + Animasi Teks

Alat di repo ini:
- `tools/shorts_fx/sfx.py`: membuat library SFX bebas hak cipta ke `assets/sfx/` (jalankan sekali kalau folder belum ada).
- `tools/shorts_fx/render.py cues.json`: memasang teks animasi dan SFX ke video. Contoh: `examples/demo_cues.json`.
- Kinocut MCP (`video_info`, `video_trim`, `audio_ops`, dst.) untuk potong, gabung, normalisasi, dan QC.

## Alur

1. `video_info` di video sumber. Tonton frame kunci (`video_extract_frame`) dan pahami naskah/VO-nya.
2. Tandai momen: hook (0–3 detik), tiap poin/daftar, angka penting, reveal, transisi, CTA.
3. Tulis `cues.json` (aturan di bawah), lalu render.
4. QC: dengarkan level (SFX di bawah suara VO; puncak ≤ −1 dBTP), cek frame teks tidak tertutup UI aplikasi (hindari 12% atas dan 20% bawah layar), lalu minta user review sebelum publish.

## 10 SFX wajib: kapan dipakai

| SFX (`name`) | Momen | Gain awal |
|---|---|---|
| `counting` | hitung mundur, angka/daftar naik | −12 dB |
| `glitch` | error, salah, "plot twist", potongan kasar | −12 dB |
| `soft_whoosh` | hembusan udara samar untuk transisi di bawah VO (pilihan utama), mulai ~0,7 detik sebelum potongan | −10 dB (pilihan user: −32 tidak terdengar; tetap ikut ducking VO dan plafon SFX) |
| `whoosh` | transisi keras tanpa VO (montase, musik saja) | −14 dB |
| `metallic_riser` | build-up 1–2 detik sebelum reveal | −14 dB, selesai tepat di reveal |
| `low_hit` | kata kunci/angka besar mendarat, sesudah riser | −9 dB |
| `camera_flash` | reveal gambar/screenshot, "lihat ini" | −12 dB |
| `flash_shutter` | foto/bukti/before-after | −12 dB |
| `page_flip` | poin berikutnya, item daftar baru | −10 dB |
| `shine` | hal bagus, uang, hasil akhir, highlight | −14 dB |
| `pop` | stiker/emoji/label kecil muncul | −10 dB |

Aturan: maksimal 1 SFX per ~1,5 detik, karena terlalu ramai bikin capek. Kombinasi kuat: `metallic_riser` lalu `low_hit` tepat di kata kunci. SFX diletakkan di frame tempat visualnya berubah, bukan sebelum.

## Animasi teks dan suara pasangannya

| `anim` | Suara otomatis | Cocok untuk |
|---|---|---|
| `typewriter` | `typing` | kutipan, prompt, "aku ketik…", judul tenang |
| `squeeze` | `stretch` | kata pendek bertenaga (1–2 kata, `size` 0.12–0.15) |
| `scramble` | `data_beeps` | data, angka, kode, hal teknis/"rahasia" |
| `flicker` | `glitch` | error, peringatan, twist |
| `pop` | `pop` | label, CTA, stiker |

Matikan suara pasangan dengan `"sfx": false` kalau momen itu sudah punya SFX lain.

## Format cues.json

```json
{"input": "raw.mp4", "output": "final.mp4",
 "texts": [{"t": 0.3, "dur": 2.5, "text": "3 KESALAHAN", "anim": "squeeze", "y": 0.3, "size": 0.12}],
 "sfx":   [{"t": 0.0, "name": "whoosh", "gain_db": -12}]}
```
`t`/`dur` dalam detik, `y` = posisi tengah teks (0 atas sampai 1 bawah), `size` = tinggi huruf relatif lebar video. Path relatif terhadap lokasi file JSON.

## Review konten: 40 skill kreator

Saat user minta review naskah atau video, nilai dengan daftar di [references/creator-skills.md](references/creator-skills.md). Laporkan hanya 3 perbaikan dengan dampak terbesar, beserta timecode/kalimatnya, bukan semua 40.
