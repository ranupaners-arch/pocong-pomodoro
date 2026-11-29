# PRD: Pocong Pomodoro

| | |
| --- | --- |
| Versi | 1.0 (draft untuk persetujuan owner) |
| Pemilik | Ranupane Rimba Argana |
| Target | Kiroween 2026, kategori Costume Contest (juga Best Student Project: Costume Contest) |
| Deadline submisi | 4 Des 2026, 14.00 PT / 5 Des 2026, 05.00 WIB (verifikasi ulang di Devpost) |
| Dokumen turunan | `.kiro/specs/pocong-pomodoro/{requirements,design,tasks}.md` |

PRD ini menjelaskan **apa dan kenapa**, alur end-to-end, dan pilihan teknologi. Perilaku yang wajib diuji tetap ditulis dalam EARS di `requirements.md`. Bagian 15 mencatat keputusan baru yang belum ada di spec dan perlu disetujui sebelum spec diperbarui.

---

## 1. Ringkasan

Pocong Pomodoro adalah timer Pomodoro statis (client-side) bertema hantu pocong dari folklor Indonesia. Selama sesi **fokus**, meninggalkan tab atau window membuat pocong perlahan mendekat. Kembali tepat waktu membuatnya mundur. Jika pocong sampai, muncul jump-scare singkat dan bersuara pendek, lalu sesi fokus itu ditandai **terganggu** (disturbed).

Kostum (tema) adalah daya tarik utama, tetapi timer harus tetap berguna dan terbaca.

## 2. Latar belakang dan masalah

- Pelajar yang belajar lewat browser sering berpindah tab (media sosial, video, chat) tanpa sadar.
- Timer Pomodoro biasa mudah diabaikan karena tidak ada konsekuensi saat fokus pecah.
- Konsekuensi yang terasa, tetapi lucu dan tidak menghukum, lebih mudah diingat dan dibagikan daripada notifikasi biasa.

## 3. Tujuan dan non-tujuan

### Tujuan

1. Pengunjung baru memulai sesi fokus dengan **satu aksi** dan paham alasan pocong bergerak.
2. Juri langsung membaca "folklor Indonesia + timer fokus" dalam beberapa detik pertama.
3. Timer akurat, juga saat tab berada di latar belakang.
4. Aplikasi bisa dipakai di ponsel dan laptop, serta bisa di-host statis.
5. Repo memenuhi syarat Kiroween: dibangun di Kiro, publik, MIT, `/.kiro` ter-commit.

### Non-tujuan (di luar lingkup submisi ini)

- Akun, sinkronisasi, backend, leaderboard, fitur sosial.
- Aplikasi native mobile.
- Memblokir atau menutup tab lain milik pengguna.
- Horor grafis atau mengganggu. Scare harus bergaya (stylized) dan singkat.
- Analitik pihak ketiga.

## 4. Pengguna dan persona

| Persona | Kebutuhan | Implikasi desain |
| --- | --- | --- |
| **Dina, mahasiswa** belajar di laptop, banyak tab terbuka | Fokus 25 menit tanpa tergoda tab lain | Deteksi pindah tab/window andal; hitungan sesi terganggu |
| **Raka, pelajar SMA** memakai ponsel | Timer bisa dipakai satu tangan, layar kecil | Layout mobile-first; kontrol besar; pocong tidak menutup tombol |
| **Juri hackathon** menilai dalam 1 sampai 3 menit | Paham konsep cepat, tampilan kuat | Tema terlihat di first paint; demo scare mudah dipicu |
| **Pengguna sensitif gerak/suara** | Tidak dikagetkan berlebihan | `prefers-reduced-motion`, scare singkat, tanpa kilatan cepat |

## 5. Prinsip produk

1. **Costume first**: pocong dan atmosfer horor Indonesia terlihat dalam detik pertama.
2. **Terbaca di atas segalanya**: digit timer dan label kontras tinggi walau tema gelap.
3. **Playful, bukan kejam**: konsekuensi terasa, tetapi tidak membuat aplikasi tidak bisa dipakai.
4. **Bertahap**: pendekatan pocong lambat, bukan strobo.
5. **Statis dan sederhana**: tanpa backend, tanpa rahasia, dependensi minimal.

## 6. Ruang lingkup fitur

