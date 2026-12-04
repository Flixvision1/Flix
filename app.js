(() => {
  "use strict";

  /* ======================================================================
     1. CONSTANTS, TMDB CONFIGURATION, SERVERS, GENRES & ICON FACTORIES
     ====================================================================== */
  const TMDB_API_KEY = "cd193c4897ae4e519cca3734ef116a7e";
  const TMDB_BASE_URL = "https://api.themoviedb.org/3";
  const IMG_BASE = "https://image.tmdb.org/t/p/";
  const IMG_W92 = IMG_BASE + "w92";
  const IMG_W185 = IMG_BASE + "w185";
  const IMG_W342 = IMG_BASE + "w342";
  const IMG_W500 = IMG_BASE + "w500";
  const IMG_W780 = IMG_BASE + "w780";
  const IMG_W1280 = IMG_BASE + "w1280";
  const IMG_ORIG = IMG_BASE + "original";

  const STORAGE_KEYS = {
    settings: "cinevault_v4_settings",
    favorites: "cinevault_v4_favorites",
    watchlist: "cinevault_v4_watchlist",
    recent: "cinevault_v4_recent",
    diary: "cinevault_v4_diary",
    episodes: "cinevault_v4_episodes",
    searches: "cinevault_v4_searches"
  };

  const LEGACY_KEYS = {
    settings: ["cinevault_v3_settings", "cinevault_v2_settings", "cinevault_settings"],
    favorites: ["cinevault_v3_favorites", "cinevault_v2_favorites", "cinevault_favorites"],
    recent: ["cinevault_v3_recent", "cinevault_v2_recent", "cinevault_recent"],
    searches: ["cinevault_v3_searches", "cinevault_v2_searches", "cinevault_searches"]
  };

  const AVATAR_COLORS = [
    { id: "emerald", label: "Emerald", hex: "#16a34a" },
    { id: "teal", label: "Ocean Teal", hex: "#0ea5e9" },
    { id: "rose", label: "Crimson Rose", hex: "#e11d48" },
    { id: "amber", label: "Warm Gold", hex: "#d97706" },
    { id: "violet", label: "Royal Violet", hex: "#7c3aed" },
    { id: "indigo", label: "Deep Indigo", hex: "#4f46e5" }
  ];

  const STREAM_SERVERS = [
    {
      id: "vidlink",
      name: "VidLink Pro",
      badge: "4K",
      buildUrl: (type, id, s, e) =>
        type === "tv"
          ? `https://vidlink.pro/tv/${id}/${s}/${e}?primaryColor=01b4e4&autoplay=true`
          : `https://vidlink.pro/movie/${id}?primaryColor=01b4e4&autoplay=true`
    },
    {
      id: "superembed",
      name: "SuperEmbed 4K",
      badge: "Multi",
      buildUrl: (type, id, s, e) =>
        type === "tv"
          ? `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`
          : `https://multiembed.mov/?video_id=${id}&tmdb=1`
    },
    {
      id: "flixvision",
      name: "FlixVision HD",
      badge: "Fast",
      buildUrl: (type, id, s, e) =>
        type === "tv"
          ? `https://vidsrc.xyz/embed/tv?tmdb=${id}&season=${s}&episode=${e}`
          : `https://vidsrc.xyz/embed/movie?tmdb=${id}`
    },
    {
      id: "vidsrcto",
      name: "VidSrc.to",
      badge: "HD",
      buildUrl: (type, id, s, e) =>
        type === "tv"
          ? `https://vidsrc.to/embed/tv/${id}/${s}/${e}`
          : `https://vidsrc.to/embed/movie/${id}`
    },
    {
      id: "twoembed",
      name: "2Embed Stream",
      badge: "Mirror",
      buildUrl: (type, id, s, e) =>
        type === "tv"
          ? `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`
          : `https://www.2embed.cc/embed/${id}`
    },
    {
      id: "smashy",
      name: "SmashyStream HD",
      badge: "Sub",
      buildUrl: (type, id, s, e) =>
        type === "tv"
          ? `https://player.smashy.stream/tv/${id}?s=${s}&e=${e}`
          : `https://player.smashy.stream/movie/${id}`
    },
    {
      id: "atlantic",
      name: "Atlantic Stream",
      badge: "Alt",
      buildUrl: (type, id, s, e) =>
        type === "tv"
          ? `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}`
          : `https://vidsrc.me/embed/movie/${id}`
    }
  ];

  const WATCH_REGIONS = [
    { code: "US", name: "United States" },
    { code: "GB", name: "United Kingdom" },
    { code: "CA", name: "Canada" },
    { code: "AU", name: "Australia" },
    { code: "DE", name: "Germany" },
    { code: "FR", name: "France" },
    { code: "ES", name: "Spain" },
    { code: "IT", name: "Italy" },
    { code: "JP", name: "Japan" },
    { code: "KR", name: "South Korea" },
    { code: "IN", name: "India" },
    { code: "BR", name: "Brazil" },
    { code: "MX", name: "Mexico" },
    { code: "NL", name: "Netherlands" },
    { code: "SE", name: "Sweden" },
    { code: "TR", name: "Turkey" },
    { code: "AE", name: "United Arab Emirates" },
    { code: "IQ", name: "Iraq" }
  ];

  const FILTER_PROVIDERS = [
    { id: "", name: "All Platforms" },
    { id: "8", name: "Netflix" },
    { id: "9", name: "Amazon Prime Video" },
    { id: "337", name: "Disney+" },
    { id: "15", name: "Hulu" },
    { id: "350", name: "Apple TV+" },
    { id: "1899|384", name: "Max / HBO" },
    { id: "283", name: "Crunchyroll" },
    { id: "531", name: "Paramount+" },
    { id: "386", name: "Peacock" }
  ];

  const FILTER_LANGUAGES = [
    { code: "", name: "All Languages" },
    { code: "en", name: "English" },
    { code: "ja", name: "Japanese" },
    { code: "ko", name: "Korean" },
    { code: "es", name: "Spanish" },
    { code: "fr", name: "French" },
    { code: "de", name: "German" },
    { code: "it", name: "Italian" },
    { code: "hi", name: "Hindi" },
    { code: "zh", name: "Mandarin / Chinese" },
    { code: "ar", name: "Arabic" },
    { code: "tr", name: "Turkish" },
    { code: "pt", name: "Portuguese" },
    { code: "th", name: "Thai" }
  ];

  const GENRE_TILES_MOVIE = [
    { id: 28, name: "Action", gradient: "linear-gradient(135deg,#b91c1c,#dc2626)" },
    { id: 12, name: "Adventure", gradient: "linear-gradient(135deg,#047857,#10b981)" },
    { id: 16, name: "Animation", gradient: "linear-gradient(135deg,#d97706,#f59e0b)" },
    { id: 35, name: "Comedy", gradient: "linear-gradient(135deg,#ca8a04,#eab308)" },
    { id: 80, name: "Crime", gradient: "linear-gradient(135deg,#334155,#475569)" },
    { id: 99, name: "Documentary", gradient: "linear-gradient(135deg,#0f766e,#14b8a6)" },
    { id: 18, name: "Drama", gradient: "linear-gradient(135deg,#4338ca,#6366f1)" },
    { id: 10751, name: "Family", gradient: "linear-gradient(135deg,#2563eb,#60a5fa)" },
    { id: 14, name: "Fantasy", gradient: "linear-gradient(135deg,#7c3aed,#a855f7)" },
    { id: 36, name: "History", gradient: "linear-gradient(135deg,#78350f,#b45309)" },
    { id: 27, name: "Horror", gradient: "linear-gradient(135deg,#7f1d1d,#991b1b)" },
    { id: 10402, name: "Music", gradient: "linear-gradient(135deg,#be185d,#ec4899)" },
    { id: 9648, name: "Mystery", gradient: "linear-gradient(135deg,#312e81,#4f46e5)" },
    { id: 10749, name: "Romance", gradient: "linear-gradient(135deg,#be123c,#f43f5e)" },
    { id: 878, name: "Sci-Fi", gradient: "linear-gradient(135deg,#0369a1,#0ea5e9)" },
    { id: 53, name: "Thriller", gradient: "linear-gradient(135deg,#1e293b,#3b82f6)" },
    { id: 10752, name: "War", gradient: "linear-gradient(135deg,#3f3f46,#71717a)" },
    { id: 37, name: "Western", gradient: "linear-gradient(135deg,#9a3412,#ea580c)" }
  ];

  const GENRE_TILES_TV = [
    { id: 10759, name: "Action & Adventure", gradient: "linear-gradient(135deg,#b91c1c,#ef4444)" },
    { id: 16, name: "Animation & Anime", gradient: "linear-gradient(135deg,#d97706,#f59e0b)" },
    { id: 35, name: "Comedy", gradient: "linear-gradient(135deg,#ca8a04,#eab308)" },
    { id: 80, name: "Crime", gradient: "linear-gradient(135deg,#334155,#64748b)" },
    { id: 99, name: "Documentary", gradient: "linear-gradient(135deg,#0f766e,#14b8a6)" },
    { id: 18, name: "Drama", gradient: "linear-gradient(135deg,#4338ca,#6366f1)" },
    { id: 10751, name: "Family", gradient: "linear-gradient(135deg,#2563eb,#3b82f6)" },
    { id: 10762, name: "Kids", gradient: "linear-gradient(135deg,#0284c7,#38bdf8)" },
    { id: 9648, name: "Mystery", gradient: "linear-gradient(135deg,#312e81,#6366f1)" },
    { id: 10764, name: "Reality", gradient: "linear-gradient(135deg,#be185d,#f472b6)" },
    { id: 10765, name: "Sci-Fi & Fantasy", gradient: "linear-gradient(135deg,#6d28d9,#8b5cf6)" },
    { id: 10768, name: "War & Politics", gradient: "linear-gradient(135deg,#3f3f46,#71717a)" }
  ];

  const ALL_GENRE_NAMES = {
    28: "Action",
    12: "Adventure",
    16: "Animation",
    35: "Comedy",
    80: "Crime",
    99: "Documentary",
    18: "Drama",
    10751: "Family",
    14: "Fantasy",
    36: "History",
    27: "Horror",
    10402: "Music",
    9648: "Mystery",
    10749: "Romance",
    878: "Sci-Fi",
    10770: "TV Movie",
    53: "Thriller",
    10752: "War",
    37: "Western",
    10759: "Action & Adventure",
    10762: "Kids",
    10763: "News",
    10764: "Reality",
    10765: "Sci-Fi & Fantasy",
    10766: "Soap",
    10767: "Talk",
    10768: "War & Politics"
  };

  const STREAMING_PLATFORMS = [
    {
      key: "amazon",
      title: "Popular on Amazon",
      badge: "Prime",
      pillClass: "amazon",
      providerId: "9",
      mediaType: "movie"
    },
    {
      key: "disney",
      title: "Popular on Disney+",
      badge: "Disney+",
      pillClass: "disney",
      providerId: "337",
      mediaType: "movie"
    },
    {
      key: "hulu",
      title: "Popular on Hulu",
      badge: "Hulu",
      pillClass: "hulu",
      providerId: "15",
      mediaType: "tv"
    },
    {
      key: "apple",
      title: "Popular on Apple TV+",
      badge: "Apple TV+",
      pillClass: "apple",
      providerId: "350",
      mediaType: "tv"
    },
    {
      key: "hbo",
      title: "Popular on HBO",
      badge: "Max / HBO",
      pillClass: "hbo",
      providerId: "1899|384",
      mediaType: "tv"
    }
  ];

  const TRENDING_SEARCH_QUERIES = [
    "Dune",
    "Severance",
    "Attack on Titan",
    "Oppenheimer",
    "Breaking Bad",
    "Solo Leveling",
    "The Bear",
    "Interstellar",
    "Arcane",
    "Spider-Man"
  ];

  const MOVIE_QUICK_PRESETS = [
    { id: "popular", label: "Popular" },
    { id: "top_rated", label: "Top Rated" },
    { id: "now_playing", label: "In Theaters" },
    { id: "upcoming", label: "Upcoming" },
    { id: "anime_movies", label: "Anime Films" }
  ];

  const TV_QUICK_PRESETS = [
    { id: "popular", label: "Popular" },
    { id: "top_rated", label: "Top Rated" },
    { id: "on_the_air", label: "On The Air" },
    { id: "airing_today", label: "Airing Today" },
    { id: "anime", label: "Anime" }
  ];

  const SORT_CYCLE_CATALOG = [
    { value: "popularity.desc", label: "Most Popular" },
    { value: "vote_average.desc", label: "Highest Rated" },
    { value: "release_date.desc", label: "Newest" },
    { value: "vote_count.desc", label: "Most Reviewed" },
    { value: "title.asc", label: "Title A–Z" }
  ];

  const SORT_CYCLE_LIBRARY = [
    { value: "added.desc", label: "Recently Added" },
    { value: "rating.desc", label: "Highest Rated" },
    { value: "user_rating.desc", label: "Your Star Rating" },
    { value: "release.desc", label: "Newest Release" },
    { value: "title.asc", label: "Title A–Z" }
  ];

  const DEFAULT_SETTINGS = {
    profileName: "User",
    avatarColor: "#16a34a",
    autoplayStream: true,
    defaultServerId: "vidlink",
    watchRegion: "US",
    trackEpisodes: true,
    density: "native",
    showRatingBadge: false,
    showQuickHeart: false,
    showRecentRail: true,
    showTop10Rails: true,
    showAnimeRail: true,
    showStreamingRails: true,
    smoothScroll: true,
    reducedMotion: false
  };

  const ICONS = {
    play: (size = 16) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14Z"/></svg>`,
    heartFilled: (size = 17) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
    heartOutline: (size = 17) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 0 1 12 5.9a5 5 0 0 1 7.5 6.7Z"/></svg>`,
    bookmarkFilled: (size = 17) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
    bookmarkOutline: (size = 17) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
    info: (size = 17) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    dots: (size = 14) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`,
    refresh: (size = 15) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>`,
    expand: (size = 15) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    compress: (size = 15) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    chevLeft: (size = 18) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
    chevRight: (size = 18) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
    check: (size = 15) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    film: (size = 16) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>`,
    external: (size = 14) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    trash: (size = 16) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`
  };

  /* ======================================================================
     2. STORAGE ENGINE, LRU CACHE, ABORT REGISTRY & APPLICATION STATE
     ====================================================================== */
  function safeStorageGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (_err) {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function migrateLegacyStorage(targetKey, legacyKeys, fallback) {
    const existing = safeStorageGet(targetKey, null);
    if (existing !== null) return existing;
    for (let i = 0; i < legacyKeys.length; i += 1) {
      const val = safeStorageGet(legacyKeys[i], null);
      if (val !== null) {
        safeStorageSet(targetKey, val);
        return val;
      }
    }
    return fallback;
  }

  class MemoryLRUCache {
    constructor(maxEntries = 180, defaultTtlMs = 8 * 60 * 1000) {
      this.maxEntries = maxEntries;
      this.defaultTtlMs = defaultTtlMs;
      this.map = new Map();
    }

    get(key) {
      if (!this.map.has(key)) return null;
      const entry = this.map.get(key);
      if (Date.now() > entry.expiresAt) {
        this.map.delete(key);
        return null;
      }
      this.map.delete(key);
      this.map.set(key, entry);
      return entry.value;
    }

    set(key, value, ttlMs = this.defaultTtlMs) {
      if (this.map.has(key)) {
        this.map.delete(key);
      } else if (this.map.size >= this.maxEntries) {
        const oldestKey = this.map.keys().next().value;
        this.map.delete(oldestKey);
      }
      this.map.set(key, {
        value,
        expiresAt: Date.now() + ttlMs
      });
    }

    clear() {
      this.map.clear();
    }
  }

  class AbortRegistry {
    constructor() {
      this.controllers = new Map();
    }

    nextSignal(channel) {
      if (this.controllers.has(channel)) {
        try {
          this.controllers.get(channel).abort();
        } catch (_err) {
          // ignore abort race
        }
      }
      const controller = new AbortController();
      this.controllers.set(channel, controller);
      return controller.signal;
    }

    cancel(channel) {
      if (this.controllers.has(channel)) {
        try {
          this.controllers.get(channel).abort();
        } catch (_err) {
          // ignore
        }
        this.controllers.delete(channel);
      }
    }
  }

  const apiCache = new MemoryLRUCache(200, 10 * 60 * 1000);
  const abortRegistry = new AbortRegistry();

  function createDefaultCatalogState(type) {
    return {
      mediaType: type,
      preset: "popular",
      title: type === "tv" ? "TV Shows" : "Movies",
      genreId: "",
      genreName: "",
      year: "",
      minRating: 0,
      providerId: "",
      providerName: "",
      language: "",
      keywordId: "",
      keywordName: "",
      companyId: "",
      companyName: "",
      sortBy: "popularity.desc",
      page: 1,
      totalPages: 1,
      totalResults: 0,
      items: [],
      loading: false,
      error: null
    };
  }

  const loadedSettings = migrateLegacyStorage(STORAGE_KEYS.settings, LEGACY_KEYS.settings, {});
  const loadedFavorites = migrateLegacyStorage(STORAGE_KEYS.favorites, LEGACY_KEYS.favorites, []);
  const loadedRecent = migrateLegacyStorage(STORAGE_KEYS.recent, LEGACY_KEYS.recent, []);
  const loadedSearches = migrateLegacyStorage(STORAGE_KEYS.searches, LEGACY_KEYS.searches, []);
  const loadedWatchlist = safeStorageGet(STORAGE_KEYS.watchlist, []);
  const loadedDiary = safeStorageGet(STORAGE_KEYS.diary, {});
  const loadedEpisodes = safeStorageGet(STORAGE_KEYS.episodes, {});

  const state = {
    activeTab: "home",
    previousTab: "home",
    isOnline: typeof navigator !== "undefined" ? navigator.onLine !== false : true,
    heroSlides: [],
    heroIndex: 0,
    heroTimer: null,
    homeLoaded: false,
    homeLoading: false,
    netflixRailMode: "movie",
    homeRailsData: {},
    catalog: {
      movie: createDefaultCatalogState("movie"),
      tv: createDefaultCatalogState("tv")
    },
    favoritesState: {
      collection: "favorites",
      mediaFilter: "all",
      genreId: "",
      year: "",
      minRating: 0,
      sortBy: "added.desc"
    },
    searchState: {
      query: "",
      scope: "all",
      globalSearch: true,
      sortDesc: true,
      genreTarget: "movie",
      page: 1,
      totalPages: 1,
      results: [],
      people: [],
      loading: false,
      error: null
    },
    detailState: {
      open: false,
      mediaType: "movie",
      id: null,
      item: null,
      videos: [],
      backdrops: [],
      providers: null,
      reviews: [],
      collection: null,
      cast: [],
      crew: [],
      keyCrew: [],
      crewDepartment: "all",
      recommendations: [],
      similar: [],
      selectedServerId: "vidlink",
      playerActive: false,
      pseudoFullscreen: false,
      seasonNumber: 1,
      episodeNumber: 1,
      episodeFilterQuery: "",
      seasonCache: {},
      loadingSeason: false
    },
    personState: {
      open: false,
      id: null,
      person: null,
      credits: [],
      filterMode: "all",
      sortBy: "popularity.desc",
      bioExpanded: false
    },
    lightboxState: {
      open: false,
      images: [],
      index: 0,
      title: ""
    },
    filterTarget: "movie",
    contextItem: null,
    settings: Object.assign(
      {},
      DEFAULT_SETTINGS,
      loadedSettings && typeof loadedSettings === "object" && !Array.isArray(loadedSettings)
        ? loadedSettings
        : {}
    ),
    favorites: Array.isArray(loadedFavorites) ? loadedFavorites : [],
    watchlist: Array.isArray(loadedWatchlist) ? loadedWatchlist : [],
    recent: Array.isArray(loadedRecent) ? loadedRecent : [],
    diary:
      loadedDiary && typeof loadedDiary === "object" && !Array.isArray(loadedDiary)
        ? loadedDiary
        : {},
    episodesProgress:
      loadedEpisodes && typeof loadedEpisodes === "object" && !Array.isArray(loadedEpisodes)
        ? loadedEpisodes
        : {},
    recentSearches: Array.isArray(loadedSearches) ? loadedSearches : [],
    toastTimer: null,
    voiceRecognition: null,
    isListeningVoice: false
  };

  /* ======================================================================
     3. UTILITIES, FORMATTERS, ANIMATED OVERLAYS & TMDB CLIENT
     ====================================================================== */
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(input) {
    if (input === null || input === undefined) return "";
    return String(input)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getMediaType(item, fallback = "movie") {
    if (!item) return fallback;
    if (item.media_type === "tv" || item.media_type === "movie") {
      return item.media_type;
    }
    if (
      item.first_air_date !== undefined ||
      item.name !== undefined ||
      item.number_of_seasons !== undefined
    ) {
      return "tv";
    }
    return fallback;
  }

  function getTitle(item) {
    if (!item) return "Untitled";
    return item.title || item.name || item.original_title || item.original_name || "Untitled";
  }

  function getReleaseDate(item) {
    if (!item) return "";
    return item.release_date || item.first_air_date || "";
  }

  function getYear(item) {
    const raw = getReleaseDate(item);
    return raw ? String(raw).slice(0, 4) : "";
  }

  function mediaKey(mediaType, id) {
    return `${mediaType}:${Number(id)}`;
  }

  function getPosterUrl(path, size = IMG_W342) {
    if (!path) return "";
    if (String(path).startsWith("http")) return path;
    return size + path;
  }

  function getBackdropUrl(path, size = IMG_W1280) {
    if (!path) return "";
    if (String(path).startsWith("http")) return path;
    return size + path;
  }

  function formatCurrency(amount) {
    if (!amount || amount <= 0) return "N/A";
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      }).format(amount);
    } catch (_err) {
      return "$" + Number(amount).toLocaleString();
    }
  }

  function formatRuntime(mins) {
    if (!mins || mins <= 0) return "";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  }

  function formatDateNice(dateStr) {
    if (!dateStr) return "N/A";
    const parsed = new Date(dateStr + "T00:00:00");
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function formatDaysUntil(dateStr) {
    if (!dateStr) return "";
    const target = new Date(dateStr + "T00:00:00");
    if (Number.isNaN(target.getTime())) return "";
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diffDays = Math.round((target.getTime() - now.getTime()) / 86400000);
    if (diffDays === 0) return "Airs Today";
    if (diffDays === 1) return "Tomorrow";
    if (diffDays > 1) return `In ${diffDays} days`;
    return "Aired";
  }

  function formatAge(birthday, deathday) {
    if (!birthday) return "";
    const birth = new Date(birthday + "T00:00:00");
    const end = deathday ? new Date(deathday + "T00:00:00") : new Date();
    if (Number.isNaN(birth.getTime()) || Number.isNaN(end.getTime())) return "";
    let age = end.getFullYear() - birth.getFullYear();
    const m = end.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && end.getDate() < birth.getDate())) {
      age -= 1;
    }
    return age >= 0 ? `${age} yrs` : "";
  }

  function getLanguageLabel(code) {
    if (!code) return "N/A";
    const match = FILTER_LANGUAGES.find((lang) => lang.code === code);
    if (match) return match.name;
    return String(code).toUpperCase();
  }

  function debounce(fn, delayMs = 340) {
    let timer = null;
    return function debounced(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delayMs);
    };
  }

  function showToast(message, durationMs = 2400) {
    const banner = $("toast-banner");
    if (!banner) return;
    banner.textContent = message;
    banner.classList.add("visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      banner.classList.remove("visible");
    }, durationMs);
  }

  function openAnimatedModal(el) {
    if (!el) return;
    clearTimeout(el._closeTimer);
    el._closeTimer = null;
    el.classList.remove("closing");
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAnimatedModal(el, onClosed) {
    if (!el || !el.classList.contains("open")) {
      if (typeof onClosed === "function") onClosed();
      return;
    }
    clearTimeout(el._closeTimer);
    el.classList.add("closing");
    el.setAttribute("aria-hidden", "true");
    const finish = () => {
      el._closeTimer = null;
      el.classList.remove("open", "closing");
      syncBodyScrollLock();
      if (typeof onClosed === "function") onClosed();
    };
    if (state.settings.reducedMotion) {
      finish();
    } else {
      el._closeTimer = setTimeout(finish, 200);
    }
  }

  function openAnimatedSheet(el) {
    if (!el) return;
    clearTimeout(el._closeTimer);
    el._closeTimer = null;
    el.classList.remove("closing");
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAnimatedSheet(el, onClosed) {
    if (!el || !el.classList.contains("open")) {
      if (typeof onClosed === "function") onClosed();
      return;
    }
    clearTimeout(el._closeTimer);
    el.classList.add("closing");
    el.setAttribute("aria-hidden", "true");
    const finish = () => {
      el._closeTimer = null;
      el.classList.remove("open", "closing");
      syncBodyScrollLock();
      if (typeof onClosed === "function") onClosed();
    };
    if (state.settings.reducedMotion) {
      finish();
    } else {
      el._closeTimer = setTimeout(finish, 190);
    }
  }

  function syncBodyScrollLock() {
    const hasOpenOverlay =
      $("detail-modal").classList.contains("open") ||
      $("person-detail-modal").classList.contains("open") ||
      $("trailer-modal").classList.contains("open") ||
      $("lightbox-modal").classList.contains("open") ||
      $("shortcuts-modal").classList.contains("open") ||
      $("filter-sheet-backdrop").classList.contains("open") ||
      $("context-sheet-backdrop").classList.contains("open");
    document.body.style.overflow = hasOpenOverlay ? "hidden" : "";
  }

  function normalizeMediaSummary(item, fallbackType = "movie") {
    if (!item) return null;
    const mType = getMediaType(item, fallbackType);
    return {
      id: Number(item.id),
      media_type: mType,
      title: item.title || item.name || "",
      name: item.name || item.title || "",
      poster_path: item.poster_path || "",
      backdrop_path: item.backdrop_path || "",
      release_date: item.release_date || item.first_air_date || "",
      first_air_date: item.first_air_date || item.release_date || "",
      vote_average: Number(item.vote_average || 0),
      vote_count: Number(item.vote_count || 0),
      popularity: Number(item.popularity || 0),
      overview: item.overview || "",
      runtime: Number(
        item.runtime ||
          (Array.isArray(item.episode_run_time) && item.episode_run_time[0]) ||
          0
      ),
      genre_ids: Array.isArray(item.genre_ids)
        ? item.genre_ids
        : Array.isArray(item.genres)
          ? item.genres.map((g) => g.id)
          : []
    };
  }

  async function tmdbFetch(endpoint, params = {}, options = {}) {
    const cleanParams = new URLSearchParams();
    cleanParams.set("api_key", TMDB_API_KEY);
    if (!params.language) {
      cleanParams.set("language", "en-US");
    }
    Object.keys(params).forEach((key) => {
      const val = params[key];
      if (val !== undefined && val !== null && val !== "") {
        cleanParams.set(key, String(val));
      }
    });

    const url = `${TMDB_BASE_URL}${endpoint}?${cleanParams.toString()}`;
    if (!options.bypassCache) {
      const cached = apiCache.get(url);
      if (cached) return cached;
    }

    const timeoutMs = options.timeoutMs || 14000;
    const externalSignal = options.signal || null;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timeoutId);
        throw new DOMException("Aborted", "AbortError");
      }
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }

    try {
      const response = await fetch(url, {
        method: "GET",
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`TMDB HTTP ${response.status}`);
      }
      const data = await response.json();
      apiCache.set(url, data, options.ttlMs || 10 * 60 * 1000);
      return data;
    } finally {
      clearTimeout(timeoutId);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    }
  }

  function resolveGenreNames(item) {
    if (!item) return [];
    if (Array.isArray(item.genres) && item.genres.length) {
      return item.genres.map((g) => g.name).filter(Boolean);
    }
    if (Array.isArray(item.genre_ids) && item.genre_ids.length) {
      return item.genre_ids.map((id) => ALL_GENRE_NAMES[id]).filter(Boolean);
    }
    return [];
  }

  function extractCertification(detailData, mediaType) {
    if (!detailData) return "";
    if (
      mediaType === "movie" &&
      detailData.release_dates &&
      Array.isArray(detailData.release_dates.results)
    ) {
      const usEntry =
        detailData.release_dates.results.find((r) => r.iso_3166_1 === state.settings.watchRegion) ||
        detailData.release_dates.results.find((r) => r.iso_3166_1 === "US") ||
        detailData.release_dates.results[0];
      if (usEntry && Array.isArray(usEntry.release_dates)) {
        const rated = usEntry.release_dates.find(
          (d) => d.certification && d.certification.trim()
        );
        if (rated) return rated.certification.trim();
      }
    }
    if (
      mediaType === "tv" &&
      detailData.content_ratings &&
      Array.isArray(detailData.content_ratings.results)
    ) {
      const tvEntry =
        detailData.content_ratings.results.find(
          (r) => r.iso_3166_1 === state.settings.watchRegion
        ) ||
        detailData.content_ratings.results.find((r) => r.iso_3166_1 === "US") ||
        detailData.content_ratings.results[0];
      if (tvEntry && tvEntry.rating) return tvEntry.rating.trim();
    }
    return detailData.adult ? "18+" : "";
  }

  function extractCreditsSummary(credits) {
    if (!credits) return { cast: [], crew: [], keyCrew: [] };
    const cast = Array.isArray(credits.cast) ? credits.cast.slice(0, 32) : [];
    const rawCrew = Array.isArray(credits.crew) ? credits.crew : [];
    const priorityJobs = [
      "Director",
      "Creator",
      "Showrunner",
      "Executive Producer",
      "Screenplay",
      "Writer",
      "Story",
      "Original Music Composer",
      "Director of Photography",
      "Editor"
    ];
    const keyCrewMap = new Map();
    rawCrew.forEach((member) => {
      if (!member || !member.id) return;
      if (!priorityJobs.includes(member.job) && !member.department) return;
      const existing = keyCrewMap.get(member.id);
      if (existing) {
        if (!Array.isArray(existing.jobs)) {
          existing.jobs = [];
        }
        if (member.job && !existing.jobs.includes(member.job)) {
          existing.jobs.push(member.job);
        }
      } else {
        keyCrewMap.set(member.id, {
          id: member.id,
          name: member.name,
          department: member.department || "Crew",
          jobs: [member.job || member.department || "Crew"],
          popularity: member.popularity || 0
        });
      }
    });
    const keyCrew = Array.from(keyCrewMap.values())
      .sort((a, b) => {
        const aIdx = priorityJobs.indexOf(a.jobs[0]);
        const bIdx = priorityJobs.indexOf(b.jobs[0]);
        const scoreA = aIdx === -1 ? 99 : aIdx;
        const scoreB = bIdx === -1 ? 99 : bIdx;
        if (scoreA !== scoreB) return scoreA - scoreB;
        return b.popularity - a.popularity;
      })
      .slice(0, 18);
    return { cast, crew: rawCrew, keyCrew };
  }

  /* ======================================================================
     4. NATIVE HISTORY / POPSTATE & ANDROID BACK STACK CONTROLLER
     ====================================================================== */
  const backStack = {
    initialized: false,
    ignoreNextPop: false
  };

  function pushLayerState(layerName, payload = {}) {
    try {
      if (window.history && typeof window.history.pushState === "function") {
        window.history.pushState(
          Object.assign({ cinevaultLayer: layerName, ts: Date.now() }, payload),
          ""
        );
      }
    } catch (_err) {
      // ignore restricted history environments
    }
  }

  function dismissTopLayer(fromPopState = false) {
    if (state.lightboxState.open) {
      closeLightbox(true);
      return true;
    }
    if ($("shortcuts-modal").classList.contains("open")) {
      closeShortcutsModal(true);
      return true;
    }
    if ($("trailer-modal").classList.contains("open")) {
      closeTrailerModal(true);
      return true;
    }
    if ($("context-sheet-backdrop").classList.contains("open")) {
      closeContextSheet(true);
      return true;
    }
    if ($("filter-sheet-backdrop").classList.contains("open")) {
      closeFilterSheet(true);
      return true;
    }
    if (state.detailState.pseudoFullscreen) {
      setPlayerFullscreen(false);
      return true;
    }
    if (state.personState.open) {
      closePersonModal(true);
      return true;
    }
    if (state.detailState.open) {
      closeDetailModal(true);
      return true;
    }
    if (state.activeTab === "search") {
      switchTab(state.previousTab || "home", { skipHistory: true });
      return true;
    }
    if (state.activeTab !== "home" && !fromPopState) {
      switchTab("home", { skipHistory: true });
      return true;
    }
    return false;
  }

  function popLayerOrClose(closeFn) {
    if (window.history && window.history.state && window.history.state.cinevaultLayer) {
      backStack.ignoreNextPop = true;
      closeFn(true);
      try {
        window.history.back();
        setTimeout(() => {
          backStack.ignoreNextPop = false;
        }, 120);
      } catch (_err) {
        backStack.ignoreNextPop = false;
      }
      return;
    }
    closeFn(true);
  }

  function initBackStack() {
    if (backStack.initialized) return;
    backStack.initialized = true;
    try {
      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState({ cinevaultRoot: true }, "");
      }
    } catch (_err) {
      // ignore
    }
    window.addEventListener("popstate", () => {
      if (backStack.ignoreNextPop) {
        backStack.ignoreNextPop = false;
        return;
      }
      dismissTopLayer(true);
    });
    window.__cinevaultHandleBack = () => dismissTopLayer(false);
  }

  /* ======================================================================
     5. LIBRARY, FAVORITES, WATCHLIST, DIARY & EPISODE PROGRESS MANAGER
     ====================================================================== */
  function persistFavorites() {
    safeStorageSet(STORAGE_KEYS.favorites, state.favorites);
    syncLibraryBadges();
  }

  function persistWatchlist() {
    safeStorageSet(STORAGE_KEYS.watchlist, state.watchlist);
    syncLibraryBadges();
  }

  function persistRecent() {
    safeStorageSet(STORAGE_KEYS.recent, state.recent);
    syncLibraryBadges();
  }

  function persistDiary() {
    safeStorageSet(STORAGE_KEYS.diary, state.diary);
    syncLibraryBadges();
  }

  function persistEpisodesProgress() {
    safeStorageSet(STORAGE_KEYS.episodes, state.episodesProgress);
    syncLibraryBadges();
  }

  function persistSearches() {
    safeStorageSet(STORAGE_KEYS.searches, state.recentSearches);
    syncLibraryBadges();
  }

  function isFavorited(mediaType, id) {
    const key = mediaKey(mediaType, id);
    return state.favorites.some((entry) => mediaKey(getMediaType(entry), entry.id) === key);
  }

  function toggleFavorite(item) {
    if (!item || !item.id) return false;
    const mType = getMediaType(item);
    const key = mediaKey(mType, item.id);
    const idx = state.favorites.findIndex(
      (entry) => mediaKey(getMediaType(entry), entry.id) === key
    );
    let added = false;
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast(`Removed "${getTitle(item)}" from Favorites`);
    } else {
      const summary = normalizeMediaSummary(item, mType);
      summary.addedAt = Date.now();
      state.favorites.unshift(summary);
      added = true;
      showToast(`Saved "${getTitle(item)}" to Favorites`);
    }
    persistFavorites();
    refreshVisibleFavoriteUI(mType, item.id);
    return added;
  }

  function isInWatchlist(mediaType, id) {
    const key = mediaKey(mediaType, id);
    return state.watchlist.some((entry) => mediaKey(getMediaType(entry), entry.id) === key);
  }

  function toggleWatchlist(item) {
    if (!item || !item.id) return false;
    const mType = getMediaType(item);
    const key = mediaKey(mType, item.id);
    const idx = state.watchlist.findIndex(
      (entry) => mediaKey(getMediaType(entry), entry.id) === key
    );
    let added = false;
    if (idx >= 0) {
      state.watchlist.splice(idx, 1);
      showToast(`Removed "${getTitle(item)}" from Watchlist`);
    } else {
      const summary = normalizeMediaSummary(item, mType);
      summary.addedAt = Date.now();
      state.watchlist.unshift(summary);
      added = true;
      showToast(`Added "${getTitle(item)}" to Watchlist`);
    }
    persistWatchlist();
    refreshVisibleFavoriteUI(mType, item.id);
    return added;
  }

  function getDiaryEntry(mediaType, id) {
    return state.diary[mediaKey(mediaType, id)] || null;
  }

  function setPersonalRating(item, stars) {
    if (!item || !item.id) return;
    const mType = getMediaType(item);
    const key = mediaKey(mType, item.id);
    const existing = state.diary[key] || normalizeMediaSummary(item, mType);
    const normalizedStars = existing.userRating === stars ? 0 : stars;
    if (normalizedStars === 0 && !existing.note) {
      delete state.diary[key];
      showToast("Cleared rating");
    } else {
      state.diary[key] = Object.assign({}, existing, {
        id: Number(item.id),
        media_type: mType,
        title: getTitle(item),
        poster_path: item.poster_path || existing.poster_path || "",
        release_date: getReleaseDate(item) || existing.release_date || "",
        vote_average: Number(item.vote_average || existing.vote_average || 0),
        runtime: Number(item.runtime || existing.runtime || 0),
        userRating: normalizedStars,
        note: existing.note || "",
        loggedAt: Date.now()
      });
      if (normalizedStars > 0) {
        showToast(`Rated ${normalizedStars}/5 ★ for "${getTitle(item)}"`);
      }
    }
    persistDiary();
    if (state.detailState.open && Number(state.detailState.id) === Number(item.id)) {
      renderPersonalLogSection();
    }
    if (state.activeTab === "favorites") {
      renderFavoritesView();
    }
  }

  function saveDiaryNote(item, noteText) {
    if (!item || !item.id) return;
    const mType = getMediaType(item);
    const key = mediaKey(mType, item.id);
    const trimmed = String(noteText || "").trim();
    const existing = state.diary[key] || normalizeMediaSummary(item, mType);
    if (!trimmed && !existing.userRating) {
      delete state.diary[key];
      showToast("Diary entry removed");
    } else {
      state.diary[key] = Object.assign({}, existing, {
        id: Number(item.id),
        media_type: mType,
        title: getTitle(item),
        poster_path: item.poster_path || existing.poster_path || "",
        release_date: getReleaseDate(item) || existing.release_date || "",
        vote_average: Number(item.vote_average || existing.vote_average || 0),
        runtime: Number(item.runtime || existing.runtime || 0),
        userRating: existing.userRating || 0,
        note: trimmed,
        loggedAt: Date.now()
      });
      showToast("Diary note saved");
    }
    persistDiary();
    if (state.activeTab === "favorites") {
      renderFavoritesView();
    }
  }

  function episodeCodeKey(seasonNum, episodeNum) {
    return `S${Number(seasonNum)}E${Number(episodeNum)}`;
  }

  function getWatchedEpisodesMap(tvId) {
    return state.episodesProgress[String(tvId)] || {};
  }

  function isEpisodeWatched(tvId, seasonNum, episodeNum) {
    if (!state.settings.trackEpisodes) return false;
    const map = getWatchedEpisodesMap(tvId);
    return Boolean(map[episodeCodeKey(seasonNum, episodeNum)]);
  }

  function toggleEpisodeWatched(tvId, seasonNum, episodeNum, silent = false) {
    const sid = String(tvId);
    const epKey = episodeCodeKey(seasonNum, episodeNum);
    if (!state.episodesProgress[sid]) {
      state.episodesProgress[sid] = {};
    }
    if (state.episodesProgress[sid][epKey]) {
      delete state.episodesProgress[sid][epKey];
      if (Object.keys(state.episodesProgress[sid]).length === 0) {
        delete state.episodesProgress[sid];
      }
      if (!silent) showToast(`Marked ${epKey} unwatched`);
    } else {
      state.episodesProgress[sid][epKey] = Date.now();
      if (!silent) showToast(`Marked ${epKey} watched`);
    }
    persistEpisodesProgress();
  }

  function markSeasonWatched(tvId, seasonNum, episodes, markAll = true) {
    if (!Array.isArray(episodes) || !episodes.length) return;
    const sid = String(tvId);
    if (!state.episodesProgress[sid]) {
      state.episodesProgress[sid] = {};
    }
    const now = Date.now();
    episodes.forEach((ep) => {
      const epKey = episodeCodeKey(seasonNum, ep.episode_number);
      if (markAll) {
        state.episodesProgress[sid][epKey] = now;
      } else {
        delete state.episodesProgress[sid][epKey];
      }
    });
    if (Object.keys(state.episodesProgress[sid]).length === 0) {
      delete state.episodesProgress[sid];
    }
    persistEpisodesProgress();
    showToast(markAll ? `Marked Season ${seasonNum} watched` : `Cleared Season ${seasonNum}`);
  }

  function countWatchedForShow(tvId) {
    return Object.keys(getWatchedEpisodesMap(tvId)).length;
  }

  function recordRecentWatch(item, serverId, seasonNum = 1, episodeNum = 1) {
    if (!item || !item.id) return;
    const mType = getMediaType(item);
    const key = mediaKey(mType, item.id);
    const serverObj = STREAM_SERVERS.find((s) => s.id === serverId) || STREAM_SERVERS[0];
    const existingIdx = state.recent.findIndex(
      (r) => mediaKey(getMediaType(r), r.id) === key
    );
    const summary = normalizeMediaSummary(item, mType);
    summary.serverId = serverObj.id;
    summary.serverName = serverObj.name;
    summary.lastSeason = mType === "tv" ? Number(seasonNum) : null;
    summary.lastEpisode = mType === "tv" ? Number(episodeNum) : null;
    summary.watchedAt = Date.now();
    summary.progressPct = mType === "movie" ? 68 : 45;

    if (existingIdx >= 0) {
      state.recent.splice(existingIdx, 1);
    }
    state.recent.unshift(summary);
    if (state.recent.length > 28) {
      state.recent = state.recent.slice(0, 28);
    }
    persistRecent();
    if (state.settings.trackEpisodes && mType === "tv") {
      const sid = String(item.id);
      if (!state.episodesProgress[sid]) state.episodesProgress[sid] = {};
      state.episodesProgress[sid][episodeCodeKey(seasonNum, episodeNum)] = Date.now();
      persistEpisodesProgress();
    }
    if (state.activeTab === "home" && state.settings.showRecentRail) {
      renderRecentlyWatchedRail();
    }
  }

  function addSearchHistory(queryText) {
    const clean = String(queryText || "").trim();
    if (clean.length < 2) return;
    state.recentSearches = state.recentSearches.filter(
      (q) => q.toLowerCase() !== clean.toLowerCase()
    );
    state.recentSearches.unshift(clean);
    if (state.recentSearches.length > 12) {
      state.recentSearches = state.recentSearches.slice(0, 12);
    }
    persistSearches();
  }

  function syncLibraryBadges() {
    const favCount = state.favorites.length;
    const watchCount = state.watchlist.length;
    const diaryCount = Object.keys(state.diary).length;
    const epCount = Object.values(state.episodesProgress).reduce(
      (acc, map) => acc + Object.keys(map || {}).length,
      0
    );
    const totalSaved = favCount + watchCount;

    const badge = $("nav-fav-badge");
    if (badge) {
      badge.textContent = String(totalSaved);
      badge.classList.toggle("visible", totalSaved > 0);
    }

    if ($("stat-recent-count")) {
      $("stat-recent-count").textContent = `${state.recent.length} items`;
    }
    if ($("stat-fav-count")) {
      $("stat-fav-count").textContent = `${favCount} favorites · ${watchCount} watchlist`;
    }
    if ($("stat-diary-count")) {
      $("stat-diary-count").textContent = `${diaryCount} diary · ${epCount} episodes`;
    }
    if ($("stat-search-count")) {
      $("stat-search-count").textContent = `${state.recentSearches.length} queries`;
    }
  }

  function refreshVisibleFavoriteUI(mediaType, id) {
    const fav = isFavorited(mediaType, id);
    const watch = isInWatchlist(mediaType, id);

    if (
      state.detailState.open &&
      state.detailState.mediaType === mediaType &&
      Number(state.detailState.id) === Number(id)
    ) {
      updateDetailTopbarButtons(fav, watch);
      const heroFavBtn = $("detail-hero-fav-btn");
      if (heroFavBtn) {
        heroFavBtn.classList.toggle("favorited", fav);
        heroFavBtn.innerHTML = fav ? ICONS.heartFilled(18) : ICONS.heartOutline(18);
      }
      const heroWatchBtn = $("detail-hero-watch-btn");
      if (heroWatchBtn) {
        heroWatchBtn.innerHTML = `${
          watch ? ICONS.bookmarkFilled(15) : ICONS.bookmarkOutline(15)
        }<span>${watch ? "In Watchlist" : "Watchlist"}</span>`;
      }
    }

    document.querySelectorAll(".poster-heart-btn").forEach((btn) => {
      if (
        btn.dataset.mediaType === mediaType &&
        Number(btn.dataset.id) === Number(id)
      ) {
        btn.classList.toggle("favorited", fav);
        btn.innerHTML = fav ? ICONS.heartFilled(14) : ICONS.heartOutline(14);
      }
    });

    if (state.activeTab === "favorites") {
      renderFavoritesView();
    }
  }

  /* ======================================================================
     6. SETTINGS ENGINE, PROFILE CUSTOMIZATION, BACKUP & OFFLINE MONITOR
     ====================================================================== */
  function applySettingsToDom() {
    const s = state.settings;
    document.documentElement.style.setProperty(
      "--profile-color",
      s.avatarColor || "#16a34a"
    );
    document.body.setAttribute("data-density", s.density || "native");
    document.body.classList.toggle("show-rating-badges", Boolean(s.showRatingBadge));
    document.body.classList.toggle("show-quick-hearts", Boolean(s.showQuickHeart));
    document.body.classList.toggle("no-smooth-scroll", !s.smoothScroll);
    document.body.classList.toggle("reduced-motion", Boolean(s.reducedMotion));

    const displayName = (s.profileName || "User").trim() || "User";
    const avatarLetter = displayName.charAt(0).toUpperCase() || "U";
    if ($("home-profile-name")) $("home-profile-name").textContent = displayName;
    if ($("home-profile-avatar")) {
      $("home-profile-avatar").textContent = avatarLetter;
      $("home-profile-avatar").style.backgroundColor = s.avatarColor || "#16a34a";
    }

    if (s.reducedMotion) {
      stopHeroAutoplay();
    } else if (state.activeTab === "home" && state.heroSlides.length > 1) {
      startHeroAutoplay();
    }
  }

  function updateSetting(key, value) {
    state.settings[key] = value;
    safeStorageSet(STORAGE_KEYS.settings, state.settings);
    applySettingsToDom();

    if (
      [
        "showRecentRail",
        "showTop10Rails",
        "showAnimeRail",
        "showStreamingRails"
      ].includes(key) &&
      state.homeLoaded
    ) {
      renderHomeRails();
    }
    if (key === "watchRegion" && state.detailState.open && state.detailState.providers) {
      renderProvidersSection();
    }
    if (key === "trackEpisodes" && state.detailState.open && state.detailState.mediaType === "tv") {
      renderEpisodesStrip();
    }
  }

  function syncSwitchControl(id, checked) {
    const btn = $(id);
    if (!btn) return;
    btn.setAttribute("aria-checked", checked ? "true" : "false");
  }

  function populateSettingsControls() {
    const s = state.settings;

    if ($("setting-profile-name")) {
      $("setting-profile-name").value = s.profileName || "";
    }

    const swatchesWrap = $("setting-avatar-colors");
    if (swatchesWrap) {
      swatchesWrap.innerHTML = "";
      AVATAR_COLORS.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "color-swatch" + (s.avatarColor === c.hex ? " active" : "");
        btn.style.backgroundColor = c.hex;
        btn.title = c.label;
        btn.setAttribute("aria-label", `Avatar color ${c.label}`);
        btn.addEventListener("click", () => {
          updateSetting("avatarColor", c.hex);
          populateSettingsControls();
          showToast(`Avatar color set to ${c.label}`);
        });
        swatchesWrap.appendChild(btn);
      });
    }

    const serverSelect = $("setting-default-server");
    if (serverSelect) {
      serverSelect.innerHTML = "";
      STREAM_SERVERS.forEach((srv) => {
        const opt = document.createElement("option");
        opt.value = srv.id;
        opt.textContent = `${srv.name} (${srv.badge})`;
        if (srv.id === s.defaultServerId) opt.selected = true;
        serverSelect.appendChild(opt);
      });
    }

    const regionSelect = $("setting-watch-region");
    if (regionSelect) {
      regionSelect.innerHTML = "";
      WATCH_REGIONS.forEach((reg) => {
        const opt = document.createElement("option");
        opt.value = reg.code;
        opt.textContent = `${reg.name} (${reg.code})`;
        if (reg.code === s.watchRegion) opt.selected = true;
        regionSelect.appendChild(opt);
      });
    }

    if ($("setting-density")) $("setting-density").value = s.density || "native";

    syncSwitchControl("setting-autoplay", Boolean(s.autoplayStream));
    syncSwitchControl("setting-track-episodes", Boolean(s.trackEpisodes));
    syncSwitchControl("setting-show-rating", Boolean(s.showRatingBadge));
    syncSwitchControl("setting-show-heart", Boolean(s.showQuickHeart));
    syncSwitchControl("setting-recent-rail", Boolean(s.showRecentRail));
    syncSwitchControl("setting-top10-rails", Boolean(s.showTop10Rails));
    syncSwitchControl("setting-anime-rail", Boolean(s.showAnimeRail));
    syncSwitchControl("setting-streaming-rails", Boolean(s.showStreamingRails));
    syncSwitchControl("setting-smooth-scroll", Boolean(s.smoothScroll));
    syncSwitchControl("setting-reduced-motion", Boolean(s.reducedMotion));

    syncLibraryBadges();
  }

  function exportUserBackupJson() {
    try {
      const payload = {
        app: "CineVault",
        version: 4,
        exportedAt: new Date().toISOString(),
        settings: state.settings,
        favorites: state.favorites,
        watchlist: state.watchlist,
        recent: state.recent,
        diary: state.diary,
        episodesProgress: state.episodesProgress,
        recentSearches: state.recentSearches
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cinevault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Backup JSON exported");
    } catch (_err) {
      showToast("Could not export backup");
    }
  }

  function importUserBackupJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target.result || "{}"));
        if (!parsed || typeof parsed !== "object") {
          throw new Error("Invalid JSON");
        }
        if (parsed.settings && typeof parsed.settings === "object") {
          state.settings = Object.assign({}, DEFAULT_SETTINGS, parsed.settings);
          safeStorageSet(STORAGE_KEYS.settings, state.settings);
        }
        if (Array.isArray(parsed.favorites)) {
          state.favorites = parsed.favorites;
          persistFavorites();
        }
        if (Array.isArray(parsed.watchlist)) {
          state.watchlist = parsed.watchlist;
          persistWatchlist();
        }
        if (Array.isArray(parsed.recent)) {
          state.recent = parsed.recent;
          persistRecent();
        }
        if (parsed.diary && typeof parsed.diary === "object") {
          state.diary = parsed.diary;
          persistDiary();
        }
        if (parsed.episodesProgress && typeof parsed.episodesProgress === "object") {
          state.episodesProgress = parsed.episodesProgress;
          persistEpisodesProgress();
        }
        if (Array.isArray(parsed.recentSearches)) {
          state.recentSearches = parsed.recentSearches;
          persistSearches();
        }
        applySettingsToDom();
        populateSettingsControls();
        if (state.homeLoaded) renderHomeRails();
        showToast("Backup restored successfully");
      } catch (_err) {
        showToast("Invalid backup file");
      }
    };
    reader.readAsText(file);
  }

  function syncOfflinePill() {
    const pill = $("offline-pill");
    if (!pill) return;
    pill.classList.toggle("visible", !state.isOnline);
  }

  function bindSettingsEvents() {
    const nameInput = $("setting-profile-name");
    if (nameInput) {
      nameInput.addEventListener("input", (e) => {
        updateSetting("profileName", e.target.value);
      });
    }

    const switches = [
      ["setting-autoplay", "autoplayStream"],
      ["setting-track-episodes", "trackEpisodes"],
      ["setting-show-rating", "showRatingBadge"],
      ["setting-show-heart", "showQuickHeart"],
      ["setting-recent-rail", "showRecentRail"],
      ["setting-top10-rails", "showTop10Rails"],
      ["setting-anime-rail", "showAnimeRail"],
      ["setting-streaming-rails", "showStreamingRails"],
      ["setting-smooth-scroll", "smoothScroll"],
      ["setting-reduced-motion", "reducedMotion"]
    ];

    switches.forEach(([elId, key]) => {
      const btn = $(elId);
      if (!btn) return;
      btn.addEventListener("click", () => {
        const nextVal = !Boolean(state.settings[key]);
        updateSetting(key, nextVal);
        syncSwitchControl(elId, nextVal);
      });
    });

    if ($("setting-default-server")) {
      $("setting-default-server").addEventListener("change", (e) => {
        updateSetting("defaultServerId", e.target.value);
        showToast("Default stream server updated");
      });
    }

    if ($("setting-watch-region")) {
      $("setting-watch-region").addEventListener("change", (e) => {
        updateSetting("watchRegion", e.target.value);
        showToast(`Watch region set to ${e.target.value}`);
      });
    }

    if ($("setting-density")) {
      $("setting-density").addEventListener("change", (e) => {
        updateSetting("density", e.target.value);
        showToast("Grid density updated");
      });
    }

    if ($("clear-recent-btn")) {
      $("clear-recent-btn").addEventListener("click", () => {
        state.recent = [];
        persistRecent();
        populateSettingsControls();
        if (state.homeLoaded) renderHomeRails();
        showToast("Recently watched cleared");
      });
    }

    if ($("clear-fav-btn")) {
      $("clear-fav-btn").addEventListener("click", () => {
        state.favorites = [];
        state.watchlist = [];
        persistFavorites();
        persistWatchlist();
        populateSettingsControls();
        if (state.activeTab === "favorites") renderFavoritesView();
        showToast("Favorites & Watchlist cleared");
      });
    }

    if ($("clear-diary-btn")) {
      $("clear-diary-btn").addEventListener("click", () => {
        state.diary = {};
        state.episodesProgress = {};
        persistDiary();
        persistEpisodesProgress();
        populateSettingsControls();
        if (state.activeTab === "favorites") renderFavoritesView();
        showToast("Diary & episode progress cleared");
      });
    }

    if ($("clear-searches-btn")) {
      $("clear-searches-btn").addEventListener("click", () => {
        state.recentSearches = [];
        persistSearches();
        populateSettingsControls();
        renderSearchSuggestions();
        showToast("Recent searches cleared");
      });
    }

    if ($("export-backup-btn")) {
      $("export-backup-btn").addEventListener("click", exportUserBackupJson);
    }

    if ($("import-backup-btn") && $("import-file-input")) {
      $("import-backup-btn").addEventListener("click", () => {
        $("import-file-input").value = "";
        $("import-file-input").click();
      });
      $("import-file-input").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) importUserBackupJson(file);
      });
    }

    if ($("reset-settings-btn")) {
      $("reset-settings-btn").addEventListener("click", () => {
        state.settings = Object.assign({}, DEFAULT_SETTINGS);
        safeStorageSet(STORAGE_KEYS.settings, state.settings);
        applySettingsToDom();
        populateSettingsControls();
        if (state.homeLoaded) renderHomeRails();
        showToast("Settings reset to defaults");
      });
    }
  }

  /* ======================================================================
     7. NAVIGATION, SCROLL FAB & PULL-TO-REFRESH CONTROLLER
     ====================================================================== */
  function updateNavHighlight(tabName) {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  function switchTab(tabName, options = {}) {
    const validTabs = ["home", "movies", "tv", "favorites", "search", "settings"];
    const targetTab = validTabs.includes(tabName) ? tabName : "home";

    if (targetTab !== "search" && state.activeTab !== "search") {
      state.previousTab = state.activeTab;
    } else if (targetTab === "search" && state.activeTab !== "search") {
      state.previousTab = state.activeTab;
    }

    state.activeTab = targetTab;
    updateNavHighlight(targetTab);

    document.querySelectorAll(".view-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `view-${targetTab}`);
    });

    if (!options.preserveScroll) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    if (!options.skipHistory && targetTab === "search") {
      pushLayerState("search");
    }

    if (targetTab === "home") {
      if (!state.homeLoaded && !state.homeLoading) {
        loadHomeData(false);
      } else if (!state.settings.reducedMotion && state.heroSlides.length > 1) {
        startHeroAutoplay();
      }
      if (state.homeLoaded && state.settings.showRecentRail) {
        renderRecentlyWatchedRail();
      }
    } else {
      stopHeroAutoplay();
    }

    if (targetTab === "movies") {
      renderCatalogChips("movie");
      if (state.catalog.movie.items.length === 0 && !state.catalog.movie.loading) {
        fetchCatalogPage("movie", { reset: true });
      } else {
        renderCatalogGrid("movie");
      }
    } else if (targetTab === "tv") {
      renderCatalogChips("tv");
      if (state.catalog.tv.items.length === 0 && !state.catalog.tv.loading) {
        fetchCatalogPage("tv", { reset: true });
      } else {
        renderCatalogGrid("tv");
      }
    } else if (targetTab === "favorites") {
      renderFavoritesView();
    } else if (targetTab === "search") {
      renderSearchScopeChips();
      renderSearchSuggestions();
      renderGenreTiles();
      setTimeout(() => {
        const inp = $("search-input");
        if (inp) inp.focus({ preventScroll: true });
      }, 60);
    } else if (targetTab === "settings") {
      populateSettingsControls();
    }

    syncScrollFab();
  }

  function syncScrollFab() {
    const fab = $("scroll-top-btn");
    if (!fab) return;
    const anyOverlayOpen =
      state.detailState.open ||
      state.personState.open ||
      $("filter-sheet-backdrop").classList.contains("open") ||
      $("context-sheet-backdrop").classList.contains("open");
    const shouldShow = !anyOverlayOpen && window.scrollY > 420;
    fab.classList.toggle("visible", shouldShow);
  }

  function handleWindowScroll() {
    const topbar = $("home-topbar");
    if (topbar && state.activeTab === "home") {
      topbar.classList.toggle("scrolled", window.scrollY > 28);
    }
    syncScrollFab();
  }

  function initPullToRefresh() {
    const indicator = $("ptr-indicator");
    const label = $("ptr-label");
    if (!indicator || !label) return;

    let startY = 0;
    let pulling = false;
    let triggered = false;
    let refreshing = false;

    const resetPtr = () => {
      pulling = false;
      triggered = false;
      indicator.classList.remove("visible", "refreshing");
      indicator.style.transform = "translate3d(-50%, -44px, 0) scale(0.8)";
    };

    window.addEventListener(
      "touchstart",
      (e) => {
        if (refreshing || state.detailState.open || state.personState.open) return;
        if (window.scrollY > 2) return;
        if (!e.touches || e.touches.length !== 1) return;
        startY = e.touches[0].clientY;
        pulling = true;
        triggered = false;
      },
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      (e) => {
        if (!pulling || refreshing) return;
        if (window.scrollY > 2) {
          resetPtr();
          return;
        }
        const dy = e.touches[0].clientY - startY;
        if (dy <= 10) return;
        const damped = Math.min(86, dy * 0.45);
        triggered = damped >= 58;
        indicator.classList.add("visible");
        indicator.style.transform = `translate3d(-50%, ${damped - 24}px, 0) scale(${
          0.85 + Math.min(0.2, damped / 240)
        })`;
        label.textContent = triggered ? "Release to refresh" : "Pull to refresh";
      },
      { passive: true }
    );

    window.addEventListener(
      "touchend",
      async () => {
        if (!pulling) return;
        pulling = false;
        if (!triggered || refreshing) {
          resetPtr();
          return;
        }
        refreshing = true;
        indicator.classList.add("visible", "refreshing");
        indicator.style.transform = "translate3d(-50%, 36px, 0) scale(1)";
        label.textContent = "Refreshing...";
        apiCache.clear();
        try {
          if (state.activeTab === "home") {
            await loadHomeData(true);
          } else if (state.activeTab === "movies") {
            await fetchCatalogPage("movie", { reset: true, bypassCache: true });
          } else if (state.activeTab === "tv") {
            await fetchCatalogPage("tv", { reset: true, bypassCache: true });
          }
          showToast("Refreshed from TMDB");
        } catch (_err) {
          showToast("Could not refresh right now");
        } finally {
          refreshing = false;
          resetPtr();
        }
      },
      { passive: true }
    );
  }

  /* ======================================================================
     8. CARD BUILDERS (POSTER, TOP 10 RANKED & LANDSCAPE TRENDING)
     ====================================================================== */
  function createPosterCard(rawItem, options = {}) {
    const fallbackType = options.mediaType || "movie";
    const mType = getMediaType(rawItem, fallbackType);
    const id = Number(rawItem.id);
    const title = getTitle(rawItem);
    const year = getYear(rawItem);
    const rating = Number(rawItem.vote_average || 0);
    const posterUrl = getPosterUrl(rawItem.poster_path, IMG_W342);
    const fav = isFavorited(mType, id);
    const diaryEntry = getDiaryEntry(mType, id);
    const genreNames = resolveGenreNames(rawItem).slice(0, 2);

    const card = document.createElement("article");
    card.className = "movie-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${title}${year ? ` (${year})` : ""}`);

    const frame = document.createElement("div");
    frame.className = "poster-frame";

    if (posterUrl) {
      const img = document.createElement("img");
      img.className = "poster-img";
      img.src = posterUrl;
      img.alt = title;
      img.loading = options.eager ? "eager" : "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => {
        img.replaceWith(buildPosterFallbackEl(title));
      });
      frame.appendChild(img);
    } else {
      frame.appendChild(buildPosterFallbackEl(title));
    }

    if (rating > 0) {
      const ratingBadge = document.createElement("span");
      ratingBadge.className = "poster-rating-badge";
      ratingBadge.textContent = `★ ${rating.toFixed(1)}`;
      frame.appendChild(ratingBadge);
    }

    if (year) {
      const yearBadge = document.createElement("span");
      yearBadge.className = "poster-year-badge";
      yearBadge.textContent = year;
      frame.appendChild(yearBadge);
    }

    if (options.showTypeBadge !== false) {
      const typeBadge = document.createElement("span");
      typeBadge.className = "poster-media-badge";
      typeBadge.textContent = mType === "tv" ? "TV" : "MOVIE";
      frame.appendChild(typeBadge);
    }

    if (diaryEntry && diaryEntry.userRating > 0) {
      const userStarBadge = document.createElement("span");
      userStarBadge.className = "poster-user-stars";
      userStarBadge.textContent = `★ ${diaryEntry.userRating}/5`;
      frame.appendChild(userStarBadge);
    }

    if (options.recentBadgeText) {
      const srvBadge = document.createElement("span");
      srvBadge.className = "poster-server-badge";
      srvBadge.textContent = options.recentBadgeText;
      frame.appendChild(srvBadge);
    }

    if (typeof options.progressPct === "number" && options.progressPct > 0) {
      const progBar = document.createElement("div");
      progBar.className = "poster-progress-bar";
      const progFill = document.createElement("div");
      progFill.className = "poster-progress-fill";
      progFill.style.width = `${Math.max(8, Math.min(100, options.progressPct))}%`;
      progBar.appendChild(progFill);
      frame.appendChild(progBar);
    }

    const menuDot = document.createElement("button");
    menuDot.type = "button";
    menuDot.className = "poster-menu-dot";
    menuDot.setAttribute("aria-label", `More options for ${title}`);
    menuDot.innerHTML = ICONS.dots(14);
    menuDot.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openContextSheet(rawItem, mType);
    });
    frame.appendChild(menuDot);

    const heartBtn = document.createElement("button");
    heartBtn.type = "button";
    heartBtn.className = "poster-heart-btn" + (fav ? " favorited" : "");
    heartBtn.dataset.mediaType = mType;
    heartBtn.dataset.id = String(id);
    heartBtn.setAttribute(
      "aria-label",
      fav ? `Remove ${title} from favorites` : `Add ${title} to favorites`
    );
    heartBtn.innerHTML = fav ? ICONS.heartFilled(14) : ICONS.heartOutline(14);
    heartBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleFavorite(Object.assign({}, rawItem, { media_type: mType }));
    });
    frame.appendChild(heartBtn);

    card.appendChild(frame);

    const infoCol = document.createElement("div");
    infoCol.className = "movie-card-info";

    const titleEl = document.createElement("div");
    titleEl.className = "movie-card-title";
    titleEl.textContent = title;
    infoCol.appendChild(titleEl);

    const singleMeta = document.createElement("div");
    singleMeta.className = "single-card-meta";
    const metaParts = [];
    if (rating > 0) metaParts.push(`★ ${rating.toFixed(1)}`);
    if (year) metaParts.push(year);
    if (genreNames.length) metaParts.push(genreNames.join(" · "));
    const snippet = (rawItem.overview || "").trim();
    singleMeta.innerHTML = `${escapeHtml(metaParts.join("  •  "))}${
      snippet ? `<br/>${escapeHtml(snippet.slice(0, 125))}${snippet.length > 125 ? "…" : ""}` : ""
    }`;
    infoCol.appendChild(singleMeta);

    card.appendChild(infoCol);

    const openDetail = () => {
      const opts = { mediaType: mType };
      if (rawItem.lastSeason) opts.season = rawItem.lastSeason;
      if (rawItem.lastEpisode) opts.episode = rawItem.lastEpisode;
      openDetailModal(id, opts, rawItem);
    };

    card.addEventListener("click", openDetail);
    card.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openDetail();
      }
    });

    let longPressTimer = null;
    card.addEventListener(
      "touchstart",
      () => {
        longPressTimer = setTimeout(() => {
          openContextSheet(rawItem, mType);
        }, 520);
      },
      { passive: true }
    );
    ["touchend", "touchmove", "touchcancel"].forEach((evtName) => {
      card.addEventListener(
        evtName,
        () => {
          clearTimeout(longPressTimer);
        },
        { passive: true }
      );
    });

    return card;
  }

  function buildPosterFallbackEl(title) {
    const div = document.createElement("div");
    div.className = "poster-fallback";
    div.innerHTML = `${ICONS.film(22)}<span style="margin-top:6px;">${escapeHtml(title)}</span>`;
    return div;
  }

  function createTop10Card(rawItem, rankIndex, mediaType) {
    const mType = getMediaType(rawItem, mediaType);
    const id = Number(rawItem.id);
    const title = getTitle(rawItem);
    const year = getYear(rawItem);
    const rating = Number(rawItem.vote_average || 0);
    const posterUrl = getPosterUrl(rawItem.poster_path, IMG_W342);

    const wrapper = document.createElement("article");
    wrapper.className = "top10-card";
    wrapper.tabIndex = 0;
    wrapper.setAttribute("role", "button");
    wrapper.setAttribute("aria-label", `#${rankIndex + 1} ${title}`);

    const rankEl = document.createElement("span");
    rankEl.className = "top10-rank-num";
    rankEl.textContent = String(rankIndex + 1);
    wrapper.appendChild(rankEl);

    const col = document.createElement("div");
    col.className = "top10-poster-col";

    const frame = document.createElement("div");
    frame.className = "poster-frame";

    if (posterUrl) {
      const img = document.createElement("img");
      img.className = "poster-img";
      img.src = posterUrl;
      img.alt = title;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => {
        img.replaceWith(buildPosterFallbackEl(title));
      });
      frame.appendChild(img);
    } else {
      frame.appendChild(buildPosterFallbackEl(title));
    }

    if (rating > 0) {
      const rBadge = document.createElement("span");
      rBadge.className = "poster-rating-badge";
      rBadge.textContent = `★ ${rating.toFixed(1)}`;
      frame.appendChild(rBadge);
    }

    if (year) {
      const yBadge = document.createElement("span");
      yBadge.className = "poster-year-badge";
      yBadge.textContent = year;
      frame.appendChild(yBadge);
    }

    col.appendChild(frame);

    const titleEl = document.createElement("div");
    titleEl.className = "movie-card-title";
    titleEl.textContent = title;
    col.appendChild(titleEl);

    wrapper.appendChild(col);

    const openItem = () => openDetailModal(id, { mediaType: mType }, rawItem);
    wrapper.addEventListener("click", openItem);
    wrapper.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openItem();
      }
    });

    return wrapper;
  }

  function createLandscapeCard(rawItem) {
    const mType = getMediaType(rawItem, "movie");
    const id = Number(rawItem.id);
    const title = getTitle(rawItem);
    const year = getYear(rawItem);
    const rating = Number(rawItem.vote_average || 0);
    const bgUrl =
      getBackdropUrl(rawItem.backdrop_path, IMG_W780) ||
      getPosterUrl(rawItem.poster_path, IMG_W500);

    const card = document.createElement("article");
    card.className = "landscape-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${title}${year ? ` (${year})` : ""}`);

    const frame = document.createElement("div");
    frame.className = "landscape-frame";

    if (bgUrl) {
      const img = document.createElement("img");
      img.className = "landscape-img";
      img.src = bgUrl;
      img.alt = title;
      img.loading = "lazy";
      img.decoding = "async";
      frame.appendChild(img);
    } else {
      frame.appendChild(buildPosterFallbackEl(title));
    }

    const scrim = document.createElement("div");
    scrim.className = "landscape-scrim";
    frame.appendChild(scrim);

    const caption = document.createElement("div");
    caption.className = "landscape-caption";
    caption.innerHTML = `
      <div class="landscape-title">${escapeHtml(title)}</div>
      <div class="landscape-meta">
        <span>${mType === "tv" ? "TV Show" : "Movie"}</span>
        ${year ? `<span>•</span><span>${escapeHtml(year)}</span>` : ""}
        ${
          rating > 0
            ? `<span>•</span><span style="color:var(--gold);font-weight:700;">★ ${rating.toFixed(
                1
              )}</span>`
            : ""
        }
      </div>
    `;
    frame.appendChild(caption);
    card.appendChild(frame);

    const openItem = () => openDetailModal(id, { mediaType: mType }, rawItem);
    card.addEventListener("click", openItem);
    card.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openItem();
      }
    });

    return card;
  }

  /* ======================================================================
     9. HOME HERO SPOTLIGHT CAROUSEL & DISCOVERY RAILS
     ====================================================================== */
  function stopHeroAutoplay() {
    if (state.heroTimer) {
      clearInterval(state.heroTimer);
      state.heroTimer = null;
    }
  }

  function startHeroAutoplay() {
    stopHeroAutoplay();
    if (state.settings.reducedMotion) return;
    if (state.activeTab !== "home" || state.heroSlides.length <= 1) return;
    state.heroTimer = setInterval(() => {
      goToHeroSlide(state.heroIndex + 1, false);
    }, 6500);
  }

  function goToHeroSlide(nextIndex, userTriggered = true) {
    const total = state.heroSlides.length;
    if (!total) return;
    state.heroIndex = ((nextIndex % total) + total) % total;

    const track = $("hero-slides-track");
    if (!track) return;

    const slides = track.querySelectorAll(".hero-slide");
    slides.forEach((slide, idx) => {
      slide.classList.toggle("active", idx === state.heroIndex);
    });

    track.querySelectorAll(".hero-dot").forEach((dot, idx) => {
      const isDotActive = idx === state.heroIndex;
      dot.classList.toggle("active", isDotActive);
      if (isDotActive) {
        dot.classList.remove("active");
        void dot.offsetWidth;
        dot.classList.add("active");
      }
    });

    if (userTriggered) {
      startHeroAutoplay();
    }
  }

  function renderHeroCarousel() {
    const track = $("hero-slides-track");
    if (!track) return;
    const slides = state.heroSlides;
    if (!slides || !slides.length) {
      track.innerHTML = `<div class="empty-state" style="height:100%;border-radius:0;"><h3>Featured spotlight unavailable</h3><p>Check connection and pull down to refresh.</p></div>`;
      return;
    }

    track.innerHTML = "";
    slides.forEach((item, idx) => {
      const mType = getMediaType(item, "movie");
      const title = getTitle(item);
      const year = getYear(item);
      const rating = Number(item.vote_average || 0);
      const overview = item.overview || "";
      const backdrop =
        getBackdropUrl(item.backdrop_path, IMG_W1280) ||
        getPosterUrl(item.poster_path, IMG_W780);
      const fav = isFavorited(mType, item.id);
      const watch = isInWatchlist(mType, item.id);
      const genres = resolveGenreNames(item).slice(0, 2);

      const slideEl = document.createElement("div");
      slideEl.className = "hero-slide" + (idx === state.heroIndex ? " active" : "");

      const img = document.createElement("img");
      img.className = "hero-backdrop";
      img.src = backdrop;
      img.alt = title;
      img.loading = idx === 0 ? "eager" : "lazy";
      img.decoding = "async";
      slideEl.appendChild(img);

      const vignette = document.createElement("div");
      vignette.className = "hero-vignette";
      slideEl.appendChild(vignette);

      const content = document.createElement("div");
      content.className = "hero-content";

      const kicker = document.createElement("div");
      kicker.className = "hero-kicker";
      kicker.innerHTML = `<span class="hero-badge">#${idx + 1} TRENDING</span><span>${
        mType === "tv" ? "TV SERIES" : "FEATURE FILM"
      }</span>${
        rating > 0 ? `<span class="hero-score">★ ${rating.toFixed(1)}</span>` : ""
      }`;
      content.appendChild(kicker);

      const h2 = document.createElement("h2");
      h2.className = "hero-title";
      h2.textContent = title;
      content.appendChild(h2);

      const meta = document.createElement("div");
      meta.className = "hero-meta";
      const metaBits = [];
      if (year) metaBits.push(year);
      if (genres.length) metaBits.push(genres.join(" • "));
      meta.textContent = metaBits.join("  |  ");
      content.appendChild(meta);

      if (overview) {
        const p = document.createElement("p");
        p.className = "hero-overview";
        p.textContent = overview;
        content.appendChild(p);
      }

      const ctaRow = document.createElement("div");
      ctaRow.className = "hero-cta-row";

      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "btn-primary-white";
      playBtn.innerHTML = `${ICONS.play(16)}<span>Watch Now</span>`;
      playBtn.addEventListener("click", () => {
        openDetailModal(item.id, { mediaType: mType, autoplay: true }, item);
      });
      ctaRow.appendChild(playBtn);

      const detailsBtn = document.createElement("button");
      detailsBtn.type = "button";
      detailsBtn.className = "btn-secondary-dark";
      detailsBtn.innerHTML = `${ICONS.info(16)}<span>Details</span>`;
      detailsBtn.addEventListener("click", () => {
        openDetailModal(item.id, { mediaType: mType }, item);
      });
      ctaRow.appendChild(detailsBtn);

      const watchBtn = document.createElement("button");
      watchBtn.type = "button";
      watchBtn.className = "btn-secondary-dark";
      watchBtn.innerHTML = `${
        watch ? ICONS.bookmarkFilled(15) : ICONS.bookmarkOutline(15)
      }<span>${watch ? "Saved" : "Watchlist"}</span>`;
      watchBtn.addEventListener("click", () => {
        toggleWatchlist(Object.assign({}, item, { media_type: mType }));
        renderHeroCarousel();
      });
      ctaRow.appendChild(watchBtn);

      const favCircle = document.createElement("button");
      favCircle.type = "button";
      favCircle.className = "btn-icon-circle" + (fav ? " favorited" : "");
      favCircle.setAttribute(
        "aria-label",
        fav ? `Remove ${title} from favorites` : `Add ${title} to favorites`
      );
      favCircle.innerHTML = fav ? ICONS.heartFilled(18) : ICONS.heartOutline(18);
      favCircle.addEventListener("click", () => {
        toggleFavorite(Object.assign({}, item, { media_type: mType }));
        renderHeroCarousel();
      });
      ctaRow.appendChild(favCircle);

      content.appendChild(ctaRow);

      const dotsWrap = document.createElement("div");
      dotsWrap.className = "hero-dots";
      slides.forEach((_, dIdx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "hero-dot" + (dIdx === idx ? " active" : "");
        dot.setAttribute("aria-label", `Go to slide ${dIdx + 1}`);
        dot.addEventListener("click", () => goToHeroSlide(dIdx, true));
        dotsWrap.appendChild(dot);
      });
      content.appendChild(dotsWrap);

      slideEl.appendChild(content);
      track.appendChild(slideEl);
    });

    startHeroAutoplay();
  }

  function renderRecentlyWatchedRail() {
    const existing = $("rail-recently-watched");
    if (existing) existing.remove();

    if (!state.settings.showRecentRail || !state.recent.length) return;
    const container = $("home-rails-container");
    if (!container) return;

    const section = document.createElement("section");
    section.id = "rail-recently-watched";
    section.className = "rail-section";

    const header = document.createElement("div");
    header.className = "rail-header";
    header.innerHTML = `
      <div class="rail-title-wrap">
        <h3 class="rail-title">Recently Watched</h3>
        <span class="platform-pill">CONTINUE</span>
      </div>
      <div class="rail-header-controls">
        <button type="button" class="rail-see-all" id="clear-recent-rail-btn">Clear</button>
      </div>
    `;
    section.appendChild(header);

    const track = document.createElement("div");
    track.className = "rail-track";
    state.recent.slice(0, 14).forEach((item) => {
      const mType = getMediaType(item);
      let badgeText = item.serverName || "Stream";
      if (mType === "tv" && item.lastSeason && item.lastEpisode) {
        badgeText = `S${item.lastSeason} E${item.lastEpisode}`;
      }
      track.appendChild(
        createPosterCard(item, {
          mediaType: mType,
          recentBadgeText: badgeText,
          progressPct: item.progressPct || 0
        })
      );
    });
    section.appendChild(track);
    container.prepend(section);

    const clearBtn = section.querySelector("#clear-recent-rail-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.recent = [];
        persistRecent();
        renderRecentlyWatchedRail();
        showToast("Recently watched cleared");
      });
    }
  }

  function buildRailSection(cfg) {
    const section = document.createElement("section");
    section.className = "rail-section";
    if (cfg.id) section.id = cfg.id;

    const header = document.createElement("div");
    header.className = "rail-header";

    const titleWrap = document.createElement("div");
    titleWrap.className = "rail-title-wrap";

    const h3 = document.createElement("h3");
    h3.className = "rail-title";
    h3.textContent = cfg.title;
    titleWrap.appendChild(h3);

    if (cfg.badge) {
      const pill = document.createElement("span");
      pill.className = "platform-pill" + (cfg.pillClass ? ` ${cfg.pillClass}` : "");
      pill.textContent = cfg.badge;
      titleWrap.appendChild(pill);
    }

    header.appendChild(titleWrap);

    const controls = document.createElement("div");
    controls.className = "rail-header-controls";

    if (cfg.toggle) {
      const seg = document.createElement("div");
      seg.className = "segmented-mini";
      cfg.toggle.options.forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className =
          "segmented-mini-btn" + (opt.value === cfg.toggle.activeValue ? " active" : "");
        b.textContent = opt.label;
        b.addEventListener("click", () => cfg.toggle.onChange(opt.value));
        seg.appendChild(b);
      });
      controls.appendChild(seg);
    }

    if (cfg.onSeeAll) {
      const seeAll = document.createElement("button");
      seeAll.type = "button";
      seeAll.className = "rail-see-all";
      seeAll.textContent = "See All";
      seeAll.addEventListener("click", cfg.onSeeAll);
      controls.appendChild(seeAll);
    }

    header.appendChild(controls);
    section.appendChild(header);

    const trackWrap = document.createElement("div");
    trackWrap.className = "rail-track-wrap";

    const track = document.createElement("div");
    track.className = "rail-track";

    const items = Array.isArray(cfg.items) ? cfg.items : [];
    if (!items.length) {
      for (let i = 0; i < 6; i += 1) {
        const sk = document.createElement("div");
        sk.className = "skeleton-box";
        sk.style.cssText =
          cfg.cardVariant === "landscape"
            ? "flex:0 0 240px;aspect-ratio:16/9;"
            : "flex:0 0 116px;aspect-ratio:2/3;";
        track.appendChild(sk);
      }
    } else {
      items.forEach((rawItem, idx) => {
        if (cfg.cardVariant === "top10") {
          track.appendChild(createTop10Card(rawItem, idx, cfg.mediaType || "movie"));
        } else if (cfg.cardVariant === "landscape") {
          track.appendChild(createLandscapeCard(rawItem));
        } else {
          track.appendChild(
            createPosterCard(rawItem, { mediaType: cfg.mediaType || "movie" })
          );
        }
      });
    }

    trackWrap.appendChild(track);

    if (items.length > 3) {
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "rail-scroll-btn prev";
      prevBtn.setAttribute("aria-label", `Scroll ${cfg.title} left`);
      prevBtn.innerHTML = ICONS.chevLeft(18);
      prevBtn.addEventListener("click", () => {
        track.scrollBy({
          left: -Math.max(260, track.clientWidth * 0.75),
          behavior: state.settings.smoothScroll ? "smooth" : "auto"
        });
      });

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "rail-scroll-btn next";
      nextBtn.setAttribute("aria-label", `Scroll ${cfg.title} right`);
      nextBtn.innerHTML = ICONS.chevRight(18);
      nextBtn.addEventListener("click", () => {
        track.scrollBy({
          left: Math.max(260, track.clientWidth * 0.75),
          behavior: state.settings.smoothScroll ? "smooth" : "auto"
        });
      });

      trackWrap.appendChild(prevBtn);
      trackWrap.appendChild(nextBtn);
    }

    section.appendChild(trackWrap);
    return section;
  }

  function renderHomeRails() {
    const container = $("home-rails-container");
    if (!container) return;
    const data = state.homeRailsData;
    container.innerHTML = "";

    if (state.settings.showRecentRail && state.recent.length > 0) {
      renderRecentlyWatchedRail();
    }

    if (data.trendingAll && data.trendingAll.length > 0) {
      container.appendChild(
        buildRailSection({
          id: "rail-trending-all",
          title: "Trending Now",
          badge: "LIVE",
          cardVariant: "landscape",
          items: data.trendingAll.slice(0, 14),
          onSeeAll: () => {
            openCatalogWithPreset("movie", {
              preset: "popular",
              title: "Trending Movies",
              sortBy: "popularity.desc"
            });
          }
        })
      );
    }

    if (state.settings.showTop10Rails && data.top10Tv && data.top10Tv.length > 0) {
      container.appendChild(
        buildRailSection({
          id: "rail-top10-tv",
          title: "Top 10 TV Shows Today",
          badge: "TOP 10",
          cardVariant: "top10",
          mediaType: "tv",
          items: data.top10Tv.slice(0, 10),
          onSeeAll: () => {
            openCatalogWithPreset("tv", {
              preset: "top_rated",
              title: "Top Rated TV Shows",
              sortBy: "vote_average.desc"
            });
          }
        })
      );
    }

    if (state.settings.showTop10Rails && data.top10Movies && data.top10Movies.length > 0) {
      container.appendChild(
        buildRailSection({
          id: "rail-top10-movies",
          title: "Top 10 Movies Today",
          badge: "TOP 10",
          cardVariant: "top10",
          mediaType: "movie",
          items: data.top10Movies.slice(0, 10),
          onSeeAll: () => {
            openCatalogWithPreset("movie", {
              preset: "top_rated",
              title: "Top Rated Movies",
              sortBy: "vote_average.desc"
            });
          }
        })
      );
    }

    if (data.popularMovies && data.popularMovies.length > 0) {
      container.appendChild(
        buildRailSection({
          id: "rail-popular-movies",
          title: "Popular Movies",
          mediaType: "movie",
          items: data.popularMovies.slice(0, 16),
          onSeeAll: () => {
            openCatalogWithPreset("movie", {
              preset: "popular",
              title: "Popular Movies"
            });
          }
        })
      );
    }

    if (data.popularTv && data.popularTv.length > 0) {
      container.appendChild(
        buildRailSection({
          id: "rail-popular-tv",
          title: "Popular TV Shows",
          mediaType: "tv",
          items: data.popularTv.slice(0, 16),
          onSeeAll: () => {
            openCatalogWithPreset("tv", {
              preset: "popular",
              title: "Popular TV Shows"
            });
          }
        })
      );
    }

    if (state.settings.showAnimeRail && data.anime && data.anime.length > 0) {
      container.appendChild(
        buildRailSection({
          id: "rail-anime",
          title: "Popular Anime",
          badge: "ANIME",
          mediaType: "tv",
          items: data.anime.slice(0, 16),
          onSeeAll: () => {
            openCatalogWithPreset("tv", {
              preset: "anime",
              title: "Popular Anime",
              genreId: "16",
              genreName: "Animation",
              language: "ja"
            });
          }
        })
      );
    }

    const netflixItems =
      state.netflixRailMode === "tv" ? data.netflixTv : data.netflixMovies;
    if (
      state.settings.showStreamingRails &&
      netflixItems &&
      netflixItems.length > 0
    ) {
      container.appendChild(
        buildRailSection({
          id: "rail-netflix",
          title: "Popular on Netflix",
          badge: "NETFLIX",
          pillClass: "netflix",
          mediaType: state.netflixRailMode,
          items: netflixItems.slice(0, 16),
          toggle: {
            activeValue: state.netflixRailMode,
            options: [
              { value: "movie", label: "Movies" },
              { value: "tv", label: "TV" }
            ],
            onChange: (nextMode) => {
              state.netflixRailMode = nextMode;
              renderHomeRails();
            }
          },
          onSeeAll: () => {
            openCatalogWithPreset(state.netflixRailMode, {
              preset: "popular",
              title:
                state.netflixRailMode === "tv"
                  ? "Netflix TV Shows"
                  : "Netflix Movies",
              providerId: "8",
              providerName: "Netflix"
            });
          }
        })
      );
    }

    if (state.settings.showStreamingRails) {
      STREAMING_PLATFORMS.forEach((plat) => {
        const platItems = data[`platform_${plat.key}`];
        if (platItems && platItems.length > 0) {
          container.appendChild(
            buildRailSection({
              id: `rail-platform-${plat.key}`,
              title: plat.title,
              badge: plat.badge,
              pillClass: plat.pillClass,
              mediaType: plat.mediaType,
              items: platItems.slice(0, 16),
              onSeeAll: () => {
                openCatalogWithPreset(plat.mediaType, {
                  preset: "popular",
                  title: plat.title,
                  providerId: plat.providerId,
                  providerName: plat.badge
                });
              }
            })
          );
        }
      });
    }

    if (data.upcomingMovies && data.upcomingMovies.length > 0) {
      container.appendChild(
        buildRailSection({
          id: "rail-upcoming-movies",
          title: "Coming Soon to Theaters",
          mediaType: "movie",
          items: data.upcomingMovies.slice(0, 16),
          onSeeAll: () => {
            openCatalogWithPreset("movie", {
              preset: "upcoming",
              title: "Upcoming Movies"
            });
          }
        })
      );
    }
  }

  async function loadHomeData(bypassCache = false) {
    if (state.homeLoading) return;
    state.homeLoading = true;
    const signal = abortRegistry.nextSignal("home");

    if (!state.homeLoaded) {
      const container = $("home-rails-container");
      if (container) {
        container.innerHTML = "";
        for (let r = 0; r < 3; r += 1) {
          container.appendChild(
            buildRailSection({
              title: r === 0 ? "Trending Now" : r === 1 ? "Popular Movies" : "Popular TV Shows",
              items: []
            })
          );
        }
      }
    }

    try {
      const region = state.settings.watchRegion || "US";
      const [
        trendingRes,
        popMoviesRes,
        topMoviesRes,
        upcomingRes,
        popTvRes,
        topTvRes,
        animeRes,
        nfMoviesRes,
        nfTvRes,
        ...platformResponses
      ] = await Promise.all([
        tmdbFetch("/trending/all/day", { page: 1 }, { signal, bypassCache }),
        tmdbFetch("/movie/popular", { page: 1, region }, { signal, bypassCache }),
        tmdbFetch("/movie/top_rated", { page: 1, region }, { signal, bypassCache }),
        tmdbFetch("/movie/upcoming", { page: 1, region }, { signal, bypassCache }),
        tmdbFetch("/tv/popular", { page: 1 }, { signal, bypassCache }),
        tmdbFetch("/tv/top_rated", { page: 1 }, { signal, bypassCache }),
        tmdbFetch(
          "/discover/tv",
          {
            with_genres: "16",
            with_original_language: "ja",
            sort_by: "popularity.desc",
            page: 1
          },
          { signal, bypassCache }
        ),
        tmdbFetch(
          "/discover/movie",
          {
            with_watch_providers: "8",
            watch_region: region,
            sort_by: "popularity.desc",
            page: 1
          },
          { signal, bypassCache }
        ),
        tmdbFetch(
          "/discover/tv",
          {
            with_watch_providers: "8",
            watch_region: region,
            sort_by: "popularity.desc",
            page: 1
          },
          { signal, bypassCache }
        ),
        ...STREAMING_PLATFORMS.map((plat) =>
          tmdbFetch(
            plat.mediaType === "tv" ? "/discover/tv" : "/discover/movie",
            {
              with_watch_providers: plat.providerId,
              watch_region: region,
              sort_by: "popularity.desc",
              page: 1
            },
            { signal, bypassCache }
          )
        )
      ]);

      const trendingAll = (trendingRes.results || []).filter(
        (it) => it.media_type === "movie" || it.media_type === "tv"
      );

      const heroCandidates = trendingAll
        .filter((it) => it.backdrop_path && it.overview)
        .slice(0, 7);
      state.heroSlides =
        heroCandidates.length > 0 ? heroCandidates : trendingAll.slice(0, 5);
      state.heroIndex = 0;

      const railsObj = {
        trendingAll,
        top10Tv: (topTvRes.results || [])
          .slice(0, 10)
          .map((it) => Object.assign({}, it, { media_type: "tv" })),
        top10Movies: (topMoviesRes.results || [])
          .slice(0, 10)
          .map((it) => Object.assign({}, it, { media_type: "movie" })),
        popularMovies: (popMoviesRes.results || []).map((it) =>
          Object.assign({}, it, { media_type: "movie" })
        ),
        popularTv: (popTvRes.results || []).map((it) =>
          Object.assign({}, it, { media_type: "tv" })
        ),
        anime: (animeRes.results || []).map((it) =>
          Object.assign({}, it, { media_type: "tv" })
        ),
        netflixMovies: (nfMoviesRes.results || []).map((it) =>
          Object.assign({}, it, { media_type: "movie" })
        ),
        netflixTv: (nfTvRes.results || []).map((it) =>
          Object.assign({}, it, { media_type: "tv" })
        ),
        upcomingMovies: (upcomingRes.results || []).map((it) =>
          Object.assign({}, it, { media_type: "movie" })
        )
      };

      STREAMING_PLATFORMS.forEach((plat, idx) => {
        const resObj = platformResponses[idx] || { results: [] };
        railsObj[`platform_${plat.key}`] = (resObj.results || []).map((it) =>
          Object.assign({}, it, { media_type: plat.mediaType })
        );
      });

      state.homeRailsData = railsObj;
      state.homeLoaded = true;
      renderHeroCarousel();
      renderHomeRails();
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (!state.homeLoaded) {
        const track = $("hero-slides-track");
        if (track) {
          track.innerHTML = `<div class="empty-state" style="height:100%;border-radius:0;"><h3>Unable to load spotlight</h3><p>Check your connection and pull down to retry.</p></div>`;
        }
        const container = $("home-rails-container");
        if (container) {
          container.innerHTML = `<div class="empty-state" style="margin:18px;"><h3>Could not fetch discovery rails</h3><p>${escapeHtml(
            err.message || "Network error"
          )}</p><button type="button" class="btn-pill white" style="margin-top:12px;" id="retry-home-btn">Retry</button></div>`;
          const retryBtn = $("retry-home-btn");
          if (retryBtn) {
            retryBtn.addEventListener("click", () => loadHomeData(true));
          }
        }
      }
    } finally {
      state.homeLoading = false;
    }
  }

  /* ======================================================================
     10. MOVIES & TV SHOWS CATALOGS, FILTER SHEET & QUICK CHIPS
     ====================================================================== */
  function openCatalogWithPreset(mediaType, overrides = {}) {
    const cat = state.catalog[mediaType];
    if (!cat) return;
    cat.preset = overrides.preset || "popular";
    cat.title =
      overrides.title || (mediaType === "tv" ? "TV Shows" : "Movies");
    cat.genreId = overrides.genreId !== undefined ? String(overrides.genreId) : "";
    cat.genreName = overrides.genreName || "";
    cat.year = overrides.year !== undefined ? String(overrides.year) : "";
    cat.minRating = overrides.minRating !== undefined ? Number(overrides.minRating) : 0;
    cat.providerId =
      overrides.providerId !== undefined ? String(overrides.providerId) : "";
    cat.providerName = overrides.providerName || "";
    cat.language = overrides.language !== undefined ? String(overrides.language) : "";
    cat.keywordId = overrides.keywordId !== undefined ? String(overrides.keywordId) : "";
    cat.keywordName = overrides.keywordName || "";
    cat.companyId = overrides.companyId !== undefined ? String(overrides.companyId) : "";
    cat.companyName = overrides.companyName || "";
    cat.sortBy = overrides.sortBy || "popularity.desc";
    cat.page = 1;
    cat.items = [];

    switchTab(mediaType);
    fetchCatalogPage(mediaType, { reset: true });
  }

  function hasActiveCatalogFilters(cat) {
    return Boolean(
      cat.genreId ||
        cat.year ||
        Number(cat.minRating) > 0 ||
        cat.providerId ||
        cat.language ||
        cat.keywordId ||
        cat.companyId
    );
  }

  function renderCatalogChips(mediaType) {
    const cat = state.catalog[mediaType];
    const chipsBar = $(`${mediaType}-quick-chips`);
    const metaBar = $(`${mediaType}-active-meta`);
    const titleEl = $(`${mediaType}-view-title`);
    const countEl = $(`${mediaType}-view-count`);
    const filterBtn = $(`${mediaType}-filter-btn`);

    if (titleEl) {
      titleEl.textContent = cat.title || (mediaType === "tv" ? "TV Shows" : "Movies");
    }
    if (countEl) {
      countEl.textContent =
        cat.totalResults > 0 ? `${cat.totalResults.toLocaleString()} titles` : "";
    }
    if (filterBtn) {
      filterBtn.classList.toggle("has-active", hasActiveCatalogFilters(cat));
    }

    if (chipsBar) {
      chipsBar.innerHTML = "";
      const presets = mediaType === "tv" ? TV_QUICK_PRESETS : MOVIE_QUICK_PRESETS;
      presets.forEach((p) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isActive = cat.preset === p.id && !hasActiveCatalogFilters(cat);
        btn.className = "chip-pill" + (isActive ? " active" : "");
        btn.textContent = p.label;
        btn.addEventListener("click", () => {
          if (p.id === "anime") {
            openCatalogWithPreset("tv", {
              preset: "anime",
              title: "Anime Series",
              genreId: "16",
              genreName: "Animation",
              language: "ja"
            });
          } else if (p.id === "anime_movies") {
            openCatalogWithPreset("movie", {
              preset: "anime_movies",
              title: "Anime Films",
              genreId: "16",
              genreName: "Animation",
              language: "ja"
            });
          } else {
            openCatalogWithPreset(mediaType, {
              preset: p.id,
              title:
                p.id === "popular"
                  ? mediaType === "tv"
                    ? "TV Shows"
                    : "Movies"
                  : `${p.label} ${mediaType === "tv" ? "TV Shows" : "Movies"}`
            });
          }
        });
        chipsBar.appendChild(btn);
      });
    }

    if (metaBar) {
      const activeFilters = [];
      if (cat.genreId) {
        activeFilters.push({
          label: `Genre: ${cat.genreName || ALL_GENRE_NAMES[cat.genreId] || cat.genreId}`,
          clear: () => {
            cat.genreId = "";
            cat.genreName = "";
          }
        });
      }
      if (cat.year) {
        activeFilters.push({
          label: `Year: ${cat.year}`,
          clear: () => {
            cat.year = "";
          }
        });
      }
      if (Number(cat.minRating) > 0) {
        activeFilters.push({
          label: `★ ${cat.minRating}+`,
          clear: () => {
            cat.minRating = 0;
          }
        });
      }
      if (cat.providerId) {
        const provObj = FILTER_PROVIDERS.find((p) => p.id === cat.providerId);
        activeFilters.push({
          label: `Platform: ${cat.providerName || (provObj ? provObj.name : cat.providerId)}`,
          clear: () => {
            cat.providerId = "";
            cat.providerName = "";
          }
        });
      }
      if (cat.language) {
        activeFilters.push({
          label: `Audio: ${getLanguageLabel(cat.language)}`,
          clear: () => {
            cat.language = "";
          }
        });
      }
      if (cat.keywordId) {
        activeFilters.push({
          label: `Tag: ${cat.keywordName || cat.keywordId}`,
          clear: () => {
            cat.keywordId = "";
            cat.keywordName = "";
          }
        });
      }
      if (cat.companyId) {
        activeFilters.push({
          label: `Studio: ${cat.companyName || cat.companyId}`,
          clear: () => {
            cat.companyId = "";
            cat.companyName = "";
          }
        });
      }

      if (!activeFilters.length) {
        metaBar.classList.remove("visible");
        metaBar.innerHTML = "";
      } else {
        metaBar.classList.add("visible");
        metaBar.innerHTML = "";
        const wrap = document.createElement("div");
        wrap.className = "chips-wrap";
        activeFilters.forEach((f) => {
          const pill = document.createElement("button");
          pill.type = "button";
          pill.className = "chip-pill active";
          pill.innerHTML = `<span>${escapeHtml(
            f.label
          )}</span><span class="chip-remove-x">×</span>`;
          pill.addEventListener("click", () => {
            f.clear();
            fetchCatalogPage(mediaType, { reset: true });
          });
          wrap.appendChild(pill);
        });
        const clearAllBtn = document.createElement("button");
        clearAllBtn.type = "button";
        clearAllBtn.className = "chip-pill";
        clearAllBtn.textContent = "Clear All";
        clearAllBtn.addEventListener("click", () => {
          openCatalogWithPreset(mediaType, {
            preset: "popular",
            title: mediaType === "tv" ? "TV Shows" : "Movies"
          });
        });
        wrap.appendChild(clearAllBtn);
        metaBar.appendChild(wrap);
      }
    }
  }

  function renderCatalogGrid(mediaType) {
    const cat = state.catalog[mediaType];
    const grid = $(`${mediaType}-grid`);
    const loadMoreWrap = $(`${mediaType}-load-more-wrap`);
    if (!grid) return;

    renderCatalogChips(mediaType);

    if (cat.loading && cat.items.length === 0) {
      grid.innerHTML = "";
      for (let i = 0; i < 12; i += 1) {
        const sk = document.createElement("div");
        sk.className = "skeleton-box";
        sk.style.aspectRatio = "2 / 3";
        grid.appendChild(sk);
      }
      if (loadMoreWrap) loadMoreWrap.style.display = "none";
      return;
    }

    if (cat.error && cat.items.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Could not load ${
        mediaType === "tv" ? "TV shows" : "movies"
      }</h3><p>${escapeHtml(
        cat.error
      )}</p><button type="button" class="btn-pill white" style="margin-top:12px;" id="${mediaType}-retry-btn">Retry</button></div>`;
      const retryBtn = $(`${mediaType}-retry-btn`);
      if (retryBtn) {
        retryBtn.addEventListener("click", () =>
          fetchCatalogPage(mediaType, { reset: true, bypassCache: true })
        );
      }
      if (loadMoreWrap) loadMoreWrap.style.display = "none";
      return;
    }

    if (!cat.items.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No matching titles found</h3><p>Try widening your filters or clearing active chips.</p><button type="button" class="btn-pill white" style="margin-top:12px;" id="${mediaType}-reset-empty-btn">Reset Filters</button></div>`;
      const resetBtn = $(`${mediaType}-reset-empty-btn`);
      if (resetBtn) {
        resetBtn.addEventListener("click", () =>
          openCatalogWithPreset(mediaType, {
            preset: "popular",
            title: mediaType === "tv" ? "TV Shows" : "Movies"
          })
        );
      }
      if (loadMoreWrap) loadMoreWrap.style.display = "none";
      return;
    }

    grid.innerHTML = "";
    cat.items.forEach((item, idx) => {
      grid.appendChild(
        createPosterCard(item, {
          mediaType,
          eager: idx < 6
        })
      );
    });

    if (loadMoreWrap) {
      const canLoadMore = cat.page < Math.min(cat.totalPages || 1, 250);
      loadMoreWrap.style.display = canLoadMore ? "flex" : "none";
      const btn = $(`${mediaType}-load-more-btn`);
      if (btn) {
        btn.disabled = Boolean(cat.loading);
        btn.textContent = cat.loading ? "Loading..." : "Load More";
      }
    }
  }

  async function fetchCatalogPage(mediaType, options = {}) {
    const cat = state.catalog[mediaType];
    if (!cat) return;
    if (options.reset) {
      cat.page = 1;
      cat.items = [];
    } else {
      cat.page += 1;
    }

    cat.loading = true;
    cat.error = null;
    renderCatalogGrid(mediaType);

    const signal = abortRegistry.nextSignal(`catalog_${mediaType}`);
    const region = state.settings.watchRegion || "US";
    const isSimplePresetEndpoint =
      !hasActiveCatalogFilters(cat) &&
      cat.sortBy === "popularity.desc" &&
      ["popular", "top_rated", "now_playing", "upcoming", "on_the_air", "airing_today"].includes(
        cat.preset
      );

    try {
      let res;
      if (isSimplePresetEndpoint) {
        const endpoint =
          mediaType === "tv" ? `/tv/${cat.preset}` : `/movie/${cat.preset}`;
        const params = { page: cat.page };
        if (mediaType === "movie") params.region = region;
        res = await tmdbFetch(endpoint, params, {
          signal,
          bypassCache: Boolean(options.bypassCache)
        });
      } else {
        const endpoint = mediaType === "tv" ? "/discover/tv" : "/discover/movie";
        const params = {
          page: cat.page,
          sort_by: cat.sortBy || "popularity.desc"
        };
        if (cat.genreId) params.with_genres = cat.genreId;
        if (cat.year) {
          if (mediaType === "tv") {
            params.first_air_date_year = cat.year;
          } else {
            params.primary_release_year = cat.year;
          }
        }
        if (Number(cat.minRating) > 0) {
          params["vote_average.gte"] = Number(cat.minRating);
          params["vote_count.gte"] = 35;
        }
        if (cat.providerId) {
          params.with_watch_providers = cat.providerId;
          params.watch_region = region;
        }
        if (cat.language) {
          params.with_original_language = cat.language;
        }
        if (cat.keywordId) {
          params.with_keywords = cat.keywordId;
        }
        if (cat.companyId) {
          params.with_companies = cat.companyId;
        }
        if (cat.preset === "top_rated" && !cat.genreId && Number(cat.minRating) === 0) {
          params["vote_count.gte"] = 120;
        }
        res = await tmdbFetch(endpoint, params, {
          signal,
          bypassCache: Boolean(options.bypassCache)
        });
      }

      const incoming = (res.results || []).map((it) =>
        Object.assign({}, it, { media_type: mediaType })
      );
      if (options.reset) {
        cat.items = incoming;
      } else {
        const seen = new Set(cat.items.map((x) => Number(x.id)));
        incoming.forEach((x) => {
          if (!seen.has(Number(x.id))) {
            seen.add(Number(x.id));
            cat.items.push(x);
          }
        });
      }
      cat.totalPages = Number(res.total_pages || 1);
      cat.totalResults = Number(res.total_results || cat.items.length);
      cat.loading = false;
      renderCatalogGrid(mediaType);
    } catch (err) {
      if (err && err.name === "AbortError") return;
      cat.loading = false;
      cat.error = err.message || "Failed to load catalog";
      renderCatalogGrid(mediaType);
    }
  }

  function cycleCatalogSort(mediaType) {
    const cat = state.catalog[mediaType];
    if (!cat) return;
    const idx = SORT_CYCLE_CATALOG.findIndex((s) => s.value === cat.sortBy);
    const next = SORT_CYCLE_CATALOG[(idx + 1) % SORT_CYCLE_CATALOG.length];
    cat.sortBy = next.value;
    showToast(`Sorted by ${next.label}`);
    fetchCatalogPage(mediaType, { reset: true });
  }

  function openFilterSheet(targetMode) {
    state.filterTarget = targetMode;
    const genreSelect = $("filter-genre-select");
    const yearSelect = $("filter-year-select");
    const ratingSelect = $("filter-rating-select");
    const providerSelect = $("filter-provider-select");
    const langSelect = $("filter-language-select");
    const sortSelect = $("filter-sort-select");
    const catalogOnlyWrap = $("filter-catalog-only-fields");

    if (genreSelect) {
      genreSelect.innerHTML = `<option value="">All Genres</option>`;
      const list =
        targetMode === "tv" ? GENRE_TILES_TV : GENRE_TILES_MOVIE;
      list.forEach((g) => {
        const opt = document.createElement("option");
        opt.value = String(g.id);
        opt.textContent = g.name;
        genreSelect.appendChild(opt);
      });
    }

    if (yearSelect) {
      yearSelect.innerHTML = `<option value="">All Years</option>`;
      const currentYear = new Date().getFullYear() + 1;
      for (let y = currentYear; y >= 1950; y -= 1) {
        const opt = document.createElement("option");
        opt.value = String(y);
        opt.textContent = String(y);
        yearSelect.appendChild(opt);
      }
    }

    if (providerSelect) {
      providerSelect.innerHTML = "";
      FILTER_PROVIDERS.forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.name;
        providerSelect.appendChild(opt);
      });
    }

    if (langSelect) {
      langSelect.innerHTML = "";
      FILTER_LANGUAGES.forEach((l) => {
        const opt = document.createElement("option");
        opt.value = l.code;
        opt.textContent = l.name;
        langSelect.appendChild(opt);
      });
    }

    if (targetMode === "favorites") {
      const fs = state.favoritesState;
      if (catalogOnlyWrap) catalogOnlyWrap.style.display = "none";
      if (genreSelect) genreSelect.value = fs.genreId || "";
      if (yearSelect) yearSelect.value = fs.year || "";
      if (ratingSelect) ratingSelect.value = String(fs.minRating || 0);
      if (sortSelect) {
        sortSelect.innerHTML = SORT_CYCLE_LIBRARY.map(
          (s) => `<option value="${s.value}">${s.label}</option>`
        ).join("");
        sortSelect.value = fs.sortBy || "added.desc";
      }
    } else {
      const cat = state.catalog[targetMode];
      if (catalogOnlyWrap) catalogOnlyWrap.style.display = "grid";
      if (genreSelect) genreSelect.value = cat.genreId || "";
      if (yearSelect) yearSelect.value = cat.year || "";
      if (ratingSelect) ratingSelect.value = String(cat.minRating || 0);
      if (providerSelect) providerSelect.value = cat.providerId || "";
      if (langSelect) langSelect.value = cat.language || "";
      if (sortSelect) {
        sortSelect.innerHTML = SORT_CYCLE_CATALOG.map(
          (s) => `<option value="${s.value}">${s.label}</option>`
        ).join("");
        sortSelect.value = cat.sortBy || "popularity.desc";
      }
    }

    openAnimatedSheet($("filter-sheet-backdrop"));
    pushLayerState("filterSheet");
  }

  function closeFilterSheet(skipHistory = false) {
    if (!skipHistory) {
      popLayerOrClose((s) => closeFilterSheet(true));
      return;
    }
    closeAnimatedSheet($("filter-sheet-backdrop"));
  }

  function resetFilterSheetValues() {
    const genreSelect = $("filter-genre-select");
    const yearSelect = $("filter-year-select");
    const ratingSelect = $("filter-rating-select");
    const providerSelect = $("filter-provider-select");
    const langSelect = $("filter-language-select");
    const sortSelect = $("filter-sort-select");

    if (genreSelect) genreSelect.value = "";
    if (yearSelect) yearSelect.value = "";
    if (ratingSelect) ratingSelect.value = "0";
    if (providerSelect) providerSelect.value = "";
    if (langSelect) langSelect.value = "";
    if (sortSelect) {
      sortSelect.value =
        state.filterTarget === "favorites" ? "added.desc" : "popularity.desc";
    }
  }

  function applyFilterSheetValues() {
    const genreSelect = $("filter-genre-select");
    const yearSelect = $("filter-year-select");
    const ratingSelect = $("filter-rating-select");
    const providerSelect = $("filter-provider-select");
    const langSelect = $("filter-language-select");
    const sortSelect = $("filter-sort-select");

    const genreId = genreSelect ? genreSelect.value : "";
    const genreName =
      genreSelect && genreSelect.selectedIndex > 0
        ? genreSelect.options[genreSelect.selectedIndex].text
        : "";
    const year = yearSelect ? yearSelect.value : "";
    const minRating = ratingSelect ? Number(ratingSelect.value || 0) : 0;
    const providerId = providerSelect ? providerSelect.value : "";
    const providerName =
      providerSelect && providerSelect.selectedIndex > 0
        ? providerSelect.options[providerSelect.selectedIndex].text
        : "";
    const language = langSelect ? langSelect.value : "";
    const sortBy = sortSelect ? sortSelect.value : "popularity.desc";

    if (state.filterTarget === "favorites") {
      state.favoritesState.genreId = genreId;
      state.favoritesState.year = year;
      state.favoritesState.minRating = minRating;
      state.favoritesState.sortBy = sortBy;
      closeFilterSheet();
      renderFavoritesView();
      showToast("Library filters applied");
      return;
    }

    const cat = state.catalog[state.filterTarget];
    if (cat) {
      cat.genreId = genreId;
      cat.genreName = genreName;
      cat.year = year;
      cat.minRating = minRating;
      cat.providerId = providerId;
      cat.providerName = providerName;
      cat.language = language;
      cat.keywordId = "";
      cat.keywordName = "";
      cat.companyId = "";
      cat.companyName = "";
      cat.sortBy = sortBy;
      cat.preset = "custom";
      cat.title = genreName
        ? `${genreName} ${state.filterTarget === "tv" ? "TV Shows" : "Movies"}`
        : state.filterTarget === "tv"
          ? "TV Shows"
          : "Movies";
    }

    closeFilterSheet();
    fetchCatalogPage(state.filterTarget, { reset: true });
    showToast("Filters applied");
  }

  /* ======================================================================
     11. FAVORITES, WATCHLIST & DIARY LIBRARY VIEW
     ====================================================================== */
  function renderFavoritesView() {
    const fs = state.favoritesState;
    const tabsBar = $("favorites-collection-tabs");
    const statsStrip = $("favorites-stats-strip");
    const typeChips = $("favorites-type-chips");
    const grid = $("favorites-grid");
    const countLabel = $("favorites-count-label");
    const titleEl = $("favorites-view-title");
    const filterBtn = $("favorites-filter-btn");

    const hasFavFilters = Boolean(fs.genreId || fs.year || Number(fs.minRating) > 0);
    if (filterBtn) {
      filterBtn.classList.toggle("has-active", hasFavFilters);
    }

    if (tabsBar) {
      tabsBar.innerHTML = "";
      const collections = [
        { id: "favorites", label: `Favorites (${state.favorites.length})` },
        { id: "watchlist", label: `Watchlist (${state.watchlist.length})` },
        { id: "diary", label: `Diary (${Object.keys(state.diary).length})` }
      ];
      collections.forEach((col) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-pill" + (fs.collection === col.id ? " active" : "");
        btn.textContent = col.label;
        btn.addEventListener("click", () => {
          fs.collection = col.id;
          renderFavoritesView();
        });
        tabsBar.appendChild(btn);
      });
    }

    if (titleEl) {
      if (fs.collection === "watchlist") titleEl.textContent = "Watchlist";
      else if (fs.collection === "diary") titleEl.textContent = "Diary & Ratings";
      else titleEl.textContent = "Favorites";
    }

    if (statsStrip) {
      const diaryVals = Object.values(state.diary || {});
      const ratedEntries = diaryVals.filter((d) => Number(d.userRating) > 0);
      const avgStar =
        ratedEntries.length > 0
          ? (
              ratedEntries.reduce((acc, d) => acc + Number(d.userRating), 0) /
              ratedEntries.length
            ).toFixed(1)
          : "—";
      const totalRuntimeMins = state.recent.reduce(
        (acc, r) => acc + (Number(r.runtime) > 0 ? Number(r.runtime) : 95),
        0
      );
      const hoursWatched = Math.round(totalRuntimeMins / 60);
      const watchedEpisodesCount = Object.values(state.episodesProgress || {}).reduce(
        (acc, map) => acc + Object.keys(map || {}).length,
        0
      );

      statsStrip.innerHTML = `
        <div class="stat-tile">
          <span class="stat-tile-value">${state.favorites.length}</span>
          <span class="stat-tile-label">Favorites</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-value">${state.watchlist.length}</span>
          <span class="stat-tile-label">Watchlist</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-value">${avgStar === "—" ? "—" : `${avgStar} ★`}</span>
          <span class="stat-tile-label">Avg Rating</span>
        </div>
        <div class="stat-tile">
          <span class="stat-tile-value">${hoursWatched}h / ${watchedEpisodesCount} ep</span>
          <span class="stat-tile-label">Watch Time &amp; Eps</span>
        </div>
      `;
    }

    if (typeChips) {
      typeChips.innerHTML = "";
      const filters = [
        { id: "all", label: "All Media" },
        { id: "movie", label: "Movies" },
        { id: "tv", label: "TV Shows" }
      ];
      filters.forEach((f) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-pill" + (fs.mediaFilter === f.id ? " active" : "");
        btn.textContent = f.label;
        btn.addEventListener("click", () => {
          fs.mediaFilter = f.id;
          renderFavoritesView();
        });
        typeChips.appendChild(btn);
      });
    }

    if (!grid) return;

    if (fs.collection === "diary") {
      grid.className = "diary-list";
      let entries = Object.values(state.diary || {});
      if (fs.mediaFilter !== "all") {
        entries = entries.filter((d) => getMediaType(d) === fs.mediaFilter);
      }
      if (fs.genreId) {
        const gid = Number(fs.genreId);
        entries = entries.filter(
          (d) => Array.isArray(d.genre_ids) && d.genre_ids.includes(gid)
        );
      }
      if (fs.year) {
        entries = entries.filter((d) => getYear(d) === fs.year);
      }
      if (Number(fs.minRating) > 0) {
        entries = entries.filter(
          (d) => Number(d.vote_average || 0) >= Number(fs.minRating)
        );
      }

      entries.sort((a, b) => {
        if (fs.sortBy === "user_rating.desc") {
          return Number(b.userRating || 0) - Number(a.userRating || 0);
        }
        if (fs.sortBy === "rating.desc") {
          return Number(b.vote_average || 0) - Number(a.vote_average || 0);
        }
        if (fs.sortBy === "title.asc") {
          return getTitle(a).localeCompare(getTitle(b));
        }
        return Number(b.loggedAt || 0) - Number(a.loggedAt || 0);
      });

      if (countLabel) {
        countLabel.textContent = `${entries.length} logged`;
      }

      if (!entries.length) {
        grid.innerHTML = `<div class="empty-state"><h3>No diary entries yet</h3><p>Open any movie or TV show and tap stars or write a personal review note.</p></div>`;
        return;
      }

      grid.innerHTML = "";
      entries.forEach((entry) => {
        const mType = getMediaType(entry);
        const title = getTitle(entry);
        const year = getYear(entry);
        const posterUrl = getPosterUrl(entry.poster_path, IMG_W185);
        const row = document.createElement("article");
        row.className = "diary-row-card";
        row.innerHTML = `
          ${
            posterUrl
              ? `<img class="diary-thumb" src="${escapeHtml(
                  posterUrl
                )}" alt="${escapeHtml(title)}" loading="lazy" />`
              : `<div class="diary-thumb"></div>`
          }
          <div class="diary-body">
            <div class="diary-title">${escapeHtml(title)}</div>
            <div class="diary-meta-line">
              <span>${mType === "tv" ? "TV Show" : "Movie"}</span>
              ${year ? `<span>•</span><span>${escapeHtml(year)}</span>` : ""}
              ${
                entry.userRating
                  ? `<span>•</span><span class="diary-stars">${"★".repeat(
                      entry.userRating
                    )}${"☆".repeat(5 - entry.userRating)}</span>`
                  : ""
              }
            </div>
            ${
              entry.note
                ? `<p class="diary-note-preview">${escapeHtml(entry.note)}</p>`
                : ""
            }
          </div>
        `;
        row.addEventListener("click", () => {
          openDetailModal(entry.id, { mediaType: mType }, entry);
        });
        grid.appendChild(row);
      });
      return;
    }

    grid.className = "poster-grid";
    let list =
      fs.collection === "watchlist"
        ? state.watchlist.slice()
        : state.favorites.slice();

    if (fs.mediaFilter !== "all") {
      list = list.filter((it) => getMediaType(it) === fs.mediaFilter);
    }
    if (fs.genreId) {
      const gid = Number(fs.genreId);
      list = list.filter(
        (it) => Array.isArray(it.genre_ids) && it.genre_ids.includes(gid)
      );
    }
    if (fs.year) {
      list = list.filter((it) => getYear(it) === fs.year);
    }
    if (Number(fs.minRating) > 0) {
      list = list.filter(
        (it) => Number(it.vote_average || 0) >= Number(fs.minRating)
      );
    }

    list.sort((a, b) => {
      if (fs.sortBy === "rating.desc") {
        return Number(b.vote_average || 0) - Number(a.vote_average || 0);
      }
      if (fs.sortBy === "user_rating.desc") {
        const ra = (getDiaryEntry(getMediaType(a), a.id) || {}).userRating || 0;
        const rb = (getDiaryEntry(getMediaType(b), b.id) || {}).userRating || 0;
        return rb - ra;
      }
      if (fs.sortBy === "release.desc") {
        return getReleaseDate(b).localeCompare(getReleaseDate(a));
      }
      if (fs.sortBy === "title.asc") {
        return getTitle(a).localeCompare(getTitle(b));
      }
      return Number(b.addedAt || 0) - Number(a.addedAt || 0);
    });

    if (countLabel) {
      countLabel.textContent = `${list.length} saved`;
    }

    if (!list.length) {
      const emptyTitle =
        fs.collection === "watchlist"
          ? "Your Watchlist is empty"
          : "No Favorites yet";
      const emptyDesc =
        fs.collection === "watchlist"
          ? "Bookmark titles you plan to watch later."
          : "Tap the heart button on any movie, TV show, or anime to save it here.";
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>${emptyTitle}</h3><p>${emptyDesc}</p><button type="button" class="btn-pill white" style="margin-top:12px;" id="empty-explore-btn">Explore Catalog</button></div>`;
      const expBtn = $("empty-explore-btn");
      if (expBtn) {
        expBtn.addEventListener("click", () => switchTab("home"));
      }
      return;
    }

    grid.innerHTML = "";
    list.forEach((item) => {
      grid.appendChild(
        createPosterCard(item, {
          mediaType: getMediaType(item)
        })
      );
    });
  }

  function cycleLibrarySort() {
    const fs = state.favoritesState;
    const idx = SORT_CYCLE_LIBRARY.findIndex((s) => s.value === fs.sortBy);
    const next = SORT_CYCLE_LIBRARY[(idx + 1) % SORT_CYCLE_LIBRARY.length];
    fs.sortBy = next.value;
    renderFavoritesView();
    showToast(`Sorted by ${next.label}`);
  }

  /* ======================================================================
     12. SEARCH VIEW, VOICE SEARCH, PEOPLE STRIP & GENRE TILES
     ====================================================================== */
  function renderSearchScopeChips() {
    const wrap = $("search-scope-chips");
    if (!wrap) return;
    wrap.innerHTML = "";
    const scopes = [
      { id: "all", label: "All" },
      { id: "movie", label: "Movies" },
      { id: "tv", label: "TV Shows" },
      { id: "anime", label: "Anime" }
    ];
    scopes.forEach((sc) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "chip-pill" + (state.searchState.scope === sc.id ? " active" : "");
      btn.textContent = sc.label;
      btn.addEventListener("click", () => {
        state.searchState.scope = sc.id;
        renderSearchScopeChips();
        const q = ($("search-input") && $("search-input").value.trim()) || "";
        if (q.length >= 2) {
          runSearchQuery(q, { reset: true });
        }
      });
      wrap.appendChild(btn);
    });
  }

  function renderSearchSuggestions() {
    const recentWrap = $("recent-searches-wrap");
    const recentChips = $("recent-searches-chips");
    if (recentWrap && recentChips) {
      if (!state.recentSearches.length) {
        recentWrap.style.display = "none";
      } else {
        recentWrap.style.display = "block";
        recentChips.innerHTML = "";
        state.recentSearches.forEach((qText) => {
          const pill = document.createElement("button");
          pill.type = "button";
          pill.className = "chip-pill";
          pill.textContent = qText;
          pill.addEventListener("click", () => {
            const inp = $("search-input");
            if (inp) inp.value = qText;
            if ($("search-clear-btn")) $("search-clear-btn").style.display = "inline-flex";
            state.searchState.query = qText;
            addSearchHistory(qText);
            runSearchQuery(qText, { reset: true });
          });
          recentChips.appendChild(pill);
        });
      }
    }

    const trendWrap = $("trending-searches-wrap");
    const trendChips = $("trending-searches-chips");
    if (trendWrap && trendChips) {
      trendWrap.style.display = "block";
      trendChips.innerHTML = "";
      TRENDING_SEARCH_QUERIES.forEach((qText) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "chip-pill";
        pill.textContent = qText;
        pill.addEventListener("click", () => {
          const inp = $("search-input");
          if (inp) inp.value = qText;
          if ($("search-clear-btn")) $("search-clear-btn").style.display = "inline-flex";
          state.searchState.query = qText;
          addSearchHistory(qText);
          runSearchQuery(qText, { reset: true });
        });
        trendChips.appendChild(pill);
      });
    }
  }

  function renderGenreTiles() {
    const grid = $("genre-tile-grid");
    if (!grid) return;
    const isTv = state.searchState.genreTarget === "tv";
    const tiles = isTv ? GENRE_TILES_TV : GENRE_TILES_MOVIE;
    grid.innerHTML = "";
    tiles.forEach((tile) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "genre-tile";
      btn.style.background = tile.gradient;
      btn.textContent = tile.name;
      btn.addEventListener("click", () => {
        openCatalogWithPreset(isTv ? "tv" : "movie", {
          preset: "genre",
          title: `${tile.name} ${isTv ? "TV Shows" : "Movies"}`,
          genreId: String(tile.id),
          genreName: tile.name
        });
      });
      grid.appendChild(btn);
    });
  }

  function renderSearchResults() {
    const ss = state.searchState;
    const area = $("search-results-area");
    const peopleSec = $("search-people-section");
    const peopleStrip = $("search-people-strip");
    const heading = $("search-results-heading");
    const grid = $("search-movies-grid");
    const loadMoreWrap = $("search-load-more-wrap");

    if (!ss.query || ss.query.trim().length < 2) {
      if (area) area.style.display = "none";
      return;
    }

    if (area) area.style.display = "block";

    if (peopleSec && peopleStrip) {
      if (ss.people && ss.people.length > 0 && ss.scope !== "anime") {
        peopleSec.style.display = "block";
        peopleStrip.innerHTML = "";
        ss.people.slice(0, 10).forEach((person) => {
          const pCard = document.createElement("button");
          pCard.type = "button";
          pCard.className = "person-mini-card";
          const avatarUrl = getPosterUrl(person.profile_path, IMG_W185);
          pCard.innerHTML = `
            <div class="person-mini-avatar">
              ${
                avatarUrl
                  ? `<img src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(
                      person.name
                    )}" loading="lazy" />`
                  : `<span>${escapeHtml(
                      (person.name || "?").charAt(0).toUpperCase()
                    )}</span>`
              }
            </div>
            <div class="person-mini-name">${escapeHtml(person.name)}</div>
          `;
          pCard.addEventListener("click", () => openPersonModal(person.id));
          peopleStrip.appendChild(pCard);
        });
      } else {
        peopleSec.style.display = "none";
      }
    }

    let items = ss.results.slice();
    if (!ss.sortDesc) {
      items.reverse();
    }

    if (heading) {
      heading.textContent = `Results for "${ss.query.trim()}" (${items.length})`;
    }

    if (!grid) return;

    if (ss.loading && items.length === 0) {
      grid.innerHTML = "";
      for (let i = 0; i < 6; i += 1) {
        const sk = document.createElement("div");
        sk.className = "skeleton-box";
        sk.style.aspectRatio = "2 / 3";
        grid.appendChild(sk);
      }
      if (loadMoreWrap) loadMoreWrap.style.display = "none";
      return;
    }

    if (!items.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No matches found</h3><p>Try another title, actor, or switch search scope.</p></div>`;
      if (loadMoreWrap) loadMoreWrap.style.display = "none";
      return;
    }

    grid.innerHTML = "";
    items.forEach((item) => {
      grid.appendChild(
        createPosterCard(item, {
          mediaType: getMediaType(item)
        })
      );
    });

    if (loadMoreWrap) {
      const canLoadMore = ss.page < Math.min(ss.totalPages || 1, 20);
      loadMoreWrap.style.display = canLoadMore ? "flex" : "none";
      const btn = $("search-load-more-btn");
      if (btn) {
        btn.disabled = Boolean(ss.loading);
        btn.textContent = ss.loading ? "Searching..." : "Load More Results";
      }
    }
  }

  async function runSearchQuery(rawQuery, options = {}) {
    const q = String(rawQuery || "").trim();
    const ss = state.searchState;
    ss.query = q;

    if (q.length < 2) {
      ss.results = [];
      ss.people = [];
      ss.loading = false;
      renderSearchResults();
      return;
    }

    if (options.reset) {
      ss.page = 1;
      ss.results = [];
      ss.people = [];
    } else {
      ss.page += 1;
    }

    ss.loading = true;
    renderSearchResults();

    const signal = abortRegistry.nextSignal("search");
    try {
      const endpoint =
        ss.scope === "movie"
          ? "/search/movie"
          : ss.scope === "tv" || ss.scope === "anime"
            ? "/search/tv"
            : "/search/multi";

      const res = await tmdbFetch(
        endpoint,
        {
          query: q,
          page: ss.page,
          include_adult: false
        },
        { signal }
      );

      const rawResults = res.results || [];
      const peopleFound = [];
      const mediaFound = [];

      rawResults.forEach((it) => {
        if (it.media_type === "person") {
          if (ss.globalSearch) peopleFound.push(it);
          return;
        }
        const mType =
          ss.scope === "movie"
            ? "movie"
            : ss.scope === "tv" || ss.scope === "anime"
              ? "tv"
              : getMediaType(it);
        if (mType !== "movie" && mType !== "tv") return;

        if (ss.scope === "anime") {
          const isAnim =
            Array.isArray(it.genre_ids) &&
            it.genre_ids.includes(16) &&
            it.original_language === "ja";
          if (!isAnim) return;
        }

        if (!ss.globalSearch && state.previousTab === "movies" && mType !== "movie") {
          return;
        }
        if (!ss.globalSearch && state.previousTab === "tv" && mType !== "tv") {
          return;
        }

        mediaFound.push(Object.assign({}, it, { media_type: mType }));
      });

      if (options.reset) {
        ss.results = mediaFound;
        ss.people = peopleFound;
      } else {
        const seen = new Set(ss.results.map((r) => `${getMediaType(r)}:${r.id}`));
        mediaFound.forEach((m) => {
          const k = `${getMediaType(m)}:${m.id}`;
          if (!seen.has(k)) {
            seen.add(k);
            ss.results.push(m);
          }
        });
      }

      ss.totalPages = Number(res.total_pages || 1);
      ss.loading = false;
      renderSearchResults();
    } catch (err) {
      if (err && err.name === "AbortError") return;
      ss.loading = false;
      renderSearchResults();
    }
  }

  function startVoiceSearch() {
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast("Voice search is not supported in this browser");
      return;
    }

    const btn = $("voice-search-btn");
    if (state.isListeningVoice && state.voiceRecognition) {
      try {
        state.voiceRecognition.stop();
      } catch (_err) {
        // ignore
      }
      state.isListeningVoice = false;
      if (btn) btn.classList.remove("listening");
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      state.voiceRecognition = rec;
      state.isListeningVoice = true;
      if (btn) btn.classList.add("listening");
      showToast("Listening...");

      rec.onresult = (ev) => {
        const transcript =
          ev.results &&
          ev.results[0] &&
          ev.results[0][0] &&
          ev.results[0][0].transcript;
        if (transcript) {
          const inp = $("search-input");
          if (inp) inp.value = transcript;
          if ($("search-clear-btn")) $("search-clear-btn").style.display = "inline-flex";
          addSearchHistory(transcript);
          runSearchQuery(transcript, { reset: true });
        }
      };

      rec.onerror = () => {
        showToast("Voice search could not hear clearly");
      };

      rec.onend = () => {
        state.isListeningVoice = false;
        if (btn) btn.classList.remove("listening");
      };

      rec.start();
    } catch (_err) {
      state.isListeningVoice = false;
      if (btn) btn.classList.remove("listening");
      showToast("Could not start microphone");
    }
  }

  /* ======================================================================
     13. DETAIL MODAL, MULTI-SERVER STREAM PLAYER, SEASONS/EPISODES & PERSON
     ====================================================================== */
  function updateDetailTopbarButtons(fav, watch) {
    const favBtn = $("detail-fav-btn");
    if (favBtn) {
      favBtn.style.color = fav ? "var(--heart-rose)" : "var(--text-primary)";
      favBtn.innerHTML = fav ? ICONS.heartFilled(21) : ICONS.heartOutline(21);
    }
    const watchBtn = $("detail-watchlist-btn");
    if (watchBtn) {
      watchBtn.style.color = watch ? "var(--gold)" : "var(--text-primary)";
      watchBtn.innerHTML = watch
        ? ICONS.bookmarkFilled(20)
        : ICONS.bookmarkOutline(20);
    }
  }

  function setPlayerFullscreen(enableFs) {
    const modal = $("detail-modal");
    const card = document.querySelector("#detail-modal .player-card");
    const fsBtn = $("player-fs-toggle-btn");
    const nextVal = Boolean(enableFs);
    state.detailState.pseudoFullscreen = nextVal;

    if (modal) {
      modal.classList.toggle("player-fs-lock", nextVal);
    }
    if (card) {
      card.classList.toggle("pseudo-fullscreen", nextVal);
    }
    if (fsBtn) {
      fsBtn.innerHTML = `${
        nextVal ? ICONS.compress(14) : ICONS.expand(14)
      }<span>${nextVal ? "Exit Fullscreen" : "Fullscreen"}</span>`;
    }
  }

  function loadStreamIntoPlayer(serverId, options = {}) {
    const ds = state.detailState;
    if (!ds.id) return;

    const chosenServer =
      STREAM_SERVERS.find((s) => s.id === serverId) ||
      STREAM_SERVERS.find((s) => s.id === state.settings.defaultServerId) ||
      STREAM_SERVERS[0];

    ds.selectedServerId = chosenServer.id;
    ds.playerActive = true;

    const stage = $("player-stage");
    if (!stage) return;

    const streamUrl = chosenServer.buildUrl(
      ds.mediaType,
      ds.id,
      ds.seasonNumber || 1,
      ds.episodeNumber || 1
    );

    stage.innerHTML = `<iframe src="${escapeHtml(
      streamUrl
    )}" title="Stream Player" allowfullscreen allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="no-referrer"></iframe>`;

    document.querySelectorAll("#player-server-chips .server-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.serverId === chosenServer.id);
    });

    const titleEl = $("player-now-playing-label");
    if (titleEl) {
      const baseTitle = ds.item ? getTitle(ds.item) : "Stream";
      titleEl.textContent =
        ds.mediaType === "tv"
          ? `${baseTitle} · S${ds.seasonNumber} E${ds.episodeNumber} (${chosenServer.name})`
          : `${baseTitle} (${chosenServer.name})`;
    }

    if (ds.item && !options.silentRecord) {
      recordRecentWatch(
        ds.item,
        chosenServer.id,
        ds.seasonNumber || 1,
        ds.episodeNumber || 1
      );
      if (ds.mediaType === "tv") {
        renderEpisodesStrip();
      }
    }
  }

  function renderPersonalLogSection() {
    const container = $("detail-personal-log");
    if (!container || !state.detailState.item) return;
    const item = state.detailState.item;
    const mType = state.detailState.mediaType;
    const entry = getDiaryEntry(mType, item.id) || {};
    const currentRating = Number(entry.userRating || 0);
    const currentNote = entry.note || "";

    container.innerHTML = `
      <div class="personal-log-card">
        <div class="personal-log-top">
          <div>
            <div style="font-size:0.88rem;font-weight:700;color:var(--text-primary);">Your Rating &amp; Diary</div>
            <div style="font-size:0.74rem;color:var(--text-secondary);">Tap a star to rate · Saved locally</div>
          </div>
          <div class="star-rating-row" role="group" aria-label="Rate out of 5 stars">
            ${[1, 2, 3, 4, 5]
              .map(
                (starNum) =>
                  `<button type="button" class="rate-star-btn ${
                    starNum <= currentRating ? "lit" : ""
                  }" data-star="${starNum}" aria-label="Rate ${starNum} stars">${
                    starNum <= currentRating ? "★" : "☆"
                  }</button>`
              )
              .join("")}
          </div>
        </div>
        <div class="diary-note-row">
          <input id="detail-diary-note-input" class="diary-note-input" type="text" maxlength="240" placeholder="Add a personal watch note or review..." value="${escapeHtml(
            currentNote
          )}" />
          <button type="button" id="detail-save-note-btn" class="btn-pill white">Save Note</button>
        </div>
      </div>
    `;

    container.querySelectorAll(".rate-star-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const starVal = Number(btn.dataset.star || 0);
        setPersonalRating(item, starVal);
      });
    });

    const saveBtn = container.querySelector("#detail-save-note-btn");
    const noteInp = container.querySelector("#detail-diary-note-input");
    if (saveBtn && noteInp) {
      saveBtn.addEventListener("click", () => {
        saveDiaryNote(item, noteInp.value);
      });
      noteInp.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          saveDiaryNote(item, noteInp.value);
        }
      });
    }
  }

  function renderProvidersSection() {
    const section = $("detail-providers-section");
    if (!section) return;
    const provData = state.detailState.providers;
    const region = state.settings.watchRegion || "US";
    const regObj =
      provData && provData.results ? provData.results[region] : null;

    if (
      !regObj ||
      (!regObj.flatrate && !regObj.rent && !regObj.buy)
    ) {
      section.style.display = "none";
      return;
    }

    const groups = [
      { label: "Stream", list: regObj.flatrate || [] },
      { label: "Rent", list: regObj.rent || [] },
      { label: "Buy", list: regObj.buy || [] }
    ].filter((g) => g.list.length > 0);

    if (!groups.length) {
      section.style.display = "none";
      return;
    }

    section.style.display = "block";
    section.innerHTML = `
      <div class="detail-section-header">
        <h3 class="detail-section-title">Where to Watch (${escapeHtml(region)})</h3>
        ${
          regObj.link
            ? `<a class="external-link-pill" href="${escapeHtml(
                regObj.link
              )}" target="_blank" rel="noopener noreferrer">TMDB Link ${ICONS.external(
                13
              )}</a>`
            : ""
        }
      </div>
      <div class="providers-groups">
        ${groups
          .map(
            (g) => `
          <div class="provider-row">
            <span class="provider-row-label">${escapeHtml(g.label)}</span>
            <div class="provider-badge-list">
              ${g.list
                .slice(0, 8)
                .map((p) => {
                  const logo = getPosterUrl(p.logo_path, IMG_W92);
                  return `<span class="provider-chip">
                    ${
                      logo
                        ? `<img class="provider-logo" src="${escapeHtml(
                            logo
                          )}" alt="${escapeHtml(p.provider_name)}" loading="lazy" />`
                        : ""
                    }
                    <span>${escapeHtml(p.provider_name)}</span>
                  </span>`;
                })
                .join("")}
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  function renderEpisodesStrip() {
    const strip = $("episodes-strip");
    const overviewEl = $("season-overview-text");
    const markBtn = $("mark-season-watched-btn");
    if (!strip) return;

    const ds = state.detailState;
    const seasonObj = ds.seasonCache[ds.seasonNumber];

    if (ds.loadingSeason && !seasonObj) {
      strip.innerHTML = "";
      for (let i = 0; i < 4; i += 1) {
        const sk = document.createElement("div");
        sk.className = "skeleton-box";
        sk.style.cssText = "flex:0 0 226px;height:175px;";
        strip.appendChild(sk);
      }
      return;
    }

    if (!seasonObj || !Array.isArray(seasonObj.episodes) || !seasonObj.episodes.length) {
      strip.innerHTML = `<div class="empty-state" style="width:100%;"><h3>No episodes listed for Season ${ds.seasonNumber}</h3></div>`;
      return;
    }

    if (overviewEl) {
      overviewEl.textContent =
        seasonObj.overview ||
        `Season ${ds.seasonNumber} · ${seasonObj.episodes.length} episodes`;
    }

    const q = (ds.episodeFilterQuery || "").trim().toLowerCase();
    const filteredEps = q
      ? seasonObj.episodes.filter(
          (ep) =>
            String(ep.episode_number).includes(q) ||
            (ep.name || "").toLowerCase().includes(q) ||
            (ep.overview || "").toLowerCase().includes(q)
        )
      : seasonObj.episodes;

    const allInSeasonWatched = seasonObj.episodes.every((ep) =>
      isEpisodeWatched(ds.id, ds.seasonNumber, ep.episode_number)
    );
    if (markBtn) {
      markBtn.textContent = allInSeasonWatched
        ? "Unmark Season"
        : "Mark Season Watched";
      markBtn.onclick = () => {
        markSeasonWatched(
          ds.id,
          ds.seasonNumber,
          seasonObj.episodes,
          !allInSeasonWatched
        );
        renderEpisodesStrip();
      };
    }

    if (!filteredEps.length) {
      strip.innerHTML = `<div class="empty-state" style="width:100%;"><h3>No episodes match "${escapeHtml(
        q
      )}"</h3></div>`;
      return;
    }

    strip.innerHTML = "";
    filteredEps.forEach((ep) => {
      const epNum = Number(ep.episode_number);
      const isCurrent =
        Number(ds.seasonNumber) === Number(seasonObj.season_number || ds.seasonNumber) &&
        Number(ds.episodeNumber) === epNum;
      const watched = isEpisodeWatched(ds.id, ds.seasonNumber, epNum);
      const stillUrl =
        getBackdropUrl(ep.still_path, IMG_W500) ||
        getBackdropUrl(ds.item && ds.item.backdrop_path, IMG_W500);
      const epRating = Number(ep.vote_average || 0);

      const card = document.createElement("article");
      card.className = "episode-card" + (isCurrent ? " active" : "");

      card.innerHTML = `
        <div class="episode-thumb-box">
          ${
            stillUrl
              ? `<img src="${escapeHtml(stillUrl)}" alt="${escapeHtml(
                  ep.name || `Episode ${epNum}`
                )}" loading="lazy" />`
              : ""
          }
          <span class="episode-num-pill">E${epNum}</span>
          <button type="button" class="episode-watched-btn ${
            watched ? "watched" : ""
          }" title="${
        watched ? "Watched" : "Mark watched"
      }" aria-label="Toggle episode ${epNum} watched">${
        watched ? "✓" : "○"
      }</button>
          ${
            epRating > 0
              ? `<span class="episode-meta-pill">★ ${epRating.toFixed(1)}</span>`
              : ""
          }
        </div>
        <div class="episode-body">
          <div class="episode-title">${escapeHtml(
            ep.name || `Episode ${epNum}`
          )}</div>
          <div class="episode-subline">${escapeHtml(
            ep.air_date ? formatDateNice(ep.air_date) : ""
          )}${
        ep.runtime ? `${ep.air_date ? " • " : ""}${ep.runtime}m` : ""
      }</div>
          ${
            ep.overview
              ? `<div class="episode-desc">${escapeHtml(ep.overview)}</div>`
              : ""
          }
        </div>
      `;

      const wBtn = card.querySelector(".episode-watched-btn");
      if (wBtn) {
        wBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          toggleEpisodeWatched(ds.id, ds.seasonNumber, epNum);
          renderEpisodesStrip();
        });
      }

      card.addEventListener("click", () => {
        ds.episodeNumber = epNum;
        renderEpisodesStrip();
        loadStreamIntoPlayer(ds.selectedServerId);
        const playerCard = $("detail-player-card");
        if (playerCard) {
          playerCard.scrollIntoView({
            behavior: state.settings.smoothScroll ? "smooth" : "auto",
            block: "nearest"
          });
        }
      });

      strip.appendChild(card);
    });
  }

  async function loadTvSeasonEpisodes(tvId, seasonNumber) {
    const ds = state.detailState;
    const sNum = Number(seasonNumber) || 1;
    ds.seasonNumber = sNum;

    if (ds.seasonCache[sNum]) {
      renderEpisodesStrip();
      return;
    }

    ds.loadingSeason = true;
    renderEpisodesStrip();

    try {
      const data = await tmdbFetch(`/tv/${tvId}/season/${sNum}`);
      if (Number(ds.id) !== Number(tvId)) return;
      ds.seasonCache[sNum] = data;
      ds.loadingSeason = false;
      renderEpisodesStrip();
    } catch (_err) {
      if (Number(ds.id) !== Number(tvId)) return;
      ds.loadingSeason = false;
      renderEpisodesStrip();
    }
  }

  function renderDetailModalContent() {
    const container = $("detail-content");
    const ds = state.detailState;
    const item = ds.item;
    if (!container || !item) return;

    const mType = ds.mediaType;
    const title = getTitle(item);
    const year = getYear(item);
    const rating = Number(item.vote_average || 0);
    const voteCount = Number(item.vote_count || 0);
    const backdropUrl =
      getBackdropUrl(item.backdrop_path, IMG_W1280) ||
      getPosterUrl(item.poster_path, IMG_W780);
    const posterUrl = getPosterUrl(item.poster_path, IMG_W500);
    const cert = extractCertification(item, mType);
    const genres = Array.isArray(item.genres)
      ? item.genres
      : resolveGenreNames(item).map((name, idx) => ({ id: idx + 1, name }));
    const runtimeStr =
      mType === "movie"
        ? formatRuntime(item.runtime)
        : Array.isArray(item.episode_run_time) && item.episode_run_time[0]
          ? `${item.episode_run_time[0]}m / ep`
          : "";
    const fav = isFavorited(mType, item.id);
    const watch = isInWatchlist(mType, item.id);

    if ($("detail-topbar-title")) {
      $("detail-topbar-title").textContent = title;
    }
    updateDetailTopbarButtons(fav, watch);

    const officialTrailer =
      ds.videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
      ds.videos.find((v) => v.site === "YouTube");

    const nextEp = item.next_episode_to_air;

    container.innerHTML = `
      <div class="detail-hero-wrap">
        ${
          backdropUrl
            ? `<img class="detail-backdrop" src="${escapeHtml(
                backdropUrl
              )}" alt="${escapeHtml(title)}" />`
            : ""
        }
        <div class="detail-hero-scrim"></div>
      </div>

      <div class="detail-body">
        <div class="detail-head-grid">
          ${
            posterUrl
              ? `<img class="detail-poster" src="${escapeHtml(
                  posterUrl
                )}" alt="${escapeHtml(title)}" />`
              : `<div class="detail-poster poster-fallback">${ICONS.film(28)}</div>`
          }
          <div class="detail-title-col">
            <h1 class="detail-title">${escapeHtml(title)}</h1>
            ${
              item.tagline
                ? `<div class="detail-tagline">"${escapeHtml(item.tagline)}"</div>`
                : ""
            }
            <div class="detail-meta-pills">
              ${
                rating > 0
                  ? `<span class="star">★ ${rating.toFixed(1)}</span><span>(${voteCount.toLocaleString()})</span>`
                  : ""
              }
              ${year ? `<span>•</span><span>${escapeHtml(year)}</span>` : ""}
              ${runtimeStr ? `<span>•</span><span>${escapeHtml(runtimeStr)}</span>` : ""}
              ${
                mType === "tv" && item.number_of_seasons
                  ? `<span>•</span><span>${item.number_of_seasons} Season${
                      item.number_of_seasons > 1 ? "s" : ""
                    }</span>`
                  : ""
              }
              ${cert ? `<span class="cert-badge">${escapeHtml(cert)}</span>` : ""}
              ${
                item.status
                  ? `<span class="status-badge">${escapeHtml(item.status)}</span>`
                  : ""
              }
            </div>
          </div>
        </div>

        <div class="detail-quick-actions">
          <button type="button" id="detail-hero-play-btn" class="btn-primary-white">${ICONS.play(
            16
          )}<span>Play Stream</span></button>
          ${
            officialTrailer
              ? `<button type="button" id="detail-trailer-btn" class="btn-secondary-dark">${ICONS.play(
                  15
                )}<span>Trailer</span></button>`
              : ""
          }
          <button type="button" id="detail-hero-watch-btn" class="btn-secondary-dark">${
            watch ? ICONS.bookmarkFilled(15) : ICONS.bookmarkOutline(15)
          }<span>${watch ? "In Watchlist" : "Watchlist"}</span></button>
          <button type="button" id="detail-hero-fav-btn" class="btn-icon-circle ${
            fav ? "favorited" : ""
          }" aria-label="Favorite">${
            fav ? ICONS.heartFilled(18) : ICONS.heartOutline(18)
          }</button>
        </div>

        ${
          genres.length
            ? `<div class="detail-genre-row">${genres
                .map(
                  (g) =>
                    `<button type="button" class="genre-pill-btn js-detail-genre" data-gid="${escapeHtml(
                      g.id
                    )}" data-gname="${escapeHtml(g.name)}">${escapeHtml(
                      g.name
                    )}</button>`
                )
                .join("")}</div>`
            : ""
        }

        ${
          item.overview
            ? `<p class="detail-overview">${escapeHtml(item.overview)}</p>`
            : ""
        }

        ${
          nextEp && nextEp.air_date
            ? `<div class="next-air-banner">
                <div>
                  <div style="font-size:0.72rem;font-weight:800;color:var(--accent);text-transform:uppercase;">Upcoming Episode · ${escapeHtml(
                    formatDaysUntil(nextEp.air_date)
                  )}</div>
                  <div style="font-size:0.9rem;font-weight:700;color:#ffffff;margin-top:2px;">S${escapeHtml(
                    nextEp.season_number
                  )} E${escapeHtml(nextEp.episode_number)} — ${escapeHtml(
                    nextEp.name || "TBA"
                  )}</div>
                </div>
                <span class="status-badge">${escapeHtml(
                  formatDateNice(nextEp.air_date)
                )}</span>
              </div>`
            : ""
        }

        <div id="detail-personal-log"></div>

        <!-- MULTI-SERVER STREAM PLAYER CARD -->
        <div id="detail-player-card" class="player-card">
          <div class="player-header">
            <span id="player-now-playing-label" style="font-size:0.8rem;font-weight:700;color:#f3f4f6;">${escapeHtml(
              title
            )}</span>
            <div class="player-controls">
              <button type="button" id="player-reload-btn" class="btn-pill" style="min-height:32px;padding:0 11px;font-size:0.75rem;">${ICONS.refresh(
                13
              )}<span>Reload</span></button>
              <button type="button" id="player-fs-toggle-btn" class="btn-pill" style="min-height:32px;padding:0 11px;font-size:0.75rem;">${ICONS.expand(
                13
              )}<span>Fullscreen</span></button>
            </div>
          </div>
          <div id="player-stage" class="player-stage">
            ${
              backdropUrl
                ? `<img class="player-standby-bg" src="${escapeHtml(
                    backdropUrl
                  )}" alt="" />`
                : ""
            }
            <div class="player-standby">
              <div class="player-standby-inner">
                <button type="button" id="player-start-btn" class="btn-primary-white">${ICONS.play(
                  16
                )}<span>Start Stream</span></button>
                <span style="font-size:0.76rem;color:var(--text-secondary);">Select a server below if one source is slow</span>
              </div>
            </div>
          </div>
          <div id="player-server-chips" class="server-chips">
            ${STREAM_SERVERS.map(
              (srv) =>
                `<button type="button" class="server-chip ${
                  srv.id === ds.selectedServerId ? "active" : ""
                }" data-server-id="${escapeHtml(srv.id)}"><span>${escapeHtml(
                  srv.name
                )}</span><span class="platform-pill" style="padding:1px 6px;font-size:0.62rem;">${escapeHtml(
                  srv.badge
                )}</span></button>`
            ).join("")}
          </div>
        </div>

        <!-- TV / ANIME SEASONS & EPISODES BROWSER -->
        ${
          mType === "tv" &&
          Array.isArray(item.seasons) &&
          item.seasons.length > 0
            ? `<div class="detail-section" id="detail-seasons-section">
                <div class="season-toolbar">
                  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                    <h3 class="detail-section-title" style="margin:0;">Seasons &amp; Episodes</h3>
                    <select id="detail-season-select" class="settings-select" aria-label="Select Season">
                      ${item.seasons
                        .filter((s) => s.season_number >= 0)
                        .map(
                          (s) =>
                            `<option value="${s.season_number}" ${
                              Number(s.season_number) === Number(ds.seasonNumber)
                                ? "selected"
                                : ""
                            }>${escapeHtml(s.name || `Season ${s.season_number}`)} (${
                              s.episode_count || 0
                            } eps)</option>`
                        )
                        .join("")}
                    </select>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <input id="episode-filter-input" class="diary-note-input" style="max-width:170px;padding:6px 10px;font-size:0.78rem;" type="search" placeholder="Filter episode..." value="${escapeHtml(
                      ds.episodeFilterQuery || ""
                    )}" />
                    <button type="button" id="mark-season-watched-btn" class="btn-pill" style="min-height:34px;padding:0 12px;font-size:0.75rem;">Mark Season Watched</button>
                  </div>
                </div>
                <p id="season-overview-text" class="season-overview-text"></p>
                <div id="episodes-strip" class="episodes-strip"></div>
              </div>`
            : ""
        }

        <!-- WHERE TO WATCH PROVIDERS -->
        <div class="detail-section" id="detail-providers-section" style="display:none;"></div>

        <!-- CAST & KEY CREW -->
        ${
          ds.cast.length > 0 || ds.keyCrew.length > 0
            ? `<div class="detail-section">
                <h3 class="detail-section-title">Cast &amp; Crew</h3>
                ${
                  ds.keyCrew.length > 0
                    ? `<div class="crew-pills">${ds.keyCrew
                        .slice(0, 10)
                        .map(
                          (c) =>
                            `<button type="button" class="crew-chip js-open-person" data-pid="${
                              c.id
                            }"><strong>${escapeHtml(
                              c.name
                            )}</strong><span>· ${escapeHtml(
                              (c.jobs && c.jobs[0]) || c.department
                            )}</span></button>`
                        )
                        .join("")}</div>`
                    : ""
                }
                ${
                  ds.cast.length > 0
                    ? `<div class="cast-strip">${ds.cast
                        .slice(0, 18)
                        .map((actor) => {
                          const photo = getPosterUrl(actor.profile_path, IMG_W185);
                          return `<button type="button" class="cast-card js-open-person" data-pid="${
                            actor.id
                          }">
                            <div class="cast-avatar">
                              ${
                                photo
                                  ? `<img src="${escapeHtml(
                                      photo
                                    )}" alt="${escapeHtml(
                                      actor.name
                                    )}" loading="lazy" />`
                                  : `<span>${escapeHtml(
                                      (actor.name || "?").charAt(0).toUpperCase()
                                    )}</span>`
                              }
                            </div>
                            <div class="cast-name">${escapeHtml(actor.name)}</div>
                            ${
                              actor.character
                                ? `<div class="cast-character">${escapeHtml(
                                    actor.character
                                  )}</div>`
                                : ""
                            }
                          </button>`;
                        })
                        .join("")}</div>`
                    : ""
                }
              </div>`
            : ""
        }

        <!-- TRAILERS & VIDEOS -->
        ${
          ds.videos.length > 0
            ? `<div class="detail-section">
                <h3 class="detail-section-title">Trailers &amp; Videos</h3>
                <div class="videos-strip">${ds.videos
                  .slice(0, 10)
                  .map((vid) => {
                    const thumb = `https://i.ytimg.com/vi/${encodeURIComponent(
                      vid.key
                    )}/hqdefault.jpg`;
                    return `<button type="button" class="video-thumb-card js-play-video" data-vkey="${escapeHtml(
                      vid.key
                    )}" data-vname="${escapeHtml(vid.name || "Video")}">
                      <div class="video-thumb-box">
                        <img src="${escapeHtml(thumb)}" alt="${escapeHtml(
                      vid.name || "Video"
                    )}" loading="lazy" />
                        <span class="video-type-pill">${escapeHtml(
                          vid.type || "Clip"
                        )}</span>
                        <span class="video-play-badge">${ICONS.play(18)}</span>
                      </div>
                      <div class="video-thumb-caption">${escapeHtml(
                        vid.name || "Official Video"
                      )}</div>
                    </button>`;
                  })
                  .join("")}</div>
              </div>`
            : ""
        }

        <!-- BACKDROPS / MEDIA GALLERY -->
        ${
          ds.backdrops.length > 0
            ? `<div class="detail-section">
                <h3 class="detail-section-title">Media Gallery</h3>
                <div class="gallery-strip">${ds.backdrops
                  .slice(0, 12)
                  .map((bp, bIdx) => {
                    const thumb = getBackdropUrl(bp.file_path, IMG_W780);
                    return `<button type="button" class="gallery-thumb-card js-open-gallery" data-gidx="${bIdx}">
                      <img src="${escapeHtml(thumb)}" alt="${escapeHtml(
                      title
                    )} still ${bIdx + 1}" loading="lazy" />
                    </button>`;
                  })
                  .join("")}</div>
              </div>`
            : ""
        }

        <!-- FRANCHISE COLLECTION -->
        ${
          ds.collection &&
          Array.isArray(ds.collection.parts) &&
          ds.collection.parts.length > 1
            ? `<div class="detail-section">
                <h3 class="detail-section-title">${escapeHtml(
                  ds.collection.name || "Collection"
                )}</h3>
                <div class="cast-strip">${ds.collection.parts
                  .map((part) => {
                    const pUrl = getPosterUrl(part.poster_path, IMG_W185);
                    const isCurr = Number(part.id) === Number(item.id);
                    return `<article class="collection-card ${
                      isCurr ? "current" : ""
                    }" data-cid="${part.id}">
                      <div class="poster-frame">
                        ${
                          pUrl
                            ? `<img class="poster-img" src="${escapeHtml(
                                pUrl
                              )}" alt="${escapeHtml(
                                getTitle(part)
                              )}" loading="lazy" />`
                            : `<div class="poster-fallback">${escapeHtml(
                                getTitle(part)
                              )}</div>`
                        }
                      </div>
                      <div class="movie-card-title">${escapeHtml(
                        getTitle(part)
                      )}</div>
                    </article>`;
                  })
                  .join("")}</div>
              </div>`
            : ""
        }

        <!-- PRODUCTION FACTS & STUDIOS -->
        <div class="detail-section">
          <h3 class="detail-section-title">Facts &amp; Production</h3>
          <div class="facts-grid">
            <div class="fact-item">
              <span class="fact-label">Original Language</span>
              <span class="fact-value">${escapeHtml(
                getLanguageLabel(item.original_language)
              )}</span>
            </div>
            <div class="fact-item">
              <span class="fact-label">${
                mType === "tv" ? "First Air Date" : "Release Date"
              }</span>
              <span class="fact-value">${escapeHtml(
                formatDateNice(getReleaseDate(item))
              )}</span>
            </div>
            ${
              mType === "movie"
                ? `<div class="fact-item">
                    <span class="fact-label">Budget</span>
                    <span class="fact-value">${escapeHtml(
                      formatCurrency(item.budget)
                    )}</span>
                  </div>
                  <div class="fact-item">
                    <span class="fact-label">Box Office Revenue</span>
                    <span class="fact-value">${escapeHtml(
                      formatCurrency(item.revenue)
                    )}</span>
                  </div>`
                : `<div class="fact-item">
                    <span class="fact-label">Total Episodes</span>
                    <span class="fact-value">${escapeHtml(
                      String(item.number_of_episodes || "N/A")
                    )}</span>
                  </div>
                  <div class="fact-item">
                    <span class="fact-label">Networks</span>
                    <span class="fact-value">${escapeHtml(
                      Array.isArray(item.networks) && item.networks.length
                        ? item.networks.map((n) => n.name).join(", ")
                        : "N/A"
                    )}</span>
                  </div>`
            }
            <div class="fact-item">
              <span class="fact-label">Popularity Score</span>
              <span class="fact-value">${escapeHtml(
                String(Math.round(Number(item.popularity || 0)))
              )}</span>
            </div>
          </div>

          ${
            Array.isArray(item.production_companies) &&
            item.production_companies.length > 0
              ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">${item.production_companies
                  .slice(0, 6)
                  .map(
                    (comp) =>
                      `<button type="button" class="studio-chip-btn js-filter-company" data-comp-id="${
                        comp.id
                      }" data-comp-name="${escapeHtml(
                        comp.name
                      )}">${escapeHtml(comp.name)}</button>`
                  )
                  .join("")}</div>`
              : ""
          }
        </div>

        <!-- USER REVIEWS -->
        ${
          ds.reviews.length > 0
            ? `<div class="detail-section">
                <h3 class="detail-section-title">Audience Reviews</h3>
                <div class="reviews-strip">${ds.reviews
                  .slice(0, 8)
                  .map((rev) => {
                    const revRating =
                      rev.author_details && rev.author_details.rating;
                    return `<article class="review-card">
                      <div class="review-card-head">
                        <span class="review-author">${escapeHtml(
                          rev.author || "Reviewer"
                        )}</span>
                        ${
                          revRating
                            ? `<span class="review-score-pill">★ ${escapeHtml(
                                String(revRating)
                              )}/10</span>`
                            : ""
                        }
                      </div>
                      <p class="review-body">${escapeHtml(
                        rev.content || ""
                      )}</p>
                    </article>`;
                  })
                  .join("")}</div>
              </div>`
            : ""
        }

        <!-- RECOMMENDATIONS -->
        ${
          ds.recommendations.length > 0
            ? `<div class="detail-section">
                <h3 class="detail-section-title">Recommended For You</h3>
                <div class="cast-strip" id="detail-rec-strip"></div>
              </div>`
            : ""
        }

        <!-- SIMILAR TITLES -->
        ${
          ds.similar.length > 0
            ? `<div class="detail-section">
                <h3 class="detail-section-title">Similar Titles</h3>
                <div class="cast-strip" id="detail-sim-strip"></div>
              </div>`
            : ""
        }
      </div>
    `;

    renderPersonalLogSection();
    renderProvidersSection();

    if (mType === "tv") {
      loadTvSeasonEpisodes(item.id, ds.seasonNumber || 1);
    }

    const recStrip = $("detail-rec-strip");
    if (recStrip) {
      ds.recommendations.slice(0, 12).forEach((recItem) => {
        recStrip.appendChild(
          createPosterCard(recItem, { mediaType: mType })
        );
      });
    }

    const simStrip = $("detail-sim-strip");
    if (simStrip) {
      ds.similar.slice(0, 12).forEach((simItem) => {
        simStrip.appendChild(
          createPosterCard(simItem, { mediaType: mType })
        );
      });
    }

    // Wire Detail Modal Interactive Controls
    const heroPlayBtn = $("detail-hero-play-btn");
    if (heroPlayBtn) {
      heroPlayBtn.addEventListener("click", () => {
        loadStreamIntoPlayer(ds.selectedServerId);
        const pCard = $("detail-player-card");
        if (pCard) {
          pCard.scrollIntoView({
            behavior: state.settings.smoothScroll ? "smooth" : "auto",
            block: "center"
          });
        }
      });
    }

    const startStreamBtn = $("player-start-btn");
    if (startStreamBtn) {
      startStreamBtn.addEventListener("click", () => {
        loadStreamIntoPlayer(ds.selectedServerId);
      });
    }

    const reloadBtn = $("player-reload-btn");
    if (reloadBtn) {
      reloadBtn.addEventListener("click", () => {
        loadStreamIntoPlayer(ds.selectedServerId, { silentRecord: true });
        showToast("Reloaded stream");
      });
    }

    const fsBtn = $("player-fs-toggle-btn");
    if (fsBtn) {
      fsBtn.addEventListener("click", () => {
        setPlayerFullscreen(!ds.pseudoFullscreen);
      });
    }

    container.querySelectorAll("#player-server-chips .server-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        loadStreamIntoPlayer(chip.dataset.serverId);
      });
    });

    const trailerBtn = $("detail-trailer-btn");
    if (trailerBtn && officialTrailer) {
      trailerBtn.addEventListener("click", () => {
        openTrailerModal(
          officialTrailer.key,
          `${title} — ${officialTrailer.name || "Trailer"}`
        );
      });
    }

    const heroFavBtn = $("detail-hero-fav-btn");
    if (heroFavBtn) {
      heroFavBtn.addEventListener("click", () => {
        toggleFavorite(item);
      });
    }

    const heroWatchBtn = $("detail-hero-watch-btn");
    if (heroWatchBtn) {
      heroWatchBtn.addEventListener("click", () => {
        toggleWatchlist(item);
      });
    }

    container.querySelectorAll(".js-detail-genre").forEach((btn) => {
      btn.addEventListener("click", () => {
        const gid = btn.dataset.gid;
        const gname = btn.dataset.gname;
        closeDetailModal(true);
        openCatalogWithPreset(mType, {
          preset: "genre",
          title: `${gname} ${mType === "tv" ? "TV Shows" : "Movies"}`,
          genreId: gid,
          genreName: gname
        });
      });
    });

    container.querySelectorAll(".js-filter-company").forEach((btn) => {
      btn.addEventListener("click", () => {
        const compId = btn.dataset.compId;
        const compName = btn.dataset.compName;
        closeDetailModal(true);
        openCatalogWithPreset(mType, {
          preset: "company",
          title: `${compName} ${mType === "tv" ? "TV Shows" : "Movies"}`,
          companyId: compId,
          companyName: compName
        });
      });
    });

    container.querySelectorAll(".js-open-person").forEach((btn) => {
      btn.addEventListener("click", () => {
        openPersonModal(Number(btn.dataset.pid));
      });
    });

    container.querySelectorAll(".js-play-video").forEach((btn) => {
      btn.addEventListener("click", () => {
        openTrailerModal(btn.dataset.vkey, btn.dataset.vname);
      });
    });

    container.querySelectorAll(".js-open-gallery").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.gidx || 0);
        const imgs = ds.backdrops.map((b) =>
          getBackdropUrl(b.file_path, IMG_ORIG)
        );
        openLightbox(imgs, idx, `${title} — Gallery`);
      });
    });

    container.querySelectorAll(".collection-card").forEach((card) => {
      card.addEventListener("click", () => {
        const cid = Number(card.dataset.cid);
        if (cid && cid !== Number(item.id)) {
          openDetailModal(cid, { mediaType: "movie" });
        }
      });
    });

    const seasonSel = $("detail-season-select");
    if (seasonSel) {
      seasonSel.addEventListener("change", (e) => {
        loadTvSeasonEpisodes(item.id, Number(e.target.value));
      });
    }

    const epFilterInp = $("episode-filter-input");
    if (epFilterInp) {
      epFilterInp.addEventListener("input", (e) => {
        ds.episodeFilterQuery = e.target.value;
        renderEpisodesStrip();
      });
    }

    if (options.autoplay || state.settings.autoplayStream) {
      setTimeout(() => {
        if (ds.open && Number(ds.id) === Number(item.id)) {
          loadStreamIntoPlayer(ds.selectedServerId, { silentRecord: true });
        }
      }, 160);
    }
  }

  async function openDetailModal(id, options = {}, seedItem = null) {
    if (!id) return;
    const modal = $("detail-modal");
    const container = $("detail-content");
    const mType = options.mediaType || getMediaType(seedItem, "movie");

    const wasAlreadyOpen = state.detailState.open;
    state.detailState = {
      open: true,
      mediaType: mType,
      id: Number(id),
      item: seedItem || { id: Number(id), media_type: mType },
      videos: [],
      backdrops: [],
      providers: null,
      reviews: [],
      collection: null,
      cast: [],
      crew: [],
      keyCrew: [],
      crewDepartment: "all",
      recommendations: [],
      similar: [],
      selectedServerId:
        (seedItem && seedItem.serverId) ||
        state.settings.defaultServerId ||
        "vidlink",
      playerActive: false,
      pseudoFullscreen: false,
      seasonNumber: Number(options.season || (seedItem && seedItem.lastSeason) || 1),
      episodeNumber: Number(
        options.episode || (seedItem && seedItem.lastEpisode) || 1
      ),
      episodeFilterQuery: "",
      seasonCache: {},
      loadingSeason: false
    };

    if (modal) {
      modal.scrollTop = 0;
      openAnimatedModal(modal);
    }
    if (!wasAlreadyOpen) {
      pushLayerState("detail", { id: Number(id), mediaType: mType });
    }

    if (container && seedItem) {
      renderDetailModalContent();
    } else if (container) {
      container.innerHTML = `<div class="catalog-container" style="padding-top:24px;"><div class="skeleton-box" style="width:100%;height:220px;margin-bottom:16px;"></div><div class="skeleton-box" style="width:65%;height:28px;margin-bottom:10px;"></div><div class="skeleton-box" style="width:100%;height:90px;"></div></div>`;
    }

    const signal = abortRegistry.nextSignal("detail");
    try {
      const appendList =
        mType === "tv"
          ? "credits,videos,images,watch/providers,reviews,recommendations,similar,content_ratings"
          : "credits,videos,images,watch/providers,reviews,recommendations,similar,release_dates";

      const fullData = await tmdbFetch(
        `/${mType}/${Number(id)}`,
        { append_to_response: appendList },
        { signal }
      );

      if (!state.detailState.open || Number(state.detailState.id) !== Number(id)) {
        return;
      }

      fullData.media_type = mType;
      state.detailState.item = fullData;

      const { cast, crew, keyCrew } = extractCreditsSummary(fullData.credits);
      state.detailState.cast = cast;
      state.detailState.crew = crew;
      state.detailState.keyCrew = keyCrew;

      state.detailState.videos = Array.isArray(fullData.videos && fullData.videos.results)
        ? fullData.videos.results.filter((v) => v.site === "YouTube")
        : [];

      state.detailState.backdrops = Array.isArray(
        fullData.images && fullData.images.backdrops
      )
        ? fullData.images.backdrops
        : [];

      state.detailState.providers = fullData["watch/providers"] || null;

      state.detailState.reviews = Array.isArray(
        fullData.reviews && fullData.reviews.results
      )
        ? fullData.reviews.results
        : [];

      state.detailState.recommendations = Array.isArray(
        fullData.recommendations && fullData.recommendations.results
      )
        ? fullData.recommendations.results.map((r) =>
            Object.assign({}, r, { media_type: mType })
          )
        : [];

      state.detailState.similar = Array.isArray(
        fullData.similar && fullData.similar.results
      )
        ? fullData.similar.results.map((s) =>
            Object.assign({}, s, { media_type: mType })
          )
        : [];

      if (
        mType === "movie" &&
        fullData.belongs_to_collection &&
        fullData.belongs_to_collection.id
      ) {
        try {
          const colRes = await tmdbFetch(
            `/collection/${fullData.belongs_to_collection.id}`,
            {},
            { signal }
          );
          if (state.detailState.open && Number(state.detailState.id) === Number(id)) {
            state.detailState.collection = colRes;
          }
        } catch (_colErr) {
          // ignore optional collection error
        }
      }

      renderDetailModalContent();
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (!seedItem && container) {
        container.innerHTML = `<div class="empty-state" style="margin:24px;"><h3>Could not load details</h3><p>${escapeHtml(
          err.message || "Network error"
        )}</p></div>`;
      }
    }
  }

  function closeDetailModal(skipHistory = false) {
    if (!skipHistory) {
      popLayerOrClose((s) => closeDetailModal(true));
      return;
    }
    abortRegistry.cancel("detail");
    setPlayerFullscreen(false);
    const stage = $("player-stage");
    if (stage) {
      const iframe = stage.querySelector("iframe");
      if (iframe) iframe.src = "about:blank";
    }
    state.detailState.open = false;
    state.detailState.playerActive = false;
    closeAnimatedModal($("detail-modal"));
    syncScrollFab();
  }

  /* PERSON FILMOGRAPHY MODAL */
  function renderPersonModalContent() {
    const container = $("person-detail-content");
    const ps = state.personState;
    const person = ps.person;
    if (!container || !person) return;

    if ($("person-topbar-name")) {
      $("person-topbar-name").textContent = person.name || "Person";
    }

    const portrait = getPosterUrl(person.profile_path, IMG_W342);
    const ageStr = formatAge(person.birthday, person.deathday);
    const bioText = person.biography || "Biography unavailable.";
    const showExpandBio = bioText.length > 360;

    let credits = ps.credits.slice();
    if (ps.filterMode === "movie") {
      credits = credits.filter((c) => getMediaType(c, "movie") === "movie");
    } else if (ps.filterMode === "tv") {
      credits = credits.filter((c) => getMediaType(c, "tv") === "tv");
    }

    credits.sort((a, b) => {
      if (ps.sortBy === "release.desc") {
        return getReleaseDate(b).localeCompare(getReleaseDate(a));
      }
      if (ps.sortBy === "rating.desc") {
        return Number(b.vote_average || 0) - Number(a.vote_average || 0);
      }
      return Number(b.popularity || 0) - Number(a.popularity || 0);
    });

    container.innerHTML = `
      <div class="person-header-card">
        ${
          portrait
            ? `<img class="person-portrait" src="${escapeHtml(
                portrait
              )}" alt="${escapeHtml(person.name)}" />`
            : `<div class="person-portrait poster-fallback">${escapeHtml(
                (person.name || "?").charAt(0).toUpperCase()
              )}</div>`
        }
        <div style="flex:1;min-width:0;">
          <h1 style="margin:0;font-size:1.4rem;font-weight:800;">${escapeHtml(
            person.name
          )}</h1>
          <div class="person-meta-grid">
            ${
              person.known_for_department
                ? `<span>Role: <strong>${escapeHtml(
                    person.known_for_department
                  )}</strong></span>`
                : ""
            }
            ${
              person.birthday
                ? `<span>Born: <strong>${escapeHtml(
                    formatDateNice(person.birthday)
                  )}${ageStr ? ` (${escapeHtml(ageStr)})` : ""}</strong></span>`
                : ""
            }
            ${
              person.place_of_birth
                ? `<span>From: <strong>${escapeHtml(
                    person.place_of_birth
                  )}</strong></span>`
                : ""
            }
          </div>
          <p class="person-bio">${escapeHtml(
            !showExpandBio || ps.bioExpanded
              ? bioText
              : bioText.slice(0, 360) + "…"
          )}</p>
          ${
            showExpandBio
              ? `<button type="button" id="person-bio-toggle" class="chip-pill" style="margin-top:8px;">${
                  ps.bioExpanded ? "Show Less" : "Read Full Bio"
                }</button>`
              : ""
          }
        </div>
      </div>

      <div class="detail-section">
        <div class="detail-section-header" style="flex-wrap:wrap;">
          <h3 class="detail-section-title">Known For (${credits.length})</h3>
          <div class="chips-wrap">
            <button type="button" class="chip-pill ${
              ps.filterMode === "all" ? "active" : ""
            }" data-pfilter="all">All</button>
            <button type="button" class="chip-pill ${
              ps.filterMode === "movie" ? "active" : ""
            }" data-pfilter="movie">Movies</button>
            <button type="button" class="chip-pill ${
              ps.filterMode === "tv" ? "active" : ""
            }" data-pfilter="tv">TV Shows</button>
            <select id="person-credit-sort" class="settings-select" style="padding:5px 10px;font-size:0.76rem;" aria-label="Sort credits">
              <option value="popularity.desc" ${
                ps.sortBy === "popularity.desc" ? "selected" : ""
              }>Most Popular</option>
              <option value="release.desc" ${
                ps.sortBy === "release.desc" ? "selected" : ""
              }>Newest</option>
              <option value="rating.desc" ${
                ps.sortBy === "rating.desc" ? "selected" : ""
              }>Highest Rated</option>
            </select>
          </div>
        </div>
        <div id="person-credits-grid" class="poster-grid"></div>
      </div>
    `;

    const bioBtn = $("person-bio-toggle");
    if (bioBtn) {
      bioBtn.addEventListener("click", () => {
        ps.bioExpanded = !ps.bioExpanded;
        renderPersonModalContent();
      });
    }

    container.querySelectorAll("[data-pfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ps.filterMode = btn.dataset.pfilter;
        renderPersonModalContent();
      });
    });

    const sortSel = $("person-credit-sort");
    if (sortSel) {
      sortSel.addEventListener("change", (e) => {
        ps.sortBy = e.target.value;
        renderPersonModalContent();
      });
    }

    const cGrid = $("person-credits-grid");
    if (cGrid) {
      if (!credits.length) {
        cGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No credits in this category</h3></div>`;
      } else {
        credits.slice(0, 48).forEach((item) => {
          cGrid.appendChild(
            createPosterCard(item, { mediaType: getMediaType(item, "movie") })
          );
        });
      }
    }
  }

  async function openPersonModal(personId) {
    if (!personId) return;
    const modal = $("person-detail-modal");
    const container = $("person-detail-content");

    state.personState = {
      open: true,
      id: Number(personId),
      person: null,
      credits: [],
      filterMode: "all",
      sortBy: "popularity.desc",
      bioExpanded: false
    };

    if (modal) {
      modal.scrollTop = 0;
      openAnimatedModal(modal);
    }
    pushLayerState("person", { id: Number(personId) });

    if (container) {
      container.innerHTML = `<div class="skeleton-box" style="width:100%;height:190px;margin-bottom:18px;"></div><div class="poster-grid"><div class="skeleton-box" style="aspect-ratio:2/3;"></div><div class="skeleton-box" style="aspect-ratio:2/3;"></div><div class="skeleton-box" style="aspect-ratio:2/3;"></div></div>`;
    }

    const signal = abortRegistry.nextSignal("person");
    try {
      const data = await tmdbFetch(
        `/person/${Number(personId)}`,
        { append_to_response: "combined_credits" },
        { signal }
      );
      if (!state.personState.open || Number(state.personState.id) !== Number(personId)) {
        return;
      }

      state.personState.person = data;
      const comb = data.combined_credits || {};
      const castList = Array.isArray(comb.cast) ? comb.cast : [];
      const crewList = Array.isArray(comb.crew) ? comb.crew : [];
      const dedup = new Map();

      [...castList, ...crewList].forEach((entry) => {
        const mType = getMediaType(entry, "movie");
        if (mType !== "movie" && mType !== "tv") return;
        const key = mediaKey(mType, entry.id);
        if (!dedup.has(key)) {
          dedup.set(key, Object.assign({}, entry, { media_type: mType }));
        }
      });

      state.personState.credits = Array.from(dedup.values());
      renderPersonModalContent();
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (container) {
        container.innerHTML = `<div class="empty-state"><h3>Could not load person profile</h3><p>${escapeHtml(
          err.message || "Network error"
        )}</p></div>`;
      }
    }
  }

  function closePersonModal(skipHistory = false) {
    if (!skipHistory) {
      popLayerOrClose((s) => closePersonModal(true));
      return;
    }
    abortRegistry.cancel("person");
    state.personState.open = false;
    closeAnimatedModal($("person-detail-modal"));
    syncScrollFab();
  }

  /* ======================================================================
     14. CONTEXT ACTION SHEET, TRAILER PLAYER, LIGHTBOX & SHORTCUTS
     ====================================================================== */
  function openContextSheet(rawItem, mediaType) {
    const mType = getMediaType(rawItem, mediaType);
    const id = Number(rawItem.id);
    const title = getTitle(rawItem);
    const year = getYear(rawItem);
    const posterUrl = getPosterUrl(rawItem.poster_path, IMG_W185);
    const fav = isFavorited(mType, id);
    const watch = isInWatchlist(mType, id);
    const isRecent = state.recent.some(
      (r) => mediaKey(getMediaType(r), r.id) === mediaKey(mType, id)
    );

    state.contextItem = Object.assign({}, rawItem, { media_type: mType });

    const header = $("context-sheet-header");
    if (header) {
      header.innerHTML = `
        ${
          posterUrl
            ? `<img src="${escapeHtml(
                posterUrl
              )}" alt="${escapeHtml(
                title
              )}" style="width:46px;height:69px;border-radius:8px;object-fit:cover;flex-shrink:0;" />`
            : ""
        }
        <div style="min-width:0;">
          <div style="font-size:0.96rem;font-weight:700;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(
            title
          )}</div>
          <div style="font-size:0.76rem;color:var(--text-secondary);margin-top:2px;">${
            mType === "tv" ? "TV Show" : "Movie"
          }${year ? ` • ${escapeHtml(year)}` : ""}</div>
        </div>
      `;
    }

    const actionsWrap = $("context-sheet-actions");
    if (actionsWrap) {
      actionsWrap.innerHTML = "";

      const addAction = (iconHtml, label, onClick, isDanger = false) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "context-action-btn" + (isDanger ? " danger" : "");
        btn.innerHTML = `${iconHtml}<span>${escapeHtml(label)}</span>`;
        btn.addEventListener("click", () => {
          closeContextSheet(true);
          onClick();
        });
        actionsWrap.appendChild(btn);
      };

      addAction(ICONS.play(17), "Watch Stream Now", () => {
        openDetailModal(id, { mediaType: mType, autoplay: true }, rawItem);
      });

      addAction(ICONS.info(17), "Open Full Details", () => {
        openDetailModal(id, { mediaType: mType }, rawItem);
      });

      addAction(
        fav ? ICONS.heartFilled(17) : ICONS.heartOutline(17),
        fav ? "Remove from Favorites" : "Add to Favorites",
        () => toggleFavorite(state.contextItem)
      );

      addAction(
        watch ? ICONS.bookmarkFilled(17) : ICONS.bookmarkOutline(17),
        watch ? "Remove from Watchlist" : "Add to Watchlist",
        () => toggleWatchlist(state.contextItem)
      );

      if (isRecent) {
        addAction(
          ICONS.trash(16),
          "Remove from Recently Watched",
          () => {
            state.recent = state.recent.filter(
              (r) => mediaKey(getMediaType(r), r.id) !== mediaKey(mType, id)
            );
            persistRecent();
            if (state.homeLoaded) renderHomeRails();
            showToast("Removed from Recently Watched");
          },
          true
        );
      }
    }

    openAnimatedSheet($("context-sheet-backdrop"));
    pushLayerState("contextSheet");
  }

  function closeContextSheet(skipHistory = false) {
    if (!skipHistory) {
      popLayerOrClose((s) => closeContextSheet(true));
      return;
    }
    closeAnimatedSheet($("context-sheet-backdrop"));
  }

  function openTrailerModal(youtubeKey, titleText = "Trailer") {
    if (!youtubeKey) return;
    const modal = $("trailer-modal");
    const stage = $("trailer-stage");
    const titleEl = $("trailer-modal-title");
    if (titleEl) titleEl.textContent = titleText;
    if (stage) {
      stage.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(
        youtubeKey
      )}?autoplay=1&rel=0" title="${escapeHtml(
        titleText
      )}" allowfullscreen allow="autoplay; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
    }
    openAnimatedModal(modal);
    pushLayerState("trailer");
  }

  function closeTrailerModal(skipHistory = false) {
    if (!skipHistory) {
      popLayerOrClose((s) => closeTrailerModal(true));
      return;
    }
    const stage = $("trailer-stage");
    if (stage) stage.innerHTML = "";
    closeAnimatedModal($("trailer-modal"));
  }

  function renderLightboxImage() {
    const lb = state.lightboxState;
    const img = $("lightbox-img");
    const counter = $("lightbox-counter");
    const titleEl = $("lightbox-modal-title");
    const prevBtn = $("lightbox-prev-btn");
    const nextBtn = $("lightbox-next-btn");

    if (!lb.images.length) return;
    lb.index = ((lb.index % lb.images.length) + lb.images.length) % lb.images.length;

    if (img) {
      img.src = lb.images[lb.index];
      img.alt = `${lb.title || "Media"} (${lb.index + 1} of ${lb.images.length})`;
    }
    if (counter) {
      counter.textContent = `${lb.index + 1} / ${lb.images.length}`;
    }
    if (titleEl) {
      titleEl.textContent = lb.title || "Artwork";
    }
    const showNav = lb.images.length > 1;
    if (prevBtn) prevBtn.style.display = showNav ? "inline-flex" : "none";
    if (nextBtn) nextBtn.style.display = showNav ? "inline-flex" : "none";
  }

  function openLightbox(imagesList, startIndex = 0, titleText = "Artwork") {
    const validImgs = (imagesList || []).filter(Boolean);
    if (!validImgs.length) return;
    state.lightboxState = {
      open: true,
      images: validImgs,
      index: Number(startIndex) || 0,
      title: titleText
    };
    renderLightboxImage();
    openAnimatedModal($("lightbox-modal"));
    pushLayerState("lightbox");
  }

  function closeLightbox(skipHistory = false) {
    if (!skipHistory) {
      popLayerOrClose((s) => closeLightbox(true));
      return;
    }
    state.lightboxState.open = false;
    closeAnimatedModal($("lightbox-modal"));
  }

  function openShortcutsModal() {
    openAnimatedModal($("shortcuts-modal"));
    pushLayerState("shortcuts");
  }

  function closeShortcutsModal(skipHistory = false) {
    if (!skipHistory) {
      popLayerOrClose((s) => closeShortcutsModal(true));
      return;
    }
    closeAnimatedModal($("shortcuts-modal"));
  }

  /* ======================================================================
     15. GLOBAL EVENT BINDING, KEYBOARD SHORTCUTS & INITIALIZATION
     ====================================================================== */
  function isTypingInInput(ev) {
    const target = ev.target;
    if (!target) return false;
    const tag = (target.tagName || "").toLowerCase();
    return (
      tag === "input" ||
      tag === "textarea" ||
      tag === "select" ||
      target.isContentEditable
    );
  }

  function bindGlobalEvents() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        if (tab) switchTab(tab);
      });
    });

    document.querySelectorAll(".js-open-search").forEach((btn) => {
      btn.addEventListener("click", () => switchTab("search"));
    });

    if ($("home-profile-btn")) {
      $("home-profile-btn").addEventListener("click", () => {
        switchTab("settings");
        setTimeout(() => {
          const sec = $("settings-profile-section");
          if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
          const inp = $("setting-profile-name");
          if (inp) inp.focus();
        }, 120);
      });
    }

    if ($("home-shortcuts-btn")) {
      $("home-shortcuts-btn").addEventListener("click", openShortcutsModal);
    }

    if ($("hero-prev-btn")) {
      $("hero-prev-btn").addEventListener("click", () =>
        goToHeroSlide(state.heroIndex - 1, true)
      );
    }
    if ($("hero-next-btn")) {
      $("hero-next-btn").addEventListener("click", () =>
        goToHeroSlide(state.heroIndex + 1, true)
      );
    }

    const heroEl = $("hero-carousel");
    if (heroEl) {
      let heroStartX = 0;
      let heroStartY = 0;
      heroEl.addEventListener(
        "touchstart",
        (e) => {
          if (!e.touches || e.touches.length !== 1) return;
          heroStartX = e.touches[0].clientX;
          heroStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      heroEl.addEventListener(
        "touchend",
        (e) => {
          if (!e.changedTouches || e.changedTouches.length !== 1) return;
          const dx = e.changedTouches[0].clientX - heroStartX;
          const dy = e.changedTouches[0].clientY - heroStartY;
          if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            if (dx < 0) goToHeroSlide(state.heroIndex + 1, true);
            else goToHeroSlide(state.heroIndex - 1, true);
          }
        },
        { passive: true }
      );
    }

    if ($("movies-sort-btn")) {
      $("movies-sort-btn").addEventListener("click", () =>
        cycleCatalogSort("movie")
      );
    }
    if ($("movies-filter-btn")) {
      $("movies-filter-btn").addEventListener("click", () =>
        openFilterSheet("movie")
      );
    }
    if ($("movies-load-more-btn")) {
      $("movies-load-more-btn").addEventListener("click", () =>
        fetchCatalogPage("movie", { reset: false })
      );
    }

    if ($("tv-sort-btn")) {
      $("tv-sort-btn").addEventListener("click", () => cycleCatalogSort("tv"));
    }
    if ($("tv-filter-btn")) {
      $("tv-filter-btn").addEventListener("click", () => openFilterSheet("tv"));
    }
    if ($("tv-load-more-btn")) {
      $("tv-load-more-btn").addEventListener("click", () =>
        fetchCatalogPage("tv", { reset: false })
      );
    }

    if ($("favorites-sort-btn")) {
      $("favorites-sort-btn").addEventListener("click", cycleLibrarySort);
    }
    if ($("favorites-filter-btn")) {
      $("favorites-filter-btn").addEventListener("click", () =>
        openFilterSheet("favorites")
      );
    }

    if ($("search-back-btn")) {
      $("search-back-btn").addEventListener("click", () => {
        switchTab(state.previousTab || "home");
      });
    }

    const searchInp = $("search-input");
    const clearSearchBtn = $("search-clear-btn");
    const debouncedSearch = debounce((val) => {
      runSearchQuery(val, { reset: true });
    }, 340);

    if (searchInp) {
      searchInp.addEventListener("input", (e) => {
        const val = e.target.value;
        state.searchState.query = val;
        if (clearSearchBtn) {
          clearSearchBtn.style.display = val.trim().length > 0 ? "inline-flex" : "none";
        }
        debouncedSearch(val);
      });

      searchInp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const val = searchInp.value.trim();
          if (val.length >= 2) {
            addSearchHistory(val);
            renderSearchSuggestions();
            runSearchQuery(val, { reset: true });
          }
        }
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", () => {
        if (searchInp) {
          searchInp.value = "";
          searchInp.focus();
        }
        clearSearchBtn.style.display = "none";
        state.searchState.query = "";
        state.searchState.results = [];
        state.searchState.people = [];
        renderSearchResults();
      });
    }

    if ($("voice-search-btn")) {
      $("voice-search-btn").addEventListener("click", startVoiceSearch);
    }

    const globalToggle = $("global-search-toggle");
    if (globalToggle) {
      globalToggle.addEventListener("click", () => {
        const nextVal = !state.searchState.globalSearch;
        state.searchState.globalSearch = nextVal;
        globalToggle.setAttribute("aria-checked", nextVal ? "true" : "false");
        const desc = $("global-search-desc");
        if (desc) {
          desc.textContent = nextVal
            ? "Search across all movies, TV shows & actors"
            : "Scope to current catalog context";
        }
        if (searchInp && searchInp.value.trim().length >= 2) {
          runSearchQuery(searchInp.value.trim(), { reset: true });
        }
      });
    }

    if ($("clear-recent-searches-inline")) {
      $("clear-recent-searches-inline").addEventListener("click", () => {
        state.recentSearches = [];
        persistSearches();
        renderSearchSuggestions();
        showToast("Recent searches cleared");
      });
    }

    if ($("search-sort-btn")) {
      $("search-sort-btn").addEventListener("click", () => {
        state.searchState.sortDesc = !state.searchState.sortDesc;
        renderSearchResults();
        showToast(
          state.searchState.sortDesc
            ? "Sorted by relevance"
            : "Sorted in reverse order"
        );
      });
    }

    if ($("search-load-more-btn")) {
      $("search-load-more-btn").addEventListener("click", () => {
        if (searchInp && searchInp.value.trim().length >= 2) {
          runSearchQuery(searchInp.value.trim(), { reset: false });
        }
      });
    }

    const genreTargetWrap = $("search-genre-target");
    if (genreTargetWrap) {
      genreTargetWrap.querySelectorAll(".segmented-mini-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.searchState.genreTarget = btn.dataset.target || "movie";
          genreTargetWrap.querySelectorAll(".segmented-mini-btn").forEach((b) => {
            b.classList.toggle("active", b === btn);
          });
          renderGenreTiles();
        });
      });
    }

    if ($("detail-back-btn")) {
      $("detail-back-btn").addEventListener("click", () => closeDetailModal());
    }
    if ($("detail-fav-btn")) {
      $("detail-fav-btn").addEventListener("click", () => {
        if (state.detailState.item) toggleFavorite(state.detailState.item);
      });
    }
    if ($("detail-watchlist-btn")) {
      $("detail-watchlist-btn").addEventListener("click", () => {
        if (state.detailState.item) toggleWatchlist(state.detailState.item);
      });
    }
    if ($("detail-share-btn")) {
      $("detail-share-btn").addEventListener("click", async () => {
        const it = state.detailState.item;
        if (!it) return;
        const shareTitle = getTitle(it);
        const shareUrl = window.location.href;
        try {
          if (navigator.share) {
            await navigator.share({
              title: `${shareTitle} — CineVault`,
              text: `Check out "${shareTitle}" on CineVault`,
              url: shareUrl
            });
          } else if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(`${shareTitle} — ${shareUrl}`);
            showToast("Link copied to clipboard");
          } else {
            showToast(shareTitle);
          }
        } catch (_err) {
          // user cancelled share sheet
        }
      });
    }

    if ($("person-back-btn")) {
      $("person-back-btn").addEventListener("click", () => closePersonModal());
    }

    if ($("filter-close-btn")) {
      $("filter-close-btn").addEventListener("click", () => closeFilterSheet());
    }
    if ($("filter-reset-btn")) {
      $("filter-reset-btn").addEventListener("click", resetFilterSheetValues);
    }
    if ($("filter-apply-btn")) {
      $("filter-apply-btn").addEventListener("click", applyFilterSheetValues);
    }
    if ($("filter-sheet-backdrop")) {
      $("filter-sheet-backdrop").addEventListener("click", (e) => {
        if (e.target === $("filter-sheet-backdrop")) closeFilterSheet();
      });
    }

    if ($("context-sheet-backdrop")) {
      $("context-sheet-backdrop").addEventListener("click", (e) => {
        if (e.target === $("context-sheet-backdrop")) closeContextSheet();
      });
    }

    if ($("trailer-close-btn")) {
      $("trailer-close-btn").addEventListener("click", () => closeTrailerModal());
    }
    if ($("trailer-modal")) {
      $("trailer-modal").addEventListener("click", (e) => {
        if (e.target === $("trailer-modal")) closeTrailerModal();
      });
    }

    if ($("lightbox-close-btn")) {
      $("lightbox-close-btn").addEventListener("click", () => closeLightbox());
    }
    if ($("lightbox-prev-btn")) {
      $("lightbox-prev-btn").addEventListener("click", () => {
        state.lightboxState.index -= 1;
        renderLightboxImage();
      });
    }
    if ($("lightbox-next-btn")) {
      $("lightbox-next-btn").addEventListener("click", () => {
        state.lightboxState.index += 1;
        renderLightboxImage();
      });
    }
    if ($("lightbox-modal")) {
      $("lightbox-modal").addEventListener("click", (e) => {
        if (e.target === $("lightbox-modal")) closeLightbox();
      });
    }

    if ($("shortcuts-close-btn")) {
      $("shortcuts-close-btn").addEventListener("click", () =>
        closeShortcutsModal()
      );
    }
    if ($("shortcuts-modal")) {
      $("shortcuts-modal").addEventListener("click", (e) => {
        if (e.target === $("shortcuts-modal")) closeShortcutsModal();
      });
    }

    if ($("scroll-top-btn")) {
      $("scroll-top-btn").addEventListener("click", () => {
        window.scrollTo({
          top: 0,
          behavior: state.settings.smoothScroll ? "smooth" : "auto"
        });
      });
    }

    window.addEventListener("scroll", handleWindowScroll, { passive: true });
    window.addEventListener("online", () => {
      state.isOnline = true;
      syncOfflinePill();
      showToast("Back online");
    });
    window.addEventListener("offline", () => {
      state.isOnline = false;
      syncOfflinePill();
      showToast("You are offline");
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        if (dismissTopLayer(false)) {
          ev.preventDefault();
        }
        return;
      }

      if (isTypingInInput(ev)) return;

      if (ev.key === "/") {
        ev.preventDefault();
        switchTab("search");
      } else if (ev.key === "?") {
        ev.preventDefault();
        openShortcutsModal();
      } else if (
        (ev.key === "f" || ev.key === "F") &&
        state.detailState.open
      ) {
        ev.preventDefault();
        setPlayerFullscreen(!state.detailState.pseudoFullscreen);
      } else if (
        ev.key === "ArrowLeft" &&
        state.activeTab === "home" &&
        !state.detailState.open
      ) {
        goToHeroSlide(state.heroIndex - 1, true);
      } else if (
        ev.key === "ArrowRight" &&
        state.activeTab === "home" &&
        !state.detailState.open
      ) {
        goToHeroSlide(state.heroIndex + 1, true);
      } else if (
        !state.detailState.open &&
        !state.personState.open &&
        !$("filter-sheet-backdrop").classList.contains("open")
      ) {
        const tabMap = {
          "1": "home",
          "2": "movies",
          "3": "tv",
          "4": "favorites",
          "5": "settings"
        };
        if (tabMap[ev.key]) {
          ev.preventDefault();
          switchTab(tabMap[ev.key]);
        }
      }
    });
  }

  function initApp() {
    initBackStack();
    applySettingsToDom();
    syncLibraryBadges();
    syncOfflinePill();
    bindGlobalEvents();
    bindSettingsEvents();
    initPullToRefresh();
    loadHomeData(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp, { once: true });
  } else {
    initApp();
  }
})();
