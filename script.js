/* SIGMA F DAILY TIMES — device-aware theme startup */
try {
  const key = "sigfon_world_settings_v1";
  const saved = JSON.parse(localStorage.getItem(key) || "{}");
  if (!localStorage.getItem("sigfon_world_theme_migrated_v1")) {
    // Earlier builds forced Bright on every visit; reset that forced value once.
    if (saved.theme === "bright") saved.theme = "system";
    localStorage.setItem(key, JSON.stringify(saved));
    localStorage.setItem("sigfon_world_theme_migrated_v1", "1");
  }
  const requested = saved.theme || "system";
  const resolved = requested === "system"
    ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "bright" : "dark")
    : requested;
  document.documentElement.dataset.theme = resolved;
} catch (_) { document.documentElement.dataset.theme = "dark"; }
(() => {
  let loaderFinished = false;
  const finishLoader = () => {
    if (loaderFinished) return;
    loaderFinished = true;
    const loader = document.getElementById("loader");
    if (loader) {
      loader.classList.add("finished");
      window.setTimeout(() => loader.remove(), 650);
    }
  };
  // Hide the startup screen after the document is ready; keep a fallback
  // in case a remote resource delays the browser's full load event.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", finishLoader, { once: true });
  } else {
    finishLoader();
  }
  window.addEventListener("load", finishLoader, { once: true });
  window.setTimeout(finishLoader, 8000);
})();


/* =========================================================
   SIGMA F DAILY TIMES — APP.JS
   Full front-end controller for index.html + style.css
   News is fetched through the Cloudflare Worker proxy.
========================================================= */

"use strict";

/* -------------------- CONFIG -------------------- */
const CONFIG = {
  workerBase: "https://noisy-sky-f1f7.darkeagle-15000.workers.dev",
  pageSize: 10,
  timezone: "Asia/Jakarta",
  bookmarkStorageKey: "sigfon_world_bookmarks_v1"
};

const state = {
  articles: [],
  bookmarks: loadBookmarks(),
  category: "general",
  query: "",
  page: 1,
  totalArticles: 0, // API-reported total matches, used only for pagination
  totalPages: 1,
  loading: false,
  puzzle: [],
  settings: null
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* -------------------- UTILITIES -------------------- */
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function safeHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}

function articleImage(article) {
  return safeHttpUrl(article?.image) ||
    "https://placehold.co/1200x750/19191d/e9e9ec?text=SIGMA+F+DAILY+TIMES";
}

function formatDate(value) {
  if (!value) return "DATE UNAVAILABLE";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "DATE UNAVAILABLE";
  return date.toLocaleDateString(state.settings?.language === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: CONFIG.timezone
  });
}

function setStatus(message) {
  const status = $("#newsStatus");
  if (status) status.textContent = message;
}

function showToast(message) {
  const toast = $("#sigmaNotification");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.refreshSigmaLocalization?.(toast);
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function setLoading(isLoading) {
  // News fetching is separate from the one-time startup splash screen.
  // Never re-open #loader here: doing so after DOMContentLoaded made the
  // splash cover the whole app whenever the news request started.
  state.loading = isLoading;
  const status = $("#connectionStatus");
  if (status) status.classList.toggle("is-loading", Boolean(isLoading));
}


/* -------------------- INTERFACE LANGUAGE -------------------- */
const UI_TEXT = {
  en: {
    navHome:"HOME",navBookmarks:"BOOKMARKS",navCrossword:"DAILY CROSSWORD",navSettings:"SETTINGS",navAbout:"ABOUT",edition:"INTERNATIONAL EDITION",
    tickerLabel:"LATEST",homeEyebrow:"THE WORLD, IN FOCUS",homeTitle:'News that <span>matters.</span>',homeIntro:"A clear view of the stories shaping the world.",liveDesk:"LIVE NEWS DESK",searchAria:"Search news",searchPlaceholder:"Search international news...",searchButton:"SEARCH",categoriesAria:"News categories",exploreTopic:"EXPLORE BY TOPIC",
    catGeneral:"GENERAL",catWorld:"WORLD",catNation:"NATIONAL",catBusiness:"BUSINESS",catTechnology:"TECHNOLOGY",catEntertainment:"ENTERTAINMENT",catSports:"SPORTS",catScience:"SCIENCE",catHealth:"HEALTH",topStories:"TOP STORIES",todayHeadlines:"Today's headlines",featuredAria:"Featured news",moreExplore:"MORE TO EXPLORE",latestStories:"Latest stories",latestAria:"Latest news articles",quickRead:"QUICK READ",spotlight:"In the spotlight",newsDesk:"THE NEWS DESK",atGlance:"At a glance",articles:"ARTICLES",topics:"TOPICS",saved:"SAVED",statsNote:"Stories are provided by GNews. Full articles remain on their original publisher websites.",
    bookmarkEyebrow:"YOUR READING LIST",bookmarkTitle:'Saved <span>stories.</span>',bookmarkIntro:"Articles you have bookmarked on this device.",emptyBookmarks:"You have not saved any articles yet.",crosswordEyebrow:"A DAILY LANGUAGE CHALLENGE",crosswordTitle:'Daily <span>crossword.</span>',crosswordIntro:"Read each clue and enter the matching word in the selected language.",puzzleOfDay:"PUZZLE OF THE DAY",dailyWordChallenge:"Daily word challenge",audioAssistant:"AUDIO ASSISTANT",listenClues:"Listen to the clues",ttsInstruction:"Choose a voice action. Use the test button first to check whether your preview supports speech.",testVoice:"▶ TEST VOICE",readAll:"READ ALL CLUES",stopVoice:"■ STOP",across:"ACROSS",down:"DOWN",yourScore:"YOUR SCORE",checkAnswers:"CHECK ANSWERS",reset:"RESET",crosswordFootnote:"The daily puzzle rotates automatically using the Jakarta date. Your answers are checked in the browser.",
    settingsEyebrow:"PERSONALIZE YOUR NEWS DESK",settingsTitle:'Site <span>settings.</span>',settingsIntro:"Adjust how SIGMA F DAILY TIMES looks and how publisher links open. Your choices are saved on this device.",appearance:"APPEARANCE",readingExperience:"Reading experience",languageLabel:"Interface and news language",languageHelp:"Choose English or Indonesian for menus and news results.",textSize:"Text size",textSizeHelp:"Choose a comfortable reading size.",redAccent:"Accent color",redAccentHelp:"Keep the site's signature red color.",compactCards:"Compact news cards",compactCardsHelp:"Reduce card spacing to fit more stories on screen.",reduceMotion:"Reduce motion",reduceMotionHelp:"Turn off most moving and animated effects.",newsBehavior:"NEWS BEHAVIOR",publisherLinks:"Publisher links",newTab:"Open articles in a new tab",newTabHelp:"Off by default so links work more reliably inside the site preview.",showTicker:"Show moving headline ticker",showTickerHelp:"Display the scrolling headlines above the news feed.",aboutArticleContent:"About article content",articleContentHelp:"News cards show the headline and preview supplied by GNews. Selecting a story opens the original publisher. Full article access depends on that publisher.",saveSettings:"SAVE SETTINGS",restoreDefaults:"RESTORE DEFAULTS",settingsStored:"Settings are stored on this device.",aboutEyebrow:"ABOUT THIS PROJECT",aboutTitle:'Independent look. <span>Global view.</span>',aboutBrand:"About SIGMA F DAILY TIMES",aboutText1:"SIGMA F DAILY TIMES is an independent daily-news learning project created to make discovering global stories, exploring different perspectives, saving useful reports, and solving word puzzles easier in one place.",founderStory:'The founder built SIGMA F DAILY TIMES as a hands-on learning project. By studying HTML, CSS, and JavaScript, then connecting a news API and improving the site through repeated testing, the founder turned an idea into a working international news website. The project continues to grow through curiosity, experimentation, and feedback.',aboutText2:"News headlines and previews are supplied by GNews. Selecting an article opens the original publisher's website so readers can view the source directly.",aboutWarning:"Article availability, language, images, summaries, and full-text access depend on the news provider and the original publisher.",creatorLabel:"CREATED BY",creatorRole:"Founder & creator of SIGMA F DAILY TIMES",loadedArticles:"ARTICLES LOADED",pageWord:"PAGE",ofWord:"OF",articleCountNote:"The count shows unique stories loaded on this page, not every article in GNews.",footerLine:"INDEPENDENT NEWS PROJECT · INTERNATIONAL EDITION"
  },
  id: {
    navHome:"BERANDA",navBookmarks:"TERSIMPAN",navCrossword:"TEKA-TEKI HARIAN",navSettings:"PENGATURAN",navAbout:"TENTANG",edition:"EDISI INTERNASIONAL",
    tickerLabel:"TERBARU",homeEyebrow:"DUNIA DALAM SOROTAN",homeTitle:'Berita yang <span>penting.</span>',homeIntro:"Ikhtisar jelas tentang berbagai peristiwa yang membentuk dunia.",liveDesk:"MEJA BERITA LANGSUNG",searchAria:"Cari berita",searchPlaceholder:"Cari berita internasional...",searchButton:"CARI",categoriesAria:"Kategori berita",exploreTopic:"JELAJAHI BERDASARKAN TOPIK",
    catGeneral:"UMUM",catWorld:"DUNIA",catNation:"NASIONAL",catBusiness:"BISNIS",catTechnology:"TEKNOLOGI",catEntertainment:"HIBURAN",catSports:"OLAHRAGA",catScience:"SAINS",catHealth:"KESEHATAN",topStories:"BERITA UTAMA",todayHeadlines:"Berita hari ini",featuredAria:"Berita pilihan",moreExplore:"LEBIH BANYAK",latestStories:"Berita terbaru",latestAria:"Artikel berita terbaru",quickRead:"BACA CEPAT",spotlight:"Sorotan",newsDesk:"MEJA BERITA",atGlance:"Sekilas",articles:"ARTIKEL",topics:"TOPIK",saved:"TERSIMPAN",statsNote:"Berita disediakan oleh GNews. Artikel lengkap tetap tersedia di situs penerbit aslinya.",
    bookmarkEyebrow:"DAFTAR BACAANMU",bookmarkTitle:'Berita <span>tersimpan.</span>',bookmarkIntro:"Artikel yang kamu simpan di perangkat ini.",emptyBookmarks:"Kamu belum menyimpan artikel apa pun.",crosswordEyebrow:"TANTANGAN BAHASA HARIAN",crosswordTitle:'Teka-teki <span>silang harian.</span>',crosswordIntro:"Baca petunjuk, dengarkan pelafalannya, lalu masukkan jawaban sesuai bahasa yang dipilih di pengaturan.",puzzleOfDay:"TEKA-TEKI HARI INI",dailyWordChallenge:"Tantangan kata harian",audioAssistant:"ASISTEN AUDIO",listenClues:"Dengarkan petunjuk",ttsInstruction:"Pilih fitur suara. Tekan tombol tes terlebih dahulu untuk memeriksa dukungan suara di preview.",testVoice:"▶ TES SUARA",readAll:"BACA SEMUA PETUNJUK",stopVoice:"■ BERHENTI",across:"MENDATAR",down:"MENURUN",yourScore:"SKOR KAMU",checkAnswers:"PERIKSA JAWABAN",reset:"ULANGI",crosswordFootnote:"Teka-teki berganti otomatis berdasarkan tanggal Jakarta. Jawaban diperiksa di browser.",
    settingsEyebrow:"ATUR MEJA BERITAMU",settingsTitle:'Pengaturan <span>situs.</span>',settingsIntro:"Atur tampilan SIGMA F DAILY TIMES dan cara tautan penerbit dibuka. Pilihanmu disimpan di perangkat ini.",appearance:"TAMPILAN",readingExperience:"Pengalaman membaca",languageLabel:"Bahasa antarmuka dan berita",languageHelp:"Pilih Bahasa Inggris atau Bahasa Indonesia untuk menu dan hasil berita.",textSize:"Ukuran teks",textSizeHelp:"Pilih ukuran tulisan yang nyaman dibaca.",redAccent:"Warna aksen",redAccentHelp:"Pilih satu dari delapan warna aksen.",compactCards:"Kartu berita ringkas",compactCardsHelp:"Kurangi jarak antarkartu agar lebih banyak berita terlihat.",reduceMotion:"Kurangi animasi",reduceMotionHelp:"Matikan sebagian besar efek gerak dan animasi.",newsBehavior:"PERILAKU BERITA",publisherLinks:"Tautan penerbit",newTab:"Buka artikel di tab baru",newTabHelp:"Nonaktif secara default agar tautan lebih mudah bekerja di preview situs.",showTicker:"Tampilkan ticker berita berjalan",showTickerHelp:"Tampilkan judul berita yang bergerak di atas daftar berita.",aboutArticleContent:"Tentang isi artikel",articleContentHelp:"Kartu berita menampilkan judul dan cuplikan dari GNews. Memilih berita akan membuka situs penerbit aslinya. Akses artikel lengkap bergantung pada penerbit.",saveSettings:"SIMPAN PENGATURAN",restoreDefaults:"KEMBALIKAN DEFAULT",settingsStored:"Pengaturan disimpan di perangkat ini.",aboutEyebrow:"TENTANG PROYEK INI",aboutTitle:'Tampilan mandiri. <span>Wawasan global.</span>',aboutBrand:"Tentang SIGMA F DAILY TIMES",aboutText1:"SIGMA F DAILY TIMES adalah proyek berita harian independen yang dibuat sebagai ruang belajar untuk menemukan berita dunia, memahami berbagai sudut pandang, menyimpan informasi penting, dan bermain teka-teki kata dalam satu tempat.",founderStory:'Pendiri membangun SIGMA F DAILY TIMES sebagai proyek belajar langsung. Dengan mempelajari HTML, CSS, dan JavaScript, menghubungkan API berita, lalu menyempurnakan situs melalui pengujian berulang, pendiri mengembangkan sebuah ide menjadi website berita internasional yang berfungsi. Proyek ini terus berkembang melalui rasa ingin tahu, eksperimen, dan masukan.',aboutText2:"Judul dan cuplikan berita disediakan oleh GNews. Memilih artikel akan membuka situs penerbit aslinya agar pembaca dapat melihat sumber langsung.",aboutWarning:"Ketersediaan artikel, bahasa, gambar, ringkasan, dan akses teks lengkap bergantung pada penyedia berita dan penerbit asli.",creatorLabel:"DIBUAT OLEH",creatorRole:"Pendiri dan pembuat SIGMA F DAILY TIMES",loadedArticles:"ARTIKEL DIMUAT",pageWord:"HALAMAN",ofWord:"DARI",articleCountNote:"Angka ini menunjukkan berita unik yang dimuat di halaman ini, bukan seluruh artikel di GNews.",footerLine:"PROYEK BERITA INDEPENDEN · EDISI INTERNASIONAL"
  }
};

function applyLanguage(language = "en") {
  const lang = language === "id" ? "id" : "en";
  const dictionary = UI_TEXT[lang];
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach(el => {
    const value = dictionary[el.dataset.i18n];
    if (value !== undefined) el.textContent = value;
  });
  $$('[data-i18n-html]').forEach(el => {
    const value = dictionary[el.dataset.i18nHtml];
    if (value !== undefined) el.innerHTML = value;
  });
  $$('[data-i18n-placeholder]').forEach(el => {
    const value = dictionary[el.dataset.i18nPlaceholder];
    if (value !== undefined) el.placeholder = value;
  });
  $$('[data-i18n-aria]').forEach(el => {
    const value = dictionary[el.dataset.i18nAria];
    if (value !== undefined) el.setAttribute('aria-label', value);
  });
  const date = $('#currentDate');
  if (date) date.textContent = new Date().toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:CONFIG.timezone });
  document.title = lang === 'id' ? 'SIGMA F DAILY TIMES — Berita Harian Internasional' : 'SIGMA F DAILY TIMES — International News';
}