### 6.1 Wajib (in scope)

| ID | Fitur | Requirement spec |
| --- | --- | --- |
| F1 | Timer: fokus / istirahat pendek / istirahat panjang | 2, 3 |
| F2 | Start, pause, resume, reset | 3 |
| F3 | Durasi dapat diubah, tersimpan di browser | 4 |
| F4 | Penghitung sesi: berhasil dan terganggu | 5 |
| F5 | Visual pocong di sudut layar | 6 |
| F6 | Approach saat pergi, retreat saat kembali, hanya saat fokus aktif | 6 |
| F7 | Jump-scare halus + suara pendek saat pocong tiba; sesi ditandai terganggu | 7 |
| F8 | UI gelap, spooky, terbaca, ramah ponsel | 1, 8 |
| F9 | Murni client-side, tanpa akun | 9 |

### 6.2 Nice-to-have (hanya jika waktu cukup, setelah semua F1 sampai F9 lulus QA)

- Judul tab menampilkan sisa waktu dan status (contoh: `24:10 · Fokus`), berguna saat tab di latar.
- Bunyi/indikator akhir sesi selain scare (beep lembut) dengan tombol mute.
- Tombol mute/volume untuk suara scare.
- Mode demo untuk juri (mempercepat approach agar scare terlihat cepat), lihat bagian 15.
- Manifest PWA dasar agar bisa di-install.

## 7. Alur end-to-end

### 7.1 Alur pengguna

1. **Buka URL.** Halaman memuat tema gelap, timer 25:00, pocong diam di sudut. Tidak ada login.
2. **Tekan Start** (satu aksi). Hitung mundur fokus mulai. Audio di-unlock oleh gestur ini.
3. **Tetap di halaman.** Pocong diam di posisi istirahat. Status: "Fokus".
4. **Pergi** (pindah tab, minimize, atau window kehilangan fokus). Pocong mulai mendekat perlahan. Timer terus berjalan.
5. **Kembali sebelum tiba.** Pocong mundur dengan animasi, lebih cepat dari saat mendekat.
6. **Atau tidak kembali: pocong tiba.** Sting visual + suara singkat sekali. Sesi ditandai **terganggu**, hitungan terganggu bertambah, countdown berhenti, kunci hingga pengguna memulai sesi baru atau reset.
7. **Sesi fokus selesai tanpa pocong tiba.** Hitungan berhasil bertambah. Otomatis masuk istirahat: panjang setelah setiap 4 fokus berhasil, selain itu pendek.
8. **Istirahat selesai.** Aplikasi siap untuk fokus berikutnya dan menyatakan istirahat berakhir. Pocong tidak bereaksi terhadap pergi/kembali saat istirahat.
9. **Reset kapan saja.** Sesi kembali ke durasi penuh, pocong kembali ke posisi istirahat, timer tidak aktif.

### 7.2 Diagram status sesi

```text
            Start                 habis (tidak terganggu)
 idle ───────────────► focus ───────────────────────────► break (short/long)
  ▲                    │  ▲                                     │
  │                Pause│  │Resume                          habis│
  │                    ▼  │                                     ▼
  │                  paused                                    idle (siap fokus)
  │                    
  │   pocong tiba (proximity = 1)
  └─────────── focus ─────────► disturbed (terkunci) ── Start/Reset ──► idle/focus
```

### 7.3 Aturan inti

| Aturan | Nilai |
| --- | --- |
| Durasi default | 25 / 5 / 15 menit |
| Istirahat panjang | Setelah 4 fokus **berhasil** sejak istirahat panjang terakhir |
| Sesi terganggu | Tidak menambah hitungan berhasil dan tidak menambah streak istirahat panjang |
| Pocong bergerak | Hanya saat fase = fokus, timer berjalan (bukan pause), dan pengguna "pergi" |
| Definisi "pergi" | `document.hidden === true` **atau** window kehilangan fokus (`blur`) |
| Saat pause | Pocong berhenti mendekat (tidak mundur otomatis kecuali pengguna kembali, lihat 15) |
| Saat scare | Terpicu satu kali per sesi; tidak loop |

### 7.4 Kasus tepi

