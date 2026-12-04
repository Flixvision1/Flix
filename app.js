/* ==========================================================================
   StreamPulse — app.js (Part 1: Config, Sources, State & Storage Helpers)
   ========================================================================== */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  /* ========================================================================
     1. API CONFIGURATION & STREAMING SOURCES
     ======================================================================== */
  const CONFIG = {
    TMDB_API_KEY: "04c35731a5ee918f014970082a0088b1",
    TMDB_BASE_URL: "https://api.themoviedb.org/3",
    IMG_BASE_URL: "https://image.tmdb.org/t/p/",
    STORAGE_KEYS: {
      FAVORITES: "sp_favorites_v1",
      WATCHLIST: "sp_watchlist_v1",
      HISTORY: "sp_history_v1",
      SETTINGS: "sp_settings_v1"
    }
  };

  const STREAM_SOURCES = [
    {
      id: "vidsrc_cc",
      name: "VidSrc CC (خێرا)",
      movieUrl: (id) => `https://vidsrc.cc/v2/embed/movie/${id}`,
      tvUrl: (id, s, e) => `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`
    },
    {
      id: "vidsrc_me",
      name: "VidSrc ME",
      movieUrl: (id) => `https://vidsrc.net/embed/movie?tmdb=${id}`,
      tvUrl: (id, s, e) => `https://vidsrc.net/embed/tv?tmdb=${id}&season=${s}&episode=${e}`
    },
    {
      id: "embed_su",
      name: "Embed.su",
      movieUrl: (id) => `https://embed.su/embed/movie/${id}`,
      tvUrl: (id, s, e) => `https://embed.su/embed/tv/${id}/${s}/${e}`
    },
    {
      id: "autoembed",
      name: "AutoEmbed HD",
      movieUrl: (id) => `https://player.autoembed.cc/embed/movie/${id}`,
      tvUrl: (id, s, e) => `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}`
    }
  ];

  const DEFAULT_SETTINGS = {
    imageQuality: "w500",
    defaultSource: "vidsrc_cc",
    autoplayHero: true,
    language: "en-US"
  };

  /* ========================================================================
     2. APPLICATION STATE
     ======================================================================== */
  const state = {
    activeTab: "home",
    librarySubTab: "favorites",
    isOnline: navigator.onLine,

    heroItems: [],
    heroIndex: 0,
    heroTimer: null,

    moviesPage: 1,
    moviesGenre: "",
    moviesSort: "popularity.desc",

    tvPage: 1,
    tvGenre: "",
    tvSort: "popularity.desc",

    searchQuery: "",
    searchType: "multi",
    searchDebounce: null,

    favorites: loadJSON(CONFIG.STORAGE_KEYS.FAVORITES, []),
    watchlist: loadJSON(CONFIG.STORAGE_KEYS.WATCHLIST, []),
    history: loadJSON(CONFIG.STORAGE_KEYS.HISTORY, []),
    settings: { ...DEFAULT_SETTINGS, ...loadJSON(CONFIG.STORAGE_KEYS.SETTINGS, {}) },

    detailState: {
      open: false,
      mediaType: "movie",
      item: null,
      season: 1,
      episode: 1,
      sourceId: "vidsrc_cc",
      pseudoFullscreen: false,
      trailerKey: null
    },

    personState: {
      open: false,
      personId: null
    }
  };

  /* ========================================================================
     3. STORAGE, TOAST & FETCH HELPERS
     ======================================================================== */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      showToast("پاشەکەوتکردن لە بیرگەی وێبگەڕ سەرکەوتوو نەبوو");
    }
  }

  function showToast(message, duration = 2600) {
    const container = $("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, duration);
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getPosterUrl(path, size) {
    if (!path) {
      return "data:image/svg+xml;utf8," + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">
          <rect width="300" height="450" fill="#181d2b"/>
          <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6f788f" font-family="sans-serif" font-size="18">No Image</text>
        </svg>`
      );
    }
    const chosenSize = size || state.settings.imageQuality || "w500";
    return `${CONFIG.IMG_BASE_URL}${chosenSize}${path}`;
  }

  function getBackdropUrl(path) {
    if (!path) return getPosterUrl(null);
    return `${CONFIG.IMG_BASE_URL}w1280${path}`;
  }

  async function tmdbFetch(endpoint, params = {}) {
    const url = new URL(`${CONFIG.TMDB_BASE_URL}${endpoint}`);
    url.searchParams.set("api_key", CONFIG.TMDB_API_KEY);
    url.searchParams.set("language", state.settings.language || "en-US");

    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        url.searchParams.set(k, String(v));
      }
    });

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`TMDB Error ${response.status}`);
    }
    return response.json();
  }

  function normalizeItem(raw, fallbackType = "movie") {
    const mediaType = raw.media_type || fallbackType;
    return {
      id: raw.id,
      media_type: mediaType,
      title: raw.title || raw.name || "بێ ناونیشان",
      poster_path: raw.poster_path || raw.profile_path || "",
      backdrop_path: raw.backdrop_path || "",
      vote_average: typeof raw.vote_average === "number" ? raw.vote_average : 0,
      release_date: raw.release_date || raw.first_air_date || "",
      overview: raw.overview || ""
    };
  }
  
    /* ========================================================================
     4. LIBRARY (FAVORITES, WATCHLIST, HISTORY) & POSTER CARD BUILDER
     ======================================================================== */
  function isInList(list, id, mediaType) {
    return list.some((entry) => Number(entry.id) === Number(id) && entry.media_type === mediaType);
  }

  function toggleLibraryItem(listKey, rawItem) {
    const item = normalizeItem(rawItem, rawItem.media_type || "movie");
    const list = state[listKey];
    const idx = list.findIndex(
      (entry) => Number(entry.id) === Number(item.id) && entry.media_type === item.media_type
    );

    if (idx >= 0) {
      list.splice(idx, 1);
      showToast(listKey === "favorites" ? "لە دڵخوازەکان لابرا" : "لە لیستی سەیرکردن لابرا");
    } else {
      list.unshift({ ...item, addedAt: Date.now() });
      showToast(listKey === "favorites" ? "زیادکرا بۆ دڵخوازەکان" : "زیادکرا بۆ لیستی سەیرکردن");
    }

    const storageKey =
      listKey === "favorites" ? CONFIG.STORAGE_KEYS.FAVORITES : CONFIG.STORAGE_KEYS.WATCHLIST;
    saveJSON(storageKey, list);
    syncLibraryBadges();
  }

  function recordHistory(rawItem, extra = {}) {
    const item = normalizeItem(rawItem, rawItem.media_type || "movie");
    state.history = state.history.filter(
      (entry) => !(Number(entry.id) === Number(item.id) && entry.media_type === item.media_type)
    );
    state.history.unshift({
      ...item,
      ...extra,
      watchedAt: Date.now()
    });
    if (state.history.length > 60) {
      state.history.length = 60;
    }
    saveJSON(CONFIG.STORAGE_KEYS.HISTORY, state.history);
  }

  function syncLibraryBadges() {
    document.querySelectorAll(".poster-fav-btn").forEach((btn) => {
      const id = Number(btn.dataset.id);
      const type = btn.dataset.type;
      const active = isInList(state.favorites, id, type);
      btn.classList.toggle("active", active);
      btn.textContent = active ? "♥" : "♡";
    });

    if (state.detailState.open && state.detailState.item) {
      const { id, media_type } = state.detailState.item;
      const favBtn = $("toggle-fav-btn");
      const watchBtn = $("toggle-watchlist-btn");
      if (favBtn) {
        const isFav = isInList(state.favorites, id, media_type);
        favBtn.classList.toggle("active-state", isFav);
        favBtn.textContent = isFav ? "♥ لە دڵخوازەکاندایە" : "♡ دڵخواز";
      }
      if (watchBtn) {
        const isWatch = isInList(state.watchlist, id, media_type);
        watchBtn.classList.toggle("active-state", isWatch);
        watchBtn.textContent = isWatch ? "✓ لە لیستی سەیرکردندایە" : "＋ لیستی سەیرکردن";
      }
    }

    if (state.activeTab === "favorites") {
      renderLibraryView();
    }
  }

  function createPosterCard(rawItem, fallbackType = "movie") {
    const item = normalizeItem(rawItem, fallbackType);
    const year = item.release_date ? item.release_date.slice(0, 4) : "—";
    const rating = item.vote_average ? item.vote_average.toFixed(1) : "NR";
    const isFav = isInList(state.favorites, item.id, item.media_type);
    const typeLabel = item.media_type === "tv" ? "زنجیرە" : item.media_type === "person" ? "کەسایەتی" : "فیلم";

    const card = document.createElement("article");
    card.className = "poster-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", item.title);

    card.innerHTML = `
      <div class="poster-thumb-wrap">
        <img src="${escapeHTML(getPosterUrl(item.poster_path))}" alt="${escapeHTML(item.title)}" loading="lazy" />
        ${item.media_type !== "person" ? `<span class="poster-rating-pill">★ ${escapeHTML(rating)}</span>` : ""}
        ${
          item.media_type !== "person"
            ? `<button type="button" class="poster-fav-btn ${isFav ? "active" : ""}" data-id="${item.id}" data-type="${escapeHTML(item.media_type)}" aria-label="دڵخواز">${isFav ? "♥" : "♡"}</button>`
            : ""
        }
      </div>
      <div class="poster-info">
        <h3 class="poster-title">${escapeHTML(item.title)}</h3>
        <div class="poster-meta">
          <span>${escapeHTML(year)}</span>
          <span>${escapeHTML(typeLabel)}</span>
        </div>
      </div>
    `;

    const favBtn = card.querySelector(".poster-fav-btn");
    if (favBtn) {
      favBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleLibraryItem("favorites", item);
      });
    }

    const openTarget = () => {
      if (item.media_type === "person") {
        openPersonModal(item.id);
      } else {
        openDetailModal(item.media_type, item.id);
      }
    };

    card.addEventListener("click", openTarget);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openTarget();
      }
    });

    return card;
  }

  /* ========================================================================
     5. HERO SLIDER & HOME VIEW
     ======================================================================== */
  function renderHero() {
    const slidesEl = $("hero-slides");
    const dotsEl = $("hero-dots");
    if (!slidesEl || !dotsEl || !state.heroItems.length) return;

    slidesEl.innerHTML = "";
    dotsEl.innerHTML = "";

    state.heroItems.forEach((item, index) => {
      const slide = document.createElement("div");
      slide.className = `hero-slide ${index === state.heroIndex ? "active" : ""}`;
      slide.innerHTML = `<img src="${escapeHTML(getBackdropUrl(item.backdrop_path || item.poster_path))}" alt="${escapeHTML(item.title)}" />`;
      slidesEl.appendChild(slide);

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `hero-dot ${index === state.heroIndex ? "active" : ""}`;
      dot.setAttribute("aria-label", `سلایدی ${index + 1}`);
      dot.addEventListener("click", () => setHeroSlide(index, true));
      dotsEl.appendChild(dot);
    });

    updateHeroContent();
    restartHeroTimer();
  }

  function updateHeroContent() {
    const contentEl = $("hero-content");
    const item = state.heroItems[state.heroIndex];
    if (!contentEl || !item) return;

    const year = item.release_date ? item.release_date.slice(0, 4) : "";
    const rating = item.vote_average ? item.vote_average.toFixed(1) : "NR";
    const badge = item.media_type === "tv" ? "زنجیرەی ترێند" : "فیلمی ترێند";

    contentEl.innerHTML = `
      <div class="hero-meta">
        <span class="hero-badge">${badge}</span>
        <span class="hero-rating">★ ${escapeHTML(rating)}</span>
        ${year ? `<span>${escapeHTML(year)}</span>` : ""}
      </div>
      <h1 class="hero-title">${escapeHTML(item.title)}</h1>
      <p class="hero-overview">${escapeHTML(item.overview || "بینینی وردەکاری و لێدانی ڕاستەوخۆ بە کوالێتی بەرز.")}</p>
      <div class="hero-actions">
        <button type="button" class="btn btn-primary" id="hero-play-btn">▶ لێدان ئێستا</button>
        <button type="button" class="btn btn-ghost" id="hero-info-btn">ℹ وردەکاری زیاتر</button>
      </div>
    `;

    $("hero-play-btn")?.addEventListener("click", () => openDetailModal(item.media_type, item.id, true));
    $("hero-info-btn")?.addEventListener("click", () => openDetailModal(item.media_type, item.id, false));
  }

  function setHeroSlide(nextIndex, userTriggered = false) {
    const total = state.heroItems.length;
    if (!total) return;
    state.heroIndex = ((nextIndex % total) + total) % total;

    document.querySelectorAll(".hero-slide").forEach((el, idx) => {
      el.classList.toggle("active", idx === state.heroIndex);
    });
    document.querySelectorAll(".hero-dot").forEach((el, idx) => {
      el.classList.toggle("active", idx === state.heroIndex);
    });

    updateHeroContent();
    if (userTriggered) restartHeroTimer();
  }

  function restartHeroTimer() {
    if (state.heroTimer) clearInterval(state.heroTimer);
    if (!state.settings.autoplayHero || state.heroItems.length < 2) return;
    state.heroTimer = setInterval(() => {
      if (state.activeTab === "home" && !state.detailState.open) {
        setHeroSlide(state.heroIndex + 1, false);
      }
    }, 6500);
  }

  async function loadHomeView() {
    const rowsContainer = $("home-rows");
    if (!rowsContainer) return;

    rowsContainer.innerHTML = `<div class="empty-state">چاوەڕوان بە، ناوەڕۆکەکان باردەکرێن...</div>`;

    try {
      const [trendingAll, popularMovies, topRatedMovies, popularTV, airingTV] = await Promise.all([
        tmdbFetch("/trending/all/day"),
        tmdbFetch("/movie/popular"),
        tmdbFetch("/movie/top_rated"),
        tmdbFetch("/tv/popular"),
        tmdbFetch("/tv/on_the_air")
      ]);

      const validTrending = (trendingAll.results || [])
        .filter((r) => r.media_type === "movie" || r.media_type === "tv")
        .map((r) => normalizeItem(r, r.media_type));

      state.heroItems = validTrending.slice(0, 6);
      state.heroIndex = 0;
      renderHero();

      const sections = [
        { title: "ترێندەکانی ئەمڕۆ", items: validTrending, type: "movie" },
        { title: "فیلمە بەناوبانگەکان", items: popularMovies.results || [], type: "movie" },
        { title: "باشترین فیلمە هەڵسەنگێندراوەکان", items: topRatedMovies.results || [], type: "movie" },
        { title: "زنجیرە بەناوبانگەکان", items: popularTV.results || [], type: "tv" },
        { title: "زنجیرە بەردەوامەکان", items: airingTV.results || [], type: "tv" }
      ];

      rowsContainer.innerHTML = "";
      sections.forEach((sec) => {
        if (!sec.items.length) return;
        const block = document.createElement("section");
        block.className = "row-block";
        block.innerHTML = `
          <div class="row-header">
            <h2 class="row-title">${escapeHTML(sec.title)}</h2>
          </div>
          <div class="poster-row"></div>
        `;
        const rowEl = block.querySelector(".poster-row");
        sec.items.slice(0, 16).forEach((item) => {
          rowEl.appendChild(createPosterCard(item, sec.type));
        });
        rowsContainer.appendChild(block);
      });
    } catch {
      rowsContainer.innerHTML = `<div class="empty-state">بارکردنی داتاکان سەرکەوتوو نەبوو. پەیوەندی ئینتەرنێت بپشکنە.</div>`;
    }
  }
  
    /* ========================================================================
     6. MOVIES, TV SHOWS, SEARCH, LIBRARY & SETTINGS VIEWS
     ======================================================================== */
  const GENRES = {
    movie: [
      { id: "", name: "هەموو جۆرەکان" },
      { id: "28", name: "ئاکشن" },
      { id: "12", name: "سەرکێشی" },
      { id: "16", name: "ئەنیمەیشن" },
      { id: "35", name: "کۆمیدی" },
      { id: "18", name: "دراما" },
      { id: "27", name: "ترسناک" },
      { id: "878", name: "خەیاڵی زانستی" },
      { id: "53", name: "هەستبزوێن" }
    ],
    tv: [
      { id: "", name: "هەموو جۆرەکان" },
      { id: "10759", name: "ئاکشن و سەرکێشی" },
      { id: "16", name: "ئەنیمەیشن" },
      { id: "35", name: "کۆمیدی" },
      { id: "18", name: "دراما" },
      { id: "9648", name: "نهێنی" },
      { id: "10765", name: "خەیاڵی و فانتازیا" }
    ]
  };

  function renderFilterBar(containerId, mediaType, currentGenre, currentSort, onChange) {
    const container = $(containerId);
    if (!container) return;

    const genreOptions = GENRES[mediaType]
      .map(
        (g) =>
          `<button type="button" class="chip ${String(currentGenre) === String(g.id) ? "active" : ""}" data-genre="${escapeHTML(g.id)}">${escapeHTML(g.name)}</button>`
      )
      .join("");

    container.innerHTML = `
      ${genreOptions}
      <select class="select-control" aria-label="ڕیزکردن">
        <option value="popularity.desc" ${currentSort === "popularity.desc" ? "selected" : ""}>بەناوبانگترین</option>
        <option value="vote_average.desc" ${currentSort === "vote_average.desc" ? "selected" : ""}>باشترین هەڵسەنگاندن</option>
        <option value="primary_release_date.desc" ${currentSort === "primary_release_date.desc" ? "selected" : ""}>نوێترینەکان</option>
      </select>
    `;

    container.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        onChange({ genre: btn.dataset.genre, sort: currentSort });
      });
    });

    const selectEl = container.querySelector("select");
    selectEl?.addEventListener("change", (e) => {
      onChange({ genre: currentGenre, sort: e.target.value });
    });
  }

  async function loadDiscoverGrid(mediaType, append = false) {
    const isMovie = mediaType === "movie";
    const gridId = isMovie ? "movies-grid" : "tv-grid";
    const loadMoreId = isMovie ? "movies-load-more-wrap" : "tv-load-more-wrap";
    const grid = $(gridId);
    const loadWrap = $(loadMoreId);
    if (!grid || !loadWrap) return;

    const page = isMovie ? state.moviesPage : state.tvPage;
    const genre = isMovie ? state.moviesGenre : state.tvGenre;
    const sort = isMovie ? state.moviesSort : state.tvSort;

    renderFilterBar(
      isMovie ? "movies-filters" : "tv-filters",
      mediaType,
      genre,
      sort,
      ({ genre: nextGenre, sort: nextSort }) => {
        if (isMovie) {
          state.moviesGenre = nextGenre;
          state.moviesSort = nextSort;
          state.moviesPage = 1;
        } else {
          state.tvGenre = nextGenre;
          state.tvSort = nextSort;
          state.tvPage = 1;
        }
        loadDiscoverGrid(mediaType, false);
      }
    );

    if (!append) {
      grid.innerHTML = `<div class="empty-state">باردەکرێت...</div>`;
    }
    loadWrap.innerHTML = "";

    try {
      const endpoint = isMovie ? "/discover/movie" : "/discover/tv";
      const params = {
        page,
        with_genres: genre,
        sort_by: sort
      };
      if (sort === "vote_average.desc") {
        params["vote_count.gte"] = 200;
      }

      const data = await tmdbFetch(endpoint, params);
      const results = data.results || [];

      if (!append) grid.innerHTML = "";
      if (!results.length && !append) {
        grid.innerHTML = `<div class="empty-state">هیچ ئەنجامێک نەدۆزرایەوە بۆ ئەم فلتەرە.</div>`;
        return;
      }

      results.forEach((raw) => {
        grid.appendChild(createPosterCard(raw, mediaType));
      });

      if (page < (data.total_pages || 1)) {
        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "btn btn-ghost";
        moreBtn.textContent = "بینینی زیاتر";
        moreBtn.addEventListener("click", () => {
          if (isMovie) state.moviesPage += 1;
          else state.tvPage += 1;
          loadDiscoverGrid(mediaType, true);
        });
        loadWrap.appendChild(moreBtn);
      }
    } catch {
      if (!append) {
        grid.innerHTML = `<div class="empty-state">هەڵەیەک ڕوویدا لە کاتی هێنانی لیستەکە.</div>`;
      }
    }
  }

  async function runSearch() {
    const container = $("search-results-container");
    if (!container) return;

    const query = state.searchQuery.trim();
    if (!query) {
      container.innerHTML = `<div class="empty-state">وشەیەک بنووسە بۆ گەڕان لە فیلم، زنجیرە و کەسایەتییەکان.</div>`;
      return;
    }

    container.innerHTML = `<div class="empty-state">دەگەڕێت بۆ "${escapeHTML(query)}"...</div>`;

    try {
      const endpoint =
        state.searchType === "multi" ? "/search/multi" : `/search/${state.searchType}`;
      const data = await tmdbFetch(endpoint, { query, page: 1 });
      const items = (data.results || []).filter((item) =>
        state.searchType === "multi"
          ? ["movie", "tv", "person"].includes(item.media_type)
          : true
      );

      if (!items.length) {
        container.innerHTML = `<div class="empty-state">هیچ ئەنجامێک بۆ "${escapeHTML(query)}" نەدۆزرایەوە.</div>`;
        return;
      }

      container.innerHTML = `<div class="poster-grid" id="search-grid"></div>`;
      const grid = $("search-grid");
      items.forEach((item) => {
        const resolvedType = state.searchType === "multi" ? item.media_type : state.searchType;
        grid.appendChild(createPosterCard(item, resolvedType));
      });
    } catch {
      container.innerHTML = `<div class="empty-state">کێشەیەک لە گەڕاندا ڕوویدا.</div>`;
    }
  }

  function renderLibraryView() {
    const container = $("library-content");
    if (!container) return;

    const subTab = state.librarySubTab;
    const list =
      subTab === "favorites"
        ? state.favorites
        : subTab === "watchlist"
          ? state.watchlist
          : state.history;

    if (!list.length) {
      const emptyMsg =
        subTab === "favorites"
          ? "هیچ ناوەڕۆکێک لە دڵخوازەکاندا نییە."
          : subTab === "watchlist"
            ? "لیستی سەیرکردن بەتاڵە."
            : "هیچ مێژوویەکی بینین تۆمار نەکراوە.";
      container.innerHTML = `<div class="empty-state">${emptyMsg}</div>`;
      return;
    }

    container.innerHTML = `<div class="poster-grid" id="library-grid"></div>`;
    const grid = $("library-grid");
    list.forEach((item) => {
      grid.appendChild(createPosterCard(item, item.media_type || "movie"));
    });
  }

  function applySettingsToDOM() {
    if (!state.detailState.open) {
      state.detailState.sourceId = state.settings.defaultSource || "vidsrc_cc";
    }
    restartHeroTimer();
  }

  function renderSettingsControls() {
    const container = $("settings-container");
    if (!container) return;

    const sourceOptions = STREAM_SOURCES.map(
      (s) =>
        `<option value="${escapeHTML(s.id)}" ${state.settings.defaultSource === s.id ? "selected" : ""}>${escapeHTML(s.name)}</option>`
    ).join("");

    container.innerHTML = `
      <div class="settings-card">
        <h2 class="settings-card-title">سەرچاوەی لێدانی بنەڕەتی</h2>
        <p class="settings-card-desc">هەڵبژاردنی سەرچاوەی سەرەکی بۆ پەخشکردنی فیلم و زنجیرەکان.</p>
        <select class="select-control" id="setting-default-source">${sourceOptions}</select>
      </div>

      <div class="settings-card">
        <h2 class="settings-card-title">کوالێتی وێنەکان</h2>
        <p class="settings-card-desc">دیاریکردنی قەبارەی وێنەکان بەپێی خێرایی ئینتەرنێت.</p>
        <select class="select-control" id="setting-img-quality">
          <option value="w342" ${state.settings.imageQuality === "w342" ? "selected" : ""}>مامناوەند (w342 - کەمترین داتا)</option>
          <option value="w500" ${state.settings.imageQuality === "w500" ? "selected" : ""}>بەرز (w500 - پێشنیارکراو)</option>
          <option value="w780" ${state.settings.imageQuality === "w780" ? "selected" : ""}>زۆر بەرز (w780)</option>
        </select>
      </div>

      <div class="settings-card">
        <h2 class="settings-card-title">گۆڕینی خۆکاری سلایدی سەرەکی</h2>
        <p class="settings-card-desc">چالاککردن یان ناچالاککردنی گۆڕینی خۆکاری وێنەکانی سەرەوە.</p>
        <button type="button" class="btn btn-ghost" id="setting-autoplay-btn">
          ${state.settings.autoplayHero ? "✓ چالاکە (ئۆتۆپلەی)" : "ناچالاکە"}
        </button>
      </div>

      <div class="settings-card">
        <h2 class="settings-card-title">پاککردنەوەی داتای ناوخۆیی</h2>
        <p class="settings-card-desc">سڕینەوەی مێژووی سەیرکردن و گەڕانەوە بۆ دۆخی سەرەتا.</p>
        <button type="button" class="btn btn-ghost" id="setting-clear-history-btn">سڕینەوەی مێژوو</button>
      </div>
    `;

    $("setting-default-source")?.addEventListener("change", (e) => {
      state.settings.defaultSource = e.target.value;
      saveJSON(CONFIG.STORAGE_KEYS.SETTINGS, state.settings);
      applySettingsToDOM();
      showToast("سەرچاوەی بنەڕەتی پاشەکەوت کرا");
    });

    $("setting-img-quality")?.addEventListener("change", (e) => {
      state.settings.imageQuality = e.target.value;
      saveJSON(CONFIG.STORAGE_KEYS.SETTINGS, state.settings);
      showToast("کوالێتی وێنە نوێکرایەوە");
    });

    $("setting-autoplay-btn")?.addEventListener("click", () => {
      state.settings.autoplayHero = !state.settings.autoplayHero;
      saveJSON(CONFIG.STORAGE_KEYS.SETTINGS, state.settings);
      renderSettingsControls();
      applySettingsToDOM();
    });

    $("setting-clear-history-btn")?.addEventListener("click", () => {
      state.history = [];
      saveJSON(CONFIG.STORAGE_KEYS.HISTORY, []);
      showToast("مێژووی بینین سڕایەوە");
    });
  }
  
    /* ========================================================================
     7. DETAIL MODAL, STREAMING PLAYER & PERSON/TRAILER MODALS
     ======================================================================== */
  function buildStreamUrl(sourceId, mediaType, tmdbId, season = 1, episode = 1) {
    const src = STREAM_SOURCES.find((s) => s.id === sourceId) || STREAM_SOURCES[0];
    if (mediaType === "tv") {
      return src.tvUrl(tmdbId, season, episode);
    }
    return src.movieUrl(tmdbId);
  }

  function startPlayback(autoScroll = true) {
    const { mediaType, item, season, episode, sourceId } = state.detailState;
    if (!item) return;

    const iframe = $("player-iframe");
    const placeholder = $("player-placeholder");
    if (!iframe) return;

    const url = buildStreamUrl(sourceId, mediaType, item.id, season, episode);
    iframe.src = url;
    iframe.classList.add("active");
    placeholder?.classList.add("hidden");

    recordHistory(item, {
      season: mediaType === "tv" ? season : undefined,
      episode: mediaType === "tv" ? episode : undefined
    });

    if (autoScroll) {
      $("player-stage")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function resetPlayerStage(titleText = "ئامادەیە بۆ لێدان") {
    const iframe = $("player-iframe");
    const placeholder = $("player-placeholder");
    const titleEl = $("player-placeholder-title");
    if (iframe) {
      iframe.src = "";
      iframe.classList.remove("active");
    }
    if (titleEl) titleEl.textContent = titleText;
    placeholder?.classList.remove("hidden");
  }

  function populateSourceSelect() {
    const sel = $("source-select");
    if (!sel) return;
    sel.innerHTML = STREAM_SOURCES.map(
      (s) =>
        `<option value="${escapeHTML(s.id)}" ${state.detailState.sourceId === s.id ? "selected" : ""}>${escapeHTML(s.name)}</option>`
    ).join("");
  }

  async function loadSeasonEpisodes(tvId, seasonNumber, selectedEpisode = 1) {
    const epSelect = $("episode-select");
    const epGrid = $("episodes-grid");
    if (!epSelect || !epGrid) return;

    epSelect.innerHTML = `<option value="1">ئەڵقەی 1</option>`;
    epGrid.innerHTML = `<div class="empty-state">ئەڵقەکان باردەکرێن...</div>`;

    try {
      const seasonData = await tmdbFetch(`/tv/${tvId}/season/${seasonNumber}`);
      const episodes = seasonData.episodes || [];
      if (!episodes.length) {
        epGrid.innerHTML = `<div class="empty-state">هیچ ئەڵقەیەک بۆ ئەم وەرزە تۆمار نەکراوە.</div>`;
        return;
      }

      epSelect.innerHTML = episodes
        .map(
          (ep) =>
            `<option value="${ep.episode_number}" ${Number(ep.episode_number) === Number(selectedEpisode) ? "selected" : ""}>ئەڵقەی ${ep.episode_number}</option>`
        )
        .join("");

      epGrid.innerHTML = "";
      episodes.forEach((ep) => {
        const isCurrent = Number(ep.episode_number) === Number(state.detailState.episode);
        const card = document.createElement("button");
        card.type = "button";
        card.className = `episode-card ${isCurrent ? "active" : ""}`;
        card.innerHTML = `
          <div class="episode-num">ئەڵقەی ${escapeHTML(ep.episode_number)}</div>
          <div class="episode-name">${escapeHTML(ep.name || `Episode ${ep.episode_number}`)}</div>
        `;
        card.addEventListener("click", () => {
          state.detailState.episode = ep.episode_number;
          epSelect.value = String(ep.episode_number);
          epGrid.querySelectorAll(".episode-card").forEach((el) => el.classList.remove("active"));
          card.classList.add("active");
          startPlayback(true);
        });
        epGrid.appendChild(card);
      });
    } catch {
      epGrid.innerHTML = `<div class="empty-state">هێنانی زانیاری ئەڵقەکان سەرکەوتوو نەبوو.</div>`;
    }
  }

  async function openDetailModal(mediaType, id, autoPlay = false) {
    const modal = $("detail-modal");
    if (!modal) return;

    state.detailState.open = true;
    state.detailState.mediaType = mediaType;
    state.detailState.season = 1;
    state.detailState.episode = 1;
    state.detailState.sourceId = state.settings.defaultSource || "vidsrc_cc";
    state.detailState.trailerKey = null;

    resetPlayerStage("بارکردنی وردەکاری...");
    populateSourceSelect();

    $("detail-title").textContent = "باردەکرێت...";
    $("detail-overview").textContent = "";
    $("detail-tagline").textContent = "";
    $("detail-badges").innerHTML = "";
    $("detail-poster").src = getPosterUrl(null);
    $("cast-row").innerHTML = "";
    $("similar-row").innerHTML = "";
    $("episodes-grid").innerHTML = "";

    const isTV = mediaType === "tv";
    $("detail-media-badge").textContent = isTV ? "زنجیرە" : "فیلم";
    $("episode-nav-group").style.display = isTV ? "flex" : "none";
    $("episodes-section").style.display = isTV ? "block" : "none";

    modal.classList.add("open");
    syncLibraryBadges();

    try {
      const [details, credits, videos, similar] = await Promise.all([
        tmdbFetch(`/${mediaType}/${id}`),
        tmdbFetch(`/${mediaType}/${id}/credits`),
        tmdbFetch(`/${mediaType}/${id}/videos`),
        tmdbFetch(`/${mediaType}/${id}/similar`)
      ]);

      const norm = normalizeItem(details, mediaType);
      state.detailState.item = norm;

      $("detail-title").textContent = norm.title;
      $("detail-poster").src = getPosterUrl(norm.poster_path, "w500");
      $("detail-poster").alt = norm.title;
      $("detail-tagline").textContent = details.tagline ? `“${details.tagline}”` : "";
      $("detail-overview").textContent = norm.overview || "هیچ کورتەیەک بۆ ئەم ناوەڕۆکە بەردەست نییە.";

      const badges = [];
      if (norm.vote_average) badges.push(`★ ${norm.vote_average.toFixed(1)}`);
      if (norm.release_date) badges.push(norm.release_date.slice(0, 4));
      if (details.runtime) badges.push(`${details.runtime} خولەک`);
      if (isTV && details.number_of_seasons) badges.push(`${details.number_of_seasons} وەرز`);
      (details.genres || []).slice(0, 3).forEach((g) => badges.push(g.name));

      $("detail-badges").innerHTML = badges
        .map((b) => `<span class="meta-pill">${escapeHTML(b)}</span>`)
        .join("");

      const trailer =
        (videos.results || []).find((v) => v.site === "YouTube" && v.type === "Trailer") ||
        (videos.results || []).find((v) => v.site === "YouTube");
      state.detailState.trailerKey = trailer ? trailer.key : null;
      $("watch-trailer-btn").style.display = state.detailState.trailerKey ? "inline-flex" : "none";

      if (isTV) {
        const seasons = (details.seasons || []).filter((s) => s.season_number > 0);
        const seasonSelect = $("season-select");
        const listToUse = seasons.length ? seasons : [{ season_number: 1, name: "Season 1" }];
        seasonSelect.innerHTML = listToUse
          .map((s) => `<option value="${s.season_number}">وەرز ${s.season_number}</option>`)
          .join("");
        state.detailState.season = listToUse[0].season_number;
        await loadSeasonEpisodes(id, state.detailState.season, 1);
      }

      const castList = (credits.cast || []).slice(0, 12);
      const castRow = $("cast-row");
      castRow.innerHTML = "";
      castList.forEach((person) => {
        const card = document.createElement("div");
        card.className = "cast-card";
        card.innerHTML = `
          <img src="${escapeHTML(getPosterUrl(person.profile_path, "w185"))}" alt="${escapeHTML(person.name)}" loading="lazy" />
          <div class="cast-card-body">
            <div class="cast-name">${escapeHTML(person.name)}</div>
            <div class="cast-role">${escapeHTML(person.character || "")}</div>
          </div>
        `;
        card.addEventListener("click", () => openPersonModal(person.id));
        castRow.appendChild(card);
      });

      const similarList = (similar.results || []).slice(0, 10);
      const similarRow = $("similar-row");
      similarRow.innerHTML = "";
      similarList.forEach((sim) => {
        similarRow.appendChild(createPosterCard(sim, mediaType));
      });

      syncLibraryBadges();
      resetPlayerStage(`ئامادەیە بۆ لێدان: ${norm.title}`);

      if (autoPlay) {
        startPlayback(false);
      }
    } catch {
      $("detail-title").textContent = "کێشە لە هێنانی وردەکاری";
      resetPlayerStage("نەتوانرا زانیارییەکان باربکرێن");
    }
  }

  function setPlayerFullscreen(enable) {
    const stage = $("player-stage");
    if (!stage) return;
    state.detailState.pseudoFullscreen = Boolean(enable);
    stage.classList.toggle("pseudo-fullscreen", state.detailState.pseudoFullscreen);
  }

  function closeDetailModal() {
    setPlayerFullscreen(false);
    resetPlayerStage();
    state.detailState.open = false;
    state.detailState.item = null;
    $("detail-modal")?.classList.remove("open");
  }

  async function openPersonModal(personId) {
    const modal = $("person-modal");
    const body = $("person-body");
    if (!modal || !body) return;

    state.personState.open = true;
    state.personState.personId = personId;
    body.innerHTML = `<div class="empty-state">زانیاری کەسایەتی باردەکرێت...</div>`;
    modal.classList.add("open");

    try {
      const [person, credits] = await Promise.all([
        tmdbFetch(`/person/${personId}`),
        tmdbFetch(`/person/${personId}/combined_credits`)
      ]);

      const works = (credits.cast || [])
        .filter((w) => w.media_type === "movie" || w.media_type === "tv")
        .slice(0, 8);

      body.innerHTML = `
        <div class="detail-header-row">
          <img class="detail-poster" src="${escapeHTML(getPosterUrl(person.profile_path, "w342"))}" alt="${escapeHTML(person.name)}" />
          <div class="detail-meta-col">
            <h2 class="detail-title">${escapeHTML(person.name)}</h2>
            <div class="detail-badges">
              ${person.known_for_department ? `<span class="meta-pill">${escapeHTML(person.known_for_department)}</span>` : ""}
              ${person.birthday ? `<span class="meta-pill">لەدایکبوون: ${escapeHTML(person.birthday)}</span>` : ""}
              ${person.place_of_birth ? `<span class="meta-pill">${escapeHTML(person.place_of_birth)}</span>` : ""}
            </div>
            <p class="detail-overview">${escapeHTML(person.biography || "هیچ ژیاننامەیەک بەردەست نییە.")}</p>
          </div>
        </div>
        <div class="detail-section">
          <h3 class="detail-section-title">بەرهەمە ناسراوەکان</h3>
          <div class="poster-row" id="person-works-row"></div>
        </div>
      `;

      const worksRow = $("person-works-row");
      works.forEach((w) => {
        const card = createPosterCard(w, w.media_type);
        card.addEventListener("click", () => {
          closePersonModal();
        });
        worksRow.appendChild(card);
      });
    } catch {
      body.innerHTML = `<div class="empty-state">هێنانی زانیاری کەسایەتی سەرکەوتوو نەبوو.</div>`;
    }
  }

  function closePersonModal() {
    state.personState.open = false;
    state.personState.personId = null;
    $("person-modal")?.classList.remove("open");
  }

  function openTrailerModal() {
    const key = state.detailState.trailerKey;
    if (!key) {
      showToast("ترەیلەر بۆ ئەم ناوەڕۆکە بەردەست نییە");
      return;
    }
    const wrap = $("trailer-frame-wrap");
    if (wrap) {
      wrap.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(key)}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    }
    $("trailer-modal")?.classList.add("open");
  }

  function closeTrailerModal() {
    const wrap = $("trailer-frame-wrap");
    if (wrap) wrap.innerHTML = "";
    $("trailer-modal")?.classList.remove("open");
  }

  function openShortcutsModal() {
    $("shortcuts-modal")?.classList.add("open");
  }

  function closeShortcutsModal() {
    $("shortcuts-modal")?.classList.remove("open");
  }

  function setMobileDrawerOpen(open) {
    $("mobile-drawer")?.classList.toggle("open", open);
    $("mobile-drawer-backdrop")?.classList.toggle("open", open);
  }

  /* ========================================================================
     8. NAVIGATION, EVENTS, SHORTCUTS & BOOTSTRAP
     ======================================================================== */
  function switchTab(tabName) {
    const validTabs = ["home", "movies", "tv", "search", "favorites", "settings"];
    const targetTab = validTabs.includes(tabName) ? tabName : "home";
    state.activeTab = targetTab;

    document.querySelectorAll(".view-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `view-${targetTab}`);
    });

    document.querySelectorAll(".nav-pill, .drawer-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === targetTab);
    });

    setMobileDrawerOpen(false);

    if (targetTab === "home") {
      if (!state.heroItems.length) loadHomeView();
      else restartHeroTimer();
    } else if (targetTab === "movies") {
      if (!$("movies-grid")?.children.length) loadDiscoverGrid("movie", false);
    } else if (targetTab === "tv") {
      if (!$("tv-grid")?.children.length) loadDiscoverGrid("tv", false);
    } else if (targetTab === "search") {
      runSearch();
    } else if (targetTab === "favorites") {
      renderLibraryView();
    } else if (targetTab === "settings") {
      renderSettingsControls();
    }
  }

  function bindStaticEvents() {
    document.querySelectorAll(".nav-pill, .drawer-link").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    $("brand-logo-btn")?.addEventListener("click", () => switchTab("home"));
    $("open-search-btn")?.addEventListener("click", () => {
      switchTab("search");
      setTimeout(() => $("search-input")?.focus(), 50);
    });
    $("open-shortcuts-btn")?.addEventListener("click", openShortcutsModal);
    $("open-mobile-drawer-btn")?.addEventListener("click", () => setMobileDrawerOpen(true));
    $("close-mobile-drawer-btn")?.addEventListener("click", () => setMobileDrawerOpen(false));
    $("mobile-drawer-backdrop")?.addEventListener("click", () => setMobileDrawerOpen(false));

    $("hero-prev-btn")?.addEventListener("click", () => setHeroSlide(state.heroIndex - 1, true));
    $("hero-next-btn")?.addEventListener("click", () => setHeroSlide(state.heroIndex + 1, true));

    const searchInput = $("search-input");
    searchInput?.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      clearTimeout(state.searchDebounce);
      state.searchDebounce = setTimeout(runSearch, 300);
    });

    $("clear-search-btn")?.addEventListener("click", () => {
      state.searchQuery = "";
      if (searchInput) searchInput.value = "";
      runSearch();
    });

    document.querySelectorAll("#search-type-pills .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#search-type-pills .chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        state.searchType = chip.dataset.searchType || "multi";
        runSearch();
      });
    });

    document.querySelectorAll("#library-subtabs .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#library-subtabs .chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        state.librarySubTab = chip.dataset.libTab || "favorites";
        renderLibraryView();
      });
    });

    $("play-now-btn")?.addEventListener("click", () => startPlayback(true));
    $("watch-trailer-btn")?.addEventListener("click", openTrailerModal);
    $("detail-fullscreen-btn")?.addEventListener("click", () =>
      setPlayerFullscreen(!state.detailState.pseudoFullscreen)
    );
    $("close-detail-btn")?.addEventListener("click", closeDetailModal);
    $("detail-modal")?.addEventListener("click", (e) => {
      if (e.target === $("detail-modal")) closeDetailModal();
    });

    $("source-select")?.addEventListener("change", (e) => {
      state.detailState.sourceId = e.target.value;
      if ($("player-iframe")?.classList.contains("active")) {
        startPlayback(false);
      }
    });

    $("season-select")?.addEventListener("change", async (e) => {
      const nextSeason = Number(e.target.value) || 1;
      state.detailState.season = nextSeason;
      state.detailState.episode = 1;
      if (state.detailState.item) {
        await loadSeasonEpisodes(state.detailState.item.id, nextSeason, 1);
      }
    });

    $("episode-select")?.addEventListener("change", (e) => {
      state.detailState.episode = Number(e.target.value) || 1;
      document.querySelectorAll("#episodes-grid .episode-card").forEach((card, idx) => {
        card.classList.toggle("active", idx + 1 === state.detailState.episode);
      });
      startPlayback(true);
    });

    $("prev-episode-btn")?.addEventListener("click", () => {
      const epSel = $("episode-select");
      if (!epSel || epSel.selectedIndex <= 0) return;
      epSel.selectedIndex -= 1;
      epSel.dispatchEvent(new Event("change"));
    });

    $("next-episode-btn")?.addEventListener("click", () => {
      const epSel = $("episode-select");
      if (!epSel || epSel.selectedIndex >= epSel.options.length - 1) return;
      epSel.selectedIndex += 1;
      epSel.dispatchEvent(new Event("change"));
    });

    $("toggle-fav-btn")?.addEventListener("click", () => {
      if (state.detailState.item) {
        toggleLibraryItem("favorites", state.detailState.item);
      }
    });

    $("toggle-watchlist-btn")?.addEventListener("click", () => {
      if (state.detailState.item) {
        toggleLibraryItem("watchlist", state.detailState.item);
      }
    });

    $("close-person-btn")?.addEventListener("click", closePersonModal);
    $("person-modal")?.addEventListener("click", (e) => {
      if (e.target === $("person-modal")) closePersonModal();
    });

    $("close-trailer-btn")?.addEventListener("click", closeTrailerModal);
    $("trailer-modal")?.addEventListener("click", (e) => {
      if (e.target === $("trailer-modal")) closeTrailerModal();
    });

    $("close-shortcuts-btn")?.addEventListener("click", closeShortcutsModal);
    $("shortcuts-modal")?.addEventListener("click", (e) => {
      if (e.target === $("shortcuts-modal")) closeShortcutsModal();
    });

    window.addEventListener("online", () => {
      state.isOnline = true;
      $("offline-pill")?.classList.remove("visible");
      showToast("پەیوەندی ئینتەرنێت گەڕایەوە");
    });

    window.addEventListener("offline", () => {
      state.isOnline = false;
      $("offline-pill")?.classList.add("visible");
      showToast("پەیوەندی ئینتەرنێت پچڕا");
    });

    document.addEventListener("keydown", handleGlobalKeydown);
  }

  function handleGlobalKeydown(e) {
    const tag = document.activeElement?.tagName?.toLowerCase();
    const isTyping = tag === "input" || tag === "textarea" || tag === "select";

    if (e.key === "Escape") {
      if ($("trailer-modal")?.classList.contains("open")) {
        closeTrailerModal();
        return;
      }
      if ($("shortcuts-modal")?.classList.contains("open")) {
        closeShortcutsModal();
        return;
      }
      if (state.personState.open) {
        closePersonModal();
        return;
      }
      if (state.detailState.pseudoFullscreen) {
        setPlayerFullscreen(false);
        return;
      }
      if (state.detailState.open) {
        closeDetailModal();
        return;
      }
      setMobileDrawerOpen(false);
      return;
    }

    if (isTyping) return;

    const hasOpenModal =
      state.detailState.open ||
      state.personState.open ||
      $("trailer-modal")?.classList.contains("open") ||
      $("shortcuts-modal")?.classList.contains("open");

    if (e.key === "/") {
      e.preventDefault();
      switchTab("search");
      setTimeout(() => $("search-input")?.focus(), 50);
    } else if (e.key === "?") {
      e.preventDefault();
      openShortcutsModal();
    } else if (!hasOpenModal && ["1", "2", "3", "4", "5"].includes(e.key)) {
      const tabMap = { "1": "home", "2": "movies", "3": "tv", "4": "favorites", "5": "settings" };
      e.preventDefault();
      switchTab(tabMap[e.key]);
    } else if (!hasOpenModal && state.activeTab === "home" && e.key === "ArrowRight") {
      e.preventDefault();
      setHeroSlide(state.heroIndex + 1, true);
    } else if (!hasOpenModal && state.activeTab === "home" && e.key === "ArrowLeft") {
      e.preventDefault();
      setHeroSlide(state.heroIndex - 1, true);
    } else if (
      (e.key === "f" || e.key === "F") &&
      state.detailState.open &&
      !state.personState.open &&
      !$("trailer-modal")?.classList.contains("open")
    ) {
      e.preventDefault();
      setPlayerFullscreen(!state.detailState.pseudoFullscreen);
    }
  }

  function boot() {
    applySettingsToDOM();
    renderSettingsControls();
    syncLibraryBadges();
    bindStaticEvents();

    if (!state.isOnline) {
      $("offline-pill")?.classList.add("visible");
    }

    switchTab("home");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