/* -------------------- SETTINGS -------------------- */
const DEFAULT_SETTINGS = {
  language: "en",
  textSize: "100",
  accent: "red",
  theme: "system",
  compact: false,
  reduceMotion: false,
  openInNewTab: false,
  showTicker: true
};

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem("sigfon_world_settings_v1") || "{}");
    return { ...DEFAULT_SETTINGS, ...saved };
  } catch (error) {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings() {
  const controls = {
    language: $("#settingLanguage")?.value || DEFAULT_SETTINGS.language,
    textSize: $("#settingTextSize")?.value || DEFAULT_SETTINGS.textSize,
    accent: $("#settingAccent")?.value || DEFAULT_SETTINGS.accent,
    theme: $("#settingTheme")?.value || DEFAULT_SETTINGS.theme,
    compact: Boolean($("#settingCompact")?.checked),
    reduceMotion: Boolean($("#settingReduceMotion")?.checked),
    openInNewTab: Boolean($("#settingNewTab")?.checked),
    showTicker: $("#settingTicker") ? $("#settingTicker").checked : true
  };
  state.settings = controls;
  try { localStorage.setItem("sigfon_world_settings_v1", JSON.stringify(controls)); }
  catch (error) { console.warn("Settings could not be saved:", error); }
  queueSigfonCloudSave();
  applySettings();
  syncTTSLanguage();
  renderCrossword();
  renderNews();
  renderBookmarks();
  renderPopular();
  const status = $("#settingsStatus");
  if (status) status.textContent = sigfonCloudUser ? "Settings saved to your Google account and synced across devices." : "Settings saved on this device. Sign in with Google to sync across devices.";
  showToast("Settings saved.");
}

function applySettings() {
  const s = state.settings || DEFAULT_SETTINGS;
  document.body.classList.toggle("compact-news", Boolean(s.compact));
  document.body.classList.toggle("reduce-motion", Boolean(s.reduceMotion));
  const palette = {red:["#f33245","#cb1e31"],orange:["#f47b20","#c85a0c"],yellow:["#e6c229","#b8950b"],green:["#25b879","#168858"],blue:["#3988ee","#1d62bd"],purple:["#9865df","#7040b4"],pink:["#ed6ca8","#c74380"],brown:["#a87950","#795334"]};
  const colors = palette[s.accent] || palette.red;
  document.documentElement.style.setProperty("--red", colors[0]);
  document.documentElement.style.setProperty("--red-dark", colors[1]);
  const requestedTheme = s.theme || "system";
  const resolvedTheme = requestedTheme === "system"
    ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "bright" : "dark")
    : requestedTheme;
  document.body.dataset.theme = resolvedTheme;
  document.documentElement.dataset.theme = resolvedTheme;
  document.body.classList.toggle("ticker-disabled", !s.showTicker);
  document.documentElement.style.fontSize = `${Number(s.textSize) || 100}%`;
  applyLanguage(s.language || "en");
  const bindings = {
    settingLanguage: s.language || "en",
    settingTextSize: s.textSize,
    settingAccent: s.accent,
    settingTheme: s.theme || "system"
  };
  Object.entries(bindings).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.value = value;
  });
  const checks = {
    settingCompact: s.compact,
    settingReduceMotion: s.reduceMotion,
    settingNewTab: s.openInNewTab,
    settingTicker: s.showTicker
  };
  Object.entries(checks).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.checked = Boolean(value);
  });
  // Keep Rewards, Shop, Coins and Streak in sync with the same selected language,
  // including after settings are restored from a Google account.
  window.refreshSigmaRewardsLanguage?.();
  window.refreshSigmaLocalization?.();
}

function resetSettings() {
  state.settings = { ...DEFAULT_SETTINGS };
  try { localStorage.setItem("sigfon_world_settings_v1", JSON.stringify(state.settings)); }
  catch (error) { console.warn("Could not reset settings:", error); }
  applySettings();
  renderNews();
  renderBookmarks();
  renderPopular();
  const status = $("#settingsStatus");
  if (status) status.textContent = "Default settings restored.";
  showToast("Default settings restored.");
}

function publisherTarget() {
  return state.settings?.openInNewTab ? "_blank" : "_self";
}

function openPublisher(url) {
  const safe = safeHttpUrl(url);
  if (!safe) return;
  // Same-tab navigation is the default because embedded preview frames
  // often block opening a separate tab. Users can change this in Settings.
  if (publisherTarget() === "_blank") {
    const opened = window.open(safe, "_blank", "noopener,noreferrer");
    if (!opened) showToast("The browser blocked the new tab. Change Settings to open articles in the same tab.");
  } else {
    window.location.assign(safe);
  }
}

/* -------------------- BOOKMARKS -------------------- */
function loadBookmarks() {
  try {
    const raw = localStorage.getItem(CONFIG.bookmarkStorageKey);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.warn("Bookmark storage could not be read:", error);
    return [];
  }
}

function saveBookmarks() {
  try {
    localStorage.setItem(CONFIG.bookmarkStorageKey, JSON.stringify(state.bookmarks));
    queueSigfonCloudSave();
  } catch (error) {
    console.warn("Bookmark storage could not be saved:", error);
    showToast("Your browser could not save this bookmark.");
  }
}

function isSaved(article) {
  return state.bookmarks.some(item => item.url === article.url);
}

function toggleBookmark(article) {
  if (!article?.url) return;
  if (isSaved(article)) {
    state.bookmarks = state.bookmarks.filter(item => item.url !== article.url);
    showToast("Bookmark removed.");
  } else {
    state.bookmarks.unshift(article);
    showToast("Article saved to bookmarks.");
  }
  saveBookmarks();
  renderNews();
  renderBookmarks();
  updateStats();
}

/* -------------------- NEWS API -------------------- */
function articleDedupeKey(article) {
  if (article?.id) return `id:${String(article.id).trim().toLowerCase()}`;
  const safeUrl = safeHttpUrl(article?.url);
  if (safeUrl) {
    try {
      const parsed = new URL(safeUrl);
      parsed.hash = "";
      // Remove common tracking parameters so the same story is not repeated.
      [...parsed.searchParams.keys()].forEach(key => {
        if (/^(utm_|fbclid|gclid|ocid|ref|source)/i.test(key)) parsed.searchParams.delete(key);
      });
      parsed.searchParams.sort();
      return `url:${parsed.origin}${parsed.pathname.replace(/\/$/, "")}${parsed.search}`.toLowerCase();
    } catch { /* use title/date fallback below */ }
  }
  return `title:${String(article?.title || "").trim().toLowerCase()}|${String(article?.publishedAt || "")}`;
}

