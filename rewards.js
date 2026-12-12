/* =========================================================
   SIGMA REWARDS BETA
   - Public alias profile (never publishes Google email)
   - Jakarta-time activity streaks, XP, levels and missions
   - Achievement badges and weekly public leaderboard
   - Sigma Coins / donations remain disabled until a trusted
     server-side rewards API is configured.
========================================================= */
(() => {
  "use strict";

  const STORAGE_PREFIX = "sigma_rewards_beta_v1_";
  const TIME_ZONE = "Asia/Jakarta";
  const READ_DURATION_MS = 30_000;
  const MAX_READS_PER_DAY = 2;
  const FOUNDER_UID = "JuqqWkcj9ZQhCgJOYv7VupFACSs1";
  const AVATARS = ["🛰️", "🌙", "🌍", "📚", "🔭", "🤖", "🦉", "🚀", "🦅"];
  // These items are deliberately excluded from SHOP_ITEMS and only appear in the founder vault.
  const FOUNDER_ITEMS = [
    { id: "founder-frame", type: "frame", category: "frame", name: "Founder Sigil", icon: "👑", price: 0, rarity: "FOUNDER EXCLUSIVE", description: "Bingkai emas khas pendiri SIGMA F DAILY TIMES." },
    { id: "founder-theme", type: "theme", category: "theme", name: "Founder Eclipse", icon: "🌑", price: 0, rarity: "FOUNDER EXCLUSIVE", description: "Tema obsidian dan emas yang hanya dimiliki pendiri.", theme: "founder" },
    { id: "founder-avatar", type: "avatar", category: "avatar", name: "Founder Falcon", icon: "🦅", value: "🦅", price: 0, rarity: "FOUNDER EXCLUSIVE", description: "Avatar elang khusus untuk pendiri." },
    { id: "founder-title", type: "title", category: "title", name: "Architect of Sigma", icon: "🏛️", price: 0, rarity: "FOUNDER EXCLUSIVE", description: "Gelar eksklusif pembangun SIGMA F DAILY TIMES." }
  ];
  const ACHIEVEMENTS = [
    { id: "first_read", icon: "📰", title: "Pembaca Pertama", titleEn: "First Reader", description: "Selesaikan kunjungan berita pertamamu.", descriptionEn: "Complete your first news visit." },
    { id: "first_crossword", icon: "🧩", title: "Pemecah Teka-Teki", titleEn: "Puzzle Solver", description: "Selesaikan satu teka-teki silang harian.", descriptionEn: "Complete one daily crossword." },
    { id: "read_10", icon: "📖", title: "Penjelajah Berita", titleEn: "News Explorer", description: "Selesaikan 10 kunjungan berita.", descriptionEn: "Complete 10 news visits." },
    { id: "active_10", icon: "📅", title: "Konsisten", titleEn: "Consistent", description: "Aktif pada 10 hari berbeda.", descriptionEn: "Be active on 10 different days." },
    { id: "streak_7", icon: "🔥", title: "Api Tujuh Hari", titleEn: "Seven-Day Flame", description: "Pertahankan streak selama 7 hari.", descriptionEn: "Maintain a 7-day streak." },
    { id: "streak_30", icon: "🏅", title: "Sigma Dedication", description: "Pertahankan streak selama 30 hari.", descriptionEn: "Maintain a 30-day streak." },
    { id: "active_50", icon: "🌟", title: "Pembaca Setia", titleEn: "Dedicated Reader", description: "Aktif pada 50 hari berbeda.", descriptionEn: "Be active on 50 different days." },
    { id: "sigma_founder", icon: "👑", title: "SIGMA Founder", titleId: "Pendiri SIGMA", titleEn: "SIGMA Founder", description: "Penghargaan eksklusif untuk pencipta asli SIGMA F DAILY TIMES.", descriptionId: "Penghargaan eksklusif bagi pencipta dan pengembang awal SIGMA F DAILY TIMES.", descriptionEn: "An exclusive honor for the original creator and builder of SIGMA F DAILY TIMES.", founderOnly: true }
  ];
  const SHOP_ITEMS = [
    // Avatar frames
    { id: "frame-orbit", type: "frame", category: "frame", name: "Orbit Ring", icon: "🪐", price: 20, rarity: "STARTER", description: "Cincin orbit untuk membingkai avatar." },
    { id: "frame-crimson", type: "frame", category: "frame", name: "Crimson Pulse", icon: "🔴", price: 90, rarity: "RARE", description: "Bingkai merah dengan kilau energi." },
    { id: "frame-solar", type: "frame", category: "frame", name: "Solar Crown", icon: "🌞", price: 140, rarity: "EPIC", description: "Lingkaran surya keemasan di profil." },
    { id: "frame-nebula", type: "frame", category: "frame", name: "Nebula Halo", icon: "🌌", price: 260, rarity: "EPIC", description: "Halo kosmik dengan cahaya nebula." },
    { id: "frame-emerald", type: "frame", category: "frame", name: "Emerald Circuit", icon: "💚", price: 300, rarity: "EPIC", description: "Bingkai hijau zamrud bergaya sirkuit." },
    { id: "frame-aurora", type: "frame", category: "frame", name: "Aurora Arc", icon: "🌈", price: 380, rarity: "LEGENDARY", description: "Lengkungan aurora yang berkilau." },
    { id: "frame-void", type: "frame", category: "frame", name: "Void Relic", icon: "🕳️", price: 420, rarity: "LEGENDARY", description: "Cincin gelap dengan aura misterius." },
    { id: "frame-chronos", type: "frame", category: "frame", name: "Chronos Crown", icon: "⏳", price: 520, rarity: "MYTHIC", description: "Bingkai langka bertema ruang dan waktu." },
    { id: "frame-quantum", type: "frame", category: "frame", name: "Quantum Gate", icon: "🌀", price: 650, rarity: "MYTHIC", description: "Gerbang kuantum untuk profil veteran." },

    // Profile titles
    { id: "title-observer", type: "title", category: "title", name: "Space Observer", icon: "🔭", price: 65, rarity: "UNCOMMON", description: "Gelar untuk penjelajah langit dan sains." },
    { id: "title-headline", type: "title", category: "title", name: "Headline Hunter", icon: "📰", price: 95, rarity: "RARE", description: "Gelar pemburu berita dan informasi." },
    { id: "title-legend", type: "title", category: "title", name: "Sigma Pioneer", icon: "👑", price: 180, rarity: "EPIC", description: "Gelar kolektor berpengalaman." },
    { id: "title-stargazer", type: "title", category: "title", name: "Stargazer", icon: "✨", price: 220, rarity: "EPIC", description: "Gelar pengamat langit malam." },
    { id: "title-architect", type: "title", category: "title", name: "System Architect", icon: "🧠", price: 340, rarity: "LEGENDARY", description: "Untuk perancang dan pemecah masalah." },
    { id: "title-voidwalker", type: "title", category: "title", name: "Voidwalker", icon: "🌑", price: 460, rarity: "MYTHIC", description: "Gelar penjelajah wilayah tak dikenal." },
    { id: "title-firstlight", type: "title", category: "title", name: "First Light", icon: "🌅", price: 520, rarity: "MYTHIC", description: "Gelar kolektor dengan semangat eksplorasi." },

    // Site themes
    { id: "theme-midnight", type: "theme", category: "theme", name: "Midnight Observatory", icon: "🌌", price: 160, rarity: "EPIC", description: "Nuansa biru malam untuk seluruh situs.", theme: "midnight" },
    { id: "theme-gold", type: "theme", category: "theme", name: "Golden Archive", icon: "🏛️", price: 180, rarity: "EPIC", description: "Aksen emas hangat seperti arsip klasik.", theme: "gold" },
    { id: "theme-arctic", type: "theme", category: "theme", name: "Arctic Signal", icon: "❄️", price: 150, rarity: "RARE", description: "Aksen biru es yang bersih dan tenang.", theme: "arctic" },
    { id: "theme-cyberpunk", type: "theme", category: "theme", name: "Cyber Pulse", icon: "🌐", price: 380, rarity: "LEGENDARY", description: "Nuansa neon untuk pusat kendali futuristik.", theme: "cyberpunk" },
    { id: "theme-forest", type: "theme", category: "theme", name: "Deep Forest", icon: "🌲", price: 290, rarity: "EPIC", description: "Warna hijau teduh seperti observatorium hutan.", theme: "forest" },
    { id: "theme-ember", type: "theme", category: "theme", name: "Ember Core", icon: "🔥", price: 350, rarity: "LEGENDARY", description: "Palet hangat bernuansa bara dan tembaga.", theme: "ember" },
    { id: "theme-void", type: "theme", category: "theme", name: "Event Horizon", icon: "🪐", price: 540, rarity: "MYTHIC", description: "Tema gelap elegan dengan aksen kosmik.", theme: "void" },
    { id: "theme-ocean", type: "theme", category: "theme", name: "Abyssal Blue", icon: "🌊", price: 310, rarity: "EPIC", description: "Warna biru laut dalam yang tenang.", theme: "ocean" },

    // Extra avatars
    { id: "avatar-comet", type: "avatar", category: "avatar", name: "Comet Rider", icon: "☄️", value: "☄️", price: 170, rarity: "RARE", description: "Avatar komet untuk profilmu." },
    { id: "avatar-astronaut", type: "avatar", category: "avatar", name: "Tiny Astronaut", icon: "🧑‍🚀", value: "🧑‍🚀", price: 250, rarity: "EPIC", description: "Astronaut mini siap menjelajah." },
    { id: "avatar-fox", type: "avatar", category: "avatar", name: "Orbit Fox", icon: "🦊", value: "🦊", price: 220, rarity: "EPIC", description: "Rubah penjelajah orbit." },
    { id: "avatar-dragon", type: "avatar", category: "avatar", name: "Nebula Dragon", icon: "🐉", value: "🐉", price: 300, rarity: "LEGENDARY", description: "Naga kosmik untuk kolektor." },
    { id: "avatar-alien", type: "avatar", category: "avatar", name: "Signal Visitor", icon: "👾", value: "👾", price: 320, rarity: "LEGENDARY", description: "Pengunjung kecil dari galaksi jauh." },

    // Premium bundles; each bundle grants the included cosmetics.
    { id: "bundle-cosmic", type: "bundle", category: "bundle", name: "Cosmic Explorer Bundle", icon: "🚀", price: 650, rarity: "VALUE BUNDLE", description: "Paket komet, halo nebula, tema Cyber Pulse, dan gelar Stargazer.", items: ["frame-nebula", "title-stargazer", "theme-cyberpunk", "avatar-comet"] },
    { id: "bundle-royal", type: "bundle", category: "bundle", name: "Royal Archive Bundle", icon: "🏛️", price: 1100, rarity: "PREMIUM BUNDLE", description: "Paket zamrud, tema samudra, avatar rubah, dan gelar First Light.", items: ["frame-emerald", "title-firstlight", "theme-ocean", "avatar-fox"] },
    { id: "bundle-void", type: "bundle", category: "bundle", name: "Void Sovereign Bundle", icon: "🌑", price: 1800, rarity: "ELITE BUNDLE", description: "Paket Void Relic, Event Horizon, Voidwalker, dan naga nebula.", items: ["frame-void", "title-voidwalker", "theme-void", "avatar-dragon"] },
    { id: "bundle-omega", type: "bundle", category: "bundle", name: "Omega Collection Bundle", icon: "💠", price: 2600, rarity: "ULTRA BUNDLE", description: "Koleksi premium Chronos, Quantum Gate, System Architect, dan Tiny Astronaut.", items: ["frame-chronos", "frame-quantum", "title-architect", "theme-ember", "avatar-astronaut"] }
  ];
  const COSMETIC_ITEMS = [...SHOP_ITEMS.filter(item => item.type !== "bundle"), ...FOUNDER_ITEMS];
  const ALL_COSMETICS = [...SHOP_ITEMS, ...FOUNDER_ITEMS];
  const isFounder = () => Boolean(currentUser && currentUser.uid === FOUNDER_UID);
  function interfaceLanguage() {
    const selected = $("#settingLanguage")?.value;
    if (selected === "en" || selected === "id") return selected;
    try {
      const savedLanguage = JSON.parse(localStorage.getItem("sigfon_world_settings_v1") || "{}").language;
      return savedLanguage === "id" ? "id" : "en";
    } catch (_) { return "en"; }
  }
  const tx = (english, indonesian) => interfaceLanguage() === "en" ? english : indonesian;

  const SHOP_DESCRIPTION_EN = {
    "founder-frame": "A signature gold frame created for the founder of SIGMA F DAILY TIMES.",
    "founder-theme": "An obsidian-and-gold theme reserved for the founder.",
    "founder-avatar": "An eagle avatar reserved for the founder.",
    "founder-title": "An exclusive title for the builder of SIGMA F DAILY TIMES.",
    "frame-orbit": "An orbit ring to frame your avatar.",
    "frame-crimson": "A red frame with an energetic glow.",
    "frame-solar": "A golden solar halo for your profile.",
    "frame-nebula": "A cosmic halo with nebula light.",
    "frame-emerald": "An emerald-green circuit-style frame.",
    "frame-aurora": "A shimmering aurora arc.",
    "frame-void": "A dark ring with a mysterious aura.",
    "frame-chronos": "A rare frame inspired by space and time.",
    "frame-quantum": "A quantum gate for veteran profiles.",
    "title-observer": "A title for explorers of the sky and science.",
    "title-headline": "A title for news and information hunters.",
    "title-legend": "A title for experienced collectors.",
    "title-stargazer": "A title for night-sky observers.",
    "title-architect": "For designers and problem-solvers.",
    "title-voidwalker": "A title for explorers of the unknown.",
    "title-firstlight": "A title for collectors with an explorer's spirit.",
    "theme-midnight": "A midnight-blue atmosphere for the entire site.",
    "theme-gold": "Warm golden accents inspired by a classic archive.",
    "theme-arctic": "Clean, calm ice-blue accents.",
    "theme-cyberpunk": "Neon accents for a futuristic control center.",
    "theme-forest": "Shaded greens inspired by a forest observatory.",
    "theme-ember": "A warm palette inspired by embers and copper.",
    "theme-void": "An elegant dark theme with cosmic accents.",
    "theme-ocean": "Calm deep-ocean blue tones.",
    "avatar-comet": "A comet avatar for your profile.",
    "avatar-astronaut": "A tiny astronaut ready to explore.",
    "avatar-fox": "A fox exploring the orbit.",
    "avatar-dragon": "A cosmic dragon for collectors.",
    "avatar-alien": "A little visitor from a distant galaxy.",
    "bundle-cosmic": "A comet, Nebula Halo, Cyber Pulse theme, and Stargazer title bundle.",
    "bundle-royal": "An emerald frame, ocean theme, fox avatar, and First Light title bundle.",
    "bundle-void": "A Void Relic frame, Event Horizon theme, Voidwalker title, and nebula dragon bundle.",
    "bundle-omega": "A premium collection of Chronos, Quantum Gate, System Architect, Ember Core, and Tiny Astronaut."
  };
  function itemDescription(item) {
    return interfaceLanguage() === "en" ? (SHOP_DESCRIPTION_EN[item.id] || item.description) : item.description;
  }
  const bundleOwnedCount = item => (item.items || []).filter(id => data?.shopInventory?.includes(id)).length;
  const itemIsOwned = item => item.type === "bundle"
    ? (item.items || []).every(id => data.shopInventory.includes(id))
    : data.shopInventory.includes(item.id);
  let activeShopFilter = "all";

  let data = null;
  let currentUser = null;
  let db = null;
  let saveTimer = null;
  let activeStorageKey = STORAGE_PREFIX + "guest";
  let profileRouteUid = null;
  let leaderboardFetchedAt = 0;
  let leaderboardLoading = false;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function jakartaDateParts(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return { year: Number(values.year), month: Number(values.month), day: Number(values.day) };
  }

  function dateKey(date = new Date()) {
    const p = jakartaDateParts(date);
    return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
  }

  function dateDifference(first, second) {
    if (!first || !second) return null;
    const a = Date.parse(`${first}T00:00:00Z`);
    const b = Date.parse(`${second}T00:00:00Z`);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    return Math.round((b - a) / 86_400_000);
  }

  function mondayWeekKey(date = new Date()) {
    const p = jakartaDateParts(date);
    const value = new Date(Date.UTC(p.year, p.month - 1, p.day));
    const weekday = value.getUTCDay() || 7;
    value.setUTCDate(value.getUTCDate() - weekday + 1);
    return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`;
  }

  function defaults() {
    return {
      displayName: interfaceLanguage() === "en" ? "Sigma Reader" : "Pembaca Sigma",
      avatar: AVATARS[0],
      xp: 0,
      sigmaCoins: 25,
      weeklyXP: 0,
      weekKey: mondayWeekKey(),
      currentStreak: 0,
      bestStreak: 0,
      totalActiveDays: 0,
      activeDates: [],
      lastActiveDate: "",
      coinHistory: [],
      shopInventory: [],
      shopEquipped: { frame: "", title: "", theme: "" },
      totalCompletedReads: 0,
      achievements: [],
      missions: {
        date: dateKey(),
        readUrls: [],
        crosswordCompleted: false
      }
    };
  }

  function cleanData(raw) {
    const base = defaults();
    const source = raw && typeof raw === "object" ? raw : {};
    const name = typeof source.displayName === "string" ? source.displayName.trim() : base.displayName;
    const safeName = /^[A-Za-z0-9À-ÿ _.-]{3,20}$/.test(name) ? name : base.displayName;
    const mission = source.missions && typeof source.missions === "object" ? source.missions : {};
    const today = dateKey();
    const currentWeek = mondayWeekKey();
    const achievements = Array.isArray(source.achievements)
      ? [...new Set(source.achievements.filter(id =>
          ACHIEVEMENTS.some(item => item.id === id) && (id !== "sigma_founder" || isFounder())
        ))]
      : [];
    return {
      ...base,
      ...source,
      displayName: safeName === "Pembaca Sigma" && interfaceLanguage() === "en" ? "Sigma Reader" : safeName,
      avatar: (() => {
        const avatarItem = COSMETIC_ITEMS.find(item => item.type === "avatar" && item.value === source.avatar);
        if (source.avatar === "🦅") return isFounder() && Array.isArray(source.shopInventory) && source.shopInventory.includes("founder-avatar") ? "🦅" : base.avatar;
        if (avatarItem) return Array.isArray(source.shopInventory) && source.shopInventory.includes(avatarItem.id) ? source.avatar : base.avatar;
        return AVATARS.includes(source.avatar) ? source.avatar : base.avatar;
      })(),
      xp: Math.max(0, Math.floor(Number(source.xp) || 0)),
      sigmaCoins: Math.max(0, Math.floor(Number.isFinite(Number(source.sigmaCoins)) ? Number(source.sigmaCoins) : 25)),
      weeklyXP: source.weekKey === currentWeek ? Math.max(0, Math.floor(Number(source.weeklyXP) || 0)) : 0,
      weekKey: currentWeek,
      currentStreak: Math.max(0, Math.floor(Number(source.currentStreak) || 0)),
      bestStreak: Math.max(0, Math.floor(Number(source.bestStreak) || 0)),
      totalActiveDays: Math.max(0, Math.floor(Number(source.totalActiveDays) || 0)),
      activeDates: Array.isArray(source.activeDates) ? [...new Set(source.activeDates.filter(value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)))].slice(-120) : [],
      coinHistory: Array.isArray(source.coinHistory) ? source.coinHistory.filter(item => item && Number.isFinite(Number(item.amount)) && typeof item.label === "string").slice(0, 40) : [],
      shopInventory: Array.isArray(source.shopInventory)
        ? [...new Set(source.shopInventory.filter(id => ALL_COSMETICS.some(item => item.id === id)))].slice(0, ALL_COSMETICS.length)
        : [],
      shopEquipped: (() => {
        const inventory = Array.isArray(source.shopInventory) ? source.shopInventory : [];
        const equipped = source.shopEquipped && typeof source.shopEquipped === "object" ? source.shopEquipped : {};
        const valid = type => {
          const item = COSMETIC_ITEMS.find(entry => entry.id === equipped[type]);
          return item && item.type === type && inventory.includes(item.id) ? item.id : "";
        };
        return { frame: valid("frame"), title: valid("title"), theme: valid("theme") };
      })(),
      totalCompletedReads: Math.max(0, Math.floor(Number(source.totalCompletedReads) || 0)),
      achievements,
      missions: {
        date: mission.date === today ? today : today,
        readUrls: mission.date === today && Array.isArray(mission.readUrls)
          ? [...new Set(mission.readUrls.filter(url => typeof url === "string").slice(0, MAX_READS_PER_DAY))]
          : [],
        crosswordCompleted: mission.date === today && mission.crosswordCompleted === true
      }
    };
  }

  function loadLocal(key) {
    try {
      const raw = localStorage.getItem(key);
      return cleanData(raw ? JSON.parse(raw) : defaults());
    } catch (error) {
      console.warn("Sigma Rewards local data could not be loaded:", error);
      return defaults();
    }
  }

  function saveLocal() {
    try {
      localStorage.setItem(activeStorageKey, JSON.stringify(data));
    } catch (error) {
      console.warn("Sigma Rewards local data could not be saved:", error);
      toast("Penyimpanan lokal penuh atau tidak tersedia.");
    }
  }

  function levelForXP(xp) {
    return Math.floor(Math.max(0, xp) / 100) + 1;
  }

  function titleForLevel(level) {
    // Founder identity takes priority over the regular XP rank.
    if (isFounder()) return "Founder";
    if (level >= 50) return "Sigma Legend";
    if (level >= 25) return "Sigma Veteran";
    if (level >= 10) return "Knowledge Seeker";
    if (level >= 5) return "News Explorer";
    return "Newcomer";
  }

  function toast(message) {
    const element = document.getElementById("sigmaNotification");
    if (!element) return;
    element.textContent = message;
    element.classList.add("show");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => element.classList.remove("show"), 3000);
  }

  function ensureCurrentDay() {
    const today = dateKey();
    if (data.missions.date !== today) {
      data.missions = { date: today, readUrls: [], crosswordCompleted: false };
    }
    const week = mondayWeekKey();
    if (data.weekKey !== week) {
      data.weekKey = week;
      data.weeklyXP = 0;
    }
  }

  function markActiveDay() {
    const today = dateKey();
    if (data.lastActiveDate === today) return;
    const gap = dateDifference(data.lastActiveDate, today);
    data.currentStreak = gap === 1 ? data.currentStreak + 1 : 1;
    data.bestStreak = Math.max(data.bestStreak, data.currentStreak);
    data.totalActiveDays += 1;
    data.activeDates = [...new Set([...(data.activeDates || []), today])].slice(-120);
    data.lastActiveDate = today;
  }

  function addXP(amount) {
    const safeAmount = Math.max(0, Math.floor(Number(amount) || 0));
    if (!safeAmount) return;
    ensureCurrentDay();
    data.xp += safeAmount;
    data.weeklyXP += safeAmount;
  }

  function addCoins(amount, label = "Aktivitas harian") {
    const safeAmount = Math.max(0, Math.floor(Number(amount) || 0));
    if (!safeAmount) return;
    data.sigmaCoins = Math.max(0, Number(data.sigmaCoins) || 0) + safeAmount;
    data.coinHistory = [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, amount: safeAmount, label, date: dateKey() }, ...(data.coinHistory || [])].slice(0, 40);
  }

  function unlock(id) {
    if (!data.achievements.includes(id)) data.achievements.push(id);
  }

  function checkAchievements() {
    if (data.totalCompletedReads >= 1) unlock("first_read");
    if (data.missions.crosswordCompleted || data.achievements.includes("first_crossword")) unlock("first_crossword");
    if (data.totalCompletedReads >= 10) unlock("read_10");
    if (data.totalActiveDays >= 10) unlock("active_10");
    if (data.totalActiveDays >= 50) unlock("active_50");
    if (data.bestStreak >= 7) unlock("streak_7");
    if (data.bestStreak >= 30) unlock("streak_30");
  }

  function publicPayload() {
    const level = levelForXP(data.xp);
    return {
      displayName: data.displayName,
      avatar: data.avatar,
      xp: data.xp,
      weeklyXP: data.weeklyXP,
      level,
      title: titleForLevel(level),
      currentStreak: data.currentStreak,
      bestStreak: data.bestStreak,
      activeDays: data.totalActiveDays,
      achievementIds: data.achievements.slice(0, 20),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
  }

  function persist() {
    if (!data) return;
    saveLocal();
    render();
    window.clearTimeout(saveTimer);
    if (!currentUser || !db) return;
    saveTimer = window.setTimeout(async () => {
      try {
        await db.collection("users").doc(currentUser.uid).set({ sigmaRewards: data }, { merge: true });
        await db.collection("publicProfiles").doc(currentUser.uid).set(publicPayload());
        const status = $("#rewardsSyncStatus");
        if (status) status.textContent = tx("Profile and progress synced with your Google account.", "Profil dan progres tersinkron dengan akun Google.");
      } catch (error) {
        console.error("Sigma Rewards cloud save failed:", error);
        const status = $("#rewardsSyncStatus");
        if (status) status.textContent = tx("Not synced yet. Check the Firestore Rules in the README.", "Belum tersinkron. Periksa Firestore Rules pada README.");
      }
    }, 500);
  }

  function missionCard(title, description, progress, target, reward, done) {
    const percent = Math.max(0, Math.min(100, Math.round((progress / target) * 100)));
    return `<article class="reward-mission-card ${done ? "is-complete" : ""}">
      <div class="reward-mission-top"><span class="reward-mission-state">${done ? tx("COMPLETED", "SELESAI") : tx("DAILY MISSION", "MISI HARIAN")}</span><span class="reward-xp">+${reward} XP</span></div>
      <h3>${escapeHTML(title)}</h3><p>${escapeHTML(description)}</p>
      <div class="reward-progress-track"><span style="width:${percent}%"></span></div>
      <div class="reward-mission-bottom"><span>${Math.min(progress, target)} / ${target}</span><strong>${done ? tx("✓ Done", "✓ Tuntas") : `${percent}%`}</strong></div>
    </article>`;
  }

  function profileCardMarkup(profile, heading = "Profil Publik", cosmetics = null) {
    const level = levelForXP(Number(profile.xp) || 0);
    const levelTitle = (isFounder() || profile.title === "Founder") ? "Founder" : (profile.title || titleForLevel(level));
    const achievements = Array.isArray(profile.achievementIds) ? profile.achievementIds.length : 0;
    const frame = cosmetics?.frame ? COSMETIC_ITEMS.find(item => item.id === cosmetics.frame) : null;
    const customTitle = cosmetics?.title ? COSMETIC_ITEMS.find(item => item.id === cosmetics.title) : null;
    const frameClass = frame ? ` shop-frame-${frame.id === "founder-frame" ? "founder" : frame.id.replace("frame-", "")}` : "";
    const avatarDecoration = frame ? `<i class="shop-avatar-spark" aria-hidden="true">✦</i>` : "";
    const displayedTitle = customTitle ? `${customTitle.name} · ${levelTitle}` : levelTitle;
    const language = interfaceLanguage();
    const streakLabel = language === "en" ? "day streak" : "hari streak";
    const badgeLabel = language === "en" ? "badges" : "lencana";
    return `<div class="reward-public-card">
      <div class="reward-avatar${frameClass}"><span>${escapeHTML(profile.avatar || "🛰️")}</span>${avatarDecoration}</div>
      <div class="reward-public-copy"><span class="reward-label">${escapeHTML(heading)}</span><h3>${escapeHTML(profile.displayName || (language === "en" ? "Sigma Reader" : "Pembaca Sigma"))}</h3><p>${escapeHTML(displayedTitle)} · Level ${level}</p>
      <div class="reward-public-stats"><span>${Number(profile.xp) || 0} XP</span><span>${Number(profile.currentStreak) || 0} ${streakLabel}</span><span>${achievements} ${badgeLabel}</span></div></div>
    </div>`;
  }

  function renderAchievements() {
    const visibleAchievements = ACHIEVEMENTS.filter(item => !item.founderOnly || isFounder());
    return visibleAchievements.map(item => {
      const unlocked = data.achievements.includes(item.id);
      const language = interfaceLanguage();
      const title = language === "en" ? (item.titleEn || item.title) : (item.titleId || item.title);
      const description = language === "en" ? (item.descriptionEn || item.description) : (item.descriptionId || item.description);
      return `<article class="reward-achievement ${unlocked ? "unlocked" : "locked"} ${item.founderOnly ? "is-founder-achievement" : ""}">
        <span class="reward-achievement-icon">${item.icon}</span>
        <div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(description)}</p><small>${unlocked ? (language === "en" ? "UNLOCKED" : "TERBUKA") : (language === "en" ? "LOCKED" : "BELUM TERBUKA")}</small></div>
      </article>`;
    }).join("");
  }

  function currentStreakValue() {
    if (!data.lastActiveDate) return 0;
    const gap = dateDifference(data.lastActiveDate, dateKey());
    return gap !== null && gap > 1 ? 0 : data.currentStreak;
  }

  function renderStreakCalendar() {
    const host = $("#streakCalendar");
    if (!host) return;
    const parts = jakartaDateParts();
    const first = new Date(Date.UTC(parts.year, parts.month - 1, 1));
    const daysInMonth = new Date(Date.UTC(parts.year, parts.month, 0)).getUTCDate();
    const offset = (first.getUTCDay() + 6) % 7;
    const today = dateKey();
    const active = new Set(data.activeDates || []);
    const isEnglish = interfaceLanguage() === "en";
    const names = isEnglish ? ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] : ["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"];
    const cells = names.map(name => `<span class="streak-calendar-weekday">${name}</span>`);
    for (let i = 0; i < offset; i++) cells.push('<span class="streak-calendar-day is-empty" aria-hidden="true"></span>');
    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const classes = ["streak-calendar-day", active.has(key) ? "is-active" : "", key === today ? "is-today" : ""].filter(Boolean).join(" ");
      cells.push(`<span class="${classes}" ${active.has(key) ? 'title="Hari aktif"' : ''}>${day}</span>`);
    }
    host.innerHTML = cells.join("");
    const title = $("#streakCalendarTitle");
    if (title) title.textContent = new Intl.DateTimeFormat(isEnglish ? "en-US" : "id-ID", { month: "long", year: "numeric", timeZone: TIME_ZONE }).format(new Date());
  }

  function renderCoinHistory() {
    const host = $("#coinsHistory");
    if (!host) return;
    const entries = data.coinHistory || [];
    if (!entries.length) {
      host.innerHTML = `<p class="reward-muted">${tx("No coins have been earned from missions yet. Complete one of the activities above to start collecting coins.", "Belum ada koin yang diperoleh dari misi. Selesaikan salah satu aktivitas di atas untuk mulai mengumpulkan koin.")}</p>`;
      return;
    }
    host.innerHTML = entries.map(item => {
      const amount = Math.floor(Number(item.amount) || 0);
      const amountText = amount > 0 ? `+${amount}` : amount < 0 ? `−${Math.abs(amount)}` : "0";
      return `<div class="coin-history-row"><span class="coin-history-icon">🪙</span><span class="coin-history-copy"><strong>${escapeHTML(item.label)}</strong><small>${escapeHTML(item.date || "")}</small></span><b class="${amount < 0 ? "is-spent" : ""}">${amountText}</b></div>`;
    }).join("");
  }

  function shopItemIsEquipped(item) {
    if (item.type === "avatar") return data.avatar === item.value;
    return Boolean(data.shopEquipped && data.shopEquipped[item.type] === item.id);
  }

  function shopItemButton(item, founderVault = false) {
    if (item.type === "bundle") {
      const ownedCount = bundleOwnedCount(item);
      const owned = ownedCount === (item.items || []).length;
      if (owned) return `<button class="shop-item-action is-owned" type="button" disabled>${tx("✓ OWNED", "✓ DIMILIKI")}</button>`;
      return `<button class="shop-item-action" type="button" data-shop-action="buy" data-item-id="${item.id}">${tx("BUY BUNDLE", "BELI PAKET")} <span>Σ ${item.price}</span></button>`;
    }
    const owned = data.shopInventory.includes(item.id);
    const equipped = shopItemIsEquipped(item);
    if (!owned && !founderVault) return `<button class="shop-item-action" type="button" data-shop-action="buy" data-item-id="${item.id}">${tx("BUY", "BELI")} <span>Σ ${item.price}</span></button>`;
    if (equipped) return `<button class="shop-item-action is-equipped" type="button" disabled>${tx("✓ EQUIPPED", "✓ TERPASANG")}</button>`;
    return `<button class="shop-item-action is-owned" type="button" data-shop-action="toggle" data-item-id="${item.id}">${item.type === "avatar" ? tx("USE AVATAR", "GUNAKAN AVATAR") : tx("EQUIP ITEM", "PASANG ITEM")} ↗</button>`;
  }

  function renderShop() {
    const grid = $("#sigmaShopGrid");
    if (!grid) return;
    const visibleItems = SHOP_ITEMS.filter(item => activeShopFilter === "all" || item.category === activeShopFilter);
    grid.innerHTML = visibleItems.map((item, index) => {
      const owned = itemIsOwned(item);
      const equipped = item.type !== "bundle" && shopItemIsEquipped(item);
      const ownedCount = item.type === "bundle" ? bundleOwnedCount(item) : 0;
      const state = equipped ? tx("EQUIPPED", "TERPASANG") : owned ? tx("OWNED", "DIMILIKI") : item.type === "bundle" && ownedCount ? `${ownedCount}/${item.items.length} ${tx("OWNED", "DIMILIKI")}` : item.rarity;
      const artType = item.type === "bundle" ? "bundle" : item.type;
      return `<article class="shop-item-card ${owned ? "is-owned" : ""} ${equipped ? "is-equipped" : ""}">
        <div class="shop-item-art shop-art-${artType} shop-art-${item.id}">
          <span class="shop-art-glow" aria-hidden="true"></span><span class="shop-art-icon" aria-hidden="true">${item.icon}</span>
          <span class="shop-art-state">${state}</span><span class="shop-art-index">SIGMA / ${String(index + 1).padStart(2, "0")}</span>
        </div>
        <div class="shop-item-info"><div class="shop-item-meta"><span>${item.category.toUpperCase()}</span><b>${item.rarity}</b></div>
          <h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(itemDescription(item))}</p>
          <div class="shop-item-footer"><strong class="shop-item-price">Σ ${item.price}</strong>${shopItemButton(item)}</div>
        </div>
      </article>`;
    }).join("");
    const count = $("#shopItemCount");
    if (count) count.textContent = `${String(visibleItems.length).padStart(2, "0")} ITEMS`;
    const balance = $("#shopCoinsBalance");
    if (balance) balance.textContent = isFounder() ? "∞" : String(data.sigmaCoins);

    const inventoryHost = $("#sigmaShopInventory");
    const inventoryItems = SHOP_ITEMS.filter(item => item.type !== "bundle" && data.shopInventory.includes(item.id));
    const inventoryCount = $("#shopInventoryCount");
    if (inventoryCount) inventoryCount.textContent = `${inventoryItems.length} ${tx("OWNED", "DIMILIKI")}`;
    if (inventoryHost) {
      inventoryHost.innerHTML = inventoryItems.length ? inventoryItems.map(item => {
        const equipped = shopItemIsEquipped(item);
        return `<article class="shop-inventory-item ${equipped ? "is-equipped" : ""}">
          <span class="shop-inventory-icon">${item.icon}</span><span class="shop-inventory-copy"><strong>${escapeHTML(item.name)}</strong><small>${item.category.toUpperCase()} · ${equipped ? (item.type === "avatar" ? tx("ACTIVE AVATAR", "AVATAR AKTIF") : tx("IN USE", "SEDANG DIPAKAI")) : tx("STORED", "TERSIMPAN")}</small></span>
          <button type="button" data-shop-action="toggle" data-item-id="${item.id}" class="shop-inventory-action">${equipped ? tx("UNEQUIP", "LEPAS") : item.type === "avatar" ? tx("USE", "GUNAKAN") : tx("EQUIP", "PASANG")}</button>
        </article>`;
      }).join("") : `<p class="reward-muted">${tx("No items yet. Explore the catalog above to start collecting.", "Belum ada item. Jelajahi katalog di atas untuk mulai mengoleksi.")}</p>`;
    }

    const equippedHost = $("#shopEquippedSummary");
    if (equippedHost) {
      const equippedItems = ["frame", "title", "theme"].map(type => {
        const item = SHOP_ITEMS.find(entry => entry.id === data.shopEquipped?.[type]);
        const isPrivateFounderItem = FOUNDER_ITEMS.some(entry => entry.id === data.shopEquipped?.[type]);
        return `<span><small>${type.toUpperCase()}</small><b>${item ? escapeHTML(item.name) : isPrivateFounderItem ? "EXCLUSIVE" : "DEFAULT"}</b></span>`;
      }).join("");
      equippedHost.innerHTML = equippedItems;
    }

    const themeItem = COSMETIC_ITEMS.find(item => item.id === data.shopEquipped?.theme);
    if (themeItem?.theme) document.body.dataset.sigmaShopTheme = themeItem.theme;
    else delete document.body.dataset.sigmaShopTheme;
    const profileHost = $("#rewardsProfileCard");
    if (profileHost) profileHost.innerHTML = profileCardMarkup(publicPayloadWithoutTimestamp(), interfaceLanguage() === "en" ? (currentUser ? "PUBLIC PROFILE" : "LOCAL PROFILE") : (currentUser ? "PROFIL PUBLIK" : "PROFIL LOKAL"), data.shopEquipped);
  }

  function renderFounderVault() {
    const panel = $("#founderVaultPanel");
    const grid = $("#founderVaultGrid");
    if (!panel || !grid) return;
    panel.classList.toggle("hidden", !isFounder());
    if (!isFounder()) return;
    grid.innerHTML = FOUNDER_ITEMS.map(item => {
      const equipped = shopItemIsEquipped(item);
      return `<article class="founder-vault-item ${equipped ? "is-equipped" : ""}">
        <span>${item.icon}</span><div><small>FOUNDER ONLY</small><strong>${escapeHTML(item.name)}</strong><p>${escapeHTML(itemDescription(item))}</p></div>
        ${shopItemButton(item, true)}
      </article>`;
    }).join("");
  }

  function handleShopAction(button) {
    const item = SHOP_ITEMS.find(entry => entry.id === button.dataset.itemId) || FOUNDER_ITEMS.find(entry => entry.id === button.dataset.itemId);
    if (!item || !data) return;
    const owned = item.type === "bundle" ? itemIsOwned(item) : data.shopInventory.includes(item.id);
    if (!owned && item.type !== "bundle" && FOUNDER_ITEMS.some(entry => entry.id === item.id)) return;

    if (!owned && item.type === "bundle") {
      const price = Math.max(0, Number(item.price) || 0);
      if (!isFounder() && data.sigmaCoins < price) {
        toast(tx(`Not enough coins. You need ${price - data.sigmaCoins} more coins.`, `Koin belum cukup. Kamu butuh ${price - data.sigmaCoins} koin lagi.`));
        return;
      }
      const accepted = window.confirm(isFounder()
        ? tx(`Claim ${item.name} with Founder Infinite Coins?`, `Ambil ${item.name} dengan Founder Infinite Coins?`)
        : tx(`Buy ${item.name} for ${price} Sigma Coins? The bundle will unlock all included items.`, `Beli ${item.name} seharga ${price} Sigma Coins? Paket akan membuka item-item di dalamnya.`));
      if (!accepted) return;
      const missing = (item.items || []).filter(id => !data.shopInventory.includes(id));
      if (!isFounder()) {
        data.sigmaCoins -= price;
        data.coinHistory = [{ id: `shop-${Date.now()}`, amount: -price, label: `Paket: ${item.name}`, date: dateKey() }, ...(data.coinHistory || [])].slice(0, 40);
      }
      data.shopInventory.push(...missing);
      persist();
      toast(tx(`${item.name} unlocked! ${missing.length} new items were added to your inventory.`, `${item.name} terbuka! ${missing.length} item baru masuk inventaris.`));
      return;
    }

    if (!owned) {
      if (!isFounder() && data.sigmaCoins < item.price) {
        toast(tx(`Not enough coins. You need ${item.price - data.sigmaCoins} more coins.`, `Koin belum cukup. Kamu butuh ${item.price - data.sigmaCoins} koin lagi.`));
        return;
      }
      const accepted = window.confirm(isFounder()
        ? tx(`Claim ${item.name} for free with Founder Infinite Coins?`, `Ambil ${item.name} secara gratis dengan Founder Infinite Coins?`)
        : tx(`Buy ${item.name} for ${item.price} Sigma Coins? Coins will be deducted from your virtual balance.`, `Beli ${item.name} seharga ${item.price} Sigma Coins? Koin akan dipotong dari saldo virtualmu.`));
      if (!accepted) return;
      if (!isFounder()) {
        data.sigmaCoins -= item.price;
        data.coinHistory = [{ id: `shop-${Date.now()}`, amount: -item.price, label: `Belanja: ${item.name}`, date: dateKey() }, ...(data.coinHistory || [])].slice(0, 40);
      }
      data.shopInventory.push(item.id);
      persist();
      toast(tx(`${item.name} was purchased and added to your inventory.`, `${item.name} berhasil dibeli dan masuk inventaris.`));
      return;
    }

    if (shopItemIsEquipped(item)) {
      if (item.type === "avatar") data.avatar = AVATARS[0];
      else data.shopEquipped[item.type] = "";
      toast(tx(`${item.name} was unequipped.`, `${item.name} dilepas.`));
    } else {
      if (item.type === "avatar") data.avatar = item.value;
      else data.shopEquipped[item.type] = item.id;
      toast(tx(`${item.name} was equipped successfully.`, `${item.name} berhasil dipasang.`));
    }
    persist();
  }

  function render() {
    if (!data) return;
    ensureCurrentDay();
    const level = levelForXP(data.xp);
    const currentLevelXP = data.xp % 100;
    const reads = Math.min(data.missions.readUrls.length, MAX_READS_PER_DAY);
    const read1Done = reads >= 1;
    const read2Done = reads >= 2;
    const crosswordDone = data.missions.crosswordCompleted;
    const profile = publicPayloadWithoutTimestamp();
    const streakNow = currentStreakValue();
    const homeStreak = $("#homeStreakValue");
    const homeCoins = $("#homeCoinsValue");
    const rewardsCoins = $("#rewardsCoins");
    if (homeStreak) homeStreak.textContent = String(streakNow);
    const homeStreakUnit = $("#homeStreakUnit");
    if (homeStreakUnit) homeStreakUnit.textContent = interfaceLanguage() === "en" ? (streakNow === 1 ? "day" : "days") : "hari";
    const homeFlame = $("#homeStreakFlame");
    if (homeFlame) {
      homeFlame.classList.toggle("is-lit", streakNow > 0);
      homeFlame.classList.toggle("is-unlit", streakNow <= 0);
      homeFlame.setAttribute("aria-label", interfaceLanguage() === "en" ? `${streakNow}-day streak` : `Streak ${streakNow} hari`);
    }
    if (homeCoins) homeCoins.textContent = isFounder() ? "∞" : String(data.sigmaCoins);
    if (rewardsCoins) rewardsCoins.textContent = isFounder() ? "∞" : String(data.sigmaCoins);
    const coinStatus = $("#rewardsCoinStatus");
    if (coinStatus) coinStatus.textContent = currentUser
      ? tx("Your beta balance is saved with your Google account progress.", "Saldo beta tersimpan di progres akun Google.")
      : tx("Local mode: sign in with Google to sync your progress.", "Mode lokal: masuk Google untuk menyinkronkan progres.");
    const profileHost = $("#rewardsProfileCard");
    if (profileHost) profileHost.innerHTML = profileCardMarkup(profile, interfaceLanguage() === "en" ? (currentUser ? "PUBLIC PROFILE" : "LOCAL PROFILE") : (currentUser ? "PROFIL PUBLIK" : "PROFIL LOKAL"), data.shopEquipped);

    const levelText = $("#rewardsLevel");
    const xpText = $("#rewardsXP");
    const streakText = $("#rewardsStreak");
    const bestText = $("#rewardsBestStreak");
    const daysText = $("#rewardsActiveDays");
    const progress = $("#rewardsLevelProgress");
    const progressText = $("#rewardsLevelProgressText");
    if (levelText) levelText.textContent = `${level} · ${titleForLevel(level)}`;
    if (xpText) xpText.textContent = `${data.xp} XP`;
    if (streakText) streakText.textContent = String(streakNow);
    if (bestText) bestText.textContent = String(data.bestStreak);
    if (daysText) daysText.textContent = String(data.totalActiveDays);

    const streakCurrent = $("#streakPageCurrent");
    const streakMessage = $("#streakPageMessage");
    const streakStatCurrent = $("#streakStatCurrent");
    const streakStatBest = $("#streakStatBest");
    const streakStatActive = $("#streakStatActive");
    const streakStatLast = $("#streakStatLast");
    if (streakCurrent) streakCurrent.textContent = String(streakNow);
    if (streakMessage) streakMessage.textContent = streakNow > 0
      ? tx("Great work! Keep your daily streak alive.", "Bagus! Pertahankan aktivitas harianmu.")
      : tx("Complete one daily activity to light your streak.", "Selesaikan satu aktivitas harian untuk memulai streak.");
    const flameStage = $("#streakFlameStage");
    if (flameStage) {
      flameStage.classList.toggle("is-lit", streakNow > 0);
      flameStage.classList.toggle("is-unlit", streakNow <= 0);
      flameStage.dataset.streakState = streakNow > 0 ? "active" : "inactive";
    }
    const flameStatus = $("#streakFlameStatus");
    if (flameStatus) flameStatus.textContent = streakNow > 0
      ? tx(`Your flame is alive — ${streakNow} ${streakNow === 1 ? "day" : "days"} in a row. Keep it going!`, `Apimu menyala — ${streakNow} hari berturut-turut. Pertahankan!`)
      : tx("Your flame is waiting for its first spark.", "Apimu menunggu aktivitas pertamamu.");
    const streakUnit = $("#streakPageUnit");
    if (streakUnit) streakUnit.textContent = interfaceLanguage() === "en" ? (streakNow === 1 ? "DAY" : "DAYS") : "HARI";
    if (streakStatCurrent) streakStatCurrent.textContent = String(streakNow);
    if (streakStatBest) streakStatBest.textContent = String(data.bestStreak);
    if (streakStatActive) streakStatActive.textContent = String(data.totalActiveDays);
    if (streakStatLast) streakStatLast.textContent = data.lastActiveDate || "—";
    renderStreakCalendar();

    const coinsPageBalance = $("#coinsPageBalance");
    const coinsPageStatus = $("#coinsPageStatus");
    if (coinsPageBalance) coinsPageBalance.textContent = isFounder() ? "∞" : String(data.sigmaCoins);
    if (coinsPageStatus) coinsPageStatus.textContent = currentUser
      ? tx("Connected to your Google account progress.", "Terhubung ke progres akun Google.")
      : tx("Local mode: sign in with Google to sync your balance.", "Mode lokal: masuk Google untuk menyinkronkan saldo.");
    renderCoinHistory();
    renderShop();
    renderFounderVault();
    if (progress) progress.style.width = `${currentLevelXP}%`;
    if (progressText) progressText.textContent = interfaceLanguage() === "en"
      ? `${currentLevelXP} / 100 XP to level ${level + 1}`
      : `${currentLevelXP} / 100 XP menuju level ${level + 1}`;

    const missions = $("#rewardsMissions");
    if (missions) missions.innerHTML = [
      missionCard(tx("Explore the news", "Jelajahi berita"), tx("Open a news story on the publisher's website and return after at least 30 seconds.", "Buka satu berita dari situs penerbit dan kembali setelah setidaknya 30 detik."), reads, 1, 10, read1Done),
      missionCard(tx("Read a second article", "Baca berita kedua"), tx("Visit a different story for at least 30 seconds.", "Kunjungi berita berbeda selama minimal 30 detik."), reads, 2, 10, read2Done),
      missionCard(tx("Puzzle challenge", "Tantangan teka-teki"), tx("Correctly complete all clues in the daily crossword.", "Isi semua jawaban teka-teki silang harian dengan benar."), crosswordDone ? 1 : 0, 1, 20, crosswordDone)
    ].join("");

    const achievementHost = $("#rewardsAchievements");
    if (achievementHost) achievementHost.innerHTML = renderAchievements();
    const count = $("#rewardsAchievementCount");
    const visibleAchievementTotal = ACHIEVEMENTS.filter(item => !item.founderOnly || isFounder()).length;
    const visibleUnlocked = data.achievements.filter(id => ACHIEVEMENTS.some(item => item.id === id && (!item.founderOnly || isFounder()))).length;
    if (count) count.textContent = interfaceLanguage() === "en"
      ? `${visibleUnlocked} / ${visibleAchievementTotal} unlocked`
      : `${visibleUnlocked} / ${visibleAchievementTotal} terbuka`;

    const loginNotice = $("#rewardsLoginNotice");
    if (loginNotice) loginNotice.classList.toggle("hidden", Boolean(currentUser));
    const nameInput = $("#rewardsDisplayName");
    if (nameInput && document.activeElement !== nameInput) nameInput.value = data.displayName;
    $$('[data-reward-avatar="🦅"]').forEach(button => button.classList.toggle("hidden", !isFounder()));
    $$('[data-reward-avatar]').forEach(button => {
      button.classList.toggle("selected", button.dataset.rewardAvatar === data.avatar);
      button.setAttribute("aria-pressed", String(button.dataset.rewardAvatar === data.avatar));
    });
    const shareButton = $("#shareRewardsProfile");
    if (shareButton) shareButton.disabled = !currentUser;

    const sync = $("#rewardsSyncStatus");
    if (sync && !currentUser) sync.textContent = tx("Local mode: sign in with Google to save progress and publish your profile.", "Mode lokal: masuk dengan Google untuk menyimpan progres dan menerbitkan profil.");

    renderLeaderboard();
    // Translate only the sections updated by this render. No global observer is used.
    window.refreshSigmaLocalization?.([
      $("#homePage"), $("#rewardsPage"), $("#streakPage"), $("#coinsPage"), $("#shopPage")
    ]);
  }

  window.refreshSigmaRewardsLanguage = render;

  function publicPayloadWithoutTimestamp() {
    const level = levelForXP(data.xp);
    return {
      displayName: data.displayName, avatar: data.avatar,
      xp: data.xp, weeklyXP: data.weeklyXP, level,
      title: titleForLevel(level), currentStreak: data.currentStreak,
      bestStreak: data.bestStreak, activeDays: data.totalActiveDays,
      achievementIds: data.achievements.slice(0, 20)
    };
  }

  function renderLeaderboard() {
    const host = $("#rewardsLeaderboard");
    if (!host) return;
    if (!db) {
      host.innerHTML = `<p class="reward-muted">${tx("The leaderboard will be available once Firebase is ready.", "Papan peringkat tersedia setelah Firebase siap.")}</p>`;
      return;
    }
    if (leaderboardLoading || Date.now() - leaderboardFetchedAt < 45_000) return;
    leaderboardLoading = true;
    leaderboardFetchedAt = Date.now();
    host.innerHTML = `<p class="reward-muted">${tx("Loading the weekly leaderboard…", "Memuat peringkat mingguan…")}</p>`;
    db.collection("publicProfiles").orderBy("weeklyXP", "desc").limit(10).get()
      .then(snapshot => {
        if (snapshot.empty) {
          host.innerHTML = `<p class="reward-muted">${tx("No public profiles yet. The first profile will appear after someone signs in and saves it.", "Belum ada profil publik. Profil pertama akan muncul setelah pengguna masuk dan menyimpan profilnya.")}</p>`;
          return;
        }
        host.innerHTML = snapshot.docs.map((doc, index) => {
          const item = doc.data() || {};
          const isSelf = currentUser && doc.id === currentUser.uid;
          return `<div class="reward-leader-row ${isSelf ? "is-self" : ""}">
            <span class="reward-rank">${index + 1}</span><span class="reward-leader-avatar">${escapeHTML(item.avatar || "🛰️")}</span>
            <span class="reward-leader-name"><strong>${escapeHTML(item.displayName || (interfaceLanguage() === "en" ? "Sigma Reader" : "Pembaca Sigma"))}${isSelf ? (interfaceLanguage() === "en" ? " (You)" : " (Kamu)") : ""}</strong><small>Level ${Number(item.level) || 1} · ${escapeHTML(isSelf && isFounder() ? "Founder" : (item.title || (interfaceLanguage() === "en" ? "Newcomer" : "Pembaca Baru")))}</small></span>
            <b>${Number(item.weeklyXP) || 0} XP</b>
          </div>`;
        }).join("");
      })
      .catch(error => {
        console.warn("Sigma Rewards leaderboard unavailable:", error);
        host.innerHTML = `<p class="reward-muted">${tx("The leaderboard could not be loaded. Check the publicProfiles access rules in the README.", "Belum dapat memuat peringkat. Periksa aturan akses publicProfiles di README.")}</p>`;
      })
      .finally(() => { leaderboardLoading = false; });
  }

  function completeRead(url) {
    if (!data || !url) return;
    ensureCurrentDay();
    if (data.missions.readUrls.includes(url) || data.missions.readUrls.length >= MAX_READS_PER_DAY) return;
    data.missions.readUrls.push(url);
    data.totalCompletedReads += 1;
    markActiveDay();
    addXP(10);
    addCoins(10, "Misi membaca berita");
    checkAchievements();
    persist();
    toast("Misi berita selesai! +10 XP · +10 Sigma Coins");
  }

  function processPendingRead() {
    let pending;
    try { pending = JSON.parse(localStorage.getItem(STORAGE_PREFIX + "pending_read") || "null"); }
    catch (_) { pending = null; }
    if (!pending || typeof pending.url !== "string" || !Number.isFinite(pending.startedAt)) return;
    const elapsed = Date.now() - pending.startedAt;
    if (pending.date !== dateKey()) {
      localStorage.removeItem(STORAGE_PREFIX + "pending_read");
      return;
    }
    if (elapsed < READ_DURATION_MS) {
      window.clearTimeout(processPendingRead.timer);
      processPendingRead.timer = window.setTimeout(processPendingRead, READ_DURATION_MS - elapsed);
      return;
    }
    if (elapsed > 6 * 60 * 60 * 1000) {
      localStorage.removeItem(STORAGE_PREFIX + "pending_read");
      return;
    }
    localStorage.removeItem(STORAGE_PREFIX + "pending_read");
    completeRead(pending.url);
  }

  function beginReadTracking(event) {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    const card = target?.closest("[data-publisher-card]");
    if (!card || target.closest("button, input, select, label")) return;
    const clickedAnchor = target.closest("a");
    if (clickedAnchor && !clickedAnchor.matches("[data-publisher-link]")) return;
    const url = clickedAnchor?.getAttribute("href") || card.getAttribute("data-publisher-card");
    if (!url || !/^https?:\/\//i.test(url)) return;
    try {
      localStorage.setItem(STORAGE_PREFIX + "pending_read", JSON.stringify({ url, startedAt: Date.now(), date: dateKey() }));
    } catch (_) { return; }
    window.clearTimeout(processPendingRead.timer);
    processPendingRead.timer = window.setTimeout(processPendingRead, READ_DURATION_MS);
  }

  function completeCrossword() {
    if (!data) return;
    ensureCurrentDay();
    if (data.missions.crosswordCompleted) {
      toast("Teka-teki hari ini sudah dihitung.");
      return;
    }
    data.missions.crosswordCompleted = true;
    markActiveDay();
    addXP(20);
    addCoins(20, "Menyelesaikan Daily Crossword");
    unlock("first_crossword");
    checkAchievements();
    persist();
    toast("Teka-teki selesai! +20 XP · +20 Sigma Coins");
  }

  function saveProfile() {
    const input = $("#rewardsDisplayName");
    const name = input ? input.value.trim() : data.displayName;
    if (!/^[A-Za-z0-9À-ÿ _.-]{3,20}$/.test(name)) {
      toast("Nama publik harus 3–20 karakter. Gunakan huruf, angka, spasi, titik, _ atau -.");
      input?.focus();
      return;
    }
    data.displayName = name;
    persist();
    if (currentUser) toast("Profil publik berhasil diperbarui.");
    else toast("Profil tersimpan di perangkat ini. Login Google untuk menerbitkannya.");
  }

  async function shareProfile() {
    if (!currentUser) {
      toast("Masuk dengan Google terlebih dahulu untuk membagikan profil.");
      return;
    }
    const link = `${window.location.origin}${window.location.pathname}?profile=${encodeURIComponent(currentUser.uid)}#rewards`;
    try {
      await navigator.clipboard.writeText(link);
      toast("Tautan profil publik berhasil disalin.");
    } catch (_) {
      window.prompt("Salin tautan profil publik ini:", link);
    }
  }

  async function loadSharedProfile(uid) {
    const panel = $("#sharedProfilePanel");
    const host = $("#sharedProfileContent");
    if (!panel || !host || !db || !/^[A-Za-z0-9_-]{10,160}$/.test(uid)) return;
    panel.classList.remove("hidden");
    host.innerHTML = `<p class="reward-muted">Memuat profil publik…</p>`;
    try {
      const snapshot = await db.collection("publicProfiles").doc(uid).get();
      if (!snapshot.exists) {
        host.innerHTML = `<p class="reward-muted">Profil tidak ditemukan atau belum dipublikasikan.</p>`;
        return;
      }
      host.innerHTML = profileCardMarkup(snapshot.data() || {}, "PROFIL PUBLIK SIGMA");
    } catch (error) {
      console.error("Public profile fetch failed:", error);
      host.innerHTML = `<p class="reward-muted">Profil belum dapat dimuat. Periksa Firestore Rules.</p>`;
    }
  }

  function applyFounderBenefits() {
    if (!data || !isFounder()) return;
    for (const item of FOUNDER_ITEMS) {
      if (!data.shopInventory.includes(item.id)) data.shopInventory.push(item.id);
    }
    data.avatar = "🦅";
    if (!Array.isArray(data.achievements)) data.achievements = [];
    if (!data.achievements.includes("sigma_founder")) data.achievements.push("sigma_founder");
    data.shopEquipped.frame = "founder-frame";
    data.shopEquipped.theme = "founder-theme";
    data.shopEquipped.title = "founder-title";
  }

  async function handleAuth(user) {
    currentUser = user || null;
    if (!db && window.firebase?.apps?.length) {
      try { db = firebase.firestore(); } catch (_) { db = null; }
    }
    if (!user) {
      activeStorageKey = STORAGE_PREFIX + "guest";
      data = loadLocal(activeStorageKey);
      render();
      if (profileRouteUid) loadSharedProfile(profileRouteUid);
      return;
    }

    activeStorageKey = STORAGE_PREFIX + user.uid;
    const localUserData = loadLocal(activeStorageKey);
    const guestData = data || loadLocal(STORAGE_PREFIX + "guest");
    data = localUserData;
    applyFounderBenefits();
    saveLocal();
    render();

    try {
      if (!db) throw new Error("Firestore belum siap");
      const snapshot = await db.collection("users").doc(user.uid).get();
      const cloudData = snapshot.exists ? snapshot.data()?.sigmaRewards : null;
      if (cloudData && typeof cloudData === "object") data = cleanData(cloudData);
      else if (localStorage.getItem(activeStorageKey)) data = localUserData;
      else data = cleanData(guestData);
      applyFounderBenefits();
      saveLocal();
      await db.collection("users").doc(user.uid).set({ sigmaRewards: data }, { merge: true });
      await db.collection("publicProfiles").doc(user.uid).set(publicPayload());
      render();
      const status = $("#rewardsSyncStatus");
      if (status) status.textContent = isFounder()
        ? tx("Founder account recognized. Founder Vault and Infinite Coins are active.", "Akun pendiri terdeteksi. Founder Vault dan Infinite Coins aktif pada sesi ini.")
        : tx("Signed in. Founder-only items appear only on the original founder Google account.", "Login aktif. Item Founder hanya muncul pada akun Google pendiri yang asli.");
      if (profileRouteUid) loadSharedProfile(profileRouteUid);
      renderLeaderboard();
    } catch (error) {
      console.error("Sigma Rewards account load failed:", error);
      applyFounderBenefits();
      saveLocal();
      render();
      const status = $("#rewardsSyncStatus");
      if (status) status.textContent = isFounder()
        ? tx("Founder account recognized. Founder Vault and Infinite Coins are active on this device; cloud sync is unavailable.", "Akun pendiri terdeteksi. Founder Vault dan Infinite Coins aktif di perangkat ini; sinkronisasi cloud belum berhasil.")
        : tx("Rewards could not connect to the cloud. Check the Firestore Rules in the README. Founder-only items require the original founder Google account.", "Data Rewards belum tersambung ke cloud. Periksa Firestore Rules pada README. Item Founder memerlukan akun Google pendiri yang asli.");
    }
  }

  function bind() {
    $("#rewardsProfileForm")?.addEventListener("submit", event => {
      event.preventDefault();
      saveProfile();
    });
    $("#shareRewardsProfile")?.addEventListener("click", shareProfile);
    $("#sigmaShopGrid")?.addEventListener("click", event => {
      const button = event.target.closest("[data-shop-action]");
      if (button) handleShopAction(button);
    });
    $("#sigmaShopInventory")?.addEventListener("click", event => {
      const button = event.target.closest("[data-shop-action]");
      if (button) handleShopAction(button);
    });
    $("#founderVaultGrid")?.addEventListener("click", event => {
      const button = event.target.closest("[data-shop-action]");
      if (button) handleShopAction(button);
    });
    $(".shop-filters")?.addEventListener("click", event => {
      const button = event.target.closest("[data-shop-filter]");
      if (!button) return;
      activeShopFilter = button.dataset.shopFilter || "all";
      $$("[data-shop-filter]").forEach(filter => filter.classList.toggle("is-active", filter === button));
      renderShop();
    });
    $("#rewardsAvatarChoices")?.addEventListener("click", event => {
      const button = event.target.closest("[data-reward-avatar]");
      if (!button || !AVATARS.includes(button.dataset.rewardAvatar)) return;
      if (button.dataset.rewardAvatar === "🦅" && !isFounder()) return;
      data.avatar = button.dataset.rewardAvatar;
      persist();
    });
    document.addEventListener("click", beginReadTracking, true);

    document.addEventListener("sigma:crossword-completed", completeCrossword);

    const originalShowPage = window.showPage;
    if (typeof originalShowPage === "function") {
      window.showPage = function (pageName) {
        const result = originalShowPage.apply(this, arguments);
        if (["rewards", "streak", "coins", "shop"].includes(pageName)) render();
        return result;
      };
    }

    window.addEventListener("pageshow", processPendingRead);
    window.addEventListener("focus", processPendingRead);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") processPendingRead();
    });
  }

  function init() {
    data = loadLocal(activeStorageKey);
    profileRouteUid = new URLSearchParams(window.location.search).get("profile");
    bind();
    render();

    if (window.firebase?.apps?.length) {
      try {
        db = firebase.firestore();
        firebase.auth().onAuthStateChanged(handleAuth);
      } catch (error) {
        console.warn("Sigma Rewards Firebase initialization pending:", error);
      }
    }
    if (profileRouteUid && typeof window.showPage === "function") window.showPage("rewards");
    processPendingRead();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();

  window.renderSigmaRewards = render;
})();