- **Event ganda**: `visibilitychange` dan `blur` bisa terpicu bersamaan. Status "pergi" dihitung dari satu fungsi gabungan, bukan dari penghitung event.
- **Tab throttled**: sisa waktu dihitung dari `endAt - Date.now()`, bukan dikurangi per tick. Hitung ulang saat tab terlihat lagi.
- **Pocong dihitung saat tab tersembunyi**: `requestAnimationFrame` berhenti saat tab hidden. Proximity dihitung dari timestamp "mulai pergi" dan "kembali", sehingga saat pengguna kembali nilainya benar (dan jika sudah melewati durasi approach, scare diproses saat kembali). Lihat 15 untuk keputusan perilaku ini.
- **Durasi diubah saat sesi berjalan**: berlaku mulai sesi berikutnya (aturan tunggal, tampilkan pesan singkat).
- **localStorage rusak atau penuh**: kembali ke default tanpa crash.
- **Audio diblokir atau gagal**: visual scare dan label terganggu tetap tampil.
- **Reload di tengah sesi**: countdown berjalan boleh reset; durasi dan hitungan tetap dipulihkan.
- **Input durasi tidak valid** (kosong, 0, negatif, bukan angka, terlalu besar): tolak, pertahankan nilai valid terakhir, tampilkan pesan inline.

## 8. Persyaratan fungsional (ringkas)

Rincian EARS ada di `requirements.md` (Requirement 1 sampai 10). Tambahan yang diusulkan PRD ini dicatat di bagian 15.

## 9. Persyaratan non-fungsional

| Area | Target |
| --- | --- |
| Akurasi timer | Selisih tampilan dengan jam dinding kurang dari 1 detik setelah 25 menit, termasuk saat tab di latar |
| Performa | Muatan awal total di bawah ~300 KB (tanpa font besar); animasi 60 fps pada ponsel menengah dengan `transform`/`opacity` saja |
| Aksesibilitas | Kontras teks minimal WCAG AA (4.5:1; angka timer besar minimal 3:1, target AAA); fokus terlihat; semua kontrol dapat dioperasikan dengan keyboard; `prefers-reduced-motion` dihormati |
| Keselamatan visual | Tanpa kilatan lebih dari 3 kali per detik; scare di bawah ~1,5 detik |
| Suara | Dimulai hanya setelah gestur pengguna; volume sedang; tidak ada autoplay |
| Responsif | Dapat dipakai pada lebar 320 px (portrait) sampai desktop |
| Privasi | Tidak ada pelacakan, cookie, atau permintaan jaringan pihak ketiga saat runtime |
| Browser | Chrome, Firefox, Safari, Edge versi evergreen terbaru, plus Safari iOS dan Chrome Android |
| Keamanan | Tidak ada rahasia atau `.env` di repo; tidak memakai `innerHTML` dengan data pengguna |

## 10. Desain pengalaman

### 10.1 Layout (mobile-first)

```text
┌──────────────────────────────┐
│  POCONG POMODORO             │  judul + tagline
│  [Fokus] [Istirahat] [Panjang]│  indikator fase
│                              │
│          24:59               │  digit besar, kontras tinggi
│     "Tetap di halaman..."    │  status teks
│                              │
│   [ Mulai ]  [Reset]         │  kontrol utama (area sentuh ≥ 44 px)
│                              │
│  Berhasil: 3   Terganggu: 1  │
│  ⚙ Pengaturan durasi         │  collapsible
│                         👻   │  pocong di sudut (tidak menutup kontrol)
└──────────────────────────────┘
```

### 10.2 Arah visual

- Palet terbatas: latar hampir hitam kehijauan atau biru malam, aksen putih kain kafan (gading) dan emas tua; merah tua hanya untuk status terganggu.
- Tipografi: font display bergaya spooky **hanya untuk judul**; digit timer dan label memakai font yang sangat terbaca.
- Aksen Indonesia: salam/teks bilingual ("Fokus / Konsentrasi", "Terganggu"), motif kain kafan dan tali pocong, nuansa kuburan/kamboja/malam Jumat. Hindari stereotip yang merendahkan.
- Pocong: ilustrasi SVG orisinal, stylized (bukan gore), mata dan ikatan kepala sebagai fitur pengenal.

### 10.3 Gerak