function deduplicateArticles(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list.filter(article => {
    if (!article || !String(article.title || "").trim() || !safeHttpUrl(article.url)) return false;
    const key = articleDedupeKey(article);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function requestNews({ category = "general", query = "", page = 1 } = {}) {
  const endpoint = query ? "/search" : "/headlines";
  const url = new URL(CONFIG.workerBase + endpoint);
  url.searchParams.set("page", String(page));
  url.searchParams.set("lang", "en"); // Keep worldwide coverage regardless of interface language.

  if (query) {
    url.searchParams.set("q", query);
  } else {
    url.searchParams.set("category", category);
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(url.href, {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: controller.signal
    });

    const raw = await response.text();
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("The news server returned a response that is not JSON.");
    }

    if (!response.ok) {
      const details = Array.isArray(data?.errors)
        ? data.errors.join("; ")
        : (data?.errors || data?.message || "Unknown server error");
      throw new Error(`News server ${response.status}: ${details}`);
    }

    if (!Array.isArray(data.articles)) {
      throw new Error(data?.message || "The server response does not contain an article list.");
    }

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("The news request timed out. Try again.");
    }
    if (error instanceof TypeError) {
      throw new Error("The browser could not reach the news Worker. Check its URL and allowed CORS origin.");
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function loadNews({ category, query, page } = {}) {
  if (state.loading) return;

  if (typeof category === "string") {
    state.category = category;
    state.query = "";
    state.page = 1;
  }
  if (typeof query === "string") {
    state.query = query.trim();
    state.page = 1;
  }
  if (Number.isInteger(page) && page > 0) {
    state.page = page;
  }

  setLoading(true);
  state.articles = [];
  state.totalArticles = 0;
  updateStats();
  updateTicker();
  setStatus("CONTACTING NEWS SERVER...");

  const featured = $("#featuredNews");
  const grid = $("#newsContainer");
  if (featured) featured.innerHTML = '<div class="loading-card">Loading the lead story...</div>';
  if (grid) grid.innerHTML = '<div class="loading-card">Loading news reports...</div>';

  try {
    const data = await requestNews({
      category: state.category,
      query: state.query,
      page: state.page
    });

    state.articles = deduplicateArticles(data.articles);
    state.totalArticles = Math.max(0, Number(data.totalArticles) || state.articles.length);
    // GNews pagination is capped at 1,000 articles (100 pages at 10 per page).
    state.totalPages = Math.max(1, Math.ceil(Math.min(state.totalArticles, 1000) / CONFIG.pageSize));

    renderNews();
    renderPopular();
    renderPagination();
    updateTicker();
    updateStats();

    if (state.articles.length === 0) {
      setStatus("NO ARTICLES FOUND FOR THIS PAGE.");
    } else {
      const words = UI_TEXT[state.settings?.language === "id" ? "id" : "en"];
      setStatus(`${state.articles.length.toLocaleString()} ${words.loadedArticles} · ${words.pageWord} ${state.page} ${words.ofWord} ${state.totalPages}`);
    }
  } catch (error) {
    console.error("SIGMA F DAILY TIMES news error:", error);
    showNewsError(error.message);
    setStatus("NEWS CONNECTION FAILED.");
  } finally {
    setLoading(false);
  }
}

function showNewsError(message) {
  const messageHtml = escapeHTML(message);
  const featured = $("#featuredNews");
  const grid = $("#newsContainer");
  if (featured) {
    featured.innerHTML = `
      <div class="featured-error">
        <p class="eyebrow">CONNECTION ERROR</p>
        <h3>We could not load the headlines.</h3>
        <p>${messageHtml}</p>
        <button type="button" data-action="retry-news">TRY AGAIN</button>
      </div>`;
  }
  if (grid) {
    grid.innerHTML = `
      <div class="news-error">
        <h3>NEWS FEED UNAVAILABLE</h3>
        <p>${messageHtml}</p>
        <button type="button" data-action="retry-news">RETRY CONNECTION</button>
      </div>`;
  }
  const pagination = $("#pagination");
  if (pagination) pagination.innerHTML = "";
  window.refreshSigmaLocalization?.(document.getElementById("homePage"));
}

/* -------------------- NEWS RENDERING -------------------- */
function externalLink(url, label, className = "") {
  const safe = safeHttpUrl(url);
  if (!safe) return "";
  return `<a class="${className}" href="${escapeHTML(safe)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

function renderFeatured(article) {
  const container = $("#featuredNews");
  if (!container || !article) return;
  const rawUrl = safeHttpUrl(article.url);
  const url = escapeHTML(rawUrl);
  const title = escapeHTML(article.title);
  const source = escapeHTML(article.source?.name || "NEWS SOURCE");
  const description = escapeHTML(article.description || "A short description was not supplied by the publisher.");
  const target = publisherTarget();

  container.innerHTML = `
    <article class="featured-card" data-publisher-card="${url}" tabindex="0" aria-label="Open featured article at publisher">
      <a class="featured-image-link" data-publisher-link href="${url}" target="${target}" rel="noopener noreferrer" aria-label="Open article at publisher">
        <img class="featured-image" src="${escapeHTML(articleImage(article))}" alt="${title}" loading="eager">
      </a>
      <div class="featured-content">
        <div class="featured-meta"><span>${source}</span><span>${formatDate(article.publishedAt)}</span></div>
        <h2><a class="featured-title-link" data-publisher-link href="${url}" target="${target}" rel="noopener noreferrer">${title}</a></h2>
        <p>${description}</p>
        <div class="featured-actions"><button type="button" class="listen-article-button" data-action="speak-article" data-speak="${escapeHTML(`${article.title || ""}. ${article.description || ""}`)}">▶ DENGARKAN BERITA</button><a class="featured-read-link" data-publisher-link href="${url}" target="${target}" rel="noopener noreferrer">READ FULL STORY →</a></div>
      </div>
    </article>`;
}

function createNewsCard(article, index) {
  const rawUrl = safeHttpUrl(article.url);
  const url = escapeHTML(rawUrl);
  const title = escapeHTML(article.title);
  const source = escapeHTML(article.source?.name || "NEWS SOURCE");
  const description = escapeHTML(article.description || "No summary was supplied for this story.");
  const saved = isSaved(article);
  const target = publisherTarget();

  return `
    <article class="news-card" data-publisher-card="${url}" tabindex="0" aria-label="Open article at publisher">
      <a class="news-image-link" data-publisher-link href="${url}" target="${target}" rel="noopener noreferrer" aria-label="Open ${title} at publisher">
        <div class="news-image"><img src="${escapeHTML(articleImage(article))}" alt="${title}" loading="lazy"></div>
      </a>
      <div class="news-content">
        <div class="news-meta"><span>${source}</span><span>${formatDate(article.publishedAt)}</span></div>
        <h3><a class="news-title-link" data-publisher-link href="${url}" target="${target}" rel="noopener noreferrer">${title}</a></h3>
        <p>${description}</p>
        <div class="news-card-footer">
          <span class="news-source">${source}</span>
          <div class="news-actions">
            <button class="listen-article-button" type="button" data-action="speak-article" data-speak="${escapeHTML(`${article.title || ""}. ${article.description || ""}`)}" aria-label="Listen to article">▶ DENGARKAN</button>
            <button class="bookmark-button" type="button" data-action="bookmark-current" data-index="${index}" aria-label="${saved ? "Remove bookmark" : "Save bookmark"}" title="${saved ? "Remove bookmark" : "Save bookmark"}">${saved ? "★" : "☆"}</button>
            <a class="read-link" data-publisher-link href="${url}" target="${target}" rel="noopener noreferrer">READ MORE →</a>
          </div>
        </div>
      </div>
    </article>`;
}

function renderNews() {
  const first = state.articles[0];
  const featured = $("#featuredNews");
  const grid = $("#newsContainer");

  if (!first) {
    if (featured) featured.innerHTML = '<div class="featured-error">No featured story available.</div>';
    if (grid) grid.innerHTML = '<div class="empty-state">No more stories on this page.</div>';
    window.refreshSigmaLocalization?.(document.getElementById("homePage"));
    return;
  }

  renderFeatured(first);
  if (grid) {
    const remaining = state.articles.slice(1);
    grid.innerHTML = remaining.length
      ? remaining.map((article, index) => createNewsCard(article, index + 1)).join("")
      : '<div class="empty-state">No additional stories on this page.</div>';
  }
  window.refreshSigmaLocalization?.(document.getElementById("homePage"));
}

function renderPopular() {
  const list = $("#popularNews");
  if (!list) return;
  if (!state.articles.length) {
    list.innerHTML = '<p class="muted">No headlines are available.</p>';
    return;
  }
  list.innerHTML = state.articles.slice(0, 5).map((article, index) => `
    <div class="popular-item">
      <span class="popular-number">${String(index + 1).padStart(2, "0")}</span>
      <a data-publisher-link href="${escapeHTML(safeHttpUrl(article.url))}" target="${publisherTarget()}" rel="noopener noreferrer">${escapeHTML(article.title)}</a>
    </div>`).join("");
  window.refreshSigmaLocalization?.(document.getElementById("homePage"));
}

function renderPagination() {
  const container = $("#pagination");
  if (!container) return;
  container.innerHTML = `
    <div class="pagination-inner">
      <button type="button" data-action="previous-page" ${state.page <= 1 ? "disabled" : ""}>← PREVIOUS</button>
      <span>PAGE ${state.page} / ${state.totalPages}</span>
      <button type="button" data-action="next-page" ${state.page >= state.totalPages ? "disabled" : ""}>NEXT →</button>
    </div>`;
  window.refreshSigmaLocalization?.(container);
}

/* -------------------- BOOKMARK PAGE -------------------- */
function renderBookmarks() {
  const container = $("#bookmarkContainer");
  if (!container) return;

  if (!state.bookmarks.length) {
    container.innerHTML = '<div class="empty-state">No saved stories yet. Use the star button on a news card to save an article.</div>';
    window.refreshSigmaLocalization?.(document.getElementById("bookmarkPage"));
    return;
  }

  container.innerHTML = state.bookmarks.map((article, index) => {
    const url = escapeHTML(safeHttpUrl(article.url));
    const title = escapeHTML(article.title);
    return `
      <article class="news-card" data-publisher-card="${url}" tabindex="0" aria-label="Open saved article at publisher">
        <a class="news-image-link" data-publisher-link href="${url}" target="${publisherTarget()}" rel="noopener noreferrer"><div class="news-image"><img src="${escapeHTML(articleImage(article))}" alt="${title}" loading="lazy"></div></a>
        <div class="news-content">
          <div class="news-meta"><span>${escapeHTML(article.source?.name || "NEWS SOURCE")}</span><span>${formatDate(article.publishedAt)}</span></div>
          <h3><a class="news-title-link" data-publisher-link href="${url}" target="${publisherTarget()}" rel="noopener noreferrer">${title}</a></h3>
          <p>${escapeHTML(article.description || "No summary available.")}</p>
          <div class="news-card-footer"><span class="news-source">SAVED ARTICLE</span><button class="bookmark-button" type="button" data-action="remove-saved" data-index="${index}" title="Remove bookmark">✕</button></div>
        </div>
      </article>`;
  }).join("");
  window.refreshSigmaLocalization?.(document.getElementById("bookmarkPage"));
}

function updateStats() {
  const totalNews = $("#totalNews");
  const totalCategories = $("#totalCategories");
  const totalBookmarks = $("#totalBookmarks");
  if (totalNews) totalNews.textContent = String(state.articles.length);
  if (totalCategories) totalCategories.textContent = "9";
  if (totalBookmarks) totalBookmarks.textContent = String(state.bookmarks.length);
}

/* -------------------- TICKER -------------------- */
function updateTicker() {
  const track = $("#tickerTrack");
  if (!track) return;
  const text = state.articles.slice(0, 10).map(article => article.title).join("     •     ");
  const line = text || "SIGMA F DAILY TIMES — INTERNATIONAL NEWS";
  track.textContent = `${line}     •     ${line}     •     `;
}

/* -------------------- CLOCK -------------------- */
function updateClock() {
  const now = new Date();
  const date = $("#currentDate");
  const clock = $("#digitalClock");
  const year = $("#footerYear");

  if (date) {
    date.textContent = now.toLocaleDateString(state.settings?.language === "id" ? "id-ID" : "en-US", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
      timeZone: CONFIG.timezone
    });
  }
  if (clock) {
    clock.textContent = now.toLocaleTimeString("en-US", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
      timeZone: CONFIG.timezone
    });
  }
  if (year) year.textContent = String(now.getFullYear());
}

/* -------------------- DAILY CROSSWORD DATA -------------------- */
function jakartaDateParts() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CONFIG.timezone,
    year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  const read = type => Number(parts.find(part => part.type === type).value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

function getJakartaDateString() {
  const { year, month, day } = jakartaDateParts();
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// Six curated, valid 5x5 crossword boards per interface language.
// The selected board is stable for the whole Jakarta calendar day and changes at midnight.
const CROSSWORD_PUZZLE_BANK = {
  en: [
    {
      words: [
        { id: "star", number: 1, direction: "across", answer: "STAR", start: [0, 0], clue: { en: "A luminous object in space that produces its own light.", id: "Benda langit yang menghasilkan cahayanya sendiri." } },
        { id: "tiger", number: 2, direction: "down", answer: "TIGER", start: [0, 1], clue: { en: "A large wild cat with dark stripes.", id: "Kucing besar liar yang memiliki belang gelap." } },
        { id: "arena", number: 3, direction: "down", answer: "ARENA", start: [0, 2], clue: { en: "A place where sports or other contests take place.", id: "Tempat berlangsungnya pertandingan atau perlombaan." } },
        { id: "rain", number: 4, direction: "across", answer: "RAIN", start: [4, 1], clue: { en: "Water that falls from clouds.", id: "Air yang turun dari awan." } }
      ]
    },
    {
      words: [
        { id: "moon", number: 1, direction: "across", answer: "MOON", start: [0, 0], clue: { en: "Earth's natural satellite.", id: "Satelit alami Bumi." } },
        { id: "ocean", number: 2, direction: "down", answer: "OCEAN", start: [0, 1], clue: { en: "A very large body of salt water.", id: "Hamparan air asin yang sangat luas." } },
        { id: "opera", number: 3, direction: "down", answer: "OPERA", start: [0, 2], clue: { en: "A theatrical performance that combines singing and orchestral music.", id: "Pertunjukan teater yang memadukan nyanyian dan musik orkestra." } },
        { id: "nail", number: 4, direction: "across", answer: "NAIL", start: [4, 1], clue: { en: "A small metal fastener with a pointed end.", id: "Paku logam kecil dengan salah satu ujung runcing." } }
      ]
    },
    {
      words: [
        { id: "mars", number: 1, direction: "across", answer: "MARS", start: [0, 0], clue: { en: "The red planet, fourth from the Sun.", id: "Planet merah yang merupakan planet keempat dari Matahari." } },
        { id: "apple", number: 2, direction: "down", answer: "APPLE", start: [0, 1], clue: { en: "A round fruit that can be red, green, or yellow.", id: "Buah bulat yang dapat berwarna merah, hijau, atau kuning." } },
        { id: "river", number: 3, direction: "down", answer: "RIVER", start: [0, 2], clue: { en: "A natural flowing stream of water.", id: "Aliran air alami yang mengalir." } },
        { id: "eras", number: 4, direction: "across", answer: "ERAS", start: [4, 1], clue: { en: "Long and distinct periods of history.", id: "Masa sejarah yang panjang dan memiliki ciri tertentu." } }
      ]
    },
    {
      words: [
        { id: "lion", number: 1, direction: "across", answer: "LION", start: [0, 0], clue: { en: "A large wild cat known as the king of the jungle.", id: "Kucing besar yang sering dijuluki raja hutan." } },
        { id: "icing", number: 2, direction: "down", answer: "ICING", start: [0, 1], clue: { en: "A sweet coating used on cakes.", id: "Lapisan manis yang digunakan untuk menghias kue." } },
        { id: "ozone", number: 3, direction: "down", answer: "OZONE", start: [0, 2], clue: { en: "A gas in the atmosphere that absorbs much of the Sun's ultraviolet radiation.", id: "Gas di atmosfer yang menyerap sebagian besar radiasi ultraviolet Matahari." } },
        { id: "gear", number: 4, direction: "across", answer: "GEAR", start: [4, 1], clue: { en: "A toothed wheel used to transmit motion in a machine.", id: "Roda bergerigi yang digunakan untuk meneruskan gerakan mesin." } }
      ]
    },
    {
      words: [
        { id: "bear", number: 1, direction: "across", answer: "BEAR", start: [0, 0], clue: { en: "A large, powerful mammal that can live in forests or mountains.", id: "Mamalia besar dan kuat yang dapat hidup di hutan atau pegunungan." } },
        { id: "eagle", number: 2, direction: "down", answer: "EAGLE", start: [0, 1], clue: { en: "A large bird of prey with a hooked beak.", id: "Burung pemangsa besar dengan paruh melengkung." } },
        { id: "adopt", number: 3, direction: "down", answer: "ADOPT", start: [0, 2], clue: { en: "To legally take another person's child into one's family.", id: "Mengangkat anak orang lain secara sah menjadi anggota keluarga." } },
        { id: "etch", number: 4, direction: "across", answer: "ETCH", start: [4, 1], clue: { en: "To cut or engrave a design into a hard surface.", id: "Mengukir atau menggoreskan desain pada permukaan keras." } }
      ]
    },
    {
      words: [
        { id: "fish", number: 1, direction: "across", answer: "FISH", start: [0, 0], clue: { en: "An aquatic animal that usually breathes through gills.", id: "Hewan air yang umumnya bernapas menggunakan insang." } },
        { id: "inert", number: 2, direction: "down", answer: "INERT", start: [0, 1], clue: { en: "Lacking the ability or strength to move.", id: "Tidak memiliki kemampuan atau tenaga untuk bergerak." } },
        { id: "snake", number: 3, direction: "down", answer: "SNAKE", start: [0, 2], clue: { en: "A long reptile with no legs.", id: "Hewan reptil bertubuh panjang dan tidak memiliki kaki." } },
        { id: "teal", number: 4, direction: "across", answer: "TEAL", start: [4, 1], clue: { en: "A blue-green color.", id: "Warna perpaduan biru dan hijau." } }
      ]
    },
    {
      words: [
        { id: "coin", number: 1, direction: "across", answer: "COIN", start: [0, 0], clue: { en: "A flat piece of metal used as money.", id: "Kepingan logam pipih yang digunakan sebagai uang." } },
        { id: "olive", number: 2, direction: "down", answer: "OLIVE", start: [0, 1], clue: { en: "A small fruit often pressed to make cooking oil.", id: "Buah kecil yang sering diperas untuk menghasilkan minyak." } },
        { id: "ideal", number: 3, direction: "down", answer: "IDEAL", start: [0, 2], clue: { en: "A standard of perfection or the best possible condition.", id: "Standar kesempurnaan atau keadaan yang dianggap paling baik." } },
        { id: "else", number: 4, direction: "across", answer: "ELSE", start: [4, 1], clue: { en: "Another; different or additional.", id: "Yang lain; berbeda atau tambahan." } }
      ]
    },
    {
      words: [
        { id: "tree", number: 1, direction: "across", answer: "TREE", start: [0, 0], clue: { en: "A tall plant with a trunk and branches.", id: "Tumbuhan tinggi yang memiliki batang dan cabang." } },
        { id: "river", number: 2, direction: "down", answer: "RIVER", start: [0, 1], clue: { en: "A natural flowing stream of water.", id: "Aliran air alami yang mengalir." } },
        { id: "eagle", number: 3, direction: "down", answer: "EAGLE", start: [0, 2], clue: { en: "A large bird of prey with a hooked beak.", id: "Burung pemangsa besar dengan paruh melengkung." } },
        { id: "rent", number: 4, direction: "across", answer: "RENT", start: [4, 1], clue: { en: "Money paid to use a property for a period of time.", id: "Uang yang dibayarkan untuk menggunakan properti dalam jangka waktu tertentu." } }
      ]
    },
    {
      words: [
        { id: "wind", number: 1, direction: "across", answer: "WIND", start: [0, 0], clue: { en: "Moving air.", id: "Udara yang bergerak." } },
        { id: "inert", number: 2, direction: "down", answer: "INERT", start: [0, 1], clue: { en: "Not moving or not able to act.", id: "Tidak bergerak atau tidak mampu bereaksi." } },
        { id: "nerve", number: 3, direction: "down", answer: "NERVE", start: [0, 2], clue: { en: "A fiber that carries signals in the body; also, courage.", id: "Serabut yang membawa sinyal dalam tubuh; juga berarti keberanian." } },
        { id: "tend", number: 4, direction: "across", answer: "TEND", start: [4, 1], clue: { en: "To care for or look after something.", id: "Merawat atau menjaga sesuatu." } }
      ]
    },
    {
      words: [
        { id: "fire", number: 1, direction: "across", answer: "FIRE", start: [0, 0], clue: { en: "Heat and light produced by burning.", id: "Panas dan cahaya yang dihasilkan dari pembakaran." } },
        { id: "inert", number: 2, direction: "down", answer: "INERT", start: [0, 1], clue: { en: "Not moving or not able to act.", id: "Tidak bergerak atau tidak mampu bereaksi." } },
        { id: "rumor", number: 3, direction: "down", answer: "RUMOR", start: [0, 2], clue: { en: "A story or claim spread without confirmed evidence.", id: "Kabar yang tersebar tetapi belum dipastikan kebenarannya." } },
        { id: "tree", number: 4, direction: "across", answer: "TREE", start: [4, 1], clue: { en: "A tall plant with a trunk and branches.", id: "Tumbuhan tinggi yang memiliki batang dan cabang." } }
      ]
    },
    {
      words: [
        { id: "hand", number: 1, direction: "across", answer: "HAND", start: [0, 0], clue: { en: "The part of the body at the end of an arm.", id: "Bagian tubuh yang berada di ujung lengan." } },
        { id: "alarm", number: 2, direction: "down", answer: "ALARM", start: [0, 1], clue: { en: "A warning sound or signal.", id: "Bunyi atau tanda peringatan." } },
        { id: "nerve", number: 3, direction: "down", answer: "NERVE", start: [0, 2], clue: { en: "A fiber that carries signals in the body; also, courage.", id: "Serabut yang membawa sinyal dalam tubuh; juga berarti keberanian." } },
        { id: "mean", number: 4, direction: "across", answer: "MEAN", start: [4, 1], clue: { en: "To signify or have a particular sense.", id: "Memiliki arti atau maksud tertentu." } }
      ]
    },
    {
      words: [
        { id: "mind", number: 1, direction: "across", answer: "MIND", start: [0, 0], clue: { en: "The part of a person that thinks and understands.", id: "Bagian dari diri manusia yang berpikir dan memahami." } },
        { id: "ideal", number: 2, direction: "down", answer: "IDEAL", start: [0, 1], clue: { en: "A standard of perfection or the best possible condition.", id: "Standar kesempurnaan atau keadaan yang dianggap paling baik." } },
        { id: "nerve", number: 3, direction: "down", answer: "NERVE", start: [0, 2], clue: { en: "A fiber that carries signals in the body; also, courage.", id: "Serabut yang membawa sinyal dalam tubuh; juga berarti keberanian." } },
        { id: "lead", number: 4, direction: "across", answer: "LEAD", start: [4, 1], clue: { en: "To guide or be in charge.", id: "Memimpin atau menjadi pihak yang mengarahkan." } }
      ]
    },
    {
      words: [
        { id: "cave", number: 1, direction: "across", answer: "CAVE", start: [0, 0], clue: { en: "A large natural hollow in rock or underground.", id: "Rongga alami berukuran besar di batu atau bawah tanah." } },
        { id: "angel", number: 2, direction: "down", answer: "ANGEL", start: [0, 1], clue: { en: "A spiritual being often depicted with wings.", id: "Makhluk spiritual yang sering digambarkan memiliki sayap." } },
        { id: "video", number: 3, direction: "down", answer: "VIDEO", start: [0, 2], clue: { en: "A recording of moving images.", id: "Rekaman gambar yang bergerak." } },
        { id: "loan", number: 4, direction: "across", answer: "LOAN", start: [4, 1], clue: { en: "Money or an item borrowed and expected to be returned.", id: "Uang atau barang yang dipinjam dan harus dikembalikan." } }
      ]
    },
    {
      words: [
        { id: "time", number: 1, direction: "across", answer: "TIME", start: [0, 0], clue: { en: "The ongoing measure in which events happen.", id: "Ukuran berlangsungnya peristiwa secara berurutan." } },
        { id: "ideal", number: 2, direction: "down", answer: "IDEAL", start: [0, 1], clue: { en: "A standard of perfection or the best possible condition.", id: "Standar kesempurnaan atau keadaan yang dianggap paling baik." } },
        { id: "manga", number: 3, direction: "down", answer: "MANGA", start: [0, 2], clue: { en: "Japanese comics or graphic novels.", id: "Komik atau novel grafis dari Jepang." } },
        { id: "lamp", number: 4, direction: "across", answer: "LAMP", start: [4, 1], clue: { en: "A device that produces light.", id: "Perangkat yang menghasilkan cahaya." } }
      ]
    },
    {
      words: [
        { id: "code", number: 1, direction: "across", answer: "CODE", start: [0, 0], clue: { en: "Instructions written for a computer to follow.", id: "Instruksi yang ditulis untuk dijalankan komputer." } },
        { id: "ocean", number: 2, direction: "down", answer: "OCEAN", start: [0, 1], clue: { en: "A very large body of salt water.", id: "Hamparan air asin yang sangat luas." } },
        { id: "drive", number: 3, direction: "down", answer: "DRIVE", start: [0, 2], clue: { en: "To operate and control a vehicle.", id: "Mengoperasikan dan mengendalikan kendaraan." } },
        { id: "news", number: 4, direction: "across", answer: "NEWS", start: [4, 1], clue: { en: "Newly reported information about recent events.", id: "Informasi yang baru dilaporkan mengenai peristiwa terkini." } }
      ]
    },
    {
      words: [
        { id: "book", number: 1, direction: "across", answer: "BOOK", start: [0, 0], clue: { en: "A set of written or printed pages bound together.", id: "Kumpulan halaman tertulis atau tercetak yang dijilid." } },
        { id: "offer", number: 2, direction: "down", answer: "OFFER", start: [0, 1], clue: { en: "To present something for someone to accept.", id: "Menyampaikan sesuatu agar dapat diterima orang lain." } },
        { id: "opera", number: 3, direction: "down", answer: "OPERA", start: [0, 2], clue: { en: "A theatrical performance that combines singing and orchestral music.", id: "Pertunjukan teater yang memadukan nyanyian dan musik orkestra." } },
        { id: "race", number: 4, direction: "across", answer: "RACE", start: [4, 1], clue: { en: "A competition to see who is fastest.", id: "Perlombaan untuk menentukan siapa yang paling cepat." } }
      ]
    },
    {
      words: [
        { id: "game", number: 1, direction: "across", answer: "GAME", start: [0, 0], clue: { en: "An activity played for enjoyment or competition.", id: "Kegiatan yang dilakukan untuk hiburan atau kompetisi." } },
        { id: "among", number: 2, direction: "down", answer: "AMONG", start: [0, 1], clue: { en: "In the middle of or surrounded by a group.", id: "Berada di tengah-tengah atau dikelilingi suatu kelompok." } },
        { id: "motor", number: 3, direction: "down", answer: "MOTOR", start: [0, 2], clue: { en: "A machine that produces motion or power.", id: "Mesin yang menghasilkan gerakan atau tenaga." } },
        { id: "grip", number: 4, direction: "across", answer: "GRIP", start: [4, 1], clue: { en: "A firm hold on something.", id: "Pegangan yang kuat pada sesuatu." } }
      ]
    }
  ],
  id: [
    {
      words: [
        { id: "buku", number: 1, direction: "across", answer: "BUKU", start: [0, 0], clue: { en: "A bound set of pages for reading.", id: "Kumpulan lembaran yang dijilid untuk dibaca." } },
        { id: "udara", number: 2, direction: "down", answer: "UDARA", start: [0, 1], clue: { en: "The mixture of gases surrounding Earth.", id: "Campuran gas yang menyelimuti Bumi." } },
        { id: "kamus", number: 3, direction: "down", answer: "KAMUS", start: [0, 2], clue: { en: "A reference book explaining the meanings of words.", id: "Buku rujukan yang menjelaskan arti kata." } },
        { id: "asli", number: 4, direction: "across", answer: "ASLI", start: [4, 1], clue: { en: "Genuine; not a copy or imitation.", id: "Bukan tiruan; berasal dari sumber pertama." } }
      ]
    },
    {
      words: [
        { id: "ikan", number: 1, direction: "across", answer: "IKAN", start: [0, 0], clue: { en: "An aquatic animal that usually breathes through gills.", id: "Hewan air yang umumnya bernapas menggunakan insang." } },
        { id: "komet", number: 2, direction: "down", answer: "KOMET", start: [0, 1], clue: { en: "An icy object in space that can develop a tail near the Sun.", id: "Benda langit yang tersusun dari es dan debu serta dapat memiliki ekor." } },
        { id: "arena", number: 3, direction: "down", answer: "ARENA", start: [0, 2], clue: { en: "A place where sports or other contests take place.", id: "Tempat berlangsungnya pertandingan atau perlombaan." } },
        { id: "tari", number: 4, direction: "across", answer: "TARI", start: [4, 1], clue: { en: "A rhythmic movement of the body, often performed to music.", id: "Gerakan tubuh yang berirama dan biasanya diiringi musik." } }
      ]
    },
    {
      words: [
        { id: "roti", number: 1, direction: "across", answer: "ROTI", start: [0, 0], clue: { en: "A baked food commonly made from flour.", id: "Makanan yang umumnya dibuat dari tepung dan dipanggang." } },
        { id: "obral", number: 2, direction: "down", answer: "OBRAL", start: [0, 1], clue: { en: "A sale in which goods are offered at reduced prices.", id: "Penjualan barang dengan harga yang lebih murah." } },
        { id: "tirta", number: 3, direction: "down", answer: "TIRTA", start: [0, 2], clue: { en: "A literary Indonesian word meaning water.", id: "Kata sastra yang berarti air." } },
        { id: "lari", number: 4, direction: "across", answer: "LARI", start: [4, 1], clue: { en: "Moving quickly on foot.", id: "Bergerak cepat dengan langkah kaki." } }
      ]
    },
    {
      words: [
        { id: "kaki", number: 1, direction: "across", answer: "KAKI", start: [0, 0], clue: { en: "A body part used for standing and walking.", id: "Bagian tubuh yang digunakan untuk berdiri dan berjalan." } },
        { id: "aktor", number: 2, direction: "down", answer: "AKTOR", start: [0, 1], clue: { en: "A person who performs in a film or play.", id: "Orang yang memerankan tokoh dalam film atau drama." } },
        { id: "kursi", number: 3, direction: "down", answer: "KURSI", start: [0, 2], clue: { en: "A piece of furniture made for one person to sit on.", id: "Perabot yang digunakan sebagai tempat duduk satu orang." } },
        { id: "ring", number: 4, direction: "across", answer: "RING", start: [4, 1], clue: { en: "A raised area where boxing matches are held.", id: "Arena berbentuk persegi tempat pertandingan tinju berlangsung." } }
      ]
    },
    {
      words: [
        { id: "suku", number: 1, direction: "across", answer: "SUKU", start: [0, 0], clue: { en: "A social group with a shared culture or ancestry.", id: "Kelompok masyarakat yang memiliki budaya atau asal-usul yang sama." } },
        { id: "udara", number: 2, direction: "down", answer: "UDARA", start: [0, 1], clue: { en: "The mixture of gases surrounding Earth.", id: "Campuran gas yang menyelimuti Bumi." } },
        { id: "kapal", number: 3, direction: "down", answer: "KAPAL", start: [0, 2], clue: { en: "A large watercraft used for travel or transport.", id: "Kendaraan besar yang digunakan untuk perjalanan atau pengangkutan di air." } },
        { id: "alam", number: 4, direction: "across", answer: "ALAM", start: [4, 1], clue: { en: "The natural world and everything in it.", id: "Segala sesuatu yang ada di dunia alami." } }
      ]
    },
    {
      words: [
        { id: "padi", number: 1, direction: "across", answer: "PADI", start: [0, 0], clue: { en: "The crop whose grains are processed into rice.", id: "Tanaman yang bulirnya diolah menjadi beras." } },
        { id: "asing", number: 2, direction: "down", answer: "ASING", start: [0, 1], clue: { en: "Unfamiliar or coming from another country or place.", id: "Tidak dikenal atau berasal dari negara maupun tempat lain." } },
        { id: "dasar", number: 3, direction: "down", answer: "DASAR", start: [0, 2], clue: { en: "The foundation or lowest supporting part of something.", id: "Bagian paling bawah yang menjadi fondasi sesuatu." } },
        { id: "grup", number: 4, direction: "across", answer: "GRUP", start: [4, 1], clue: { en: "A number of people or things considered together.", id: "Sekumpulan orang atau benda yang dianggap sebagai satu kelompok." } }
      ]
    },
    {
      words: [
        { id: "buah", number: 1, direction: "across", answer: "BUAH", start: [0, 0], clue: { en: "The part of a plant that often contains seeds.", id: "Bagian tumbuhan yang sering mengandung biji." } },
        { id: "udara", number: 2, direction: "down", answer: "UDARA", start: [0, 1], clue: { en: "The mixture of gases surrounding Earth.", id: "Campuran gas yang menyelimuti Bumi." } },
        { id: "asing", number: 3, direction: "down", answer: "ASING", start: [0, 2], clue: { en: "Unfamiliar or coming from another country or place.", id: "Tidak dikenal atau berasal dari negara maupun tempat lain." } },
        { id: "agar", number: 4, direction: "across", answer: "AGAR", start: [4, 1], clue: { en: "A word meaning 'so that' or 'in order to'.", id: "Kata penghubung yang berarti supaya atau untuk tujuan tertentu." } }
      ]
    },
    {
      words: [
        { id: "mata", number: 1, direction: "across", answer: "MATA", start: [0, 0], clue: { en: "The organs used for sight.", id: "Organ tubuh yang digunakan untuk melihat." } },
        { id: "angin", number: 2, direction: "down", answer: "ANGIN", start: [0, 1], clue: { en: "Air moving from one place to another.", id: "Udara yang bergerak dari satu tempat ke tempat lain." } },
        { id: "tirta", number: 3, direction: "down", answer: "TIRTA", start: [0, 2], clue: { en: "A literary Indonesian word meaning water.", id: "Kata sastra yang berarti air." } },
        { id: "nasi", number: 4, direction: "across", answer: "NASI", start: [4, 1], clue: { en: "Cooked rice, commonly eaten as a staple food.", id: "Beras yang telah dimasak dan biasa dimakan sebagai makanan pokok." } }
      ]
    },
    {
      words: [
        { id: "duri", number: 1, direction: "across", answer: "DURI", start: [0, 0], clue: { en: "A sharp, pointed part of a plant.", id: "Bagian tumbuhan yang kecil, tajam, dan runcing." } },
        { id: "udara", number: 2, direction: "down", answer: "UDARA", start: [0, 1], clue: { en: "The mixture of gases surrounding Earth.", id: "Campuran gas yang menyelimuti Bumi." } },
        { id: "rusak", number: 3, direction: "down", answer: "RUSAK", start: [0, 2], clue: { en: "Damaged and no longer in good condition.", id: "Tidak utuh atau tidak berfungsi dengan baik." } },
        { id: "aksi", number: 4, direction: "across", answer: "AKSI", start: [4, 1], clue: { en: "An action or deed.", id: "Tindakan atau perbuatan." } }
      ]
    },
    {
      words: [
        { id: "mula", number: 1, direction: "across", answer: "MULA", start: [0, 0], clue: { en: "The beginning or start of something.", id: "Awal atau permulaan sesuatu." } },
        { id: "udara", number: 2, direction: "down", answer: "UDARA", start: [0, 1], clue: { en: "The mixture of gases surrounding Earth.", id: "Campuran gas yang menyelimuti Bumi." } },
        { id: "limas", number: 3, direction: "down", answer: "LIMAS", start: [0, 2], clue: { en: "A solid shape with a polygon base and triangular sides.", id: "Bangun ruang dengan alas berbentuk segi banyak dan sisi tegak segitiga." } },
        { id: "asli", number: 4, direction: "across", answer: "ASLI", start: [4, 1], clue: { en: "Genuine; not a copy or imitation.", id: "Bukan tiruan; berasal dari sumber pertama." } }
      ]
    },
    {
      words: [
        { id: "hati", number: 1, direction: "across", answer: "HATI", start: [0, 0], clue: { en: "An organ that helps process nutrients; also a word for the heart or feelings.", id: "Organ yang membantu mengolah zat makanan; juga berarti perasaan." } },
        { id: "angin", number: 2, direction: "down", answer: "ANGIN", start: [0, 1], clue: { en: "Air moving from one place to another.", id: "Udara yang bergerak dari satu tempat ke tempat lain." } },
        { id: "tirta", number: 3, direction: "down", answer: "TIRTA", start: [0, 2], clue: { en: "A literary Indonesian word meaning water.", id: "Kata sastra yang berarti air." } },
        { id: "nasi", number: 4, direction: "across", answer: "NASI", start: [4, 1], clue: { en: "Cooked rice, commonly eaten as a staple food.", id: "Beras yang telah dimasak dan biasa dimakan sebagai makanan pokok." } }
      ]
    },
    {
      words: [
        { id: "suka", number: 1, direction: "across", answer: "SUKA", start: [0, 0], clue: { en: "To like or enjoy something.", id: "Merasa senang atau gemar terhadap sesuatu." } },
        { id: "udara", number: 2, direction: "down", answer: "UDARA", start: [0, 1], clue: { en: "The mixture of gases surrounding Earth.", id: "Campuran gas yang menyelimuti Bumi." } },
        { id: "kamus", number: 3, direction: "down", answer: "KAMUS", start: [0, 2], clue: { en: "A reference book explaining the meanings of words.", id: "Buku rujukan yang menjelaskan arti kata." } },
        { id: "asli", number: 4, direction: "across", answer: "ASLI", start: [4, 1], clue: { en: "Genuine; not a copy or imitation.", id: "Bukan tiruan; berasal dari sumber pertama." } }
      ]
    }
  ]
};

function getDailyCrosswordPuzzle() {
  const dateKey = getJakartaDateString();
  const [year, month, day] = dateKey.split("-").map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
  const language = crosswordLanguage();
  const deck = CROSSWORD_PUZZLE_BANK[language] || CROSSWORD_PUZZLE_BANK.en;
  const index = ((dayNumber % deck.length) + deck.length) % deck.length;
  return { dateKey, index, total: deck.length, words: deck[index].words.map(word => ({ ...word, clue: { ...word.clue } })) };
}

/* -------------------- TTS ENGINE -------------------- */
const TTS = {
  supported: typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined",
  voices: [],
  active: false
};

function ttsStatus(message, type = "") {
  [$("#ttsStatus"), $("#ttsClueStatus")].filter(Boolean).forEach(status => {
    status.textContent = message;
    status.classList.remove("error", "success");
    if (type) status.classList.add(type);
  });
}

function getTTSLanguage() {
  // The dedicated voice selector takes priority; otherwise follow the site language.
  const selectedVoiceLanguage = $("#ttsLanguage")?.value;
  if (selectedVoiceLanguage === "id-ID" || selectedVoiceLanguage === "en-US") {
    return selectedVoiceLanguage;
  }
  return state.settings?.language === "id" ? "id-ID" : "en-US";
}

function syncTTSLanguage() {
  const selector = $("#ttsLanguage");
  if (selector) selector.value = getTTSLanguage();
}

function refreshTTSVoices() {
  if (!TTS.supported) return [];
  TTS.voices = window.speechSynthesis.getVoices() || [];
  return TTS.voices;
}

function chooseVoice(language = getTTSLanguage()) {
  if (!TTS.supported) return null;
  const voices = refreshTTSVoices();
  const normalized = String(language || "en-US").toLowerCase();
  const baseLanguage = normalized.split("-")[0];
  const matching = voices.filter(voice => {
    const voiceLanguage = String(voice.lang || "").toLowerCase();
    return voiceLanguage === baseLanguage || voiceLanguage.startsWith(baseLanguage + "-");
  });
  // Prefer installed high-quality platform voices when available; never silently
  // choose a voice for a different language.
  const qualityRank = voice => {
    const name = String(voice.name || "").toLowerCase();
    let score = voice.localService ? 2 : 0;
    if (/google|microsoft|natural|neural|premium|enhanced|siri/.test(name)) score += 8;
    if (/standard|compact/.test(name)) score -= 2;
    return score;
  };
  return matching.sort((a, b) => qualityRank(b) - qualityRank(a))[0] || null;
}

if (TTS.supported) {
  // Populate once immediately and again when the browser finishes loading voices.
  refreshTTSVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", refreshTTSVoices);
  // Older browser engines expose the event property instead of EventTarget listeners.
  if ("onvoiceschanged" in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = refreshTTSVoices;
  }
}

function stopSpeech() {
  if (!TTS.supported) {
    ttsStatus("This browser preview does not provide speech synthesis.", "error");
    return;
  }
  window.speechSynthesis.cancel();
  TTS.active = false;
  ttsStatus("Speech stopped.");
}

function speakText(text) {
  if (!TTS.supported) {
    ttsStatus("TTS is unavailable in this browser or preview. Try opening the preview in a normal browser tab.", "error");
    return;
  }
  const cleanText = String(text || "").trim();
  if (!cleanText) {
    ttsStatus("There is no text to read.", "error");
    return;
  }

  // Keep speechSynthesis.speak() directly inside the button's click flow.
  // Do not await network requests or timers before calling it.
  window.speechSynthesis.cancel();
  const selectedLanguage = getTTSLanguage();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = selectedLanguage;
  utterance.rate = selectedLanguage === "id-ID" ? 0.94 : 0.96;
  utterance.pitch = 1.02;
  utterance.volume = 1;

  const voice = chooseVoice(selectedLanguage);
  if (!voice) {
    const available = TTS.voices.map(item => `${item.name} (${item.lang})`).join(", ");
    const message = selectedLanguage === "id-ID"
      ? (TTS.voices.length
          ? "Voice Bahasa Indonesia tidak ditemukan. Pilih English untuk mencoba suara Inggris, atau pasang voice Bahasa Indonesia di pengaturan Windows/browser."
          : "Daftar voice browser belum tersedia. Muat ulang halaman, tunggu sebentar, lalu tekan TEST VOICE lagi. Jika tetap kosong, periksa pengaturan suara Windows/browser.")
      : (TTS.voices.length
          ? "No English voice was found. Enable an English voice in your device/browser settings."
          : "The browser has not loaded its voice list yet. Reload the page, wait briefly, and press TEST VOICE again.");
    ttsStatus(message + (available ? ` Available: ${available}` : ""), "error");
    return;
  }
  utterance.voice = voice;

  utterance.onstart = () => {
    TTS.active = true;
    ttsStatus(selectedLanguage === "id-ID" ? `Sedang berbicara dalam Bahasa Indonesia (${voice.name})…` : `Speaking in English (${voice.name})…`, "success");
  };
  utterance.onend = () => {
    TTS.active = false;
    ttsStatus("Selesai membaca.", "success");
  };
  utterance.onerror = event => {
    TTS.active = false;
    // A deliberate stop/replacement can produce these events; do not report them as failures.
    if (event.error === "canceled" || event.error === "interrupted") return;
    const detail = event.error || "unknown error";
    ttsStatus(selectedLanguage === "id-ID"
      ? `Suara gagal diputar (${detail}). Coba tekan TEST VOICE lagi atau pilih bahasa lain.`
      : `Speech could not be played (${detail}). Try TEST VOICE again or choose another language.`, "error");
    console.error("Speech synthesis error:", event);
  };

  ttsStatus(selectedLanguage === "id-ID" ? `Memulai suara Bahasa Indonesia (${voice.name})…` : `Starting English voice (${voice.name})…`);
  try {
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(utterance);
  } catch (error) {
    TTS.active = false;
    ttsStatus(`The browser could not start speech: ${error.message}`, "error");
  }
}

function readAllClues() {
  const language = crosswordLanguage();
  const directionLabels = language === "id" ? { across: "mendatar", down: "menurun" } : { across: "across", down: "down" };
  const narration = CROSSWORD_GRID_WORDS.map(word => `${directionLabels[word.direction]}, nomor ${word.number}. ${word.clue[language]}`).join(". ");
  speakText(language === "id" ? `Petunjuk teka-teki silang. ${narration}` : `Crossword clues. ${narration}`);
}

/* -------------------- CROSSWORD RENDERING -------------------- */
let CROSSWORD_GRID_WORDS = [];
let crosswordPuzzleIndex = 0;
let crosswordPuzzleTotal = 0;

let crosswordCells = new Map();
let crosswordSelectedWord = "";
let crosswordWordResults = {};

function crosswordCoordinates(word) {
  const [row, col] = word.start;
  return Array.from(word.answer, (_, index) => word.direction === "across"
    ? [row, col + index]
    : [row + index, col]);
}

function crosswordLanguage() {
  return state.settings?.language === "id" ? "id" : "en";
}

function buildCrosswordModel() {
  const cells = new Map();
  const numbers = new Map();
  CROSSWORD_GRID_WORDS.forEach(word => {
    const coords = crosswordCoordinates(word);
    numbers.set(`${word.start[0]}-${word.start[1]}`, word.number);
    coords.forEach(([row, col], index) => {
      const key = `${row}-${col}`;
      const letter = word.answer[index];
      const existing = cells.get(key);
      if (existing && existing.letter !== letter) {
        throw new Error(`Crossword conflict at ${key}: ${existing.letter} / ${letter}`);
      }
      if (existing) existing.wordIds.push(word.id);
      else cells.set(key, { row, col, letter, wordIds: [word.id] });
    });
  });
  return { cells, numbers };
}

function selectCrosswordWord(wordId) {
  const word = CROSSWORD_GRID_WORDS.find(item => item.id === wordId);
  if (!word) return;
  crosswordSelectedWord = wordId;
  const path = new Set(crosswordCoordinates(word).map(([r, c]) => `${r}-${c}`));
  $$(".crossword-clue-button", $("#crosswordPage")).forEach(button => {
    button.classList.toggle("is-selected", button.dataset.word === wordId);
    button.setAttribute("aria-pressed", String(button.dataset.word === wordId));
  });
  $$(".crossword-square", $("#crosswordPage")).forEach(square => {
    square.classList.toggle("is-selected", path.has(square.dataset.cellKey));
  });
}

function renderCrosswordClue(word) {
  const language = crosswordLanguage();
  const card = document.createElement("button");
  card.type = "button";
  card.className = "crossword-clue-button";
  card.dataset.word = word.id;
  card.setAttribute("aria-pressed", String(word.id === crosswordSelectedWord));

  const number = document.createElement("span");
  number.className = "crossword-clue-number";
  number.textContent = String(word.number).padStart(2, "0");
  const copy = document.createElement("span");
  copy.className = "crossword-clue-copy";
  const clue = document.createElement("span");
  clue.className = "crossword-clue-text";
  clue.textContent = word.clue[language];
  const length = document.createElement("small");
  length.textContent = `${word.answer.length} ${language === "id" ? "HURUF" : "LETTERS"}`;
  copy.append(clue, length);
  card.append(number, copy);
  card.addEventListener("click", () => selectCrosswordWord(word.id));
  return card;
}

function renderCrossword() {
  const across = $("#acrossClues");
  const down = $("#downClues");
  const board = $("#crosswordGrid");
  const date = $("#puzzleDate");
  if (!across || !down || !board) {
    console.error("Crossword grid containers are missing from index.html.");
    return;
  }

  const dailyPuzzle = getDailyCrosswordPuzzle();
  CROSSWORD_GRID_WORDS = dailyPuzzle.words;
  crosswordPuzzleIndex = dailyPuzzle.index;
  crosswordPuzzleTotal = dailyPuzzle.total;
  crosswordSelectedWord = CROSSWORD_GRID_WORDS.find(word => word.direction === "across")?.id || CROSSWORD_GRID_WORDS[0]?.id || "";

  const model = buildCrosswordModel();
  crosswordCells = model.cells;
  crosswordWordResults = {};
  state.puzzle = CROSSWORD_GRID_WORDS.map(word => [word.answer, word.clue[crosswordLanguage()]]);
  if (date) {
    const label = crosswordLanguage() === "id" ? "TEKA-TEKI" : "PUZZLE";
    date.textContent = `${label} ${crosswordPuzzleIndex + 1}/${crosswordPuzzleTotal} · ${dailyPuzzle.dateKey}`;
  }
  across.replaceChildren();
  down.replaceChildren();
  board.replaceChildren();

  CROSSWORD_GRID_WORDS.filter(word => word.direction === "across").forEach(word => across.append(renderCrosswordClue(word)));
  CROSSWORD_GRID_WORDS.filter(word => word.direction === "down").forEach(word => down.append(renderCrosswordClue(word)));

  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const key = `${row}-${col}`;
      const cell = crosswordCells.get(key);
      const square = document.createElement("div");
      square.className = `crossword-square${cell ? " is-active" : " is-blocked"}`;
      square.dataset.cellKey = key;
      if (!cell) {
        square.setAttribute("aria-hidden", "true");
        board.append(square);
        continue;
      }
      const number = model.numbers.get(key);
      if (number) {
        const numberLabel = document.createElement("span");
        numberLabel.className = "crossword-cell-number";
        numberLabel.textContent = String(number);
        square.append(numberLabel);
      }
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = 1;
      input.autocomplete = "off";
      input.autocapitalize = "characters";
      input.spellcheck = false;
      input.inputMode = "text";
      input.className = "crossword-letter";
      input.dataset.cellKey = key;
      input.setAttribute("aria-label", `Kotak baris ${row + 1}, kolom ${col + 1}`);
      input.addEventListener("focus", () => {
        const current = CROSSWORD_GRID_WORDS.find(item => item.id === crosswordSelectedWord);
        if (!current || !crosswordCoordinates(current).some(([r, c]) => `${r}-${c}` === key)) {
          const preferred = cell.wordIds.find(id => CROSSWORD_GRID_WORDS.find(item => item.id === id)?.direction === "across") || cell.wordIds[0];
          selectCrosswordWord(preferred);
        }
      });
      input.addEventListener("input", () => {
        input.value = input.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
        input.classList.remove("is-correct", "is-wrong");
        syncCrosswordAnswerInputs();
        if (input.value) moveCrosswordFocus(key, 1);
      });
      input.addEventListener("keydown", event => {
        const word = CROSSWORD_GRID_WORDS.find(item => item.id === crosswordSelectedWord);
        if (!word) return;
        const coords = crosswordCoordinates(word).map(([r, c]) => `${r}-${c}`);
        const index = coords.indexOf(key);
        if (event.key === "Backspace" && !input.value && index > 0) {
          event.preventDefault();
          document.querySelector(`.crossword-letter[data-cell-key="${coords[index - 1]}"]`)?.focus();
        } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          if (index < coords.length - 1) {
            event.preventDefault();
            document.querySelector(`.crossword-letter[data-cell-key="${coords[index + 1]}"]`)?.focus();
          }
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          if (index > 0) {
            event.preventDefault();
            document.querySelector(`.crossword-letter[data-cell-key="${coords[index - 1]}"]`)?.focus();
          }
        }
      });
      square.append(input);
      board.append(square);
    }
  }

  // Remove the previous hidden answer inputs before rebuilding the daily board.
  // This prevents duplicate scoring entries after a language or date change.
  $("#crosswordScoringInputs")?.remove();
  const scoring = document.createElement("div");
  scoring.id = "crosswordScoringInputs";
  scoring.className = "crossword-scoring-inputs";
  scoring.setAttribute("aria-hidden", "true");
  CROSSWORD_GRID_WORDS.forEach(word => {
    const hidden = document.createElement("input");
    hidden.type = "text";
    hidden.className = "clue-answer";
    hidden.tabIndex = -1;
    hidden.dataset.word = word.id;
    hidden.dataset.answer = word.answer;
    hidden.setAttribute("aria-label", `Answer ${word.number}`);
    scoring.append(hidden);
  });
  board.after(scoring);

  const score = $("#crosswordScore");
  if (score) score.textContent = `0 / ${CROSSWORD_GRID_WORDS.length}`;
  if (crosswordSelectedWord) selectCrosswordWord(crosswordSelectedWord);
  syncCrosswordAnswerInputs();
}

function moveCrosswordFocus(fromKey, direction) {
  const word = CROSSWORD_GRID_WORDS.find(item => item.id === crosswordSelectedWord);
  if (!word) return;
  const coords = crosswordCoordinates(word).map(([r, c]) => `${r}-${c}`);
  const index = coords.indexOf(fromKey);
  const next = coords[index + direction];
  if (next) document.querySelector(`.crossword-letter[data-cell-key="${next}"]`)?.focus();
}

function syncCrosswordAnswerInputs() {
  CROSSWORD_GRID_WORDS.forEach(word => {
    const input = document.querySelector(`.clue-answer[data-word="${word.id}"]`);
    if (!input) return;
    input.value = crosswordCoordinates(word).map(([row, col]) => {
      return document.querySelector(`.crossword-letter[data-cell-key="${row}-${col}"]`)?.value || "";
    }).join("");
    input.classList.remove("correct", "wrong");
  });
}

function checkCrossword() {
  syncCrosswordAnswerInputs();
  const inputs = $$(".clue-answer", $("#crosswordPage"));
  let score = 0;
  crosswordWordResults = {};
  inputs.forEach(input => {
    const expected = (input.dataset.answer || "").toUpperCase();
    const answer = input.value.trim().toUpperCase();
    const correct = answer === expected;
    input.classList.toggle("correct", correct);
    input.classList.toggle("wrong", !correct);
    crosswordWordResults[input.dataset.word] = correct;
    if (correct) score += 1;
  });

  $$(".crossword-square", $("#crosswordPage")).forEach(square => {
    const cell = crosswordCells.get(square.dataset.cellKey);
    if (!cell) return;
    const results = cell.wordIds.map(id => crosswordWordResults[id]);
    square.classList.toggle("is-correct", results.length > 0 && results.every(Boolean));
    square.classList.toggle("is-wrong", results.some(result => result === false));
  });

  const scoreElement = $("#crosswordScore");
  if (scoreElement) scoreElement.textContent = `${score} / ${inputs.length}`;
  if (score === inputs.length) {
    showToast("Excellent! Semua jawaban benar.");
    document.dispatchEvent(new CustomEvent("sigma:crossword-completed", { detail: { date: getJakartaDateString() } }));
  } else {
    showToast(`${score} dari ${inputs.length} kata benar. Periksa huruf yang berpotongan!`);
  }
}

function resetCrossword() {
  $$(".crossword-letter", $("#crosswordPage")).forEach(input => {
    input.value = "";
    input.classList.remove("is-correct", "is-wrong");
  });
  $$(".crossword-square", $("#crosswordPage")).forEach(square => square.classList.remove("is-correct", "is-wrong"));
  syncCrosswordAnswerInputs();
  crosswordWordResults = {};
  const score = $("#crosswordScore");
  if (score) score.textContent = `0 / ${CROSSWORD_GRID_WORDS.length}`;
  if (TTS.supported) stopSpeech();
}

/* -------------------- PAGE NAVIGATION -------------------- */
const pageIds = {
  home: "homePage",
  bookmarks: "bookmarkPage",
  crossword: "crosswordPage",
  settings: "settingsPage",
  about: "aboutPage",
  rewards: "rewardsPage",
  streak: "streakPage",
  coins: "coinsPage",
  shop: "shopPage"
};

function showPage(pageName) {
  const targetId = pageIds[pageName];
  if (!targetId) return;

  Object.values(pageIds).forEach(id => {
    const section = document.getElementById(id);
    if (section) section.classList.toggle("hidden", id !== targetId);
  });

  $$('[data-page]').forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageName);
  });

  if (pageName === "bookmarks") renderBookmarks();
  if (["rewards", "streak", "coins", "shop"].includes(pageName)) window.renderSigmaRewards?.();
  if (pageName === "crossword") {
    // The controls are already in HTML; refresh the clues if the local date changed.
    const currentDate = getJakartaDateString();
    if (state.crosswordDate !== currentDate) {
      state.crosswordDate = currentDate;
      renderCrossword();
    }
  }
  if (pageName !== "crossword" && TTS.supported) {
    window.speechSynthesis.cancel();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* -------------------- EVENT LISTENERS -------------------- */
function bindEvents() {
  const searchForm = $("#searchForm");
  if (searchForm) {
    searchForm.addEventListener("submit", event => {
      event.preventDefault();
      const term = $("#searchInput")?.value.trim() || "";
      if (!term) {
        showToast("Type a word or topic to search.");
        return;
      }
      if (term.length > 150) {
        showToast("Search text is too long.");
        return;
      }
      loadNews({ query: term });
    });
  }

  $$("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
      showPage(button.dataset.page);
      $("#mainNav")?.classList.remove("open");
      $("#menuToggle")?.setAttribute("aria-expanded", "false");
    });
  });

  $$("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.category;
      $$("[data-category]").forEach(item => item.classList.toggle("active", item === button));
      const searchInput = $("#searchInput");
      if (searchInput) searchInput.value = "";
      loadNews({ category });
    });
  });

  document.addEventListener("click", event => {
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;
    const action = actionButton.dataset.action;
    if (action === "speak-article") {
      speakText(actionButton.dataset.speak || "");
      return;
    }

    if (action === "bookmark-current") {
      const index = Number(actionButton.dataset.index);
      toggleBookmark(state.articles[index]);
    }
    if (action === "remove-saved") {
      const index = Number(actionButton.dataset.index);
      if (Number.isInteger(index) && state.bookmarks[index]) {
        state.bookmarks.splice(index, 1);
        saveBookmarks();
        renderBookmarks();
        updateStats();
        showToast("Bookmark removed.");
      }
    }
    if (action === "retry-news") {
      loadNews({ page: state.page });
    }
    if (action === "previous-page" && state.page > 1) {
      loadNews({ page: state.page - 1 });
    }
    if (action === "next-page" && state.page < state.totalPages) {
      loadNews({ page: state.page + 1 });
    }
  });

  // These TTS controls exist in the HTML, so they are never injected or hidden by JS.
  $("#ttsTestButton")?.addEventListener("click", () => {
    speakText(getTTSLanguage() === "id-ID" ? "Selamat datang di Sigma F Daily Times. Dengarkan rangkuman berita pilihan dunia dengan suara Bahasa Indonesia yang jelas dan alami." : "Welcome to Sigma F Daily Times. Listen to a clear spoken summary of the latest international headlines.");
  });
  $("#ttsReadAllButton")?.addEventListener("click", readAllClues);
  $("#ttsStopButton")?.addEventListener("click", stopSpeech);
  $("#ttsClueStopButton")?.addEventListener("click", stopSpeech);

  $("#checkCrosswordButton")?.addEventListener("click", checkCrossword);
  $("#resetCrosswordButton")?.addEventListener("click", resetCrossword);

  // Settings are saved locally on this browser/device.
  $("#saveSettingsButton")?.addEventListener("click", saveSettings);
  $("#resetSettingsButton")?.addEventListener("click", resetSettings);
  ["#settingLanguage", "#settingTextSize", "#settingAccent", "#settingTheme", "#settingCompact", "#settingReduceMotion", "#settingNewTab", "#settingTicker"].forEach(selector => {
    $(selector)?.addEventListener("change", () => {
      if (selector === "#settingLanguage") {
        state.settings.language = $("#settingLanguage").value === "id" ? "id" : "en";
        applyLanguage(state.settings.language);
        renderCrossword();
        syncTTSLanguage();
        // Persist language immediately; other appearance controls still use SAVE SETTINGS.
        try {
          const saved = JSON.parse(localStorage.getItem("sigfon_world_settings_v1") || "{}");
          saved.language = state.settings.language;
          localStorage.setItem("sigfon_world_settings_v1", JSON.stringify(saved));
        } catch (error) { console.warn("Language preference could not be saved:", error); }
        queueSigfonCloudSave();
        window.refreshSigmaRewardsLanguage?.();
        window.refreshSigmaLocalization?.();
      }
      const status = $("#settingsStatus");
      if (status) status.textContent = selector === "#settingLanguage"
        ? (state.settings.language === "en" ? "Language changed and saved." : "Bahasa diubah dan disimpan.")
        : "Unsaved changes. Select SAVE SETTINGS to keep them.";
    });
  });

  // Clicking unused space on a story card also opens the publisher.
  document.addEventListener("click", event => {
    const card = event.target.closest("[data-publisher-card]");
    if (!card) return;
    if (event.target.closest("a, button, input, select, label")) return;
    openPublisher(card.dataset.publisherCard);
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest?.("[data-publisher-card]");
    if (!card || event.target !== card) return;
    event.preventDefault();
    openPublisher(card.dataset.publisherCard);
  });

  $("#menuToggle")?.addEventListener("click", () => {
    const nav = $("#mainNav");
    const isOpen = nav?.classList.toggle("open") || false;
    $("#menuToggle")?.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && TTS.supported) {
      window.speechSynthesis.cancel();
    }
  });
}

/* -------------------- INITIALIZATION -------------------- */

function bindSystemThemePreference() {
  if (!window.matchMedia) return;
  const media = window.matchMedia("(prefers-color-scheme: light)");
  const update = () => {
    if ((state.settings?.theme || "system") === "system") {
      const theme = media.matches ? "bright" : "dark";
      document.body.dataset.theme = theme;
      document.documentElement.dataset.theme = theme;
    }
  };
  if (media.addEventListener) media.addEventListener("change", update);
  else if (media.addListener) media.addListener(update);
}

function initializeApp() {
  console.log("SIGMA F DAILY TIMES — Rebuild 2.0");
  state.settings = loadSettings();
  updateClock();
  window.setInterval(updateClock, 1000);
  applySettings();
  bindSystemThemePreference();
  syncTTSLanguage();
  renderCrossword();
  state.crosswordDate = getJakartaDateString();
  // If the app stays open through Jakarta midnight, rotate the puzzle only
  // while the crossword page is visible. If hidden, showPage() refreshes it on entry.
  window.setInterval(() => {
    const currentDate = getJakartaDateString();
    const crosswordPage = $("#crosswordPage");
    if (state.crosswordDate !== currentDate && crosswordPage && !crosswordPage.classList.contains("hidden")) {
      state.crosswordDate = currentDate;
      renderCrossword();
    }
  }, 60000);
  renderBookmarks();
  updateStats();
  bindEvents();
  updateTicker();

  // Report TTS capability without hiding the controls.
  if (!TTS.supported) {
    ttsStatus("TTS is not supported by this browser or preview. Open the preview in a regular browser tab to test it.", "error");
  } else {
    ttsStatus(state.settings?.language === "id" ? "Suara mengikuti bahasa di Pengaturan. Tekan TES SUARA untuk memeriksa voice Bahasa Indonesia." : "Voice follows the language selected in Settings. Press TEST VOICE to check English speech.");
  }

  loadNews({ category: "general", page: 1 });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp, { once: true });
} else {
  initializeApp();
}



/* =========================================================
   SIGMA F DAILY TIMES — GOOGLE SIGN-IN + PRIVATE CLOUD SYNC
   User bookmarks and reading preferences are stored per Google UID
   in Cloud Firestore. Local storage remains as an offline fallback.
========================================================= */
const SIGFON_FIREBASE_CONFIG = {
  apiKey: "AIzaSyAfAXTqt901bg-lmedp_lVz-pr0qqOTNE4",
  authDomain: "sigmafdailytimes.firebaseapp.com",
  projectId: "sigmafdailytimes",
  storageBucket: "sigmafdailytimes.firebasestorage.app",
  messagingSenderId: "1064256594893",
  appId: "1:1064256594893:web:2888cfea4f877321981a84",
  measurementId: "G-NMWZL6TB4W"
};

let sigfonCloudDb = null;
let sigfonCloudUser = null;
let sigfonCloudSyncReady = false;
let sigfonCloudSaveTimer = null;

function sigfonFirebaseConfigured() {
  return SIGFON_FIREBASE_CONFIG.apiKey !== "PASTE_FIREBASE_API_KEY_HERE" &&
    SIGFON_FIREBASE_CONFIG.projectId !== "YOUR_PROJECT_ID" &&
    SIGFON_FIREBASE_CONFIG.appId !== "PASTE_FIREBASE_APP_ID_HERE";
}

function queueSigfonCloudSave() {
  if (!sigfonCloudDb || !sigfonCloudUser || !sigfonCloudSyncReady) return;
  window.clearTimeout(sigfonCloudSaveTimer);
  sigfonCloudSaveTimer = window.setTimeout(async () => {
    try {
      await sigfonCloudDb.collection("users").doc(sigfonCloudUser.uid).set({
        bookmarks: Array.isArray(state.bookmarks) ? state.bookmarks : [],
        settings: state.settings || loadSettings(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
      const status = document.getElementById("settingsStatus");
      if (status) status.textContent = "Synced to your Google account. Your data is available on other devices when you sign in.";
    } catch (error) {
      console.error("SIGMA F cloud save error:", error);
      showToast("Cloud sync failed. Check that Cloud Firestore is enabled in Firebase.");
    }
  }, 450);
}

async function syncSigfonAccountData(user) {
  sigfonCloudUser = user;
  sigfonCloudSyncReady = false;
  if (!user || !sigfonCloudDb) return;
  try {
    const ref = sigfonCloudDb.collection("users").doc(user.uid);
    const snapshot = await ref.get();
    const localBookmarks = loadBookmarks();
    const localSettings = state.settings || loadSettings();
    if (snapshot.exists) {
      const cloud = snapshot.data() || {};
      const merged = new Map();
      // Keep cloud records and merge any locally saved articles not uploaded yet.
      [...(Array.isArray(cloud.bookmarks) ? cloud.bookmarks : []), ...localBookmarks].forEach(item => {
        if (item && item.url) merged.set(item.url, item);
      });
      state.bookmarks = [...merged.values()];
      state.settings = { ...DEFAULT_SETTINGS, ...localSettings, ...(cloud.settings || {}) };
    } else {
      // First Google sign-in: migrate this browser's existing data into the account.
      state.bookmarks = localBookmarks;
      state.settings = { ...DEFAULT_SETTINGS, ...localSettings };
    }
    try {
      localStorage.setItem(CONFIG.bookmarkStorageKey, JSON.stringify(state.bookmarks));
      localStorage.setItem("sigfon_world_settings_v1", JSON.stringify(state.settings));
    } catch (storageError) { console.warn("Local cache update failed:", storageError); }
    applySettings();
    syncTTSLanguage();
    renderBookmarks();
    renderNews();
    updateStats();
    sigfonCloudSyncReady = true;
    queueSigfonCloudSave();
    showToast("Google account synced. Your bookmarks and settings follow your account.");
  } catch (error) {
    console.error("SIGMA F cloud sync load error:", error);
    sigfonCloudSyncReady = false;
    showToast("Login berhasil, tetapi Cloud Firestore belum siap. Ikuti langkah Firestore di README.");
  }
}

function initializeSigfonGoogleLogin() {
  const button = document.getElementById("googleLoginButton");
  if (!button) return;
  const label = button.querySelector(".google-button-label");
  const setLoginLabel = value => {
    if (label) label.textContent = value;
    else button.textContent = value;
    window.refreshSigmaLocalization?.(button);
  };
  if (!window.firebase || !sigfonFirebaseConfigured()) {
    setLoginLabel("Atur Firebase dulu");
    button.title = "Firebase Google sign-in is not configured.";
    button.addEventListener("click", () => showToast("Firebase Google Login belum dikonfigurasi."));
    return;
  }
  try {
    if (!firebase.apps.length) firebase.initializeApp(SIGFON_FIREBASE_CONFIG);
    const auth = firebase.auth();
    sigfonCloudDb = firebase.firestore();
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    button.addEventListener("click", async () => {
      if (auth.currentUser) {
        try {
          await auth.signOut();
          sigfonCloudUser = null;
          sigfonCloudSyncReady = false;
          showToast("Kamu sudah logout. Data cloud tetap tersimpan di akun Google.");
        } catch (error) { console.error(error); showToast("Logout gagal. Coba lagi."); }
        return;
      }
      button.disabled = true;
      setLoginLabel("Menghubungkan...");
      try {
        await auth.signInWithPopup(provider);
        showToast("Berhasil masuk dengan Google.");
      } catch (error) {
        console.error("Google sign-in error:", error);
        if (error.code === "auth/popup-blocked" || error.code === "auth/cancelled-popup-request") {
          try { await auth.signInWithRedirect(provider); return; } catch (redirectError) { console.error(redirectError); }
        }
        showToast(error.code === "auth/unauthorized-domain" ? "Tambahkan domain website di Firebase Authorized domains." : "Login Google gagal. Periksa konfigurasi Firebase.");
      } finally { button.disabled = false; }
    });

    auth.getRedirectResult().catch(error => {
      console.error("Google redirect sign-in error:", error);
      showToast("Login Google tidak berhasil diselesaikan.");
    });

    auth.onAuthStateChanged(user => {
      if (user) {
        const firstName = user.displayName ? user.displayName.split(" ")[0] : "Google account";
        setLoginLabel(`${firstName} · Keluar`);
        button.classList.add("is-signed-in");
        button.setAttribute("aria-label", `Signed in as ${user.displayName || user.email}. Click to sign out.`);
        syncSigfonAccountData(user);
      } else {
        setLoginLabel("Masuk dengan Google");
        button.classList.remove("is-signed-in");
        button.setAttribute("aria-label", "Sign in with Google");
        sigfonCloudUser = null;
        sigfonCloudSyncReady = false;
      }
    });
  } catch (error) {
    console.error("Firebase initialization error:", error);
    setLoginLabel("Login tidak tersedia");
    button.disabled = true;
  }
}

document.addEventListener("DOMContentLoaded", initializeSigfonGoogleLogin, { once: true });
