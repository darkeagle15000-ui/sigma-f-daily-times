SIGMA F DAILY TIMES — SIGMA REWARDS BETA
========================================

Paket ini dibuat dari build SIGMA F DAILY TIMES TTS + DAILY QUIZ. Fitur berita,
bookmark, Google Login, pengaturan, TTS, dan teka-teki silang yang lama tetap
ada. Sigma Rewards ditambahkan sebagai halaman baru dan tidak mengganti Worker
GNews yang sudah berjalan.

FITUR YANG SUDAH ADA DI BETA INI
--------------------------------
1. Profil publik memakai nama samaran dan avatar pilihan. Email Google tidak
   dimasukkan ke dokumen profil publik.
2. Tautan profil publik dapat dibagikan. Formatnya menggunakan parameter
   ?profile=UID pada alamat website.
3. XP, level, dan gelar:
   - Level 1: Newcomer
   - Level 5: News Explorer
   - Level 10: Knowledge Seeker
   - Level 25: Sigma Veteran
   - Level 50: Sigma Legend
4. Streak dan total hari aktif memakai tanggal Asia/Jakarta (WIB). Kartu Day Streak tampil di halaman utama dan membuka halaman Day Streak tersendiri berisi statistik serta kalender aktivitas.
5. Sigma Coins beta: saldo awal 25 koin; misi berita memberi 10 koin dan teka-teki silang memberi 20 koin. Saldo tampil pada kartu kecil HOME dan halaman Sigma Coins tersendiri, lengkap dengan daftar hadiah dan riwayat koin. Data disimpan di dokumen privat /users/{uid} bersama progres pengguna.
6. Daily Missions:
   - Membuka berita dari kartu berita lalu kembali setelah minimal 30 detik: 10 XP.
   - Mengunjungi berita berbeda kedua selama minimal 30 detik: 10 XP.
   - Menyelesaikan seluruh jawaban teka-teki silang harian: 20 XP.
   Setiap misi hanya dihitung sekali sesuai batas hari tersebut.
7. Achievement Center dengan lencana permanen, termasuk lencana "SIGMA Founder" khusus akun pendiri.
8. Leaderboard mingguan berdasarkan XP dari profil publik.
9. Rewards Shop berisi 33 item publik: 9 avatar frame, 7 profile title,
   8 tema situs, 5 avatar tambahan, dan 4 bundle premium. Bundle membuka
   seluruh kosmetik yang termasuk di dalam paket. Item dapat dipasang/dilepas.

CATATAN PENTING TENTANG BETA
----------------------------
- Penghitung berita mengukur waktu sejak kartu berita dibuka sampai pengguna
  kembali/halaman tetap aktif. Browser tidak bisa memastikan seseorang benar-
  benar membaca isi artikel di situs penerbit.
- XP, streak, dan leaderboard pada versi ini masih diproses di browser. Data
  dapat dimodifikasi melalui alat pengembang browser. Leaderboard hanya untuk
  permainan santai, bukan kompetisi berhadiah atau penilaian resmi.
- Sigma Coins dan Rewards Shop saat ini masih BETA. Misi berita memberi 10 koin,
  teka-teki silang memberi 20 koin, dan saldo awal adalah 25 koin. Saldo,
  inventaris, dan item terpasang disimpan dalam data privat pengguna di Firestore
  saat login, atau di penyimpanan lokal untuk pengguna tamu. Penghitungan dan
  pembelian masih dilakukan oleh browser, bukan server tepercaya.
- Karena saldo belum divalidasi server, koin dapat dimanipulasi dan item toko
  hanya kosmetik untuk permainan santai. Koin tidak memiliki nilai uang asli,
  tidak dapat diuangkan, dijual, atau dikirim kepada orang lain. Jangan membeli
  koin dengan uang asli.
- Donasi antarpengguna, Streak Freeze, dan Community belum diaktifkan. Community
  memerlukan sistem pelaporan dan moderasi sebelum dibuka untuk umum.
