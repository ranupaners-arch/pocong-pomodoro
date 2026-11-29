# Riset: sistem serupa dan arah pembeda

Tujuan: memastikan Pocong Pomodoro punya alasan untuk ada, bukan sekadar timer gelap dengan hantu di sudut. Dokumen ini merangkum apa yang sudah ada, apa yang kita pelajari, dan keputusan yang diambil. Isi sumber diparafrase.

## 1. Aplikasi serupa

### Forest (konsekuensi saat meninggalkan aplikasi)
Pengguna menanam pohon virtual dan memasang timer. Jika aplikasi ditinggalkan sebelum waktu habis, pohon mati. Sesi yang berhasil menumpuk menjadi hutan sebagai riwayat fokus. Sumber: [Wikipedia: Forest](https://en.wikipedia.org/wiki/Forest_(application)), [CNET](https://www.cnet.com/tech/services-and-software/this-timer-app-is-the-answer-to-your-focus-woes/), [Trophy: studi kasus gamifikasi](https://trophy.so/blog/forest-gamification-case-study).

Pelajaran:
- Konsekuensi yang terlihat membuat pengguna menahan diri. Ini inti yang juga kita pakai.
- Forest bersifat **biner**: pergi sekejap pun pohon mati. Kita lebih lunak: pocong mendekat bertahap dan bisa mundur. Ini pembeda yang nyata, jadi harus dijaga dan dibuat terasa.
- Riwayat sebagai pemandangan (hutan) lebih berkesan daripada dua angka. Kita baru punya dua angka.

### Teknik Pomodoro asli (Francesco Cirillo)
Aturan asli: tentukan satu tugas, pasang timer 25 menit, kerjakan, istirahat pendek, dan setelah empat pomodoro ambil istirahat panjang. Satu pomodoro tidak bisa dibagi. Jika terinterupsi, aktivitas lain dicatat dan ditunda, atau pomodoro dibatalkan. Sumber: [Wikipedia: Pomodoro Technique](https://en.wikipedia.org/wiki/Pomodoro_Technique), [Rock: ringkasan aturan](https://www.rock.so/blog/pomodoro-technique), [Pomotastic: jenis interupsi](https://pomotastic.com/blog/how-to-handle-pomodoro-interruptions).

Pelajaran:
- Teknik asli dimulai dengan **menentukan satu tugas**. Aplikasi kita belum punya langkah ini, padahal ini bagian yang membuat Pomodoro bekerja.
- Cirillo membedakan interupsi **dari diri sendiri** dan **dari luar**. Kita bisa mencatat alasan saat pengguna kembali.
- Istirahat panjang di sumber berkisar 15 sampai 30 menit. Default 15 menit kita sah.

### Apakah 25 menit itu sakral?
Tidak. Ada ringkasan yang menyebut angka 25 menit bukan hasil penelitian, dan dua uji acak dari lab yang sama memberi hasil berbeda tentang manfaatnya ([asksia.ai](https://www.asksia.ai/blog/pomodoro-study-method)). Sumber lain menyatakan istirahat terencana mungkin mengurangi kelelahan, tetapi bukti tidak menunjukkan 25/5 ideal untuk semua orang ([editorialge](https://editorialge.com/pomodoro-technique/)). Ada juga studi yang membandingkan istirahat ala Pomodoro dengan istirahat yang diatur sendiri ([PubMed](https://pubmed.ncbi.nlm.nih.gov/36859717/)).

Pelajaran: durasi yang bisa diubah itu benar. Beberapa preset (misalnya 25/5 dan 50/10) lebih jujur daripada satu angka tetap, dan kita tidak boleh mengklaim 25 menit "terbukti".

## 2. Folklor pocong

Jenazah dikafani dengan kain putih yang diikat di kepala, di sekitar leher atau tengah badan, dan di bawah kaki. Menurut kepercayaan, ikatan harus dilepas saat jenazah dimakamkan. Jika tidak, arwah terperangkap dan menjadi pocong. Melepas ikatan membebaskan arwah. Sumber: [Wikipedia: Pocong](https://en.wikipedia.org/wiki/Pocong), [Wikiwand](https://www.wikiwand.com/en/Pocong), [Beast and Myth](https://www.beastandmyth.com/bestiary/pocong), [Vocal: Pocong ghost story](https://vocal.media/horror/pocong-ghost-story).

Catatan: sumber berbeda soal letak ikatan ketiga (leher atau tengah badan) dan soal batas 40 hari. Detail 40 hari hanya muncul di sumber komunitas, jadi tidak kita pakai sebagai fakta.

Pelajaran yang bisa dipakai:
- Karena kakinya terikat, pocong **melompat**, tidak meluncur. Gerak kita sekarang meluncur halus dengan hop berulang. Itu generik dan tidak setia pada cerita.
- Cerita punya **ikatan yang bisa dilepas**. Ini sambungan alami ke siklus Pomodoro: fokus yang berhasil melepas ikatan, dan setelah rangkaian selesai pocong dibebaskan. Cocok dengan istirahat panjang.

## 3. Apa yang terasa generik di versi sekarang

Penilaian jujur terhadap build yang ada:
- Tata letak kartu gelap dengan aksen emas adalah resep umum. Tidak ada motif Indonesia di antarmuka selain nama dan gambar pocong.
- Teks status bersifat boilerplate ("Siap fokus? Tekan Mulai.").
- Pocong meluncur halus. Tidak mencerminkan folklor.
- Tidak ada langkah niat (menentukan tugas), padahal itu inti teknik aslinya.
- Riwayat hanya dua angka.
- Font memakai font sistem.

## 4. Keputusan

| # | Perubahan | Alasan | Status |
| --- | --- | --- | --- |
| 1 | Pocong bergerak dengan **lompatan** terpisah (jeda di antara lompatan), bukan meluncur | Setia pada folklor, dan membedakan dari timer lain | Dikerjakan |
| 2 | Langkah **niat**: satu kolom opsional "apa yang kamu kerjakan?" sebelum mulai, ditampilkan selama sesi | Mengikuti teknik asli. Tetap bisa mulai dengan satu klik | Usulan |
| 3 | **Tali pocong** sebagai pelacak siklus: tiga ikatan terlepas oleh tiga fokus berhasil, fokus keempat membebaskan kain dan membuka istirahat panjang. Sesi terganggu tidak melepas ikatan | Mengganti angka datar dengan cerita yang bisa dilihat, dan menyambung ke aturan 4 fokus | Usulan |
| 4 | Catatan interupsi saat kembali: dua tombol kecil (dari diri sendiri, dari luar) | Mengikuti pembedaan interupsi Cirillo. Opsional dan bisa dilewati | Usulan |
| 5 | Preset durasi 25/5/15 dan 50/10/20, tanpa klaim ilmiah | Bukti tidak mendukung satu angka | Usulan |
| 6 | Identitas visual: motif batik atau tekstur kain kafan, kamboja, dan font self-host berlisensi OFL, menggantikan kartu gelap dengan aksen emas | Terlihat dirancang, bukan dihasilkan otomatis | Usulan, perlu keputusan arah |
| 7 | Tulis ulang teks UI dengan satu suara yang konsisten dan spesifik | Menghapus boilerplate | Usulan |

Hal yang sengaja **tidak** diubah: gradasi pendekatan dan kemampuan pocong mundur (pembeda dari Forest), jump-scare singkat tanpa gore, dan sifat statis tanpa backend.