- Approach: pocong "melompat" kecil berulang (hop) sambil membesar dan bergeser ke arah timer. Bergerak mulus, bukan loncatan teleport.
- Retreat: kembali ke sudut, lebih cepat.
- Scare: pocong memenuhi sebagian layar sekitar 0,6 sampai 1,2 detik, vignette gelap, getaran ringan, lalu mereda ke status terganggu.
- `prefers-reduced-motion: reduce`: ganti hop dan getaran dengan fade/perubahan skala sederhana; scare menjadi kartu teks "Pocong sudah sampai. Sesi terganggu." Status tetap terbaca.

### 10.4 Salinan teks

Satu suara: pocong disebut "dia" setelah diperkenalkan di tagline. Kalimat pendek, konkret, tanpa seruan kosong.

| Konteks | Teks |
| --- | --- |
| Tagline | "Selama kamu fokus, pocong menunggu di sudut. Pergi dari halaman ini, dan dia melompat mendekat." |
| Idle | "Tulis niatmu, lalu tekan Mulai." |
| Fokus aktif | "Dia menunggu di sudut. Tetap di halaman." |
| Pergi | "Kamu pergi. Dia mulai melompat ke arahmu." |
| Kembali | "Kamu kembali. Dia mundur, pelan-pelan." |
| Dijeda | "Dijeda. Dia berhenti melompat, tapi belum pergi." |
| Tiba | "Dia sampai. Sesi ini terganggu." |
| Fokus selesai | "Satu ikatan terlepas. Dia mundur ke sudut, kamu istirahat." |
| Ikatan terakhir | "Ikatan terakhir terlepas. Dia tenang. Istirahatlah lebih lama." |
| Istirahat | "Istirahat. Dia tidak mengikutimu." |
| Istirahat habis | "Istirahat habis. Apa niatmu berikutnya?" |

## 11. Arsitektur dan teknologi

Mengikuti `.kiro/steering/tech.md` dan `structure.md`.

### 11.1 Stack

| Lapisan | Pilihan | Alasan |
| --- | --- | --- |
| Runtime | Browser, aplikasi statis | Tanpa backend, mudah di-host |
| Bahasa | HTML5, CSS3, JavaScript ES modules (vanilla) | Zero dependensi, bundle kecil |
| Build | **Tanpa build** untuk default. Vite opsional jika dibutuhkan | Selaras dengan steering; ES modules butuh server lokal saja |
| State dan penyimpanan | `localStorage` dengan kunci ber-namespace | Cukup untuk durasi dan hitungan |
| Deteksi pergi | Page Visibility API + `window` `blur`/`focus` | Wajib per steering |
| Jam | `Date.now()`/`performance.now()` dengan `endAt` | Akurat saat throttling |
| Animasi | CSS transform/opacity, CSS custom property untuk proximity, SVG | Ringan, mulus; tanpa game engine |
| Suara | Web Audio API (sting sintetis) atau berkas audio kecil | Lihat 11.4 |
| Font | Self-host (berlisensi OFL), `font-display: swap` | Tanpa CDN pihak ketiga, privasi dan offline |
| Hosting | GitHub Pages (path relatif) | Statis, gratis |
| Pengujian | Manual (daftar di `design.md`) + unit test logika murni dengan `node --test` (tanpa dependensi) | Sesuai "prefer zero dependencies" |

### 11.2 Modul

```text
index.html
src/css/   base.css · layout.css · pocong.css · motion.css
src/js/
  main.js         # merangkai UI, timer, pocong, visibility
  timer.js        # state machine murni + endAt (tanpa DOM)
  visibility.js   # sinyal pergi/kembali gabungan
  pocong.js       # proximity 0..1, approach/retreat, scare
  settings.js     # durasi, hitungan, validasi, localStorage
  audio.js        # unlock + sting (opsional, memisahkan concern suara)
src/assets/       # pocong.svg, font/, (audio/)
```

Satu concern per modul. `timer.js`, `settings.js`, dan fungsi proximity dibuat murni (input waktu diinjeksi) agar bisa diuji tanpa browser. `audio.js` ditambahkan di atas daftar `structure.md`; perubahan kecil ini perlu pembaruan `structure.md` (lihat 15).

### 11.3 Model data