- Tidak ada pembayaran uang asli atau top-up pada paket ini.
- Profil publik memang dapat dibaca siapa pun. Gunakan nama samaran dan avatar;
  jangan mencantumkan nama lengkap, alamat, sekolah, nomor telepon, atau data
  pribadi lainnya.

CARA MEMASANG KE CLOUDFLARE PAGES
---------------------------------
1. Ekstrak ZIP ini.
2. Pastikan index.html, style.css, script.js, rewards.css, rewards.js, worker.js,
   dan aset gambar berada di folder utama yang sama. Jangan memindahkan file
   rewards.js atau rewards.css ke subfolder.
3. Deploy isi folder ini ke proyek Cloudflare Pages yang sama.
4. Worker GNews tetap dideploy secara terpisah seperti sebelumnya. Jangan
   menaruh GNEWS_API_KEY di script.js, index.html, atau file publik lainnya.

PENTING: PERBARUI FIRESTORE RULES
---------------------------------
Versi lama hanya mengatur /users/{userId}. Sigma Rewards juga memerlukan
koleksi /publicProfiles/{userId} agar profil publik dapat dibaca dan hanya dapat
diperbarui oleh pemilik akun.

Buka Firebase Console → Firestore Database → Rules. Ganti aturan lama dengan
aturan berikut, lalu tekan Publish:

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // Each signed-in user may manage only their own browser push registrations.
      match /pushDevices/{deviceId} {
        allow read, delete: if request.auth != null && request.auth.uid == userId;
        allow create, update: if request.auth != null
          && request.auth.uid == userId
          && request.resource.data.keys().hasOnly([
            'token', 'enabled', 'categories', 'language', 'createdAt', 'updatedAt'
          ])
          && request.resource.data.token is string
          && request.resource.data.token.size() > 20
          && request.resource.data.token.size() <= 4096
          && request.resource.data.enabled is bool
          && request.resource.data.categories is list
          && request.resource.data.categories.size() <= 4
          && request.resource.data.language in ['en', 'id'];
      }
    }

    match /publicProfiles/{userId} {
      allow read: if true;
      allow create, update: if request.auth != null
        && request.auth.uid == userId
        && request.resource.data.keys().hasOnly([
          'displayName', 'avatar', 'xp', 'weeklyXP', 'level', 'title',
          'currentStreak', 'bestStreak', 'activeDays', 'achievementIds', 'updatedAt'
        ])
        && request.resource.data.displayName is string
        && request.resource.data.displayName.size() >= 3
        && request.resource.data.displayName.size() <= 20
        && request.resource.data.avatar is string
        && request.resource.data.avatar.size() <= 8
        && request.resource.data.xp is int
        && request.resource.data.xp >= 0
        && request.resource.data.xp <= 1000000
        && request.resource.data.weeklyXP is int
        && request.resource.data.weeklyXP >= 0
        && request.resource.data.level is int
        && request.resource.data.level >= 1
        && request.resource.data.currentStreak is int
        && request.resource.data.currentStreak >= 0
        && request.resource.data.bestStreak is int
        && request.resource.data.bestStreak >= 0
        && request.resource.data.activeDays is int
        && request.resource.data.activeDays >= 0
        && request.resource.data.title is string
        && request.resource.data.achievementIds is list
        && request.resource.data.achievementIds.size() <= 20;
      allow delete: if request.auth != null && request.auth.uid == userId;
    }
  }
}
Aturan ini mempertahankan penyimpanan privat setiap pengguna di /users dan
membuka hanya field profil yang telah ditentukan pada /publicProfiles.
Jangan menggantinya dengan aturan allow read, write: if true.

