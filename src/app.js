/* =========================================================
   Team Trials Builder — app logic
   Dark theme · left collection panel · strategies
   Global / Japan / Korea / Taiwan release data.
   ========================================================= */

(() => {
  "use strict";

  const DATA = window.UMA_DATA;
  if (!DATA || !Array.isArray(DATA.characters)) {
    document.documentElement.removeAttribute("data-i18n-booting");
    document.body.innerHTML =
      '<div style="padding:40px;font-family:sans-serif"><h1>Data file missing</h1><p>Run <code>node tools/scrape.mjs</code> from the app folder, then reload.</p></div>';
    return;
  }

  const TRACKS = [
    { key: "sprint", label: "Sprint", distance: "Sprint", distanceKey: "sprint", shortDistance: "Spr", surface: "turf" },
    { key: "mile", label: "Mile", distance: "Mile", distanceKey: "mile", shortDistance: "Mil", surface: "turf" },
    { key: "medium", label: "Medium", distance: "Medium", distanceKey: "medium", shortDistance: "Med", surface: "turf" },
    { key: "long", label: "Long", distance: "Long", distanceKey: "long", shortDistance: "Lng", surface: "turf" },
    { key: "dirt", label: "Dirt", distance: "Mile", distanceKey: "mile", shortDistance: "Mil", surface: "dirt" },
  ];
  for (const t of TRACKS) {
    t.fitKey = t.surface === "dirt" ? "dirt" : t.distanceKey;
    t.surfaceLabel = t.surface === "dirt" ? "Dirt" : "Turf";
  }
  const TRACK_BY_KEY = Object.fromEntries(TRACKS.map((t) => [t.key, t]));

  const STRATEGIES = [
    { key: "front", label: "Front" },
    { key: "pace", label: "Pace" },
    { key: "late", label: "Late" },
    { key: "end", label: "End" },
  ];
  const STRATEGY_BY_KEY = Object.fromEntries(STRATEGIES.map((s) => [s.key, s]));
  // Running-strategy choices are shown closest-to-last first.
  const DISPLAY_STRATEGIES = STRATEGIES.slice().reverse();

  // Export renders the full-size board regardless of layout.
  const EXPORT_BOARD_WIDTH = 1200;
  const EXPORT_BOARD_HEIGHT = 740;

  const SERVERS = [
    { id: "en", label: "Global", short: "Global", code: "EN", dateKey: "releaseEn" },
    { id: "jp", label: "Japan", short: "JP", code: "JP", dateKey: "releaseJp" },
    { id: "ko", label: "Korea", short: "KR", code: "KR", dateKey: "releaseKo" },
    { id: "tw", label: "Taiwan", short: "TW", code: "TW", dateKey: "releaseTw" },
  ];
  const SERVER_BY_ID = Object.fromEntries(SERVERS.map((s) => [s.id, s]));
  const TODAY_ISO = new Date().toISOString().slice(0, 10);

  const APT_GROUPS = [
    {
      label: "Surface",
      items: [
        ["turf", "Turf"],
        ["dirt", "Dirt"],
      ],
    },
    {
      label: "Distance",
      items: [
        ["sprint", "Sprint"],
        ["mile", "Mile"],
        ["medium", "Medium"],
        ["long", "Long"],
      ],
    },
    {
      label: "Strategy",
      items: [
        ["front", "Front"],
        ["pace", "Pace"],
        ["late", "Late"],
        ["end", "End"],
      ],
    },
  ];

  const GRADE_POINTS = { S: 8, A: 7, B: 6, C: 5, D: 4, E: 3, F: 2, G: 1 };
  const STORAGE_KEY = "uma-tt-builder.v1";
  const LANGUAGE_KEY = "uma-tt-language";
  const PANEL_SPEED_DEFAULT = 300;

  function normalizePanelSpeed(value) {
    if (value === undefined || value === null || value === "") {
      return PANEL_SPEED_DEFAULT;
    }
    const n = Number(value);
    if (!Number.isFinite(n)) return PANEL_SPEED_DEFAULT;
    if (n <= 0) return 0;
    if (n <= 150) return 150;
    if (n <= 450) return 300;
    return 500;
  }

  const LANGUAGES = window.UMA_LANGUAGES || [];
  // Set this for a custom domain or another host. On GitHub Pages it is
  // detected automatically.
  const REPO_URL = "";
  const CHIBI_VERSION = encodeURIComponent(
    window.UMA_DATA?.meta?.artVersion ||
      window.UMA_DATA?.meta?.scrapedAt ||
      "1",
  );

  const GROUP_META = {
    original: {
      label: "Original",
      aliases: ["original", "default", "base outfit", "base"],
    },
    summer: {
      label: "Summer",
      aliases: ["summer", "swimsuit", "beach", "marine", "seaside", "vacation", "vacances"],
    },
    summer_trip: {
      label: "Summer Trip",
      aliases: ["summer trip", "trip", "travel", "vacation", "holiday"],
    },
    camping: {
      label: "Camping",
      aliases: ["camping", "camp", "outdoor", "outdoors", "wilderness"],
    },
    wedding: {
      label: "Wedding",
      aliases: ["wedding", "bride", "bridal", "marriage", "vow", "bouquet"],
    },
    steampunk: {
      label: "Steampunk",
      aliases: ["steampunk", "steam", "gear", "gears", "goggles", "automaton"],
    },
    halloween: {
      label: "Halloween",
      aliases: ["halloween", "spooky", "witch", "vampire", "mummy", "pumpkin"],
    },
    christmas: {
      label: "Christmas",
      aliases: ["christmas", "xmas", "santa", "winter", "snow", "reindeer", "holiday"],
    },
    new_year: {
      label: "New Year",
      aliases: ["new year", "newyear", "kimono", "shrine", "kadomatsu"],
    },
    valentine: {
      label: "Valentine",
      aliases: ["valentine", "valentines", "chocolate", "chocolatier", "sweet"],
    },
    ballroom: {
      label: "Ballroom",
      aliases: ["ballroom", "ball", "dance", "waltz", "gown"],
    },
    fall_festival: {
      label: "Fall Festival",
      aliases: ["fall festival", "autumn festival", "harvest", "festival"],
    },
    anime_collab: {
      label: "Anime Collab",
      aliases: ["anime", "collab", "collaboration", "crossover"],
    },
    cheerleader: {
      label: "Cheerleader",
      aliases: ["cheerleader", "cheer", "sports", "pom"],
    },
    autumn: { label: "Autumn", aliases: ["autumn", "fall", "leaves"] },
    fantasy: { label: "Fantasy", aliases: ["fantasy", "magic", "magical", "fairy"] },
    sports_fest: {
      label: "Sports Festival",
      aliases: ["sports festival", "sports", "festival", "athletic"],
    },
    larc: { label: "L'Arc", aliases: ["larc", "l'arc", "arc", "prix"] },
    warfare: { label: "Warfare", aliases: ["warfare", "war", "battle", "military", "army"] },
    mecha: { label: "Mecha", aliases: ["mecha", "robot", "machine", "mech"] },
    parade: { label: "Parade", aliases: ["parade", "march"] },
    island: { label: "Island", aliases: ["island", "tropical", "resort"] },
    onsen: { label: "Hot Spring", aliases: ["onsen", "hot spring", "spa", "bath"] },
    tracen_ken: {
      label: "Tracen School",
      aliases: ["tracen", "tracen ken", "school", "uniform"],
    },
    five_point_five_anni: {
      label: "5.5 Anniversary",
      aliases: ["5.5 anniversary", "anniversary", "anni"],
    },
    shuntaisai: {
      label: "Spring Festival",
      aliases: ["spring festival", "spring", "shuntaisai", "festival"],
    },
    full_armor: { label: "Full Armor", aliases: ["full armor", "armor", "armour", "knight"] },
    commander: { label: "Commander", aliases: ["commander", "military", "uniform"] },
    grand_live: { label: "Grand Live", aliases: ["grand live", "live", "idol", "stage"] },
    blaze: { label: "Blaze", aliases: ["blaze", "flame", "fire", "burn"] },
    uaf: { label: "UAF", aliases: ["uaf"] },
    alt: { label: "Alternate", aliases: ["alternate", "alt"] },
    gff: {
      label: "Great Food Festival",
      aliases: ["great food festival", "food", "gourmet", "festival"],
    },
    twinkle: { label: "Twinkle", aliases: ["twinkle", "star"] },
    fairytale: {
      label: "Fairytale",
      aliases: ["fairytale", "fairy tale", "princess", "once upon"],
    },
    beyond_dreams: { label: "Beyond Dreams", aliases: ["beyond dreams", "dream"] },
  };
  const byId = new Map(DATA.characters.map((c) => [c.id, c]));
  const totalCharacters = DATA.characters.length;

  const DEFAULT_APT_FILTER = {
    surfaces: [],
    surfaceGrade: "A",
    distances: [],
    distanceGrade: "A",
    strategies: [],
    strategyGrade: "A",
  };
  const SIDEBAR_MIN_WIDTH = 340;
  const SIDEBAR_MAX_WIDTH = 700;
  const SIDEBAR_DEFAULT_WIDTH = 500;
  const OVERLAY_MIN_WIDTH = 480;
  const OVERLAY_MAX_WIDTH = 1200;
  const OVERLAY_DEFAULT_WIDTH = 980;

  function clampSidebarWidth(value) {
    const width = Number(value);
    if (!Number.isFinite(width)) return SIDEBAR_DEFAULT_WIDTH;
    return Math.min(
      SIDEBAR_MAX_WIDTH,
      Math.max(SIDEBAR_MIN_WIDTH, width),
    );
  }

  function clampOverlayWidth(value) {
    const width = Number(value);
    if (!Number.isFinite(width)) return OVERLAY_DEFAULT_WIDTH;
    return Math.min(
      OVERLAY_MAX_WIDTH,
      Math.max(OVERLAY_MIN_WIDTH, width),
    );
  }

  function defaultCollectionLayout() {
    return desktopMq.matches ? "side" : "overlay";
  }

  function activeCollectionWidth() {
    return state.ui.collectionLayout === "overlay"
      ? state.ui.overlayWidth
      : state.ui.sidebarWidth;
  }

  function defaultCollectionWidth() {
    return state.ui.collectionLayout === "overlay"
      ? OVERLAY_DEFAULT_WIDTH
      : SIDEBAR_DEFAULT_WIDTH;
  }
  const APT_GRADES = ["A", "B", "C", "D", "E", "F"];
  const APT_SURFACES = [
    ["", "Any"],
    ["turf", "Turf"],
    ["dirt", "Dirt"],
  ];
  const APT_DISTANCES = [
    ["", "Any"],
    ["sprint", "Sprint"],
    ["mile", "Mile"],
    ["medium", "Medium"],
    ["long", "Long"],
  ];
  const APT_STRATEGIES = [
    ["", "Any"],
    ["front", "Front"],
    ["pace", "Pace"],
    ["late", "Late"],
    ["end", "End"],
  ];

  function normalizeAptFilter(value) {
    const legacyGrade = APT_GRADES.includes(value?.grade) ? value.grade : "A";
    const validSurface = (v) => ["turf", "dirt"].includes(v);
    const validDistance = (v) =>
      ["sprint", "mile", "medium", "long"].includes(v);
    const validStrategy = (v) =>
      ["front", "pace", "late", "end"].includes(v);
    const asList = (input, valid) => {
      if (Array.isArray(input)) {
        return [...new Set(input.filter(valid))];
      }
      return valid(input) ? [input] : [];
    };
    const legacySurface = validSurface(value?.surface) ? value.surface : null;
    const legacyDistance = validDistance(value?.distance)
      ? value.distance
      : null;
    const legacyStrategy = validStrategy(value?.strategy)
      ? value.strategy
      : null;
    return {
      surfaces: Array.isArray(value?.surfaces)
        ? asList(value.surfaces, validSurface)
        : legacySurface
          ? [legacySurface]
          : [],
      surfaceGrade: APT_GRADES.includes(value?.surfaceGrade)
        ? value.surfaceGrade
        : legacyGrade,
      distances: Array.isArray(value?.distances)
        ? asList(value.distances, validDistance)
        : legacyDistance
          ? [legacyDistance]
          : [],
      distanceGrade: APT_GRADES.includes(value?.distanceGrade)
        ? value.distanceGrade
        : legacyGrade,
      strategies: Array.isArray(value?.strategies)
        ? asList(value.strategies, validStrategy)
        : legacyStrategy
          ? [legacyStrategy]
          : [],
      strategyGrade: APT_GRADES.includes(value?.strategyGrade)
        ? value.strategyGrade
        : legacyGrade,
    };
  }

  const $ = (id) => document.getElementById(id);
  const boardEl = $("board");
  const lineupWarning = $("lineupWarning");
  const collectionPanel = $("collectionPanel");
  const collectionGrid = $("collectionGrid");
  const collectionEmpty = $("collectionEmpty");
  const collectionSearch = $("collectionSearch");
  const collectionSort = $("collectionSort");
  const collectionSortDir = $("collectionSortDir");
  const collectionFilterBtn = $("collectionFilterBtn");
  const collectionHidePlaced = $("collectionHidePlaced");
  const collectionFilters = $("collectionFilters");
  const scrim = $("scrim");
  const placementBar = $("placementBar");
  const placementArt = $("placementArt");
  const placementName = $("placementName");
  const placementHint = $("placementHint");
  const placementPositions = $("placementPositions");
  const pickerShowUpcoming = $("pickerShowUpcoming");
  const pickerFilterBtn = $("pickerFilterBtn");
  const positionPopover = $("positionPopover");
  const positionOptions = $("positionOptions");
  const serverBtn = $("serverBtn");
  const serverLabel = $("serverLabel");
  const serverPopover = $("serverPopover");
  const serverOptions = $("serverOptions");
  const aptFilterPopover = $("aptFilterPopover");
  const aptSurfaceOptions = $("aptSurfaceOptions");
  const aptDistanceOptions = $("aptDistanceOptions");
  const aptStrategyOptions = $("aptStrategyOptions");
  const aptGradePopover = $("aptGradePopover");
  const aptGradeOptions = $("aptGradeOptions");
  const aptSurfaceGradeIcon = $("aptSurfaceGradeIcon");
  const aptDistanceGradeIcon = $("aptDistanceGradeIcon");
  const aptStrategyGradeIcon = $("aptStrategyGradeIcon");
  const themeBtn = $("themeBtn");
  const themeDot = $("themeDot");
  const themePopover = $("themePopover");
  const themeOptions = $("themeOptions");
  const colorblindToggle = $("colorblindToggle");
  const colorblindToggleTheme = $("colorblindToggleTheme");
  const panelResizer = $("panelResizer");
  const collectionLayoutSelect = $("collectionLayoutSelect");
  const collectionLayoutBtn = $("collectionLayoutBtn");
  const gearBtn = $("gearBtn");
  const gearPopover = $("gearPopover");
  const artModeSelect = $("artModeSelect");
  const panelSpeedSelect = $("panelSpeedSelect");
  const exportBtn = $("exportBtn");
  const exportPopover = $("exportPopover");
  const exportSave = $("exportSave");
  const exportCopy = $("exportCopy");
  const exportHideApts = $("exportHideApts");
  const pickerLayer = $("pickerLayer");
  const pickerGrid = $("pickerGrid");
  const pickerSearch = $("pickerSearch");
  const pickerOwnedOnly = $("pickerOwnedOnly");
  const pickerHidePlaced = $("pickerHidePlaced");
  const pickerRemove = $("pickerRemove");
  const pickerEmpty = $("pickerEmpty");
  const pickerTitle = $("pickerTitle");
  const pickerSubtitle = $("pickerSubtitle");
  const tourLayer = $("tourLayer");
  const warningsToggle = $("warningsToggle");
  const toastModeSelect = $("toastModeSelect");
  const showTourBtn = $("showTourBtn");
  const languageSelect = $("languageSelect");
  const languageLayer = $("languageLayer");
  const rotateHint = $("rotateHint");
  const rotateDismiss = $("rotateDismiss");
  const toastEl = $("toast");

  const desktopMq = window.matchMedia("(min-width: 1360px)");
  let sidebarOpen = desktopMq.matches;
  let currentLang = "en";
  let selectedId = null;
  let pendingStrategy = null;
  let pickerCtx = null;
  let pickerAptFilter = { ...DEFAULT_APT_FILTER };
  let aptFilterCtx = null;
  let gradeMenuCtx = null;
  let gradeMenuButton = null;
  let positionCtx = null;
  let toastTimer = null;
  let lastFocused = null;

  /* ------------------------------------------------------------------ */
  /* helpers                                                            */
  /* ------------------------------------------------------------------ */

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => {
      switch (ch) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        default:
          return "&#39;";
      }
    });
  }

  function norm(value) {
    return String(value ?? "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  }

  function outfitOf(c) {
    return localizedOutfit(c);
  }

  // Insert invisible break opportunities after vowels so long names wrap as
  // "Matikane-fukukitaru" instead of cutting through a consonant.
  function softHyphenate(value) {
    return String(value ?? "")
      .split(/(\s+)/)
      .map((part) => {
        if (!part || /^\s+$/.test(part) || part.length <= 10) return part;
        let out = "";
        let lastBreak = 0;
        for (let i = 0; i < part.length; i++) {
          const ch = part[i];
          out += ch;
          if (
            i >= 7 &&
            i < part.length - 4 &&
            /[aeiouy]/i.test(ch) &&
            i - lastBreak >= 4
          ) {
            out += "\u00AD";
            lastBreak = i;
          }
        }
        return out;
      })
      .join("");
  }

  function fullNameOf(c) {
    const outfit = outfitOf(c);
    const name = localizedName(c);
    return outfit ? `${name} (${outfit})` : name;
  }

  function gameToraUrl(c) {
    return c?.urlName
      ? `https://gametora.com/umamusume/characters/${encodeURIComponent(c.urlName)}`
      : "https://gametora.com/umamusume/characters";
  }

  function versionKeyOf(c) {
    return String(c.version || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
  }

  function groupKeyOf(c) {
    return versionKeyOf(c) || "original";
  }

  function groupLabelForKey(key) {
    const meta = GROUP_META[key];
    if (meta) return t(meta.label);
    return String(key || "original")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function groupLabelOf(c) {
    return groupLabelForKey(groupKeyOf(c));
  }

  function groupSearchText(c) {
    const key = groupKeyOf(c);
    const meta = GROUP_META[key];
    const aliases = meta ? meta.aliases : [key.replace(/_/g, " ")];
    return `${groupLabelForKey(key)} ${aliases.join(" ")} ${c.version || ""}`;
  }

  function characterKey(c) {
    if (!c) return "";
    const name = norm(c.name);
    if (name) return `n${name}`;
    if (c.charId != null && c.charId !== "") return `c${String(c.charId)}`;
    return "";
  }

  function sameCharacter(a, b) {
    if (!a || !b) return false;
    return characterKey(a) === characterKey(b);
  }

  function chibiImg(c, alt = "") {
    if (c.chibi) {
      return `<img src="${esc(c.chibi)}?v=${CHIBI_VERSION}" alt="${esc(alt)}" draggable="false" loading="lazy" />`;
    }
    return `<span class="no-art" aria-hidden="true">${esc((c.name || "?").slice(0, 1))}</span>`;
  }

  function portraitImg(c, alt = "") {
    if (c.portrait) {
      return `<img class="portrait" src="${esc(c.portrait)}" alt="${esc(alt)}" draggable="false" loading="lazy" />`;
    }
    return chibiImg(c, alt);
  }

  function collectionArt(c, alt = "") {
    return state.ui.artMode === "all"
      ? chibiImg(c, alt)
      : portraitImg(c, alt);
  }

  function pickerArt(c, alt = "") {
    return state.ui.artMode === "all"
      ? chibiImg(c, alt)
      : portraitImg(c, alt);
  }

  function lineupArt(c, alt = "") {
    return state.ui.artMode === "none"
      ? portraitImg(c, alt)
      : chibiImg(c, alt);
  }

  const GRADE_FILES = {
    G: "00",
    F: "02",
    E: "04",
    D: "06",
    C: "08",
    B: "10",
    A: "12",
    S: "14",
  };

  function gradeIcon(grade, extraClass = "") {
    const g = grade || "G";
    const file = GRADE_FILES[g] || GRADE_FILES.G;
    return `<img class="grade-icon ${extraClass}" src="assets/grades/${file}.png" alt="${esc(g)}" title="${esc(g)}" draggable="false" />`;
  }

  const POSITION_ICONS = {
    front: "assets/positions/front.svg",
    pace: "assets/positions/pace.svg",
    late: "assets/positions/late.svg",
    end: "assets/positions/end.svg",
  };

  function positionIcon(key, extraClass = "") {
    const s = STRATEGY_BY_KEY[key] || STRATEGIES[0];
    return `<img class="pos-icon ${extraClass}" src="${POSITION_ICONS[s.key]}" alt="${s.label}" title="${s.label}" draggable="false" />`;
  }

  const THEMES = [
    { id: "turf", name: "Turf", accent: "#63c405", bg: "#0d110d" },
    { id: "gold", name: "Gold", accent: "#e6d28a", bg: "#0e1115" },
    { id: "midnight", name: "Midnight", accent: "#f5ca63", bg: "#071425" },
    { id: "violet", name: "Violet", accent: "#d8c1ff", bg: "#0d0a1c" },
    { id: "teal", name: "Teal", accent: "#71e6d3", bg: "#061a1d" },
    { id: "race-day", name: "Race Day", accent: "#7cc8ff", bg: "#07121f" },
    { id: "crimson", name: "Scarlet", accent: "#ff7a7a", bg: "#180b0d" },
    { id: "kitasan", name: "Kitasan", accent: "#d9534f", bg: "#0a0a0c" },
    { id: "daylight", name: "Mejiro", accent: "#1f7a4d", bg: "#eef2ec" },
    { id: "sakura", name: "Sakura", accent: "#b84a7a", bg: "#fbf0f5" },
    { id: "mint", name: "Silk", accent: "#2b9fc9", bg: "#eef8fc" },
    { id: "cap", name: "Monster", accent: "#34558b", bg: "#e4e6e9" },
  ];
  const THEME_STORAGE_KEY = "uma-tt-theme";
  const DEFAULT_THEME_ID = "kitasan";
  const COLORBLIND_STORAGE_KEY = "uma-tt-colorblind";
  const TOUR_SEEN_KEY = "uma-tt-tour-seen";
  const TOUR_BACKUP_KEY = "uma-tt-tour-backup";

  function strategyGrade(c, key) {
    return c.aptitude?.[key] || "G";
  }

  function bestStrategy(c) {
    let best = STRATEGIES[0].key;
    let bestScore = -1;
    for (const s of STRATEGIES) {
      const score = GRADE_POINTS[strategyGrade(c, s.key)] || 0;
      if (score > bestScore) {
        bestScore = score;
        best = s.key;
      }
    }
    return best;
  }

  function validStrategy(c, key) {
    return STRATEGY_BY_KEY[key] ? key : bestStrategy(c);
  }

  function strategyFor(c, entry) {
    return validStrategy(c, entry?.strategy);
  }

  function gradeFor(c, track) {
    return c.aptitude?.[track.fitKey] || "G";
  }

  function pickerFitScore(c, track) {
    const surface = GRADE_POINTS[c.aptitude?.[track.surface]] || 0;
    const distance = GRADE_POINTS[c.aptitude?.[track.distanceKey]] || 0;
    return surface + distance;
  }

  function currentServer() {
    return SERVER_BY_ID[state.ui.server] || SERVERS[0];
  }

  function serverReleaseDate(c) {
    return c?.[currentServer().dateKey] || "";
  }

  function isUpcoming(c) {
    const release = serverReleaseDate(c);
    return !release || release > TODAY_ISO;
  }

  function releasedCharacterCount() {
    return DATA.characters.filter((c) => !isUpcoming(c)).length;
  }

  function upcomingCharacterCount() {
    return totalCharacters - releasedCharacterCount();
  }

  function releaseSortDate(c) {
    return serverReleaseDate(c) || c.releaseJp || "";
  }

  function releaseLabel(c) {
    const server = currentServer();
    const release = serverReleaseDate(c);
    if (isUpcoming(c)) {
      if (release) {
        return t("Upcoming · {server} release {date}", {
          server: server.label,
          date: release,
        });
      }
      return c.releaseJp
        ? t("Upcoming on {server} · JP release {date}", {
            server: server.label,
            date: c.releaseJp,
          })
        : t("Upcoming on {server}", { server: server.label });
    }
    return release
      ? t("{server} release {date}", { server: server.label, date: release })
      : t("{server} release TBA", { server: server.label });
  }

  function lineupPlacement() {
    const ids = new Set();
    const keys = new Set();
    for (const track of TRACKS) {
      state.team[track.key].forEach((entry) => {
        if (entry?.id == null) return;
        const c = byId.get(entry.id);
        if (!c) return;
        ids.add(entry.id);
        keys.add(characterKey(c));
      });
    }
    return { ids, keys };
  }

  function placedCount() {
    let n = 0;
    for (const track of TRACKS) {
      for (const entry of state.team[track.key]) if (entry?.id != null) n++;
    }
    return n;
  }

  function charTitle(c) {
    const apt = c.aptitude || {};
    return [
      fullNameOf(c),
      releaseLabel(c),
      `${t("Turf")} ${apt.turf} · ${t("Dirt")} ${apt.dirt}`,
      `${t("Sprint")} ${apt.sprint} · ${t("Mile")} ${apt.mile} · ${t("Medium")} ${apt.medium} · ${t("Long")} ${apt.long}`,
      `${t("Front")} ${apt.front} · ${t("Pace")} ${apt.pace} · ${t("Late")} ${apt.late} · ${t("End")} ${apt.end}`,
    ].join("\n");
  }

  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(currentLocale(), {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function toast(message) {
    if (state.ui.toastMode === "off") return;
    toastEl.textContent = t(message);
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function applyToastSettings() {
    const mode = ["bottom", "top", "off"].includes(state.ui.toastMode)
      ? state.ui.toastMode
      : "bottom";
    document.documentElement.setAttribute("data-toast", mode);
  }

  function isTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      target.isContentEditable
    );
  }

  /* ------------------------------------------------------------------ */
  /* language                                                           */
  /* ------------------------------------------------------------------ */

  const I18N_TABLES = window.UMA_I18N || { en: {} };
  const I18N_KEYS = new Set(
    LANGUAGES.flatMap((lang) => Object.keys(I18N_TABLES[lang.id] || {})),
  );
  const staticTextNodes = [];
  const staticAttributes = [];
  const staticHtmlNodes = [];
  let staticCollected = false;

  const TRACK_TERMS = {
    sprint: ["Sprint", "Sprint", "Spr"],
    mile: ["Mile", "Mile", "Mil"],
    medium: ["Medium", "Medium", "Med"],
    long: ["Long", "Long", "Lng"],
    dirt: ["Dirt", "Mile", "Mil"],
  };
  const SERVER_TERMS = {
    en: "Global",
    jp: "Japan",
    ko: "Korea",
    tw: "Taiwan",
  };
  const SERVER_SHORT = { en: "Global", jp: "JP", ko: "KR", tw: "TW" };
  const STRATEGY_TERMS = {
    front: "Front",
    pace: "Pace",
    late: "Late",
    end: "End",
  };
  const THEME_TERMS = {
    turf: "Turf theme",
    gold: "Gold theme",
    midnight: "Midnight theme",
    violet: "Violet theme",
    teal: "Teal theme",
    "race-day": "Race Day theme",
    crimson: "Scarlet theme",
    kitasan: "Kitasan theme",
    daylight: "Mejiro theme",
    sakura: "Sakura theme",
    mint: "Silk theme",
    cap: "Monster theme",
  };

  function languageMeta(id) {
    return (
      LANGUAGES.find((lang) => lang.id === id) ||
      LANGUAGES[0] || { id: "en", htmlLang: "en", locale: "en-US" }
    );
  }

  function currentLocale() {
    return languageMeta(currentLang).locale || "en-US";
  }

  function t(key, vars) {
    const table = I18N_TABLES[currentLang] || {};
    let value = table[key] != null ? table[key] : key;
    if (vars) {
      for (const [name, replacement] of Object.entries(vars)) {
        value = value.split(`{${name}}`).join(String(replacement));
      }
    }
    return value;
  }

  function themeLabel(id) {
    return t(THEME_TERMS[id] || id);
  }

  function localizedName(c) {
    if (!c) return "";
    if (currentLang === "ja") return c.nameJp || c.name;
    if (currentLang === "zh") return c.nameTw || c.name;
    if (currentLang === "ko") return c.nameKo || c.name;
    return c.name;
  }

  function localizedOutfit(c) {
    if (!c) return "";
    if (currentLang === "ja") {
      return (c.titleJp || c.titleGl || c.title || "").trim();
    }
    if (currentLang === "zh") {
      return (c.titleTw || c.titleGl || c.title || "").trim();
    }
    if (currentLang === "ko") {
      return (c.titleKo || c.titleGl || c.title || "").trim();
    }
    return (c.titleGl || c.title || "").trim();
  }

  function refreshTerms() {
    for (const track of TRACKS) {
      const terms = TRACK_TERMS[track.key];
      track.label = t(terms[0]);
      track.distance = t(terms[1]);
      track.shortDistance =
        currentLang === "en" ? t(terms[2]) : track.distance;
      track.surfaceLabel = t(track.surface === "dirt" ? "Dirt" : "Turf");
    }
    for (const strategy of STRATEGIES) {
      strategy.label = t(STRATEGY_TERMS[strategy.key]);
    }
    for (const server of SERVERS) {
      server.label = t(SERVER_TERMS[server.id]);
      server.short =
        currentLang === "en"
          ? SERVER_SHORT[server.id]
          : t(SERVER_TERMS[server.id]);
    }
  }

  function readSavedLanguage() {
    try {
      const id = localStorage.getItem(LANGUAGE_KEY);
      return LANGUAGES.some((lang) => lang.id === id) ? id : null;
    } catch (_) {
      return null;
    }
  }

  function detectLanguage() {
    // The head bootstrap script runs the same primary-language check before
    // first paint; prefer its result so both paths always agree.
    if (LANGUAGES.some((lang) => lang.id === window.__UMA_INITIAL_LANG__)) {
      return window.__UMA_INITIAL_LANG__;
    }
    const primary = String(
      (navigator.languages && navigator.languages[0]) ||
        navigator.language ||
        "",
    ).toLowerCase();
    if (primary.startsWith("ja")) return "ja";
    if (primary.startsWith("ko")) return "ko";
    if (primary.startsWith("zh")) return "zh";
    return "en";
  }

  function collectStaticTranslations() {
    if (staticCollected) return;
    staticCollected = true;
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent) continue;
      if (parent.closest("script,style,[data-i18n-ignore],[data-i18n-html]")) {
        continue;
      }
      const raw = node.nodeValue || "";
      const key = raw.trim().replace(/\s+/g, " ");
      if (!key || !I18N_KEYS.has(key)) continue;
      staticTextNodes.push({
        node,
        key,
        original: raw,
        lead: raw.match(/^\s*/)[0],
        trail: raw.match(/\s*$/)[0],
      });
    }
    for (const el of document.querySelectorAll(
      "[placeholder],[title],[aria-label]",
    )) {
      if (el.closest("[data-i18n-ignore]")) continue;
      for (const attr of ["placeholder", "title", "aria-label"]) {
        const value = el.getAttribute(attr);
        if (!value) continue;
        const key = value.trim().replace(/\s+/g, " ");
        if (!I18N_KEYS.has(key)) continue;
        staticAttributes.push({
          el,
          attr,
          key,
          original: value,
        });
      }
    }
    for (const el of document.querySelectorAll("[data-i18n-html]")) {
      staticHtmlNodes.push({
        el,
        key: el.getAttribute("data-i18n-html"),
        original: el.innerHTML,
      });
    }
  }

  function applyStaticTranslations() {
    const table = I18N_TABLES[currentLang] || {};
    for (const item of staticTextNodes) {
      const value = table[item.key];
      item.node.nodeValue =
        value != null ? item.lead + value + item.trail : item.original;
    }
    for (const item of staticAttributes) {
      const value = table[item.key];
      item.el.setAttribute(item.attr, value != null ? value : item.original);
    }
    for (const item of staticHtmlNodes) {
      const value = table[item.key];
      item.el.innerHTML = value != null ? value : item.original;
    }
  }

  function translateDom(root = document.body) {
    if (currentLang === "en" || !root) return;
    const table = I18N_TABLES[currentLang] || {};
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent) continue;
      if (parent.closest("script,style,[data-i18n-ignore],[data-i18n-html]")) {
        continue;
      }
      const raw = node.nodeValue || "";
      const key = raw.trim().replace(/\s+/g, " ");
      const value = key ? table[key] : null;
      if (value == null) continue;
      const lead = raw.match(/^\s*/)[0];
      const trail = raw.match(/\s*$/)[0];
      node.nodeValue = lead + value + trail;
    }
    for (const el of root.querySelectorAll(
      "[placeholder],[title],[aria-label]",
    )) {
      if (el.closest("[data-i18n-ignore]")) continue;
      for (const attr of ["placeholder", "title", "aria-label"]) {
        const value = el.getAttribute(attr);
        const translated = value
          ? table[value.trim().replace(/\s+/g, " ")]
          : null;
        if (translated != null) el.setAttribute(attr, translated);
      }
    }
  }

  function syncLanguageControls() {
    if (languageSelect) languageSelect.value = currentLang;
    if (languageLayer) {
      for (const btn of languageLayer.querySelectorAll("[data-language]")) {
        btn.classList.toggle("is-current", btn.dataset.language === currentLang);
      }
    }
  }

  function setLanguage(id, { persist = true } = {}) {
    const next = LANGUAGES.some((lang) => lang.id === id) ? id : "en";
    currentLang = next;
    const meta = languageMeta(next);
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dataset.lang = next;
    document.title = t("Team Trials Builder — Uma Musume");
    if (persist) {
      try {
        localStorage.setItem(LANGUAGE_KEY, next);
      } catch (_) {
        /* ignore */
      }
    }
    refreshTerms();
    applyStaticTranslations();
    syncLanguageControls();
    renderAll();
    renderServerOptions();
    renderThemeOptions();
    renderAptFilterOptions();
    updateCollectionLayoutControl();
    updateChrome();
    updateStrategyWarnings();
    if (!pickerLayer.hidden) renderPicker();
    translateDom();
  }

  function showLanguagePrompt() {
    if (!languageLayer) return;
    languageLayer.hidden = false;
    syncLanguageControls();
    const current = languageLayer.querySelector(
      `[data-language="${currentLang}"]`,
    );
    if (current) current.focus();
  }

  function closeLanguagePrompt() {
    if (!languageLayer) return;
    languageLayer.hidden = true;
  }

  function initLanguage() {
    const saved = readSavedLanguage();
    currentLang = saved || detectLanguage();
    const meta = languageMeta(currentLang);
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dataset.lang = currentLang;
    document.title = t("Team Trials Builder — Uma Musume");
    collectStaticTranslations();
    refreshTerms();
    applyStaticTranslations();
    syncLanguageControls();
    if (!saved) showLanguagePrompt();
    return !!saved;
  }

  for (const btn of document.querySelectorAll("[data-language]")) {
    btn.addEventListener("click", () => {
      setLanguage(btn.dataset.language, { persist: true });
      closeLanguagePrompt();
      maybeShowTour();
    });
  }

  if (languageSelect) {
    languageSelect.addEventListener("change", () => {
      setLanguage(languageSelect.value, { persist: true });
    });
  }

  function feedbackRepoUrl() {
    if (REPO_URL) return REPO_URL.replace(/\/+$/, "");
    const host = location.hostname;
    if (!host.endsWith(".github.io")) return "";
    const owner = host.slice(0, -".github.io".length);
    const repo = location.pathname.split("/").filter(Boolean)[0];
    return `https://github.com/${owner}/${repo || `${owner}.github.io`}`;
  }

  function applyFeedbackLinks() {
    const repo = feedbackRepoUrl();
    const base = repo || "https://github.com";
    const links = {
      feedbackIssues: repo ? `${repo}/issues/new?template=bug_report.yml` : base,
      feedbackIdeas: repo ? `${repo}/issues/new?template=feature_request.yml` : base,
      feedbackStar: base,
      footerFeedback: repo ? `${repo}/issues/new/choose` : base,
    };
    for (const [id, url] of Object.entries(links)) {
      const el = document.getElementById(id);
      if (el) el.href = url;
    }
  }

  /* ------------------------------------------------------------------ */
  /* state                                                              */
  /* ------------------------------------------------------------------ */

  function emptyTeam() {
    return Object.fromEntries(TRACKS.map((t) => [t.key, [null, null, null]]));
  }

  function loadState() {
    let saved = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw) || {};
    } catch (_) {
      saved = {};
    }

    // Restore the lineup if the tab closed mid-tutorial.
    let tourBackup = null;
    try {
      const rawBackup = localStorage.getItem(TOUR_BACKUP_KEY);
      if (rawBackup) tourBackup = JSON.parse(rawBackup) || null;
    } catch (_) {
      tourBackup = null;
    }
    if (
      tourBackup &&
      (Array.isArray(tourBackup.owned) || tourBackup.team)
    ) {
      saved = {
        ...saved,
        owned: Array.isArray(tourBackup.owned) ? tourBackup.owned : saved.owned,
        team: tourBackup.team || saved.team,
      };
    }

    const team = emptyTeam();
    const seen = new Set();
    const seenCharacters = new Set();
    const owned = new Set();

    if (Array.isArray(saved.owned)) {
      for (const raw of saved.owned) {
        const id = Number(raw);
        if (byId.has(id)) owned.add(id);
      }
    }

    for (const track of TRACKS) {
      const arr = saved.team?.[track.key];
      if (!Array.isArray(arr)) continue;
      for (let i = 0; i < 3; i++) {
        const raw = arr[i];
        let id = null;
        let strategy = null;
        if (typeof raw === "number") {
          id = raw;
        } else if (raw && typeof raw === "object") {
          id = Number(raw.id);
          strategy = raw.strategy;
        }
        const c = byId.get(id);
        if (!c || seen.has(id) || seenCharacters.has(characterKey(c))) continue;
        team[track.key][i] = { id, strategy: validStrategy(c, strategy) };
        seen.add(id);
        seenCharacters.add(characterKey(c));
        owned.add(id);
      }
    }

    // Migrate the old "Unplaced" tab and the old sort values.
    const legacyFilter = saved.ui?.filter;
    const savedFilter = ["all", "owned", "upcoming"].includes(legacyFilter)
      ? legacyFilter
      : "all";
    const legacySort = saved.ui?.sort;
    const savedSort = ["release", "name", "id"].includes(legacySort)
      ? legacySort
      : "release";
    const defaultDir = legacySort === "newest" ? "desc" : "asc";
    const savedDir = ["asc", "desc"].includes(saved.ui?.dir)
      ? saved.ui.dir
      : defaultDir;
    const savedServer = SERVERS.some((s) => s.id === saved.ui?.server)
      ? saved.ui.server
      : "en";
    const savedLayout = ["side", "overlay"].includes(
      saved.ui?.collectionLayout,
    )
      ? saved.ui.collectionLayout
      : defaultCollectionLayout();
    const savedPanelSpeed =
      saved.ui?.animatePanel === false
        ? 0
        : normalizePanelSpeed(saved.ui?.panelSpeed);

    return {
      owned,
      team,
      ui: {
        filter: savedFilter,
        hidePlaced:
          typeof saved.ui?.hidePlaced === "boolean"
            ? saved.ui.hidePlaced
            : true,
        showUpcoming:
          typeof saved.ui?.showUpcoming === "boolean"
            ? saved.ui.showUpcoming
            : false,
        sort: savedSort,
        dir: savedDir,
        server: savedServer,
        aptFilter: normalizeAptFilter(saved.ui?.aptFilter),
        collectionLayout: savedLayout,
        panelSpeed: savedPanelSpeed,
        sidebarWidth: clampSidebarWidth(saved.ui?.sidebarWidth),
        overlayWidth: clampOverlayWidth(saved.ui?.overlayWidth),
        warnings:
          typeof saved.ui?.warnings === "boolean" ? saved.ui.warnings : true,
        toastMode: ["bottom", "top", "off"].includes(saved.ui?.toastMode)
          ? saved.ui.toastMode
          : "bottom",
        artMode: ["lineup", "all", "none"].includes(saved.ui?.artMode)
          ? saved.ui.artMode
          : "lineup",
        exportHideApts:
          typeof saved.ui?.exportHideApts === "boolean"
            ? saved.ui.exportHideApts
            : false,
        search: typeof saved.ui?.search === "string" ? saved.ui.search : "",
      },
    };
  }

  const state = loadState();
  sidebarOpen =
    desktopMq.matches && state.ui.collectionLayout !== "overlay";
  document.documentElement.setAttribute(
    "data-collection-layout",
    state.ui.collectionLayout,
  );

  function persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          v: 2,
          owned: [...state.owned],
          team: state.team,
          ui: {
            filter: state.ui.filter,
            hidePlaced: state.ui.hidePlaced,
            showUpcoming: state.ui.showUpcoming,
            sort: state.ui.sort,
            dir: state.ui.dir,
            server: state.ui.server,
            aptFilter: state.ui.aptFilter,
            collectionLayout: state.ui.collectionLayout,
            panelSpeed: state.ui.panelSpeed,
            sidebarWidth: state.ui.sidebarWidth,
            overlayWidth: state.ui.overlayWidth,
            warnings: state.ui.warnings,
            toastMode: state.ui.toastMode,
            artMode: state.ui.artMode,
            exportHideApts: state.ui.exportHideApts,
            search: state.ui.search,
          },
        }),
      );
    } catch (err) {
      console.warn("Could not save builder state:", err);
    }
  }

  /* ------------------------------------------------------------------ */
  /* sidebar                                                            */
  /* ------------------------------------------------------------------ */

  function syncScrollLock() {
    const modalOpen = !pickerLayer.hidden || !tourLayer.hidden;
    const overlayPanel =
      state.ui.collectionLayout === "overlay" && sidebarOpen;
    document.body.classList.toggle("no-scroll", modalOpen || overlayPanel);
  }

  function updateFooterHeight() {
    const footer = document.querySelector(".site-footer");
    if (!footer) return;
    document.documentElement.style.setProperty(
      "--footer-height",
      `${footer.offsetHeight}px`,
    );
  }

  let lastCollectionColumns = 0;

  function updateCollectionColumns() {
    const panelWidth = Math.min(activeCollectionWidth(), window.innerWidth);
    let columns = 1;
    if (state.ui.collectionLayout === "overlay") {
      if (panelWidth >= 900) columns = 4;
      else if (panelWidth >= 720) columns = 3;
      else if (panelWidth >= 480) columns = 2;
    } else {
      if (panelWidth >= 650) columns = 3;
      else if (panelWidth >= 440) columns = 2;
    }
    if (columns === lastCollectionColumns) return;
    lastCollectionColumns = columns;
    document.documentElement.style.setProperty(
      "--collection-columns",
      String(columns),
    );
  }

  let fabPositionFrame = 0;
  let fabTrackFrame = 0;
  let fabTrackUntil = 0;
  let sidebarAnimTimer = 0;

  function positionCollectionFab() {
    const track = boardEl?.querySelector(".track");
    if (!track) return;
    const fab = $("toggleCollection");
    const width = fab.offsetWidth || 58;
    const trackLeft = track.getBoundingClientRect().left;
    const left = Math.max(6, trackLeft / 2 - width / 2);
    document.documentElement.style.setProperty("--fab-left", `${left}px`);
  }

  function scheduleCollectionFabPosition() {
    if (fabPositionFrame) return;
    fabPositionFrame = requestAnimationFrame(() => {
      fabPositionFrame = 0;
      positionCollectionFab();
    });
  }

  // Follow the workspace grid while it animates.
  function trackCollectionFabPosition(duration = 380) {
    fabTrackUntil = performance.now() + duration;
    if (fabTrackFrame) return;
    const tick = (now) => {
      positionCollectionFab();
      if (now < fabTrackUntil) {
        fabTrackFrame = requestAnimationFrame(tick);
      } else {
        fabTrackFrame = 0;
        document.body.classList.remove("app-booting");
        if (tourActive) scheduleTourPosition();
      }
    };
    fabTrackFrame = requestAnimationFrame(tick);
  }

  function applySidebarWidth(width) {
    const overlay = state.ui.collectionLayout === "overlay";
    const next = overlay
      ? clampOverlayWidth(width)
      : clampSidebarWidth(width);
    if (overlay) state.ui.overlayWidth = next;
    else state.ui.sidebarWidth = next;
    document.documentElement.style.setProperty("--sidebar-width", `${next}px`);
    updateCollectionColumns();
    if (panelResizer) {
      panelResizer.setAttribute("aria-valuenow", String(next));
      panelResizer.setAttribute(
        "aria-valuetext",
        t("{n} pixels", { n: next }),
      );
    }
    scheduleCollectionFabPosition();
    return next;
  }

  let panelSnapTimer = 0;
  let panelSnapFrame = 0;
  let panelSnapActive = false;

  function setSidebarAnimating(duration) {
    document.body.classList.add("sidebar-animating");
    if (sidebarAnimTimer) clearTimeout(sidebarAnimTimer);
    sidebarAnimTimer = setTimeout(() => {
      sidebarAnimTimer = 0;
      document.body.classList.remove("sidebar-animating");
    }, duration);
  }

  function finishPanelSnap() {
    if (panelSnapTimer) {
      clearTimeout(panelSnapTimer);
      panelSnapTimer = 0;
    }
    if (panelSnapFrame) {
      cancelAnimationFrame(panelSnapFrame);
      panelSnapFrame = 0;
    }
    if (!panelSnapActive) return;
    panelSnapActive = false;
    collectionPanel.removeAttribute("style");
    document.body.classList.remove("panel-snapping");
    scheduleCollectionFabPosition();
  }

  function setPanelFixed(rect) {
    const panel = collectionPanel;
    panel.style.position = "fixed";
    panel.style.left = `${rect.left}px`;
    panel.style.top = `${rect.top}px`;
    panel.style.width = `${rect.width}px`;
    panel.style.height = `${rect.height}px`;
    panel.style.margin = "0";
    panel.style.zIndex = "55";
    panel.style.transition = "none";
    panel.style.visibility = "visible";
    panel.style.pointerEvents = "none";
    panel.style.opacity = "1";
    panel.style.transform = "translateX(0)";
  }

  function preparePanelMeasure() {
    const panel = collectionPanel;
    panel.style.transition = "none";
    panel.style.transform = "none";
    panel.style.opacity = "1";
    panel.style.visibility = "visible";
    panel.style.pointerEvents = "none";
  }

  function startPanelSnap(rect, opening, duration) {
    const panel = collectionPanel;
    const offX = -(rect.left + rect.width + 32);
    const slideMs = Math.max(60, duration);
    panelSnapActive = true;

    if (opening) {
      panel.style.transform = `translateX(${offX}px)`;
    }

    panelSnapFrame = requestAnimationFrame(() => {
      panelSnapFrame = requestAnimationFrame(() => {
        panelSnapFrame = 0;
        if (!panelSnapActive) return;
        panel.style.transition = `transform ${slideMs}ms cubic-bezier(0.22, 0.9, 0.28, 1)`;
        if (opening) {
          panel.style.transform = "translateX(0)";
        } else {
          panel.style.transform = `translateX(${offX}px)`;
        }
      });
    });

    panelSnapTimer = setTimeout(() => {
      panelSnapTimer = 0;
      if (!panelSnapActive) return;
      panelSnapActive = false;
      panel.removeAttribute("style");
      document.body.classList.remove("panel-snapping");
      scheduleCollectionFabPosition();
    }, slideMs + 90);
  }

  function applySidebar({ animate = false } = {}) {
    finishPanelSnap();
    const overlay = state.ui.collectionLayout === "overlay";
    const animations = state.ui.panelSpeed > 0;
    const slideMs = state.ui.panelSpeed;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const snap =
      animate &&
      animations &&
      !overlay &&
      desktopMq.matches &&
      !reduceMotion &&
      !tourActive;
    const opening = sidebarOpen;
    let snapRect = null;

    if (animations) {
      setSidebarAnimating(
        snap ? slideMs + 100 : Math.max(260, slideMs + 60),
      );
    } else {
      if (sidebarAnimTimer) {
        clearTimeout(sidebarAnimTimer);
        sidebarAnimTimer = 0;
      }
      document.body.classList.remove("sidebar-animating");
    }

    if (snap) {
      document.body.classList.add("panel-snapping");
      if (!opening) {
        preparePanelMeasure();
        snapRect = collectionPanel.getBoundingClientRect();
        setPanelFixed(snapRect);
      }
    }

    document.body.classList.toggle("sidebar-open", sidebarOpen);
    document.body.classList.toggle("sidebar-closed", !sidebarOpen);
    collectionPanel.setAttribute("aria-hidden", String(!sidebarOpen));
    const collectionToggle = $("toggleCollection");
    collectionToggle.setAttribute("aria-expanded", String(sidebarOpen));
    collectionToggle.setAttribute(
      "aria-label",
      sidebarOpen ? t("Hide collection") : t("Show collection"),
    );
    collectionToggle.title = sidebarOpen
      ? t("Hide collection")
      : t("Show collection");

    if (overlay) {
      if (!animations) {
        scrim.classList.toggle("show", sidebarOpen);
        scrim.hidden = !sidebarOpen;
      } else if (sidebarOpen) {
        scrim.hidden = false;
        requestAnimationFrame(() => {
          scrim.classList.toggle("show", sidebarOpen);
        });
      } else {
        scrim.classList.remove("show");
        setTimeout(() => {
          if (!sidebarOpen && !scrim.classList.contains("show")) {
            scrim.hidden = true;
          }
        }, slideMs + 40);
      }
    } else {
      scrim.classList.remove("show");
      scrim.hidden = true;
    }
    syncScrollLock();

    if (snap) {
      if (opening) {
        preparePanelMeasure();
        snapRect = collectionPanel.getBoundingClientRect();
        setPanelFixed(snapRect);
      }
      startPanelSnap(snapRect, opening, slideMs);
      document.body.classList.remove("app-booting");
      scheduleCollectionFabPosition();
    } else if (!animations) {
      document.body.classList.remove("app-booting");
      scheduleCollectionFabPosition();
    } else {
      trackCollectionFabPosition(Math.max(260, slideMs + 80));
    }
  }

  function toggleSidebar() {
    if (!sidebarOpen) lastFocused = document.activeElement;
    sidebarOpen = !sidebarOpen;
    applySidebar({ animate: true });
  }

  function openSidebar({ focusSearch = true, animate = true } = {}) {
    const wasOpen = sidebarOpen;
    if (!wasOpen) {
      lastFocused = document.activeElement;
      sidebarOpen = true;
      applySidebar({ animate });
    }
    if (focusSearch) {
      const delay =
        wasOpen ? 30 : state.ui.collectionLayout === "overlay" ? 280 : 60;
      setTimeout(() => collectionSearch.focus(), delay);
    }
  }

  function closeSidebar({ restoreFocus = false, animate = true } = {}) {
    if (!sidebarOpen) return;
    sidebarOpen = false;
    applySidebar({ animate });
    if (restoreFocus && lastFocused?.focus) lastFocused.focus();
  }

  const COLLECTION_LAYOUT_ICONS = {
    side: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="14" y="4" width="7" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
    overlay: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="11" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="10" y="7" width="11" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
  };

  function updateCollectionLayoutControl() {
    const overlay = state.ui.collectionLayout === "overlay";
    if (collectionLayoutSelect) {
      collectionLayoutSelect.value = overlay ? "overlay" : "side";
    }
    if (collectionLayoutBtn) {
      collectionLayoutBtn.innerHTML = overlay
        ? COLLECTION_LAYOUT_ICONS.overlay
        : COLLECTION_LAYOUT_ICONS.side;
      collectionLayoutBtn.title = overlay
        ? t("Collection layout: on top. Click for side by side.")
        : t("Collection layout: side by side. Click for on top.");
      collectionLayoutBtn.setAttribute(
        "aria-label",
        collectionLayoutBtn.title,
      );
    }
  }

  function setCollectionLayout(layout, { notify = true } = {}) {
    const next = layout === "side" ? "side" : "overlay";
    if (state.ui.collectionLayout === next) {
      updateCollectionLayoutControl();
      return;
    }
    state.ui.collectionLayout = next;
    document.documentElement.setAttribute("data-collection-layout", next);
    sidebarOpen = true;
    applySidebarWidth(activeCollectionWidth());
    updateCollectionLayoutControl();
    applySidebar();
    persist();
    if (notify) {
      toast(
        next === "overlay"
          ? "Collection layout: on top."
          : "Collection layout: side by side.",
      );
    }
  }

  /* ------------------------------------------------------------------ */
  /* selection / placement                                              */
  /* ------------------------------------------------------------------ */

  function renderPlacementPositions(c) {
    if (!c) {
      placementPositions.innerHTML = "";
      return;
    }
    if (!STRATEGY_BY_KEY[pendingStrategy]) {
      pendingStrategy = bestStrategy(c);
    }
    placementPositions.innerHTML = DISPLAY_STRATEGIES.map((s) => {
      const grade = strategyGrade(c, s.key);
      const selected = s.key === pendingStrategy;
      return `
        <button class="pos-btn${selected ? " is-selected" : ""}" type="button"
                data-pos="${s.key}" aria-pressed="${selected}"
                aria-label="${s.label} ${t("strategy")}, ${t("grade")} ${grade}"
                title="${s.label} — ${grade}">
          ${positionIcon(s.key)}${gradeIcon(grade)}<span class="pos-label">${s.label}</span>
        </button>`;
    }).join("");
  }

  function updatePlacementBar(c) {
    if (!c) {
      placementBar.hidden = true;
      placementArt.innerHTML = "";
      placementHint.innerHTML = "";
      placementPositions.innerHTML = "";
      return;
    }
    placementArt.innerHTML = lineupArt(c);
    placementName.textContent = softHyphenate(fullNameOf(c));
    placementHint.textContent = t("Pick a running strategy, then click a slot.");
    renderPlacementPositions(c);
    placementBar.hidden = false;
  }

  function selectCharacter(id) {
    const c = byId.get(Number(id));
    if (!c) return;
    closePositionPopover();

    if (selectedId === c.id) {
      clearSelection();
      return;
    }

    selectedId = c.id;
    pendingStrategy = bestStrategy(c);
    document.body.classList.add("placing");
    renderBoard();
    renderCollectionGrid();
    updatePlacementBar(c);

    if (!desktopMq.matches) {
      closeSidebar();
    }
  }

  function clearSelection({ silent = true } = {}) {
    if (selectedId == null) return;
    selectedId = null;
    pendingStrategy = null;
    document.body.classList.remove("placing");
    updatePlacementBar(null);
    renderBoard();
    renderCollectionGrid();
    if (!silent) toast("Placement cancelled.");
  }

  /* ------------------------------------------------------------------ */
  /* mutations                                                          */
  /* ------------------------------------------------------------------ */

  function placeCharacter(trackKey, index, id, strategy = null) {
    const char = byId.get(Number(id));
    const track = TRACK_BY_KEY[trackKey];
    if (!char || !track) return;
    if (!Number.isInteger(index) || index < 0 || index > 2) return;

    let movedFrom = null;
    for (const t of TRACKS) {
      for (let i = 0; i < 3; i++) {
        const entry = state.team[t.key][i];
        if (!entry?.id) continue;
        if (sameCharacter(byId.get(entry.id), char)) {
          state.team[t.key][i] = null;
          if (!(t.key === trackKey && i === index)) {
            movedFrom = movedFrom || t.label;
          }
        }
      }
    }

    const displaced = state.team[trackKey][index];
    state.team[trackKey][index] = {
      id: char.id,
      strategy: validStrategy(char, strategy || bestStrategy(char)),
    };
    state.owned.add(char.id);

    persist();
    renderAll();

    if (movedFrom) {
      toast(
        t("{name} moved to {track} — only one per character.", {
          name: localizedName(char),
          track: track.label,
        }),
      );
    } else if (displaced?.id != null && displaced.id !== char.id) {
      const d = byId.get(displaced.id);
      toast(
        d
          ? t("{name} placed in {track} — {other} moved out.", {
              name: localizedName(char),
              track: track.label,
              other: localizedName(d),
            })
          : t("{name} placed in {track}.", {
              name: localizedName(char),
              track: track.label,
            }),
      );
    } else {
      toast(
        t("{name} placed in {track}.", {
          name: localizedName(char),
          track: track.label,
        }),
      );
    }
  }

  function moveSlot(fromTrack, fromIndex, toTrack, toIndex) {
    if (fromTrack === toTrack && fromIndex === toIndex) return;
    const from = TRACK_BY_KEY[fromTrack];
    const to = TRACK_BY_KEY[toTrack];
    if (!from || !to) return;

    const moving = state.team[fromTrack]?.[fromIndex];
    if (!moving) return;

    const target = state.team[toTrack]?.[toIndex] ?? null;
    state.team[toTrack][toIndex] = moving;
    state.team[fromTrack][fromIndex] = target;

    persist();
    renderAll();

    const movingChar = byId.get(moving.id);
    const targetChar = target ? byId.get(target.id) : null;
    toast(
      targetChar
        ? t("Swapped {a} and {b}.", {
            a: localizedName(movingChar) || t("character"),
            b: localizedName(targetChar),
          })
        : t("{name} moved to {track}.", {
            name: localizedName(movingChar) || t("Character"),
            track: to.label,
          }),
    );
  }

  function removeSlot(trackKey, index, { silent = false } = {}) {
    const track = TRACK_BY_KEY[trackKey];
    const entry = state.team[trackKey]?.[index];
    if (!entry || !track) return;
    state.team[trackKey][index] = null;
    persist();
    renderAll();
    const char = byId.get(entry.id);
    if (!silent) {
      toast(
        t("{name} removed from {track}.", {
          name: localizedName(char) || t("Character"),
          track: track.label,
        }),
      );
    }
  }

  function toggleOwned(id) {
    const char = byId.get(Number(id));
    if (!char) return;

    if (state.owned.has(char.id)) {
      state.owned.delete(char.id);
      let removedFrom = null;
      for (const track of TRACKS) {
        for (let i = 0; i < 3; i++) {
          if (state.team[track.key][i]?.id === char.id) {
            state.team[track.key][i] = null;
            removedFrom = track.label;
          }
        }
      }
      if (selectedId === char.id) {
        selectedId = null;
        document.body.classList.remove("placing");
        updatePlacementBar(null);
      }
      persist();
      renderAll();
      toast(
        removedFrom
          ? t("{name} marked not owned — removed from {track}.", {
              name: localizedName(char),
              track: removedFrom,
            })
          : t("{name} marked as not owned.", { name: localizedName(char) }),
      );
    } else {
      state.owned.add(char.id);
      persist();
      renderAll();
      toast(t("{name} added to your roster.", { name: localizedName(char) }));
    }
  }

  function currentThemeId() {
    const id = document.documentElement.getAttribute("data-theme");
    return THEMES.some((t) => t.id === id) ? id : DEFAULT_THEME_ID;
  }

  function applyTheme(id, { persist: save = false } = {}) {
    const theme =
      THEMES.find((t) => t.id === id) ||
      THEMES.find((t) => t.id === DEFAULT_THEME_ID) ||
      THEMES[0];
    document.documentElement.setAttribute("data-theme", theme.id);
    themeDot.style.background =
      document.documentElement.getAttribute("data-colorblind") === "true"
        ? "#0072b2"
        : theme.accent;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme.bg);
    if (save) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme.id);
      } catch (_) {
        /* ignore */
      }
    }
    renderThemeOptions();
  }

  function renderThemeOptions() {
    const current = currentThemeId();
    themeOptions.innerHTML = THEMES.map(
      (theme) => `
        <button class="theme-option${theme.id === current ? " is-active" : ""}" type="button"
                data-theme-id="${theme.id}" aria-pressed="${theme.id === current}">
          <span class="theme-swatch" style="--swatch-bg:${theme.bg};--swatch-accent:${theme.accent}"></span>
          ${themeLabel(theme.id)}
        </button>`,
    ).join("");
  }

  function applyColorblind(enabled, { persist: save = false } = {}) {
    document.documentElement.setAttribute(
      "data-colorblind",
      enabled ? "true" : "false",
    );
    if (colorblindToggle) colorblindToggle.checked = !!enabled;
    if (colorblindToggleTheme) colorblindToggleTheme.checked = !!enabled;
    const theme =
      THEMES.find((t) => t.id === currentThemeId()) ||
      THEMES.find((t) => t.id === DEFAULT_THEME_ID) ||
      THEMES[0];
    if (themeDot) {
      themeDot.style.background = enabled ? "#0072b2" : theme.accent;
    }
    if (save) {
      try {
        localStorage.setItem(COLORBLIND_STORAGE_KEY, enabled ? "1" : "0");
      } catch (_) {
        /* ignore */
      }
    }
  }

  function closeThemePopover() {
    if (themePopover.hidden) return;
    themePopover.hidden = true;
    themeBtn.setAttribute("aria-expanded", "false");
  }

  function openThemePopover() {
    closePositionPopover();
    closeServerPopover();
    closeAptFilterPopover();
    closeExportPopover();
    closeGear();
    renderThemeOptions();
    themePopover.hidden = false;
    themeBtn.setAttribute("aria-expanded", "true");
    const r = themeBtn.getBoundingClientRect();
    const popWidth = themePopover.offsetWidth;
    const popHeight = themePopover.offsetHeight;
    let left = Math.min(r.right - popWidth, window.innerWidth - popWidth - 8);
    left = Math.max(8, left);
    let top = r.bottom + 8;
    if (top + popHeight > window.innerHeight - 8) {
      top = r.top - popHeight - 8;
    }
    themePopover.style.left = `${left}px`;
    themePopover.style.top = `${Math.max(8, top)}px`;
  }

  /* ------------------------------------------------------------------ */
  /* settings / info                                                    */
  /* ------------------------------------------------------------------ */

  function setGearTab(tab) {
    for (const btn of gearPopover.querySelectorAll("[data-gear-tab]")) {
      const active = btn.dataset.gearTab === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    }
    for (const panel of gearPopover.querySelectorAll("[data-gear-panel]")) {
      panel.hidden = panel.dataset.gearPanel !== tab;
    }
    gearPopover.dataset.activeTab = tab;
    if (!gearPopover.hidden) requestAnimationFrame(positionGear);
  }

  function syncSettingsControls() {
    const colorblind =
      document.documentElement.getAttribute("data-colorblind") === "true";
    artModeSelect.value = state.ui.artMode;
    colorblindToggle.checked = colorblind;
    if (colorblindToggleTheme) colorblindToggleTheme.checked = colorblind;
    warningsToggle.checked = state.ui.warnings;
    toastModeSelect.value = state.ui.toastMode;
    if (collectionLayoutSelect) {
      collectionLayoutSelect.value =
        state.ui.collectionLayout === "overlay" ? "overlay" : "side";
    }
    if (panelSpeedSelect) {
      panelSpeedSelect.value = String(state.ui.panelSpeed);
    }
  }

  function applyPanelAnimationSettings() {
    const enabled = state.ui.panelSpeed > 0;
    document.documentElement.style.setProperty(
      "--panel-slide",
      `${state.ui.panelSpeed}ms`,
    );
    document.body.classList.toggle("panel-animation-off", !enabled);
    if (!enabled) finishPanelSnap();
  }

  function closeGear() {
    if (gearPopover.hidden) return;
    gearPopover.hidden = true;
    gearBtn.setAttribute("aria-expanded", "false");
  }

  function positionGear() {
    const r = gearBtn.getBoundingClientRect();
    const width = gearPopover.offsetWidth;
    const height = gearPopover.offsetHeight;
    let left = Math.min(r.right - width, window.innerWidth - width - 8);
    left = Math.max(8, left);
    let top = r.bottom + 8;
    if (top + height > window.innerHeight - 8) {
      top = r.top - height - 8;
    }
    gearPopover.style.left = `${left}px`;
    gearPopover.style.top = `${Math.max(8, top)}px`;
  }

  function openGear(tab = "settings") {
    closeThemePopover();
    closeServerPopover();
    closePositionPopover();
    closeAptFilterPopover();
    closeExportPopover();
    if (!desktopMq.matches && sidebarOpen) closeSidebar();
    syncSettingsControls();
    setGearTab(tab);
    gearPopover.hidden = false;
    gearBtn.setAttribute("aria-expanded", "true");
    positionGear();
  }

  /* ------------------------------------------------------------------ */
  /* server                                                             */
  /* ------------------------------------------------------------------ */

  function renderServerOptions() {
    const current = currentServer();
    serverOptions.innerHTML = SERVERS.map(
      (s) => `
        <button class="server-option${s.id === current.id ? " is-active" : ""}" type="button"
                data-server="${s.id}" aria-pressed="${s.id === current.id}">
          <span class="server-option-code">${s.code}</span>
          <span class="server-option-name">${s.label}</span>
          <span class="server-option-check" aria-hidden="true">${s.id === current.id ? "✓" : ""}</span>
        </button>`,
    ).join("");
  }

  function closeServerPopover() {
    if (serverPopover.hidden) return;
    serverPopover.hidden = true;
    serverBtn.setAttribute("aria-expanded", "false");
  }

  function openServerPopover() {
    closeThemePopover();
    closePositionPopover();
    closeAptFilterPopover();
    closeExportPopover();
    closeGear();
    renderServerOptions();
    serverPopover.hidden = false;
    serverBtn.setAttribute("aria-expanded", "true");
    const r = serverBtn.getBoundingClientRect();
    const popWidth = serverPopover.offsetWidth;
    const popHeight = serverPopover.offsetHeight;
    let left = Math.min(r.right - popWidth, window.innerWidth - popWidth - 8);
    left = Math.max(8, left);
    let top = r.bottom + 8;
    if (top + popHeight > window.innerHeight - 8) {
      top = r.top - popHeight - 8;
    }
    serverPopover.style.left = `${left}px`;
    serverPopover.style.top = `${Math.max(8, top)}px`;
  }

  function applyServer(id, { persist: save = false } = {}) {
    const server = SERVER_BY_ID[id] || SERVERS[0];
    state.ui.server = server.id;
    serverLabel.textContent = server.short;
    serverBtn.title = t("Server: {server}", { server: server.label });
    if (save) persist();
    renderServerOptions();
    closeServerPopover();
    renderAll();
    if (!pickerLayer.hidden) renderPicker();
  }

  /* ------------------------------------------------------------------ */
  /* aptitude filter                                                    */
  /* ------------------------------------------------------------------ */

  function activeAptFilter() {
    return aptFilterCtx === "picker" ? pickerAptFilter : state.ui.aptFilter;
  }

  function aptFilterIsActive(filter) {
    return !!(
      filter?.surfaces?.length ||
      filter?.distances?.length ||
      filter?.strategies?.length
    );
  }

  function updateFilterButtons() {
    const collectionActive = aptFilterIsActive(state.ui.aptFilter);
    const pickerActive = aptFilterIsActive(pickerAptFilter);
    collectionFilterBtn.classList.toggle("has-active", collectionActive);
    pickerFilterBtn.classList.toggle("has-active", pickerActive);
    collectionFilterBtn.title = collectionActive
      ? t("Filter active")
      : t("Filter by surface, distance, and minimum aptitude");
    pickerFilterBtn.title = pickerActive
      ? t("Filter active")
      : t("Filter by surface, distance, and minimum aptitude");
  }

  function renderAptFilterOptions() {
    const filter = activeAptFilter();
    const renderChoices = (container, options, key, datasetKey) => {
      const selected = filter[key] || [];
      container.innerHTML = options
        .map(([value, label]) => {
          const active =
            value === "" ? selected.length === 0 : selected.includes(value);
          return `
            <button type="button" data-${datasetKey}="${value}"
                    class="${active ? "active" : ""}"
                    aria-pressed="${active}">${label}</button>`;
        })
        .join("");
    };
    const syncGrade = (icon, key, value) => {
      icon.innerHTML = gradeIcon(value);
      const button = aptFilterPopover.querySelector(
        `.apt-min-button[data-grade-key="${key}"]`,
      );
      if (button) {
        button.title = t("Minimum aptitude: {grade}", { grade: value });
        button.setAttribute(
          "aria-label",
          t("Minimum aptitude {grade}", { grade: value }),
        );
      }
    };

    renderChoices(aptSurfaceOptions, APT_SURFACES, "surfaces", "apt-surface");
    renderChoices(
      aptDistanceOptions,
      APT_DISTANCES,
      "distances",
      "apt-distance",
    );
    renderChoices(
      aptStrategyOptions,
      APT_STRATEGIES,
      "strategies",
      "apt-strategy",
    );
    syncGrade(aptSurfaceGradeIcon, "surfaceGrade", filter.surfaceGrade);
    syncGrade(aptDistanceGradeIcon, "distanceGrade", filter.distanceGrade);
    syncGrade(aptStrategyGradeIcon, "strategyGrade", filter.strategyGrade);
    translateDom(aptFilterPopover);
  }

  function renderGradeMenu() {
    if (!gradeMenuCtx) return;
    const current = activeAptFilter()[gradeMenuCtx];
    aptGradeOptions.innerHTML = APT_GRADES.map(
      (grade) => `
        <button class="apt-grade-option${current === grade ? " is-active" : ""}" type="button"
                data-apt-grade="${grade}" role="option" aria-selected="${current === grade}"
                title="${t("At least {grade}", { grade })}" aria-label="${t("Minimum aptitude {grade}", { grade })}">
          ${gradeIcon(grade)}
        </button>`,
    ).join("");
  }

  function closeGradeMenu() {
    if (aptGradePopover.hidden) return;
    aptGradePopover.hidden = true;
    if (gradeMenuButton) gradeMenuButton.setAttribute("aria-expanded", "false");
    gradeMenuCtx = null;
    gradeMenuButton = null;
  }

  function openGradeMenu(button) {
    const key = button.dataset.gradeKey;
    if (!key) return;
    if (!aptGradePopover.hidden && gradeMenuCtx === key) {
      closeGradeMenu();
      return;
    }
    closeGradeMenu();
    gradeMenuCtx = key;
    gradeMenuButton = button;
    renderGradeMenu();
    aptGradePopover.hidden = false;
    button.setAttribute("aria-expanded", "true");
    const rect = button.getBoundingClientRect();
    const width = aptGradePopover.offsetWidth;
    const height = aptGradePopover.offsetHeight;
    let left = Math.min(rect.left, window.innerWidth - width - 8);
    left = Math.max(8, left);
    let top = rect.bottom + 6;
    if (top + height > window.innerHeight - 8) {
      top = rect.top - height - 6;
    }
    aptGradePopover.style.left = `${left}px`;
    aptGradePopover.style.top = `${Math.max(8, top)}px`;
  }

  function closeAptFilterPopover() {
    closeGradeMenu();
    if (aptFilterPopover.hidden) return;
    aptFilterPopover.hidden = true;
    collectionFilterBtn.setAttribute("aria-expanded", "false");
    pickerFilterBtn.setAttribute("aria-expanded", "false");
    aptFilterCtx = null;
  }

  function openAptFilterPopover(button, context) {
    if (!aptFilterPopover.hidden && aptFilterCtx === context) {
      closeAptFilterPopover();
      return;
    }
    closeThemePopover();
    closeServerPopover();
    closePositionPopover();
    closeExportPopover();
    closeGradeMenu();
    closeGear();
    aptFilterCtx = context;
    renderAptFilterOptions();
    aptFilterPopover.hidden = false;
    collectionFilterBtn.setAttribute("aria-expanded", "false");
    pickerFilterBtn.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-expanded", "true");
    const r = button.getBoundingClientRect();
    const popWidth = aptFilterPopover.offsetWidth;
    const popHeight = aptFilterPopover.offsetHeight;
    let left = Math.min(r.right - popWidth, window.innerWidth - popWidth - 8);
    left = Math.max(8, left);
    let top = r.bottom + 8;
    if (top + popHeight > window.innerHeight - 8) {
      top = r.top - popHeight - 8;
    }
    aptFilterPopover.style.left = `${left}px`;
    aptFilterPopover.style.top = `${Math.max(8, top)}px`;
  }

  function applyAptFilter(patch) {
    const filter = activeAptFilter();
    Object.assign(filter, patch);
    if (aptFilterCtx !== "picker") persist();
    renderAptFilterOptions();
    updateFilterButtons();
    renderCollectionGrid();
    if (!pickerLayer.hidden) renderPicker();
  }

  function toggleAptValue(key, value) {
    if (value === "") {
      applyAptFilter({ [key]: [] });
      return;
    }
    const filter = activeAptFilter();
    const next = new Set(filter[key] || []);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    applyAptFilter({ [key]: [...next] });
  }

  function resetAptFilter() {
    applyAptFilter({ ...DEFAULT_APT_FILTER });
  }

  /* ------------------------------------------------------------------ */
  /* export                                                             */
  /* ------------------------------------------------------------------ */

  function closeExportPopover() {
    if (exportPopover.hidden) return;
    exportPopover.hidden = true;
    exportBtn.setAttribute("aria-expanded", "false");
  }

  function openExportPopover() {
    closeThemePopover();
    closeServerPopover();
    closeAptFilterPopover();
    closePositionPopover();
    closeGear();
    exportPopover.hidden = false;
    exportBtn.setAttribute("aria-expanded", "true");
    exportHideApts.checked = !!state.ui.exportHideApts;
    const r = exportBtn.getBoundingClientRect();
    const popWidth = exportPopover.offsetWidth;
    const popHeight = exportPopover.offsetHeight;
    let left = Math.min(r.right - popWidth, window.innerWidth - popWidth - 8);
    left = Math.max(8, left);
    let top = r.bottom + 8;
    if (top + popHeight > window.innerHeight - 8) {
      top = r.top - popHeight - 8;
    }
    exportPopover.style.left = `${left}px`;
    exportPopover.style.top = `${Math.max(8, top)}px`;
  }

  async function captureLineupBlob() {
    if (typeof window.htmlToImage?.toBlob !== "function") {
      throw new Error("The PNG exporter is not loaded.");
    }
    closeExportPopover();
    const width = EXPORT_BOARD_WIDTH;
    const height = EXPORT_BOARD_HEIGHT;

    // Render off-screen so the live board stays untouched.
    const stage = document.createElement("div");
    stage.className = "export-stage";
    stage.setAttribute("aria-hidden", "true");
    if (state.ui.exportHideApts) stage.classList.add("hide-apts");
    const clone = boardEl.cloneNode(true);
    clone.removeAttribute("id");
    // Off-screen images need eager loading.
    clone.querySelectorAll("img").forEach((img) => {
      img.loading = "eager";
    });
    // Re-flow to the canonical full-board size.
    clone.style.width = `${width}px`;
    clone.style.height = `${height}px`;
    clone.style.maxWidth = "none";
    clone.style.minWidth = "0";
    clone.style.margin = "0";
    // The render always shows full labels.
    clone
      .querySelectorAll(".slot-apts")
      .forEach((row) =>
        row.classList.remove("apts-full", "apts-mixed", "apts-short", "apts-icons"),
      );
    stage.appendChild(clone);
    document.body.appendChild(stage);

    try {
      // Wait for staged artwork before capture.
      await Promise.race([
        Promise.all(
          [...clone.querySelectorAll("img")].map((img) =>
            img.decode ? img.decode().catch(() => {}) : Promise.resolve(),
          ),
        ),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      // Capture the five-track board only, with no page chrome and a
      // transparent background.
      return await window.htmlToImage.toBlob(clone, {
        backgroundColor: "transparent",
        pixelRatio: 2,
        cacheBust: true,
        width,
        height,
      });
    } finally {
      stage.remove();
    }
  }

  async function exportLineupPng() {
    try {
      toast("Rendering lineup…");
      const blob = await captureLineupBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `uma-team-trials-${new Date().toISOString().slice(0, 10)}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast("Lineup saved as PNG.");
    } catch (err) {
      console.warn("PNG export failed:", err);
      toast(err?.message || "Could not export the lineup.");
    }
  }

  async function copyLineupPng() {
    if (!navigator.clipboard?.write || typeof window.ClipboardItem === "undefined") {
      toast("Clipboard images are not supported in this browser — use Save PNG.");
      return;
    }
    try {
      toast("Rendering lineup…");
      // Start rendering while the click still counts as a user gesture, then
      // hand the pending blob to the clipboard API.
      const blobPromise = captureLineupBlob();
      blobPromise.catch(() => {});
      let item;
      try {
        item = new ClipboardItem({ "image/png": blobPromise });
      } catch (_) {
        const blob = await blobPromise;
        item = new ClipboardItem({ "image/png": blob });
      }
      window.focus();
      await navigator.clipboard.write([item]);
      await blobPromise;
      toast("Lineup copied to clipboard.");
    } catch (err) {
      console.warn("Clipboard copy failed:", err);
      toast("Could not copy the image — use Save PNG instead.");
    }
  }

  function closePositionPopover() {
    if (positionPopover.hidden) return;
    positionPopover.hidden = true;
    positionCtx = null;
  }

  function openPositionPopover(button, trackKey, index) {
    const entry = state.team[trackKey]?.[index];
    if (!entry) return;
    const char = byId.get(entry.id);
    if (!char) return;

    if (
      !positionPopover.hidden &&
      positionCtx &&
      positionCtx.trackKey === trackKey &&
      positionCtx.index === index
    ) {
      closePositionPopover();
      return;
    }

    closeThemePopover();
    closeServerPopover();
    closeAptFilterPopover();
    closeExportPopover();
    closeGear();

    positionCtx = { trackKey, index };
    const current = strategyFor(char, entry);

    positionOptions.innerHTML = DISPLAY_STRATEGIES.map((s) => {
      const grade = strategyGrade(char, s.key);
      const selected = s.key === current;
      return `
        <button class="position-option${selected ? " is-selected" : ""}" type="button"
                data-pos="${s.key}" aria-pressed="${selected}"
                aria-label="${s.label} ${t("strategy")}, ${t("grade")} ${grade}"
                title="${s.label} — ${grade}">
          ${positionIcon(s.key)}
          ${gradeIcon(grade)}
          <span class="pos-label">${s.label}</span>
        </button>`;
    }).join("");

    positionPopover.hidden = false;
    const btnRect = button.getBoundingClientRect();
    // Use layout size rather than the animated bounding box so reopening the
    // popover does not shift it sideways.
    const popWidth = positionPopover.offsetWidth;
    const popHeight = positionPopover.offsetHeight;
    let left = btnRect.right - popWidth;
    left = Math.max(8, Math.min(left, window.innerWidth - popWidth - 8));
    let top = btnRect.bottom + 6;
    if (top + popHeight > window.innerHeight - 8) {
      top = btnRect.top - popHeight - 6;
    }
    positionPopover.style.left = `${Math.max(8, left)}px`;
    positionPopover.style.top = `${Math.max(8, top)}px`;
  }

  function setStrategy(trackKey, index, key) {
    const entry = state.team[trackKey]?.[index];
    if (!entry) return;
    const char = byId.get(entry.id);
    if (!char) return;
    entry.strategy = validStrategy(char, key);
    closePositionPopover();
    persist();
    renderBoard();
    toast(
      t("{name}: {strategy} strategy.", {
        name: localizedName(char),
        strategy: STRATEGY_BY_KEY[entry.strategy].label,
      }),
    );
  }

  function clearTeam() {
    if (placedCount() === 0) {
      toast("The board is already empty.");
      return;
    }
    if (!window.confirm(t("Clear all 15 lineup slots? Your owned roster will be kept."))) {
      return;
    }
    state.team = emptyTeam();
    clearSelection();
    persist();
    renderAll();
    toast("Team cleared. Your collection is unchanged.");
  }

  /* ------------------------------------------------------------------ */
  /* board                                                              */
  /* ------------------------------------------------------------------ */

  function distanceAptLabel(track) {
    const full = track.distance;
    const short = track.shortDistance;
    if (!short || short === full) return `<em>${esc(full)}</em>`;
    // Sprint and Medium shorten first because they are the longest words.
    const early = track.key === "sprint" || track.key === "medium";
    const group = early ? "early" : "late";
    return (
      `<em class="apt-full apt-${group}">${esc(full)}</em>` +
      `<em class="apt-short apt-${group}">${esc(short)}</em>`
    );
  }

  function slotHtml(track, index, entry) {
    const baseAttrs = `data-track="${track.key}" data-index="${index}"`;
    const placingClass = selectedId != null ? " place-target" : "";

    if (!entry?.id) {
      return `
        <div class="slot empty${placingClass}" ${baseAttrs}
             role="button" tabindex="0"
             aria-label="${t("Empty {track} slot. Click to choose a character.", { track: track.label })}">
          <div class="slot-empty-inner">
            <span class="slot-plus">+</span>
            <span>Place here</span>
          </div>
        </div>`;
    }

    const c = byId.get(entry.id);
    if (!c) {
      return `<div class="slot empty" ${baseAttrs}></div>`;
    }

    const strategyKey = strategyFor(c, entry);
    const strategy = STRATEGY_BY_KEY[strategyKey];
    const surfaceGrade = c.aptitude?.[track.surface] || "G";
    const distanceGrade = c.aptitude?.[track.distanceKey] || "G";
    const strategyGradeValue = strategyGrade(c, strategyKey);
    const upcoming = isUpcoming(c);
    const tooltip = `${charTitle(c)}\n\n${t("Click the strategy icon to change running strategy · drag to move")}`;

    return `
      <div class="slot filled${upcoming ? " upcoming" : ""}${placingClass}" ${baseAttrs}
           role="button" tabindex="0" draggable="true"
           aria-label="${esc(t("{name}, {track} slot. Surface {surface}, distance {distance}, running strategy {strategy} {grade}.", { name: fullNameOf(c), track: track.label, surface: surfaceGrade, distance: distanceGrade, strategy: strategy.label, grade: strategyGradeValue }))}"
           title="${esc(tooltip)}">
        <button class="slot-remove" type="button" data-remove="${index}"
                aria-label="${esc(t("Remove {name} from {track}", { name: localizedName(c), track: track.label }))}" title="${t("Remove from slot")}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>
        </button>
        <button class="slot-style-btn" type="button"
                aria-label="${t("Running strategy: {strategy}. Click to change.", { strategy: strategy.label })}"
                title="${t("Strategy: {strategy} ({grade}) — click to change", { strategy: strategy.label, grade: strategyGradeValue })}">
          ${positionIcon(strategyKey)}
        </button>
        <div class="slot-art">${lineupArt(c)}</div>
        <div class="slot-footer">
          <span class="slot-name">${esc(softHyphenate(localizedName(c)))}</span>
        </div>
        <div class="slot-apts">
          <span class="slot-apt" title="${t("Surface aptitude")}">
            <em>${track.surfaceLabel}</em>${gradeIcon(surfaceGrade)}
          </span>
          <span class="slot-apt" title="${t("{distance} aptitude", { distance: track.distance })}">
            ${distanceAptLabel(track)}${gradeIcon(distanceGrade)}
          </span>
          <span class="slot-apt" title="${t("Running strategy aptitude")}">
            <em>${strategy.label}</em>${gradeIcon(strategyGradeValue)}
          </span>
        </div>
      </div>`;
  }

  function strategyOverlaps() {
    const overlaps = [];
    for (const track of TRACKS) {
      const groups = new Map();
      for (const entry of state.team[track.key]) {
        if (entry?.id == null) continue;
        const c = byId.get(entry.id);
        if (!c) continue;
        const key = strategyFor(c, entry);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(c.name);
      }
      for (const [key, names] of groups) {
        if (names.length > 1) {
          overlaps.push({ track, key, names });
        }
      }
    }
    return overlaps;
  }

  function updateStrategyWarnings() {
    if (!lineupWarning) return;
    const overlaps = state.ui.warnings ? strategyOverlaps() : [];
    const warnedTracks = new Set(overlaps.map((item) => item.track.key));
    for (const trackEl of boardEl.querySelectorAll(".track")) {
      trackEl.classList.toggle(
        "has-strategy-warning",
        warnedTracks.has(trackEl.dataset.track),
      );
    }
    if (!state.ui.warnings || !overlaps.length) {
      lineupWarning.hidden = true;
      lineupWarning.innerHTML = "";
      return;
    }
    const parts = overlaps.map(
      (item) =>
        `<span class="warning-part" title="${esc(item.names.join(", "))}"><b>${item.track.label}</b>: ${item.names.length}× ${STRATEGY_BY_KEY[item.key].label}</span>`,
    );
    lineupWarning.innerHTML = `
      <span class="warning-icon" aria-hidden="true">!</span>
      <span class="warning-copy"><b>Strategy overlap</b>${parts.join("")}</span>
      <button class="link-btn warning-disable" id="disableWarnings" type="button">Turn off warnings</button>`;
    lineupWarning.hidden = false;
    translateDom(lineupWarning);
  }

  function setWarnings(enabled) {
    state.ui.warnings = !!enabled;
    persist();
    const toggle = $("warningsToggle");
    if (toggle) toggle.checked = state.ui.warnings;
    updateStrategyWarnings();
  }

  let aptFitFrame = 0;

  function scheduleAptitudeFit() {
    if (aptFitFrame) return;
    aptFitFrame = requestAnimationFrame(() => {
      aptFitFrame = 0;
      fitAptitudeLabels();
    });
  }

  // Prefer full distance names; abbreviate the longest words first.
  function fitAptitudeLabels() {
    const rows = boardEl.querySelectorAll(".slot-apts");
    for (const row of rows) {
      row.classList.remove("apts-full", "apts-mixed", "apts-icons");
      row.classList.add("apts-short");
    }
    for (const row of rows) {
      if (!row.children.length) continue;
      const fits = () => {
        if (row.scrollWidth > row.clientWidth + 1) return false;
        for (const chip of row.children) {
          if (chip.scrollWidth > chip.clientWidth + 1) return false;
        }
        return true;
      };
      row.classList.remove("apts-short");
      row.classList.add("apts-full");
      if (fits()) continue;
      row.classList.remove("apts-full");
      row.classList.add("apts-mixed");
      if (fits()) continue;
      row.classList.remove("apts-mixed");
      row.classList.add("apts-short");
      if (fits()) continue;
      row.classList.remove("apts-short");
      row.classList.add("apts-icons");
    }
  }

  function renderBoard() {
    closePositionPopover();
    boardEl.innerHTML = TRACKS.map((track) => {
      const entries = state.team[track.key];
      return `
        <section class="track" data-track="${track.key}" aria-label="${t("{track} track", { track: track.label })}">
          <header class="track-head">
            <span class="track-label">${track.label}</span>
            <span class="track-warning-badge" aria-hidden="true">!</span>
          </header>
          <div class="track-body">
            ${entries.map((entry, i) => slotHtml(track, i, entry)).join("")}
          </div>
        </section>`;
    }).join("");
    updateStrategyWarnings();
    scheduleAptitudeFit();
    translateDom(boardEl);
  }

  function syncUpcomingCheckboxes() {
    pickerShowUpcoming.checked = !!state.ui.showUpcoming;
  }

  function setShowUpcoming(value) {
    state.ui.showUpcoming = !!value;
    persist();
    syncUpcomingCheckboxes();
    if (!pickerLayer.hidden) renderPicker();
  }

  function updateChrome() {
    const released = releasedCharacterCount();
    const upcoming = upcomingCharacterCount();
    const releasedOwned = [...state.owned].filter((id) => {
      const c = byId.get(id);
      return c && !isUpcoming(c);
    }).length;
    $("ownedCount").textContent = String(releasedOwned);
    $("ownedTotal").textContent = `/ ${released}`;
    $("panelOwned").textContent = String(releasedOwned);
    $("releasedCount").textContent = String(released);
    $("upcomingCount").textContent = String(upcoming);
    $("pickerShowUpcomingCount").textContent = String(upcoming);
    serverLabel.textContent = currentServer().short;
    serverBtn.title = t("Server: {server}", {
      server: currentServer().label,
    });
    syncUpcomingCheckboxes();

    const snapshot = formatDate(DATA.meta?.scrapedAt);
    $("helpSnapshot").textContent = snapshot;
  }

  function renderAll() {
    renderBoard();
    updateChrome();
    renderCollectionGrid();
    translateDom();
  }

  /* ------------------------------------------------------------------ */
  /* collection                                                         */
  /* ------------------------------------------------------------------ */

  function matchesSearch(c, query) {
    if (!query) return true;
    const names = [c.name, c.nameJp, c.nameKo, c.nameTw]
      .filter(Boolean)
      .join(" ");
    const titles = [c.titleGl, c.title, c.titleJp, c.titleKo, c.titleTw]
      .filter(Boolean)
      .join(" ");
    const raw = `${names} ${titles} ${groupSearchText(c)} ${c.id}`;
    const compactName = c.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    const haystack = `${norm(raw)} ${compactName}`;
    return query.split(/\s+/).every((token) => haystack.includes(token));
  }

  function matchesAptFilter(c, filter) {
    const passes = (keys, gradeKey) => {
      if (!keys?.length) return true;
      const minimum = GRADE_POINTS[filter[gradeKey]] || GRADE_POINTS.A;
      return keys.some(
        (key) => (GRADE_POINTS[c.aptitude?.[key]] || 0) >= minimum,
      );
    };
    return (
      passes(filter?.surfaces, "surfaceGrade") &&
      passes(filter?.distances, "distanceGrade") &&
      passes(filter?.strategies, "strategyGrade")
    );
  }

  function matchingCollection() {
    const query = norm(state.ui.search);
    const filter = state.ui.filter;

    return DATA.characters.filter((c) => {
      if (!matchesSearch(c, query)) return false;
      if (!matchesAptFilter(c, state.ui.aptFilter)) return false;
      if (filter === "upcoming") return isUpcoming(c);
      if (isUpcoming(c)) return false;
      if (filter === "owned") return state.owned.has(c.id);
      return true;
    });
  }

  function sortCollection(list) {
    const byName = (a, b) =>
      localizedName(a).localeCompare(localizedName(b), currentLocale()) ||
      outfitOf(a).localeCompare(outfitOf(b), currentLocale()) ||
      a.id - b.id;
    const direction = state.ui.dir === "desc" ? -1 : 1;
    const sorted = list.slice();

    if (state.ui.sort === "name") {
      sorted.sort((a, b) => direction * byName(a, b));
    } else if (state.ui.sort === "id") {
      sorted.sort((a, b) => direction * (a.id - b.id));
    } else {
      sorted.sort((a, b) => {
        const byRelease = releaseSortDate(a).localeCompare(releaseSortDate(b));
        if (byRelease) return direction * byRelease;
        return direction * (a.id - b.id);
      });
    }
    return sorted;
  }

  function aptRowsHtml(c) {
    return `
      <div class="apt-rows">
        ${APT_GROUPS.map(
          (group) => `
          <div class="apt-row" role="group" aria-label="${group.label}">
            <span class="apt-chips">
              ${group.items
                .map(([key, label]) => {
                  const grade = c.aptitude?.[key] || "G";
                  return `<span class="chip">${esc(label)} ${gradeIcon(grade)}</span>`;
                })
                .join("")}
            </span>
          </div>`,
        ).join("")}
      </div>`;
  }

  function cardHtml(c, { placed = false, sameCharacter = false } = {}) {
    const owned = state.owned.has(c.id);
    const outfit = outfitOf(c);
    const stars = "★".repeat(Math.max(1, Math.min(3, c.rarity || 3)));
    const selected = selectedId === c.id;
    const inUpcomingTab = state.ui.filter === "upcoming";
    const showPlaced =
      sameCharacter &&
      (state.ui.filter === "owned" || state.ui.filter === "all");
    const placedInLineup = placed && !inUpcomingTab;
    const alternatePlaced =
      sameCharacter && !placedInLineup && !inUpcomingTab;
    const group = groupLabelOf(c);
    const upcoming = isUpcoming(c);
    const ownedClass = inUpcomingTab ? "" : owned ? " owned" : " unowned";
    const status = placedInLineup
      ? t("Placed")
      : owned
        ? t("Owned")
        : t("Not owned");
    const titleLines = [
      charTitle(c),
      t("Group: {group}", { group }),
      t("{status} · Click to choose a slot, or drag to one", {
        status: `${status}${
          alternatePlaced
            ? ` · ${t("Another outfit is in your lineup")}`
            : ""
        }`,
      }),
    ].join("\n\n");

    return `
      <article class="char-card${ownedClass}${upcoming ? " upcoming" : ""}${selected ? " selected" : ""}${showPlaced ? " is-placed" : ""}"
               data-id="${c.id}" data-group="${esc(groupKeyOf(c))}" draggable="true"
               title="${esc(titleLines)}">
        <div class="card-top">
          <div class="char-art">
            ${collectionArt(c)}
          </div>
          <div class="char-ident">
            <h3>${esc(softHyphenate(localizedName(c)))}</h3>
            ${outfit ? `<p class="outfit">${esc(softHyphenate(outfit))}</p>` : ""}
            <div class="card-tags">
              <span class="rarity" aria-label="${t("{n} star", { n: c.rarity || 3 })}">${stars}</span>
            </div>
          </div>
        </div>
        ${aptRowsHtml(c)}
        <div class="card-actions">
          ${
            inUpcomingTab
              ? `<span class="upcoming-pill">Upcoming</span>`
              : `<button class="own-btn ${owned ? "is-owned" : ""}${placedInLineup ? " is-lineup" : ""}" type="button"
                  data-own="${c.id}" aria-pressed="${owned}"
                  title="${owned ? t("Mark as not owned") : t("Mark as owned")}">
            <span class="own-mark" aria-hidden="true">${owned ? "✓" : ""}</span>
            ${status}
          </button>`
          }
          <a class="details-btn" href="${esc(gameToraUrl(c))}" target="_blank" rel="noreferrer"
             title="${t("View details on GameTora")}" aria-label="${t("View {name} details on GameTora", { name: localizedName(c) })}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M19 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span>View details</span>
          </a>
        </div>
      </article>`;
  }

  function renderCollectionGrid() {
    const matching = matchingCollection();
    const placement = lineupPlacement();
    const sorted = sortCollection(matching);
    const canHidePlaced =
      state.ui.filter === "owned" || state.ui.filter === "all";
    const hidingPlaced = state.ui.hidePlaced && canHidePlaced;
    const rows = sorted.map((c) => {
      const sameCharacter = placement.keys.has(characterKey(c));
      return { c, placed: placement.ids.has(c.id), sameCharacter };
    });
    const visible = hidingPlaced
      ? rows.filter((row) => !row.sameCharacter)
      : rows;

    collectionGrid.innerHTML = visible
      .map((row) =>
        cardHtml(row.c, {
          placed: row.placed,
          sameCharacter: row.sameCharacter,
        }),
      )
      .join("");
    collectionEmpty.hidden = visible.length > 0;

    if (!visible.length) {
      const tab = state.ui.filter;
      if (sorted.length && hidingPlaced) {
        collectionEmpty.textContent = t(
          "All matching umas are in your lineup.",
        );
      } else if (tab === "upcoming") {
        collectionEmpty.textContent = t("No upcoming characters match.");
      } else if (tab === "owned") {
        collectionEmpty.textContent = t("No owned characters match.");
      } else {
        collectionEmpty.textContent = t("No characters match.");
      }
    }
    translateDom(collectionGrid);
  }

  function syncFilterButtons() {
    for (const btn of collectionFilters.querySelectorAll("[data-filter]")) {
      btn.classList.toggle("active", btn.dataset.filter === state.ui.filter);
    }
  }

  function syncSortControls() {
    collectionSort.value = state.ui.sort;
    const descending = state.ui.dir === "desc";
    collectionSortDir.textContent = descending ? "↓" : "↑";
    collectionSortDir.dataset.dir = state.ui.dir;
    const label = descending
      ? t("Sort descending")
      : t("Sort ascending");
    collectionSortDir.setAttribute("aria-label", label);
    collectionSortDir.title = label;
    updateFilterButtons();
  }

  function syncHidePlaced() {
    if (collectionHidePlaced) {
      collectionHidePlaced.checked = !!state.ui.hidePlaced;
    }
    if (pickerHidePlaced) {
      pickerHidePlaced.checked = !!state.ui.hidePlaced;
    }
  }

  function setHidePlaced(value) {
    state.ui.hidePlaced = !!value;
    persist();
    syncHidePlaced();
    renderCollectionGrid();
    if (!pickerLayer.hidden) renderPicker();
  }

  /* ------------------------------------------------------------------ */
  /* picker                                                             */
  /* ------------------------------------------------------------------ */

  function pickerCurrentId() {
    if (!pickerCtx) return null;
    return state.team[pickerCtx.trackKey]?.[pickerCtx.index]?.id ?? null;
  }

  function pickerList(
    placement = lineupPlacement(),
    currentId = pickerCurrentId(),
  ) {
    if (!pickerCtx) return { rows: [], hiddenByPlaced: 0 };
    const track = TRACK_BY_KEY[pickerCtx.trackKey];
    const query = norm(pickerSearch.value);
    let hiddenByPlaced = 0;

    let list = DATA.characters.filter((c) => {
      if (!state.ui.showUpcoming && isUpcoming(c)) return false;
      if (pickerOwnedOnly.checked && !state.owned.has(c.id)) return false;
      if (!matchesAptFilter(c, pickerAptFilter)) return false;
      if (!matchesSearch(c, query)) return false;
      if (!state.ui.hidePlaced || c.id === currentId) return true;
      const key = characterKey(c);
      if (
        placement.ids.has(c.id) ||
        (key && placement.keys.has(key))
      ) {
        hiddenByPlaced++;
        return false;
      }
      return true;
    });

    list = list.slice().sort((a, b) => {
      const ownedDiff =
        Number(state.owned.has(b.id)) - Number(state.owned.has(a.id));
      if (ownedDiff) return ownedDiff;
      const scoreDiff = pickerFitScore(b, track) - pickerFitScore(a, track);
      if (scoreDiff) return scoreDiff;
      return a.id - b.id;
    });

    return { rows: list.map((c) => ({ char: c })), hiddenByPlaced };
  }

  function pickAptsHtml(c, track) {
    const surfaceGrade = c.aptitude?.[track.surface] || "G";
    const distanceGrade = c.aptitude?.[track.distanceKey] || "G";

    return `
      <span class="pick-apts">
        <span class="pick-apt-row">
          <span class="pick-apt"><em>${track.surfaceLabel}</em>${gradeIcon(surfaceGrade)}</span>
          <span class="pick-apt"><em>${track.distance}</em>${gradeIcon(distanceGrade)}</span>
        </span>
        <span class="pick-apt-row">
          ${STRATEGIES.map(
            (s) =>
              `<span class="pick-apt"><em>${s.label}</em>${gradeIcon(strategyGrade(c, s.key))}</span>`,
          ).join("")}
        </span>
      </span>`;
  }

  function pickCardHtml(
    { char: c },
    track,
    { placed = false, sameCharacter = false, current = false } = {},
  ) {
    const grade = gradeFor(c, track);
    const owned = state.owned.has(c.id);
    const outfit = outfitOf(c);
    const upcoming = isUpcoming(c);
    const placedHere = placed && !current;
    const unavailable = sameCharacter && !current;
    const note = unavailable
      ? ` · ${
          placedHere
            ? t("Placed")
            : t("Another outfit is in your lineup")
        }`
      : owned
        ? ` · ${t("Owned")}`
        : "";

    return `
      <button class="pick-card ${owned ? "is-owned" : ""}${upcoming ? " upcoming" : ""}${unavailable ? " is-placed" : ""}" type="button"
              data-pick="${c.id}"
              title="${esc(
                `${charTitle(c)}\n\n${t("Group: {group}", { group: groupLabelOf(c) })}\n${t("{track} fit: {grade}", { track: track.label, grade })}${note}`,
              )}">
        ${
          unavailable
            ? '<span class="pick-placed-dot" aria-label="Placed"></span>'
            : owned
              ? '<span class="pick-owned-dot" aria-label="Owned"></span>'
              : ""
        }
        <span class="picker-art">
          ${pickerArt(c)}
        </span>
        <span class="pick-name">${esc(softHyphenate(localizedName(c)))}</span>
        <span class="pick-outfit">${esc(softHyphenate(outfit))}</span>
        ${pickAptsHtml(c, track)}
      </button>`;
  }

  function renderPicker() {
    if (!pickerCtx) return;
    const track = TRACK_BY_KEY[pickerCtx.trackKey];
    const placement = lineupPlacement();
    const currentId = pickerCurrentId();
    const { rows, hiddenByPlaced } = pickerList(placement, currentId);

    pickerGrid.innerHTML = rows
      .map((row) => {
        const key = characterKey(row.char);
        return pickCardHtml(row, track, {
          placed: placement.ids.has(row.char.id),
          sameCharacter: !!key && placement.keys.has(key),
          current: row.char.id === currentId,
        });
      })
      .join("");
    pickerEmpty.hidden = rows.length > 0;
    if (!rows.length) {
      if (hiddenByPlaced) {
        pickerEmpty.textContent = t(
          "All matching umas are in your lineup.",
        );
      } else if (state.ui.showUpcoming) {
        pickerEmpty.textContent = t("No characters match.");
      } else {
        pickerEmpty.textContent = t(
          "No available characters match. Tick Show upcoming to include unreleased characters.",
        );
      }
    }
    translateDom(pickerGrid);
  }

  function openPicker(trackKey, index) {
    const track = TRACK_BY_KEY[trackKey];
    if (!track) return;
    closePositionPopover();
    closeThemePopover();
    closeServerPopover();
    closeAptFilterPopover();
    closeExportPopover();
    closeGear();
    pickerCtx = { trackKey, index };
    const current = state.team[trackKey][index];
    const currentChar = current?.id != null ? byId.get(current.id) : null;

    pickerTitle.textContent = t("Select for {track}", {
      track: track.label,
    });
    pickerSubtitle.textContent = currentChar
      ? t("Replacing {name} - sorted by {track} fit.", {
          name: fullNameOf(currentChar),
          track: track.label,
        })
      : t("Sorted by {track} fit.", { track: track.label });
    pickerRemove.hidden = !currentChar;
    pickerSearch.value = "";
    pickerOwnedOnly.checked = false;
    pickerAptFilter = { ...DEFAULT_APT_FILTER };
    pickerEmpty.hidden = true;
    syncUpcomingCheckboxes();
    updateFilterButtons();

    renderPicker();
    pickerLayer.hidden = false;
    syncScrollLock();
    requestAnimationFrame(() => pickerSearch.focus());
  }

  function closePicker() {
    if (pickerLayer.hidden) return;
    closeAptFilterPopover();
    pickerLayer.hidden = true;
    pickerCtx = null;
    syncScrollLock();
  }

  /* ------------------------------------------------------------------ */
  /* help / tour                                                        */
  /* ------------------------------------------------------------------ */

  function openGearAbout() {
    openGear("about");
  }

  const tourCard = $("tourCard");
  const tourSpotlight = $("tourSpotlight");
  const tourDots = $("tourDots");
  let tourActive = false;
  let tourStep = 0;
  let tourSnapshot = null;
  let tourTimers = [];
  let tourPositionFrame = 0;
  let tourGhost = null;
  let tourPreparedStates = [];
  const tourDemo = { ownedId: null, charId: null, placement: null };

  function tourLater(fn, delay = 300) {
    const id = setTimeout(() => {
      if (tourActive) fn();
    }, delay);
    tourTimers.push(id);
    return id;
  }

  function clearTourTimers() {
    for (const id of tourTimers) clearTimeout(id);
    tourTimers = [];
    if (tourPositionFrame) {
      cancelAnimationFrame(tourPositionFrame);
      tourPositionFrame = 0;
    }
  }

  function removeTourGhost() {
    if (!tourGhost) return;
    tourGhost.remove();
    tourGhost = null;
  }

  function createTourGhost(id) {
    const card = collectionGrid.querySelector(
      `.char-card[data-id="${id}"]`,
    );
    if (!card) return;
    removeTourGhost();
    const rect = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ghost.classList.add("tour-drag-ghost");
    ghost.classList.remove("selected", "dragging");
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    document.body.appendChild(ghost);
    ghost.getBoundingClientRect();
    tourGhost = ghost;
  }

  function moveTourGhostTo(target) {
    if (!tourGhost || !target) return;
    const ghostRect = tourGhost.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const dx =
      targetRect.left +
      targetRect.width / 2 -
      (ghostRect.left + ghostRect.width / 2);
    const dy =
      targetRect.top +
      targetRect.height / 2 -
      (ghostRect.top + ghostRect.height / 2);
    tourGhost.style.transform = `translate(${dx}px, ${dy}px) scale(0.52) rotate(-3deg)`;
    tourGhost.style.opacity = "0.5";
  }

  function closeTourPopovers() {
    closeThemePopover();
    closeServerPopover();
    closeAptFilterPopover();
    closeExportPopover();
    closeGear();
    closeGradeMenu();
    if (!pickerLayer.hidden) closePicker();
  }

  function captureTourSnapshot() {
    return {
      owned: new Set(state.owned),
      team: JSON.parse(JSON.stringify(state.team)),
      ui: {
        filter: state.ui.filter,
        showUpcoming: state.ui.showUpcoming,
        sort: state.ui.sort,
        dir: state.ui.dir,
        search: state.ui.search,
        aptFilter: JSON.parse(JSON.stringify(state.ui.aptFilter)),
      },
      theme: currentThemeId(),
      sidebarOpen,
    };
  }

  function saveTourBackup() {
    try {
      localStorage.setItem(
        TOUR_BACKUP_KEY,
        JSON.stringify({
          owned: [...state.owned],
          team: state.team,
        }),
      );
    } catch (_) {
      /* ignore */
    }
  }

  function clearTourBackup() {
    try {
      localStorage.removeItem(TOUR_BACKUP_KEY);
    } catch (_) {
      /* ignore */
    }
  }

  function clearTeamForTour() {
    state.team = emptyTeam();
    selectedId = null;
    pendingStrategy = null;
    document.body.classList.remove("placing");
    persist();
    renderAll();
    updatePlacementBar(null);
  }

  function applyTourSnapshot(snapshot) {
    if (!snapshot) return;
    closeTourPopovers();
    state.owned = new Set(snapshot.owned);
    state.team = JSON.parse(JSON.stringify(snapshot.team));
    state.ui.filter = snapshot.ui.filter;
    state.ui.showUpcoming = snapshot.ui.showUpcoming;
    state.ui.sort = snapshot.ui.sort;
    state.ui.dir = snapshot.ui.dir;
    state.ui.search = snapshot.ui.search;
    state.ui.aptFilter = JSON.parse(
      JSON.stringify(snapshot.ui.aptFilter),
    );
    collectionSearch.value = state.ui.search;
    applyTheme(snapshot.theme);
    sidebarOpen = snapshot.sidebarOpen;
    selectedId = null;
    pendingStrategy = null;
    document.body.classList.remove("placing");
    syncFilterButtons();
    syncSortControls();
    renderAll();
    updatePlacementBar(null);
    applySidebar();
    persist();
  }

  function restoreTourSnapshot() {
    if (!tourSnapshot) return;
    const snapshot = tourSnapshot;
    tourSnapshot = null;
    applyTourSnapshot(snapshot);
  }

  function captureTourPreparedState(index) {
    if (!tourActive) return;
    tourPreparedStates[index] = captureTourSnapshot();
  }

  function tourResetView() {
    state.ui.filter = "all";
    state.ui.search = "";
    state.ui.sort = "release";
    state.ui.dir = "asc";
    state.ui.aptFilter = JSON.parse(JSON.stringify(DEFAULT_APT_FILTER));
    collectionSearch.value = "";
    syncFilterButtons();
    syncSortControls();
    renderCollectionGrid();
  }

  function tourOpenCollection() {
    openSidebar({ focusSearch: false });
  }

  function tourCloseCollectionForTarget() {
    if (state.ui.collectionLayout === "overlay") closeSidebar();
  }

  function tourFirstUnownedId() {
    const btn = collectionGrid.querySelector(
      ".char-card .own-btn:not(.is-owned)",
    );
    return btn ? Number(btn.dataset.own) : null;
  }

  function tourFirstAvailableCharacter() {
    const card =
      collectionGrid.querySelector(".char-card:not(.is-placed)") ||
      collectionGrid.querySelector(".char-card");
    return card ? Number(card.dataset.id) : null;
  }

  function tourOwnedTarget(id) {
    return id == null
      ? null
      : collectionGrid.querySelector(`[data-own="${id}"]`);
  }

  function tourPlacementTarget() {
    const p = tourDemo.placement;
    if (!p) return document.getElementById("board");
    return boardEl.querySelector(
      `.slot[data-track="${p.trackKey}"][data-index="${p.index}"]`,
    );
  }

  function tourApplyPlacement() {
    const p = tourDemo.placement;
    if (!p) return;
    const id = tourDemo.charId;
    if (id == null) return;
    const strategy = pendingStrategy;
    clearSelection({ silent: true });
    placeCharacter(p.trackKey, p.index, id, strategy);
  }

  const TOUR_STEPS = [
    {
      title: "Welcome to Team Trials Builder",
      body:
        "<p>Welcome! Mark the umas you have, then plan your runners for Team Trials and build your lineup.</p>",
      center: true,
    },
    {
      title: "Open your collection",
      body: "<p>This button opens your collection.</p>",
      target: () => $("toggleCollection"),
      prepare: () => closeSidebar(),
    },
    {
      title: "This is the Collection",
      body:
        "<p>This is the Collection. Mark the umas you have, search by name or outfit, and filter or sort the list.</p>",
      target: () => collectionPanel,
      anchor: () => collectionPanel,
      prepare: () => {
        tourOpenCollection();
        tourResetView();
      },
    },
    {
      title: "Upcoming characters",
      body:
        "<p>Unreleased characters live in the Upcoming tab and follow your selected server.</p>",
      target: () => collectionFilters.querySelector('[data-filter="upcoming"]'),
      anchor: () => collectionPanel,
      prepare: () => {
        tourOpenCollection();
        tourResetView();
        state.ui.filter = "upcoming";
        syncFilterButtons();
        renderCollectionGrid();
      },
    },
    {
      title: "Mark your roster",
      body: "<p>Press this button to mark the umas you own.</p>",
      target: () => tourOwnedTarget(tourDemo.ownedId),
      anchor: () => collectionPanel,
      prepare: () => {
        tourOpenCollection();
        tourResetView();
        tourDemo.ownedId = tourFirstUnownedId();
      },
      advance: () => {
        const id = tourDemo.ownedId;
        if (id == null) return;
        const button = tourOwnedTarget(id);
        if (button && button.getAttribute("aria-pressed") !== "true") {
          toggleOwned(id);
        }
      },
    },
    {
      title: "Build the lineup",
      body:
        "<p>Drag and drop a runner from the collection to place it on a slot.</p>",
      target: () => tourPlacementTarget(),
      revealDelay: 1500,
      captureDelay: 1450,
      prepare: () => {
        tourOpenCollection();
        tourResetView();
        clearSelection({ silent: true });
        const id = byId.has(100101)
          ? 100101
          : tourFirstAvailableCharacter();
        tourDemo.charId = id;
        tourDemo.placement = { trackKey: "medium", index: 0, id: null };
        if (id == null) return;
        createTourGhost(id);
        tourLater(tourCloseCollectionForTarget, 240);
        tourLater(() => {
          moveTourGhostTo(
            boardEl.querySelector(
              '.slot[data-track="medium"][data-index="0"]',
            ),
          );
        }, 620);
        tourLater(() => {
          removeTourGhost();
          tourApplyPlacement();
        }, 1250);
      },
    },
    {
      title: "Build the lineup",
      body: "<p>You can also click on a slot to select your runner.</p>",
      target: () =>
        boardEl.querySelector('.slot[data-track="medium"][data-index="1"]'),
      prepare: tourCloseCollectionForTarget,
    },
    {
      title: "Export the lineup",
      body:
        "<p>Save your lineup as a PNG or copy it to the clipboard.</p>",
      target: () => $("exportBtn"),
      prepare: tourCloseCollectionForTarget,
    },
    {
      title: "Switch servers",
      body: "<p>Here, you can change the server you are playing on.</p>",
      target: () => $("serverBtn"),
      prepare: tourCloseCollectionForTarget,
    },
    {
      title: "Color themes",
      body: "<p>Change the color theme here.</p>",
      target: () => $("themeBtn"),
      prepare: tourCloseCollectionForTarget,
    },
    {
      title: "Settings and info",
      body:
        "<p>You can find more options here, and replay this tutorial anytime.</p>",
      target: () => $("gearBtn"),
      prepare: tourCloseCollectionForTarget,
    },
    {
      title: "You’re all set!",
      body: "<p>Mark your roster, build your lineup, and have fun!</p>",
      center: true,
      prepare: () => closeTourPopovers(),
    },
  ];

  function tourTarget(step) {
    try {
      return step.target ? step.target() : null;
    } catch (_) {
      return null;
    }
  }

  function tourAnchor(step, target) {
    try {
      return step.anchor ? step.anchor() : target;
    } catch (_) {
      return target;
    }
  }

  function positionTourNow() {
    if (!tourActive) return;
    positionTourStep(TOUR_STEPS[tourStep - 1]);
  }

  function positionTourStep(step) {
    if (!tourActive || !step) return;
    if (step.center) {
      tourLayer.classList.add("is-centered");
      tourSpotlight.hidden = true;
      tourCard.style.left = "";
      tourCard.style.top = "";
      tourCard.style.width = "";
      tourCard.style.transform = "";
      tourCard.style.visibility = "visible";
      return;
    }

    const target = tourTarget(step);
    if (!target) {
      tourLayer.classList.add("is-centered");
      tourSpotlight.hidden = true;
      tourCard.style.left = "";
      tourCard.style.top = "";
      tourCard.style.width = "";
      tourCard.style.transform = "";
      tourCard.style.visibility = "visible";
      return;
    }

    tourLayer.classList.remove("is-centered");
    const anchor = tourAnchor(step, target) || target;
    const r = target.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    const pad = 6;
    const spotX = Math.max(0, r.left - pad);
    const spotY = Math.max(0, r.top - pad);
    const spotW = Math.min(window.innerWidth - spotX, r.width + pad * 2);
    const spotH = Math.min(window.innerHeight - spotY, r.height + pad * 2);
    tourSpotlight.style.left = `${spotX}px`;
    tourSpotlight.style.top = `${spotY}px`;
    tourSpotlight.style.width = `${Math.max(1, spotW)}px`;
    tourSpotlight.style.height = `${Math.max(1, spotH)}px`;
    tourSpotlight.hidden = false;

    const gap = 14;
    let left;
    let top;
    let cw;
    let ch;
    if (window.innerWidth <= 760) {
      tourCard.style.width = "";
      cw = tourCard.offsetWidth;
      ch = tourCard.offsetHeight;
      left = 12;
      top = window.innerHeight - ch - 12;
    } else {
      const maxWidth = Math.min(400, window.innerWidth - 24);
      const availableRight = window.innerWidth - a.right - gap * 2;
      const availableLeft = a.left - gap * 2;
      let cardWidth = maxWidth;
      if (availableRight < maxWidth && availableRight >= 260) {
        cardWidth = Math.floor(availableRight);
      } else if (availableLeft < maxWidth && availableLeft >= 260) {
        cardWidth = Math.floor(availableLeft);
      }
      tourCard.style.width = `${cardWidth}px`;
      cw = tourCard.offsetWidth;
      ch = tourCard.offsetHeight;
      const spaceRight = window.innerWidth - a.right;
      const spaceLeft = a.left;
      if (spaceRight >= cw + gap * 2) {
        left = a.right + gap;
      } else if (spaceLeft >= cw + gap * 2) {
        left = a.left - cw - gap;
      } else {
        left = Math.max(12, Math.min(a.left, window.innerWidth - cw - 12));
      }
      top = a.top + a.height / 2 - ch / 2;
      if (left >= a.left - 4 && left <= a.right + 4) {
        if (a.bottom + ch + gap < window.innerHeight) {
          top = a.bottom + gap;
        } else if (a.top - ch - gap > 0) {
          top = a.top - ch - gap;
        }
      }
      top = Math.max(12, Math.min(top, window.innerHeight - ch - 12));
    }
    tourCard.style.left = `${Math.max(12, Math.min(left, window.innerWidth - cw - 12))}px`;
    tourCard.style.top = `${Math.max(12, Math.min(top, window.innerHeight - ch - 12))}px`;
    tourCard.style.transform = "none";
    tourCard.style.visibility = "visible";
  }

  function revealTourStep(step) {
    if (!tourActive || TOUR_STEPS[tourStep - 1] !== step) return;
    const target = tourTarget(step);
    if (target) {
      try {
        target.scrollIntoView({ block: "center", inline: "nearest" });
      } catch (_) {
        /* ignore */
      }
    }
    positionTourStep(step);
  }

  function scheduleTourPosition() {
    if (!tourActive) return;
    if (tourPositionFrame) cancelAnimationFrame(tourPositionFrame);
    tourPositionFrame = requestAnimationFrame(() => {
      tourPositionFrame = 0;
      positionTourNow();
    });
  }

  function setTourStep(step, { prepare = true } = {}) {
    if (!tourActive) return;
    const total = TOUR_STEPS.length;
    const current = Math.min(total, Math.max(1, step));
    tourStep = current;
    clearTourTimers();
    removeTourGhost();
    closeTourPopovers();
    $("tourNext").disabled = false;
    $("tourBack").disabled = false;
    const data = TOUR_STEPS[current - 1];
    $("tourKicker").textContent = t("Tutorial · Step {current} of {total}", { current, total });
    $("tourTitle").textContent = t(data.title);
    $("tourBody").innerHTML = t(data.body);
    $("tourNext").hidden = current === total;
    $("tourDone").hidden = current !== total;
    $("tourBack").hidden = current === 1;
    for (const [index, dot] of [...tourDots.children].entries()) {
      dot.classList.toggle("active", index === current - 1);
    }
    tourCard.scrollTop = 0;
    tourCard.style.visibility = data.center ? "visible" : "hidden";
    tourLayer.classList.toggle("is-centered", !!data.center);
    tourSpotlight.hidden = true;
    if (prepare && data.prepare) data.prepare();
    if (prepare) {
      const captureDelay = Number(data.captureDelay) || 0;
      if (captureDelay > 0) {
        tourLater(
          () => captureTourPreparedState(current),
          captureDelay,
        );
      } else {
        captureTourPreparedState(current);
      }
    }
    if (data.center) {
      positionTourStep(data);
    } else {
      tourLater(
        () => revealTourStep(data),
        Number(data.revealDelay) || 420,
      );
    }
  }

  function openTour() {
    if (tourActive) closeTour({ seen: false, restore: false });
    closeGear();
    closeTourPopovers();
    tourSnapshot = captureTourSnapshot();
    saveTourBackup();
    clearTeamForTour();
    tourPreparedStates = [];
    tourActive = true;
    updateRotateHint();
    tourStep = 1;
    tourDemo.ownedId = null;
    tourDemo.charId = null;
    tourDemo.placement = null;
    tourDots.innerHTML = TOUR_STEPS.map(() => "<span></span>").join("");
    tourLayer.hidden = false;
    closeSidebar();
    clearSelection({ silent: true });
    window.addEventListener("scroll", scheduleTourPosition, true);
    window.addEventListener("resize", scheduleTourPosition);
    setTourStep(1);
    syncScrollLock();
  }

  function closeTour({ seen = true, restore = true } = {}) {
    if (!tourActive && tourLayer.hidden) return;
    clearTourTimers();
    removeTourGhost();
    window.removeEventListener("scroll", scheduleTourPosition, true);
    window.removeEventListener("resize", scheduleTourPosition);
    tourActive = false;
    tourPreparedStates = [];
    updateRotateHint();
    tourLayer.hidden = true;
    tourLayer.classList.remove("is-centered");
    tourSpotlight.hidden = true;
    tourCard.style.visibility = "visible";
    if (restore) {
      restoreTourSnapshot();
      clearTourBackup();
    }
    if (seen) {
      try {
        localStorage.setItem(TOUR_SEEN_KEY, "1");
      } catch (_) {
        /* ignore */
      }
    }
    syncScrollLock();
  }

  function finishTour() {
    closeTour();
    openSidebar({ focusSearch: true });
    toast("Tutorial complete — mark your umas, then build your team.");
  }

  function maybeShowTour() {
    let seen = false;
    try {
      seen = localStorage.getItem(TOUR_SEEN_KEY) === "1";
    } catch (_) {
      seen = false;
    }
    if (!seen) setTimeout(openTour, 500);
  }

  /* ------------------------------------------------------------------ */
  /* events: topbar / panel                                             */
  /* ------------------------------------------------------------------ */

  $("toggleCollection").addEventListener("click", toggleSidebar);
  $("closeCollection").addEventListener("click", () => closeSidebar({ restoreFocus: true }));
  scrim.addEventListener("click", () => closeSidebar({ restoreFocus: true }));
  $("clearTeam").addEventListener("click", clearTeam);

  gearBtn.addEventListener("click", () => {
    if (gearPopover.hidden) {
      openGear();
    } else {
      closeGear();
    }
  });
  $("closeGear").addEventListener("click", closeGear);
  gearPopover.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-gear-tab]");
    if (tab) setGearTab(tab.dataset.gearTab);
  });

  artModeSelect.addEventListener("change", () => {
    state.ui.artMode = artModeSelect.value;
    persist();
    renderAll();
    if (selectedId != null) {
      const c = byId.get(selectedId);
      if (c) updatePlacementBar(c);
    }
    if (!pickerLayer.hidden) renderPicker();
    const label = artModeSelect.options[artModeSelect.selectedIndex].text;
    toast(t("Chibi artworks: {label}.", { label }));
  });

  if (collectionLayoutSelect) {
    collectionLayoutSelect.addEventListener("change", () => {
      setCollectionLayout(collectionLayoutSelect.value);
    });
  }

  if (collectionLayoutBtn) {
    collectionLayoutBtn.addEventListener("click", () => {
      setCollectionLayout(
        state.ui.collectionLayout === "overlay" ? "side" : "overlay",
      );
    });
  }

  if (panelSpeedSelect) {
    panelSpeedSelect.addEventListener("change", () => {
      state.ui.panelSpeed = normalizePanelSpeed(panelSpeedSelect.value);
      persist();
      applyPanelAnimationSettings();
      syncSettingsControls();
    });
  }

  warningsToggle.addEventListener("change", () => {
    setWarnings(warningsToggle.checked);
  });

  showTourBtn.addEventListener("click", () => {
    openTour();
  });
  $("aboutTourBtn").addEventListener("click", openTour);

  $("closeTour").addEventListener("click", () => closeTour());
  $("tourSkip").addEventListener("click", () => closeTour());
  $("tourBack").addEventListener("click", () => {
    const target = tourStep - 1;
    if (target < 1) return;
    const snapshot = tourPreparedStates[target];
    if (snapshot) {
      applyTourSnapshot(snapshot);
      setTourStep(target, { prepare: false });
    } else {
      setTourStep(target);
    }
  });
  $("tourNext").addEventListener("click", () => {
    const step = TOUR_STEPS[tourStep - 1];
    if (step?.advance) {
      step.advance();
      $("tourNext").disabled = true;
      $("tourBack").disabled = true;
      tourLater(() => setTourStep(tourStep + 1), 450);
      return;
    }
    setTourStep(tourStep + 1);
  });
  $("tourDone").addEventListener("click", finishTour);

  toastModeSelect.addEventListener("change", () => {
    state.ui.toastMode = toastModeSelect.value;
    persist();
    applyToastSettings();
    if (state.ui.toastMode !== "off") {
      toast(
        t("Action messages: {label}.", {
          label:
            toastModeSelect.options[toastModeSelect.selectedIndex].text,
        }),
      );
    }
  });
  $("cancelPlacement").addEventListener("click", () => clearSelection({ silent: false }));

  lineupWarning.addEventListener("click", (e) => {
    if (e.target.closest("#disableWarnings")) {
      setWarnings(false);
    }
  });

  panelResizer.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    if (!desktopMq.matches && !sidebarOpen) return;
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = activeCollectionWidth();
    let targetX = e.clientX;
    let frame = 0;
    document.body.classList.add("panel-resizing");
    const apply = () => {
      frame = 0;
      applySidebarWidth(startWidth + targetX - startX);
    };
    const move = (ev) => {
      targetX = ev.clientX;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const finish = (ev) => {
      if (ev?.type === "pointerup" && Number.isFinite(ev.clientX)) {
        targetX = ev.clientX;
      }
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      applySidebarWidth(startWidth + targetX - startX);
      document.body.classList.remove("panel-resizing");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      persist();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  });

  panelResizer.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const step = e.key === "ArrowRight" ? 20 : -20;
    applySidebarWidth(activeCollectionWidth() + step);
    persist();
  });

  panelResizer.addEventListener("dblclick", () => {
    applySidebarWidth(defaultCollectionWidth());
    persist();
  });

  placementPositions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pos]");
    if (!btn) return;
    pendingStrategy = btn.dataset.pos;
    const c = selectedId != null ? byId.get(selectedId) : null;
    if (c) renderPlacementPositions(c);
  });

  positionOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pos]");
    if (!btn || !positionCtx) return;
    const { trackKey, index } = positionCtx;
    setStrategy(trackKey, index, btn.dataset.pos);
  });

  $("closePositionPopover").addEventListener("click", closePositionPopover);

  themeBtn.addEventListener("click", () => {
    if (themePopover.hidden) {
      openThemePopover();
    } else {
      closeThemePopover();
    }
  });

  themeOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme-id]");
    if (!btn) return;
    applyTheme(btn.dataset.themeId, { persist: true });
    closeThemePopover();
  });

  $("closeThemePopover").addEventListener("click", closeThemePopover);

  for (const toggle of [colorblindToggle, colorblindToggleTheme]) {
    if (!toggle) continue;
    toggle.addEventListener("change", () => {
      applyColorblind(toggle.checked, { persist: true });
    });
  }

  exportBtn.addEventListener("click", () => {
    if (exportPopover.hidden) {
      openExportPopover();
    } else {
      closeExportPopover();
    }
  });

  $("closeExportPopover").addEventListener("click", closeExportPopover);
  exportSave.addEventListener("click", exportLineupPng);
  exportCopy.addEventListener("click", copyLineupPng);
  exportHideApts.addEventListener("change", () => {
    state.ui.exportHideApts = exportHideApts.checked;
    persist();
  });

  serverBtn.addEventListener("click", () => {
    if (serverPopover.hidden) {
      openServerPopover();
    } else {
      closeServerPopover();
    }
  });

  serverOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-server]");
    if (!btn) return;
    applyServer(btn.dataset.server, { persist: true });
  });

  $("closeServerPopover").addEventListener("click", closeServerPopover);

  collectionFilterBtn.addEventListener("click", () => {
    openAptFilterPopover(collectionFilterBtn, "collection");
  });

  pickerFilterBtn.addEventListener("click", () => {
    openAptFilterPopover(pickerFilterBtn, "picker");
  });

  $("closeAptFilter").addEventListener("click", closeAptFilterPopover);

  aptSurfaceOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-apt-surface]");
    if (!btn) return;
    e.stopPropagation();
    toggleAptValue("surfaces", btn.dataset.aptSurface);
  });

  aptDistanceOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-apt-distance]");
    if (!btn) return;
    e.stopPropagation();
    toggleAptValue("distances", btn.dataset.aptDistance);
  });

  aptStrategyOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-apt-strategy]");
    if (!btn) return;
    e.stopPropagation();
    toggleAptValue("strategies", btn.dataset.aptStrategy);
  });

  aptFilterPopover.addEventListener("click", (e) => {
    const btn = e.target.closest(".apt-min-button");
    if (!btn) return;
    e.stopPropagation();
    openGradeMenu(btn);
  });

  aptGradeOptions.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-apt-grade]");
    if (!btn || !gradeMenuCtx) return;
    e.stopPropagation();
    const key = gradeMenuCtx;
    const value = btn.dataset.aptGrade;
    closeGradeMenu();
    applyAptFilter({ [key]: value });
  });

  $("aptFilterReset").addEventListener("click", resetAptFilter);

  document.addEventListener("click", (e) => {
    if (tourActive) return;
    if (!positionPopover.hidden) {
      if (positionPopover.contains(e.target)) return;
      if (e.target.closest(".slot-style-btn")) return;
      closePositionPopover();
    }
    if (!themePopover.hidden) {
      if (themePopover.contains(e.target)) return;
      if (e.target.closest("#themeBtn")) return;
      closeThemePopover();
    }
    if (!serverPopover.hidden) {
      if (serverPopover.contains(e.target)) return;
      if (e.target.closest("#serverBtn")) return;
      closeServerPopover();
    }
    if (!aptGradePopover.hidden) {
      if (aptGradePopover.contains(e.target)) return;
      if (e.target.closest(".apt-min-button")) return;
      closeGradeMenu();
    }
    if (!aptFilterPopover.hidden) {
      if (aptFilterPopover.contains(e.target)) return;
      if (aptGradePopover.contains(e.target)) return;
      if (e.target.closest("#collectionFilterBtn, #pickerFilterBtn")) return;
      closeAptFilterPopover();
    }
    if (!exportPopover.hidden) {
      if (exportPopover.contains(e.target)) return;
      if (e.target.closest("#exportBtn")) return;
      closeExportPopover();
    }
    if (!gearPopover.hidden) {
      if (gearPopover.contains(e.target)) return;
      if (e.target.closest("#gearBtn")) return;
      closeGear();
    }
  });

  window.addEventListener("resize", () => {
    if (!tourActive) {
      closePositionPopover();
      closeThemePopover();
      closeServerPopover();
      closeAptFilterPopover();
      closeExportPopover();
      closeGradeMenu();
      if (!gearPopover.hidden) positionGear();
    }
    updateCollectionColumns();
    updateFooterHeight();
    scheduleCollectionFabPosition();
    if (tourActive) scheduleTourPosition();
  });

  pickerShowUpcoming.addEventListener("change", () => {
    setShowUpcoming(pickerShowUpcoming.checked);
  });

  $("resetAll").addEventListener("click", () => {
    if (
      !window.confirm(
        t("Reset all saved data? This clears your owned roster and your team."),
      )
    ) {
      return;
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(COLORBLIND_STORAGE_KEY);
      localStorage.removeItem(TOUR_BACKUP_KEY);
    } catch (_) {
      /* ignore */
    }
    state.owned.clear();
    state.team = emptyTeam();
    state.ui = {
      filter: "all",
      hidePlaced: true,
      showUpcoming: false,
      sort: "release",
      dir: "asc",
      server: "en",
      aptFilter: { ...DEFAULT_APT_FILTER },
      collectionLayout: defaultCollectionLayout(),
      panelSpeed: PANEL_SPEED_DEFAULT,
      sidebarWidth: SIDEBAR_DEFAULT_WIDTH,
      overlayWidth: OVERLAY_DEFAULT_WIDTH,
      warnings: true,
      toastMode: "bottom",
      artMode: "lineup",
      search: "",
    };
    document.documentElement.setAttribute(
      "data-collection-layout",
      state.ui.collectionLayout,
    );
    collectionSearch.value = "";
    serverLabel.textContent = currentServer().short;
    serverBtn.title = t("Server: {server}", {
      server: currentServer().label,
    });
    renderServerOptions();
    applyColorblind(false);
    applySidebarWidth(activeCollectionWidth());
    updateCollectionLayoutControl();
    applySidebar();
    applyToastSettings();
    syncFilterButtons();
    syncSortControls();
    syncHidePlaced();
    applyPanelAnimationSettings();
    selectedId = null;
    document.body.classList.remove("placing");
    updatePlacementBar(null);
    closeGear();
    renderAll();
    toast("All saved data reset.");
  });

  collectionSearch.addEventListener("input", () => {
    state.ui.search = collectionSearch.value;
    persist();
    renderCollectionGrid();
  });

  collectionSort.addEventListener("change", () => {
    state.ui.sort = collectionSort.value;
    persist();
    syncSortControls();
    renderCollectionGrid();
  });

  collectionSortDir.addEventListener("click", () => {
    state.ui.dir = state.ui.dir === "desc" ? "asc" : "desc";
    persist();
    syncSortControls();
    renderCollectionGrid();
  });

  if (collectionHidePlaced) {
    collectionHidePlaced.addEventListener("change", () => {
      setHidePlaced(collectionHidePlaced.checked);
    });
  }

  if (pickerHidePlaced) {
    pickerHidePlaced.addEventListener("change", () => {
      setHidePlaced(pickerHidePlaced.checked);
    });
  }

  collectionFilters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    state.ui.filter = btn.dataset.filter;
    syncFilterButtons();
    persist();
    renderCollectionGrid();
  });

  collectionGrid.addEventListener("click", (e) => {
    const detailsBtn = e.target.closest(".details-btn");
    if (detailsBtn) {
      e.stopPropagation();
      return;
    }

    const ownBtn = e.target.closest("[data-own]");
    if (ownBtn) {
      e.preventDefault();
      e.stopPropagation();
      toggleOwned(ownBtn.dataset.own);
      return;
    }

    const card = e.target.closest(".char-card");
    if (card) selectCharacter(card.dataset.id);
  });

  collectionGrid.addEventListener("dragstart", (e) => {
    const card = e.target.closest(".char-card");
    if (!card) return;
    const payload = { type: "char", id: Number(card.dataset.id) };
    const serialized = JSON.stringify(payload);
    e.dataTransfer.setData("application/x-uma", serialized);
    e.dataTransfer.setData("text/plain", serialized);
    e.dataTransfer.effectAllowed = "copy";
    card.classList.add("dragging");
    document.body.classList.add("drag-carrying");

    if (selectedId != null) {
      selectedId = null;
      document.body.classList.remove("placing");
      updatePlacementBar(null);
      card.classList.remove("selected");
      boardEl
        .querySelectorAll(".slot.place-target")
        .forEach((el) => el.classList.remove("place-target"));
    }
  });

  collectionGrid.addEventListener("dragend", () => {
    document.body.classList.remove("drag-carrying");
    collectionGrid
      .querySelectorAll(".char-card.dragging")
      .forEach((el) => el.classList.remove("dragging"));
  });

  /* ------------------------------------------------------------------ */
  /* events: board                                                      */
  /* ------------------------------------------------------------------ */

  boardEl.addEventListener("click", (e) => {
    const slot = e.target.closest(".slot");
    if (!slot) return;

    const removeBtn = e.target.closest(".slot-remove");
    if (removeBtn) {
      e.preventDefault();
      e.stopPropagation();
      removeSlot(slot.dataset.track, Number(slot.dataset.index));
      return;
    }

    const styleBtn = e.target.closest(".slot-style-btn");
    if (styleBtn) {
      e.preventDefault();
      openPositionPopover(styleBtn, slot.dataset.track, Number(slot.dataset.index));
      return;
    }

    const trackKey = slot.dataset.track;
    const index = Number(slot.dataset.index);

    if (selectedId != null) {
      const id = selectedId;
      const strategy = pendingStrategy;
      clearSelection();
      placeCharacter(trackKey, index, id, strategy);
      return;
    }

    openPicker(trackKey, index);
  });

  boardEl.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
    if (e.target.closest(".slot-style-btn, .slot-remove")) return;
    const slot = e.target.closest(".slot");
    if (!slot) return;
    e.preventDefault();
    if (selectedId != null) {
      const id = selectedId;
      const strategy = pendingStrategy;
      clearSelection();
      placeCharacter(slot.dataset.track, Number(slot.dataset.index), id, strategy);
    } else {
      openPicker(slot.dataset.track, Number(slot.dataset.index));
    }
  });

  boardEl.addEventListener("dragstart", (e) => {
    const slot = e.target.closest(".slot.filled");
    if (!slot) return;
    const payload = {
      type: "slot",
      track: slot.dataset.track,
      index: Number(slot.dataset.index),
    };
    const serialized = JSON.stringify(payload);
    e.dataTransfer.setData("application/x-uma", serialized);
    e.dataTransfer.setData("text/plain", serialized);
    e.dataTransfer.effectAllowed = "move";
    slot.classList.add("dragging");
  });

  boardEl.addEventListener("dragend", () => {
    boardEl
      .querySelectorAll(".slot.dragging")
      .forEach((el) => el.classList.remove("dragging"));
    boardEl
      .querySelectorAll(".slot.drag-over")
      .forEach((el) => el.classList.remove("drag-over"));
  });

  boardEl.addEventListener("dragover", (e) => {
    const slot = e.target.closest(".slot");
    if (!slot) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = e.dataTransfer.effectAllowed === "copy" ? "copy" : "move";
    if (!slot.classList.contains("drag-over")) slot.classList.add("drag-over");
  });

  boardEl.addEventListener("dragleave", (e) => {
    const slot = e.target.closest(".slot");
    if (!slot) return;
    if (slot.contains(e.relatedTarget)) return;
    slot.classList.remove("drag-over");
  });

  boardEl.addEventListener("drop", (e) => {
    const slot = e.target.closest(".slot");
    if (!slot) return;
    e.preventDefault();
    boardEl
      .querySelectorAll(".slot.drag-over")
      .forEach((el) => el.classList.remove("drag-over"));

    let payload = null;
    const raw =
      e.dataTransfer.getData("application/x-uma") ||
      e.dataTransfer.getData("text/plain");
    try {
      payload = JSON.parse(raw);
    } catch (_) {
      payload = null;
    }
    if (!payload) return;

    const trackKey = slot.dataset.track;
    const index = Number(slot.dataset.index);

    if (payload.type === "char") {
      placeCharacter(trackKey, index, payload.id);
    } else if (payload.type === "slot") {
      moveSlot(payload.track, Number(payload.index), trackKey, index);
    }
  });

  /* ------------------------------------------------------------------ */
  /* events: picker                                                     */
  /* ------------------------------------------------------------------ */

  pickerSearch.addEventListener("input", renderPicker);
  pickerOwnedOnly.addEventListener("change", renderPicker);
  $("closePicker").addEventListener("click", closePicker);
  pickerLayer.addEventListener("click", (e) => {
    if (e.target === pickerLayer) closePicker();
  });

  pickerRemove.addEventListener("click", () => {
    if (!pickerCtx) return;
    const { trackKey, index } = pickerCtx;
    closePicker();
    removeSlot(trackKey, index);
  });

  pickerGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-pick]");
    if (!card || !pickerCtx) return;
    const { trackKey, index } = pickerCtx;
    closePicker();
    placeCharacter(trackKey, index, Number(card.dataset.pick));
  });

  /* ------------------------------------------------------------------ */
  /* global events                                                      */
  /* ------------------------------------------------------------------ */

  document.addEventListener("dragend", () => {
    document.body.classList.remove("drag-carrying");
  });
  document.addEventListener("drop", () => {
    document.body.classList.remove("drag-carrying");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.body.classList.remove("drag-carrying");
      if (!themePopover.hidden) {
        closeThemePopover();
        return;
      }
      if (!serverPopover.hidden) {
        closeServerPopover();
        return;
      }
      if (!aptGradePopover.hidden) {
        closeGradeMenu();
        return;
      }
      if (!aptFilterPopover.hidden) {
        closeAptFilterPopover();
        return;
      }
      if (!exportPopover.hidden) {
        closeExportPopover();
        return;
      }
      if (!gearPopover.hidden) {
        closeGear();
        return;
      }
      if (!tourLayer.hidden) {
        closeTour();
        return;
      }
      if (!positionPopover.hidden) {
        closePositionPopover();
        return;
      }
      if (!pickerLayer.hidden) {
        closePicker();
        return;
      }
      if (selectedId != null) {
        clearSelection({ silent: false });
        return;
      }
      if (
        state.ui.collectionLayout === "overlay" &&
        sidebarOpen
      ) {
        closeSidebar({ restoreFocus: true });
        return;
      }
    }

    if (
      e.key === "/" &&
      !isTypingTarget(e.target) &&
      pickerLayer.hidden
    ) {
      e.preventDefault();
      openSidebar();
      return;
    }

    if (
      e.key === "?" &&
      !isTypingTarget(e.target) &&
      pickerLayer.hidden &&
      tourLayer.hidden
    ) {
      e.preventDefault();
      openGearAbout();
    }
  });

  desktopMq.addEventListener("change", () => {
    sidebarOpen = desktopMq.matches && state.ui.collectionLayout !== "overlay";
    applySidebarWidth(activeCollectionWidth());
    applySidebar();
  });

  /* ------------------------------------------------------------------ */
  /* boot                                                               */
  /* ------------------------------------------------------------------ */

  const languageChosen = initLanguage();
  applyPanelAnimationSettings();
  applyTheme(currentThemeId());
  applyColorblind(
    document.documentElement.getAttribute("data-colorblind") === "true",
  );
  applyFeedbackLinks();
  document.documentElement.setAttribute(
    "data-collection-layout",
    state.ui.collectionLayout,
  );
  applySidebarWidth(activeCollectionWidth());
  updateCollectionLayoutControl();
  applyToastSettings();
  renderServerOptions();
  syncFilterButtons();
  syncSortControls();
  syncHidePlaced();
  collectionSearch.value = state.ui.search;
  renderAll();
  updatePlacementBar(null);
  applySidebar();
  updateFooterHeight();
  window.addEventListener("load", updateFooterHeight);
  if (document.fonts?.ready) document.fonts.ready.then(updateFooterHeight);
  if (languageChosen) maybeShowTour();
  persist(); // upgrades old saved teams to strategies
  clearTourBackup();
  document.documentElement.removeAttribute("data-i18n-booting");

  // Re-check whether the full distance names fit whenever the board resizes
  // (layout toggle, sidebar drag, window resize) or fonts finish loading.
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(scheduleAptitudeFit).observe(boardEl);
  }
  if (document.fonts?.ready) document.fonts.ready.then(scheduleAptitudeFit);

  /* ------------------------------------------------------------------ */
  /* phone orientation hint                                             */
  /* ------------------------------------------------------------------ */

  const ROTATE_DISMISS_KEY = "uma-tt-rotate-dismissed";
  let rotateHintDismissed = false;
  try {
    rotateHintDismissed = sessionStorage.getItem(ROTATE_DISMISS_KEY) === "1";
  } catch (_) {
    /* ignore */
  }

  function updateRotateHint() {
    if (!rotateHint) return;
    const portraitPhone =
      window.matchMedia("(max-width: 760px) and (orientation: portrait)")
        .matches && window.matchMedia("(pointer: coarse)").matches;
    const show =
      portraitPhone && !rotateHintDismissed && !tourActive;
    rotateHint.hidden = !show;
    document.body.classList.toggle("rotate-hint-open", show);
  }

  if (rotateDismiss) {
    rotateDismiss.addEventListener("click", () => {
      rotateHintDismissed = true;
      try {
        sessionStorage.setItem(ROTATE_DISMISS_KEY, "1");
      } catch (_) {
        /* ignore */
      }
      updateRotateHint();
    });
  }

  window.addEventListener("resize", updateRotateHint);
  window.addEventListener("orientationchange", () =>
    setTimeout(updateRotateHint, 250),
  );
  updateRotateHint();

  window.addEventListener("load", () => {
    setTimeout(scheduleAptitudeFit, 120);
  });
})();