```text
settings   (localStorage "pocong-pomodoro.durations")
  { focus: number, shortBreak: number, longBreak: number }   // menit, bilangan bulat 1..180

counts     (localStorage "pocong-pomodoro.counts")
  { successful: number, disturbed: number }

runtime (memori, tidak disimpan)
  phase: 'idle' | 'focus' | 'shortBreak' | 'longBreak'
  status: 'stopped' | 'running' | 'paused' | 'disturbed' | 'completed'
  endAt: number | null          // timestamp ms
  remainingMs: number
  successStreak: number         // fokus berhasil sejak istirahat panjang terakhir
  away: boolean
  proximity: number             // 0..1
  awaySince: number | null
```

Tambahkan `schemaVersion` pada nilai tersimpan agar migrasi mudah, dan validasi bentuk saat dibaca.

### 11.4 Keputusan teknis

- **Proximity**: `approachMs = 30_000` (0 ke 1), `retreatMs = 12_000` (1 ke 0), konstanta bernama di `pocong.js`. Dihitung dari selisih waktu, bukan langkah per frame. Nilai CSS lewat variabel `--proximity`; gerak memakai `transform`.
- **Suara**: default **Web Audio sting sintetis** (tanpa aset, tanpa isu lisensi, ukuran nol). Alternatif: satu berkas `.mp3`/`.ogg` pendek (<50 KB) dengan lisensi jelas. `AudioContext` dibuat/di-resume pada klik Start.
- **Visibility**: `isAway = document.hidden || !document.hasFocus()`, dievaluasi ulang pada `visibilitychange`, `blur`, `focus`. Di ponsel `blur` kurang andal, jadi `visibilitychange` menjadi sinyal utama.
- **Tick UI**: `requestAnimationFrame` saat terlihat, `setInterval` kasar sebagai cadangan; keduanya hanya membaca `endAt`, bukan sumber kebenaran.
- **Path**: semua path aset relatif agar jalan di subpath GitHub Pages.
- **CSP/keamanan**: tanpa inline script; tanpa `innerHTML` dari data pengguna; gunakan `textContent`.

## 12. Metrik keberhasilan

Tanpa analitik, metrik dinilai lewat QA dan demo:

| Metrik | Target |
| --- | --- |
| Waktu ke sesi pertama | 1 klik dari halaman dibuka |
| Pemahaman konsep | Penguji baru menjelaskan mekanisme pocong dalam 30 detik tanpa petunjuk |
| Akurasi timer | Drift < 1 detik per 25 menit (uji dengan tab di latar) |
| Kelulusan QA | Semua item daftar uji manual di `design.md` lulus |
| Aksesibilitas | Lighthouse Accessibility ≥ 95; kontras AA |
| Performa | Lighthouse Performance ≥ 90 di mobile |
| Submisi | Semua item checklist README terpenuhi sebelum deadline |

## 13. Rencana rilis dan milestone

Mengikuti `tasks.md`:

| Milestone | Isi | Task |
| --- | --- | --- |
| M1 Shell | HTML + CSS tema gelap, layout mobile | 1 |
| M2 Timer | State machine, endAt, siklus fokus/istirahat | 2 |
| M3 Persistensi | Durasi, hitungan, validasi | 3 |
| M4 Visibility | Sinyal pergi/kembali | 4 |
| M5 Pocong | Proximity dan animasi | 5 |
| M6 Scare | Tiba, sting, status terganggu | 6 |
| M7 Polish dan deploy | QA manual, README, GitHub Pages, URL publik | 7 |
| M8 Submisi | Video demo YouTube < 3 menit, write-up penggunaan Kiro | n/a |

Rencana demo 3 menit: (1) buka dan mulai, (2) pindah tab dan tunjukkan approach, (3) kembali dan retreat, (4) biarkan tiba untuk scare dan label terganggu, (5) tunjukkan hitungan dan pengaturan, (6) tunjukkan `.kiro` (steering, spec, hooks).