CARA MENGUJI
------------
1. Buka website yang sudah dideploy dan masuk dengan Google.
2. Buka menu SIGMA REWARDS.
3. Isi nama samaran, pilih avatar, lalu tekan SIMPAN PROFIL.
4. Tekan BAGIKAN PROFIL. Tautan profil publik akan disalin.
5. Di halaman utama, dua kartu kecil Day Streak dan Sigma Coins harus terlihat tepat di bawah judul pembuka. Tekan masing-masing kartu untuk membuka halaman detailnya.
6. Coba misi berita: tekan bagian kosong pada kartu berita, buka artikel,
   tunggu setidaknya 30 detik, lalu kembali ke SIGMA F DAILY TIMES. Streak
   bertambah satu kali pada hari WIB saat aktivitas misi pertama selesai.
   Setiap misi berita yang berhasil memberi 10 XP dan 10 Sigma Coins.
7. Coba teka-teki: isi seluruh jawaban yang benar dan tekan CHECK ANSWERS.
   Penyelesaian pertama hari itu memberi 20 XP dan 20 Sigma Coins.
8. Buka website dengan akun yang sama di browser/perangkat lain untuk memeriksa
   apakah XP, streak, dan saldo beta tersinkron.
9. Buka tautan profil di jendela lain untuk memeriksa tampilan publik.

JIKA PROFIL ATAU LEADERBOARD TIDAK MUNCUL
----------------------------------------
- Pastikan Google Login berhasil.
- Pastikan Firestore Database aktif di proyek sigmafdailytimes.
- Pastikan Rules di atas sudah di-Publish.
- Pastikan domain Cloudflare Pages sudah terdaftar di Firebase Authentication
  → Settings → Authorized domains.
- Lihat Console browser untuk pesan error Firebase bila masih gagal.

STRUKTUR FILE UTAMA
-------------------
index.html       halaman website dan struktur antarmuka
style.css        gaya utama website
script.js        berita, bookmark, TTS, crossword, login dan sinkronisasi lama
rewards.css      gaya halaman Sigma Rewards
rewards.js       progres, profil publik, misi, XP, achievement, leaderboard
push.js          pendaftaran browser ke Firebase Cloud Messaging
firebase-messaging-sw.js service worker penerima Web Push
worker.js        Cloudflare Worker untuk GNews dan endpoint admin FCM
README.txt       petunjuk build dasar
README_REWARDS_BETA_ID.txt petunjuk Sigma Rewards dalam Bahasa Indonesia


HALAMAN DETAIL DAY STREAK DAN SIGMA COINS
-----------------------------------------
Di halaman HOME ada dua kartu kecil berdampingan: DAY STREAK dan SIGMA COINS.
Kartu Day Streak membuka halaman khusus berisi streak sekarang, rekor terbaik,
total hari aktif, tanggal aktivitas terakhir, dan kalender bulanan. Kartu Sigma
Coins membuka halaman dompet khusus dengan saldo, cara memperoleh koin, dan
riwayat hadiah. Kedua halaman juga dapat dibuka dari menu navigasi atas.
Pastikan file index.html, script.js, rewards.js, rewards.css, dan style.css
berada langsung di root folder yang diunggah ke Cloudflare Pages.


HALAMAN DETAIL DAY STREAK DAN SIGMA COINS
-----------------------------------------
Di halaman HOME ada dua kartu kecil berdampingan: DAY STREAK dan SIGMA COINS.
Kartu Day Streak membuka halaman khusus berisi streak sekarang, rekor terbaik,
total hari aktif, tanggal aktivitas terakhir, dan kalender bulanan. Kartu Sigma
Coins membuka halaman dompet khusus dengan saldo, cara memperoleh koin, dan
riwayat hadiah. Kedua halaman juga dapat dibuka dari menu navigasi atas.
Pastikan file index.html, script.js, rewards.js, rewards.css, dan style.css
berada langsung di root folder yang diunggah ke Cloudflare Pages.


