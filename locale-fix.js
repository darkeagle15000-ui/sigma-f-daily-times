/* SIGMA F DAILY TIMES — complete interface localization patch
   Covers static page copy and text inserted by Rewards / Shop / Streak scripts.
   Keeps GNews article titles and summaries as supplied by the news provider. */
(() => {
  "use strict";

  const pairs = [
    // Login and audio controls
    ["Masuk dengan Google", "Sign in with Google"],
    ["Pilih bahasa, uji suara, lalu gunakan tombol DENGARKAN pada kartu berita untuk mendengarkan artikel.", "Choose a language, test the voice, then use the LISTEN button on a news card to hear the article."],
    ["Bahasa suara", "Speech language"],
    ["Pendidikan Islam terpadu", "Integrated Islamic education"],
    ["Penguatan karakter Islami", "Strengthening Islamic character"],
    ["Lingkungan belajar positif", "Positive learning environment"],
    ["KUNJUNGI WEBSITE SEKOLAH", "VISIT SCHOOL WEBSITE"],
    ["Informasi pendaftaran", "Enrollment information"],
    ["Informasi lebih lanjut tersedia melalui situs sekolah.", "More information is available on the school's website."],
    ["Hari berturut-turut", "Consecutive days"],
    ["TTS siap. Tekan TEST VOICE.", "TTS is ready. Press TEST VOICE."],
    ["HOME PAGE", "HOME PAGE"],
    ["Bahasa Indonesia", "Indonesian"],
    ["Pilih bahasa suara", "Choose a speech language"],
    ["Gunakan TTS Assistant di Home atau dengarkan petunjuk di sini.", "Use the TTS Assistant on the Home page or listen to the clues here."],
    ["▶ DENGARKAN PETUNJUK", "▶ LISTEN TO CLUES"],
    ["▶ DENGARKAN BERITA", "▶ LISTEN TO THE NEWS"],
    ["▶ DENGARKAN", "▶ LISTEN"],
    ["BACA SELENGKAPNYA →", "READ MORE →"],
    ["BACA BERITA LENGKAP →", "READ FULL STORY →"],
    ["Pilih salah satu petunjuk MENDATAR atau MENURUN, lalu isi satu huruf pada setiap kotak. Huruf yang berpotongan akan dipakai bersama.", "Choose an ACROSS or DOWN clue, then enter one letter in each square. Intersecting words share letters."],
    ["Selesaikan empat kata yang saling berpotongan. Jawaban benar akan dihitung sebagai aktivitas harian.", "Complete the four intersecting words. Correct answers count toward your daily activity."],
    ["Teka-teki silang 5 kali 5", "5-by-5 crossword"],
    ["Pilih salah satu petunjuk MENDATAR atau MENURUN", "Choose an ACROSS or DOWN clue"],
    ["Membangun generasi Qur’ani yang berilmu, berakhlak mulia, dan siap menghadapi masa depan.", "Building a knowledgeable generation guided by the Qur’an, good character, and readiness for the future."],
    ["Pembinaan tahsin dan tahfidz", "Qur’an recitation and memorization guidance"],

    // Settings details not covered by the main dictionary
    ["Theme / Tema", "Theme"],
    ["Follow your device or choose a theme manually.", "Follow your device or choose a theme manually."],

    // Rewards landing page and profile
    ["PROFILE · PROGRESS · ACHIEVEMENTS", "PROFILE · PROGRESS · ACHIEVEMENTS"],
    ["Bangun kebiasaan membaca, kumpulkan XP, dan buka pencapaian.", "Build your reading habit, earn XP, and unlock achievements."],
    ["Mode lokal.", "Local mode."],
    ["Kamu bisa mencoba progres di perangkat ini. Masuk dengan Google agar progres tersimpan ke akun dan profil publik bisa dibagikan.", "You can try your progress on this device. Sign in with Google to save progress to your account and share your public profile."],
    ["COMMUNITY PROFILE", "COMMUNITY PROFILE"],
    ["Profil publik", "Public profile"],
    ["Memuat profil…", "Loading profile…"],
    ["Memuat profil publik…", "Loading public profile…"],
    ["Profil tidak ditemukan atau belum dipublikasikan.", "Profile not found or not published yet."],
    ["Profil belum dapat dimuat. Periksa Firestore Rules.", "The profile could not be loaded. Check Firestore Rules."],
    ["PROFIL PUBLIK", "PUBLIC PROFILE"],
    ["PROFIL LOKAL", "LOCAL PROFILE"],
    ["Profil dan identitas", "Profile and identity"],
    ["Gunakan nama samaran. Email Google tidak pernah ditampilkan di profil publik.", "Use a nickname. Your Google email is never shown on your public profile."],
    ["BAGIKAN PROFIL", "SHARE PROFILE"],
    ["NAMA PUBLIK (3–20 KARAKTER)", "PUBLIC NAME (3–20 CHARACTERS)"],
    ["PILIH AVATAR", "CHOOSE AN AVATAR"],
    ["SIMPAN PROFIL", "SAVE PROFILE"],
    ["Menyiapkan profil…", "Preparing your profile…"],
    ["PRIVATE FOUNDER COLLECTION", "PRIVATE FOUNDER COLLECTION"],
    ["Item ini khusus untuk akun pendiri dan tidak dijual atau ditampilkan di Rewards Shop.", "These items are exclusive to the founder's account and are not sold or shown in the Rewards Shop."],
    ["FOUNDER ONLY", "FOUNDER ONLY"],
    ["Level dan statistik", "Level and statistics"],
    ["XP diperoleh dari aktivitas harian di SIGMA F DAILY TIMES.", "Earn XP through daily activity on SIGMA F DAILY TIMES."],
    ["Total XP", "Total XP"],
    ["Pengalaman terkumpul", "XP earned"],
    ["Streak sekarang", "Current streak"],
    ["Hari aktif berturut-turut", "Consecutive active days"],
    ["Streak terbaik", "Best streak"],
    ["Rekor terpanjang", "Longest record"],
    ["Total hari aktif", "Total active days"],
    ["Hari dengan aktivitas", "Days with activity"],
    ["LEVEL SIGMA", "SIGMA LEVEL"],
    ["0 / 100 XP menuju level 2", "0 / 100 XP to level 2"],
    ["RESET SETIAP TENGAH MALAM WIB", "RESETS AT MIDNIGHT JAKARTA TIME"],
    ["Selesaikan misi untuk memperoleh XP. Aktivitas dihitung satu kali sesuai batas harian.", "Complete missions to earn XP. Each activity counts once within the daily limit."],
    ["Streak bertambah ketika kamu menyelesaikan setidaknya satu misi dalam satu hari WIB. Membuka halaman berulang kali tidak menambah streak.", "Your streak increases when you complete at least one mission in a Jakarta calendar day. Repeatedly opening the page does not increase it."],
    ["MILESTONES", "MILESTONES"],
    ["Achievement Center", "Achievement Center"],
    ["Lencana yang terbuka akan tetap tersimpan meskipun streak terputus.", "Unlocked badges remain saved even if your streak is broken."],
    ["0 / 8 terbuka", "0 / 8 unlocked"],
    ["WEEKLY XP", "WEEKLY XP"],
    ["Sepuluh profil dengan XP mingguan tertinggi.", "The ten profiles with the highest weekly XP."],
    ["Menyiapkan papan peringkat…", "Preparing the leaderboard…"],
    ["Peringkat ini masih bersifat beta dan berbasis progres browser, bukan kompetisi berhadiah. XP belum divalidasi oleh server, jadi belum boleh dipakai untuk hadiah atau penilaian resmi.", "This beta leaderboard is based on browser progress and is not a prize competition. XP is not yet server-validated and must not be used for rewards or official evaluations."],
    ["SIGMA WALLET · BETA", "SIGMA WALLET · BETA"],
    ["Kumpulkan koin dari aktivitas harian. Koin tidak memiliki nilai uang asli.", "Earn coins through daily activities. Coins have no real-world monetary value."],
    ["SALDO KOIN", "COIN BALANCE"],
    ["Dompet beta aktif pada akun/perangkat ini.", "The beta wallet is active on this account/device."],
    ["Catatan: Sigma Coins adalah poin virtual. Toko kosmetik beta hanya menyediakan item tampilan; pembelian tidak memakai uang asli dan belum diverifikasi oleh server.", "Note: Sigma Coins are virtual points. The beta cosmetics shop only offers visual items; purchases use no real money and are not yet verified by a server."],
    ["Privasi: nama publik dan avatar yang kamu pilih dapat dilihat orang lain. Jangan gunakan nama lengkap, alamat, sekolah, nomor telepon, atau informasi pribadi lainnya.", "Privacy: other people can see your public name and selected avatar. Do not use your full name, address, school, phone number, or other personal information."],

    // Streak page
    ["Jaga kebiasaan membaca dan menyelesaikan tantangan setiap hari.", "Keep up your reading habit and complete a challenge every day."],
    ["HARI", "DAYS"],
    ["Selesaikan satu aktivitas harian untuk memulai streak.", "Complete one daily activity to start your streak."],
    ["YOUR RECORD", "YOUR RECORD"],
    ["Statistik Streak", "Streak Statistics"],
    ["Aktivitas dihitung berdasarkan tanggal WIB (Asia/Jakarta).", "Activities are counted by Jakarta time (Asia/Jakarta)."],
    ["Hari yang tercatat", "Recorded days"],
    ["Aktivitas terakhir", "Last activity"],
    ["Tanggal WIB", "Jakarta date"],
    ["ACTIVITY CALENDAR", "ACTIVITY CALENDAR"],
    ["Kalender Aktivitas", "Activity Calendar"],
    ["Hari yang pernah menyelesaikan misi ditandai dengan warna merah.", "Days on which you completed a mission are marked in red."],
    ["Hari aktif", "Active day"],
    ["Belum aktif", "Inactive"],
    ["HOW IT WORKS", "HOW IT WORKS"],
    ["Cara Menambah Streak", "How to Build Your Streak"],
    ["Baca berita", "Read the news"],
    ["Buka artikel berita dan kembali setelah minimal 30 detik.", "Open a news article and return after at least 30 seconds."],
    ["Atau selesaikan crossword", "Or complete the crossword"],
    ["Isi jawaban Daily Crossword dengan benar sampai selesai.", "Correctly complete the Daily Crossword."],
    ["Cukup sekali sehari", "Once a day is enough"],
    ["Aktivitas pertama yang berhasil pada hari WIB akan dihitung. Refresh halaman tidak menambah streak.", "The first successful activity on a Jakarta calendar day counts. Refreshing the page does not increase your streak."],
    ["Streak bisa terputus jika melewatkan satu hari. Untuk saat ini belum ada Streak Freeze.", "Your streak can break if you miss a day. Streak Freeze is not available yet."],
    ["BUKA SIGMA REWARDS", "OPEN SIGMA REWARDS"],
    ["KEMBALI KE HOME", "BACK TO HOME"],

    // Coins page
    ["Kumpulkan koin dari aktivitas di SIGMA F DAILY TIMES.", "Earn coins through activities on SIGMA F DAILY TIMES."],
    ["Saldo beta tersimpan di perangkat ini.", "Your beta balance is saved on this device."],
    ["BUKA REWARDS SHOP", "OPEN REWARDS SHOP"],
    ["EARN COINS", "EARN COINS"],
    ["Cara Mendapatkan Koin", "How to Earn Coins"],
    ["Hadiah ditambahkan otomatis setelah aktivitas berhasil.", "Rewards are added automatically after a successful activity."],
    ["Baca satu berita", "Read one news article"],
    ["Buka artikel minimal 30 detik.", "Open an article for at least 30 seconds."],
    ["Selesaikan crossword", "Complete the crossword"],
    ["Jawab seluruh petunjuk dengan benar.", "Answer all clues correctly."],
    ["Misi yang sama hanya memberi hadiah sesuai batas harian. Koin adalah poin virtual, bukan uang dan tidak dapat diuangkan.", "The same mission only awards coins within the daily limit. Coins are virtual points, not money, and cannot be cashed out."],
    ["RECENT ACTIVITY", "RECENT ACTIVITY"],
    ["Riwayat Koin", "Coin History"],
    ["Catatan koin yang diperoleh dari aktivitas.", "A record of coins earned through activities."],
    ["Belum ada koin yang diperoleh dari misi.", "No coins have been earned from missions yet."],
    ["Belum ada koin yang diperoleh dari misi. Selesaikan salah satu aktivitas di atas untuk mulai mengumpulkan koin.", "No coins have been earned from missions yet. Complete one of the activities above to start collecting coins."],
    ["Catatan Beta", "Beta Notes"],
    ["Saldo dan hadiah versi beta disimpan bersama progres akun Google jika kamu masuk. Penghitungan masih dilakukan oleh browser, jadi koin dan pembelian kosmetik belum divalidasi server. Koin tidak dapat ditukar uang, dikirim, atau dijual.", "Your beta balance and rewards are saved with your Google account progress when you sign in. Calculations are still handled by the browser, so coins and cosmetic purchases are not server-validated. Coins cannot be exchanged for money, transferred, or sold."],

    // Shop static text / filters
    ["Tukar Sigma Coins dengan item kosmetik untuk menghias profil dan tampilan situs.", "Exchange Sigma Coins for cosmetic items to personalize your profile and the site."],
    ["Item hanya untuk personalisasi. Tidak ada pembayaran uang asli.", "Items are for personalization only. No real-money payments are involved."],
    ["RIWAYAT KOIN ↗", "COIN HISTORY ↗"],
    ["THE COLLECTION", "THE COLLECTION"],
    ["Temukan item favoritmu", "Find Your Favorite Items"],
    ["Setiap item yang sudah dibeli akan tetap ada di inventarismu.", "Every item you purchase will remain in your inventory."],
    ["SEMUA", "ALL"],
    ["AVATAR FRAME", "AVATAR FRAMES"],
    ["TITLE", "TITLES"],
    ["THEME", "THEMES"],
    ["AVATAR", "AVATARS"],
    ["BUNDLES", "BUNDLES"],
    ["YOUR COLLECTION", "YOUR COLLECTION"],
    ["Inventaris & item terpasang", "Inventory & Equipped Items"],
    ["Item yang kamu miliki bisa dipasang dan diganti kapan saja.", "Items you own can be equipped and changed at any time."],
    ["Belum ada item. Jelajahi katalog di atas untuk mulai mengoleksi.", "No items yet. Explore the catalog above to start collecting."],
    ["CATATAN BETA:", "BETA NOTE:"],
    ["Sigma Coins dan item hanya virtual, tidak memiliki nilai uang, dan belum divalidasi server. Bundle memberikan seluruh kosmetik yang tercantum di deskripsinya. Jangan membeli dengan uang asli.", "Sigma Coins and items are virtual, have no monetary value, and are not server-validated. Bundles grant all cosmetics listed in their descriptions. Do not purchase them with real money."],
    ["KEMBALI KE SIGMA REWARDS", "BACK TO SIGMA REWARDS"],

    // Dynamic profile / rewards text
    ["Penyimpanan lokal penuh atau tidak tersedia.", "Local storage is full or unavailable."],
    ["Aktivitas harian", "Daily activity"],
    ["Profil dan progres tersinkron dengan akun Google.", "Profile and progress synced with your Google account."],
    ["Belum tersinkron. Periksa Firestore Rules pada README.", "Not synced yet. Check the Firestore Rules in the README."],
    ["SELESAI", "COMPLETED"],
    ["MISI HARIAN", "DAILY MISSION"],
    ["Profil Publik", "Public Profile"],
    ["Pembaca Sigma", "Sigma Reader"],
    ["hari streak", "day streak"],
    ["lencana", "badges"],
    ["SEN", "MON"], ["SEL", "TUE"], ["RAB", "WED"], ["KAM", "THU"], ["JUM", "FRI"], ["SAB", "SAT"], ["MIN", "SUN"],
    ["BELI", "BUY"],
    ["BELI PAKET", "BUY BUNDLE"],
    ["✓ TERPASANG", "✓ EQUIPPED"],
    ["PASANG ITEM", "EQUIP ITEM"],
    ["PASANG", "EQUIP"],
    ["LEPAS", "UNEQUIP"],
    ["AVATAR AKTIF", "ACTIVE AVATAR"],
    ["GUNAKAN AVATAR", "USE AVATAR"],
    ["DIMILIKI", "OWNED"],
    ["TERPASANG", "EQUIPPED"],
    ["SEDANG DIPAKAI", "IN USE"],
    ["TERSIMPAN", "STORED"],
    ["GUNAKAN", "USE"],
    ["PROFIL PUBLIK", "PUBLIC PROFILE"],
    ["PROFIL LOKAL", "LOCAL PROFILE"],
    ["Saldo beta tersimpan di progres akun Google.", "Beta balance is saved with your Google account progress."],
    ["Mode lokal: masuk Google untuk menyinkronkan progres.", "Local mode: sign in with Google to sync your progress."],
    ["Bagus! Pertahankan aktivitas harianmu.", "Great! Keep up your daily activity."],
    ["Terhubung ke progres akun Google.", "Connected to your Google account progress."],
    ["Mode lokal: masuk Google untuk menyinkronkan saldo.", "Local mode: sign in with Google to sync your balance."],
    ["Mode lokal: masuk dengan Google untuk menyimpan progres dan menerbitkan profil.", "Local mode: sign in with Google to save progress and publish your profile."],
    ["Papan peringkat tersedia setelah Firebase siap.", "The leaderboard will be available once Firebase is ready."],
    ["Memuat peringkat mingguan…", "Loading the weekly leaderboard…"],
    ["Belum ada profil publik. Profil pertama akan muncul setelah pengguna masuk dan menyimpan profilnya.", "There are no public profiles yet. The first profile will appear after someone signs in and saves their profile."],
    ["Belum dapat memuat peringkat. Periksa aturan akses publicProfiles di README.", "Could not load the leaderboard. Check the publicProfiles access rules in the README."],
    ["Jelajahi berita", "Explore the news"],
    ["Buka satu berita dari situs penerbit dan kembali setelah setidaknya 30 detik.", "Open a news article on the publisher's website and return after at least 30 seconds."],
    ["Baca berita kedua", "Read a second article"],
    ["Kunjungi berita berbeda selama minimal 30 detik.", "Visit a different article for at least 30 seconds."],
    ["Tantangan teka-teki", "Puzzle challenge"],
    ["Isi semua jawaban teka-teki silang harian dengan benar.", "Correctly answer all clues in the daily crossword."],
    ["Misi membaca berita", "News reading mission"],
    ["Misi berita selesai! +10 XP · +10 Sigma Coins", "News mission completed! +10 XP · +10 Sigma Coins"],
    ["Teka-teki hari ini sudah dihitung.", "Today's puzzle has already been counted."],
    ["Teka-teki selesai! +20 XP · +20 Sigma Coins", "Puzzle completed! +20 XP · +20 Sigma Coins"],
    ["Nama publik harus 3–20 karakter. Gunakan huruf, angka, spasi, titik, _ atau -.", "Your public name must be 3–20 characters. Use letters, numbers, spaces, periods, _ or -."],
    ["Profil publik berhasil diperbarui.", "Public profile updated successfully."],
    ["Profil tersimpan di perangkat ini. Login Google untuk menerbitkannya.", "Profile saved on this device. Sign in with Google to publish it."],
    ["Masuk dengan Google terlebih dahulu untuk membagikan profil.", "Sign in with Google first to share your profile."],
    ["Tautan profil publik berhasil disalin.", "Public profile link copied."],
    ["Salin tautan profil publik ini:", "Copy this public profile link:"],
    ["PROFIL · PROGRES · PENCAPAIAN", "PROFILE · PROGRESS · ACHIEVEMENTS"],
    ["PROFIL KOMUNITAS", "COMMUNITY PROFILE"],
    ["IDENTITASMU", "YOUR IDENTITY"],
    ["PROGRESMU", "YOUR PROGRESS"],
    ["KOLEKSI KHUSUS PENDIRI", "PRIVATE FOUNDER COLLECTION"],
    ["KHUSUS PENDIRI", "FOUNDER ONLY"],
    ["MISI HARIAN", "Daily Missions"],
    ["PENCAPAIAN", "MILESTONES"],
    ["PUSAT PENCAPAIAN", "Achievement Center"],
    ["XP MINGGUAN", "WEEKLY XP"],
    ["Papan Peringkat", "Leaderboard"],
    ["DOMPET SIGMA · BETA", "SIGMA WALLET · BETA"],
    ["STREAK SAAT INI", "CURRENT STREAK"],
    ["REKOR KAMU", "YOUR RECORD"],
    ["KALENDER AKTIVITAS", "ACTIVITY CALENDAR"],
    ["CARA KERJANYA", "HOW IT WORKS"],
    ["KONSISTENSI HARIAN", "DAILY CONSISTENCY"],
    ["SALDO KAMU", "YOUR BALANCE"],
    ["PASAR VIRTUAL SIGMA", "SIGMA VIRTUAL MARKET"],
    ["KOLEKSI ITEM", "THE COLLECTION"],
    ["KOLEKSIMU", "YOUR COLLECTION"],
    ["AKTIVITAS TERBARU", "RECENT ACTIVITY"],
    ["DAPATKAN KOIN", "EARN COINS"],
    ["PERSONALISASI IDENTITAS SIGMA", "CUSTOMIZE YOUR SIGMA IDENTITY"],
    ["Tampilkan progresmu", "Make your progress"],
    ["terlihat.", "visible."],
    ["BINGKAI AVATAR", "AVATAR FRAME"],
    ["JUDUL", "TITLE"],
    ["TEMA", "THEME"],
    ["AVATAR", "AVATAR"],
    ["PAKET", "BUNDLES"],
    ["HARI INI", "TODAY"],
    ["STREAK HARIAN", "DAY STREAK"],
    ["KOIN SIGMA", "SIGMA COINS"],
    ["0 DIMILIKI", "0 OWNED"],
    ["PROFIL PUBLIK SIGMA", "SIGMA PUBLIC PROFILE"],
    ["Profil tidak ditemukan atau belum dipublikasikan.", "Profile not found or not yet published."],
    ["Profil belum dapat dimuat. Periksa Firestore Rules.", "The profile could not be loaded. Check the Firestore Rules."],
    ["Akun pendiri terdeteksi. Founder Vault dan Infinite Coins aktif pada sesi ini.", "Founder account detected. Founder Vault and Infinite Coins are active for this session."],
    ["Terhubung ke akun Google. Progres pribadi dan profil publik siap disinkronkan.", "Connected to Google. Personal progress and public profile are ready to sync."],
    ["Akun pendiri terdeteksi. Founder Vault dan Infinite Coins aktif di perangkat ini; sinkronisasi cloud belum berhasil.", "Founder account detected. Founder Vault and Infinite Coins are active on this device; cloud sync has not completed."],
    ["Login aktif, tetapi data Rewards belum tersambung. Periksa Firestore Rules pada README.", "Signed in, but Rewards data is not connected. Check the Firestore Rules in the README."],
    ["Koin belum cukup.", "Not enough coins."],
    ["Paket akan membuka item-item di dalamnya.", "The bundle will unlock all items included in it."],
    ["Koin akan dipotong dari saldo virtualmu.", "Coins will be deducted from your virtual balance."],
    ["berhasil dibeli dan masuk inventaris.", "was purchased and added to your inventory."],
    ["dilepas.", "was unequipped."],
    ["berhasil dipasang.", "was equipped successfully."],
    ["terbuka!", "unlocked!"],
    ["item baru masuk inventaris.", "new items were added to your inventory."],

    // Achievement titles and descriptions
    ["Pembaca Pertama", "First Reader"],
    ["Selesaikan kunjungan berita pertamamu.", "Complete your first news visit."],
    ["Pemecah Teka-Teki", "Puzzle Solver"],
    ["Selesaikan satu teka-teki silang harian.", "Complete one daily crossword."],
    ["Penjelajah Berita", "News Explorer"],
    ["Selesaikan 10 kunjungan berita.", "Complete 10 news visits."],
    ["Konsisten", "Consistent"],
    ["Aktif pada 10 hari berbeda.", "Be active on 10 different days."],
    ["Api Tujuh Hari", "Seven-Day Flame"],
    ["Pertahankan streak selama 7 hari.", "Maintain a 7-day streak."],
    ["Sigma Dedication", "Sigma Dedication"],
    ["Pertahankan streak selama 30 hari.", "Maintain a 30-day streak."],
    ["Pembaca Setia", "Dedicated Reader"],
    ["Aktif pada 50 hari berbeda.", "Be active on 50 different days."],
    ["Penghargaan eksklusif untuk pencipta asli SIGMA F DAILY TIMES.", "An exclusive honor for the original creator of SIGMA F DAILY TIMES."],
    ["UNLOCKED", "UNLOCKED"], ["TERBUKA", "UNLOCKED"],
    ["LOCKED", "LOCKED"], ["BELUM TERBUKA", "LOCKED"],

    // Founder-exclusive cosmetic descriptions
    ["Bingkai emas khas pendiri SIGMA F DAILY TIMES.", "A signature gold frame created for the founder of SIGMA F DAILY TIMES."],
    ["Tema obsidian dan emas yang hanya dimiliki pendiri.", "An obsidian-and-gold theme reserved for the founder."],
    ["Avatar elang khusus untuk pendiri.", "An eagle avatar reserved for the founder."],
    ["Gelar eksklusif pembangun SIGMA F DAILY TIMES.", "An exclusive title for the builder of SIGMA F DAILY TIMES."],

    // Shop cosmetic descriptions
    ["Cincin orbit untuk membingkai avatar.", "An orbit ring to frame your avatar."],
    ["Bingkai merah dengan kilau energi.", "A red frame with an energetic glow."],
    ["Lingkaran surya keemasan di profil.", "A golden solar halo for your profile."],
    ["Halo kosmik dengan cahaya nebula.", "A cosmic halo with nebula light."],
    ["Bingkai hijau zamrud bergaya sirkuit.", "An emerald-green circuit-style frame."],
    ["Lengkungan aurora yang berkilau.", "A shimmering aurora arc."],
    ["Cincin gelap dengan aura misterius.", "A dark ring with a mysterious aura."],
    ["Bingkai langka bertema ruang dan waktu.", "A rare frame inspired by space and time."],
    ["Gerbang kuantum untuk profil veteran.", "A quantum gate for veteran profiles."],
    ["Gelar untuk penjelajah langit dan sains.", "A title for explorers of the sky and science."],
    ["Gelar pemburu berita dan informasi.", "A title for news and information hunters."],
    ["Gelar kolektor berpengalaman.", "A title for experienced collectors."],
    ["Gelar pengamat langit malam.", "A title for night-sky observers."],
    ["Untuk perancang dan pemecah masalah.", "For designers and problem-solvers."],
    ["Gelar penjelajah wilayah tak dikenal.", "A title for explorers of the unknown."],
    ["Gelar kolektor dengan semangat eksplorasi.", "A title for collectors with an explorer's spirit."],
    ["Nuansa biru malam untuk seluruh situs.", "A midnight-blue atmosphere for the entire site."],
    ["Aksen emas hangat seperti arsip klasik.", "Warm golden accents inspired by a classic archive."],
    ["Aksen biru es yang bersih dan tenang.", "Clean, calm ice-blue accents."],
    ["Nuansa neon untuk pusat kendali futuristik.", "Neon accents for a futuristic control center."],
    ["Warna hijau teduh seperti observatorium hutan.", "Shaded greens inspired by a forest observatory."],
    ["Palet hangat bernuansa bara dan tembaga.", "A warm palette inspired by embers and copper."],
    ["Tema gelap elegan dengan aksen kosmik.", "An elegant dark theme with cosmic accents."],
    ["Warna biru laut dalam yang tenang.", "Calm deep-ocean blue tones."],
    ["Avatar komet untuk profilmu.", "A comet avatar for your profile."],
    ["Astronaut mini siap menjelajah.", "A tiny astronaut ready to explore."],
    ["Rubah penjelajah orbit.", "A fox exploring the orbit."],
    ["Naga kosmik untuk kolektor.", "A cosmic dragon for collectors."],
    ["Pengunjung kecil dari galaksi jauh.", "A little visitor from a distant galaxy."],
    ["Paket komet, halo nebula, tema Cyber Pulse, dan gelar Stargazer.", "A comet, Nebula Halo, Cyber Pulse theme, and Stargazer title bundle."],
    ["Paket zamrud, tema samudra, avatar rubah, dan gelar First Light.", "An emerald frame, ocean theme, fox avatar, and First Light title bundle."],
    ["Paket Void Relic, Event Horizon, Voidwalker, dan naga nebula.", "A Void Relic frame, Event Horizon theme, Voidwalker title, and nebula dragon bundle."],
    ["Koleksi premium Chronos, Quantum Gate, System Architect, dan Tiny Astronaut.", "A premium collection of Chronos, Quantum Gate, System Architect, and Tiny Astronaut."],

    // Cross-site notifications and TTS messages
    ["Voice Bahasa Indonesia tidak ditemukan. Pilih English untuk mencoba suara Inggris, atau pasang voice Bahasa Indonesia di pengaturan Windows/browser.", "No Indonesian voice was found. Choose English to try an English voice, or install an Indonesian voice in your Windows/browser settings."],
    ["Daftar voice browser belum tersedia. Muat ulang halaman, tunggu sebentar, lalu tekan TEST VOICE lagi. Jika tetap kosong, periksa pengaturan suara Windows/browser.", "The browser voice list is not available yet. Reload the page, wait a moment, then press TEST VOICE again. If it remains empty, check your Windows/browser speech settings."],
    ["Selesai membaca.", "Finished reading."],
    ["Excellent! Semua jawaban benar.", "Excellent! All answers are correct."],
    ["Login berhasil, tetapi Cloud Firestore belum siap. Ikuti langkah Firestore di README.", "Login succeeded, but Cloud Firestore is not ready. Follow the Firestore steps in the README."],
    ["Firebase Google Login belum dikonfigurasi.", "Firebase Google sign-in is not configured."],
    ["Kamu sudah logout. Data cloud tetap tersimpan di akun Google.", "You have signed out. Your cloud data remains saved to your Google account."],
    ["Logout gagal. Coba lagi.", "Sign-out failed. Please try again."],
    ["Berhasil masuk dengan Google.", "Successfully signed in with Google."],
    ["Login Google gagal. Periksa konfigurasi Firebase.", "Google sign-in failed. Check your Firebase configuration."],
    ["Login Google tidak berhasil diselesaikan.", "Google sign-in could not be completed."],
    ["Login tidak tersedia", "Sign-in unavailable"],
    ["Atur Firebase dulu", "Set up Firebase first"],
    ["PROFIL · PROGRES · PENCAPAIAN", "PROFILE · PROGRESS · ACHIEVEMENTS"],
    ["PROFIL KOMUNITAS", "COMMUNITY PROFILE"],
    ["IDENTITASMU", "YOUR IDENTITY"],
    ["PROGRESMU", "YOUR PROGRESS"],
    ["KOLEKSI KHUSUS PENDIRI", "PRIVATE FOUNDER COLLECTION"],
    ["KHUSUS PENDIRI", "FOUNDER ONLY"],
    ["MISI HARIAN", "Daily Missions"],
    ["PENCAPAIAN", "MILESTONES"],
    ["PUSAT PENCAPAIAN", "Achievement Center"],
    ["XP MINGGUAN", "WEEKLY XP"],
    ["Papan Peringkat", "Leaderboard"],
    ["DOMPET SIGMA · BETA", "SIGMA WALLET · BETA"],
    ["STREAK SAAT INI", "CURRENT STREAK"],
    ["REKOR KAMU", "YOUR RECORD"],
    ["KALENDER AKTIVITAS", "ACTIVITY CALENDAR"],
    ["CARA KERJANYA", "HOW IT WORKS"],
    ["KONSISTENSI HARIAN", "DAILY CONSISTENCY"],
    ["SALDO KAMU", "YOUR BALANCE"],
    ["PASAR VIRTUAL SIGMA", "SIGMA VIRTUAL MARKET"],
    ["KOLEKSI ITEM", "THE COLLECTION"],
    ["KOLEKSIMU", "YOUR COLLECTION"],
    ["AKTIVITAS TERBARU", "RECENT ACTIVITY"],
    ["DAPATKAN KOIN", "EARN COINS"],
    ["PERSONALISASI IDENTITAS SIGMA", "CUSTOMIZE YOUR SIGMA IDENTITY"],
    ["Tampilkan progresmu", "Make your progress"],
    ["terlihat.", "visible."],
    ["BINGKAI AVATAR", "AVATAR FRAME"],
    ["JUDUL", "TITLE"],
    ["TEMA", "THEME"],
    ["AVATAR", "AVATAR"],
    ["PAKET", "BUNDLES"],
    ["HARI INI", "TODAY"],
    ["STREAK HARIAN", "DAY STREAK"],
    ["KOIN SIGMA", "SIGMA COINS"],
    ["0 DIMILIKI", "0 OWNED"],
    ["PROFIL PUBLIK SIGMA", "SIGMA PUBLIC PROFILE"],
    ["Firestore belum siap", "Firestore is not ready"],
    ["KUNJUNGI WEBSITE SEKOLAH", "VISIT SCHOOL WEBSITE"],
    ["Pendidikan Islam terpadu", "Integrated Islamic education"],
    ["Penguatan karakter Islami", "Strengthening Islamic character"],
    ["Lingkungan belajar positif", "Positive learning environment"],
    ["Informasi pendaftaran", "Enrollment information"],
    ["Informasi lebih lanjut tersedia melalui situs sekolah.", "More information is available on the school's website."],
    ["Hari berturut-turut", "Consecutive days"],
    ["TTS siap. Tekan TEST VOICE.", "TTS is ready. Press TEST VOICE."],
    ["(Kamu)", "(You)"],
    ["Menghubungkan...", "Connecting..."],
    ["Cari berita", "Search news"],
    ["Tidak ditemukan berita yang cocok.", "No matching news articles were found."],
    ["Berita berhasil dimuat.", "News loaded successfully."],

    // Rewards / Streak / Coins / Shop pages: full English defaults with complete Indonesian toggle.
    ["Build your reading habit, earn XP, and unlock achievements.", "Bangun kebiasaan membaca, kumpulkan XP, dan buka pencapaian."],
    ["Local mode.", "Mode lokal."],
    ["Try your progress on this device. Sign in with Google to save progress to your account and share your public profile.", "Kamu bisa mencoba progres di perangkat ini. Masuk dengan Google agar progres tersimpan ke akun dan profil publik bisa dibagikan."],
    ["Public profile", "Profil publik"], ["Loading profile…", "Memuat profil…"],
    ["Profile & Identity", "Profil dan identitas"],
    ["Use a nickname. Your Google email is never shown on your public profile.", "Gunakan nama samaran. Email Google tidak pernah ditampilkan di profil publik."],
    ["SHARE PROFILE", "BAGIKAN PROFIL"], ["PUBLIC NAME (3–20 CHARACTERS)", "NAMA PUBLIK (3–20 KARAKTER)"],
    ["CHOOSE AN AVATAR", "PILIH AVATAR"], ["SAVE PROFILE", "SIMPAN PROFIL"], ["Preparing your profile…", "Menyiapkan profil…"],
    ["These items are exclusive to the founder account and are not sold or displayed in the Rewards Shop.", "Item ini khusus untuk akun pendiri dan tidak dijual atau ditampilkan di Rewards Shop."],
    ["Level & Statistics", "Level dan statistik"], ["Earn XP through daily activity on SIGMA F DAILY TIMES.", "XP diperoleh dari aktivitas harian di SIGMA F DAILY TIMES."],
    ["XP earned", "Pengalaman terkumpul"], ["Current streak", "Streak sekarang"], ["Consecutive active days", "Hari aktif berturut-turut"],
    ["Best streak", "Streak terbaik"], ["Longest record", "Rekor terpanjang"], ["Total active days", "Total hari aktif"],
    ["Days with activity", "Hari dengan aktivitas"], ["0 / 100 XP to level 2", "0 / 100 XP menuju level 2"],
    ["RESETS AT MIDNIGHT JAKARTA TIME", "RESET SETIAP TENGAH MALAM WIB"],
    ["Complete missions to earn XP. Each activity counts once within the daily limit.", "Selesaikan misi untuk memperoleh XP. Aktivitas dihitung satu kali sesuai batas harian."],
    ["Your streak increases when you complete at least one mission in a Jakarta calendar day. Reopening the page does not increase your streak.", "Streak bertambah ketika kamu menyelesaikan setidaknya satu misi dalam satu hari WIB. Membuka halaman berulang kali tidak menambah streak."],
    ["Unlocked badges remain saved even if your streak is broken.", "Lencana yang terbuka akan tetap tersimpan meskipun streak terputus."],
    ["0 / 8 unlocked", "0 / 8 terbuka"], ["The ten profiles with the highest weekly XP.", "Sepuluh profil dengan XP mingguan tertinggi."],
    ["Preparing the leaderboard…", "Menyiapkan papan peringkat…"],
    ["This beta leaderboard is based on browser progress, not a prize competition. XP is not yet server-validated and must not be used for prizes or official evaluations.", "Peringkat ini masih bersifat beta dan berbasis progres browser, bukan kompetisi berhadiah. XP belum divalidasi oleh server, jadi belum boleh dipakai untuk hadiah atau penilaian resmi."],
    ["Earn coins through daily activities. Sigma Coins have no real-world monetary value.", "Kumpulkan koin dari aktivitas harian. Koin tidak memiliki nilai uang asli."],
    ["COIN BALANCE", "SALDO KOIN"], ["The beta wallet is active on this account/device.", "Dompet beta aktif pada akun/perangkat ini."],
    ["Note: Sigma Coins are virtual points. The beta cosmetics shop only offers visual items; purchases use no real money and are not yet server-validated.", "Catatan: Sigma Coins adalah poin virtual. Toko kosmetik beta hanya menyediakan item tampilan; pembelian tidak memakai uang asli dan belum diverifikasi oleh server."],
    ["Privacy: other people can see your public name and selected avatar. Do not use your full name, address, school, phone number, or other personal information.", "Privasi: nama publik dan avatar yang kamu pilih dapat dilihat orang lain. Jangan gunakan nama lengkap, alamat, sekolah, nomor telepon, atau informasi pribadi lainnya."],
    ["Keep your reading habit going and complete a challenge every day.", "Jaga kebiasaan membaca dan menyelesaikan tantangan setiap hari."],
    ["Complete one daily activity to light your streak.", "Selesaikan satu aktivitas harian untuk memulai streak."],
    ["Your flame is waiting for its first spark.", "Apimu menunggu aktivitas pertamamu."],
    ["Your flame is alive —", "Apimu menyala —"],
    ["Streak Statistics", "Statistik Streak"], ["Activity is counted by Jakarta date (Asia/Jakarta).", "Aktivitas dihitung berdasarkan tanggal WIB (Asia/Jakarta)."],
    ["Last activity", "Aktivitas terakhir"], ["Personal best", "Rekor pribadi"], ["Recorded days", "Hari yang tercatat"],
    ["Activity Calendar", "Kalender Aktivitas"], ["Days with completed missions are highlighted in red.", "Hari yang pernah menyelesaikan misi ditandai dengan warna merah."],
    ["Active day", "Hari aktif"], ["Inactive", "Belum aktif"], ["How to Build Your Streak", "Cara Menambah Streak"],
    ["Read the news", "Baca berita"], ["Open a news article and return after at least 30 seconds.", "Buka artikel berita dan kembali setelah minimal 30 detik."],
    ["Or complete the crossword", "Atau selesaikan crossword"], ["Correctly complete the Daily Crossword.", "Isi jawaban Daily Crossword dengan benar sampai selesai."],
    ["Once a day is enough", "Cukup sekali sehari"],
    ["The first successful activity on a Jakarta calendar day counts. Refreshing the page does not increase your streak.", "Aktivitas pertama yang berhasil pada hari WIB akan dihitung. Refresh halaman tidak menambah streak."],
    ["Your streak can break if you miss a day. Streak Freeze is not available yet.", "Streak bisa terputus jika melewatkan satu hari. Untuk saat ini belum ada Streak Freeze."],
    ["OPEN SIGMA REWARDS", "BUKA SIGMA REWARDS"], ["BACK TO HOME", "KEMBALI KE HOME"],
    ["Earn coins through activities on SIGMA F DAILY TIMES.", "Kumpulkan koin dari aktivitas di SIGMA F DAILY TIMES."],
    ["Your beta balance is saved on this device.", "Saldo beta tersimpan di perangkat ini."], ["OPEN REWARDS SHOP", "BUKA REWARDS SHOP"],
    ["How to Earn Coins", "Cara Mendapatkan Koin"], ["Rewards are added automatically after a successful activity.", "Hadiah ditambahkan otomatis setelah aktivitas berhasil."],
    ["Read one news story", "Baca satu berita"], ["Open an article for at least 30 seconds.", "Buka artikel minimal 30 detik."],
    ["Complete the crossword", "Selesaikan crossword"], ["Answer all clues correctly.", "Jawab seluruh petunjuk dengan benar."],
    ["The same mission only awards coins within the daily limit. Coins are virtual points, not money, and cannot be cashed out.", "Misi yang sama hanya memberi hadiah sesuai batas harian. Koin adalah poin virtual, bukan uang dan tidak dapat diuangkan."],
    ["Coin History", "Riwayat Koin"], ["A record of coins earned through activities.", "Catatan koin yang diperoleh dari aktivitas."],
    ["No coins have been earned from missions yet.", "Belum ada koin yang diperoleh dari misi."],
    ["Beta Notes", "Catatan Beta"],
    ["Your beta balance and rewards are saved with your Google account progress when you sign in. Calculations are still handled by the browser, so coins and cosmetic purchases are not server-validated. Coins cannot be exchanged for money, transferred, or sold.", "Saldo dan hadiah versi beta disimpan bersama progres akun Google jika kamu masuk. Penghitungan masih dilakukan oleh browser, jadi koin dan pembelian kosmetik belum divalidasi server. Koin tidak dapat ditukar uang, dikirim, atau dijual."],
    ["Exchange Sigma Coins for cosmetic items to customize your profile and site appearance.", "Tukar Sigma Coins dengan item kosmetik untuk menghias profil dan tampilan situs."],
    ["Items are for personalization only. No real-money payments are involved.", "Item hanya untuk personalisasi. Tidak ada pembayaran uang asli."],
    ["COIN HISTORY ↗", "RIWAYAT KOIN ↗"], ["Find Your Favorite Items", "Temukan item favoritmu"],
    ["Every item you purchase will remain in your inventory.", "Setiap item yang sudah dibeli akan tetap ada di inventarismu."], ["ALL", "SEMUA"],
    ["Inventory & Equipped Items", "Inventaris & item terpasang"], ["Items you own can be equipped and changed at any time.", "Item yang kamu miliki bisa dipasang dan diganti kapan saja."],
    ["No items yet. Explore the catalog above to start collecting.", "Belum ada item. Jelajahi katalog di atas untuk mulai mengoleksi."],
    ["BETA NOTE:", "CATATAN BETA:"],
    ["Sigma Coins and items are virtual, have no monetary value, and are not server-validated. Bundles grant all cosmetics listed in their descriptions. Do not purchase them with real money.", "Sigma Coins dan item hanya virtual, tidak memiliki nilai uang, dan belum divalidasi server. Bundle memberikan seluruh kosmetik yang tercantum di deskripsinya. Jangan membeli dengan uang asli."],
    ["BACK TO SIGMA REWARDS", "KEMBALI KE SIGMA REWARDS"],
    ["Shop category filters", "Filter kategori toko"],
    ["✓ OWNED", "✓ DIMILIKI"], ["✓ EQUIPPED", "✓ TERPASANG"], ["EQUIPPED", "TERPASANG"], ["OWNED", "DIMILIKI"],
    ["BUY BUNDLE", "BELI PAKET"], ["BUY", "BELI"], ["USE AVATAR", "GUNAKAN AVATAR"], ["EQUIP ITEM", "PASANG ITEM"],
    ["ACTIVE AVATAR", "AVATAR AKTIF"], ["IN USE", "SEDANG DIPAKAI"], ["STORED", "TERSIMPAN"], ["UNEQUIP", "LEPAS"], ["USE", "GUNAKAN"], ["EQUIP", "PASANG"],
    ["COMPLETED", "SELESAI"], ["DAILY MISSION", "MISI HARIAN"], ["✓ Done", "✓ Tuntas"],
    ["Explore the news", "Jelajahi berita"], ["Open a news story on the publisher's website and return after at least 30 seconds.", "Buka satu berita dari situs penerbit dan kembali setelah setidaknya 30 detik."],
    ["Read a second article", "Baca berita kedua"], ["Visit a different story for at least 30 seconds.", "Kunjungi berita berbeda selama minimal 30 detik."],
    ["Puzzle challenge", "Tantangan teka-teki"], ["Correctly complete all clues in the daily crossword.", "Isi semua jawaban teka-teki silang harian dengan benar."],
    ["Great work! Keep your daily streak alive.", "Bagus! Pertahankan aktivitas harianmu."],
    ["Your beta balance is saved with your Google account progress.", "Saldo beta tersimpan di progres akun Google."],
    ["Local mode: sign in with Google to sync your progress.", "Mode lokal: masuk Google untuk menyinkronkan progres."],
    ["Connected to your Google account progress.", "Terhubung ke progres akun Google."],
    ["Local mode: sign in with Google to sync your balance.", "Mode lokal: masuk Google untuk menyinkronkan saldo."],
    ["Local mode: sign in with Google to save progress and publish your profile.", "Mode lokal: masuk dengan Google untuk menyimpan progres dan menerbitkan profil."],
    ["The leaderboard will be available once Firebase is ready.", "Papan peringkat tersedia setelah Firebase siap."],
    ["Loading the weekly leaderboard…", "Memuat peringkat mingguan…"],
    ["No public profiles yet. The first profile will appear after someone signs in and saves it.", "Belum ada profil publik. Profil pertama akan muncul setelah pengguna masuk dan menyimpan profilnya."],
    ["The leaderboard could not be loaded. Check the publicProfiles access rules in the README.", "Belum dapat memuat peringkat. Periksa aturan akses publicProfiles di README."]
  ];

  // The dictionary contains two authored sections: the original Indonesian ->
  // English pairs, followed by an English -> Indonesian block for newer pages.
  // Treating both blocks as Indonesian -> English created inverse entries in
  // toEnglish. In English mode, the observer then translated English text back
  // to Indonesian, observed its own mutation, and repeated the work on startup.
  const reversePairsStart = pairs.findIndex(([source]) =>
    source === "Build your reading habit, earn XP, and unlock achievements."
  );
  const toEnglish = new Map();
  const toIndonesian = new Map();
  for (let index = 0; index < pairs.length; index += 1) {
    const [first, second] = pairs[index];
    const [id, en] = index >= reversePairsStart && reversePairsStart !== -1
      ? [second, first]
      : [first, second];
    toEnglish.set(id, en);
    toIndonesian.set(en, id);
  }

  const dynamicPatterns = [
    [/^(\d+)\s*\/\s*(\d+)\s+terbuka$/i, (m) => `${m[1]} / ${m[2]} unlocked`, /^(\d+)\s*\/\s*(\d+)\s+unlocked$/i, (m) => `${m[1]} / ${m[2]} terbuka`],
    [/^(\d+)\s+hari streak$/i, (m) => `${m[1]}-day streak`, /^(\d+)-day streak$/i, (m) => `${m[1]} hari streak`],
    [/^(\d+)\s+lencana$/i, (m) => `${m[1]} badges`, /^(\d+)\s+badges$/i, (m) => `${m[1]} lencana`],
    [/^(\d+)\s+ITEMS$/i, (m) => `${m[1]} ITEM`, /^(\d+)\s+ITEM$/i, (m) => `${m[1]} ITEMS`],
    [/^(\d+)\s+OWNED$/i, (m) => `${m[1]} DIMILIKI`, /^(\d+)\s+DIMILIKI$/i, (m) => `${m[1]} OWNED`],
    [/^(\d+)\s*\/\s*(\d+)\s+DIMILIKI$/i, (m) => `${m[1]}/${m[2]} OWNED`, /^(\d+)\s*\/\s*(\d+)\s+OWNED$/i, (m) => `${m[1]}/${m[2]} DIMILIKI`],
    [/^(\d+)\s*\/\s*(\d+)\s*XP menuju level\s*(\d+)$/i, (m) => `${m[1]} / ${m[2]} XP to level ${m[3]}`, /^(\d+)\s*\/\s*(\d+)\s*XP to level\s*(\d+)$/i, (m) => `${m[1]} / ${m[2]} XP menuju level ${m[3]}`],
    [/^Koin belum cukup\. Kamu butuh (.+) koin lagi\.$/i, (m) => `Not enough coins. You need ${m[1]} more coins.`, /^Not enough coins\. You need (.+) more coins\.$/i, (m) => `Koin belum cukup. Kamu butuh ${m[1]} koin lagi.`],
    [/^Ambil (.+) dengan Founder Infinite Coins\?$/i, (m) => `Claim ${m[1]} with Founder Infinite Coins?`, /^Claim (.+) with Founder Infinite Coins\?$/i, (m) => `Ambil ${m[1]} dengan Founder Infinite Coins?`],
    [/^Ambil (.+) secara gratis dengan Founder Infinite Coins\?$/i, (m) => `Claim ${m[1]} for free with Founder Infinite Coins?`, /^Claim (.+) for free with Founder Infinite Coins\?$/i, (m) => `Ambil ${m[1]} secara gratis dengan Founder Infinite Coins?`],
    [/^Beli (.+) seharga (.+) Sigma Coins\? (.+)$/i, (m) => `Buy ${m[1]} for ${m[2]} Sigma Coins? ${m[3]}`, /^Buy (.+) for (.+) Sigma Coins\? (.+)$/i, (m) => `Beli ${m[1]} seharga ${m[2]} Sigma Coins? ${m[3]}`],
    [/^(.+) terbuka! (\d+) item baru masuk inventaris\.$/i, (m) => `${m[1]} unlocked! ${m[2]} new items were added to your inventory.`, /^(.+) unlocked! (\d+) new items were added to your inventory\.$/i, (m) => `${m[1]} terbuka! ${m[2]} item baru masuk inventaris.`],
    [/^(.+) berhasil dibeli dan masuk inventaris\.$/i, (m) => `${m[1]} was purchased and added to your inventory.`, /^(.+) was purchased and added to your inventory\.$/i, (m) => `${m[1]} berhasil dibeli dan masuk inventaris.`],
    [/^(.+) dilepas\.$/i, (m) => `${m[1]} was unequipped.`, /^(.+) was unequipped\.$/i, (m) => `${m[1]} dilepas.`],
    [/^(.+) berhasil dipasang\.$/i, (m) => `${m[1]} was equipped successfully.`, /^(.+) was equipped successfully\.$/i, (m) => `${m[1]} berhasil dipasang.`]



  ];

  function currentLanguage() {
    const selected = document.getElementById("settingLanguage")?.value;
    if (selected === "en" || selected === "id") return selected;
    try {
      return JSON.parse(localStorage.getItem("sigfon_world_settings_v1") || "{}").language === "id" ? "id" : "en";
    } catch (_) { return "en"; }
  }

  function translateValue(raw) {
    if (!raw || !raw.trim()) return raw;
    const leading = raw.match(/^\s*/)?.[0] || "";
    const trailing = raw.match(/\s*$/)?.[0] || "";
    const core = raw.slice(leading.length, raw.length - trailing.length || undefined);
    const lang = currentLanguage();
    const direct = lang === "en" ? toEnglish.get(core) : toIndonesian.get(core);
    if (direct !== undefined) return leading + direct + trailing;
    for (const rule of dynamicPatterns) {
      const pattern = lang === "en" ? rule[0] : rule[2];
      const replacement = lang === "en" ? rule[1] : rule[3];
      const match = core.match(pattern);
      if (match) return leading + replacement(match) + trailing;
    }
    return raw;
  }

  const translatedAttributes = ["aria-label", "title", "placeholder", "alt"];
  function isPublisherContent(node) {
    // The document contains HTML comments and other non-element nodes.
    // They do not implement Element.closest(); skip them safely.
    let element = null;
    if (node?.nodeType === Node.TEXT_NODE) {
      element = node.parentElement;
    } else if (node?.nodeType === Node.ELEMENT_NODE) {
      element = node;
    } else {
      return false;
    }
    if (!element || typeof element.closest !== "function") return false;
    return Boolean(element.closest(
      ".ticker-track, .featured-title-link, .featured-content > p, .news-title-link, .news-content > p, .news-meta, .news-source, .news-image-link, .featured-image-link"
    ));
  }
  // Translate attributes on one element. This helper is also used while
  // traversing the page once; it never starts a second recursive scan.
  function translateAttributes(element) {
    if (!element || element.nodeType !== Node.ELEMENT_NODE || isPublisherContent(element)) return;
    for (const attr of translatedAttributes) {
      if (!element.hasAttribute(attr)) continue;
      const value = element.getAttribute(attr);
      const next = translateValue(value);
      if (next !== value) element.setAttribute(attr, next);
    }
  }

  function translateNode(node) {
    if (!node) return;
    // Only text and element nodes are translatable. In particular, ignore
    // comment nodes so startup localization cannot throw on .closest().
    if (node.nodeType !== Node.TEXT_NODE && node.nodeType !== Node.ELEMENT_NODE) return;
    if (isPublisherContent(node)) return;
    if (node.nodeType === Node.TEXT_NODE) {
      const raw = node.nodeValue || "";
      const core = raw.trim();
      let next;
      if ((core === "day" || core === "hari") && node.parentElement?.closest(".sigma-home-copy")) {
        const leading = raw.match(/^\s*/)?.[0] || "";
        const trailing = raw.match(/\s*$/)?.[0] || "";
        next = leading + (currentLanguage() === "id" ? "hari" : "day") + trailing;
      } else {
        next = translateValue(raw);
      }
      if (next !== raw) node.nodeValue = next;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    translateAttributes(node);
    if (node.childNodes) node.childNodes.forEach(translateNode);
  }

  function refresh(scope) {
    if (!document.body) return;
    try {
      document.documentElement.lang = currentLanguage();
      const roots = Array.isArray(scope) ? scope : [scope || document.body];
      for (const root of roots) {
        if (root && (root.nodeType === Node.ELEMENT_NODE || root.nodeType === Node.TEXT_NODE)) {
          translateNode(root);
        }
      }
    } catch (error) {
      // Localization must never prevent the core news app from initializing.
      console.warn("SIGMA localization refresh skipped an unsupported node:", error);
    }
  }
  window.refreshSigmaLocalization = refresh;

  let scheduled = false;
  function scheduleRefresh() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      refresh();
    });
  }

  // Language changes are applied immediately, even before the user presses Save.
  document.addEventListener("change", event => {
    if (event.target?.id === "settingLanguage") {
      window.refreshSigmaRewardsLanguage?.();
      scheduleRefresh();
    }
  });
  document.addEventListener("DOMContentLoaded", () => setTimeout(refresh, 0), { once: true });
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", event => {
    if (event.key === "sigfon_world_settings_v1") scheduleRefresh();
  });

  // No document-wide MutationObserver is needed. The core app invokes this
  // function when settings change, and rewards.js invokes it after rendering
  // Rewards / Shop / Streak / Coins. Avoiding a whole-body observer keeps the
  // page responsive and prevents self-generated text mutations from being
  // reprocessed continuously.
  if (document.readyState !== "loading") refresh();
})();
