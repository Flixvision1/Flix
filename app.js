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
        summary.progressPct = mType === "tv" ? Math.min(92, 22 + episodeNum * 7) : 45;

        if (existingIdx >= 0) {
          state.recent.splice(existingIdx, 1);
        }
        state.recent.unshift(summary);
        if (state.recent.length > 30) {
          state.recent = state.recent.slice(0, 30);
        }
        persistRecent();
        if (state.homeLoaded && state.settings.showRecentRail) {
          renderRecentlyWatchedRail();
        }
      }

      function removeRecentWatch(mediaType, id) {
        const key = mediaKey(mediaType, id);
        state.recent = state.recent.filter(
          (entry) => mediaKey(getMediaType(entry), entry.id) !== key
        );
        persistRecent();
        if (state.homeLoaded) {
          renderRecentlyWatchedRail();
        }
        showToast("Removed from Recently Watched");
      }

      function syncLibraryBadges() {
        const favCount = state.favorites.length;
        const badge = $("nav-fav-badge");
        if (badge) {
          badge.textContent = favCount > 99 ? "99+" : String(favCount);
          badge.classList.toggle("visible", favCount > 0);
        }
        const statRecent = $("stat-recent-count");
        const statFav = $("stat-fav-count");
        const statDiary = $("stat-diary-count");
        const statSearch = $("stat-search-count");
        if (statRecent) statRecent.textContent = `${state.recent.length} items`;
        if (statFav) {
          statFav.textContent = `${state.favorites.length} favs · ${state.watchlist.length} watchlist`;
        }
        if (statDiary) {
          const diaryCount = Object.keys(state.diary).length;
          const showEpCount = Object.values(state.episodesProgress).reduce(
            (sum, map) => sum + Object.keys(map || {}).length,
            0
          );
          statDiary.textContent = `${diaryCount} logged · ${showEpCount} eps`;
        }
        if (statSearch) statSearch.textContent = `${state.recentSearches.length} queries`;
      }

      function refreshVisibleFavoriteUI(mediaType, id) {
        const selector = `.poster-heart-btn[data-type="${mediaType}"][data-id="${id}"]`;
        const favorited = isFavorited(mediaType, id);
        document.querySelectorAll(selector).forEach((btn) => {
          btn.classList.toggle("favorited", favorited);
          btn.innerHTML = favorited ? ICONS.heartFilled(14) : ICONS.heartOutline(14);
          btn.setAttribute("aria-pressed", String(favorited));
        });

        if (
          state.detailState.open &&
          state.detailState.mediaType === mediaType &&
          Number(state.detailState.id) === Number(id)
        ) {
          syncDetailHeaderButtons();
          syncDetailInlineActionButtons();
        }

        if (state.heroSlides.length) {
          syncHeroSlideButtons();
        }

        if (state.activeTab === "favorites") {
          renderFavoritesView();
        }
      }

      function syncDetailInlineActionButtons() {
        const ds = state.detailState;
        if (!ds.item) return;
        const fav = isFavorited(ds.mediaType, ds.id);
        const inWl = isInWatchlist(ds.mediaType, ds.id);
        const favBtn = document.querySelector(".js-detail-toggle-fav");
        const wlBtn = document.querySelector(".js-detail-toggle-wl");
        if (favBtn) {
          favBtn.innerHTML = `${fav ? ICONS.heartFilled(15) : ICONS.heartOutline(15)}<span>${
            fav ? "Favorited" : "Favorite"
          }</span>`;
        }
        if (wlBtn) {
          wlBtn.innerHTML = `${
            inWl ? ICONS.bookmarkFilled(15) : ICONS.bookmarkOutline(15)
          }<span>${inWl ? "In Watchlist" : "Watchlist"}</span>`;
        }
      }

      function buildBackupPayload() {
        return {
          app: "CineVault",
          schemaVersion: 4,
          exportedAt: new Date().toISOString(),
          settings: state.settings,
          favorites: state.favorites,
          watchlist: state.watchlist,
          recent: state.recent,
          diary: state.diary,
          episodesProgress: state.episodesProgress,
          recentSearches: state.recentSearches
        };
      }

      function restoreBackupPayload(payload) {
        if (!payload || typeof payload !== "object") {
          throw new Error("Invalid backup file format.");
        }
        if (payload.settings && typeof payload.settings === "object" && !Array.isArray(payload.settings)) {
          state.settings = Object.assign({}, DEFAULT_SETTINGS, payload.settings);
          safeStorageSet(STORAGE_KEYS.settings, state.settings);
        }
        if (Array.isArray(payload.favorites)) {
          state.favorites = payload.favorites;
          persistFavorites();
        }
        if (Array.isArray(payload.watchlist)) {
          state.watchlist = payload.watchlist;
          persistWatchlist();
        }
        if (Array.isArray(payload.recent)) {
          state.recent = payload.recent;
          persistRecent();
        }
        if (payload.diary && typeof payload.diary === "object" && !Array.isArray(payload.diary)) {
          state.diary = payload.diary;
          persistDiary();
        }
        if (
          payload.episodesProgress &&
          typeof payload.episodesProgress === "object" &&
          !Array.isArray(payload.episodesProgress)
        ) {
          state.episodesProgress = payload.episodesProgress;
          persistEpisodesProgress();
        }
        if (Array.isArray(payload.recentSearches)) {
          state.recentSearches = payload.recentSearches;
          persistSearches();
        }
        applySettingsToDOM();
        renderSettingsControls();
        if (state.homeLoaded) {
          renderHomeRailsFromState();
        }
        if (state.activeTab === "favorites") {
          renderFavoritesView();
        }
        showToast("Backup restored successfully");
      }

      /* ======================================================================
         6. REUSABLE CARD, RAIL & SKELETON RENDERERS
         ====================================================================== */
      function renderPosterCard(item, options = {}) {
        const mType = getMediaType(item, options.fallbackType || "movie");
        const id = Number(item.id);
        const title = getTitle(item);
        const year = getYear(item);
        const score = Number(item.vote_average || 0);
        const posterUrl = getPosterUrl(item.poster_path, IMG_W342);
        const fav = isFavorited(mType, id);
        const diary = getDiaryEntry(mType, id);
        const userStars = diary && diary.userRating ? diary.userRating : 0;
        const genres = resolveGenreNames(item).slice(0, 2).join(" · ");
        const overview = item.overview
          ? escapeHtml(item.overview)
          : "Tap to inspect cast, trailers & streams.";

        const serverBadge =
          options.showServerBadge && item.serverName
            ? `<div class="poster-server-badge">${escapeHtml(
                item.lastSeason && item.lastEpisode
                  ? `S${item.lastSeason}E${item.lastEpisode} · ${item.serverName}`
                  : item.serverName
              )}</div>`
            : "";

        const progressHtml =
          options.showProgress && item.progressPct
            ? `<div class="poster-progress-bar"><div class="poster-progress-fill" style="width:${Math.min(
                100,
                Math.max(10, Number(item.progressPct))
              )}%;"></div></div>`
            : "";

        const mediaBadge = options.showMediaBadge
          ? `<span class="poster-media-badge">${mType === "tv" ? "TV" : "Film"}</span>`
          : "";

        const userStarBadge =
          userStars > 0
            ? `<span class="poster-user-stars" title="Your rating">★ ${userStars}</span>`
            : "";

        const posterHtml = posterUrl
          ? `<img class="poster-img" src="${escapeHtml(posterUrl)}" alt="${escapeHtml(title)}" loading="lazy" decoding="async" />`
          : `<div class="poster-fallback"><span>${escapeHtml(title)}</span></div>`;

        return `
          <article class="movie-card js-media-card" data-type="${mType}" data-id="${id}" tabindex="0" role="button" aria-label="${escapeHtml(
          title
        )}">
            <div class="poster-frame">
              ${posterHtml}
              ${score > 0 ? `<span class="poster-rating-badge">★ ${score.toFixed(1)}</span>` : ""}
              ${year ? `<span class="poster-year-badge">${escapeHtml(year)}</span>` : ""}
              ${mediaBadge}
              ${userStarBadge}
              ${serverBadge}
              ${progressHtml}
              <button type="button" class="poster-menu-dot js-context-trigger" data-type="${mType}" data-id="${id}" aria-label="Quick actions for ${escapeHtml(
          title
        )}" title="Quick Actions">
                ${ICONS.dots(13)}
              </button>
              <button type="button" class="poster-heart-btn ${fav ? "favorited" : ""} js-quick-heart" data-type="${mType}" data-id="${id}" aria-label="Favorite ${escapeHtml(
          title
        )}" aria-pressed="${fav}">
                ${fav ? ICONS.heartFilled(14) : ICONS.heartOutline(14)}
              </button>
            </div>
            <div class="movie-card-info">
              <div class="movie-card-title">${escapeHtml(title)}</div>
              <div class="single-card-meta">
                ${score > 0 ? `★ ${score.toFixed(1)}` : "NR"}${year ? ` · ${escapeHtml(year)}` : ""}${
          genres ? ` · ${escapeHtml(genres)}` : ""
        }<br />
                <span>${overview}</span>
              </div>
            </div>
          </article>
        `;
      }

      function renderTop10Card(item, rank, fallbackType = "movie") {
        const mType = getMediaType(item, fallbackType);
        const id = Number(item.id);
        const title = getTitle(item);
        const year = getYear(item);
        const score = Number(item.vote_average || 0);
        const posterUrl = getPosterUrl(item.poster_path, IMG_W342);
        const fav = isFavorited(mType, id);

        const posterHtml = posterUrl
          ? `<img class="poster-img" src="${escapeHtml(posterUrl)}" alt="${escapeHtml(title)}" loading="lazy" decoding="async" />`
          : `<div class="poster-fallback"><span>${escapeHtml(title)}</span></div>`;

        return `
          <article class="top10-card js-media-card" data-type="${mType}" data-id="${id}" tabindex="0" role="button" aria-label="Rank ${rank}: ${escapeHtml(
          title
        )}">
            <span class="top10-rank-num" aria-hidden="true">${rank}</span>
            <div class="top10-poster-col">
              <div class="poster-frame">
                ${posterHtml}
                ${score > 0 ? `<span class="poster-rating-badge">★ ${score.toFixed(1)}</span>` : ""}
                ${year ? `<span class="poster-year-badge">${escapeHtml(year)}</span>` : ""}
                <button type="button" class="poster-heart-btn ${fav ? "favorited" : ""} js-quick-heart" data-type="${mType}" data-id="${id}" aria-label="Favorite ${escapeHtml(
          title
        )}" aria-pressed="${fav}">
                  ${fav ? ICONS.heartFilled(14) : ICONS.heartOutline(14)}
                </button>
              </div>
              <div class="movie-card-title">${escapeHtml(title)}</div>
            </div>
          </article>
        `;
      }

      function renderLandscapeCard(item) {
        const mType = getMediaType(item, "movie");
        const id = Number(item.id);
        const title = getTitle(item);
        const year = getYear(item);
        const score = Number(item.vote_average || 0);
        const imgUrl = getBackdropUrl(item.backdrop_path || item.poster_path, IMG_W780);
        const typeLabel = mType === "tv" ? "TV Series" : "Movie";

        return `
          <article class="landscape-card js-media-card" data-type="${mType}" data-id="${id}" tabindex="0" role="button" aria-label="${escapeHtml(
          title
        )}">
            <div class="landscape-frame">
              ${
                imgUrl
                  ? `<img class="landscape-img" src="${escapeHtml(imgUrl)}" alt="${escapeHtml(title)}" loading="lazy" decoding="async" />`
                  : `<div class="poster-fallback">${escapeHtml(title)}</div>`
              }
              <div class="landscape-scrim"></div>
              <div class="landscape-caption">
                <div class="landscape-title">${escapeHtml(title)}</div>
                <div class="landscape-meta">
                  <span>${typeLabel}</span>
                  ${year ? `<span>• ${escapeHtml(year)}</span>` : ""}
                  ${
                    score > 0
                      ? `<span style="color:var(--gold);font-weight:700;">• ★ ${score.toFixed(1)}</span>`
                      : ""
                  }
                </div>
              </div>
            </div>
          </article>
        `;
      }

      function renderDiaryRowCard(entry) {
        const mType = getMediaType(entry);
        const id = Number(entry.id);
        const title = getTitle(entry);
        const year = getYear(entry);
        const posterUrl = getPosterUrl(entry.poster_path, IMG_W185);
        const starsText = entry.userRating
          ? "★".repeat(entry.userRating) + "☆".repeat(5 - entry.userRating)
          : "No rating";
        const loggedDate = entry.loggedAt
          ? new Date(entry.loggedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric"
            })
          : "";

        return `
          <article class="diary-row-card js-media-card" data-type="${mType}" data-id="${id}" tabindex="0" role="button">
            ${
              posterUrl
                ? `<img class="diary-thumb" src="${escapeHtml(posterUrl)}" alt="${escapeHtml(title)}" loading="lazy" />`
                : `<div class="diary-thumb poster-fallback"><span>${escapeHtml(title.slice(0, 10))}</span></div>`
            }
            <div class="diary-body">
              <div class="diary-title">${escapeHtml(title)}</div>
              <div class="diary-meta-line">
                <span>${mType === "tv" ? "TV" : "Film"}${year ? ` · ${escapeHtml(year)}` : ""}</span>
                <span class="diary-stars">${starsText}</span>
                ${loggedDate ? `<span>Logged ${escapeHtml(loggedDate)}</span>` : ""}
              </div>
              ${entry.note ? `<p class="diary-note-preview">${escapeHtml(entry.note)}</p>` : ""}
            </div>
          </article>
        `;
      }

      function renderSkeletonGrid(count = 12) {
        let html = "";
        for (let i = 0; i < count; i += 1) {
          html += `
            <div class="movie-card" aria-hidden="true">
              <div class="poster-frame skeleton-box"></div>
              <div class="skeleton-box" style="height:12px;width:78%;margin:9px auto 0 auto;border-radius:6px;"></div>
            </div>
          `;
        }
        return html;
      }

      function renderSkeletonRail(count = 7) {
        let html = "";
        for (let i = 0; i < count; i += 1) {
          html += `
            <div class="movie-card" aria-hidden="true">
              <div class="poster-frame skeleton-box"></div>
              <div class="skeleton-box" style="height:11px;width:72%;margin:8px auto 0 auto;border-radius:5px;"></div>
            </div>
          `;
        }
        return html;
      }

      function renderErrorCard(title, message, retryAction, retryPayload = "") {
        return `
          <div class="empty-state" style="grid-column:1 / -1;">
            <div style="font-size:1.8rem;opacity:0.75;">⚠</div>
            <h3>${escapeHtml(title)}</h3>
            <p style="margin:0 0 14px 0;font-size:0.86rem;">${escapeHtml(message)}</p>
            <button type="button" class="btn-pill white js-retry-action" data-retry="${escapeHtml(retryAction)}" data-payload="${escapeHtml(
          retryPayload
        )}">
              ${ICONS.refresh(14)} Retry
            </button>
          </div>
        `;
      }

      /* ======================================================================
         7. HERO SPOTLIGHT CAROUSEL & VELOCITY-AWARE SWIPE PHYSICS
         ====================================================================== */
      function renderHeroCarousel() {
        const track = $("hero-slides-track");
        if (!track) return;

        const slides = Array.isArray(state.heroSlides) ? state.heroSlides : [];
        if (!slides.length) {
          track.innerHTML = `<div class="skeleton-box" style="width:100%;height:100%;border-radius:0;"></div>`;
          return;
        }

        if (state.heroIndex >= slides.length) {
          state.heroIndex = 0;
        }

        const slidesMarkup = slides
          .map((item, idx) => {
            const mType = getMediaType(item, "movie");
            const id = Number(item.id);
            const title = getTitle(item);
            const year = getYear(item);
            const score = Number(item.vote_average || 0);
            const backdrop = getBackdropUrl(item.backdrop_path || item.poster_path, IMG_W1280);
            const overview = item.overview || "Stream or explore full cast, reviews & trailers.";
            const typeLabel = mType === "tv" ? "TV Series" : "Movie";
            const fav = isFavorited(mType, id);
            const inList = isInWatchlist(mType, id);
            const isActive = idx === state.heroIndex;

            return `
              <article class="hero-slide ${isActive ? "active" : ""}" data-hero-index="${idx}" data-type="${mType}" data-id="${id}">
                ${
                  backdrop
                    ? `<img class="hero-backdrop" src="${escapeHtml(backdrop)}" alt="${escapeHtml(title)}" loading="${
                        idx === 0 ? "eager" : "lazy"
                      }" decoding="async" />`
                    : `<div class="poster-fallback" style="width:100%;height:100%;"><span>${escapeHtml(title)}</span></div>`
                }
                <div class="hero-scrim"></div>
                <div class="hero-content">
                  <div class="hero-kicker">
                    <span class="hero-badge">Spotlight</span>
                    <span>${typeLabel}</span>
                    ${year ? `<span>• ${escapeHtml(year)}</span>` : ""}
                    ${score > 0 ? `<span class="hero-score">• ★ ${score.toFixed(1)}</span>` : ""}
                  </div>
                  <h2 class="hero-title">${escapeHtml(title)}</h2>
                  <p class="hero-overview">${escapeHtml(overview)}</p>
                  <div class="hero-actions">
                    <button type="button" class="btn-primary-white js-hero-watch" data-type="${mType}" data-id="${id}">
                      ${ICONS.play(16)}
                      <span>Watch Now</span>
                    </button>
                    <button type="button" class="btn-secondary-dark js-hero-info" data-type="${mType}" data-id="${id}">
                      ${ICONS.info(16)}
                      <span>Details</span>
                    </button>
                    <button type="button" class="icon-btn hero-action-circle ${
                      fav ? "favorited" : ""
                    } js-hero-fav" data-type="${mType}" data-id="${id}" aria-label="Favorite ${escapeHtml(
              title
            )}" aria-pressed="${fav}">
                      ${fav ? ICONS.heartFilled(17) : ICONS.heartOutline(17)}
                    </button>
                    <button type="button" class="icon-btn hero-action-circle ${
                      inList ? "favorited" : ""
                    } js-hero-watchlist" data-type="${mType}" data-id="${id}" aria-label="Watchlist ${escapeHtml(
              title
            )}" aria-pressed="${inList}">
                      ${inList ? ICONS.bookmarkFilled(17) : ICONS.bookmarkOutline(17)}
                    </button>
                  </div>
                </div>
              </article>
            `;
          })
          .join("");

        const dotsMarkup =
          slides.length > 1
            ? `
              <div class="hero-dots" role="tablist" aria-label="Hero slide indicators">
                ${slides
                  .map(
                    (_, idx) => `
                  <button type="button" class="hero-dot ${
                    idx === state.heroIndex ? "active" : ""
                  }" data-hero-dot="${idx}" aria-label="Go to spotlight slide ${idx + 1}" aria-selected="${
                      idx === state.heroIndex
                    }"></button>
                `
                  )
                  .join("")}
              </div>
            `
            : "";

        track.innerHTML = slidesMarkup + dotsMarkup;
        restartHeroAutoTimer();
      }

      function setHeroSlide(nextIndex, manualInteraction = false) {
        if (!state.heroSlides.length) return;
        const count = state.heroSlides.length;
        const normalized = ((nextIndex % count) + count) % count;
        if (normalized === state.heroIndex && !manualInteraction) return;
        state.heroIndex = normalized;

        const track = $("hero-slides-track");
        if (track) {
          const slideEls = track.querySelectorAll(".hero-slide");
          slideEls.forEach((el, idx) => {
            el.classList.toggle("active", idx === normalized);
          });
          track.querySelectorAll(".hero-dot").forEach((dot) => {
            const dotIdx = Number(dot.getAttribute("data-hero-dot"));
            const isSelected = dotIdx === normalized;
            dot.classList.toggle("active", isSelected);
            dot.setAttribute("aria-selected", String(isSelected));
          });
        }
        restartHeroAutoTimer();
      }

      function restartHeroAutoTimer() {
        clearInterval(state.heroTimer);
        if (state.settings.reducedMotion || state.heroSlides.length < 2) return;
        state.heroTimer = setInterval(() => {
          if (state.activeTab === "home" && !state.detailState.open && !state.personState.open) {
            setHeroSlide(state.heroIndex + 1, false);
          }
        }, 6500);
      }

      function syncHeroSlideButtons() {
        const track = $("hero-slides-track");
        if (!track) return;
        track.querySelectorAll(".js-hero-fav").forEach((btn) => {
          const mType = btn.getAttribute("data-type");
          const id = Number(btn.getAttribute("data-id"));
          const fav = isFavorited(mType, id);
          btn.classList.toggle("favorited", fav);
          btn.innerHTML = fav ? ICONS.heartFilled(17) : ICONS.heartOutline(17);
          btn.setAttribute("aria-pressed", String(fav));
        });
        track.querySelectorAll(".js-hero-watchlist").forEach((btn) => {
          const mType = btn.getAttribute("data-type");
          const id = Number(btn.getAttribute("data-id"));
          const inList = isInWatchlist(mType, id);
          btn.classList.toggle("favorited", inList);
          btn.innerHTML = inList ? ICONS.bookmarkFilled(17) : ICONS.bookmarkOutline(17);
          btn.setAttribute("aria-pressed", String(inList));
        });
      }

      function initHeroTouchSwipe() {
        const hero = $("hero-carousel");
        if (!hero) return;
        let startX = 0;
        let startY = 0;
        let startTime = 0;
        let tracking = false;

        hero.addEventListener(
          "touchstart",
          (e) => {
            if (!e.touches || e.touches.length !== 1) return;
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            startTime = Date.now();
            tracking = true;
          },
          { passive: true }
        );

        hero.addEventListener(
          "touchend",
          (e) => {
            if (!tracking || !e.changedTouches || !e.changedTouches.length) return;
            tracking = false;
            const dx = e.changedTouches[0].clientX - startX;
            const dy = e.changedTouches[0].clientY - startY;
            const elapsed = Math.max(1, Date.now() - startTime);
            const velocity = Math.abs(dx) / elapsed;
            if (
              Math.abs(dx) > Math.abs(dy) * 1.15 &&
              (Math.abs(dx) > 46 || (velocity > 0.38 && Math.abs(dx) > 22))
            ) {
              if (dx < 0) {
                setHeroSlide(state.heroIndex + 1, true);
              } else {
                setHeroSlide(state.heroIndex - 1, true);
              }
            }
          },
          { passive: true }
        );
      }

      /* ======================================================================
         8. HOME DISCOVERY ENGINE, 14 CURATED RAILS & PULL-TO-REFRESH
         ====================================================================== */
      function buildHomeRailSkeletons() {
        const container = $("home-rails-container");
        if (!container) return;
        const placeholders = [
          "Top 10 TV Shows Today",
          "Top 10 Movies Today",
          "What's Trending",
          "Popular Shows",
          "Popular Movies"
        ];
        container.innerHTML = placeholders
          .map(
            (title) => `
            <section class="rail-section">
              <div class="rail-header">
                <div class="rail-title-wrap"><h3 class="rail-title">${escapeHtml(title)}</h3></div>
              </div>
              <div class="rail-track-wrap">
                <div class="rail-track">${renderSkeletonRail(7)}</div>
              </div>
            </section>
          `
          )
          .join("");
      }

      function wrapRailHtml({ id, title, pillHtml = "", controlsHtml = "", seeAllAction = "", trackContent }) {
        return `
          <section class="rail-section" id="${escapeHtml(id)}">
          
                      <div class="rail-header">
              <div class="rail-title-wrap">
                <h3 class="rail-title">${escapeHtml(title)}</h3>
                ${pillHtml}
              </div>
              <div class="rail-header-controls">
                ${controlsHtml}
                ${
                  seeAllAction
                    ? `<button type="button" class="rail-see-all js-rail-see-all" data-action="${escapeHtml(seeAllAction)}">See all</button>`
                    : ""
                }
              </div>
            </div>
            <div class="rail-track-wrap">
              <button type="button" class="rail-scroll-btn prev js-rail-scroll" data-dir="-1" aria-label="Scroll left">
                ${ICONS.chevLeft(18)}
              </button>
              <div class="rail-track">${trackContent}</div>
              <button type="button" class="rail-scroll-btn next js-rail-scroll" data-dir="1" aria-label="Scroll right">
                ${ICONS.chevRight(18)}
              </button>
            </div>
          </section>
        `;
      }

      function renderRecentlyWatchedRail() {
        const existing = $("rail-recently-watched");
        const shouldShow = state.settings.showRecentRail && state.recent.length > 0;
        if (!shouldShow) {
          if (existing) existing.remove();
          return;
        }
        const cardsHtml = state.recent
          .map((item) =>
            renderPosterCard(item, { showServerBadge: true, showProgress: true, showMediaBadge: false })
          )
          .join("");
        const railMarkup = wrapRailHtml({
          id: "rail-recently-watched",
          title: "Recently Watched",
          pillHtml: `<span class="platform-pill">${state.recent.length}</span>`,
          trackContent: cardsHtml
        });

        const container = $("home-rails-container");
        if (!container) return;
        if (existing) {
          existing.outerHTML = railMarkup;
        } else {
          container.insertAdjacentHTML("afterbegin", railMarkup);
        }
      }

      function renderHomeRailsFromState() {
        const container = $("home-rails-container");
        if (!container) return;
        const data = state.homeRailsData;
        const sections = [];

        if (state.settings.showRecentRail && state.recent.length > 0) {
          sections.push(
            wrapRailHtml({
              id: "rail-recently-watched",
              title: "Recently Watched",
              pillHtml: `<span class="platform-pill">${state.recent.length}</span>`,
              trackContent: state.recent
                .map((item) => renderPosterCard(item, { showServerBadge: true, showProgress: true }))
                .join("")
            })
          );
        }

        if (state.settings.showTop10Rails && Array.isArray(data.top10Tv) && data.top10Tv.length) {
          sections.push(
            wrapRailHtml({
              id: "rail-top10-tv",
              title: "Top 10 TV Shows Today",
              seeAllAction: "tv:popular",
              trackContent: data.top10Tv
                .slice(0, 10)
                .map((it, idx) => renderTop10Card(it, idx + 1, "tv"))
                .join("")
            })
          );
        }

        if (state.settings.showTop10Rails && Array.isArray(data.top10Movies) && data.top10Movies.length) {
          sections.push(
            wrapRailHtml({
              id: "rail-top10-movies",
              title: "Top 10 Movies Today",
              seeAllAction: "movie:popular",
              trackContent: data.top10Movies
                .slice(0, 10)
                .map((it, idx) => renderTop10Card(it, idx + 1, "movie"))
                .join("")
            })
          );
        }

        if (Array.isArray(data.trendingAll) && data.trendingAll.length) {
          sections.push(
            wrapRailHtml({
              id: "rail-trending-wide",
              title: "What's Trending",
              trackContent: data.trendingAll
                .slice(0, 14)
                .map((it) => renderLandscapeCard(it))
                .join("")
            })
          );
        }

        if (Array.isArray(data.popularTv) && data.popularTv.length) {
          sections.push(
            wrapRailHtml({
              id: "rail-popular-shows",
              title: "Popular Shows",
              seeAllAction: "tv:popular",
              trackContent: data.popularTv
                .slice(0, 16)
                .map((it) => renderPosterCard(it, { fallbackType: "tv" }))
                .join("")
            })
          );
        }

        if (Array.isArray(data.popularMovies) && data.popularMovies.length) {
          sections.push(
            wrapRailHtml({
              id: "rail-popular-movies",
              title: "Popular Movies",
              seeAllAction: "movie:popular",
              trackContent: data.popularMovies
                .slice(0, 16)
                .map((it) => renderPosterCard(it, { fallbackType: "movie" }))
                .join("")
            })
          );
        }

        if (state.settings.showStreamingRails) {
          const nfMode = state.netflixRailMode === "tv" ? "tv" : "movie";
          const nfItems = nfMode === "tv" ? data.netflixTv : data.netflixMovie;
          if (Array.isArray(nfItems) && nfItems.length) {
            sections.push(
              wrapRailHtml({
                id: "rail-netflix",
                title: "Popular on Netflix",
                pillHtml: `<span class="platform-pill netflix">Netflix</span>`,
                controlsHtml: `
                  <div class="segmented-mini" role="group" aria-label="Netflix media type">
                    <button type="button" class="segmented-mini-btn ${
                      nfMode === "movie" ? "active" : ""
                    } js-netflix-toggle" data-mode="movie">Movies</button>
                    <button type="button" class="segmented-mini-btn ${
                      nfMode === "tv" ? "active" : ""
                    } js-netflix-toggle" data-mode="tv">Shows</button>
                  </div>
                `,
                seeAllAction: `provider:${nfMode}:8:Netflix`,
                trackContent: nfItems
                  .slice(0, 16)
                  .map((it) => renderPosterCard(it, { fallbackType: nfMode }))
                  .join("")
              })
            );
          }
        }

        if (Array.isArray(data.topRatedTv) && data.topRatedTv.length) {
          sections.push(
            wrapRailHtml({
              id: "rail-popular-tv-shows",
              title: "Popular TV Shows",
              seeAllAction: "tv:top_rated",
              trackContent: data.topRatedTv
                .slice(0, 16)
                .map((it) => renderPosterCard(it, { fallbackType: "tv" }))
                .join("")
            })
          );
        }

        if (state.settings.showAnimeRail && Array.isArray(data.popularAnime) && data.popularAnime.length) {
          sections.push(
            wrapRailHtml({
              id: "rail-popular-anime",
              title: "Popular Anime",
              pillHtml: `<span class="platform-pill">Anime</span>`,
              seeAllAction: "tv:anime",
              trackContent: data.popularAnime
                .slice(0, 16)
                .map((it) => renderPosterCard(it, { fallbackType: "tv" }))
                .join("")
            })
          );
        }

        if (state.settings.showStreamingRails) {
          STREAMING_PLATFORMS.forEach((platform) => {
            const list = data[`platform_${platform.key}`];
            if (Array.isArray(list) && list.length) {
              sections.push(
                wrapRailHtml({
                  id: `rail-platform-${platform.key}`,
                  title: platform.title,
                  pillHtml: `<span class="platform-pill ${platform.pillClass}">${escapeHtml(
                    platform.badge
                  )}</span>`,
                  seeAllAction: `provider:${platform.mediaType}:${platform.providerId}:${platform.badge}`,
                  trackContent: list
                    .slice(0, 16)
                    .map((it) => renderPosterCard(it, { fallbackType: platform.mediaType }))
                    .join("")
                })
              );
            }
          });
        }

        if (!sections.length) {
          container.innerHTML = renderErrorCard(
            "Unable to load discovery rails",
            "Check your network connection and tap Retry to refresh CineVault.",
            "home"
          );
          return;
        }

        container.innerHTML = sections.join("");
      }

      async function loadHomeDiscovery(forceRefresh = false) {
        if (state.homeLoading) return;
        state.homeLoading = true;
        if (!state.homeLoaded) {
          buildHomeRailSkeletons();
        }
        const region = state.settings.watchRegion || "US";
        const sig = abortRegistry.nextSignal("home");

        const requests = {
          trendingAll: tmdbFetch(
            "/trending/all/day",
            { page: 1 },
            { signal: sig, bypassCache: forceRefresh }
          ),
          top10Tv: tmdbFetch(
            "/trending/tv/day",
            { page: 1 },
            { signal: sig, bypassCache: forceRefresh }
          ),
          top10Movies: tmdbFetch(
            "/trending/movie/day",
            { page: 1 },
            { signal: sig, bypassCache: forceRefresh }
          ),
          popularTv: tmdbFetch(
            "/tv/popular",
            { page: 1 },
            { signal: sig, bypassCache: forceRefresh }
          ),
          popularMovies: tmdbFetch(
            "/movie/popular",
            { page: 1 },
            { signal: sig, bypassCache: forceRefresh }
          ),
          topRatedTv: tmdbFetch(
            "/tv/top_rated",
            { page: 1 },
            { signal: sig, bypassCache: forceRefresh }
          ),
          netflixMovie: tmdbFetch(
            "/discover/movie",
            { with_watch_providers: "8", watch_region: region, sort_by: "popularity.desc" },
            { signal: sig, bypassCache: forceRefresh }
          ),
          netflixTv: tmdbFetch(
            "/discover/tv",
            { with_watch_providers: "8", watch_region: region, sort_by: "popularity.desc" },
            { signal: sig, bypassCache: forceRefresh }
          ),
          popularAnime: tmdbFetch(
            "/discover/tv",
            { with_genres: "16", with_original_language: "ja", sort_by: "popularity.desc" },
            { signal: sig, bypassCache: forceRefresh }
          ),
          platform_amazon: tmdbFetch(
            "/discover/movie",
            { with_watch_providers: "9", watch_region: region, sort_by: "popularity.desc" },
            { signal: sig, bypassCache: forceRefresh }
          ),
          platform_disney: tmdbFetch(
            "/discover/movie",
            { with_watch_providers: "337", watch_region: region, sort_by: "popularity.desc" },
            { signal: sig, bypassCache: forceRefresh }
          ),
          platform_hulu: tmdbFetch(
            "/discover/tv",
            { with_watch_providers: "15", watch_region: region, sort_by: "popularity.desc" },
            { signal: sig, bypassCache: forceRefresh }
          ),
          platform_apple: tmdbFetch(
            "/discover/tv",
            { with_watch_providers: "350", watch_region: region, sort_by: "popularity.desc" },
            { signal: sig, bypassCache: forceRefresh }
          ),
          platform_hbo: tmdbFetch(
            "/discover/tv",
            { with_watch_providers: "1899|384", watch_region: region, sort_by: "popularity.desc" },
            { signal: sig, bypassCache: forceRefresh }
          )
        };

        try {
          const entries = Object.entries(requests);
          const settled = await Promise.allSettled(entries.map(([, p]) => p));
          const nextData = {};

          settled.forEach((res, idx) => {
            const key = entries[idx][0];
            if (res.status === "fulfilled" && res.value && Array.isArray(res.value.results)) {
              nextData[key] = res.value.results.filter((it) => it && it.media_type !== "person");
            }
          });

          state.homeRailsData = Object.assign({}, state.homeRailsData, nextData);
          const heroSource =
            Array.isArray(state.homeRailsData.trendingAll) && state.homeRailsData.trendingAll.length
              ? state.homeRailsData.trendingAll
              : state.homeRailsData.popularMovies || [];
          state.heroSlides = heroSource
            .filter((it) => it && (it.backdrop_path || it.poster_path))
            .slice(0, 7);
          if (state.heroIndex >= state.heroSlides.length) {
            state.heroIndex = 0;
          }

          renderHeroCarousel();
          renderHomeRailsFromState();
          state.homeLoaded = true;
        } catch (err) {
          if (err && err.name === "AbortError") return;
          const container = $("home-rails-container");
          if (container && !state.homeLoaded) {
            container.innerHTML = renderErrorCard(
              "Connection failed",
              err && err.message ? err.message : "Could not reach TMDB.",
              "home"
            );
          }
        } finally {
          state.homeLoading = false;
        }
      }

      function initPullToRefresh() {
        const ptr = $("ptr-indicator");
        const label = $("ptr-label");
        if (!ptr || !label) return;
        let startY = 0;
        let pulling = false;
        let pullDistance = 0;

        window.addEventListener(
          "touchstart",
          (e) => {
            if (
              state.activeTab !== "home" ||
              state.detailState.open ||
              state.personState.open ||
              window.scrollY > 4 ||
              !e.touches ||
              e.touches.length !== 1
            ) {
              pulling = false;
              return;
            }
            startY = e.touches[0].clientY;
            pulling = true;
            pullDistance = 0;
          },
          { passive: true }
        );

        window.addEventListener(
          "touchmove",
          (e) => {
            if (!pulling || !e.touches || !e.touches.length) return;
            const dy = e.touches[0].clientY - startY;
            if (dy <= 10 || window.scrollY > 4) {
              if (pullDistance > 0) {
                pullDistance = 0;
                ptr.classList.remove("visible", "refreshing");
                ptr.style.transform = "translate3d(-50%, -44px, 0) scale(0.8)";
              }
              return;
            }
            pullDistance = Math.min(92, dy * 0.45);
            ptr.classList.add("visible");
            ptr.style.transform = `translate3d(-50%, ${Math.round(pullDistance - 36)}px, 0) scale(${
              pullDistance >= 64 ? 1 : 0.92
            })`;
            label.textContent = pullDistance >= 64 ? "Release to refresh" : "Pull to refresh";
          },
          { passive: true }
        );

        window.addEventListener(
          "touchend",
          async () => {
            if (!pulling) return;
            pulling = false;
            if (pullDistance >= 64) {
              ptr.classList.add("refreshing");
              label.textContent = "Refreshing...";
              ptr.style.transform = "translate3d(-50%, 10px, 0) scale(1)";
              await loadHomeDiscovery(true);
              showToast("Home feed updated");
            }
            ptr.classList.remove("visible", "refreshing");
            ptr.style.transform = "translate3d(-50%, -44px, 0) scale(0.8)";
            pullDistance = 0;
          },
          { passive: true }
        );
      }

      /* ======================================================================
         9. MOVIES & TV SHOWS / ANIME CATALOG ENGINE
         ====================================================================== */
      function hasCustomCatalogFilters(cat) {
        return Boolean(
          cat.genreId ||
            cat.year ||
            Number(cat.minRating) > 0 ||
            cat.providerId ||
            cat.language ||
            cat.keywordId ||
            cat.companyId ||
            cat.sortBy !== "popularity.desc"
        );
      }

      function renderCatalogControls(mediaType) {
        const cat = state.catalog[mediaType];
        const prefix = mediaType === "tv" ? "tv" : "movies";
        const titleEl = $(`${prefix}-view-title`);
        const countEl = $(`${prefix}-view-count`);
        const filterBtn = $(`${prefix}-filter-btn`);
        const chipsEl = $(`${prefix}-quick-chips`);
        const metaEl = $(`${prefix}-active-meta`);

        if (titleEl) {
          titleEl.textContent = cat.title || (mediaType === "tv" ? "TV Shows" : "Movies");
        }
        if (countEl) {
          countEl.textContent =
            cat.totalResults > 0 ? `${cat.totalResults.toLocaleString()} titles` : "";
        }
        if (filterBtn) {
          filterBtn.classList.toggle("has-active", hasCustomCatalogFilters(cat));
        }

        const presets = mediaType === "tv" ? TV_QUICK_PRESETS : MOVIE_QUICK_PRESETS;
        if (chipsEl) {
          chipsEl.innerHTML = presets
            .map(
              (p) => `
              <button type="button" class="chip-pill ${
                cat.preset === p.id && !hasCustomCatalogFilters(cat) ? "active" : ""
              } js-catalog-preset"
                data-media="${mediaType}" data-preset="${p.id}">
                ${escapeHtml(p.label)}
              </button>
            `
            )
            .join("");
        }

        if (metaEl) {
          const activeChips = [];
          if (cat.genreId) {
            activeChips.push({
              key: "genreId",
              label: `Genre: ${cat.genreName || ALL_GENRE_NAMES[cat.genreId] || cat.genreId}`
            });
          }
          if (cat.year) {
            activeChips.push({ key: "year", label: `Year: ${cat.year}` });
          }
          if (Number(cat.minRating) > 0) {
            activeChips.push({ key: "minRating", label: `★ ${cat.minRating}+` });
          }
          if (cat.providerId) {
            activeChips.push({
              key: "providerId",
              label: `Platform: ${cat.providerName || cat.providerId}`
            });
          }
          if (cat.language) {
            activeChips.push({
              key: "language",
              label: `Lang: ${getLanguageLabel(cat.language)}`
            });
          }
          if (cat.keywordId) {
            activeChips.push({
              key: "keywordId",
              label: `Topic: ${cat.keywordName || cat.keywordId}`
            });
          }
          if (cat.companyId) {
            activeChips.push({
              key: "companyId",
              label: `Studio: ${cat.companyName || cat.companyId}`
            });
          }
          if (cat.sortBy && cat.sortBy !== "popularity.desc") {
            const sortObj = SORT_CYCLE_CATALOG.find((s) => s.value === cat.sortBy);
            activeChips.push({
              key: "sortBy",
              label: `Sort: ${sortObj ? sortObj.label : cat.sortBy}`
            });
          }

          if (activeChips.length) {
            metaEl.classList.add("visible");
            metaEl.innerHTML = `
              <div class="chips-wrap">
                ${activeChips
                  .map(
                    (c) => `
                    <button type="button" class="chip-pill active js-remove-catalog-filter" data-media="${mediaType}" data-key="${c.key}">
                      <span>${escapeHtml(c.label)}</span>
                      <span class="chip-remove-x">×</span>
                    </button>
                  `
                  )
                  .join("")}
                <button type="button" class="chip-pill js-clear-catalog-filters" data-media="${mediaType}">Reset All</button>
              </div>
            `;
          } else {
            metaEl.classList.remove("visible");
            metaEl.innerHTML = "";
          }
        }
      }

      async function loadCatalog(mediaType, append = false) {
        const cat = state.catalog[mediaType];
        const prefix = mediaType === "tv" ? "tv" : "movies";
        const gridEl = $(`${prefix}-grid`);
        const loadMoreWrap = $(`${prefix}-load-more-wrap`);
        const loadMoreBtn = $(`${prefix}-load-more-btn`);
        if (!gridEl) return;

        renderCatalogControls(mediaType);

        const nextPage = append ? cat.page + 1 : 1;
        cat.loading = true;
        cat.error = null;

        if (!append) {
          gridEl.innerHTML = renderSkeletonGrid(15);
          if (loadMoreWrap) loadMoreWrap.style.display = "none";
        } else if (loadMoreBtn) {
          loadMoreBtn.disabled = true;
          loadMoreBtn.textContent = "Loading...";
        }

        const sig = abortRegistry.nextSignal(`catalog_${mediaType}`);
        const region = state.settings.watchRegion || "US";
        const customMode = hasCustomCatalogFilters(cat);

        let endpoint = "";
        const params = { page: nextPage };

        if (!customMode && cat.preset === "popular") {
          endpoint = mediaType === "tv" ? "/tv/popular" : "/movie/popular";
        } else if (!customMode && cat.preset === "top_rated") {
          endpoint = mediaType === "tv" ? "/tv/top_rated" : "/movie/top_rated";
        } else if (!customMode && cat.preset === "now_playing" && mediaType === "movie") {
          endpoint = "/movie/now_playing";
        } else if (!customMode && cat.preset === "upcoming" && mediaType === "movie") {
          endpoint = "/movie/upcoming";
        } else if (!customMode && cat.preset === "on_the_air" && mediaType === "tv") {
          endpoint = "/tv/on_the_air";
        } else if (!customMode && cat.preset === "airing_today" && mediaType === "tv") {
          endpoint = "/tv/airing_today";
        } else {
          endpoint = mediaType === "tv" ? "/discover/tv" : "/discover/movie";
          const sortParam =
            mediaType === "tv" && cat.sortBy === "release_date.desc"
              ? "first_air_date.desc"
              : mediaType === "tv" && cat.sortBy === "title.asc"
                ? "name.asc"
                : cat.sortBy === "title.asc"
                  ? "original_title.asc"
                  : cat.sortBy || "popularity.desc";
          params.sort_by = sortParam;

          if (cat.preset === "anime" || cat.preset === "anime_movies") {
            params.with_genres = cat.genreId ? `16,${cat.genreId}` : "16";
            params.with_original_language = cat.language || "ja";
          } else {
            if (cat.genreId) params.with_genres = cat.genreId;
            if (cat.language) params.with_original_language = cat.language;
          }

          if (cat.year) {
            if (mediaType === "tv") params.first_air_date_year = cat.year;
            else params.primary_release_year = cat.year;
          }
          if (Number(cat.minRating) > 0) {
            params["vote_average.gte"] = cat.minRating;
            params["vote_count.gte"] = 30;
          }
          if (cat.providerId) {
            params.with_watch_providers = cat.providerId;
            params.watch_region = region;
          }
          if (cat.keywordId) {
            params.with_keywords = cat.keywordId;
          }
          if (cat.companyId) {
            params.with_companies = cat.companyId;
          }
          if (cat.sortBy === "vote_average.desc" && !params["vote_count.gte"]) {
            params["vote_count.gte"] = 120;
          }
        }

        try {
          const data = await tmdbFetch(endpoint, params, { signal: sig });
          const results = Array.isArray(data.results) ? data.results : [];
          cat.page = Number(data.page || nextPage);
          cat.totalPages = Math.min(500, Number(data.total_pages || 1));
          cat.totalResults = Number(data.total_results || results.length);
          cat.items = append ? cat.items.concat(results) : results;

          renderCatalogControls(mediaType);
          if (!cat.items.length) {
            gridEl.innerHTML = `
              <div class="empty-state" style="grid-column:1 / -1;">
                <div style="font-size:2rem;opacity:0.7;">🎬</div>
                <h3>No matching titles found</h3>
                <p style="margin:0 0 14px 0;font-size:0.86rem;">Try loosening your year, rating, language, or streaming platform filters.</p>
                <button type="button" class="btn-pill white js-clear-catalog-filters" data-media="${mediaType}">Reset Filters</button>
              </div>
            `;
          } else {
            gridEl.innerHTML = cat.items
              .map((item) => renderPosterCard(item, { fallbackType: mediaType }))
              .join("");
          }

          if (loadMoreWrap && loadMoreBtn) {
            const hasMore = cat.page < cat.totalPages && cat.items.length > 0;
            loadMoreWrap.style.display = hasMore ? "flex" : "none";
            loadMoreBtn.disabled = false;
            loadMoreBtn.textContent =
              mediaType === "tv" ? "Load More Shows" : "Load More Movies";
          }
        } catch (err) {
          if (err && err.name === "AbortError") return;
          cat.error = err && err.message ? err.message : "Failed to load catalog";
          if (!append) {
            gridEl.innerHTML = renderErrorCard(
              `Could not load ${mediaType === "tv" ? "TV Shows" : "Movies"}`,
              cat.error,
              `catalog_${mediaType}`
            );
          } else if (loadMoreBtn) {
            loadMoreBtn.disabled = false;
            loadMoreBtn.textContent = "Retry Load More";
            showToast(cat.error);
          }
        } finally {
          cat.loading = false;
        }
      }

      function resetCatalogFilters(mediaType, preset = "popular", titleOverride = "") {
        const fresh = createDefaultCatalogState(mediaType);
        fresh.preset = preset;
        if (titleOverride) {
          fresh.title = titleOverride;
        } else if (preset === "anime") {
          fresh.title = "Anime Series";
        } else if (preset === "anime_movies") {
          fresh.title = "Anime Movies";
        } else if (preset === "top_rated") {
          fresh.title = mediaType === "tv" ? "Top Rated Shows" : "Top Rated Movies";
        } else if (preset === "now_playing") {
          fresh.title = "In Theaters";
        } else if (preset === "upcoming") {
          fresh.title = "Upcoming Movies";
        } else if (preset === "on_the_air") {
          fresh.title = "On The Air";
        } else if (preset === "airing_today") {
          fresh.title = "Airing Today";
        }
        state.catalog[mediaType] = fresh;
      }

      function cycleCatalogSort(mediaType) {
        const cat = state.catalog[mediaType];
        const idx = SORT_CYCLE_CATALOG.findIndex((s) => s.value === cat.sortBy);
        const next = SORT_CYCLE_CATALOG[(idx + 1) % SORT_CYCLE_CATALOG.length];
        cat.sortBy = next.value;
        showToast(`Sorted by: ${next.label}`);
        loadCatalog(mediaType, false);
      }

      function openCatalogWithPreset(mediaType, preset) {
        resetCatalogFilters(mediaType, preset);
        switchTab(mediaType);
        loadCatalog(mediaType, false);
      }

      function openCatalogWithGenre(mediaType, genreId, genreName) {
        resetCatalogFilters(mediaType, "popular", genreName || ALL_GENRE_NAMES[genreId] || "Genre");
        state.catalog[mediaType].genreId = String(genreId);
        state.catalog[mediaType].genreName = genreName || ALL_GENRE_NAMES[genreId] || "";
        switchTab(mediaType);
        loadCatalog(mediaType, false);
      }

      function openCatalogWithProvider(mediaType, providerId, providerName) {
        resetCatalogFilters(mediaType, "popular", providerName || "Streaming");
        state.catalog[mediaType].providerId = String(providerId);
        state.catalog[mediaType].providerName = providerName || "";
        switchTab(mediaType);
        loadCatalog(mediaType, false);
      }

      function openCatalogWithKeyword(mediaType, keywordId, keywordName) {
        resetCatalogFilters(mediaType, "popular", `#${keywordName}`);
        state.catalog[mediaType].keywordId = String(keywordId);
        state.catalog[mediaType].keywordName = keywordName;
        closeDetailModal(true);
        switchTab(mediaType);
        loadCatalog(mediaType, false);
      }

      function openCatalogWithCompany(mediaType, companyId, companyName) {
        resetCatalogFilters(mediaType, "popular", companyName);
        state.catalog[mediaType].companyId = String(companyId);
        state.catalog[mediaType].companyName = companyName;
        closeDetailModal(true);
        switchTab(mediaType);
        loadCatalog(mediaType, false);
      }
      
            /* ======================================================================
         10. FAVORITES, WATCHLIST & DIARY LIBRARY CONTROLLER
         ====================================================================== */
      function renderFavoritesView() {
        const fs = state.favoritesState;
        const titleEl = $("favorites-view-title");
        const countEl = $("favorites-count-label");
        const filterBtn = $("favorites-filter-btn");
        const colTabsEl = $("favorites-collection-tabs");
        const statsEl = $("favorites-stats-strip");
        const typeChipsEl = $("favorites-type-chips");
        const gridEl = $("favorites-grid");

        if (!gridEl) return;

        const hasFavFilters = Boolean(fs.genreId || fs.year || Number(fs.minRating) > 0);
        if (filterBtn) {
          filterBtn.classList.toggle("has-active", hasFavFilters);
        }

        const diaryValues = Object.values(state.diary || {});
        const totalEps = Object.values(state.episodesProgress || {}).reduce(
          (sum, map) => sum + Object.keys(map || {}).length,
          0
        );
        const ratedEntries = diaryValues.filter((d) => Number(d.userRating) > 0);
        const avgStars = ratedEntries.length
          ? (
              ratedEntries.reduce((s, d) => s + Number(d.userRating), 0) / ratedEntries.length
            ).toFixed(1)
          : "—";

        if (statsEl) {
          statsEl.innerHTML = `
            <div class="stat-tile">
              <span class="stat-tile-value">${state.favorites.length}</span>
              <span class="stat-tile-label">Favorites</span>
            </div>
            <div class="stat-tile">
              <span class="stat-tile-value">${state.watchlist.length}</span>
              <span class="stat-tile-label">Watchlist</span>
            </div>
            <div class="stat-tile">
              <span class="stat-tile-value">${diaryValues.length}${
            avgStars !== "—" ? ` · ★${avgStars}` : ""
          }</span>
              <span class="stat-tile-label">Diary Logs</span>
            </div>
            <div class="stat-tile">
              <span class="stat-tile-value">${totalEps}</span>
              <span class="stat-tile-label">Episodes Watched</span>
            </div>
          `;
        }

        const collections = [
          { id: "favorites", label: `Favorites (${state.favorites.length})` },
          { id: "watchlist", label: `Watchlist (${state.watchlist.length})` },
          { id: "diary", label: `Diary (${diaryValues.length})` }
        ];

        if (colTabsEl) {
          colTabsEl.innerHTML = collections
            .map(
              (c) => `
              <button type="button" class="chip-pill ${fs.collection === c.id ? "active" : ""} js-fav-collection" data-col="${c.id}">
                ${escapeHtml(c.label)}
              </button>
            `
            )
            .join("");
        }

        const typeFilters = [
          { id: "all", label: "All Media" },
          { id: "movie", label: "Movies" },
          { id: "tv", label: "TV Shows" },
          { id: "anime", label: "Anime" }
        ];

        if (typeChipsEl) {
          typeChipsEl.innerHTML = typeFilters
            .map(
              (tf) => `
              <button type="button" class="chip-pill ${fs.mediaFilter === tf.id ? "active" : ""} js-fav-type" data-mfilter="${tf.id}">
                ${escapeHtml(tf.label)}
              </button>
            `
            )
            .join("");
        }

        let sourceList = [];
        if (fs.collection === "watchlist") {
          sourceList = state.watchlist.slice();
          if (titleEl) titleEl.textContent = "Watchlist";
        } else if (fs.collection === "diary") {
          sourceList = diaryValues.slice();
          if (titleEl) titleEl.textContent = "Watched Diary";
        } else {
          sourceList = state.favorites.slice();
          if (titleEl) titleEl.textContent = "Favorites";
        }

        const filtered = sourceList.filter((item) => {
          const mType = getMediaType(item);
          if (fs.mediaFilter === "movie" && mType !== "movie") return false;
          if (fs.mediaFilter === "tv" && mType !== "tv") return false;
          if (fs.mediaFilter === "anime") {
            const gIds = Array.isArray(item.genre_ids) ? item.genre_ids : [];
            if (!gIds.includes(16)) return false;
          }
          if (fs.genreId) {
            const gIds = Array.isArray(item.genre_ids) ? item.genre_ids.map(String) : [];
            if (!gIds.includes(String(fs.genreId))) return false;
          }
          if (fs.year && getYear(item) !== String(fs.year)) return false;
          if (
            Number(fs.minRating) > 0 &&
            Number(item.vote_average || 0) < Number(fs.minRating)
          ) {
            return false;
          }
          return true;
        });

        filtered.sort((a, b) => {
          if (fs.sortBy === "rating.desc") {
            return Number(b.vote_average || 0) - Number(a.vote_average || 0);
          }
          if (fs.sortBy === "user_rating.desc") {
            const dA = getDiaryEntry(getMediaType(a), a.id);
            const dB = getDiaryEntry(getMediaType(b), b.id);
            return Number((dB && dB.userRating) || 0) - Number((dA && dA.userRating) || 0);
          }
          if (fs.sortBy === "release.desc") {
            return String(getReleaseDate(b)).localeCompare(String(getReleaseDate(a)));
          }
          if (fs.sortBy === "title.asc") {
            return getTitle(a).localeCompare(getTitle(b));
          }
          return Number(b.loggedAt || b.addedAt || 0) - Number(a.loggedAt || a.addedAt || 0);
        });

        if (countEl) {
          countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"}`;
        }

        if (!filtered.length) {
          gridEl.className = "poster-grid";
          const emptyMsg =
            sourceList.length > 0
              ? "No items match your active filters."
              : fs.collection === "watchlist"
                ? "Save upcoming movies or shows to your Watchlist so you never forget what to watch next."
                : fs.collection === "diary"
                  ? "Rate titles 1–5 stars or write diary notes from any Movie or TV Show page."
                  : "Tap the heart icon on any movie, series, or anime to build your personal vault.";

          gridEl.innerHTML = `
            <div class="empty-state" style="grid-column:1 / -1;">
              <div style="font-size:2.1rem;opacity:0.75;">${
                fs.collection === "watchlist" ? "🔖" : fs.collection === "diary" ? "📓" : "♥"
              }</div>
              <h3>${
                sourceList.length > 0
                  ? "No matching items"
                  : `Your ${escapeHtml(titleEl ? titleEl.textContent : "Library")} is empty`
              }</h3>
              <p style="margin:0 0 16px 0;font-size:0.86rem;max-width:380px;margin-inline:auto;">${escapeHtml(
                emptyMsg
              )}</p>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                ${
                  sourceList.length > 0
                    ? `<button type="button" class="btn-pill white js-reset-fav-filters">Clear Filters</button>`
                    : `<button type="button" class="btn-pill white js-nav-shortcut" data-tab="movies">Browse Movies</button>
                       <button type="button" class="btn-pill js-nav-shortcut" data-tab="tv">Explore Shows</button>`
                }
              </div>
            </div>
          `;
          return;
        }

        if (fs.collection === "diary") {
          gridEl.className = "diary-list";
          gridEl.innerHTML = filtered.map((entry) => renderDiaryRowCard(entry)).join("");
        } else {
          gridEl.className = "poster-grid";
          gridEl.innerHTML = filtered
            .map((item) => renderPosterCard(item, { showMediaBadge: true }))
            .join("");
        }
      }

      function cycleFavoritesSort() {
        const fs = state.favoritesState;
        const idx = SORT_CYCLE_LIBRARY.findIndex((s) => s.value === fs.sortBy);
        const next = SORT_CYCLE_LIBRARY[(idx + 1) % SORT_CYCLE_LIBRARY.length];
        fs.sortBy = next.value;
        showToast(`Library sorted by: ${next.label}`);
        renderFavoritesView();
      }

      /* ======================================================================
         11. SEARCH VIEW, VOICE RECOGNITION & GENRE TILE BROWSER
         ====================================================================== */
      function renderSearchDiscoverySections() {
        const ss = state.searchState;
        const scopeEl = $("search-scope-chips");
        const globalToggle = $("global-search-toggle");
        const globalDesc = $("global-search-desc");
        const recentWrap = $("recent-searches-wrap");
        const recentChips = $("recent-searches-chips");
        const trendingWrap = $("trending-searches-wrap");
        const trendingChips = $("trending-searches-chips");
        const genreGrid = $("genre-tile-grid");
        const genreSection = $("search-genre-grid-section");
        const resultsArea = $("search-results-area");

        const scopes = [
          { id: "all", label: "All" },
          { id: "movie", label: "Movies" },
          { id: "tv", label: "TV Shows" },
          { id: "person", label: "Actors & Crew" }
        ];

        if (scopeEl) {
          scopeEl.innerHTML = scopes
            .map(
              (sc) => `
              <button type="button" class="chip-pill ${
                ss.scope === sc.id ? "active" : ""
              } js-search-scope" data-scope="${sc.id}">
                ${escapeHtml(sc.label)}
              </button>
            `
            )
            .join("");
        }
        
        
        if (globalToggle) {
          globalToggle.setAttribute("aria-checked", String(ss.globalSearch));
        }
        if (globalDesc) {
          globalDesc.textContent = ss.globalSearch
            ? "Search across all movies, TV shows & actors"
            : "Search Movies only (fast catalog mode)";
        }

        const hasQuery = Boolean(ss.query && ss.query.trim().length > 0);
        const clearBtn = $("search-clear-btn");
        if (clearBtn) {
          clearBtn.style.display = hasQuery ? "inline-flex" : "none";
        }

        if (recentWrap && recentChips) {
          if (!hasQuery && state.recentSearches.length > 0) {
            recentWrap.style.display = "block";
            recentChips.innerHTML = state.recentSearches
              .map(
                (q, idx) => `
                <button type="button" class="chip-pill js-run-recent-search" data-query="${escapeHtml(q)}">
                  <span>${escapeHtml(q)}</span>
                  <span class="chip-remove-x js-remove-recent-search" data-index="${idx}" title="Remove">×</span>
                </button>
              `
              )
              .join("");
          } else {
            recentWrap.style.display = "none";
          }
        }

        if (trendingWrap && trendingChips) {
          if (!hasQuery) {
            trendingWrap.style.display = "block";
            trendingChips.innerHTML = TRENDING_SEARCH_QUERIES.map(
              (q) => `
                <button type="button" class="chip-pill js-run-recent-search" data-query="${escapeHtml(q)}">
                  <span>${escapeHtml(q)}</span>
                </button>
              `
            ).join("");
          } else {
            trendingWrap.style.display = "none";
          }
        }

        if (genreSection) {
          genreSection.style.display = hasQuery ? "none" : "block";
        }

        if (genreGrid && !hasQuery) {
          const tiles = ss.genreTarget === "tv" ? GENRE_TILES_TV : GENRE_TILES_MOVIE;
          genreGrid.innerHTML = tiles
            .map(
              (g) => `
              <button type="button" class="genre-tile js-search-genre-tile" data-target="${
                ss.genreTarget
              }" data-genre-id="${g.id}" data-genre-name="${escapeHtml(
                g.name
              )}" style="background:${g.gradient};">
                <span>${escapeHtml(g.name)}</span>
              </button>
            `
            )
            .join("");
        }

        if (resultsArea) {
          resultsArea.style.display = hasQuery ? "block" : "none";
        }
      }

      function saveRecentSearchQuery(query) {
        const clean = String(query || "").trim();
        if (clean.length < 2) return;
        const filtered = state.recentSearches.filter(
          (item) => item.toLowerCase() !== clean.toLowerCase()
        );
        filtered.unshift(clean);
        state.recentSearches = filtered.slice(0, 14);
        persistSearches();
      }

      function performLocalOfflineSearch(query) {
        const q = query.toLowerCase();
        const poolMap = new Map();
        const addPool = (list) => {
          (list || []).forEach((it) => {
            if (!it || !it.id) return;
            const key = mediaKey(getMediaType(it), it.id);
            if (!poolMap.has(key)) poolMap.set(key, it);
          });
        };
        addPool(state.favorites);
        addPool(state.watchlist);
        addPool(state.recent);
        Object.values(state.homeRailsData).forEach((arr) => {
          if (Array.isArray(arr)) addPool(arr);
        });
        return Array.from(poolMap.values()).filter((it) =>
          getTitle(it).toLowerCase().includes(q)
        );
      }

      function renderSearchResults() {
        const ss = state.searchState;
        const peopleSection = $("search-people-section");
        const peopleStrip = $("search-people-strip");
        const headingEl = $("search-results-heading");
        const gridEl = $("search-movies-grid");
        const loadMoreWrap = $("search-load-more-wrap");
        const loadMoreBtn = $("search-load-more-btn");

        if (!gridEl) return;

        if (peopleSection && peopleStrip) {
          if (ss.people.length > 0 && (ss.scope === "all" || ss.scope === "person")) {
            peopleSection.style.display = "block";
            peopleStrip.innerHTML = ss.people
              .map((person) => {
                const imgUrl = getPosterUrl(person.profile_path, IMG_W185);
                const initials = String(person.name || "?")
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return `
                  <div class="person-mini-card js-person-card" data-person-id="${person.id}" tabindex="0" role="button">
                    <div class="person-mini-avatar">
                      ${
                        imgUrl
                          ? `<img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(person.name)}" loading="lazy" />`
                          : `<span>${escapeHtml(initials)}</span>`
                      }
                    </div>
                    <span class="person-mini-name">${escapeHtml(person.name)}</span>
                  </div>
                `;
              })
              .join("");
          } else {
            peopleSection.style.display = "none";
            peopleStrip.innerHTML = "";
          }
        }

        const displayItems = ss.results.slice();
        if (!ss.sortDesc) {
          displayItems.sort(
            (a, b) => Number(b.vote_average || 0) - Number(a.vote_average || 0)
          );
        }

        if (headingEl) {
          const totalItems = displayItems.length;
          if (ss.scope === "person") {
            headingEl.textContent = `${ss.people.length} People Found`;
          } else {
            headingEl.textContent = `${totalItems} Title${totalItems === 1 ? "" : "s"} ${
              !ss.sortDesc ? "(Highest Rated)" : ""
            }`;
          }
        }

        if (ss.scope === "person") {
          gridEl.innerHTML = ss.people.length
            ? ""
            : `
              <div class="empty-state" style="grid-column:1 / -1;">
                <h3>No matching actors or crew</h3>
                <p style="font-size:0.84rem;">Try checking the spelling or switching to "All".</p>
              </div>
            `;
        } else if (!displayItems.length) {
          gridEl.innerHTML = `
            <div class="empty-state" style="grid-column:1 / -1;">
              <div style="font-size:2rem;opacity:0.7;">🔎</div>
              <h3>No titles found for "${escapeHtml(ss.query)}"</h3>
              <p style="font-size:0.84rem;">Try another title, actor name, or browse genres below.</p>
            </div>
          `;
        } else {
          gridEl.innerHTML = displayItems
            .map((item) => renderPosterCard(item, { showMediaBadge: true }))
            .join("");
        }

        if (loadMoreWrap && loadMoreBtn) {
          const canLoadMore =
            ss.page < ss.totalPages && ss.scope !== "person" && displayItems.length > 0;
          loadMoreWrap.style.display = canLoadMore ? "flex" : "none";
          loadMoreBtn.disabled = false;
          loadMoreBtn.textContent = "Load More Results";
        }
      }

      async function executeSearch(queryText, append = false) {
        const ss = state.searchState;
        const clean = String(queryText || "").trim();
        ss.query = clean;
        renderSearchDiscoverySections();

        if (!clean) {
          ss.results = [];
          ss.people = [];
          abortRegistry.cancel("search");
          return;
        }

        const gridEl = $("search-movies-grid");
        const loadMoreWrap = $("search-load-more-wrap");
        const loadMoreBtn = $("search-load-more-btn");
        if (!append && gridEl) {
          gridEl.innerHTML = renderSkeletonGrid(10);
          if (loadMoreWrap) loadMoreWrap.style.display = "none";
          if ($("search-people-section")) $("search-people-section").style.display = "none";
        } else if (loadMoreBtn) {
          loadMoreBtn.disabled = true;
          loadMoreBtn.textContent = "Loading...";
        }

        const nextPage = append ? ss.page + 1 : 1;
        const effectiveScope = ss.globalSearch ? ss.scope : "movie";
        const endpoint =
          effectiveScope === "movie"
            ? "/search/movie"
            : effectiveScope === "tv"
              ? "/search/tv"
              : effectiveScope === "person"
                ? "/search/person"
                : "/search/multi";

        const sig = abortRegistry.nextSignal("search");
        ss.loading = true;

        try {
          if (!state.isOnline) {
            const localMatches = performLocalOfflineSearch(clean);
            ss.results = localMatches;
            ss.people = [];
            ss.page = 1;
            ss.totalPages = 1;
            renderSearchResults();
            return;
          }

          const data = await tmdbFetch(
            endpoint,
            { query: clean, page: nextPage, include_adult: false },
            { signal: sig }
          );
          const raw = Array.isArray(data.results) ? data.results : [];
          ss.page = Number(data.page || nextPage);
          ss.totalPages = Math.min(200, Number(data.total_pages || 1));

          if (effectiveScope === "person") {
            ss.people = append ? ss.people.concat(raw) : raw;
            if (!append) ss.results = [];
          } else if (effectiveScope === "all") {
            const newPeople = raw.filter((r) => r.media_type === "person");
            const newMedia = raw.filter((r) => r.media_type === "movie" || r.media_type === "tv");
            ss.people = append ? ss.people.concat(newPeople) : newPeople;
            ss.results = append ? ss.results.concat(newMedia) : newMedia;
          } else {
            const tagged = raw.map((r) =>
              Object.assign({}, r, { media_type: effectiveScope })
            );
            ss.results = append ? ss.results.concat(tagged) : tagged;
            if (!append) ss.people = [];
          }

          if (!append) {
            saveRecentSearchQuery(clean);
          }
          renderSearchResults();
        } catch (err) {
          if (err && err.name === "AbortError") return;
          if (!append && gridEl) {
            gridEl.innerHTML = renderErrorCard(
              "Search failed",
              err && err.message ? err.message : "Unable to query TMDB right now.",
              "search"
            );
          } else {
            showToast("Failed to load more results");
          }
        } finally {
          ss.loading = false;
        }
      }

      const debouncedExecuteSearch = debounce((q) => {
        executeSearch(q, false);
      }, 360);

      function triggerVoiceSearch() {
        const btn = $("voice-search-btn");
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
          showToast("Voice search is not supported in this browser/WebView");
          return;
        }
        if (state.isListeningVoice && state.voiceRecognition) {
          try {
            state.voiceRecognition.stop();
          } catch (_err) {
            // ignore
          }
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
          showToast("Listening... Speak a movie, show, or actor");

          rec.onresult = (event) => {
            const transcript =
              event.results && event.results[0] && event.results[0][0]
                ? event.results[0][0].transcript
                : "";
            if (transcript) {
              const input = $("search-input");
              if (input) input.value = transcript;
              executeSearch(transcript, false);
            }
          };
          rec.onerror = () => {
            showToast("Could not capture voice input");
          };
          rec.onend = () => {
            state.isListeningVoice = false;
            if (btn) btn.classList.remove("listening");
          };
          rec.start();
        } catch (_err) {
          state.isListeningVoice = false;
          if (btn) btn.classList.remove("listening");
          showToast("Microphone permission unavailable");
        }
      }

      /* ======================================================================
         12A. EXHAUSTIVE DETAIL VIEW OPENER, TMDB METADATA & WATCH PROVIDERS
         ====================================================================== */
      function syncDetailHeaderButtons() {
        const ds = state.detailState;
        const favBtn = $("detail-fav-btn");
        const wlBtn = $("detail-watchlist-btn");
        if (favBtn) {
          const fav = isFavorited(ds.mediaType, ds.id);
          favBtn.style.color = fav ? "var(--heart-rose)" : "#ffffff";
          favBtn.innerHTML = fav ? ICONS.heartFilled(20) : ICONS.heartOutline(20);
          favBtn.setAttribute("aria-pressed", String(fav));
        }
        if (wlBtn) {
          const saved = isInWatchlist(ds.mediaType, ds.id);
          wlBtn.style.color = saved ? "var(--tmdb-teal)" : "#ffffff";
          wlBtn.innerHTML = saved ? ICONS.bookmarkFilled(19) : ICONS.bookmarkOutline(19);
          wlBtn.setAttribute("aria-pressed", String(saved));
        }
      }

      async function openMediaDetail(mediaType, id, autoplayOverride = null) {
        const mType = mediaType === "tv" ? "tv" : "movie";
        const numId = Number(id);
        if (!numId) return;

        const modal = $("detail-modal");
        const content = $("detail-content");
        const titleBar = $("detail-topbar-title");
        if (!modal || !content) return;

        abortRegistry.cancel("season");
        teardownDetailStreamIframe();
        modal.classList.remove("player-fs-lock");
        state.detailState = {
          open: true,
          mediaType: mType,
          id: numId,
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
          selectedServerId: state.settings.defaultServerId || "vidlink",
          playerActive:
            autoplayOverride !== null
              ? Boolean(autoplayOverride)
              : Boolean(state.settings.autoplayStream),
          pseudoFullscreen: false,
          seasonNumber: 1,
          episodeNumber: 1,
          episodeFilterQuery: "",
          seasonCache: {},
          loadingSeason: false
        };

        const recentEntry = state.recent.find(
          (r) => mediaKey(getMediaType(r), r.id) === mediaKey(mType, numId)
        );
        if (recentEntry) {
          if (recentEntry.serverId && STREAM_SERVERS.some((s) => s.id === recentEntry.serverId)) {
            state.detailState.selectedServerId = recentEntry.serverId;
          }
          if (
            mType === "tv" &&
            recentEntry.lastSeason !== null &&
            recentEntry.lastSeason !== undefined &&
            recentEntry.lastEpisode
          ) {
            state.detailState.seasonNumber = Number(recentEntry.lastSeason);
            state.detailState.episodeNumber = Number(recentEntry.lastEpisode);
          }
        }

        if (titleBar) titleBar.textContent = "Loading...";
        syncDetailHeaderButtons();
        content.innerHTML = buildDetailSkeletonHtml();
        modal.scrollTop = 0;
        openAnimatedModal(modal);
        pushLayerState("detail", { mediaType: mType, id: numId });

        const sig = abortRegistry.nextSignal("detail");
        const appendFields = [
          "credits",
          "videos",
          "images",
          "recommendations",
          "similar",
          "keywords",
          "external_ids",
          "watch/providers",
          mType === "movie" ? "release_dates" : "content_ratings"
        ].join(",");

        try {
          const [detailRes, reviewsRes] = await Promise.allSettled([
            tmdbFetch(
              `/${mType}/${numId}`,
              { append_to_response: appendFields, include_image_language: "en,null" },
              { signal: sig }
            ),
            tmdbFetch(`/${mType}/${numId}/reviews`, { page: 1 }, { signal: sig })
          ]);

          if (
            !state.detailState.open ||
            Number(state.detailState.id) !== numId ||
            state.detailState.mediaType !== mType
          ) {
            return;
          }

          if (detailRes.status !== "fulfilled" || !detailRes.value) {
            throw detailRes.reason || new Error("Unable to load details from TMDB");
          }

          const item = detailRes.value;
          item.media_type = mType;
          state.detailState.item = item;

          const videosRaw =
            item.videos && Array.isArray(item.videos.results) ? item.videos.results : [];
          const priorityTypes = {
            Trailer: 1,
            Teaser: 2,
            Clip: 3,
            Featurette: 4,
            "Opening Credits": 5
          };
          state.detailState.videos = videosRaw
            .filter((v) => v.site === "YouTube" && v.key)
            .sort((a, b) => {
              const pA = priorityTypes[a.type] || 9;
              const pB = priorityTypes[b.type] || 9;
              if (pA !== pB) return pA - pB;
              return Number(Boolean(b.official)) - Number(Boolean(a.official));
            })
            .slice(0, 14);

          const rawBackdrops =
            item.images && Array.isArray(item.images.backdrops) ? item.images.backdrops : [];
          state.detailState.backdrops = rawBackdrops.slice(0, 18);

          state.detailState.providers =
            item["watch/providers"] && item["watch/providers"].results
              ? item["watch/providers"].results
              : {};

          const parsedCredits = extractCreditsSummary(item.credits);
          state.detailState.cast = parsedCredits.cast;
          state.detailState.crew = parsedCredits.crew;
          state.detailState.keyCrew = parsedCredits.keyCrew;

          state.detailState.recommendations =
            item.recommendations && Array.isArray(item.recommendations.results)
              ? item.recommendations.results.slice(0, 16)
              : [];
          state.detailState.similar =
            item.similar && Array.isArray(item.similar.results)
              ? item.similar.results.slice(0, 16)
              : [];

          if (
            reviewsRes.status === "fulfilled" &&
            reviewsRes.value &&
            Array.isArray(reviewsRes.value.results)
          ) {
            state.detailState.reviews = reviewsRes.value.results.slice(0, 8);
          }

          if (mType === "movie" && item.belongs_to_collection && item.belongs_to_collection.id) {
            tmdbFetch(`/collection/${item.belongs_to_collection.id}`, {}, { signal: sig })
              .then((colData) => {
                if (state.detailState.open && Number(state.detailState.id) === numId && colData) {
                  state.detailState.collection = colData;
                  renderCollectionStripSection();
                }
              })
              .catch(() => {});
          }

          if (mType === "tv" && Array.isArray(item.seasons)) {
            const validSeasons = item.seasons.filter(
              (s) => s.season_number >= 0 && (s.episode_count || 0) > 0
            );
            const hasSavedSeason = validSeasons.some(
              (s) => s.season_number === state.detailState.seasonNumber
            );
            if (!hasSavedSeason) {
              const regularFirst =
                validSeasons.find((s) => s.season_number >= 1) || validSeasons[0];
              if (regularFirst) {
                state.detailState.seasonNumber = regularFirst.season_number;
                state.detailState.episodeNumber = 1;
              }
            }
          }

          if (titleBar) titleBar.textContent = getTitle(item);
          syncDetailHeaderButtons();
          renderFullDetailBody();

          if (mType === "tv") {
            fetchAndRenderSeason(state.detailState.seasonNumber);
          }
          if (state.detailState.playerActive) {
            mountDetailStreamIframe();
          }
        } catch (err) {
          if (err && err.name === "AbortError") return;
          content.innerHTML = renderErrorCard(
            "Unable to load title details",
            err && err.message ? err.message : "Network error while contacting TMDB.",
            "detail",
            `${mType}:${numId}`
          );
        }
      }

      function buildDetailSkeletonHtml() {
        return `
          <div class="detail-hero-wrap skeleton-box" style="border-radius:0;"></div>
          <div class="detail-body">
            <div class="detail-head-grid">
              <div class="detail-poster skeleton-box"></div>
              <div class="detail-title-col">
                <div class="skeleton-box" style="height:28px;width:72%;margin-bottom:10px;"></div>
                <div class="skeleton-box" style="height:16px;width:54%;margin-bottom:12px;"></div>
                <div class="skeleton-box" style="height:14px;width:40%;"></div>
              </div>
            </div>
            <div class="skeleton-box" style="height:210px;width:100%;margin-top:24px;"></div>
            <div class="skeleton-box" style="height:90px;width:100%;margin-top:16px;"></div>
          </div>
        `;
      }

      function renderPersonalLogSection() {
        const container = $("detail-personal-log-slot");
        const ds = state.detailState;
        if (!container || !ds.item) return;

        const entry = getDiaryEntry(ds.mediaType, ds.id);
        const userRating = entry && entry.userRating ? entry.userRating : 0;
        const note = entry && entry.note ? entry.note : "";
        const starsHtml = [1, 2, 3, 4, 5]
          .map(
            (n) => `
            <button type="button" class="rate-star-btn ${
              n <= userRating ? "lit" : ""
            } js-rate-star" data-stars="${n}" aria-label="Rate ${n} out of 5 stars">
              ${n <= userRating ? "★" : "☆"}
            </button>
          `
          )
          .join("");

        container.innerHTML = `
          <div class="personal-log-card">
            <div class="personal-log-top">
              <div>
                <div style="font-size:0.84rem;font-weight:700;color:var(--text-primary);">Your Rating &amp; Diary Note</div>
                <div style="font-size:0.74rem;color:var(--text-secondary);">
                  ${
                    userRating > 0
                      ? `Rated ${userRating}/5 ★ in your diary`
                      : "Tap stars to log this title"
                  }
                </div>
              </div>
              <div class="star-rating-row" role="group" aria-label="Personal rating">
                ${starsHtml}
              </div>
            </div>
            <div class="diary-note-row">
              <input id="detail-diary-note-input" class="diary-note-input" type="text" maxlength="280" placeholder="Add a quick review or watch note..." value="${escapeHtml(
                note
              )}" />
              <button type="button" id="detail-diary-save-btn" class="btn-pill white">Save</button>
            </div>
          </div>
        `;
      }

      function renderWatchProvidersSection() {
        const slot = $("detail-providers-slot");
        const ds = state.detailState;
        if (!slot || !ds.providers) return;

        const regionCode = state.settings.watchRegion || "US";
        const regionData = ds.providers[regionCode] || null;

        const regionOptions = WATCH_REGIONS.map(
          (r) =>
            `<option value="${r.code}" ${r.code === regionCode ? "selected" : ""}>${escapeHtml(
              r.name
            )} (${r.code})</option>`
        ).join("");

        const groups = [
          { key: "flatrate", label: "Stream" },
          { key: "free", label: "Free" },
          { key: "ads", label: "With Ads" },
          { key: "rent", label: "Rent" },
          { key: "buy", label: "Buy" }
        ];

        let rowsHtml = "";
        if (regionData) {
          groups.forEach((grp) => {
            const list = regionData[grp.key];
            if (Array.isArray(list) && list.length) {
              rowsHtml += `
                <div class="provider-row">
                  <span class="provider-row-label">${grp.label}</span>
                  <div class="provider-badge-list">
                    ${list
                      .slice(0, 10)
                      .map(
                        (p) => `
                        <button type="button" class="provider-chip js-provider-browse" data-media="${
                          ds.mediaType
                        }" data-provider-id="${p.provider_id}" data-provider-name="${escapeHtml(
                          p.provider_name
                        )}" title="Browse more on ${escapeHtml(p.provider_name)}">
                          ${
                            p.logo_path
                              ? `<img class="provider-logo" src="${escapeHtml(
                                  getPosterUrl(p.logo_path, IMG_W92)
                                )}" alt="${escapeHtml(p.provider_name)}" loading="lazy" />`
                              : ""
                          }
                          <span>${escapeHtml(p.provider_name)}</span>
                        </button>
                      `
                      )
                      .join("")}
                  </div>
                </div>
              `;
            }
          });
        }

        slot.innerHTML = `
          <div class="detail-section">
            <div class="detail-section-header">
              <h3 class="detail-section-title">Where to Watch</h3>
              <select id="detail-region-select" class="settings-select" style="padding:6px 10px;font-size:0.78rem;" aria-label="Watch provider country">
                ${regionOptions}
              </select>
            </div>
            ${
              rowsHtml
                ? `<div class="providers-groups">${rowsHtml}</div>`
                : `<p style="margin:0;font-size:0.84rem;color:var(--text-secondary);">No official streaming offers listed by JustWatch/TMDB for ${escapeHtml(
                    regionCode
                  )}. Use the built-in multi-server player above or switch regions.</p>`
            }
          </div>
        `;
      }

      /* ======================================================================
         12B. DETAIL BODY, 16:9 MULTI-SERVER PLAYER, EPISODES & LIGHTBOX
         ====================================================================== */
      function renderFullDetailBody() {
        const content = $("detail-content");
        const ds = state.detailState;
        const item = ds.item;
        if (!content || !item) return;

        const mType = ds.mediaType;
        const title = getTitle(item);
        const origTitle = item.original_title || item.original_name || "";
        const showOrigTitle = origTitle && origTitle.toLowerCase() !== title.toLowerCase();
        const tagline = item.tagline || "";
        const cert = extractCertification(item, mType);
        const status = item.status || "";
        const year = getYear(item);
        const score = Number(item.vote_average || 0);
        const voteCount = Number(item.vote_count || 0);
        const backdropUrl = getBackdropUrl(item.backdrop_path || item.poster_path, IMG_W1280);
        const posterUrl = getPosterUrl(item.poster_path, IMG_W500);

        const runtimeText =
          mType === "movie"
            ? formatRuntime(item.runtime)
            : `${item.number_of_seasons || 1} Season${
                (item.number_of_seasons || 1) === 1 ? "" : "s"
              } · ${item.number_of_episodes || 0} Eps`;

        const genres = Array.isArray(item.genres) ? item.genres : [];
        const primaryTrailer = ds.videos[0] || null;
        const fav = isFavorited(mType, ds.id);
        const inWl = isInWatchlist(mType, ds.id);

        let nextAirHtml = "";
        if (mType === "tv" && item.next_episode_to_air) {
          const ep = item.next_episode_to_air;
          const eta = formatDaysUntil(ep.air_date);
          nextAirHtml = `
            <div class="next-air-banner">
              <div>
                <div style="font-size:0.74rem;font-weight:800;color:#7dd3fc;text-transform:uppercase;letter-spacing:0.04em;">
                  Next Episode • ${escapeHtml(eta || "Scheduled")}
                </div>
                <div style="font-size:0.88rem;font-weight:700;color:#ffffff;margin-top:2px;">
                  S${ep.season_number}E${ep.episode_number}: ${escapeHtml(
            ep.name || "Upcoming Episode"
          )}
                </div>
              </div>
              <span class="status-badge">${escapeHtml(formatDateNice(ep.air_date))}</span>
            </div>
          `;
        }

        const genresHtml = genres.length
          ? `<div class="detail-genre-row">
              ${genres
                .map(
                  (g) => `
                <button type="button" class="genre-pill-btn js-detail-genre" data-media="${mType}" data-genre-id="${
                    g.id
                  }" data-genre-name="${escapeHtml(g.name)}">
                  ${escapeHtml(g.name)}
                </button>
              `
                )
                .join("")}
            </div>`
          : "";

        const playerHtml = buildDetailPlayerCardHtml();

        const keywordsList =
          item.keywords &&
          (Array.isArray(item.keywords.keywords)
            ? item.keywords.keywords
            : item.keywords.results)
            ? (item.keywords.keywords || item.keywords.results).slice(0, 14)
            : [];

        const companies = Array.isArray(item.production_companies)
          ? item.production_companies.slice(0, 8)
          : [];
        const networks = Array.isArray(item.networks) ? item.networks.slice(0, 6) : [];
        const countries = Array.isArray(item.production_countries)
          ? item.production_countries.map((c) => c.name).join(", ")
          : Array.isArray(item.origin_country)
            ? item.origin_country.join(", ")
            : "";
        const spokenLangs = Array.isArray(item.spoken_languages)
          ? item.spoken_languages
              .map((l) => l.english_name || l.name)
              .filter(Boolean)
              .join(", ")
          : "";

        const imdbId =
          item.external_ids && item.external_ids.imdb_id
            ? item.external_ids.imdb_id
            : item.imdb_id || "";
        const homepage = item.homepage || "";

        const factsList = [
          { label: "Status", value: status || "N/A" },
          {
            label: mType === "tv" ? "First Air Date" : "Release Date",
            value: formatDateNice(getReleaseDate(item))
          },
          {
            label: mType === "tv" ? "Last Air Date" : "Runtime",
            value: mType === "tv" ? formatDateNice(item.last_air_date) : runtimeText || "N/A"
          },
          {
            label: "Original Audio",
            value: getLanguageLabel(item.original_language)
          }
        ];

        if (mType === "movie") {
          factsList.push({ label: "Budget", value: formatCurrency(item.budget) });
          factsList.push({ label: "Box Office", value: formatCurrency(item.revenue) });
        } else {
          const epRt =
            Array.isArray(item.episode_run_time) && item.episode_run_time.length
              ? formatRuntime(item.episode_run_time[0])
              : item.last_episode_to_air && item.last_episode_to_air.runtime
                ? formatRuntime(item.last_episode_to_air.runtime)
                : "N/A";
          factsList.push({ label: "Episode Length", value: epRt });
          factsList.push({
            label: "Networks",
            value: networks.length ? networks.map((n) => n.name).join(", ") : "N/A"
          });
        }
        if (countries) factsList.push({ label: "Countries", value: countries });
        if (spokenLangs) factsList.push({ label: "Spoken Languages", value: spokenLangs });

        const factsHtml = `
          <div class="facts-grid">
            ${factsList
              .map(
                (f) => `
              <div class="fact-box">
                <div class="fact-label">${escapeHtml(f.label)}</div>
                <div class="fact-value">${escapeHtml(f.value)}</div>
              </div>
            `
              )
              .join("")}
          </div>
        `;

        const studiosHtml = companies.length
          ? `
            <div class="detail-section">
              <h3 class="detail-section-title">Production Studios</h3>
              <div class="chips-wrap">
                ${companies
                  .map(
                    (c) => `
                  <button type="button" class="studio-chip-btn js-studio-browse" data-media="${mType}" data-company-id="${
                      c.id
                    }" data-company-name="${escapeHtml(c.name)}">
                    <span>${escapeHtml(c.name)}</span>
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
          : "";

        const keywordsHtml = keywordsList.length
          ? `
            <div class="detail-section">
              <h3 class="detail-section-title">Themes &amp; Keywords</h3>
              <div class="chips-wrap">
                ${keywordsList
                  .map(
                    (k) => `
                  <button type="button" class="keyword-pill-btn js-keyword-browse" data-media="${mType}" data-keyword-id="${
                      k.id
                    }" data-keyword-name="${escapeHtml(k.name)}">
                    #${escapeHtml(k.name)}
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
          : "";

        const externalLinksHtml =
          imdbId || homepage
            ? `
            <div class="detail-section">
              <h3 class="detail-section-title">External References</h3>
              <div class="chips-wrap">
                ${
                  imdbId
                    ? `<a class="external-link-pill" href="https://www.imdb.com/title/${encodeURIComponent(
                        imdbId
                      )}/" target="_blank" rel="noopener noreferrer">IMDb ${ICONS.external(13)}</a>`
                    : ""
                }
                ${
                  homepage
                    ? `<a class="external-link-pill" href="${escapeHtml(
                        homepage
                      )}" target="_blank" rel="noopener noreferrer">Official Website ${ICONS.external(
                        13
                      )}</a>`
                    : ""
                }
                <a class="external-link-pill" href="https://www.themoviedb.org/${mType}/${
                ds.id
              }" target="_blank" rel="noopener noreferrer">TMDB Page ${ICONS.external(13)}</a>
              </div>
            </div>
          `
            : "";

        const videosHtml = ds.videos.length
          ? `
            <div class="detail-section">
              <h3 class="detail-section-title">Trailers, Teasers &amp; Clips</h3>
              <div class="videos-strip">
                ${ds.videos
                  .map(
                    (v) => `
                  <button type="button" class="video-thumb-card js-play-video" data-key="${escapeHtml(
                    v.key
                  )}" data-title="${escapeHtml(v.name || v.type || "Video")}">
                    <div class="video-thumb-box">
                      <img src="https://img.youtube.com/vi/${encodeURIComponent(
                        v.key
                      )}/hqdefault.jpg" alt="${escapeHtml(v.name || "Trailer")}" loading="lazy" />
                      <span class="video-type-pill">${escapeHtml(v.type || "Video")}</span>
                      <div class="video-play-badge">${ICONS.play(26)}</div>
                    </div>
                    <div class="video-thumb-caption">${escapeHtml(v.name || "Official Video")}</div>
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
          : "";

        const galleryHtml = ds.backdrops.length
          ? `
            <div class="detail-section">
              <div class="detail-section-header">
                <h3 class="detail-section-title">Backdrop Gallery (${ds.backdrops.length})</h3>
              </div>
              <div class="gallery-strip">
                ${ds.backdrops
                  .map(
                    (img, idx) => `
                  <button type="button" class="gallery-thumb-card js-open-lightbox" data-index="${idx}" aria-label="View artwork ${
                      idx + 1
                    }">
                    <img src="${escapeHtml(
                      getBackdropUrl(img.file_path, IMG_W780)
                    )}" alt="${escapeHtml(title)} still ${idx + 1}" loading="lazy" />
                  </button>
                `
                  )
                  .join("")}
              </div>
            </div>
          `
          : "";

        const reviewsHtml = ds.reviews.length
        
                  ? `
            <div class="detail-section">
              <h3 class="detail-section-title">Community Reviews (${ds.reviews.length})</h3>
              <div class="reviews-strip">
                ${ds.reviews
                  .map((rev, idx) => {
                    const author =
                      rev.author ||
                      (rev.author_details && rev.author_details.username) ||
                      "Reviewer";
                    const revRating =
                      rev.author_details &&
                      rev.author_details.rating !== null &&
                      rev.author_details.rating !== undefined
                        ? rev.author_details.rating
                        : null;
                    return `
                      <article class="review-card">
                        <div class="review-card-head">
                          <span class="review-author">${escapeHtml(author)}</span>
                          ${
                            revRating !== null
                              ? `<span class="review-score-pill">★ ${revRating}/10</span>`
                              : ""
                          }
                        </div>
                        <p class="review-body" id="review-body-${idx}">${escapeHtml(
                      rev.content || ""
                    )}</p>
                        <button type="button" class="rail-see-all js-toggle-review" data-review-idx="${idx}" style="align-self:flex-start;padding:2px 6px;">
                          Read full review
                        </button>
                      </article>
                    `;
                  })
                  .join("")}
              </div>
            </div>
          `
          : "";

        const recsHtml = ds.recommendations.length
          ? `
            <div class="detail-section">
              <h3 class="detail-section-title">Recommended Next</h3>
              <div class="rail-track" style="padding:2px 0 8px 0;">
                ${ds.recommendations
                  .map((rec) => renderPosterCard(rec, { fallbackType: mType }))
                  .join("")}
              </div>
            </div>
          `
          : "";

        const similarHtml = ds.similar.length
          ? `
            <div class="detail-section">
              <h3 class="detail-section-title">More Like This</h3>
              <div class="rail-track" style="padding:2px 0 8px 0;">
                ${ds.similar
                  .map((sim) => renderPosterCard(sim, { fallbackType: mType }))
                  .join("")}
              </div>
            </div>
          `
          : "";

        content.innerHTML = `
          <div class="detail-hero-wrap">
            ${
              backdropUrl
                ? `<img class="detail-backdrop" src="${escapeHtml(backdropUrl)}" alt="${escapeHtml(
                    title
                  )}" />`
                : ""
            }
            <div class="detail-hero-scrim"></div>
          </div>

          <div class="detail-body">
            <div class="detail-head-grid">
              ${
                posterUrl
                  ? `<img class="detail-poster" src="${escapeHtml(posterUrl)}" alt="${escapeHtml(
                      title
                    )}" />`
                  : `<div class="detail-poster poster-fallback"><span>${escapeHtml(title)}</span></div>`
              }
              <div class="detail-title-col">
                <h1 class="detail-title">${escapeHtml(title)}</h1>
                ${showOrigTitle ? `<p class="detail-tagline">${escapeHtml(origTitle)}</p>` : ""}
                ${tagline ? `<p class="detail-tagline">“${escapeHtml(tagline)}”</p>` : ""}
                <div class="detail-meta-pills">
                  ${cert ? `<span class="cert-badge">${escapeHtml(cert)}</span>` : ""}
                  ${status ? `<span class="status-badge">${escapeHtml(status)}</span>` : ""}
                  ${year ? `<span>${escapeHtml(year)}</span>` : ""}
                  ${runtimeText ? `<span>• ${escapeHtml(runtimeText)}</span>` : ""}
                  ${
                    score > 0
                      ? `<span class="star">• ★ ${score.toFixed(
                          1
                        )}</span><span style="color:var(--text-secondary);">(${voteCount.toLocaleString()})</span>`
                      : ""
                  }
                </div>
              </div>
            </div>

            <div class="detail-quick-actions">
              <button type="button" class="btn-primary-white js-detail-launch-stream">
                ${ICONS.play(16)}
                <span>${ds.playerActive ? "Scroll to Player" : "Watch Stream"}</span>
              </button>
              ${
                primaryTrailer
                  ? `<button type="button" class="btn-secondary-dark js-play-video" data-key="${escapeHtml(
                      primaryTrailer.key
                    )}" data-title="${escapeHtml(primaryTrailer.name || "Official Trailer")}">
                      ${ICONS.film(15)}
                      <span>Official Trailer</span>
                    </button>`
                  : ""
              }
              <button type="button" class="btn-pill js-detail-toggle-wl">
                ${inWl ? ICONS.bookmarkFilled(15) : ICONS.bookmarkOutline(15)}
                <span>${inWl ? "In Watchlist" : "Watchlist"}</span>
              </button>
              <button type="button" class="btn-pill js-detail-toggle-fav">
                ${fav ? ICONS.heartFilled(15) : ICONS.heartOutline(15)}
                <span>${fav ? "Favorited" : "Favorite"}</span>
              </button>
            </div>

            ${genresHtml}

            <div id="detail-personal-log-slot"></div>

            ${nextAirHtml}

            ${playerHtml}

            <div id="detail-episodes-slot"></div>

            <div id="detail-providers-slot"></div>

            <div class="detail-section">
              <h3 class="detail-section-title">Synopsis &amp; Production Details</h3>
              <p class="synopsis-text">${escapeHtml(
                item.overview || "No synopsis available for this title."
              )}</p>
              ${factsHtml}
            </div>

            ${studiosHtml}
            ${keywordsHtml}
            ${externalLinksHtml}

            <div id="detail-collection-slot"></div>

            ${videosHtml}
            ${galleryHtml}

            <div id="detail-cast-crew-slot"></div>

            ${reviewsHtml}
            ${recsHtml}
            ${similarHtml}
          </div>
        `;

        renderPersonalLogSection();
        renderWatchProvidersSection();
        renderCastCrewSection();
        if (ds.collection) {
          renderCollectionStripSection();
        }
      }

      function buildDetailPlayerCardHtml() {
        const ds = state.detailState;
        const item = ds.item;
        const mType = ds.mediaType;
        const title = getTitle(item);
        const backdropUrl = getBackdropUrl(item.backdrop_path || item.poster_path, IMG_W1280);
        const activeServer =
          STREAM_SERVERS.find((s) => s.id === ds.selectedServerId) || STREAM_SERVERS[0];

        const serverChipsHtml = STREAM_SERVERS.map(
          (srv) => `
          <button type="button" class="server-chip ${
            srv.id === activeServer.id ? "active" : ""
          } js-select-server" data-server-id="${srv.id}">
            <span>${escapeHtml(srv.name)}</span>
            <span style="font-size:0.65rem;opacity:0.75;">${escapeHtml(srv.badge)}</span>
          </button>
        `
        ).join("");

        const epControlsHtml =
          mType === "tv"
            ? `
              <button type="button" class="btn-pill js-step-episode" data-delta="-1" aria-label="Previous episode">
                ${ICONS.chevLeft(14)}
                <span>Prev Ep</span>
              </button>
              <button type="button" class="btn-pill js-step-episode" data-delta="1" aria-label="Next episode">
                <span>Next Ep</span>
                ${ICONS.chevRight(14)}
              </button>
            `
            : "";

        return `
          <div id="detail-player-card" class="player-card ${
            ds.pseudoFullscreen ? "pseudo-fullscreen" : ""
          }">
            <div class="player-header">
              <div style="min-width:0;">
                <div id="player-header-title" style="font-size:0.86rem;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${escapeHtml(title)}${
          mType === "tv" ? ` · S${ds.seasonNumber} E${ds.episodeNumber}` : ""
        }
                </div>
                <div style="font-size:0.72rem;color:var(--text-secondary);">
                  Server: <span id="active-server-name">${escapeHtml(activeServer.name)}</span>
                </div>
              </div>
              <div class="player-controls">
                ${epControlsHtml}
                <button type="button" id="player-reload-btn" class="btn-pill" aria-label="Reload stream">
                  ${ICONS.refresh(14)}
                  <span>Reload</span>
                </button>
                <button type="button" id="player-fullscreen-btn" class="btn-pill" aria-label="Toggle 16:9 Fullscreen">
                  ${ds.pseudoFullscreen ? ICONS.compress(14) : ICONS.expand(14)}
                  <span>${ds.pseudoFullscreen ? "Exit Full" : "Fullscreen"}</span>
                </button>
              </div>
            </div>

            <div id="detail-player-stage" class="player-stage">
              <div class="player-standby">
                ${
                  backdropUrl
                    ? `<img class="player-standby-bg" src="${escapeHtml(
                        backdropUrl
                      )}" alt="${escapeHtml(title)}" />`
                    : ""
                }
                <div class="player-standby-inner">
                  <button type="button" class="btn-primary-white js-mount-player-btn">
                    ${ICONS.play(17)}
                    <span>Start ${escapeHtml(activeServer.name)} Stream</span>
                  </button>
                  <span style="font-size:0.75rem;color:var(--text-secondary);">
                    ${
                      mType === "tv"
                        ? `Ready for Season ${ds.seasonNumber} Episode ${ds.episodeNumber}`
                        : "Strict 16:9 Multi-Server Stream"
                    }
                  </span>
                </div>
              </div>
            </div>

            <div class="server-chips" role="tablist" aria-label="Streaming Servers">
              ${serverChipsHtml}
            </div>
          </div>
        `;
      }

      function mountDetailStreamIframe() {
        const ds = state.detailState;
        const stage = $("detail-player-stage");
        if (!stage || !ds.item) return;

        teardownDetailStreamIframe();
        ds.playerActive = true;

        const server =
          STREAM_SERVERS.find((s) => s.id === ds.selectedServerId) || STREAM_SERVERS[0];
        const streamUrl = server.buildUrl(ds.mediaType, ds.id, ds.seasonNumber, ds.episodeNumber);

        const iframe = document.createElement("iframe");
        iframe.id = "detail-stream-iframe";
        iframe.src = streamUrl;
        iframe.setAttribute("allowfullscreen", "true");
        iframe.setAttribute("webkitallowfullscreen", "true");
        iframe.setAttribute("mozallowfullscreen", "true");
        iframe.setAttribute(
          "allow",
          "autoplay; fullscreen; picture-in-picture; encrypted-media"
        );
        iframe.setAttribute("referrerpolicy", "origin");

        stage.innerHTML = "";
        stage.appendChild(iframe);

        const srvLabel = $("active-server-name");
        if (srvLabel) srvLabel.textContent = server.name;

        const launchBtn = document.querySelector(".js-detail-launch-stream span");
        if (launchBtn) launchBtn.textContent = "Scroll to Player";

        recordRecentWatch(ds.item, server.id, ds.seasonNumber, ds.episodeNumber);
      }

      function teardownDetailStreamIframe() {
        const iframe = $("detail-stream-iframe");
        if (iframe) {
          try {
            iframe.src = "about:blank";
          } catch (_err) {
            // ignore
          }
          iframe.remove();
        }
      }

      function setPlayerFullscreen(enable) {
        const ds = state.detailState;
        const card = $("detail-player-card");
        const modal = $("detail-modal");
        const fsBtn = $("player-fullscreen-btn");
        if (!card) return;

        if (enable && !ds.playerActive) {
          mountDetailStreamIframe();
        }

        ds.pseudoFullscreen = Boolean(enable);
        card.classList.toggle("pseudo-fullscreen", ds.pseudoFullscreen);
        if (modal) modal.classList.toggle("player-fs-lock", ds.pseudoFullscreen);
        if (fsBtn) {
          fsBtn.innerHTML = ds.pseudoFullscreen
            ? `${ICONS.compress(14)}<span>Exit Full</span>`
            : `${ICONS.expand(14)}<span>Fullscreen</span>`;
        }

        if (ds.pseudoFullscreen) {
          pushLayerState("fullscreen");
          if (card.requestFullscreen && window.innerWidth >= 960) {
            try {
              card.requestFullscreen().catch(() => {});
            } catch (_err) {
              // fallback to pseudo-fullscreen
            }
          }
        } else if (document.fullscreenElement) {
          try {
            document.exitFullscreen().catch(() => {});
          } catch (_err) {
            // ignore
          }
        }
      }

      function closeDetailModal(skipHistory = false) {
        if (!skipHistory) {
          popLayerOrClose(closeDetailModal);
          return;
        }
        teardownDetailStreamIframe();
        abortRegistry.cancel("detail");
        abortRegistry.cancel("season");
        state.detailState.pseudoFullscreen = false;
        state.detailState.playerActive = false;
        state.detailState.open = false;
        const modal = $("detail-modal");
        if (modal) modal.classList.remove("player-fs-lock");
        if (document.fullscreenElement) {
          try {
            document.exitFullscreen().catch(() => {});
          } catch (_err) {
            // ignore
          }
        }
        closeAnimatedModal(modal, () => {
          const stb = $("scroll-top-btn");
          if (stb) stb.classList.toggle("visible", window.scrollY > 420);
        });
      }

      /* TV Seasons & Episodes Browser */
      async function fetchAndRenderSeason(seasonNum) {
        const ds = state.detailState;
        if (!ds.item || ds.mediaType !== "tv") return;
        ds.seasonNumber = Number(seasonNum);

        const slot = $("detail-episodes-slot");
        if (!slot) return;

        if (ds.seasonCache[ds.seasonNumber]) {
          renderEpisodesSection(ds.seasonCache[ds.seasonNumber]);
          return;
        }

        ds.loadingSeason = true;
        renderEpisodesSection(null);

        const sig = abortRegistry.nextSignal("season");
        try {
          const seasonData = await tmdbFetch(
            `/tv/${ds.id}/season/${ds.seasonNumber}`,
            {},
            { signal: sig }
          );
          ds.seasonCache[ds.seasonNumber] = seasonData;
          if (
            state.detailState.open &&
            Number(state.detailState.id) === ds.id &&
            ds.seasonNumber === Number(seasonNum)
          ) {
            ds.loadingSeason = false;
            renderEpisodesSection(seasonData);
          }
        } catch (err) {
          if (err && err.name === "AbortError") return;
          ds.loadingSeason = false;
          slot.innerHTML = renderErrorCard(
            `Failed to load Season ${ds.seasonNumber}`,
            err && err.message ? err.message : "Could not fetch episodes.",
            "season",
            String(ds.seasonNumber)
          );
        }
      }

      function buildEpisodeCardsHtml(seasonData) {
        const ds = state.detailState;
        const rawEpisodes =
          seasonData && Array.isArray(seasonData.episodes) ? seasonData.episodes : [];
        const query = (ds.episodeFilterQuery || "").trim().toLowerCase();
        const episodes = query
          ? rawEpisodes.filter(
              (ep) =>
                String(ep.name || "")
                  .toLowerCase()
                  .includes(query) ||
                String(ep.episode_number).includes(query) ||
                String(ep.overview || "")
                  .toLowerCase()
                  .includes(query)
            )
          : rawEpisodes;

        if (ds.loadingSeason && !seasonData) {
          return renderSkeletonRail(5);
        }
        if (!episodes.length) {
          return `<div style="padding:18px;color:var(--text-secondary);font-size:0.84rem;">${
            query ? `No episodes match "${escapeHtml(query)}".` : "No episodes listed for this season."
          }</div>`;
        }

        return episodes
          .map((ep) => {
            const active = Number(ep.episode_number) === Number(ds.episodeNumber);
            const watched = isEpisodeWatched(ds.id, ds.seasonNumber, ep.episode_number);
            const thumb = ep.still_path
              ? getBackdropUrl(ep.still_path, IMG_W500)
              : getBackdropUrl(ds.item.backdrop_path, IMG_W500);
            const epScore = Number(ep.vote_average || 0);
            const epRuntime = formatRuntime(ep.runtime);

            return `
              <div class="episode-card ${
                active ? "active" : ""
              } js-select-episode" data-season="${ds.seasonNumber}" data-episode="${
              ep.episode_number
            }" role="button" tabindex="0">
                <div class="episode-thumb-box">
                  ${
                    thumb
                      ? `<img src="${escapeHtml(thumb)}" alt="Episode ${
                          ep.episode_number
                        }" loading="lazy" />`
                      : `<div class="poster-fallback">E${ep.episode_number}</div>`
                  }
                  <span class="episode-num-pill">S${ds.seasonNumber}·E${ep.episode_number}</span>
                  ${
                    state.settings.trackEpisodes
                      ? `<button type="button" class="episode-watched-btn ${
                          watched ? "watched" : ""
                        } js-toggle-ep-watched" data-season="${
                          ds.seasonNumber
                        }" data-episode="${ep.episode_number}" title="${
                          watched ? "Marked watched" : "Mark watched"
                        }" aria-label="Toggle episode ${ep.episode_number} watched">
                          ${watched ? ICONS.check(13) : "○"}
                        </button>`
                      : ""
                  }
                  ${
                    epScore > 0
                      ? `<span class="episode-meta-pill">★ ${epScore.toFixed(1)}</span>`
                      : ""
                  }
                </div>
                <div class="episode-body">
                  <div class="episode-title">${escapeHtml(
                    ep.name || `Episode ${ep.episode_number}`
                  )}</div>
                  <div class="episode-subline">
                    ${ep.air_date ? escapeHtml(formatDateNice(ep.air_date)) : "TBA"}${
              epRuntime ? ` · ${epRuntime}` : ""
            }
                  </div>
                  <div class="episode-desc">${escapeHtml(
                    ep.overview || "Tap to play this episode."
                  )}</div>
                </div>
              </div>
            `;
          })
          .join("");
      }

      function renderEpisodesSection(seasonData) {
        const ds = state.detailState;
        const slot = $("detail-episodes-slot");
        if (!slot || !ds.item || ds.mediaType !== "tv") return;

        const rawSeasons = Array.isArray(ds.item.seasons)
          ? ds.item.seasons.filter((s) => (s.episode_count || 0) > 0)
          : [];
        const validSeasons = rawSeasons.length
          ? rawSeasons
          : [{ season_number: ds.seasonNumber || 1, name: `Season ${ds.seasonNumber || 1}` }];

        const seasonOptions = validSeasons
          .map(
            (s) =>
              `<option value="${s.season_number}" ${
                Number(s.season_number) === Number(ds.seasonNumber) ? "selected" : ""
              }>${escapeHtml(s.name || `Season ${s.season_number}`)} (${
                s.episode_count || "?"
              } eps)</option>`
          )
          .join("");

        const watchedTotal = countWatchedForShow(ds.id);
        const rawEpisodes =
          seasonData && Array.isArray(seasonData.episodes) ? seasonData.episodes : [];

        const allSeasonWatched =
          rawEpisodes.length > 0 &&
          rawEpisodes.every((ep) => isEpisodeWatched(ds.id, ds.seasonNumber, ep.episode_number));

        const cardsHtml = buildEpisodeCardsHtml(seasonData);

        slot.innerHTML = `
          <div class="detail-section">
            <div class="season-toolbar">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <h3 class="detail-section-title" style="margin:0;">Seasons &amp; Episodes</h3>
                ${
                  state.settings.trackEpisodes && watchedTotal > 0
                    ? `<span class="platform-pill">${watchedTotal} watched</span>`
                    : ""
                }
              </div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <select id="detail-season-select" class="settings-select" style="padding:7px 10px;font-size:0.8rem;" aria-label="Select Season">
                  ${seasonOptions}
                </select>
                ${
                  state.settings.trackEpisodes && rawEpisodes.length > 0
                    ? `<button type="button" class="btn-pill js-mark-season-watched" data-mark="${
                        !allSeasonWatched
                      }" style="min-height:36px;font-size:0.76rem;">
                        ${allSeasonWatched ? "Unmark Season" : "Mark Season Watched"}
                      </button>`
                    : ""
                }
              </div>
            </div>
            ${
              seasonData && seasonData.overview
                ? `<p class="season-overview-text">${escapeHtml(seasonData.overview)}</p>`
                : ""
            }
            <div style="margin-bottom:10px;">
              <input id="detail-episode-filter" class="diary-note-input" style="max-width:300px;padding:7px 11px;font-size:0.78rem;" type="search" placeholder="Filter episodes by title or number..." value="${escapeHtml(
                ds.episodeFilterQuery
              )}" />
            </div>
            <div id="detail-episodes-strip" class="episodes-strip">${cardsHtml}</div>
          </div>
        `;
      }

      function selectTvEpisode(seasonNum, episodeNum) {
        const ds = state.detailState;
        ds.seasonNumber = Number(seasonNum);
        ds.episodeNumber = Number(episodeNum);

        if (
          state.settings.trackEpisodes &&
          !isEpisodeWatched(ds.id, ds.seasonNumber, ds.episodeNumber)
        ) {
          toggleEpisodeWatched(ds.id, ds.seasonNumber, ds.episodeNumber, true);
        }

        const headerTitle =
          $("player-header-title") ||
          document.querySelector("#detail-player-card .player-header div div");
        if (headerTitle && ds.item) {
          headerTitle.textContent = `${getTitle(ds.item)} · S${ds.seasonNumber} E${
            ds.episodeNumber
          }`;
        }

        const seasonData = ds.seasonCache[ds.seasonNumber];
        if (seasonData) renderEpisodesSection(seasonData);
        mountDetailStreamIframe();
      }

      function stepTvEpisode(delta) {
        const ds = state.detailState;
        if (ds.mediaType !== "tv") return;
        const seasonData = ds.seasonCache[ds.seasonNumber];
        const maxEp =
          seasonData && Array.isArray(seasonData.episodes) ? seasonData.episodes.length : 99;
        const nextEp = ds.episodeNumber + delta;
        if (nextEp >= 1 && nextEp <= maxEp) {
          selectTvEpisode(ds.seasonNumber, nextEp);
        } else if (delta > 0 && Array.isArray(ds.item && ds.item.seasons)) {
          const nextSeason = ds.item.seasons.find(
            (s) => s.season_number === ds.seasonNumber + 1 && (s.episode_count || 0) > 0
          );
          if (nextSeason) {
            ds.episodeNumber = 1;
            fetchAndRenderSeason(nextSeason.season_number).then(() => {
              selectTvEpisode(nextSeason.season_number, 1);
            });
          } else {
            showToast("You are on the last available episode");
          }
        } else {
          showToast("Already at Episode 1");
        }
      }

      function renderCollectionStripSection() {
        const slot = $("detail-collection-slot");
        const ds = state.detailState;
        if (
          !slot ||
          !ds.collection ||
          !Array.isArray(ds.collection.parts) ||
          !ds.collection.parts.length
        ) {
          return;
        }

        const sortedParts = ds.collection.parts
          .slice()
          .sort((a, b) =>
            String(a.release_date || "9999").localeCompare(String(b.release_date || "9999"))
          );

        slot.innerHTML = `
          <div class="detail-section">
            <h3 class="detail-section-title">${escapeHtml(
              ds.collection.name || "Franchise Collection"
            )}</h3>
            <div class="cast-strip">
              ${sortedParts
                .map((part) => {
                  const isCurrent = Number(part.id) === Number(ds.id);
                  const poster = getPosterUrl(part.poster_path, IMG_W342);
                  const yr = getYear(part);
                  return `
                    <div class="collection-card ${
                      isCurrent ? "current" : ""
                    } js-media-card" data-type="movie" data-id="${part.id}" tabindex="0" role="button">
                      <div class="poster-frame">
                        ${
                          poster
                            ? `<img class="poster-img" src="${escapeHtml(poster)}" alt="${escapeHtml(
                                getTitle(part)
                              )}" loading="lazy" />`
                            : `<div class="poster-fallback">${escapeHtml(getTitle(part))}</div>`
                        }
                        ${yr ? `<span class="poster-year-badge">${escapeHtml(yr)}</span>` : ""}
                      </div>
                      <div class="movie-card-title">${escapeHtml(getTitle(part))}</div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        `;
      }

      function renderCastCrewSection() {
        const slot = $("detail-cast-crew-slot");
        const ds = state.detailState;
        if (!slot) return;
        if (!ds.cast.length && !ds.keyCrew.length) {
          slot.innerHTML = "";
          return;
        }

        const departments = ["all"];
        ds.keyCrew.forEach((member) => {
          if (member.department && !departments.includes(member.department)) {
            departments.push(member.department);
          }
        });

        const visibleCrew =
          ds.crewDepartment === "all"
            ? ds.keyCrew
            : ds.keyCrew.filter((m) => m.department === ds.crewDepartment);

        const crewDeptTabs =
          departments.length > 2
            ? `<div class="active-chips-bar" style="padding:0 0 10px 0;">
                ${departments
                  .map(
                    (dept) => `
                  <button type="button" class="chip-pill ${
                    ds.crewDepartment === dept ? "active" : ""
                  } js-crew-dept" data-dept="${escapeHtml(dept)}">
                    ${escapeHtml(dept === "all" ? "Key Crew" : dept)}
                  </button>
                `
                  )
                  .join("")}
              </div>`
            : "";

        const crewPillsHtml = visibleCrew.length
          ? `<div class="crew-pills">
              ${visibleCrew
                .map(
                  (c) => `
                <button type="button" class="crew-chip js-person-card" data-person-id="${c.id}">
                  <strong>${escapeHtml(c.name)}</strong> · ${escapeHtml(
                    c.jobs.slice(0, 2).join(", ")
                  )}
                </button>
              `
                )
                .join("")}
            </div>`
          : "";

        const castCardsHtml = ds.cast.length
          ? `<div class="cast-strip">
              ${ds.cast
                .map((actor) => {
                  const photo = getPosterUrl(actor.profile_path, IMG_W185);
                  const initials = String(actor.name || "?")
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return `
                    <div class="cast-card js-person-card" data-person-id="${
                      actor.id
                    }" tabindex="0" role="button">
                      ${
                        photo
                          ? `<img class="cast-photo" src="${escapeHtml(photo)}" alt="${escapeHtml(
                              actor.name
                            )}" loading="lazy" />`
                          : `<div class="cast-photo" style="display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--text-secondary);">${escapeHtml(
                              initials
                            )}</div>`
                      }
                      <div class="cast-name">${escapeHtml(actor.name)}</div>
                      <div class="cast-char">${escapeHtml(actor.character || "")}</div>
                    </div>
                  `;
                })
                .join("")}
            </div>`
          : "";

        slot.innerHTML = `
          <div class="detail-section">
            <h3 class="detail-section-title">Cast &amp; Crew</h3>
            ${crewDeptTabs}
            ${crewPillsHtml}
            ${castCardsHtml}
          </div>
        `;
      }

      /* Trailer Overlay & Lightbox Gallery */
      function openTrailerModal(youtubeKey, title) {
        const modal = $("trailer-modal");
        const stage = $("trailer-stage");
        const titleEl = $("trailer-modal-title");
        if (!modal || !stage || !youtubeKey) return;

        if (titleEl) titleEl.textContent = title || "Official Trailer";
        stage.innerHTML = "";
        const iframe = document.createElement("iframe");
        iframe.id = "trailer-youtube-iframe";
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(
          youtubeKey
        )}?autoplay=1&rel=0&modestbranding=1`;
        iframe.setAttribute("allowfullscreen", "true");
        iframe.setAttribute("allow", "autoplay; fullscreen; encrypted-media");
        stage.appendChild(iframe);

        openAnimatedModal(modal);
        pushLayerState("trailer");
      }

      function closeTrailerModal(skipHistory = false) {
        if (!skipHistory) {
          popLayerOrClose(closeTrailerModal);
          return;
        }
        const iframe = $("trailer-youtube-iframe");
        if (iframe) {
          try {
            iframe.src = "about:blank";
          } catch (_err) {
            // ignore
          }
          iframe.remove();
        }
        const stage = $("trailer-stage");
        if (stage) stage.innerHTML = "";
        closeAnimatedModal($("trailer-modal"));
      }

      function openLightbox(index) {
        const ds = state.detailState;
        if (!ds.backdrops.length) return;
        const safeIdx =
          ((Number(index) % ds.backdrops.length) + ds.backdrops.length) % ds.backdrops.length;
        state.lightboxState = {
          open: true,
          images: ds.backdrops,
          index: safeIdx,
          title: ds.item ? getTitle(ds.item) : "Artwork"
        };
        updateLightboxDisplay();
        openAnimatedModal($("lightbox-modal"));
        pushLayerState("lightbox");
      }

      function updateLightboxDisplay() {
        const lb = state.lightboxState;
        const imgEl = $("lightbox-img");
        const titleEl = $("lightbox-modal-title");
        const counterEl = $("lightbox-counter");
        const current = lb.images[lb.index];
        if (imgEl && current) {
          imgEl.src = getBackdropUrl(current.file_path, IMG_ORIG);
        }
        if (titleEl) titleEl.textContent = lb.title;
        if (counterEl) counterEl.textContent = `${lb.index + 1} / ${lb.images.length}`;
      }

      function stepLightbox(delta) {
        const lb = state.lightboxState;
        if (!lb.open || !lb.images.length) return;
        lb.index = (lb.index + delta + lb.images.length) % lb.images.length;
        updateLightboxDisplay();
      }

      function closeLightbox(skipHistory = false) {
        if (!skipHistory) {
          popLayerOrClose(closeLightbox);
          return;
        }
        state.lightboxState.open = false;
        const imgEl = $("lightbox-img");
        if (imgEl) imgEl.src = "";
        closeAnimatedModal($("lightbox-modal"));
      }

      /* ======================================================================
         13. PERSON / ACTOR / CREATOR EXPLORER MODAL
         ====================================================================== */
      async function openPersonDetail(personId) {
        const numId = Number(personId);
        if (!numId) return;

        const modal = $("person-detail-modal");
        const content = $("person-detail-content");
        const topName = $("person-topbar-name");
        if (!modal || !content) return;

        state.personState = {
          open: true,
          id: numId,
          person: null,
          credits: [],
          filterMode: "all",
          sortBy: "popularity.desc",
          bioExpanded: false
        };

        if (topName) topName.textContent = "Loading...";
        content.innerHTML = `
          <div class="person-header-card">
            <div class="person-portrait skeleton-box"></div>
            <div style="flex:1;">
              <div class="skeleton-box" style="height:24px;width:60%;margin-bottom:10px;"></div>
              <div class="skeleton-box" style="height:14px;width:42%;margin-bottom:8px;"></div>
              <div class="skeleton-box" style="height:14px;width:52%;"></div>
            </div>
          </div>
          <div class="poster-grid" style="margin-top:24px;">${renderSkeletonGrid(9)}</div>
        `;
        modal.scrollTop = 0;
        openAnimatedModal(modal);
        pushLayerState("person", { personId: numId });

        const sig = abortRegistry.nextSignal("person");
        try {
          const person = await tmdbFetch(
            `/person/${numId}`,
            { append_to_response: "combined_credits,external_ids" },
            { signal: sig }
          );
          if (!person) throw new Error("Person details unavailable");

          state.personState.person = person;
          state.personState.credits = buildUnifiedPersonCredits(person.combined_credits);
          if (topName) topName.textContent = person.name || "Person";
          renderPersonModalContent();
        } catch (err) {
          if (err && err.name === "AbortError") return;
          content.innerHTML = renderErrorCard(
            "Unable to load biography",
            err && err.message ? err.message : "Could not reach TMDB.",
            "person",
            String(numId)
          );
        }
      }

      function buildUnifiedPersonCredits(combinedCredits) {
        if (!combinedCredits) return [];
        const map = new Map();

        const castList = Array.isArray(combinedCredits.cast) ? combinedCredits.cast : [];
        castList.forEach((entry) => {
          if (!entry || !entry.id || (entry.media_type !== "movie" && entry.media_type !== "tv")) {
            return;
          }
          const key = mediaKey(entry.media_type, entry.id);
          const existing = map.get(key);
          if (existing) {
            existing.isCast = true;
            if (entry.character && !existing.roles.includes(entry.character)) {
              existing.roles.push(entry.character);
            }
          } else {
            map.set(
              key,
              Object.assign({}, entry, {
                isCast: true,
                isCrew: false,
                roles: entry.character ? [entry.character] : []
              })
            );
          }
        });

        const crewList = Array.isArray(combinedCredits.crew) ? combinedCredits.crew : [];
        crewList.forEach((entry) => {
          if (!entry || !entry.id || (entry.media_type !== "movie" && entry.media_type !== "tv")) {
            return;
          }
          const key = mediaKey(entry.media_type, entry.id);
          const existing = map.get(key);
          if (existing) {
            existing.isCrew = true;
            if (entry.job && !existing.roles.includes(entry.job)) {
              existing.roles.push(entry.job);
            }
          } else {
            map.set(
              key,
              Object.assign({}, entry, {
                isCast: false,
                isCrew: true,
                roles: entry.job ? [entry.job] : [entry.department || "Crew"]
              })
            );
          }
        });

        return Array.from(map.values());
      }
      
            function renderPersonModalContent() {
        const ps = state.personState;
        const content = $("person-detail-content");
        const person = ps.person;
        if (!content || !person) return;

        const portrait = getPosterUrl(person.profile_path, IMG_W342);
        const ageText = formatAge(person.birthday, person.deathday);
        const bioText = person.biography || "No biography available for this person on TMDB.";
        const isLongBio = bioText.length > 340;
        const shownBio =
          isLongBio && !ps.bioExpanded ? `${bioText.slice(0, 340).trim()}...` : bioText;

        const filteredCredits = ps.credits.filter((item) => {
          if (ps.filterMode === "movie") return item.media_type === "movie";
          if (ps.filterMode === "tv") return item.media_type === "tv";
          if (ps.filterMode === "cast") return Boolean(item.isCast);
          if (ps.filterMode === "crew") return Boolean(item.isCrew);
          return true;
        });

        filteredCredits.sort((a, b) => {
          if (ps.sortBy === "rating.desc") {
            return Number(b.vote_average || 0) - Number(a.vote_average || 0);
          }
          if (ps.sortBy === "release.desc") {
            return String(getReleaseDate(b)).localeCompare(String(getReleaseDate(a)));
          }
          return Number(b.popularity || 0) - Number(a.popularity || 0);
        });

        const filterChips = [
          { id: "all", label: `All (${ps.credits.length})` },
          {
            id: "movie",
            label: `Movies (${ps.credits.filter((c) => c.media_type === "movie").length})`
          },
          {
            id: "tv",
            label: `TV (${ps.credits.filter((c) => c.media_type === "tv").length})`
          },
          {
            id: "cast",
            label: `Acting (${ps.credits.filter((c) => c.isCast).length})`
          },
          {
            id: "crew",
            label: `Crew (${ps.credits.filter((c) => c.isCrew).length})`
          }
        ];

        const imdbId = person.external_ids && person.external_ids.imdb_id;

        content.innerHTML = `
          <div class="person-header-card">
            ${
              portrait
                ? `<img class="person-portrait" src="${escapeHtml(portrait)}" alt="${escapeHtml(
                    person.name
                  )}" />`
                : `<div class="person-portrait poster-fallback"><span>${escapeHtml(
                    person.name || "?"
                  )}</span></div>`
            }
            <div style="flex:1;min-width:0;">
              <h1 class="detail-title" style="font-size:1.45rem;">${escapeHtml(person.name)}</h1>
              <div class="person-meta-grid">
                ${
                  person.known_for_department
                    ? `<span>Known for: <strong>${escapeHtml(person.known_for_department)}</strong></span>`
                    : ""
                }
                ${
                  person.birthday
                    ? `<span>Born: <strong>${escapeHtml(
                        formatDateNice(person.birthday)
                      )}</strong>${ageText ? ` (${escapeHtml(ageText)})` : ""}</span>`
                    : ""
                }
                ${
                  person.place_of_birth
                    ? `<span>From: <strong>${escapeHtml(person.place_of_birth)}</strong></span>`
                    : ""
                }
                ${
                  person.deathday
                    ? `<span>Died: <strong>${escapeHtml(
                        formatDateNice(person.deathday)
                      )}</strong></span>`
                    : ""
                }
              </div>
              <p class="person-bio">${escapeHtml(shownBio)}</p>
              ${
                isLongBio
                  ? `<button type="button" class="rail-see-all js-person-bio-toggle" style="padding:4px 0;margin-bottom:8px;">${
                      ps.bioExpanded ? "Show less" : "Read full biography"
                    }</button>`
                  : ""
              }
              <div class="chips-wrap" style="margin-top:6px;">
                ${
                  imdbId
                    ? `<a class="external-link-pill" href="https://www.imdb.com/name/${encodeURIComponent(
                        imdbId
                      )}/" target="_blank" rel="noopener noreferrer">IMDb Profile ${ICONS.external(
                        13
                      )}</a>`
                    : ""
                }
                <a class="external-link-pill" href="https://www.themoviedb.org/person/${
                  person.id
                }" target="_blank" rel="noopener noreferrer">TMDB Profile ${ICONS.external(
          13
        )}</a>
              </div>
            </div>
          </div>

          <div class="detail-section-header" style="margin-top:22px;flex-wrap:wrap;gap:10px;">
            <h2 class="detail-section-title" style="margin:0;">Known For &amp; Filmography (${
              filteredCredits.length
            })</h2>
            <select id="person-sort-select" class="settings-select" style="padding:7px 10px;font-size:0.78rem;" aria-label="Sort filmography">
              <option value="popularity.desc" ${
                ps.sortBy === "popularity.desc" ? "selected" : ""
              }>Most Popular</option>
              <option value="rating.desc" ${
                ps.sortBy === "rating.desc" ? "selected" : ""
              }>Highest Rated</option>
              <option value="release.desc" ${
                ps.sortBy === "release.desc" ? "selected" : ""
              }>Newest First</option>
            </select>
          </div>

          <div class="active-chips-bar" style="padding:0 0 14px 0;">
            ${filterChips
              .map(
                (fc) => `
              <button type="button" class="chip-pill ${
                ps.filterMode === fc.id ? "active" : ""
              } js-person-filter" data-pfilter="${fc.id}">
                ${escapeHtml(fc.label)}
              </button>
            `
              )
              .join("")}
          </div>

          <div class="poster-grid">
            ${
              filteredCredits.length
                ? filteredCredits
                    .map((c) => renderPosterCard(c, { showMediaBadge: true }))
                    .join("")
                : `<div class="empty-state" style="grid-column:1 / -1;"><h3>No credits in this category</h3></div>`
            }
          </div>
        `;
      }

      function closePersonModal(skipHistory = false) {
        if (!skipHistory) {
          popLayerOrClose(closePersonModal);
          return;
        }
        abortRegistry.cancel("person");
        state.personState.open = false;
        closeAnimatedModal($("person-detail-modal"), () => {
          const btn = $("scroll-top-btn");
          if (!btn) return;
          if (state.detailState.open) {
            const detailEl = $("detail-modal");
            btn.classList.toggle("visible", !!detailEl && detailEl.scrollTop > 420);
          } else {
            btn.classList.toggle("visible", window.scrollY > 420);
          }
        });
      }

      /* ======================================================================
         14. FILTER BOTTOM SHEET, QUICK CONTEXT SHEET & SHORTCUTS MODAL
         ====================================================================== */
      function populateFilterSheetOptions(targetMode) {
        const genreSelect = $("filter-genre-select");
        const yearSelect = $("filter-year-select");
        const ratingSelect = $("filter-rating-select");
        const providerSelect = $("filter-provider-select");
        const languageSelect = $("filter-language-select");
        const sortSelect = $("filter-sort-select");
        const catalogFields = $("filter-catalog-only-fields");

        const isFavMode = targetMode === "favorites";
        const mediaType = isFavMode
          ? state.favoritesState.mediaFilter === "tv"
            ? "tv"
            : "movie"
          : targetMode === "tv"
            ? "tv"
            : "movie";

        if (catalogFields) {
          catalogFields.style.display = isFavMode ? "none" : "grid";
        }

        if (genreSelect) {
          const tiles = mediaType === "tv" ? GENRE_TILES_TV : GENRE_TILES_MOVIE;
          genreSelect.innerHTML =
            `<option value="">All Genres</option>` +
            tiles
              .map((g) => `<option value="${g.id}">${escapeHtml(g.name)}</option>`)
              .join("");
        }

        if (yearSelect) {
          const currentYear = new Date().getFullYear() + 1;
          let yearsHtml = `<option value="">All Years</option>`;
          for (let y = currentYear; y >= 1950; y -= 1) {
            yearsHtml += `<option value="${y}">${y}</option>`;
          }
          yearSelect.innerHTML = yearsHtml;
        }

        if (providerSelect) {
          providerSelect.innerHTML = FILTER_PROVIDERS.map(
            (p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`
          ).join("");
        }

        if (languageSelect) {
          languageSelect.innerHTML = FILTER_LANGUAGES.map(
            (l) => `<option value="${escapeHtml(l.code)}">${escapeHtml(l.name)}</option>`
          ).join("");
        }

        if (isFavMode) {
          const fs = state.favoritesState;
          if (genreSelect) genreSelect.value = fs.genreId || "";
          if (yearSelect) yearSelect.value = fs.year || "";
          if (ratingSelect) ratingSelect.value = String(fs.minRating || 0);
          if (sortSelect) {
            sortSelect.innerHTML = SORT_CYCLE_LIBRARY.map(
              (s) => `<option value="${s.value}">${escapeHtml(s.label)}</option>`
            ).join("");
            sortSelect.value = fs.sortBy || "added.desc";
          }
        } else {
          const cat = state.catalog[mediaType];
          if (genreSelect) genreSelect.value = cat.genreId || "";
          if (yearSelect) yearSelect.value = cat.year || "";
          if (ratingSelect) ratingSelect.value = String(cat.minRating || 0);
          if (providerSelect) providerSelect.value = cat.providerId || "";
          if (languageSelect) languageSelect.value = cat.language || "";
          if (sortSelect) {
            sortSelect.innerHTML = `
              <option value="popularity.desc">Most Popular</option>
              <option value="vote_average.desc">Highest Rated</option>
              <option value="release_date.desc">Newest Releases</option>
              <option value="vote_count.desc">Most Reviewed</option>
              <option value="title.asc">Title A–Z</option>
            `;
            sortSelect.value = cat.sortBy || "popularity.desc";
          }
        }
      }

      function openFilterSheet(targetMode) {
        state.filterTarget = targetMode;
        populateFilterSheetOptions(targetMode);
        openAnimatedSheet($("filter-sheet-backdrop"));
        pushLayerState("filter");
      }

      function closeFilterSheet(skipHistory = false) {
        if (!skipHistory) {
          popLayerOrClose(closeFilterSheet);
          return;
        }
        closeAnimatedSheet($("filter-sheet-backdrop"));
      }

      function applyFilterSheet() {
        const target = state.filterTarget;
        const genreSelect = $("filter-genre-select");
        const yearSelect = $("filter-year-select");
        const ratingSelect = $("filter-rating-select");
        const providerSelect = $("filter-provider-select");
        const languageSelect = $("filter-language-select");
        const sortSelect = $("filter-sort-select");

        if (target === "favorites") {
          const fs = state.favoritesState;
          fs.genreId = genreSelect ? genreSelect.value : "";
          fs.year = yearSelect ? yearSelect.value : "";
          fs.minRating = ratingSelect ? Number(ratingSelect.value || 0) : 0;
          fs.sortBy = sortSelect ? sortSelect.value : "added.desc";
          closeFilterSheet();
          renderFavoritesView();
          showToast("Library filters applied");
          return;
        }

        const mediaType = target === "tv" ? "tv" : "movie";
        const cat = state.catalog[mediaType];
        cat.genreId = genreSelect ? genreSelect.value : "";
        cat.genreName =
          genreSelect && genreSelect.value
            ? genreSelect.options[genreSelect.selectedIndex].text
            : "";
        cat.year = yearSelect ? yearSelect.value : "";
        cat.minRating = ratingSelect ? Number(ratingSelect.value || 0) : 0;
        cat.providerId = providerSelect ? providerSelect.value : "";
        cat.providerName =
          providerSelect && providerSelect.value
            ? providerSelect.options[providerSelect.selectedIndex].text
            : "";
        cat.language = languageSelect ? languageSelect.value : "";
        cat.sortBy = sortSelect ? sortSelect.value : "popularity.desc";
        cat.page = 1;

        closeFilterSheet();
        loadCatalog(mediaType, false);
        showToast("Filters applied");
      }

      function resetFilterSheetValues() {
        const genreSelect = $("filter-genre-select");
        const yearSelect = $("filter-year-select");
        const ratingSelect = $("filter-rating-select");
        const providerSelect = $("filter-provider-select");
        const languageSelect = $("filter-language-select");
        const sortSelect = $("filter-sort-select");

        if (genreSelect) genreSelect.value = "";
        if (yearSelect) yearSelect.value = "";
        if (ratingSelect) ratingSelect.value = "0";
        if (providerSelect) providerSelect.value = "";
        if (languageSelect) languageSelect.value = "";
        if (sortSelect) {
          sortSelect.value =
            state.filterTarget === "favorites" ? "added.desc" : "popularity.desc";
        }
      }

      /* Quick Context Action Sheet */
      function findItemInState(mediaType, id) {
        const targetKey = mediaKey(mediaType, id);
        const pools = [
          state.favorites,
          state.watchlist,
          state.recent,
          Object.values(state.diary || {}),
          state.catalog.movie.items,
          state.catalog.tv.items,
          state.searchState.results,
          state.heroSlides,
          state.detailState.recommendations,
          state.detailState.similar,
          state.personState.credits,
          state.detailState.collection && Array.isArray(state.detailState.collection.parts)
            ? state.detailState.collection.parts
            : [],
          state.detailState.item ? [state.detailState.item] : []
        ];
        Object.values(state.homeRailsData).forEach((arr) => {
          if (Array.isArray(arr)) pools.push(arr);
        });

        for (let i = 0; i < pools.length; i += 1) {
          const arr = pools[i];
          if (!Array.isArray(arr)) continue;
          const found = arr.find(
            (it) => it && mediaKey(getMediaType(it, mediaType), it.id) === targetKey
          );
          if (found) return found;
        }
        return { id: Number(id), media_type: mediaType, title: "Title" };
      }

      function openContextSheet(mediaType, id) {
        const item = findItemInState(mediaType, id);
        if (!item || !item.id) return;
        const mType = getMediaType(item, mediaType);
        state.contextItem = Object.assign({}, item, { media_type: mType });

        const headerEl = $("context-sheet-header");
        const actionsEl = $("context-sheet-actions");
        if (!headerEl || !actionsEl) return;

        const title = getTitle(state.contextItem);
        const year = getYear(state.contextItem);
        const score = Number(state.contextItem.vote_average || 0);
        const posterUrl = getPosterUrl(state.contextItem.poster_path, IMG_W185);
        const fav = isFavorited(mType, id);
        const inWl = isInWatchlist(mType, id);
        const isRecent = state.recent.some(
          (r) => mediaKey(getMediaType(r), r.id) === mediaKey(mType, id)
        );

        headerEl.innerHTML = `
          ${
            posterUrl
              ? `<img src="${escapeHtml(
                  posterUrl
                )}" alt="${escapeHtml(
                  title
                )}" style="width:46px;height:68px;object-fit:cover;border-radius:8px;flex-shrink:0;" />`
              : `<div class="poster-fallback" style="width:46px;height:68px;border-radius:8px;flex-shrink:0;"><span>${escapeHtml(
                  title.slice(0, 6)
                )}</span></div>`
          }
          <div style="min-width:0;">
            <div style="font-size:0.98rem;font-weight:700;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(
              title
            )}</div>
            <div style="font-size:0.78rem;color:var(--text-secondary);margin-top:3px;">
              ${mType === "tv" ? "TV Series" : "Movie"}${year ? ` • ${escapeHtml(year)}` : ""}${
          score > 0 ? ` • ★ ${score.toFixed(1)}` : ""
        }
            </div>
          </div>
        `;

        actionsEl.innerHTML = `
          <button type="button" class="context-action-btn js-ctx-watch">
            ${ICONS.play(17)}
            <span>Watch Now (Multi-Server Player)</span>
          </button>
          <button type="button" class="context-action-btn js-ctx-details">
            ${ICONS.info(17)}
            <span>View Full Details, Cast &amp; Reviews</span>
          </button>
          <button type="button" class="context-action-btn js-ctx-fav">
            ${fav ? ICONS.heartFilled(17) : ICONS.heartOutline(17)}
            <span>${fav ? "Remove from Favorites" : "Add to Favorites"}</span>
          </button>
          <button type="button" class="context-action-btn js-ctx-watchlist">
            ${inWl ? ICONS.bookmarkFilled(17) : ICONS.bookmarkOutline(17)}
            <span>${inWl ? "Remove from Watchlist" : "Save to Watchlist"}</span>
          </button>
          <button type="button" class="context-action-btn js-ctx-share">
            ${ICONS.external(16)}
            <span>Share Title Link</span>
          </button>
          ${
            isRecent
              ? `<button type="button" class="context-action-btn danger js-ctx-remove-recent">
                  ${ICONS.trash(16)}
                  <span>Remove from Recently Watched</span>
                </button>`
              : ""
          }
        `;

        openAnimatedSheet($("context-sheet-backdrop"));
        pushLayerState("context");
      }

      function closeContextSheet(skipHistory = false) {
        if (!skipHistory) {
          popLayerOrClose(closeContextSheet);
          return;
        }
        state.contextItem = null;
        closeAnimatedSheet($("context-sheet-backdrop"));
      }

      function openShortcutsModal() {
        openAnimatedModal($("shortcuts-modal"));
        pushLayerState("shortcuts");
      }

      function closeShortcutsModal(skipHistory = false) {
        if (!skipHistory) {
          popLayerOrClose(closeShortcutsModal);
          return;
        }
        closeAnimatedModal($("shortcuts-modal"));
      }

      async function shareMediaItem(item) {
        if (!item || !item.id) return;
        const mType = getMediaType(item);
        const title = getTitle(item);
        const year = getYear(item);
        const shareUrl = `https://www.themoviedb.org/${mType}/${item.id}`;
        const shareText = `${title}${year ? ` (${year})` : ""} — Explore on CineVault`;

        if (navigator.share) {
          try {
            await navigator.share({ title, text: shareText, url: shareUrl });
            return;
          } catch (err) {
            if (err && err.name === "AbortError") return;
          }
        }

        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          try {
            await navigator.clipboard.writeText(`${title} — ${shareUrl}`);
            showToast("Link copied to clipboard");
            return;
          } catch (_err) {
            // fallback
          }
        }
        showToast(shareUrl);
      }

      /* ======================================================================
         15. LIVE SETTINGS ENGINE, NAVIGATION & GLOBAL EVENT DELEGATION
         ====================================================================== */
      function applySettingsToDOM() {
        const s = state.settings;
        const body = document.body;
        if (!body) return;

        const validDensities = ["native", "dense", "single"];
        const density = validDensities.includes(s.density) ? s.density : "native";
        body.setAttribute("data-density", density);
        body.classList.toggle("show-rating-badges", Boolean(s.showRatingBadge));
        body.classList.toggle("show-quick-hearts", Boolean(s.showQuickHeart));
        body.classList.toggle("reduced-motion", Boolean(s.reducedMotion));

        document.documentElement.style.scrollBehavior =
          s.smoothScroll && !s.reducedMotion ? "smooth" : "auto";
        document.documentElement.style.setProperty(
          "--profile-color",
          s.avatarColor || "#16a34a"
        );

        const cleanName = String(s.profileName || "User").trim() || "User";
        const avatarEl = $("home-profile-avatar");
        const nameEl = $("home-profile-name");
        if (avatarEl) {
          avatarEl.textContent = cleanName.charAt(0).toUpperCase();
          avatarEl.style.backgroundColor = s.avatarColor || "#16a34a";
        }
        if (nameEl) {
          nameEl.textContent = cleanName;
        }
      }

      function renderSettingsControls() {
        const s = state.settings;
        const nameInput = $("setting-profile-name");
        if (nameInput) {
          nameInput.value = s.profileName || "";
        }

        const swatchesEl = $("setting-avatar-colors");
        if (swatchesEl) {
          swatchesEl.innerHTML = AVATAR_COLORS.map(
            (c) => `
            <button type="button" class="color-swatch-btn ${
              String(s.avatarColor).toLowerCase() === c.hex.toLowerCase() ? "active" : ""
            } js-avatar-color" data-color="${c.hex}" style="background:${c.hex};" aria-label="${
              c.label
            }" title="${c.label}"></button>
          `
          ).join("");
        }

        const serverSelect = $("setting-default-server");
        if (serverSelect) {
          serverSelect.innerHTML = STREAM_SERVERS.map(
            (srv) =>
              `<option value="${srv.id}" ${
                s.defaultServerId === srv.id ? "selected" : ""
              }>${escapeHtml(srv.name)} (${escapeHtml(srv.badge)})</option>`
          ).join("");
        }

        const regionSelect = $("setting-watch-region");
        if (regionSelect) {
          regionSelect.innerHTML = WATCH_REGIONS.map(
            (r) =>
              `<option value="${r.code}" ${
                s.watchRegion === r.code ? "selected" : ""
              }>${escapeHtml(r.name)} (${r.code})</option>`
          ).join("");
        }

        const densitySelect = $("setting-density");
        if (densitySelect) {
          densitySelect.value = s.density || "native";
        }

        const toggleMap = {
          "setting-autoplay": Boolean(s.autoplayStream),
          "setting-track-episodes": Boolean(s.trackEpisodes),
          "setting-show-rating": Boolean(s.showRatingBadge),
          "setting-show-heart": Boolean(s.showQuickHeart),
          "setting-recent-rail": Boolean(s.showRecentRail),
          "setting-top10-rails": Boolean(s.showTop10Rails),
          "setting-anime-rail": Boolean(s.showAnimeRail),
          "setting-streaming-rails": Boolean(s.showStreamingRails),
          "setting-smooth-scroll": Boolean(s.smoothScroll),
          "setting-reduced-motion": Boolean(s.reducedMotion)
        };

        Object.entries(toggleMap).forEach(([id, val]) => {
          const el = $(id);
          if (el) {
            el.setAttribute("aria-checked", String(val));
          }
        });

        syncLibraryBadges();
      }

      function updateSetting(key, value, options = {}) {
        state.settings[key] = value;
        safeStorageSet(STORAGE_KEYS.settings, state.settings);
        applySettingsToDOM();
        if (options.rerenderRails && state.homeLoaded) {
          renderHomeRailsFromState();
        }
        if (options.restartHero) {
          restartHeroAutoTimer();
        }
        if (options.refreshDetailProviders && state.detailState.open && state.detailState.providers) {
          renderWatchProvidersSection();
        }
        if (options.reloadHome && state.homeLoaded) {
          loadHomeDiscovery(true);
        }
      }

      function switchTab(tabName, options = {}) {
        const validTabs = ["home", "movies", "tv", "favorites", "settings", "search"];
        const nextTab = validTabs.includes(tabName) ? tabName : "home";

        if (state.activeTab !== "search" && nextTab === "search") {
          state.previousTab = state.activeTab;
        }
        state.activeTab = nextTab;

        document.querySelectorAll(".view-panel").forEach((panel) => {
          panel.classList.toggle("active", panel.id === `view-${nextTab}`);
        });

        document.querySelectorAll(".nav-tab, .nav-item").forEach((btn) => {
          const btnTab = btn.getAttribute("data-tab");
          btn.classList.toggle("active", btnTab === nextTab);
        });

        window.scrollTo({
          top: 0,
          behavior: state.settings.smoothScroll && !state.settings.reducedMotion ? "smooth" : "auto"
        });

        const homeTopbar = $("home-topbar");
        if (homeTopbar) homeTopbar.classList.toggle("scrolled", nextTab !== "home");
        const stb = $("scroll-top-btn");
        if (stb && !state.detailState.open && !state.personState.open) {
          stb.classList.remove("visible");
        }

        if (nextTab === "home") {
          if (!state.homeLoaded) {
            loadHomeDiscovery(false);
          } else {
            restartHeroAutoTimer();
          }
        } else if (nextTab === "movies") {
          if (!state.catalog.movie.items.length && !state.catalog.movie.loading) {
            loadCatalog("movie", false);
          } else {
            renderCatalogControls("movie");
          }
        } else if (nextTab === "tv") {
          if (!state.catalog.tv.items.length && !state.catalog.tv.loading) {
            loadCatalog("tv", false);
          } else {
            renderCatalogControls("tv");
          }
        } else if (nextTab === "favorites") {
          renderFavoritesView();
        } else if (nextTab === "search") {
          renderSearchDiscoverySections();
          setTimeout(() => {
            const inp = $("search-input");
            if (inp && window.innerWidth >= 768) {
              try {
                inp.focus({ preventScroll: true });
              } catch (_err) {
                inp.focus();
              }
            }
          }, 60);
        } else if (nextTab === "settings") {
          renderSettingsControls();
        }

        if (!options.skipHistory && nextTab === "search") {
          pushLayerState("search");
        }
      }

      function bindStaticEvents() {
        document.querySelectorAll(".nav-tab, .nav-item").forEach((btn) => {
          btn.addEventListener("click", () => {
            const tab = btn.getAttribute("data-tab");
            if (tab) switchTab(tab);
          });
        });

        document.querySelectorAll(".js-open-search").forEach((btn) => {
          btn.addEventListener("click", () => switchTab("search"));
        });

        const searchBackBtn = $("search-back-btn");
        if (searchBackBtn) {
          searchBackBtn.addEventListener("click", () => {
            switchTab(state.previousTab || "home", { skipHistory: true });
          });
        }

        const profileBtn = $("home-profile-btn");
        if (profileBtn) {
          profileBtn.addEventListener("click", () => {
            switchTab("settings");
            setTimeout(() => {
              const sec = $("settings-profile-section");
              if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
              const inp = $("setting-profile-name");
              if (inp) inp.focus();
            }, 80);
          });
        }

        const shortcutsBtn = $("home-shortcuts-btn");
        if (shortcutsBtn) shortcutsBtn.addEventListener("click", openShortcutsModal);
        const shortcutsCloseBtn = $("shortcuts-close-btn");
        const shortcutsModal = $("shortcuts-modal");
        if (shortcutsCloseBtn) {
          shortcutsCloseBtn.addEventListener("click", () => closeShortcutsModal(false));
        }
        if (shortcutsModal) {
          shortcutsModal.addEventListener("click", (e) => {
            if (e.target === shortcutsModal) closeShortcutsModal(false);
          });
        }

        const heroPrev = $("hero-prev-btn");
        const heroNext = $("hero-next-btn");
        if (heroPrev) heroPrev.addEventListener("click", () => setHeroSlide(state.heroIndex - 1, true));
        if (heroNext) heroNext.addEventListener("click", () => setHeroSlide(state.heroIndex + 1, true));

        const moviesSortBtn = $("movies-sort-btn");
        const tvSortBtn = $("tv-sort-btn");
        const favSortBtn = $("favorites-sort-btn");
        const searchSortBtn = $("search-sort-btn");
        if (moviesSortBtn) moviesSortBtn.addEventListener("click", () => cycleCatalogSort("movie"));
        if (tvSortBtn) tvSortBtn.addEventListener("click", () => cycleCatalogSort("tv"));
        if (favSortBtn) favSortBtn.addEventListener("click", cycleFavoritesSort);
        if (searchSortBtn) {
          searchSortBtn.addEventListener("click", () => {
            state.searchState.sortDesc = !state.searchState.sortDesc;
            renderSearchResults();
            showToast(
              state.searchState.sortDesc ? "Relevance order" : "Sorted by Highest Rating"
            );
          });
        }

        const moviesFilterBtn = $("movies-filter-btn");
        const tvFilterBtn = $("tv-filter-btn");
        const favFilterBtn = $("favorites-filter-btn");
        if (moviesFilterBtn) {
          moviesFilterBtn.addEventListener("click", () => openFilterSheet("movie"));
        }
        if (tvFilterBtn) {
          tvFilterBtn.addEventListener("click", () => openFilterSheet("tv"));
        }
        if (favFilterBtn) {
          favFilterBtn.addEventListener("click", () => openFilterSheet("favorites"));
        }

        const filterCloseBtn = $("filter-close-btn");
        const filterApplyBtn = $("filter-apply-btn");
        const filterResetBtn = $("filter-reset-btn");
        const filterBackdrop = $("filter-sheet-backdrop");
        if (filterCloseBtn) {
          filterCloseBtn.addEventListener("click", () => closeFilterSheet(false));
        }
        if (filterApplyBtn) filterApplyBtn.addEventListener("click", applyFilterSheet);
        if (filterResetBtn) filterResetBtn.addEventListener("click", resetFilterSheetValues);
        if (filterBackdrop) {
          filterBackdrop.addEventListener("click", (e) => {
            if (e.target === filterBackdrop) closeFilterSheet(false);
          });
        }

        const ctxBackdrop = $("context-sheet-backdrop");
        if (ctxBackdrop) {
          ctxBackdrop.addEventListener("click", (e) => {
            if (e.target === ctxBackdrop) closeContextSheet(false);
          });
        }

        const moviesLoadMore = $("movies-load-more-btn");
        const tvLoadMore = $("tv-load-more-btn");
        const searchLoadMore = $("search-load-more-btn");
        if (moviesLoadMore) {
          moviesLoadMore.addEventListener("click", () => loadCatalog("movie", true));
        }
        if (tvLoadMore) {
          tvLoadMore.addEventListener("click", () => loadCatalog("tv", true));
        }
        if (searchLoadMore) {
          searchLoadMore.addEventListener("click", () =>
            executeSearch(state.searchState.query, true)
          );
        }

        const searchInput = $("search-input");
        const searchClearBtn = $("search-clear-btn");
        const voiceSearchBtn = $("voice-search-btn");
        const globalToggle = $("global-search-toggle");
        const clearRecentInline = $("clear-recent-searches-inline");
        const genreTargetWrap = $("search-genre-target");

        if (searchInput) {
          searchInput.addEventListener("input", (e) => {
            const val = e.target.value;
            state.searchState.query = val;
            renderSearchDiscoverySections();
            if (!val.trim()) {
              state.searchState.results = [];
              state.searchState.people = [];
              abortRegistry.cancel("search");
              return;
            }
            debouncedExecuteSearch(val);
          });
          searchInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              executeSearch(searchInput.value, false);
            }
          });
        }

        if (searchClearBtn) {
          searchClearBtn.addEventListener("click", () => {
            if (searchInput) searchInput.value = "";
            state.searchState.query = "";
            state.searchState.results = [];
            state.searchState.people = [];
            abortRegistry.cancel("search");
            renderSearchDiscoverySections();
            if (searchInput) searchInput.focus();
          });
        }

        if (voiceSearchBtn) {
          voiceSearchBtn.addEventListener("click", triggerVoiceSearch);
        }

        if (globalToggle) {
          globalToggle.addEventListener("click", () => {
            state.searchState.globalSearch = !state.searchState.globalSearch;
            renderSearchDiscoverySections();
            if (state.searchState.query.trim()) {
              executeSearch(state.searchState.query, false);
            }
          });
        }

        if (clearRecentInline) {
          clearRecentInline.addEventListener("click", () => {
            state.recentSearches = [];
            persistSearches();
            renderSearchDiscoverySections();
            showToast("Recent searches cleared");
          });
        }

        if (genreTargetWrap) {
          genreTargetWrap.addEventListener("click", (e) => {
            const btn = e.target.closest(".segmented-mini-btn");
            if (!btn) return;
            const target = btn.getAttribute("data-target");
            if (!target) return;
            state.searchState.genreTarget = target;
            genreTargetWrap.querySelectorAll(".segmented-mini-btn").forEach((b) => {
              b.classList.toggle("active", b === btn);
            });
            renderSearchDiscoverySections();
          });
        }

        const detailBackBtn = $("detail-back-btn");
        const detailFavBtn = $("detail-fav-btn");
        const detailWlBtn = $("detail-watchlist-btn");
        const detailShareBtn = $("detail-share-btn");

        if (detailBackBtn) {
          detailBackBtn.addEventListener("click", () => closeDetailModal(false));
        }
        if (detailFavBtn) {
          detailFavBtn.addEventListener("click", () => {
            if (state.detailState.item) {
              toggleFavorite(state.detailState.item);
            }
          });
        }
        if (detailWlBtn) {
          detailWlBtn.addEventListener("click", () => {
            if (state.detailState.item) {
              toggleWatchlist(state.detailState.item);
            }
          });
        }
        if (detailShareBtn) {
          detailShareBtn.addEventListener("click", () => {
            if (state.detailState.item) {
              shareMediaItem(state.detailState.item);
            }
          });
        }

        const personBackBtn = $("person-back-btn");
        if (personBackBtn) {
          personBackBtn.addEventListener("click", () => closePersonModal(false));
        }

        const trailerCloseBtn = $("trailer-close-btn");
        const trailerModal = $("trailer-modal");
        if (trailerCloseBtn) {
          trailerCloseBtn.addEventListener("click", () => closeTrailerModal(false));
        }
        if (trailerModal) {
          trailerModal.addEventListener("click", (e) => {
            if (e.target === trailerModal) closeTrailerModal(false);
          });
        }

        const lbCloseBtn = $("lightbox-close-btn");
        const lbPrevBtn = $("lightbox-prev-btn");
        const lbNextBtn = $("lightbox-next-btn");
        const lbModal = $("lightbox-modal");
        if (lbCloseBtn) lbCloseBtn.addEventListener("click", () => closeLightbox(false));
        if (lbPrevBtn) lbPrevBtn.addEventListener("click", () => stepLightbox(-1));
        if (lbNextBtn) lbNextBtn.addEventListener("click", () => stepLightbox(1));
        if (lbModal) {
          lbModal.addEventListener("click", (e) => {
            if (e.target === lbModal) closeLightbox(false);
          });
        }

        const nameSettingInput = $("setting-profile-name");
        if (nameSettingInput) {
          nameSettingInput.addEventListener("input", (e) => {
            updateSetting("profileName", e.target.value);
          });
        }

        const serverSettingSelect = $("setting-default-server");
        if (serverSettingSelect) {
          serverSettingSelect.addEventListener("change", (e) => {
            updateSetting("defaultServerId", e.target.value);
            showToast("Default stream server updated");
          });
        }

        const regionSettingSelect = $("setting-watch-region");
        if (regionSettingSelect) {
          regionSettingSelect.addEventListener("change", (e) => {
            updateSetting("watchRegion", e.target.value, { reloadHome: true });
            showToast(`Watch region set to ${e.target.value}`);
          });
        }

        const densitySettingSelect = $("setting-density");
        if (densitySettingSelect) {
          densitySettingSelect.addEventListener("change", (e) => {
            updateSetting("density", e.target.value);
          });
        }

        const switchBindings = [
          { id: "setting-autoplay", key: "autoplayStream", opts: {} },
          { id: "setting-track-episodes", key: "trackEpisodes", opts: {} },
          { id: "setting-show-rating", key: "showRatingBadge", opts: {} },
          { id: "setting-show-heart", key: "showQuickHeart", opts: {} },
          { id: "setting-recent-rail", key: "showRecentRail", opts: { rerenderRails: true } },
          { id: "setting-top10-rails", key: "showTop10Rails", opts: { rerenderRails: true } },
          { id: "setting-anime-rail", key: "showAnimeRail", opts: { rerenderRails: true } },
          {
            id: "setting-streaming-rails",
            key: "showStreamingRails",
            opts: { rerenderRails: true }
          },
          { id: "setting-smooth-scroll", key: "smoothScroll", opts: {} },
          {
            id: "setting-reduced-motion",
            
                        key: "reducedMotion",
            opts: { restartHero: true }
          }
        ];

        switchBindings.forEach(({ id, key, opts }) => {
          const btn = $(id);
          if (!btn) return;
          btn.addEventListener("click", () => {
            const nextVal = !Boolean(state.settings[key]);
            btn.setAttribute("aria-checked", String(nextVal));
            updateSetting(key, nextVal, opts);
          });
        });

        const clearRecentBtn = $("clear-recent-btn");
        const clearFavBtn = $("clear-fav-btn");
        const clearDiaryBtn = $("clear-diary-btn");
        const clearSearchesBtn = $("clear-searches-btn");
        const exportBtn = $("export-backup-btn");
        const importBtn = $("import-backup-btn");
        const importInput = $("import-file-input");
        const resetSettingsBtn = $("reset-settings-btn");

        if (clearRecentBtn) {
          clearRecentBtn.addEventListener("click", () => {
            state.recent = [];
            persistRecent();
            renderRecentlyWatchedRail();
            showToast("Recently Watched cleared");
          });
        }
        if (clearFavBtn) {
          clearFavBtn.addEventListener("click", () => {
            state.favorites = [];
            state.watchlist = [];
            persistFavorites();
            persistWatchlist();
            if (state.activeTab === "favorites") renderFavoritesView();
            showToast("Favorites & Watchlist cleared");
          });
        }
        if (clearDiaryBtn) {
          clearDiaryBtn.addEventListener("click", () => {
            state.diary = {};
            state.episodesProgress = {};
            persistDiary();
            persistEpisodesProgress();
            if (state.activeTab === "favorites") renderFavoritesView();
            showToast("Diary & episode progress cleared");
          });
        }
        if (clearSearchesBtn) {
          clearSearchesBtn.addEventListener("click", () => {
            state.recentSearches = [];
            persistSearches();
            renderSearchDiscoverySections();
            showToast("Recent searches cleared");
          });
        }

        if (exportBtn) {
          exportBtn.addEventListener("click", () => {
            try {
              const jsonStr = JSON.stringify(buildBackupPayload(), null, 2);
              const blob = new Blob([jsonStr], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              const stamp = new Date().toISOString().slice(0, 10);
              a.href = url;
              a.download = `cinevault-backup-${stamp}.json`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(() => URL.revokeObjectURL(url), 1200);
              showToast("JSON backup exported");
            } catch (_err) {
              showToast("Could not export backup");
            }
          });
        }

        if (importBtn && importInput) {
          importBtn.addEventListener("click", () => importInput.click());
          importInput.addEventListener("change", (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
              try {
                const parsed = JSON.parse(String(ev.target.result || "{}"));
                restoreBackupPayload(parsed);
              } catch (err) {
                showToast(
                  err && err.message ? err.message : "Invalid backup JSON file"
                );
              } finally {
                importInput.value = "";
              }
            };
            reader.readAsText(file);
          });
        }

        if (resetSettingsBtn) {
          resetSettingsBtn.addEventListener("click", () => {
            state.settings = Object.assign({}, DEFAULT_SETTINGS);
            safeStorageSet(STORAGE_KEYS.settings, state.settings);
            applySettingsToDOM();
            renderSettingsControls();
            if (state.homeLoaded) renderHomeRailsFromState();
            showToast("Settings reset to defaults");
          });
        }

        const scrollTopBtn = $("scroll-top-btn");
        if (scrollTopBtn) {
          scrollTopBtn.addEventListener("click", () => {
            if (state.detailState.open) {
              $("detail-modal").scrollTo({ top: 0, behavior: "smooth" });
            } else if (state.personState.open) {
              $("person-detail-modal").scrollTo({ top: 0, behavior: "smooth" });
            } else {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          });
        }

        window.addEventListener(
          "scroll",
          () => {
            const topbar = $("home-topbar");
            if (topbar) topbar.classList.toggle("scrolled", window.scrollY > 24);
            if (!scrollTopBtn) return;
            if (!state.detailState.open && !state.personState.open) {
              scrollTopBtn.classList.toggle("visible", window.scrollY > 420);
            }
          },
          { passive: true }
        );

        const detailModalEl = $("detail-modal");
        if (detailModalEl && scrollTopBtn) {
          detailModalEl.addEventListener(
            "scroll",
            () => {
              if (!state.detailState.open || state.personState.open) return;
              scrollTopBtn.classList.toggle("visible", detailModalEl.scrollTop > 420);
            },
            { passive: true }
          );
        }

        const personModalEl = $("person-detail-modal");
        if (personModalEl && scrollTopBtn) {
          personModalEl.addEventListener(
            "scroll",
            () => {
              if (!state.personState.open) return;
              scrollTopBtn.classList.toggle("visible", personModalEl.scrollTop > 420);
            },
            { passive: true }
          );
        }

        document.addEventListener("fullscreenchange", () => {
          const ds = state.detailState;
          if (!document.fullscreenElement && ds.pseudoFullscreen) {
            ds.pseudoFullscreen = false;
            const card = $("detail-player-card");
            const modal = $("detail-modal");
            const fsBtn = $("player-fullscreen-btn");
            if (card) card.classList.remove("pseudo-fullscreen");
            if (modal) modal.classList.remove("player-fs-lock");
            if (fsBtn) fsBtn.innerHTML = `${ICONS.expand(14)}<span>Fullscreen</span>`;
          }
        });

        window.addEventListener("online", () => {
          state.isOnline = true;
          const pill = $("offline-pill");
          if (pill) pill.classList.remove("visible");
          showToast("Back online");
          if (!state.homeLoaded) loadHomeDiscovery(false);
        });

        window.addEventListener("offline", () => {
          state.isOnline = false;
          const pill = $("offline-pill");
          if (pill) pill.classList.add("visible");
          showToast("Offline mode — showing cached & saved items");
        });

        document.addEventListener("click", handleGlobalDelegatedClick);
        document.addEventListener("keydown", handleGlobalDelegatedKeydown);
        document.addEventListener("change", handleGlobalDelegatedChange);
        document.addEventListener("input", handleGlobalDelegatedInput);
      }

      function handleGlobalDelegatedClick(e) {
        const target = e.target;
        if (!target || !(target instanceof Element)) return;

        const retryBtn = target.closest(".js-retry-action");
        if (retryBtn) {
          const action = retryBtn.getAttribute("data-retry");
          const payload = retryBtn.getAttribute("data-payload") || "";
          if (action === "home") loadHomeDiscovery(true);
          else if (action === "catalog_movie") loadCatalog("movie", false);
          else if (action === "catalog_tv") loadCatalog("tv", false);
          else if (action === "search") executeSearch(state.searchState.query, false);
          else if (action === "detail" && payload) {
            const [mT, idStr] = payload.split(":");
            openMediaDetail(mT, Number(idStr));
          } else if (action === "season" && payload) {
            fetchAndRenderSeason(Number(payload));
          } else if (action === "person" && payload) {
            openPersonDetail(Number(payload));
          }
          return;
        }

        const heroDot = target.closest(".hero-dot");
        if (heroDot) {
          const idx = Number(heroDot.getAttribute("data-hero-dot"));
          setHeroSlide(idx, true);
          return;
        }

        const heroWatch = target.closest(".js-hero-watch");
        if (heroWatch) {
          openMediaDetail(
            heroWatch.getAttribute("data-type"),
            Number(heroWatch.getAttribute("data-id")),
            true
          );
          return;
        }

        const heroInfo = target.closest(".js-hero-info");
        if (heroInfo) {
          openMediaDetail(
            heroInfo.getAttribute("data-type"),
            Number(heroInfo.getAttribute("data-id")),
            null
          );
          return;
        }

        const heroFav = target.closest(".js-hero-fav");
        if (heroFav) {
          const mType = heroFav.getAttribute("data-type");
          const id = Number(heroFav.getAttribute("data-id"));
          toggleFavorite(findItemInState(mType, id));
          return;
        }

        const heroWl = target.closest(".js-hero-watchlist");
        if (heroWl) {
          const mType = heroWl.getAttribute("data-type");
          const id = Number(heroWl.getAttribute("data-id"));
          toggleWatchlist(findItemInState(mType, id));
          return;
        }

        const nfToggle = target.closest(".js-netflix-toggle");
        if (nfToggle) {
          const mode = nfToggle.getAttribute("data-mode");
          if (mode && state.netflixRailMode !== mode) {
            state.netflixRailMode = mode;
            renderHomeRailsFromState();
          }
          return;
        }

        const railScrollBtn = target.closest(".js-rail-scroll");
        if (railScrollBtn) {
          const dir = Number(railScrollBtn.getAttribute("data-dir") || 1);
          const wrap = railScrollBtn.closest(".rail-track-wrap");
          const track = wrap ? wrap.querySelector(".rail-track") : null;
          if (track) {
            const dist = Math.max(240, Math.round(track.clientWidth * 0.78)) * dir;
            track.scrollBy({
              left: dist,
              behavior:
                state.settings.smoothScroll && !state.settings.reducedMotion ? "smooth" : "auto"
            });
          }
          return;
        }

        const seeAllBtn = target.closest(".js-rail-see-all");
        if (seeAllBtn) {
          const act = seeAllBtn.getAttribute("data-action") || "";
          const parts = act.split(":");
          if (parts[0] === "provider") {
            openCatalogWithProvider(
              parts[1] || "movie",
              parts[2] || "",
              parts.slice(3).join(":") || "Streaming"
            );
          } else if (parts[0] === "movie" || parts[0] === "tv") {
            openCatalogWithPreset(parts[0], parts[1] || "popular");
          }
          return;
        }

        const presetBtn = target.closest(".js-catalog-preset");
        if (presetBtn) {
          const mediaType = presetBtn.getAttribute("data-media");
          const preset = presetBtn.getAttribute("data-preset");
          if (mediaType && preset) {
            resetCatalogFilters(mediaType, preset);
            loadCatalog(mediaType, false);
          }
          return;
        }

        const rmCatFilter = target.closest(".js-remove-catalog-filter");
        if (rmCatFilter) {
          const mediaType = rmCatFilter.getAttribute("data-media");
          const key = rmCatFilter.getAttribute("data-key");
          if (mediaType && key) {
            const cat = state.catalog[mediaType];
            if (key === "minRating") cat.minRating = 0;
            else if (key === "sortBy") cat.sortBy = "popularity.desc";
            else {
              cat[key] = "";
              if (key === "genreId") cat.genreName = "";
              if (key === "providerId") cat.providerName = "";
              if (key === "keywordId") cat.keywordName = "";
              if (key === "companyId") cat.companyName = "";
            }
            cat.page = 1;
            loadCatalog(mediaType, false);
          }
          return;
        }

        const clearCatFilter = target.closest(".js-clear-catalog-filters");
        if (clearCatFilter) {
          const mediaType = clearCatFilter.getAttribute("data-media") || "movie";
          resetCatalogFilters(mediaType, "popular");
          loadCatalog(mediaType, false);
          return;
        }

        const favColBtn = target.closest(".js-fav-collection");
        if (favColBtn) {
          state.favoritesState.collection = favColBtn.getAttribute("data-col") || "favorites";
          renderFavoritesView();
          return;
        }

        const favTypeBtn = target.closest(".js-fav-type");
        if (favTypeBtn) {
          state.favoritesState.mediaFilter = favTypeBtn.getAttribute("data-mfilter") || "all";
          renderFavoritesView();
          return;
        }

        const resetFavBtn = target.closest(".js-reset-fav-filters");
        if (resetFavBtn) {
          state.favoritesState.mediaFilter = "all";
          state.favoritesState.genreId = "";
          state.favoritesState.year = "";
          state.favoritesState.minRating = 0;
          renderFavoritesView();
          return;
        }

        const navShortcut = target.closest(".js-nav-shortcut");
        if (navShortcut) {
          const tab = navShortcut.getAttribute("data-tab");
          if (tab) {
            const targetTab = tab === "movie" ? "movies" : tab;
            switchTab(targetTab);
            if (targetTab === "movies") loadCatalog("movie", false);
            else if (targetTab === "tv") loadCatalog("tv", false);
          }
          return;
        }

        const removeRecentSearch = target.closest(".js-remove-recent-search");
        if (removeRecentSearch) {
          e.stopPropagation();
          const idx = Number(removeRecentSearch.getAttribute("data-index"));
          if (idx >= 0 && idx < state.recentSearches.length) {
            state.recentSearches.splice(idx, 1);
            persistSearches();
            renderSearchDiscoverySections();
          }
          return;
        }

        const runRecentBtn = target.closest(".js-run-recent-search");
        if (runRecentBtn) {
          const q = runRecentBtn.getAttribute("data-query") || "";
          const inp = $("search-input");
          if (inp) inp.value = q;
          executeSearch(q, false);
          return;
        }

        const searchScopeBtn = target.closest(".js-search-scope");
        if (searchScopeBtn) {
          const sc = searchScopeBtn.getAttribute("data-scope") || "all";
          state.searchState.scope = sc;
          if (sc !== "movie") state.searchState.globalSearch = true;
          renderSearchDiscoverySections();
          if (state.searchState.query.trim()) {
            executeSearch(state.searchState.query, false);
          }
          return;
        }

        const genreTileBtn = target.closest(".js-search-genre-tile");
        if (genreTileBtn) {
          const mType = genreTileBtn.getAttribute("data-target") || "movie";
          const gId = genreTileBtn.getAttribute("data-genre-id");
          const gName = genreTileBtn.getAttribute("data-genre-name");
          if (gId) openCatalogWithGenre(mType, gId, gName);
          return;
        }

        const quickHeart = target.closest(".js-quick-heart");
        if (quickHeart) {
          e.stopPropagation();
          const mType = quickHeart.getAttribute("data-type");
          const id = Number(quickHeart.getAttribute("data-id"));
          toggleFavorite(findItemInState(mType, id));
          return;
        }

        const ctxTrigger = target.closest(".js-context-trigger");
        if (ctxTrigger) {
          e.stopPropagation();
          const mType = ctxTrigger.getAttribute("data-type");
          const id = Number(ctxTrigger.getAttribute("data-id"));
          openContextSheet(mType, id);
          return;
        }

        if (target.closest(".js-ctx-watch")) {
          const item = state.contextItem;
          closeContextSheet(true);
          if (item) openMediaDetail(getMediaType(item), item.id, true);
          return;
        }
        if (target.closest(".js-ctx-details")) {
          const item = state.contextItem;
          closeContextSheet(true);
          if (item) openMediaDetail(getMediaType(item), item.id, null);
          return;
        }
        if (target.closest(".js-ctx-fav")) {
          const item = state.contextItem;
          closeContextSheet(true);
          if (item) toggleFavorite(item);
          return;
        }
        if (target.closest(".js-ctx-watchlist")) {
          const item = state.contextItem;
          closeContextSheet(true);
          if (item) toggleWatchlist(item);
          return;
        }
        if (target.closest(".js-ctx-share")) {
          const item = state.contextItem;
          closeContextSheet(true);
          if (item) shareMediaItem(item);
          return;
        }
        if (target.closest(".js-ctx-remove-recent")) {
          const item = state.contextItem;
          closeContextSheet(true);
          if (item) removeRecentWatch(getMediaType(item), item.id);
          return;
        }

        const personCard = target.closest(".js-person-card");
        if (personCard) {
          e.stopPropagation();
          const personId = Number(personCard.getAttribute("data-person-id"));
          if (personId) openPersonDetail(personId);
          return;
        }

        const mediaCard = target.closest(".js-media-card");
        if (mediaCard) {
          const mType = mediaCard.getAttribute("data-type") || "movie";
          const id = Number(mediaCard.getAttribute("data-id"));
          if (id) {
            if (state.personState.open) {
              closePersonModal(true);
            }
            openMediaDetail(mType, id, null);
          }
          return;
        }

        if (target.closest(".js-detail-launch-stream")) {
          if (!state.detailState.playerActive || !$("detail-stream-iframe")) {
            mountDetailStreamIframe();
          }
          const card = $("detail-player-card");
          if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        if (target.closest(".js-mount-player-btn")) {
          mountDetailStreamIframe();
          return;
        }
        if (target.closest("#player-reload-btn")) {
          mountDetailStreamIframe();
          showToast("Stream reloaded");
          return;
        }
        if (target.closest("#player-fullscreen-btn")) {
          setPlayerFullscreen(!state.detailState.pseudoFullscreen);
          return;
        }

        const serverBtn = target.closest(".js-select-server");
        if (serverBtn) {
          const srvId = serverBtn.getAttribute("data-server-id");
          if (srvId) {
            state.detailState.selectedServerId = srvId;
            document.querySelectorAll(".js-select-server").forEach((b) => {
              b.classList.toggle("active", b.getAttribute("data-server-id") === srvId);
            });
            mountDetailStreamIframe();
          }
          return;
        }

        const stepEpBtn = target.closest(".js-step-episode");
        if (stepEpBtn) {
          const delta = Number(stepEpBtn.getAttribute("data-delta") || 1);
          stepTvEpisode(delta);
          return;
        }

        const toggleEpWatchedBtn = target.closest(".js-toggle-ep-watched");
        if (toggleEpWatchedBtn) {
          e.stopPropagation();
          const sNum = Number(toggleEpWatchedBtn.getAttribute("data-season"));
          const eNum = Number(toggleEpWatchedBtn.getAttribute("data-episode"));
          toggleEpisodeWatched(state.detailState.id, sNum, eNum, false);
          const cached = state.detailState.seasonCache[sNum];
          if (cached) renderEpisodesSection(cached);
          return;
        }

        const markSeasonBtn = target.closest(".js-mark-season-watched");
        if (markSeasonBtn) {
          const markAll = markSeasonBtn.getAttribute("data-mark") === "true";
          const sNum = state.detailState.seasonNumber;
          const cached = state.detailState.seasonCache[sNum];
          if (cached && Array.isArray(cached.episodes)) {
            markSeasonWatched(state.detailState.id, sNum, cached.episodes, markAll);
            renderEpisodesSection(cached);
          }
          return;
        }

        const epCard = target.closest(".js-select-episode");
        if (epCard) {
          const sNum = Number(epCard.getAttribute("data-season"));
          const eNum = Number(epCard.getAttribute("data-episode"));
          if (!Number.isNaN(sNum) && !Number.isNaN(eNum) && eNum > 0) selectTvEpisode(sNum, eNum);
          return;
        }

        const rateStarBtn = target.closest(".js-rate-star");
        if (rateStarBtn && state.detailState.item) {
          const stars = Number(rateStarBtn.getAttribute("data-stars"));
          setPersonalRating(state.detailState.item, stars);
          return;
        }

        if (target.closest("#detail-diary-save-btn") && state.detailState.item) {
          const noteInput = $("detail-diary-note-input");
          saveDiaryNote(state.detailState.item, noteInput ? noteInput.value : "");
          return;
        }

        if (target.closest(".js-detail-toggle-fav") && state.detailState.item) {
          toggleFavorite(state.detailState.item);
          return;
        }
        if (target.closest(".js-detail-toggle-wl") && state.detailState.item) {
          toggleWatchlist(state.detailState.item);
          return;
        }

        const detailGenreBtn = target.closest(".js-detail-genre");
        if (detailGenreBtn) {
          const mType = detailGenreBtn.getAttribute("data-media") || "movie";
          const gId = detailGenreBtn.getAttribute("data-genre-id");
          const gName = detailGenreBtn.getAttribute("data-genre-name");
          closeDetailModal(true);
          openCatalogWithGenre(mType, gId, gName);
          return;
        }

        const studioBtn = target.closest(".js-studio-browse");
        if (studioBtn) {
          const mType = studioBtn.getAttribute("data-media") || "movie";
          const cId = studioBtn.getAttribute("data-company-id");
          const cName = studioBtn.getAttribute("data-company-name");
          openCatalogWithCompany(mType, cId, cName);
          return;
        }

        const kwBtn = target.closest(".js-keyword-browse");
        if (kwBtn) {
          const mType = kwBtn.getAttribute("data-media") || "movie";
          const kId = kwBtn.getAttribute("data-keyword-id");
          const kName = kwBtn.getAttribute("data-keyword-name");
          openCatalogWithKeyword(mType, kId, kName);
          return;
        }

        const provBtn = target.closest(".js-provider-browse");
        if (provBtn) {
          const mType = provBtn.getAttribute("data-media") || "movie";
          const pId = provBtn.getAttribute("data-provider-id");
          const pName = provBtn.getAttribute("data-provider-name");
          closeDetailModal(true);
          openCatalogWithProvider(mType, pId, pName);
          return;
        }

        const playVideoBtn = target.closest(".js-play-video");
        if (playVideoBtn) {
          const ytKey = playVideoBtn.getAttribute("data-key");
          const vTitle = playVideoBtn.getAttribute("data-title");
          if (ytKey) openTrailerModal(ytKey, vTitle);
          return;
        }

        const lbThumb = target.closest(".js-open-lightbox");
        if (lbThumb) {
          const idx = Number(lbThumb.getAttribute("data-index") || 0);
          openLightbox(idx);
          return;
        }

        const crewDeptBtn = target.closest(".js-crew-dept");
        if (crewDeptBtn) {
          state.detailState.crewDepartment = crewDeptBtn.getAttribute("data-dept") || "all";
          renderCastCrewSection();
          return;
        }

        const toggleRevBtn = target.closest(".js-toggle-review");
        if (toggleRevBtn) {
          const idx = toggleRevBtn.getAttribute("data-review-idx");
          const bodyEl = $(`review-body-${idx}`);
          if (bodyEl) {
            const expanded = bodyEl.classList.toggle("expanded");
            toggleRevBtn.textContent = expanded ? "Show less" : "Read full review";
          }
          return;
        }

        if (target.closest(".js-person-bio-toggle")) {
          state.personState.bioExpanded = !state.personState.bioExpanded;
          renderPersonModalContent();
          return;
        }

        const personFilterBtn = target.closest(".js-person-filter");
        if (personFilterBtn) {
          state.personState.filterMode = personFilterBtn.getAttribute("data-pfilter") || "all";
          renderPersonModalContent();
          return;
        }

        const swatchBtn = target.closest(".js-avatar-color");
        if (swatchBtn) {
          const hex = swatchBtn.getAttribute("data-color");
          if (hex) {
            updateSetting("avatarColor", hex);
            renderSettingsControls();
          }
        }
      }

      function handleGlobalDelegatedChange(e) {
        const target = e.target;
        if (!target || !(target instanceof Element)) return;

        if (target.id === "detail-season-select") {
          const nextSeason = Number(target.value);
          if (!Number.isNaN(nextSeason)) {
            state.detailState.episodeNumber = 1;
            fetchAndRenderSeason(nextSeason);
          }
        } else if (target.id === "detail-region-select") {
          updateSetting("watchRegion", target.value, {
            refreshDetailProviders: true,
            reloadHome: true
          });
        } else if (target.id === "person-sort-select") {
          state.personState.sortBy = target.value;
          renderPersonModalContent();
        }
      }

      function handleGlobalDelegatedInput(e) {
        const target = e.target;
        if (!target || !(target instanceof Element)) return;

        if (target.id === "detail-episode-filter") {
          state.detailState.episodeFilterQuery = target.value || "";
          const strip = $("detail-episodes-strip");
          const cached = state.detailState.seasonCache[state.detailState.seasonNumber];
          if (cached && strip) {
            strip.innerHTML = buildEpisodeCardsHtml(cached);
          }
        }
      }

      function handleGlobalDelegatedKeydown(e) {
        const target = e.target;
        const isInputField =
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable);

        if (
          !isInputField &&
          (e.key === "Enter" || e.key === " ") &&
          target &&
          target.getAttribute("role") === "button"
        ) {
          e.preventDefault();
          target.click();
          return;
        }

        if (e.key === "Escape") {
          if (dismissTopLayer(false)) {
            e.preventDefault();
          }
          return;
        }

        if (state.lightboxState.open) {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            stepLightbox(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            stepLightbox(-1);
          }
          return;
        }

        if (isInputField) return;

        const hasOpenModal =
          $("detail-modal").classList.contains("open") ||
          $("person-detail-modal").classList.contains("open") ||
          $("trailer-modal").classList.contains("open") ||
          $("shortcuts-modal").classList.contains("open") ||
          $("filter-sheet-backdrop").classList.contains("open") ||
          $("context-sheet-backdrop").classList.contains("open");

        if (e.key === "/") {
          e.preventDefault();
          switchTab("search");
          setTimeout(() => {
            const inp = $("search-input");
            if (inp) inp.focus();
          }, 60);
        } else if (e.key === "?") {
          e.preventDefault();
          openShortcutsModal();
        } else if (!hasOpenModal && ["1", "2", "3", "4", "5"].includes(e.key)) {
          const tabByKey = {
            "1": "home",
            "2": "movies",
            "3": "tv",
            "4": "favorites",
            "5": "settings"
          };
          const chosenTab = tabByKey[e.key];
          if (chosenTab) {
            e.preventDefault();
            switchTab(chosenTab);
          }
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
          !$("trailer-modal").classList.contains("open")
        ) {
          e.preventDefault();
          setPlayerFullscreen(!state.detailState.pseudoFullscreen);
        }
      }

      /* ======================================================================
         16. APPLICATION BOOTSTRAP
         ====================================================================== */
      function boot() {
        applySettingsToDOM();
        renderSettingsControls();
        syncLibraryBadges();
        initBackStack();
        bindStaticEvents();
        initHeroTouchSwipe();
        initPullToRefresh();

        if (!state.isOnline) {
          const pill = $("offline-pill");
          if (pill) pill.classList.add("visible");
        }

        switchTab("home", { skipHistory: true });
      }

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot, { once: true });
      } else {
        boot();
      }
    })();
  