PEMBARUAN PENTING 7 DESEMBER 2026
- Versi ini memperbaiki navigasi halaman Day Streak, Sigma Coins, dan Sigma Rewards.
- Kartu kecil Day Streak dan Sigma Coins ada di halaman HOME dan bisa ditekan untuk membuka halaman masing-masing.
- Crossword sekarang memakai grid 5x5 yang benar-benar saling berpotongan (MOON, OASIS, ORBIT, STAR). Klik petunjuk lalu isi satu huruf per kotak.
- TTS Assistant sekarang terlihat di HOME; tombol DENGARKAN PETUNJUK tersedia di halaman Crossword. Tombol DENGARKAN pada kartu berita tetap tersedia.
- Deploy: unggah seluruh isi ZIP langsung ke root Cloudflare Pages, sehingga index.html, script.js, style.css, rewards.css, dan rewards.js berada pada tingkat folder yang sama. Jangan unggah folder pembungkusnya.
- Jika Cloudflare masih menampilkan versi lama, buat deployment baru dari isi folder yang benar dan lakukan hard refresh/cache clear.


PEMBARUAN REWARDS SHOP
----------------------
- Tambah tab REWARDS SHOP pada navigasi dan tombol buka toko dari halaman Sigma Coins.
- Katalog publik diperluas menjadi 33 item: 9 frame, 7 title, 8 theme,
  5 avatar, dan 4 bundle premium.
- Tombol BELI meminta konfirmasi, memotong koin virtual (kecuali akun Founder),
  mencatat pembelian, dan menyimpan item di inventaris. Bundle membuka item
  anggota paket sekaligus. Tombol PASANG/LEPAS mengatur kosmetik aktif.
- Data inventaris dan kosmetik tersimpan di data sigmaRewards akun Firebase
  saat login, mengikuti aturan privat /users/{uid}; mode tamu menyimpan data lokal.
- Semua item hanya kosmetik. Sistem ekonomi ini belum memiliki validasi server
  dan tidak boleh digunakan untuk pembayaran, top-up, transfer, atau hadiah uang.


Founder cosmetics and infinite-coin display: enabled for the configured Firebase UID in the browser app. IMPORTANT: this is a client-side beta convenience, not a secure entitlement. A production-safe founder entitlement requires server-side token verification and trusted backend rules.


UPDATE 8 DESEMBER 2026 — SHOP EXPANSION & FOUNDER VAULT
- Katalog diperluas dengan frame, theme, title, avatar, dan 4 bundle premium.
- Bundle membuka kosmetik yang tercantum pada deskripsinya.
- Founder Vault berada di halaman Sigma Rewards, bukan di Rewards Shop. Frame, theme, avatar elang, dan title pendiri tidak ditampilkan dalam katalog publik.
- Infinite Coins ditampilkan untuk Firebase UID pendiri yang terdaftar dan pembelian kosmetik tidak mengurangi saldo pada sesi tersebut.
- Infinite Coins dan pembelian masih pemeriksaan sisi browser; belum aman sebagai hak istimewa ekonomi yang divalidasi server.
- Community timeline / posting / komentar belum dibangun pada versi ini. Yang tersedia saat ini adalah profil publik dan leaderboard Rewards.


PUSH NOTIFICATIONS (WEB PUSH / FIREBASE CLOUD MESSAGING)
-------------------------------------------------------
Build ini menambahkan antarmuka untuk mendaftarkan perangkat ke Firebase Cloud
Messaging (FCM), service worker untuk menerima push saat website tidak dibuka,
dan konsol Founder untuk mengirim pengumuman. Push belum dapat dikirim sampai
VAPID key, Firestore Rules, dan Worker service account dikonfigurasi.

A. SIAPKAN KUNCI WEB PUSH
1. Buka Firebase Console → Project settings → Cloud Messaging.
2. Pada bagian Web Push certificates, buat/generate key pair jika belum ada.
3. Salin PUBLIC KEY saja. Jangan menyalin private key ke website.
4. Buka push.js dan ganti PASTE_FIREBASE_WEB_PUSH_VAPID_PUBLIC_KEY_HERE pada
   konstanta VAPID_PUBLIC_KEY dengan public key dari Firebase.