## 14. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Throttling tab di latar membuat timer atau pocong salah | Hasil tidak akurat | `endAt` dan timestamp awaySince; hitung ulang saat terlihat |
| `blur` tidak andal di iOS/Android | Deteksi pergi terlewat | Jadikan `visibilitychange` utama; uji di perangkat nyata |
| `blur` terpicu oleh klik iframe/devtools/dialog | Pocong mendekat tanpa sebab | Uji; pertimbangkan jeda toleransi singkat sebelum approach |
| Autoplay audio diblokir | Scare tanpa suara | Unlock di klik Start; fallback visual dan teks |
| Scare mengganggu atau memicu masalah kesehatan | Reputasi, aksesibilitas | Singkat, tanpa strobo, reduced-motion, tombol mute |
| Font/aset berlisensi tidak jelas | Isu open source | Hanya aset OFL/CC0 atau buatan sendiri; catat di README |
| Sentimen budaya | Dianggap tidak pantas | Gaya playful, tidak merendahkan, tanpa gore |
| Dibangun di luar Kiro | Diskualifikasi | Kerjakan dan catat seluruh proses di Kiro |
| Lingkup melebar | Tidak selesai tepat waktu | Nice-to-have hanya setelah M7 hijau |

## 15. Keputusan terbuka dan usulan (perlu persetujuan owner)

Hal berikut belum ditentukan di spec. Usulan saya ditandai **(usulan)**.

1. **Durasi approach/retreat**: 30 dtk / 12 dtk **(usulan)**. Spec menyarankan 20 sampai 40 dtk.
2. **Jeda toleransi sebelum approach**: 2 detik setelah "pergi" agar blur sesaat (misal klik ke devtools atau notifikasi OS) tidak langsung memicu **(usulan)**. Perlu ditambahkan ke Requirement 6.
3. **Saat sesi di-pause ketika pocong sudah mendekat**: proximity dibekukan lalu retreat saat sesi lanjut dan pengguna ada di halaman **(usulan)**. Spec hanya menyebut "berhenti mendekat".
4. **Setelah terganggu**: fase kembali ke fokus siap mulai (tanpa istirahat otomatis) dan hitungan terganggu bertambah satu kali **(usulan)**.
5. **Pengguna kembali setelah proximity terlanjur 1 saat tab hidden**: scare ditampilkan saat tab terlihat lagi, bukan di latar **(usulan)**, karena sting tidak berguna jika tidak terlihat.
6. **Mode demo untuk juri**: parameter URL `?demo=1` mempercepat approach (misal 5 dtk) dan timer pendek **(usulan, nice-to-have)**. Perlu persetujuan karena menambah permukaan fitur.
7. **Suara**: sting sintetis Web Audio vs berkas audio. **Usulan: sintetis.**
8. **Penambahan `audio.js`** ke `structure.md` **(usulan)**.
9. **Kunci layar (Wake Lock API)** agar layar ponsel tidak mati: di luar lingkup awal. Perlu keputusan jika pengguna ponsel penting.
10. **Bahasa UI**: bilingual dengan dominan Indonesia dan aksen Inggris **(usulan)**, atau sebaliknya.
11. **Nama berkas dan repo**: konsisten kebab-case sesuai `structure.md`.

## 16. Definition of Done

- [ ] Semua requirement 1 sampai 10 di `requirements.md` terpenuhi dan diuji manual.
- [ ] Timer akurat saat tab di latar (uji 25 menit atau durasi pendek yang disetel).
- [ ] Alur: start, pause, resume, reset, selesai, istirahat panjang setelah 4 fokus berhasil.
- [ ] Scare terpicu sekali, tanpa loop; status terganggu terlihat; reduced-motion teruji.
- [ ] Uji di Chrome, Firefox, Safari, Edge, dan minimal satu ponsel iOS atau Android.
- [ ] Tidak ada backend, rahasia, atau permintaan jaringan pihak ketiga.
- [ ] `/.kiro` ter-commit, tidak ada di `.gitignore`; lisensi MIT utuh.
- [ ] Deploy statis dengan URL publik; README diperbarui (perintah run dan URL).
- [ ] Video demo < 3 menit dan write-up penggunaan Kiro siap.

## 17. Lampiran: peta traceability

| Area PRD | Requirement | Task |
| --- | --- | --- |
| Tema dan layout (10) | 1, 8 | 1 |
| Timer dan fase (7.3) | 2, 3 | 2 |
| Durasi dan hitungan | 4, 5, 9.4 | 3 |
| Deteksi pergi | 6.6 | 4 |
| Pocong bergerak | 6, 8.3 | 5 |
| Scare dan terganggu | 7, 5.4 | 6 |
| QA, deploy, repo | 8, 9, 10 | 7 |
