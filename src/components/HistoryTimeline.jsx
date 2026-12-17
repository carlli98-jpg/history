import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  useDeferredValue,
  memo,
} from 'react';
import {
  Landmark,
  BookOpen,
  Globe,
  Crown,
  Sparkles,
  ExternalLink,
  X,
  Moon,
  Sun,
  Languages,
  ChevronRight,
  ScrollText,
  Loader2,
  AlertCircle,
  Search,
  MapPin,
  Zap,
  Users,
  Link2,
  ArrowUpDown,
  RotateCcw,
  Check,
} from 'lucide-react';
import {
  SPINE_PALETTE,
  ERA_TAB_PALETTE,
  CHINA_CARD_THEMES,
  GLOBAL_CARD_THEMES,
  CATEGORY_META,
  SPINE_CAT_STYLES,
  SPINE_FIGURE_STYLES,
  RELATED_FALLBACK_TITLES,
  MODERN_DEEP_DIVE_IDS,
  FALLBACK_MANIFEST,
  getChipStyle,
  matchesEntryCategory,
  buildSearchItemHaystack,
  matchesSearchIndexCategory,
  resolveBilingualText,
  getRelatedLabel,
  dedupeLabeledItems,
  formatCoords,
  getEntrySortYear,
  formatYearNum,
  isFigureRelevantToEra,
  getFigureSortYear,
  formatFigureLifespan,
  safeSetStorage,
  parseHashState,
  getInitial3hkTheme,
  getInitialLang,
  copyTextWithFallback,
} from '../lib/historyUtils.js';
import { getWikiCacheKey, fetchWikipediaSummary } from '../lib/wikiApi.js';

const MAX_WIKI_CACHE = 120;
const INITIAL_VISIBLE_ENTRIES = 60;
const VISIBLE_ENTRIES_STEP = 60;

class TimelineErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F3F0FA] dark:bg-[#190F33] text-slate-900 dark:text-slate-100 p-4">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#251748] border-2 border-rose-400 p-6 text-center shadow-lg space-y-3">
            <AlertCircle className="w-8 h-8 text-[#E21B3C] mx-auto" />
            <h2 className="text-lg font-black">年表載入發生錯誤 / Timeline Render Error</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#46178F] hover:bg-[#5B21B6] text-white text-xs font-black cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重新整理 / Reload</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const TimelineRow = memo(function TimelineRow({
  item,
  idx,
  lang,
  isHighlighted,
  isCopied,
  selectedCategory,
  activeDeepDiveId,
  deepDiveMap,
  searchIndexMap,
  onCardWikiClick,
  onOpenWiki,
  onToggleCategory,
  onOpenDeepDive,
  onJumpToEntry,
  onCopyEntryLink,
}) {
  const spineStyle = SPINE_PALETTE[idx % SPINE_PALETTE.length];
  const chinaTheme = CHINA_CARD_THEMES[idx % CHINA_CARD_THEMES.length];
  const globalTheme = GLOBAL_CARD_THEMES[idx % GLOBAL_CARD_THEMES.length];
  const impactText = resolveBilingualText(item.impact, lang, '');
  const evidenceText = resolveBilingualText(item.evidence, lang, '');

  const chinaKeywords = dedupeLabeledItems(item.china?.keywords, lang);
  const globalKeywords = dedupeLabeledItems(item.global?.keywords, lang);
  const locations = dedupeLabeledItems(item.locations, lang);
  const figures = dedupeLabeledItems(item.figures, lang);

  const validRelated = useMemo(() => {
    if (!Array.isArray(item.relatedIds) || item.relatedIds.length === 0) return [];
    const uniqueRelIds = Array.from(
      new Set(item.relatedIds.filter((id) => id && id !== item.id))
    );
    return uniqueRelIds
      .slice(0, 3)
      .map((relId) => {
        const relItem = searchIndexMap[relId];
        const label = getRelatedLabel(relId, relItem, lang);
        const isMeaningful = Boolean(relItem?.title || RELATED_FALLBACK_TITLES[relId]);
        return { relId, relItem, label, isMeaningful };
      })
      .filter((r) => r.isMeaningful);
  }, [item.id, item.relatedIds, searchIndexMap, lang]);

  const relPillColors = [
    'bg-amber-100/95 hover:bg-amber-200 text-amber-950 border border-amber-400',
    'bg-teal-100/95 hover:bg-teal-200 text-teal-950 border border-teal-400',
    'bg-rose-100/95 hover:bg-rose-200 text-rose-950 border border-rose-400',
  ];

  return (
    <article
      id={`entry-${item.id}`}
      className={`grid grid-cols-1 lg:grid-cols-[1fr_230px_1fr] gap-3 lg:gap-4 items-stretch rounded-2xl transition-all duration-500 ${
        isHighlighted
          ? 'ring-4 ring-[#FACC15] ring-offset-4 ring-offset-[#F3F0FA] dark:ring-offset-[#190F33] scale-[1.005]'
          : ''
      }`}
    >
      {/* ZONE 1: LEFT - CHINA */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onCardWikiClick(item.china)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onCardWikiClick(item.china);
          }
        }}
        className={`rounded-2xl ${chinaTheme.card} border-2 border-b-4 p-4 shadow-sm hover:shadow-lg active:translate-y-0.5 transition-all flex flex-col justify-between cursor-pointer text-left`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-black shadow-2xs ${chinaTheme.badge}`}
            >
              {lang === 'zh' ? '中國' : 'CHINA'}
            </span>
            {item.rulerWiki && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenWiki(item.rulerWiki);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[#D89E00] hover:bg-[#EAB308] text-[#1E1400] border-b-2 border-[#946B00] cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>{resolveBilingualText(item.rulerWiki.label, lang, '')}</span>
              </button>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
            {resolveBilingualText(item.china?.title, lang, '')}
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-1.5 leading-relaxed">
            {resolveBilingualText(item.china?.detail, lang, '')}
          </p>

          {impactText && (
            <div className="mt-3 rounded-xl bg-amber-100/80 dark:bg-amber-950/45 border border-amber-400/70 dark:border-amber-600/50 px-3 py-2 flex items-start gap-2">
              <Zap className="w-4 h-4 text-[#B45309] dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-amber-950 dark:text-amber-100">
                <span className="font-black mr-1.5 text-[#B45309] dark:text-amber-300">
                  {lang === 'zh' ? '歷史影響：' : 'Impact:'}
                </span>
                {impactText}
              </div>
            </div>
          )}
        </div>

        {(chinaKeywords.length > 0 || locations.length > 0) && (
          <div className={`mt-3 pt-2.5 border-t ${chinaTheme.divider} space-y-2`}>
            {chinaKeywords.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {chinaKeywords.map((kw, kIdx) => (
                  <button
                    key={`${resolveBilingualText(kw.label, 'zh', kIdx)}-${kIdx}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenWiki(kw);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${getChipStyle(kw, kIdx, 'cn')}`}
                  >
                    <BookOpen className="w-3 h-3 shrink-0" />
                    <span>{resolveBilingualText(kw.label, lang, '')}</span>
                  </button>
                ))}
              </div>
            )}

            {locations.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {locations.map((loc, lIdx) => (
                  <button
                    key={`${resolveBilingualText(loc.name, 'zh', lIdx)}-${lIdx}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenWiki({ label: loc.name, wiki: loc.wiki });
                    }}
                    title={formatCoords(loc.lat, loc.lng)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${getChipStyle({ label: loc.name, wiki: loc.wiki }, lIdx + 2, 'loc')}`}
                  >
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{resolveBilingualText(loc.name, lang, '')}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ZONE 2: CENTER SPINE */}
      <div
        className={`rounded-2xl ${spineStyle.bg} border-b-4 ${spineStyle.border} text-white p-3.5 flex flex-col items-center justify-center text-center shadow-md relative`}
      >
        <button
          type="button"
          onClick={() => onCopyEntryLink(item.id)}
          className="print-hidden absolute top-2 right-2 p-1 rounded-md bg-black/20 hover:bg-black/35 text-white/85 hover:text-[#FACC15] transition-colors cursor-pointer"
          title={
            isCopied
              ? lang === 'zh'
                ? '已複製條目連結'
                : 'Link copied'
              : lang === 'zh'
                ? '複製此條目連結'
                : 'Copy entry permalink'
          }
          aria-label={lang === 'zh' ? '複製此條目連結' : 'Copy entry permalink'}
        >
          {isCopied ? <Check className="w-3.5 h-3.5 text-[#FACC15]" /> : <Link2 className="w-3.5 h-3.5" />}
        </button>

        <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${spineStyle.badge}`}>
          {resolveBilingualText(item.year, lang, '')}
        </span>

        <div className="text-base sm:text-lg font-black mt-2 leading-tight">
          {resolveBilingualText(item.dynasty, lang, '')}
        </div>

        {Array.isArray(item.categories) && item.categories.length > 0 && (
          <div className="mt-1.5 flex flex-wrap justify-center gap-1">
            {item.categories.map((cat) => {
              const meta = CATEGORY_META[cat];
              if (!meta) return null;
              const pillColor =
                SPINE_CAT_STYLES[cat] || 'bg-purple-200 text-purple-950 border border-purple-400';
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selectedCategory === cat}
                  title={
                    lang === 'zh'
                      ? selectedCategory === cat
                        ? `取消「${meta.zh}」主題篩選`
                        : `按「${meta.zh}」主題篩選`
                      : selectedCategory === cat
                        ? `Clear "${meta.en}" filter`
                        : `Filter by "${meta.en}"`
                  }
                  onClick={() => onToggleCategory(cat)}
                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold shadow-2xs transition-all cursor-pointer ${pillColor} ${
                    selectedCategory === cat ? 'ring-2 ring-[#FACC15] scale-105' : ''
                  }`}
                >
                  {lang === 'zh' ? meta.zh : meta.en}
                </button>
              );
            })}
          </div>
        )}

        {figures.length > 0 && (
          <div className="mt-2.5 flex flex-wrap justify-center gap-1">
            {figures.map((fig, fIdx) => {
              const figStyle = SPINE_FIGURE_STYLES[fIdx % SPINE_FIGURE_STYLES.length];
              return (
                <button
                  key={`${resolveBilingualText(fig.label, 'zh', fIdx)}-${fIdx}`}
                  type="button"
                  onClick={() => onOpenWiki(fig)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold shadow-2xs transition-all cursor-pointer ${figStyle}`}
                >
                  {resolveBilingualText(fig.label, lang, '')}
                </button>
              );
            })}
          </div>
        )}

        {!activeDeepDiveId && item.deepDiveId && deepDiveMap[item.deepDiveId] && (
          <button
            type="button"
            onClick={() => onOpenDeepDive(item.deepDiveId)}
            className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1400] font-black text-[11px] border-b-2 border-[#A16207] cursor-pointer"
          >
            <Crown className="w-3 h-3" />
            <span>
              {MODERN_DEEP_DIVE_IDS.has(item.deepDiveId)
                ? lang === 'zh'
                  ? '專題深潛'
                  : 'Deep-Dive'
                : lang === 'zh'
                  ? '歷代帝王表'
                  : 'Emperors'}
            </span>
            <ChevronRight className="w-3 h-3" />
          </button>
        )}

        {validRelated.length > 0 && (
          <div className="mt-3 pt-2 border-t border-white/20 w-full space-y-1">
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-200 flex items-center justify-center gap-1">
              <Link2 className="w-3 h-3" />
              <span>{lang === 'zh' ? '關聯條目' : 'Related'}</span>
            </div>
            <div className="flex flex-col gap-1">
              {validRelated.map(({ relId, relItem, label }, rIdx) => (
                <button
                  key={relId}
                  type="button"
                  onClick={() => onJumpToEntry(relItem || { id: relId })}
                  className={`w-full px-2 py-1 rounded-md text-[10px] font-extrabold truncate text-left shadow-2xs transition-all cursor-pointer ${relPillColors[rIdx % relPillColors.length]}`}
                  title={label}
                >
                  ↗ {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ZONE 3: RIGHT - GLOBAL */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onCardWikiClick(item.global)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onCardWikiClick(item.global);
          }
        }}
        className={`rounded-2xl ${globalTheme.card} border-2 border-b-4 p-4 shadow-sm hover:shadow-lg active:translate-y-0.5 transition-all flex flex-col justify-between cursor-pointer text-left`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-black shadow-2xs ${globalTheme.badge}`}
            >
              {resolveBilingualText(
                item.global?.region,
                lang,
                lang === 'zh' ? '世界' : 'WORLD'
              )}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
            {resolveBilingualText(item.global?.title, lang, '')}
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-1.5 leading-relaxed">
            {resolveBilingualText(item.global?.detail, lang, '')}
          </p>
        </div>

        {(globalKeywords.length > 0 || evidenceText) && (
          <div className={`mt-3 pt-2.5 border-t ${globalTheme.divider} space-y-2`}>
            {globalKeywords.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {globalKeywords.map((kw, kIdx) => (
                  <button
                    key={`${resolveBilingualText(kw.label, 'zh', kIdx)}-${kIdx}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenWiki(kw);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${getChipStyle(kw, kIdx, 'gl')}`}
                  >
                    <Globe className="w-3 h-3 shrink-0" />
                    <span>{resolveBilingualText(kw.label, lang, '')}</span>
                  </button>
                ))}
              </div>
            )}

            {evidenceText && (
              <div className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-200 bg-white/75 dark:bg-[#1E1B4B]/80 border border-indigo-200/80 dark:border-indigo-700/60 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                <ScrollText className="w-3.5 h-3.5 text-[#46178F] dark:text-amber-300 shrink-0 mt-0.5" />
                <span>{evidenceText}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
});

function HistoryTimelineApp() {
  const initialHashState = useMemo(() => parseHashState(), []);

  const [lang, setLang] = useState(() => getInitialLang(initialHashState.lang));
  const [darkMode, setDarkMode] = useState(getInitial3hkTheme);

  // Manifest & Lazy Slice Cache
  const [manifest, setManifest] = useState(null);
  const [manifestFallback, setManifestFallback] = useState(false);
  const [manifestReloadNonce, setManifestReloadNonce] = useState(0);
  const [selectedEraId, setSelectedEraId] = useState(() => initialHashState.era || 'p1');
  const [activeDeepDiveId, setActiveDeepDiveId] = useState(() => initialHashState.dd || null);
  const [selectedCategory, setSelectedCategory] = useState(() =>
    initialHashState.cat && CATEGORY_META[initialHashState.cat] ? initialHashState.cat : 'all'
  );
  const [sortAsc, setSortAsc] = useState(true);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_ENTRIES);
  const [sliceEntries, setSliceEntries] = useState([]);
  const [sliceLoading, setSliceLoading] = useState(true);
  const [sliceError, setSliceError] = useState(null);
  const [sliceReloadNonce, setSliceReloadNonce] = useState(0);

  const sliceCacheRef = useRef(new Map());
  const inFlightSlicesRef = useRef(new Map());
  const wikiCacheRef = useRef(new Map());
  const searchIndexPromiseRef = useRef(null);
  const figuresIndexPromiseRef = useRef(null);
  const highlightTimerRef = useRef(null);
  const focusTimerRef = useRef(null);
  const copyTimerRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const wasOverlayOpenRef = useRef(false);

  // Jump-to-Entry Highlight, Permalink Copy & URL Hash Entry State
  const [pendingScrollId, setPendingScrollId] = useState(null);
  const [highlightedEntryId, setHighlightedEntryId] = useState(null);
  const [hashEntryId, setHashEntryId] = useState(() => initialHashState.entry || null);
  const [copiedEntryId, setCopiedEntryId] = useState(null);

  // Global Search Index State (with Command Palette keyboard navigation)
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [searchScope, setSearchScope] = useState('all');
  const [searchCategory, setSearchCategory] = useState('all');
  const [searchIndex, setSearchIndex] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [searchLimit, setSearchLimit] = useState(60);
  const [searchActiveIdx, setSearchActiveIdx] = useState(-1);
  const searchInputRef = useRef(null);
  const searchListRef = useRef(null);

  // Figures Index Drawer State
  const [figuresOpen, setFiguresOpen] = useState(false);
  const [figuresQuery, setFiguresQuery] = useState('');
  const deferredFiguresQuery = useDeferredValue(figuresQuery);
  const [figuresEraFilter, setFiguresEraFilter] = useState('all');
  const [figuresSortBy, setFiguresSortBy] = useState('year');
  const [figuresIndex, setFiguresIndex] = useState(null);
  const [figuresLoading, setFiguresLoading] = useState(false);
  const [figuresError, setFiguresError] = useState(null);
  const [expandedFigureId, setExpandedFigureId] = useState(null);
  const [figuresLimit, setFiguresLimit] = useState(60);
  const figuresInputRef = useRef(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Right-hand Wikipedia Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeWikiTarget, setActiveWikiTarget] = useState(null);
  const [wikiData, setWikiData] = useState(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState(null);
  const [wikiThumbError, setWikiThumbError] = useState(false);
  const [wikiRetryNonce, setWikiRetryNonce] = useState(0);

  useEffect(() => {
    setWikiThumbError(false);
  }, [wikiData?.thumbnail]);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_ENTRIES);
  }, [selectedEraId, activeDeepDiveId, selectedCategory, sortAsc]);

  useEffect(() => {
    setSearchActiveIdx(-1);
  }, [deferredSearchQuery, searchScope, searchCategory, searchOpen]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 650);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      safeSetStorage('theme', 'dark');
    } else {
      root.classList.remove('dark');
      safeSetStorage('theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'en' ? 'en' : 'zh-HK';
    }
    safeSetStorage('history-lang', lang);
  }, [lang]);

  // Sync URL hash from state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams();
      if (activeDeepDiveId) {
        params.set('dd', activeDeepDiveId);
      } else if (selectedEraId && selectedEraId !== 'p1') {
        params.set('era', selectedEraId);
      }
      if (selectedCategory && selectedCategory !== 'all') {
        params.set('cat', selectedCategory);
      }
      if (lang !== 'zh') {
        params.set('lang', lang);
      }
      if (hashEntryId) {
        params.set('entry', hashEntryId);
      }
      const nextHash = params.toString();
      const currentHash = window.location.hash.replace(/^#/, '');
      if (nextHash !== currentHash) {
        const newUrl = nextHash
          ? `${window.location.pathname}${window.location.search}#${nextHash}`
          : `${window.location.pathname}${window.location.search}`;
        window.history.replaceState(null, '', newUrl);
      }
    } catch {
      // Ignore history API restrictions
    }
  }, [selectedEraId, activeDeepDiveId, selectedCategory, lang, hashEntryId]);

  // Keep active Era tab visible inside horizontal nav bar (especially on mobile jumps)
  useEffect(() => {
    if (typeof document === 'undefined' || activeDeepDiveId || !selectedEraId) return;
    const tabEl = document.querySelector(`[data-era-tab="${selectedEraId}"]`);
    if (tabEl && typeof tabEl.scrollIntoView === 'function') {
      tabEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selectedEraId, activeDeepDiveId]);

  // Respond to external hash changes (Back/Forward)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onHashChange = () => {
      const next = parseHashState();
      if (next.lang === 'en' || next.lang === 'zh') setLang(next.lang);
      if (next.dd) {
        setActiveDeepDiveId(next.dd);
      } else {
        setActiveDeepDiveId(null);
        setSelectedEraId(next.era || 'p1');
      }
      setSelectedCategory(next.cat && CATEGORY_META[next.cat] ? next.cat : 'all');
      if (next.entry) {
        setHashEntryId(next.entry);
        setPendingScrollId(next.entry);
      } else {
        setHashEntryId(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => {
          const next = !prev;
          if (next) {
            setDrawerOpen(false);
            setFiguresOpen(false);
          }
          return next;
        });
      } else if (e.key === 'Escape') {
        if (drawerOpen) setDrawerOpen(false);
        else if (searchOpen) setSearchOpen(false);
        else if (figuresOpen) setFiguresOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, searchOpen, figuresOpen]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const anyOpen = drawerOpen || searchOpen || figuresOpen;
    if (anyOpen && !wasOverlayOpenRef.current) {
      lastFocusedRef.current = document.activeElement;
    } else if (!anyOpen && wasOverlayOpenRef.current) {
      const prevEl = lastFocusedRef.current;
      lastFocusedRef.current = null;
      if (prevEl && typeof prevEl.focus === 'function' && document.contains(prevEl)) {
        prevEl.focus();
      }
    }
    wasOverlayOpenRef.current = anyOpen;
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen, searchOpen, figuresOpen]);

  // 1. Load tiny manifest.json first (with fallback + retry support)
  useEffect(() => {
    let cancelled = false;
    fetch('/data/history/manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Manifest HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const valid = data && Array.isArray(data.eras) && data.eras.length > 0;
        const resolvedManifest = valid ? data : FALLBACK_MANIFEST;
        setManifest(resolvedManifest);
        setManifestFallback(!valid);

        const validEraIds = new Set(resolvedManifest.eras.map((e) => e.id));
        const validDdIds = new Set((resolvedManifest.deepDives || []).map((d) => d.id));

        if (initialHashState.dd && !validDdIds.has(initialHashState.dd)) {
          setActiveDeepDiveId(null);
        }
        if (
          initialHashState.era &&
          initialHashState.era !== 'all' &&
          !validEraIds.has(initialHashState.era)
        ) {
          setSelectedEraId(resolvedManifest.defaultEra || 'p1');
        } else if (!initialHashState.era && resolvedManifest.defaultEra) {
          setSelectedEraId(resolvedManifest.defaultEra);
        }

        if (initialHashState.entry) {
          setPendingScrollId(initialHashState.entry);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setManifest(FALLBACK_MANIFEST);
          setManifestFallback(true);
          if (!initialHashState.era) {
            setSelectedEraId(FALLBACK_MANIFEST.defaultEra);
          }
          setSliceLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [initialHashState, manifestReloadNonce]);

  const eras = manifest?.eras || [];
  const deepDiveList = manifest?.deepDives || [];
  const eraMap = useMemo(() => {
    const map = {};
    eras.forEach((e) => {
      map[e.id] = e;
    });
    return map;
  }, [eras]);

  const deepDiveMap = useMemo(() => {
    const map = {};
    deepDiveList.forEach((dd) => {
      map[dd.id] = dd;
    });
    return map;
  }, [deepDiveList]);

  const ensureSearchIndex = useCallback(async () => {
    if (searchIndex) return searchIndex;
    if (searchIndexPromiseRef.current) return searchIndexPromiseRef.current;
    const url = manifest?.indexes?.search || '/data/history/search-index.json';
    setSearchLoading(true);
    setSearchError(null);
    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading search index`);
        return res.json();
      })
      .then((data) => {
        setSearchIndex(data);
        return data;
      })
      .catch((err) => {
        setSearchError(err.message);
        return null;
      })
      .finally(() => {
        searchIndexPromiseRef.current = null;
        setSearchLoading(false);
      });
    searchIndexPromiseRef.current = promise;
    return promise;
  }, [manifest, searchIndex]);

  const ensureFiguresIndex = useCallback(async () => {
    if (figuresIndex) return figuresIndex;
    if (figuresIndexPromiseRef.current) return figuresIndexPromiseRef.current;
    const url = manifest?.indexes?.figures || '/data/history/figures-index.json';
    setFiguresLoading(true);
    setFiguresError(null);
    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading figures index`);
        return res.json();
      })
      .then((data) => {
        setFiguresIndex(data);
        return data;
      })
      .catch((err) => {
        setFiguresError(err.message);
        return null;
      })
      .finally(() => {
        figuresIndexPromiseRef.current = null;
        setFiguresLoading(false);
      });
    figuresIndexPromiseRef.current = promise;
    return promise;
  }, [manifest, figuresIndex]);

  useEffect(() => {
    if (!manifest || sliceLoading || searchIndex || searchLoading || searchError) return;
    const timer = setTimeout(() => {
      ensureSearchIndex();
    }, 600);
    return () => clearTimeout(timer);
  }, [manifest, sliceLoading, searchIndex, searchLoading, searchError, ensureSearchIndex]);

  useEffect(() => {
    if (searchOpen) {
      ensureSearchIndex();
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      focusTimerRef.current = setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen, ensureSearchIndex]);

  useEffect(() => {
    if (figuresOpen) {
      ensureFiguresIndex();
      ensureSearchIndex();
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      focusTimerRef.current = setTimeout(() => figuresInputRef.current?.focus(), 60);
    }
  }, [figuresOpen, ensureFiguresIndex, ensureSearchIndex]);

  const searchIndexEntries = useMemo(() => {
    if (Array.isArray(searchIndex?.entries)) return searchIndex.entries;
    if (Array.isArray(searchIndex?.items)) return searchIndex.items;
    return [];
  }, [searchIndex]);

  const indexedSearchEntries = useMemo(
    () =>
      searchIndexEntries.map((item) => ({
        item,
        scope: item.sliceType || item.scope || 'era',
        haystack: buildSearchItemHaystack(item),
      })),
    [searchIndexEntries]
  );

  const searchIndexMap = useMemo(() => {
    const map = {};
    searchIndexEntries.forEach((it) => {
      if (it?.id) map[it.id] = it;
    });
    return map;
  }, [searchIndexEntries]);

  const indexedFigures = useMemo(() => {
    if (!Array.isArray(figuresIndex?.figures)) return [];
    return figuresIndex.figures.map((fig) => ({
      fig,
      zhLower: (fig.label?.zh || '').toLowerCase(),
      enLower: (fig.label?.en || '').toLowerCase(),
      sortYear: getFigureSortYear(fig),
    }));
  }, [figuresIndex]);

  const fetchJsonSlice = useCallback(async (fileUrl) => {
    if (sliceCacheRef.current.has(fileUrl)) {
      return sliceCacheRef.current.get(fileUrl);
    }
    if (inFlightSlicesRef.current.has(fileUrl)) {
      return inFlightSlicesRef.current.get(fileUrl);
    }
    const promise = fetch(fileUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${fileUrl}`);
        return res.json();
      })
      .then((data) => {
        const entries = Array.isArray(data.entries) ? data.entries : [];
        sliceCacheRef.current.set(fileUrl, entries);
        return entries;
      })
      .finally(() => {
        inFlightSlicesRef.current.delete(fileUrl);
      });
    inFlightSlicesRef.current.set(fileUrl, promise);
    return promise;
  }, []);

  // 2. Fetch active Era or Deep-Dive JSON slice on demand (0-flicker cache hit path)
  useEffect(() => {
    if (!manifest) return;
    let cancelled = false;
    setSliceError(null);

    if (activeDeepDiveId && deepDiveMap[activeDeepDiveId]) {
      const cachedDd = sliceCacheRef.current.get(deepDiveMap[activeDeepDiveId].file);
      if (cachedDd) {
        setSliceEntries(cachedDd);
        setSliceLoading(false);
        return;
      }
    } else if (selectedEraId === 'all') {
      if (eras.length > 0 && eras.every((e) => sliceCacheRef.current.has(e.file))) {
        setSliceEntries(
          eras.flatMap((era) =>
            sliceCacheRef.current.get(era.file).map((entry) => ({
              ...entry,
              eraId: era.id,
              deepDiveId: entry.deepDiveId || era.defaultDeepDive || null,
            }))
          )
        );
        setSliceLoading(false);
        return;
      }
    } else {
      const era = eras.find((e) => e.id === selectedEraId) || eras[0];
      if (era && sliceCacheRef.current.has(era.file)) {
        setSliceEntries(
          sliceCacheRef.current.get(era.file).map((entry) => ({
            ...entry,
            eraId: era.id,
            deepDiveId: entry.deepDiveId || era.defaultDeepDive || null,
          }))
        );
        setSliceLoading(false);
        return;
      }
    }

    setSliceLoading(true);

    async function loadActiveView() {
      try {
        if (activeDeepDiveId && deepDiveMap[activeDeepDiveId]) {
          const dd = deepDiveMap[activeDeepDiveId];
          const entries = await fetchJsonSlice(dd.file);
          if (!cancelled) {
            setSliceEntries(entries);
            setSliceLoading(false);
          }
          return;
        }

        if (selectedEraId === 'all') {
          const allLists = await Promise.all(
            eras.map(async (era) => {
              const items = await fetchJsonSlice(era.file);
              return items.map((entry) => ({
                ...entry,
                eraId: era.id,
                deepDiveId: entry.deepDiveId || era.defaultDeepDive || null,
              }));
            })
          );
          if (!cancelled) {
            setSliceEntries(allLists.flat());
            setSliceLoading(false);
          }
          return;
        }

        const era = eras.find((e) => e.id === selectedEraId) || eras[0];
        if (!era) {
          if (!cancelled) {
            setSliceEntries([]);
            setSliceLoading(false);
          }
          return;
        }

        const items = await fetchJsonSlice(era.file);
        if (!cancelled) {
          setSliceEntries(
            items.map((entry) => ({
              ...entry,
              eraId: era.id,
              deepDiveId: entry.deepDiveId || era.defaultDeepDive || null,
            }))
          );
          setSliceLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setSliceError(err.message);
          setSliceLoading(false);
        }
      }
    }

    loadActiveView();
    return () => {
      cancelled = true;
    };
  }, [manifest, selectedEraId, activeDeepDiveId, eras, deepDiveMap, fetchJsonSlice, sliceReloadNonce]);

  const displayedEntries = useMemo(() => {
    const filtered = sliceEntries.filter((entry) =>
      matchesEntryCategory(entry, selectedCategory)
    );

    return [...filtered].sort((a, b) => {
      const ya = getEntrySortYear(a);
      const yb = getEntrySortYear(b);
      return sortAsc ? ya - yb : yb - ya;
    });
  }, [sliceEntries, selectedCategory, sortAsc]);

  // Expand pagination automatically if pendingScrollId is beyond visibleCount, then scroll
  useEffect(() => {
    if (!pendingScrollId || sliceLoading) return;
    const targetIdx = displayedEntries.findIndex((e) => e.id === pendingScrollId);
    if (targetIdx >= visibleCount) {
      setVisibleCount(targetIdx + 20);
      return;
    }
    const timer = setTimeout(() => {
      const el = document.getElementById(`entry-${pendingScrollId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedEntryId(pendingScrollId);
        setHashEntryId(pendingScrollId);
        if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = setTimeout(() => {
          setHighlightedEntryId((curr) => (curr === pendingScrollId ? null : curr));
        }, 2800);
      }
      setPendingScrollId(null);
    }, 80);
    return () => clearTimeout(timer);
  }, [pendingScrollId, sliceLoading, displayedEntries, visibleCount]);

  // 3. Fetch Wikipedia summary whenever drawer target or language changes
  useEffect(() => {
    if (!drawerOpen || !activeWikiTarget) return;
    const cacheKey = getWikiCacheKey(activeWikiTarget, lang);

    if (wikiRetryNonce === 0 && wikiCacheRef.current.has(cacheKey)) {
      setWikiData(wikiCacheRef.current.get(cacheKey));
      setWikiError(null);
      setWikiLoading(false);
      return;
    }

    const controller = new AbortController();
    setWikiData(null);
    setWikiLoading(true);
    setWikiError(null);

    fetchWikipediaSummary(activeWikiTarget, lang, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          if (wikiCacheRef.current.size >= MAX_WIKI_CACHE) {
            const oldestKey = wikiCacheRef.current.keys().next().value;
            wikiCacheRef.current.delete(oldestKey);
          }
          wikiCacheRef.current.set(cacheKey, result);
          setWikiData(result);
          setWikiLoading(false);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== 'AbortError') {
          setWikiData(null);
          setWikiError(err.message);
          setWikiLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [drawerOpen, activeWikiTarget, lang, wikiRetryNonce]);

  const handleOpenWiki = useCallback((item) => {
    setWikiRetryNonce(0);
    setActiveWikiTarget(item);
    setDrawerOpen(true);
  }, []);

  const handleCardWikiClick = useCallback(
    (sideData) => {
      if (!sideData) return;
      const primaryKeyword =
        Array.isArray(sideData.keywords) && sideData.keywords.length > 0
          ? sideData.keywords[0]
          : null;
      handleOpenWiki(
        primaryKeyword || {
          label: sideData.title,
          wiki: sideData.wiki || sideData.title,
        }
      );
    },
    [handleOpenWiki]
  );

  const handleSelectEra = useCallback((eraId) => {
    setActiveDeepDiveId(null);
    setSelectedEraId(eraId);
    setHashEntryId(null);
    if (typeof window !== 'undefined' && window.scrollY > 120) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSelectDeepDive = useCallback((ddId) => {
    setActiveDeepDiveId((prev) => (prev === ddId ? null : ddId));
    setHashEntryId(null);
    if (typeof window !== 'undefined' && window.scrollY > 120) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenDeepDive = useCallback((ddId) => {
    setActiveDeepDiveId(ddId);
    setHashEntryId(null);
    if (typeof window !== 'undefined' && window.scrollY > 120) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleToggleCategory = useCallback((cat) => {
    setSelectedCategory((prev) => (prev === cat ? 'all' : cat));
  }, []);

  const handleCopyEntryLink = useCallback(
    (entryId) => {
      if (typeof window === 'undefined' || !entryId) return;
      const params = new URLSearchParams();
      if (activeDeepDiveId) {
        params.set('dd', activeDeepDiveId);
      } else if (selectedEraId && selectedEraId !== 'p1') {
        params.set('era', selectedEraId);
      }
      if (lang !== 'zh') params.set('lang', lang);
      params.set('entry', entryId);
      const url = `${window.location.origin}${window.location.pathname}#${params.toString()}`;
      setHashEntryId(entryId);
      copyTextWithFallback(url);
      setCopiedEntryId(entryId);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedEntryId((curr) => (curr === entryId ? null : curr));
      }, 1800);
    },
    [activeDeepDiveId, selectedEraId, lang]
  );

  const jumpToEntry = useCallback(
    (target) => {
      if (!target) return;
      const entryId = target.entryId || target.id;
      const resolved =
        target.sliceType || target.scope ? target : searchIndexMap[entryId] || target;
      const itemType = resolved?.sliceType || resolved?.scope;
      const ddId =
        resolved?.deepDiveId || (itemType === 'deepDive' ? resolved?.sliceId : null);

      setSearchOpen(false);
      setFiguresOpen(false);
      setSelectedCategory('all');

      if (itemType === 'deepDive' && ddId) {
        setActiveDeepDiveId(ddId);
        if (resolved.eraId) setSelectedEraId(resolved.eraId);
      } else if (resolved?.eraId) {
        setActiveDeepDiveId(null);
        setSelectedEraId(resolved.eraId);
      } else if (entryId) {
        const eraMatch = entryId.match(/^(p\d+)-/);
        const ddMatch = entryId.match(/^dd-(.+)-\d+$/);
        if (eraMatch) {
          setActiveDeepDiveId(null);
          setSelectedEraId(eraMatch[1]);
        } else if (ddMatch && deepDiveMap[ddMatch[1]]) {
          setActiveDeepDiveId(ddMatch[1]);
        }
      }

      if (entryId) {
        setHashEntryId(entryId);
        setPendingScrollId(entryId);
      }
    },
    [searchIndexMap, deepDiveMap]
  );

  const searchResults = useMemo(() => {
    if (indexedSearchEntries.length === 0) return [];
    const tokens = deferredSearchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const out = [];
    for (let i = 0; i < indexedSearchEntries.length; i += 1) {
      const entry = indexedSearchEntries[i];
      if (searchScope !== 'all' && entry.scope !== searchScope) continue;
      if (!matchesSearchIndexCategory(entry, searchCategory)) continue;
      if (tokens.length > 0 && !tokens.every((t) => entry.haystack.includes(t))) continue;
      out.push(entry.item);
    }
    return out;
  }, [indexedSearchEntries, deferredSearchQuery, searchScope, searchCategory]);

  const visibleSearchResults = useMemo(
    () => searchResults.slice(0, searchLimit),
    [searchResults, searchLimit]
  );

  const handleSearchKeyDown = useCallback(
    (e) => {
      if (visibleSearchResults.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSearchActiveIdx((prev) => {
          const next = prev < visibleSearchResults.length - 1 ? prev + 1 : 0;
          const el = searchListRef.current?.querySelector(`[data-search-idx="${next}"]`);
          el?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSearchActiveIdx((prev) => {
          const next = prev > 0 ? prev - 1 : visibleSearchResults.length - 1;
          const el = searchListRef.current?.querySelector(`[data-search-idx="${next}"]`);
          el?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'Enter' && searchActiveIdx >= 0 && visibleSearchResults[searchActiveIdx]) {
        e.preventDefault();
        jumpToEntry(visibleSearchResults[searchActiveIdx]);
      }
    },
    [visibleSearchResults, searchActiveIdx, jumpToEntry]
  );

  const filteredFigures = useMemo(() => {
    if (indexedFigures.length === 0) return [];
    const tokens = deferredFiguresQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = [];
    for (let i = 0; i < indexedFigures.length; i += 1) {
      const rec = indexedFigures[i];
      const fig = rec.fig;
      if (figuresEraFilter !== 'all') {
        if (!(fig.eraIds || []).includes(figuresEraFilter)) continue;
        if (!isFigureRelevantToEra(fig, figuresEraFilter)) continue;
      }
      if (tokens.length > 0) {
        const matched = tokens.every(
          (t) => rec.zhLower.includes(t) || rec.enLower.includes(t)
        );
        if (!matched) continue;
      }
      list.push(rec);
    }

    if (figuresSortBy === 'year') {
      list.sort((a, b) => {
        const diff = a.sortYear - b.sortYear;
        if (diff !== 0) return diff;
        return (b.fig.count || 0) - (a.fig.count || 0);
      });
    } else {
      list.sort((a, b) => (b.fig.count || 0) - (a.fig.count || 0));
    }
    return list.map((rec) => rec.fig);
  }, [indexedFigures, deferredFiguresQuery, figuresEraFilter, figuresSortBy]);

  const activeDeepDive = activeDeepDiveId ? deepDiveMap[activeDeepDiveId] : null;
  const isModernDeepDive = activeDeepDiveId ? MODERN_DEEP_DIVE_IDS.has(activeDeepDiveId) : false;
  const totalFiguresCount = figuresIndex?.totalFigures ?? figuresIndex?.figures?.length ?? 0;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const baseTitle =
      lang === 'zh'
        ? '中外歷史同步年表｜history.3hk.fyi'
        : 'China & World History｜history.3hk.fyi';
    if (activeDeepDive) {
      document.title = `${resolveBilingualText(activeDeepDive.title, lang, activeDeepDive.id)}｜history.3hk.fyi`;
    } else if (selectedEraId === 'all') {
      document.title = `${lang === 'zh' ? '全部時代 (01–11)' : 'All Eras (01–11)'}｜${baseTitle}`;
    } else if (eraMap[selectedEraId]) {
      const era = eraMap[selectedEraId];
      document.title = `${era.num}. ${lang === 'zh' ? era.zh : era.en}｜${baseTitle}`;
    } else {
      document.title = baseTitle;
    }
  }, [activeDeepDive, selectedEraId, eraMap, lang]);

  const visibleEntries = useMemo(
    () => displayedEntries.slice(0, visibleCount),
    [displayedEntries, visibleCount]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F0FA] dark:bg-[#190F33] text-slate-900 dark:text-slate-100 transition-colors">
      <a
        href="#main-content"
        className="print-hidden sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#FACC15] focus:text-[#1E1400] focus:font-black focus:text-xs focus:shadow-lg"
      >
        {lang === 'zh' ? '跳至主要年表內容' : 'Skip to main timeline'}
      </a>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {copiedEntryId ? (lang === 'zh' ? '已複製條目連結' : 'Entry permalink copied') : ''}
      </div>
      {/* Top App Bar */}
      <header className="print-hidden sticky top-0 z-30 bg-[#46178F] dark:bg-[#250B4D] text-white border-b-4 border-[#2D0E5E] shadow-lg">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <a
              href="https://history.3hk.fyi"
              className="shrink-0 inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#2D0E5E] hover:bg-[#3A1378] text-[#FACC15] font-black tracking-tight text-xs sm:text-sm border-2 border-[#EAB308]/80 border-b-[3px] active:translate-y-0.5 transition-all shadow"
              title="history.3hk.fyi"
            >
              <img
                src="/favicon.svg"
                alt=""
                aria-hidden="true"
                width="24"
                height="24"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-md object-contain shrink-0"
              />
              <span>history.3hk.fyi</span>
            </a>
            <div>
              <h1 className="text-base sm:text-xl font-black tracking-tight flex items-center gap-1.5">
                <span>{lang === 'zh' ? '中外歷史同步年表' : 'China & World Synchronized History'}</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-purple-200 hidden sm:block">
                {lang === 'zh'
                  ? '史前 20,000 BCE – 2026 CE｜點擊卡片、地點或關鍵詞開啟維基解析，支援全庫檢索與人物索引'
                  : '20,000 BCE – 2026 CE | Live Wikipedia insights, locations, search & figures index'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                setFiguresOpen(false);
                setSearchOpen(true);
              }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1400] font-black text-xs sm:text-sm border-b-[3px] border-[#A16207] active:translate-y-0.5 transition-all cursor-pointer"
              title={lang === 'zh' ? '搜尋全庫（⌘K / Ctrl+K）' : 'Search All Entries (⌘K / Ctrl+K)'}
              aria-label={lang === 'zh' ? '全庫搜尋' : 'Search All Entries'}
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{lang === 'zh' ? '全庫搜尋' : 'Search'}</span>
              <kbd className="hidden md:inline-block ml-1 px-1.5 py-0.5 text-[10px] rounded bg-[#1E1400]/15 font-mono">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setFiguresOpen(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#0AA3A3] hover:bg-[#0DB8B8] text-white font-bold text-xs sm:text-sm border-b-[3px] border-[#066B6B] active:translate-y-0.5 transition-all cursor-pointer"
              aria-label={lang === 'zh' ? '歷史人物索引' : 'Historical Figures Index'}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{lang === 'zh' ? '人物索引' : 'Figures'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1368CE] hover:bg-[#1976E8] text-white font-bold text-xs sm:text-sm border-b-[3px] border-[#0B4285] active:translate-y-0.5 transition-all cursor-pointer"
              aria-label={lang === 'zh' ? 'Switch to English' : '切換至繁體中文'}
            >
              <Languages className="w-4 h-4" />
              <span>{lang === 'zh' ? 'EN' : '繁中'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="p-2 rounded-xl bg-[#6B21A8] hover:bg-[#7E22CE] text-white border-b-[3px] border-[#3B0764] active:translate-y-0.5 transition-all cursor-pointer"
              aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-pressed={darkMode}
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#FACC15]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Colourful Era Tabs */}
        <nav
          aria-label={lang === 'zh' ? '歷史時代切換' : 'Historical Eras'}
          className="bg-[#2D0E5E] dark:bg-[#160630] border-t border-purple-700/60"
        >
          <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {eras.map((era, idx) => {
              const tabTheme = ERA_TAB_PALETTE[idx % ERA_TAB_PALETTE.length];
              const isSelected = !activeDeepDiveId && selectedEraId === era.id;
              return (
                <button
                  key={era.id}
                  type="button"
                  data-era-tab={era.id}
                  aria-current={isSelected ? 'page' : undefined}
                  onClick={() => handleSelectEra(era.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm border-b-[3px] shadow-xs transition-all cursor-pointer ${
                    isSelected ? tabTheme.active : tabTheme.idle
                  }`}
                >
                  <span className="opacity-85 mr-1">{era.num}.</span>
                  {lang === 'zh' ? era.zh : era.en}
                </button>
              );
            })}

            <button
              type="button"
              data-era-tab="all"
              aria-current={!activeDeepDiveId && selectedEraId === 'all' ? 'page' : undefined}
              onClick={() => handleSelectEra('all')}
              className={`shrink-0 px-3 py-1.5 rounded-xl font-black text-xs sm:text-sm border-b-[3px] transition-all cursor-pointer ${
                !activeDeepDiveId && selectedEraId === 'all'
                  ? 'bg-[#FACC15] text-[#1E1400] border-[#A16207] ring-2 ring-white scale-[1.02]'
                  : 'bg-[#EAB308]/90 hover:bg-[#FACC15] text-[#1E1400] border-[#A16207]'
              }`}
            >
              {lang === 'zh' ? '全部時代 (01–11)' : 'All Eras (01–11)'}
            </button>
          </div>
        </nav>
      </header>

      {/* Sub-Bar: Dynasty & Modern Deep-Dive Sub-Pages + 10 Colourful Topic Filters */}
      <div className="print-hidden bg-[#E9E2FA] dark:bg-[#231547] border-b border-purple-300/60 dark:border-purple-800/60">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-2.5 space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <span className="shrink-0 text-xs font-black uppercase tracking-wider text-purple-900 dark:text-purple-200 flex items-center gap-1 mr-1">
              <Crown className="w-4 h-4 text-[#D89E00]" />
              {lang === 'zh' ? '帝王與專題年表：' : 'Deep-Dives:'}
            </span>
            {deepDiveList.map((dd) => {
              const active = activeDeepDiveId === dd.id;
              return (
                <button
                  key={dd.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectDeepDive(dd.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg font-bold text-xs border-b-[3px] transition-all cursor-pointer ${
                    active
                      ? 'bg-[#E21B3C] border-[#9E1028] text-white shadow ring-2 ring-[#FACC15]'
                      : `${dd.tabBg || 'bg-[#26890C]'} ${dd.tabBorder || 'border-[#185C06]'} text-white opacity-95 hover:opacity-100`
                  }`}
                >
                  {resolveBilingualText(dd.title, lang, dd.id)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {Object.entries(CATEGORY_META).map(([key, meta]) => {
                const active = selectedCategory === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(key)}
                    className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-extrabold border-b-[2px] shadow-2xs transition-all cursor-pointer ${
                      active ? meta.active : meta.idle
                    }`}
                  >
                    {lang === 'zh' ? meta.zh : meta.en}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-purple-950 dark:text-purple-100 font-bold">
              <span>
                {lang === 'zh'
                  ? `顯示 ${displayedEntries.length} / ${sliceEntries.length} 條`
                  : `${displayedEntries.length} of ${sliceEntries.length} entries`}
              </span>
              <button
                type="button"
                onClick={() => setSortAsc((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0EA5E9] text-white font-extrabold border-b-[2px] border-[#0369A1] shadow-2xs transition-all cursor-pointer"
                title={lang === 'zh' ? '切換年份排序' : 'Toggle Chronological Order'}
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>
                  {sortAsc
                    ? lang === 'zh'
                      ? '古 → 今'
                      : 'Oldest First'
                    : lang === 'zh'
                      ? '今 → 古'
                      : 'Newest First'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Manifest Fallback Recovery Banner */}
      {manifestFallback && (
        <div className="print-hidden max-w-[1600px] w-full mx-auto px-3 sm:px-6 pt-3">
          <div className="rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-400 px-4 py-2.5 text-amber-950 dark:text-amber-100 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-300" />
              <span>
                {lang === 'zh'
                  ? '主索引 manifest.json 暫時無法連線，目前以備援模式顯示 11 大時代。'
                  : 'Manifest index temporarily unavailable; running in fallback mode.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setManifestReloadNonce((n) => n + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-black cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{lang === 'zh' ? '重新載入索引' : 'Retry Manifest'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Deep-Dive Banner */}
      {activeDeepDive && (
        <div className="max-w-[1600px] w-full mx-auto px-3 sm:px-6 pt-4">
          <div className="rounded-2xl bg-gradient-to-r from-[#26890C] via-[#0F766E] to-[#1368CE] text-white p-4 border-b-4 border-[#144706] shadow-md flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-emerald-100 flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-[#FACC15]" />
                <span>
                  {isModernDeepDive
                    ? lang === 'zh'
                      ? '現當代專題深潛與同期世界對照'
                      : 'Modern Era Deep-Dive & Global Synchrony'
                    : lang === 'zh'
                      ? '歷代帝王與同期世界對照專頁'
                      : 'Dynastic Rulers & Global Synchrony'}
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black mt-0.5">
                {resolveBilingualText(activeDeepDive.title, lang, activeDeepDive.id)}{' '}
                <span className="text-sm font-bold text-amber-200">
                  ({resolveBilingualText(activeDeepDive.span, lang, '')})
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveDeepDiveId(null);
                setHashEntryId(null);
                if (typeof window !== 'undefined' && window.scrollY > 120) {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="print-hidden px-3.5 py-2 rounded-xl bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1400] font-black text-xs sm:text-sm border-b-[3px] border-[#A16207] cursor-pointer"
            >
              {lang === 'zh' ? '← 返回總年表' : '← Back to Main Timeline'}
            </button>
          </div>
        </div>
      )}

      {/* Main Three-Zone Synchronized Timeline */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-6 py-5 focus:outline-none">
        <div className="hidden lg:grid lg:grid-cols-[1fr_230px_1fr] gap-4 mb-4">
          <div className="rounded-xl bg-gradient-to-r from-[#E21B3C] to-[#BE123C] text-white px-4 py-2.5 font-black text-sm border-b-4 border-[#9E1028] flex items-center gap-2 shadow">
            <Landmark className="w-4 h-4" />
            <span>
              {lang === 'zh'
                ? '中國歷史進程（制度・事件・影響）'
                : 'Chinese History (Institutions, Events & Impact)'}
            </span>
          </div>
          <div className="rounded-xl bg-gradient-to-r from-[#46178F] to-[#6D28D9] text-white px-3 py-2.5 font-black text-sm border-b-4 border-[#2D0E5E] text-center shadow">
            {lang === 'zh' ? '朝代與紀年軸' : 'Dynasty & Era Spine'}
          </div>
          <div className="rounded-xl bg-gradient-to-r from-[#1368CE] to-[#0284C7] text-white px-4 py-2.5 font-black text-sm border-b-4 border-[#0B4285] flex items-center gap-2 shadow">
            <Globe className="w-4 h-4" />
            <span>
              {lang === 'zh'
                ? '同期世界歷史（文明・轉折・史證）'
                : 'Concurrent World History (Civilizations & Evidence)'}
            </span>
          </div>
        </div>

        {sliceLoading && (
          <div className="flex items-center justify-center py-16 text-purple-800 dark:text-purple-200 gap-2.5 font-bold">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>{lang === 'zh' ? '正在載入歷史年表資料…' : 'Loading history data slice…'}</span>
          </div>
        )}

        {!sliceLoading && sliceError && (
          <div className="rounded-xl bg-rose-100 dark:bg-rose-950/60 border border-rose-400 p-4 text-rose-900 dark:text-rose-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="text-sm font-bold">{sliceError}</span>
            </div>
            <button
              type="button"
              onClick={() => setSliceReloadNonce((n) => n + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E21B3C] hover:bg-[#F43F5E] text-white text-xs font-black cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'zh' ? '重新載入' : 'Retry'}</span>
            </button>
          </div>
        )}

        {!sliceLoading && !sliceError && displayedEntries.length === 0 && (
          <div className="rounded-2xl bg-white/80 dark:bg-[#251748] border-2 border-purple-200 dark:border-purple-800 p-8 text-center">
            <p className="font-bold text-slate-700 dark:text-slate-200">
              {lang === 'zh'
                ? '目前篩選條件下沒有符合的條目。'
                : 'No entries match the current filters.'}
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="mt-3 px-4 py-1.5 rounded-xl bg-[#46178F] hover:bg-[#5B21B6] text-white text-xs font-bold cursor-pointer"
            >
              {lang === 'zh' ? '重設篩選' : 'Reset Filters'}
            </button>
          </div>
        )}

        {!sliceLoading && !sliceError && visibleEntries.length > 0 && (
          <div className="space-y-5">
            {visibleEntries.map((item, idx) => (
              <TimelineRow
                key={item.id}
                item={item}
                idx={idx}
                lang={lang}
                isHighlighted={highlightedEntryId === item.id}
                isCopied={copiedEntryId === item.id}
                selectedCategory={selectedCategory}
                activeDeepDiveId={activeDeepDiveId}
                deepDiveMap={deepDiveMap}
                searchIndexMap={searchIndexMap}
                onCardWikiClick={handleCardWikiClick}
                onOpenWiki={handleOpenWiki}
                onToggleCategory={handleToggleCategory}
                onOpenDeepDive={handleOpenDeepDive}
                onJumpToEntry={jumpToEntry}
                onCopyEntryLink={handleCopyEntryLink}
              />
            ))}

            {displayedEntries.length > visibleCount && (
              <div className="print-hidden pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + VISIBLE_ENTRIES_STEP)}
                  className="px-6 py-3 rounded-xl bg-[#46178F] hover:bg-[#5B21B6] text-[#FACC15] font-black text-sm border-b-4 border-[#2D0E5E] shadow-md active:translate-y-0.5 transition-all cursor-pointer"
                >
                  {lang === 'zh'
                    ? `載入更多條目（已顯示 ${visibleEntries.length} / ${displayedEntries.length} 條）`
                    : `Load More Entries (${visibleEntries.length} / ${displayedEntries.length})`}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* MODAL 1: Global Search Overlay */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global History Search"
          className="fixed inset-0 z-[60] flex items-start justify-center pt-10 sm:pt-16 px-3 bg-black/60 backdrop-blur-xs"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[82vh] bg-[#FAF8FF] dark:bg-[#1E123B] text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border-4 border-[#46178F] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#46178F] text-white p-4 border-b-4 border-[#2D0E5E] space-y-3">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5 text-[#FACC15] shrink-0" />
                <div className="relative flex-1">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onKeyDown={handleSearchKeyDown}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchLimit(60);
                    }}
                    placeholder={
                      lang === 'zh'
                        ? `搜尋朝代、事件、人物、地點（↑↓ 選取、Enter 跳轉，全庫 ${(searchIndex?.totalEntries || searchIndexEntries.length || 997).toLocaleString()} 條）…`
                        : `Search dynasties, events, figures, locations (↑↓ & Enter, ${(searchIndex?.totalEntries || searchIndexEntries.length || 997).toLocaleString()} entries)…`
                    }
                    className="w-full bg-white/15 focus:bg-white/25 text-white placeholder-purple-200 rounded-xl pl-3.5 pr-8 py-2 text-sm font-bold outline-none ring-1 ring-white/25 focus:ring-[#FACC15]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchLimit(60);
                        searchInputRef.current?.focus();
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-purple-200 hover:text-white cursor-pointer"
                      aria-label={lang === 'zh' ? '清除搜尋' : 'Clear search'}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-2 rounded-xl bg-[#E21B3C] hover:bg-[#F43F5E] text-white cursor-pointer"
                  aria-label="Close Search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {[
                  { id: 'all', zh: '全部範圍', en: 'All' },
                  { id: 'era', zh: '11大時代', en: 'Main Eras' },
                  { id: 'deepDive', zh: '22專題年表', en: 'Deep-Dives' },
                ].map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    aria-pressed={searchScope === sc.id}
                    onClick={() => {
                      setSearchScope(sc.id);
                      setSearchLimit(60);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      searchScope === sc.id
                        ? 'bg-[#FACC15] text-[#1E1400]'
                        : 'bg-white/15 text-purple-100 hover:bg-white/25'
                    }`}
                  >
                    {lang === 'zh' ? sc.zh : sc.en}
                  </button>
                ))}

                <span className="opacity-40 mx-0.5">|</span>

                {Object.entries(CATEGORY_META).map(([key, meta]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={searchCategory === key}
                    onClick={() => {
                      setSearchCategory(key);
                      setSearchLimit(60);
                    }}
                    className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                      searchCategory === key
                        ? 'bg-[#1368CE] text-white ring-1 ring-white'
                        : 'bg-white/10 text-purple-100 hover:bg-white/20'
                    }`}
                  >
                    {lang === 'zh' ? meta.zh : meta.en}
                  </button>
                ))}
              </div>

              {!searchLoading && !searchError && (
                <div className="text-[11px] font-bold text-purple-200">
                  {lang === 'zh'
                    ? `找到 ${searchResults.length.toLocaleString()} 條符合結果`
                    : `${searchResults.length.toLocaleString()} matching entries`}
                </div>
              )}
            </div>

            <div ref={searchListRef} className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {searchLoading && (
                <div className="flex items-center justify-center py-12 gap-2 text-purple-700 dark:text-purple-300 font-bold">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>{lang === 'zh' ? '正在載入全庫檢索索引…' : 'Loading search index…'}</span>
                </div>
              )}

              {!searchLoading && searchError && (
                <div className="rounded-xl bg-rose-100 dark:bg-rose-950/60 p-4 text-rose-900 dark:text-rose-200 text-sm font-bold flex flex-wrap items-center justify-between gap-2">
                  <span>{searchError}</span>
                  <button
                    type="button"
                    onClick={() => ensureSearchIndex()}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#E21B3C] text-white text-xs font-black cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === 'zh' ? '重試' : 'Retry'}</span>
                  </button>
                </div>
              )}

              {!searchLoading && !searchError && searchResults.length === 0 && (
                <div className="text-center py-10 space-y-2">
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                    {lang === 'zh' ? '找不到符合的歷史條目。' : 'No matching history entries found.'}
                  </p>
                  {(searchQuery || searchScope !== 'all' || searchCategory !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchScope('all');
                        setSearchCategory('all');
                        setSearchLimit(60);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#46178F] text-white text-xs font-bold cursor-pointer"
                    >
                      {lang === 'zh' ? '清除篩選條件' : 'Clear Filters'}
                    </button>
                  )}
                </div>
              )}

              {!searchLoading &&
                !searchError &&
                visibleSearchResults.map((item, sIdx) => {
                  const itemScope = item.sliceType || item.scope;
                  const itemDdId = item.deepDiveId || (itemScope === 'deepDive' ? item.sliceId : null);
                  const scopeLabel =
                    itemScope === 'deepDive'
                      ? resolveBilingualText(deepDiveMap[itemDdId]?.title, lang, itemDdId || '')
                      : resolveBilingualText(eraMap[item.eraId], lang, item.eraId || '');
                  const mainTitle = resolveBilingualText(item.title, lang, '');
                  const globalSub = resolveBilingualText(item.globalTitle, lang, '');
                  const dynastySub = resolveBilingualText(item.dynasty, lang, '');
                  const isActive = sIdx === searchActiveIdx;

                  return (
                    <button
                      key={item.id}
                      data-search-idx={sIdx}
                      type="button"
                      onMouseEnter={() => setSearchActiveIdx(sIdx)}
                      onClick={() => jumpToEntry(item)}
                      className={`w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer group ${
                        isActive
                          ? 'bg-purple-100 dark:bg-[#3A256B] border-[#46178F] dark:border-[#FACC15] ring-2 ring-[#FACC15]'
                          : 'bg-white dark:bg-[#2A1B4E] hover:bg-purple-50 dark:hover:bg-[#352361] border-purple-200 dark:border-purple-800'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-black bg-[#46178F] text-white">
                            {resolveBilingualText(item.year, lang, '')}
                          </span>
                          {dynastySub && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200">
                              {dynastySub}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-100 dark:bg-purple-900/60 text-purple-900 dark:text-purple-200">
                            {scopeLabel}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-purple-600 dark:text-purple-300 group-hover:translate-x-0.5 transition-transform">
                          {lang === 'zh' ? '前往條目 →' : 'Jump →'}
                        </span>
                      </div>

                      <div className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
                        {mainTitle}
                      </div>

                      {globalSub && globalSub !== mainTitle && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-1">
                          <span className="font-bold text-[#1368CE] dark:text-sky-300 mr-1">
                            {lang === 'zh' ? '同期世界：' : 'World:'}
                          </span>
                          {globalSub}
                        </p>
                      )}

                      {Array.isArray(item.locations?.[lang]) && item.locations[lang].length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {item.locations[lang].slice(0, 3).map((locName, idx) => (
                            <span
                              key={`${locName}-${idx}`}
                              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 px-1.5 py-0.5 rounded"
                            >
                              <MapPin className="w-2.5 h-2.5" />
                              {locName}
                            </span>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}

              {!searchLoading && !searchError && searchResults.length > searchLimit && (
                <button
                  type="button"
                  onClick={() => setSearchLimit((prev) => prev + 60)}
                  className="w-full py-2.5 rounded-xl bg-[#46178F] hover:bg-[#5B21B6] text-white font-black text-xs cursor-pointer"
                >
                  {lang === 'zh'
                    ? `顯示更多結果（已顯示 ${searchLimit} / ${searchResults.length} 條）`
                    : `Load More Results (${searchLimit} / ${searchResults.length})`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DRAWER 2: Figures Index Drawer */}
      {figuresOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Historical Figures Index"
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={() => setFiguresOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#FAF8FF] dark:bg-[#1E123B] text-slate-900 dark:text-slate-100 h-full shadow-2xl border-l-4 border-[#0AA3A3] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0AA3A3] dark:bg-[#086E6E] text-white px-5 py-4 border-b-4 border-[#066B6B] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#FACC15]" />
                  <div>
                    <h3 className="text-base sm:text-lg font-black">
                      {lang === 'zh' ? '歷史人物索引' : 'Historical Figures Index'}
                    </h3>
                    <p className="text-[11px] text-teal-100 font-bold">
                      {figuresIndex
                        ? lang === 'zh'
                          ? `顯示 ${filteredFigures.length.toLocaleString()} / 共 ${totalFiguresCount.toLocaleString()} 位中外歷史人物`
                          : `${filteredFigures.length.toLocaleString()} of ${totalFiguresCount.toLocaleString()} figures`
                        : lang === 'zh'
                          ? '載入人物索引中…'
                          : 'Loading figures directory…'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFiguresOpen(false)}
                  className="p-1.5 rounded-lg bg-[#E21B3C] hover:bg-[#F43F5E] text-white cursor-pointer"
                  aria-label="Close Figures Index"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <div className="relative flex-1 min-w-[160px]">
                  <input
                    ref={figuresInputRef}
                    type="text"
                    value={figuresQuery}
                    onChange={(e) => {
                      setFiguresQuery(e.target.value);
                      setFiguresLimit(60);
                    }}
                    placeholder={lang === 'zh' ? '輸入人物中英文姓名…' : 'Filter by name (ZH / EN)…'}
                    className="w-full bg-white/15 focus:bg-white/25 text-white placeholder-teal-100 rounded-xl pl-3 pr-7 py-1.5 text-xs font-bold outline-none ring-1 ring-white/25"
                  />
                  {figuresQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setFiguresQuery('');
                        setFiguresLimit(60);
                        figuresInputRef.current?.focus();
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-teal-100 hover:text-white cursor-pointer"
                      aria-label={lang === 'zh' ? '清除姓名搜尋' : 'Clear name filter'}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  aria-label={lang === 'zh' ? '按時代篩選人物' : 'Filter figures by era'}
                  value={figuresEraFilter}
                  onChange={(e) => {
                    setFiguresEraFilter(e.target.value);
                    setFiguresLimit(60);
                  }}
                  className="bg-[#066B6B] text-white rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none cursor-pointer"
                >
                  <option value="all">{lang === 'zh' ? '全部時代' : 'All Eras'}</option>
                  {eras.map((era) => (
                    <option key={era.id} value={era.id}>
                      {era.num}. {lang === 'zh' ? era.zh : era.en}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    setFiguresSortBy((p) => (p === 'count' ? 'year' : 'count'));
                    setFiguresLimit(60);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FACC15] text-[#1E1400] text-xs font-black cursor-pointer"
                >
                  {figuresSortBy === 'count'
                    ? lang === 'zh'
                      ? '按出現次數'
                      : 'By Frequency'
                    : lang === 'zh'
                      ? '按年代先後'
                      : 'Chronological'}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {figuresLoading && (
                <div className="flex items-center justify-center py-16 gap-2 text-teal-700 dark:text-teal-300 font-bold">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>{lang === 'zh' ? '正在載入人物索引…' : 'Loading figures index…'}</span>
                </div>
              )}

              {!figuresLoading && figuresError && (
                <div className="rounded-xl bg-rose-100 dark:bg-rose-950/60 p-4 text-rose-900 dark:text-rose-200 text-sm font-bold flex flex-wrap items-center justify-between gap-2">
                  <span>{figuresError}</span>
                  <button
                    type="button"
                    onClick={() => ensureFiguresIndex()}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#E21B3C] text-white text-xs font-black cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === 'zh' ? '重試' : 'Retry'}</span>
                  </button>
                </div>
              )}

              {!figuresLoading && !figuresError && filteredFigures.length === 0 && (
                <div className="text-center py-12 space-y-2">
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                    {lang === 'zh' ? '找不到符合條件的歷史人物。' : 'No matching historical figures found.'}
                  </p>
                  {(figuresQuery || figuresEraFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setFiguresQuery('');
                        setFiguresEraFilter('all');
                        setFiguresLimit(60);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#0AA3A3] text-white text-xs font-bold cursor-pointer"
                    >
                      {lang === 'zh' ? '重設人物篩選' : 'Reset Filters'}
                    </button>
                  )}
                </div>
              )}

              {!figuresLoading &&
                !figuresError &&
                filteredFigures.slice(0, figuresLimit).map((fig) => {
                  const isExpanded = expandedFigureId === fig.id;
                  const primaryName = resolveBilingualText(fig.label, lang, fig.id);
                  const secondaryName = lang === 'zh' ? fig.label?.en : fig.label?.zh;

                  return (
                    <div
                      key={fig.id}
                      className="rounded-xl bg-white dark:bg-[#2A1B4E] border border-teal-200/80 dark:border-teal-900/70 overflow-hidden"
                    >
                      <div
                        role="button"
                        tabIndex={0}
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedFigureId(isExpanded ? null : fig.id)}
                        onKeyDown={(e) => {
                          if (e.target !== e.currentTarget) return;
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setExpandedFigureId(isExpanded ? null : fig.id);
                          }
                        }}
                        className="p-3 flex items-center justify-between gap-2 hover:bg-teal-50/70 dark:hover:bg-[#33225E] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                            <span>{primaryName}</span>
                            {secondaryName && secondaryName !== primaryName && (
                              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                {secondaryName}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                            {formatFigureLifespan(fig, lang)}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={lang === 'zh' ? `查看 ${primaryName} 維基百科` : `Open Wikipedia for ${primaryName}`}
                            title={lang === 'zh' ? `查看 ${primaryName} 維基百科` : `Open Wikipedia for ${primaryName}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenWiki({ label: fig.label, wiki: fig.wiki });
                            }}
                            className="px-2 py-1 rounded-lg bg-[#1368CE] hover:bg-[#1976E8] text-white text-[11px] font-bold cursor-pointer"
                          >
                            Wiki
                          </button>
                          <span className="px-2 py-1 rounded-lg bg-teal-100 dark:bg-teal-900/60 text-teal-900 dark:text-teal-200 text-xs font-black">
                            {fig.count} {lang === 'zh' ? '條' : '×'}
                          </span>
                        </div>
                      </div>

                      {isExpanded && Array.isArray(fig.appearances) && (
                        <div className="px-3 pb-3 pt-1 border-t border-teal-100 dark:border-teal-900/50 space-y-1.5 bg-teal-50/40 dark:bg-[#221540]">
                          {fig.appearances.map((app, aIdx) => {
                            const matchedEntry = searchIndexMap[app.entryId];
                            const yearLabel =
                              resolveBilingualText(app.year || matchedEntry?.year, lang, '') ||
                              formatYearNum(app.sortYear, lang);
                            const titleLabel =
                              resolveBilingualText(app.title || matchedEntry?.title, lang, '') ||
                              (app.sliceType === 'deepDive'
                                ? resolveBilingualText(deepDiveMap[app.sliceId]?.title, lang, '')
                                : resolveBilingualText(eraMap[app.sliceId], lang, '')) ||
                              app.entryId;

                            return (
                              <button
                                key={`${app.entryId}-${aIdx}`}
                                type="button"
                                onClick={() => jumpToEntry(app)}
                                className="w-full text-left px-2.5 py-2 rounded-lg bg-white dark:bg-[#2E1E56] hover:bg-purple-50 dark:hover:bg-[#3A276B] border border-purple-200/70 dark:border-purple-800 text-xs transition-all cursor-pointer flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  {yearLabel && (
                                    <span className="font-black text-[#46178F] dark:text-purple-300 mr-1.5">
                                      {yearLabel}
                                    </span>
                                  )}
                                  <span className="font-bold text-slate-800 dark:text-slate-100">
                                    {titleLabel}
                                  </span>
                                </div>
                                <ChevronRight className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

              {!figuresLoading && !figuresError && filteredFigures.length > figuresLimit && (
                <button
                  type="button"
                  onClick={() => setFiguresLimit((prev) => prev + 80)}
                  className="w-full py-2.5 rounded-xl bg-[#0AA3A3] hover:bg-[#0DB8B8] text-white font-black text-xs cursor-pointer"
                >
                  {lang === 'zh'
                    ? `顯示更多人物（已顯示 ${figuresLimit} / ${filteredFigures.length}）`
                    : `Load More (${figuresLimit} / ${filteredFigures.length})`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DRAWER 3: Right-Hand Live Wikipedia Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Wikipedia Article Summary"
          className="fixed inset-0 z-[55] flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#FAF8FF] dark:bg-[#1E123B] text-slate-900 dark:text-slate-100 h-full shadow-2xl border-l-4 border-[#46178F] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#46178F] text-white px-5 py-4 flex items-center justify-between gap-3 border-b-4 border-[#2D0E5E]">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-5 h-5 text-[#FACC15] shrink-0" />
                <div className="truncate">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-200 flex items-center gap-1.5">
                    <span>
                      {(wikiData?.actualLang || lang) === 'zh'
                        ? '維基百科即時資料 (zh-hk)'
                        : 'Live Wikipedia API Summary (EN)'}
                    </span>
                    {wikiData?.isFallback && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-400/25 text-amber-200 text-[10px] font-extrabold">
                        {lang === 'zh' ? '智能匹配' : 'Matched'}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-black truncate">
                    {wikiData?.title || resolveBilingualText(activeWikiTarget?.label, lang, '')}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label={lang === 'zh' ? '切換介面與維基語言為英文' : 'Switch interface & Wikipedia language to Traditional Chinese'}
                  title={lang === 'zh' ? '切換介面與維基語言' : 'Switch interface & Wikipedia language'}
                  onClick={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
                  className="px-2.5 py-1 rounded-lg bg-[#1368CE] text-white text-xs font-bold border-b-2 border-[#0B4285] cursor-pointer"
                >
                  {lang === 'zh' ? 'EN' : '繁中'}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-[#E21B3C] hover:bg-[#F43F5E] text-white border-b-2 border-[#9E1028] cursor-pointer"
                  aria-label="Close Wikipedia Panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wikiLoading && (
                <div className="flex flex-col items-center justify-center py-16 text-purple-700 dark:text-purple-300 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <p className="text-sm font-bold">
                    {lang === 'zh' ? '正在從維基百科載入條目摘要…' : 'Fetching live Wikipedia summary…'}
                  </p>
                </div>
              )}

              {!wikiLoading && wikiError && (
                <div className="rounded-xl bg-rose-100 dark:bg-rose-950/60 border border-rose-400 p-4 text-rose-900 dark:text-rose-200 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-bold">
                        {lang === 'zh' ? '無法讀取此維基百科條目' : 'Unable to load Wikipedia article'}
                      </p>
                      <p className="text-xs mt-1 opacity-80">{wikiError}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWikiRetryNonce((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E21B3C] hover:bg-[#F43F5E] text-white text-xs font-black cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === 'zh' ? '重新載入' : 'Retry'}</span>
                  </button>
                </div>
              )}

              {!wikiLoading && !wikiError && wikiData && (
                <>
                  {wikiData.thumbnail && !wikiThumbError && (
                    <div className="rounded-xl overflow-hidden border-2 border-purple-300/60 dark:border-purple-700 bg-purple-100/50 dark:bg-purple-950/40">
                      <img
                        src={wikiData.thumbnail}
                        alt={wikiData.title}
                        onError={() => setWikiThumbError(true)}
                        className="w-full max-h-64 object-contain mx-auto"
                      />
                    </div>
                  )}

                  {wikiData.subtitle && (
                    <p className="text-xs font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300">
                      {wikiData.subtitle}
                    </p>
                  )}

                  <div className="space-y-3.5 text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200">
                    {wikiData.paragraphs.map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                  </div>
                </>
              )}
            </div>

            {!wikiLoading && !wikiError && wikiData?.url && /^https:\/\//i.test(wikiData.url) && (
              <div className="p-4 border-t border-purple-200 dark:border-purple-800 bg-[#EFEAFA] dark:bg-[#170D2E]">
                <a
                  href={wikiData.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#26890C] hover:bg-[#2EA40F] text-white font-black text-sm border-b-[3px] border-[#185C06] transition-all"
                >
                  <span>
                    {lang === 'zh' ? '前往維基百科閱讀完整條目' : 'Read Full Article on Wikipedia'}
                  </span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Back-to-Top Button */}
      {showBackToTop && !drawerOpen && !searchOpen && !figuresOpen && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="print-hidden fixed bottom-5 right-5 z-20 px-3.5 py-2.5 rounded-full bg-[#46178F] hover:bg-[#5B21B6] text-[#FACC15] font-black text-xs shadow-xl border-2 border-[#FACC15]/80 active:translate-y-0.5 transition-all cursor-pointer"
          aria-label={lang === 'zh' ? '返回頂部' : 'Back to Top'}
          title={lang === 'zh' ? '返回頂部' : 'Back to Top'}
        >
          ↑ {lang === 'zh' ? '頂部' : 'Top'}
        </button>
      )}
    </div>
  );
}

export default function HistoryTimeline() {
  return (
    <TimelineErrorBoundary>
      <HistoryTimelineApp />
    </TimelineErrorBoundary>
  );
}