5. Deploy ulang file website ke Cloudflare Pages setelah mengganti key.

B. PERBARUI FIRESTORE RULES
Rules lengkap di bagian PENTING: PERBARUI FIRESTORE RULES di atas sekarang
menambahkan /users/{userId}/pushDevices/{deviceId}. Setiap akun hanya dapat
menulis token dan preferensi milik akun sendiri. Jangan membuat koleksi token
menjadi publik. Tekan Publish setelah mengganti rules.

C. SIAPKAN CLOUDFLARE WORKER
1. Buka Worker GNews yang sudah dipakai website. Pertahankan secret GNEWS_API_KEY.
2. Di Settings → Variables and Secrets, tambahkan Worker Secret bernama
   FIREBASE_SERVICE_ACCOUNT_JSON dengan seluruh isi file JSON service account
   Firebase/Google Cloud. Simpan sebagai Secret, bukan Plaintext Variable. File
   ini memuat private key. Jangan kirim file/kunci tersebut ke chat atau GitHub.
3. Pastikan Firebase Cloud Messaging API diaktifkan pada project Google Cloud.
   Service account harus memiliki izin membaca Firestore dan peran Firebase
   Cloud Messaging API Admin untuk mengirim pesan FCM HTTP v1.
4. Ganti kode Worker dengan worker.js dari ZIP ini, lalu Save and Deploy.
   Endpoint berita /headlines dan /search tetap dipertahankan. Endpoint baru
   adalah POST /push/send.
5. Endpoint hanya menerima token Firebase ID dari akun Founder yang sudah
   diverifikasi melalui Firebase Authentication. Admin secret tidak disimpan
   di website.

D. AKTIFKAN DI WEBSITE
1. Deploy ZIP website ke Cloudflare Pages.
2. Masuk dengan Google. Buka Settings → Push notifications.
3. Pilih kategori, tekan ENABLE PUSH NOTIFICATIONS, lalu izinkan notifikasi
   pada dialog browser.
4. Setiap browser/perangkat harus mengaktifkannya masing-masing. Browser harus
   mendukung Web Push dan website harus dibuka melalui HTTPS.
5. Founder akan melihat Founder Notification Console pada bagian Settings. Isi
   judul, pesan, kategori, dan tujuan halaman, lalu tekan SEND PUSH NOTIFICATION.
   Pengiriman hanya menuju perangkat yang aktif dan memilih kategori tersebut.

KATEGORI NOTIFIKASI
- news: berita dan berita penting.
- rewards: Sigma Rewards.
- community: Community (kategori disiapkan; fitur Community belum dibangun).
- system: pengumuman admin.

CATATAN STATUS
- Admin Console mengirim push manual. Pemicu otomatis dari berita, Rewards,
  atau Community belum dihubungkan pada build ini.
- Worker memverifikasi token akun dengan Firebase Authentication lalu hanya
  mengizinkan UID Founder untuk memakai endpoint pengiriman.
- Push bergantung pada izin notifikasi browser, pengaturan hemat baterai, sistem
  operasi, dan dukungan Web Push. Beberapa perangkat iOS mensyaratkan website
  ditambahkan ke Home Screen sebelum push web dapat digunakan.
- Service-account JSON adalah kredensial rahasia. Jangan pernah meletakkannya
  di file frontend, screenshot publik, atau repository.

FOUNDER ACHIEVEMENT & ABOUT CREDIT
----------------------------------
- Achievement "SIGMA Founder" hanya diberikan saat akun Firebase Founder yang
  dikonfigurasi masuk. Achievement ini ditampilkan di Achievement Center dan
  memiliki gaya emas khusus.
- Kartu kredit pembuat di halaman About sedikit diperbesar: nama menjadi 18px,
  deskripsi peran menjadi 12px, dan foto profil menjadi 46px.
- Penanda Founder pada rewards dan konsol push harus tetap diperlakukan sebagai
  fitur akun beta. Pengiriman push di Worker memakai verifikasi Firebase ID token.
