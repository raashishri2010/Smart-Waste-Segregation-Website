import {
  AlertCircle,
  AlertTriangle,
  Loader2,
  MessageSquarePlus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CornerLeafDetail } from '../components/BotanicalBackdrop';
import {
  CategoryIcon,
  WasteItemCard,
  getCategoryTextTone,
} from '../components/CategoryVisual';
import {
  CampusBin,
  WasteCategoryId,
  WasteCategoryMeta,
  WasteItem,
  getCategoryMeta,
} from '../data/wasteData';
import { searchWasteItemsApi } from '../lib/api';
import { NavigateOptions, PageId } from '../types/navigation';

interface SearchWastePageProps {
  initialQuery?: string;
  initialCategory?: WasteCategoryId | 'all';
  categories: WasteCategoryMeta[];
  bins: CampusBin[];
  onNavigate: (page: PageId, options?: NavigateOptions) => void;
}

const QUICK_SEARCH_EXAMPLES = [
  'Banana Peel',
  'Plastic Bottle',
  'Food Wrapper',
  'Metal Can',
  'Paper',
  'Spent AA / AAA Battery',
];

export function SearchWastePage({
  initialQuery = '',
  initialCategory = 'all',
  categories,
  bins,
  onNavigate,
}: SearchWastePageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<
    WasteCategoryId | 'all'
  >(initialCategory);
  const [onlyNeedsVerification, setOnlyNeedsVerification] = useState(false);

  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>(
    {}
  );
  const [totalSampleCount, setTotalSampleCount] = useState<number | null>(null);

  const [filteredItems, setFilteredItems] = useState<WasteItem[]>([]);
  const [mismatchMatches, setMismatchMatches] = useState<WasteItem[]>([]);
  const [allQueryMatches, setAllQueryMatches] = useState<WasteItem[]>([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  // Fetch category counts cleanly without displaying search results initially
  useEffect(() => {
    let cancelled = false;
    searchWasteItemsApi({})
      .then((res) => {
        if (cancelled) return;
        const counts: Record<string, number> = {};
        for (const item of res.items) {
          counts[item.category] = (counts[item.category] ?? 0) + 1;
        }
        setCategoryCounts(counts);
        setTotalSampleCount(res.totalCount);
      })
      .catch(() => {
        // Handled cleanly if user runs a search
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const hasActiveSearchOrFilter =
    query.trim().length > 0 ||
    selectedCategory !== 'all' ||
    onlyNeedsVerification;

  const executeSearch = useCallback(async () => {
    if (!hasActiveSearchOrFilter) {
      setFilteredItems([]);
      setMismatchMatches([]);
      setAllQueryMatches([]);
      setSearchError(null);
      setLoadingResults(false);
      return;
    }

    setLoadingResults(true);
    setSearchError(null);

    try {
      const result = await searchWasteItemsApi({
        q: query,
        category: selectedCategory,
        verification: onlyNeedsVerification ? 'needs-verification' : undefined,
      });

      setFilteredItems(result.items);
      setMismatchMatches(result.mismatchMatches);

      if (
        result.items.length === 0 &&
        onlyNeedsVerification &&
        query.trim().length > 0
      ) {
        const broad = await searchWasteItemsApi({ q: query });
        setAllQueryMatches(broad.items);
      } else {
        setAllQueryMatches([]);
      }
    } catch (error) {
      setSearchError(
        error instanceof Error
          ? error.message
          : 'Failed to search waste items from the server.'
      );
      setFilteredItems([]);
      setMismatchMatches([]);
    } finally {
      setLoadingResults(false);
    }
  }, [hasActiveSearchOrFilter, query, selectedCategory, onlyNeedsVerification]);

  useEffect(() => {
    if (!hasActiveSearchOrFilter) {
      setFilteredItems([]);
      setMismatchMatches([]);
      setAllQueryMatches([]);
      setSearchError(null);
      setLoadingResults(false);
      return;
    }

    const timer = window.setTimeout(() => {
      void executeSearch();
    }, 150);

    return () => window.clearTimeout(timer);
  }, [hasActiveSearchOrFilter, executeSearch]);

  const handleCategoryToggle = (cat: WasteCategoryId) => {
    setSelectedCategory((prev) => (prev === cat ? 'all' : cat));
  };

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setOnlyNeedsVerification(false);
  };

  const mismatchCategories = useMemo(() => {
    const uniqueIds = Array.from(
      new Set(mismatchMatches.map((item) => item.category))
    );
    return uniqueIds.map((id) => getCategoryMeta(id, categories));
  }, [mismatchMatches, categories]);

  const selectedCategoryMeta =
    selectedCategory !== 'all'
      ? getCategoryMeta(selectedCategory, categories)
      : null;

  return (
    <div className="pt-8 sm:pt-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D5E0D9]">
        <div>
          <p className="text-xs font-semibold text-[#15613D] mb-1.5">
            Sample Item Lookup
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1A221E]">
            Search Waste
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#38443E] max-w-2xl">
            Search individual sample waste items stored in Firestore to view their category, bin type, disposal instructions, and verification status (sample data only, not officially campus-approved).
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('guide')}
          className="self-start md:self-auto px-3.5 py-2 rounded-lg border border-[#D5E0D9] bg-white text-xs font-semibold text-[#15613D] hover:border-[#15613D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Browse Item Guide
        </button>
      </div>

      {/* Search & Filters Bar */}
      <section aria-label="Search and filter controls" className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-5 h-5 text-[#5B6962] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="search-waste-input" className="sr-only">
              Search waste by item name
            </label>
            <input
              id="search-waste-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type an item name, keyword, or bin type (e.g. Banana Peel, Plastic Bottle, Food Wrapper)..."
              className="w-full h-12 pl-11 pr-10 rounded-xl bg-white border border-[#C3D4C9] text-sm sm:text-base text-[#1A221E] placeholder:text-[#6C7B73] focus:outline-none focus:border-[#15613D] focus:ring-2 focus:ring-[#15613D]/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search text"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#5B6962] hover:text-[#1A221E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOnlyNeedsVerification((prev) => !prev)}
            aria-pressed={onlyNeedsVerification}
            className={`h-12 px-4 rounded-xl border text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              onlyNeedsVerification
                ? 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]'
                : 'bg-white border-[#C3D4C9] text-[#38443E] hover:border-[#15613D]'
            }`}
          >
            {onlyNeedsVerification
              ? 'Showing Needs Verification Only'
              : 'Needs Verification Only'}
          </button>

          {hasActiveSearchOrFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="h-12 px-4 rounded-xl border border-[#C3D4C9] bg-white text-xs sm:text-sm font-semibold text-[#15613D] hover:border-[#15613D] hover:bg-[#F4FBF6] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Clickable Quick-Search Suggestions */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#4B5751]">
            Quick examples:
          </span>
          {QUICK_SEARCH_EXAMPLES.map((example) => {
            const isCurrent =
              query.trim().toLowerCase() === example.toLowerCase();
            return (
              <button
                key={example}
                type="button"
                onClick={() => setQuery(example)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#15613D] border-[#15613D] text-white'
                    : 'bg-white border-[#D5E0D9] text-[#15613D] hover:border-[#15613D] hover:bg-[#F4FBF6]'
                }`}
              >
                {example}
              </button>
            );
          })}
        </div>

        {/* Category Filter Buttons (None Selected by Default) */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#4B5751]">
              Category filter:
            </span>
            <div
              role="group"
              aria-label="Filter by waste category"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EAF3EC] rounded-xl"
            >
              {categories.map((cat) => {
                const count = categoryCounts[cat.id];
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleCategoryToggle(cat.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#15613D] text-white shadow-xs'
                        : 'text-[#38443E] hover:bg-white/70 hover:text-[#1A221E]'
                    }`}
                  >
                    {cat.shortLabel}
                    {typeof count === 'number' ? ` (${count})` : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs font-medium text-[#4B5751] tabular-nums">
            {hasActiveSearchOrFilter
              ? loadingResults
                ? 'Searching waste database...'
                : `Showing ${filteredItems.length} matching sample item${
                    filteredItems.length === 1 ? '' : 's'
                  }`
              : totalSampleCount !== null
              ? `${totalSampleCount} sample items ready to search`
              : 'Loading sample catalog...'}
          </p>
        </div>
      </section>

      {/* Initial Empty State / Loading / Error / Results / Category Mismatch / No Match */}
      {!hasActiveSearchOrFilter ? (
        <div className="relative overflow-hidden surface-3d border border-[#D4E2D8] rounded-2xl p-8 sm:p-10 max-w-3xl mx-auto text-center space-y-5">
          <CornerLeafDetail position="top-left" tone="sage" />
          <CornerLeafDetail position="bottom-right" tone="mint" />
          <div className="relative z-10 w-12 h-12 rounded-xl bg-gradient-to-br from-[#E9F6EE] to-[#D4ECDC] border border-[#BEDEC9] text-[#145337] icon-3d-badge flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="relative z-10 space-y-2">
            <h2 className="text-xl font-bold text-[#1B241F]">
              Search for a waste item to check its bin route
            </h2>
            <p className="text-sm text-[#4B5751] leading-relaxed max-w-xl mx-auto">
              Enter an item name in the search field above, select a waste category filter, or click an example item below to see disposal instructions, sample bin locations, and verification status.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {['Banana Peel', 'Plastic Bottle', 'Food Wrapper'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setQuery(item)}
                className="px-4 py-2 rounded-xl border border-[#C3D4C9] bg-[#F8FAF9] text-sm font-semibold text-[#145337] hover:border-[#145337] hover:bg-[#E8F5EC] transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                Search &ldquo;{item}&rdquo;
              </button>
            ))}
          </div>
        </div>
      ) : loadingResults ? (
        <div
          role="status"
          aria-live="polite"
          className="surface-3d border border-[#D4E2D8] rounded-2xl p-10 text-center max-w-2xl mx-auto space-y-3"
        >
          <Loader2
            className="w-6 h-6 animate-spin text-[#15613D] mx-auto"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[#1A221E]">
            Searching sample waste items...
          </p>
        </div>
      ) : searchError ? (
        <div
          role="alert"
          className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-8 text-center max-w-2xl mx-auto space-y-4"
        >
          <AlertCircle
            className="w-7 h-7 text-[#B91C1C] mx-auto"
            aria-hidden="true"
          />
          <h2 className="text-lg font-bold text-[#991B1B]">
            Could not search waste items
          </h2>
          <p className="text-sm text-[#7F1D1D]">{searchError}</p>
          <button
            type="button"
            onClick={() => void executeSearch()}
            className="px-4 py-2 rounded-xl bg-[#991B1B] text-white text-xs font-semibold hover:bg-[#7F1D1D] cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : filteredItems.length > 0 ? (
        <div
          className={
            filteredItems.length === 1
              ? 'max-w-3xl'
              : 'grid grid-cols-1 md:grid-cols-2 gap-5'
          }
        >
          {filteredItems.map((item) => (
            <WasteItemCard
              key={item.id}
              item={item}
              categories={categories}
              bins={bins}
              onSelectCategory={(cat) => setSelectedCategory(cat)}
              onViewBinLocations={(cat) =>
                onNavigate('bins', { categoryFilter: cat })
              }
            />
          ))}
        </div>
      ) : mismatchMatches.length > 0 && selectedCategoryMeta ? (
        <div
          role="status"
          className="relative overflow-hidden surface-3d animate-card-enter border border-[#E5C97B] rounded-2xl p-8 sm:p-10 max-w-2xl mx-auto space-y-5"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FEF7E6] text-[#92400E] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-[#1A221E]">
                &ldquo;{query.trim()}&rdquo; does not belong to{' '}
                {selectedCategoryMeta.name}
              </h2>
              <p className="text-sm text-[#38443E] leading-relaxed">
                This item exists in our sample waste guide, but it is classified under a different waste stream instead of{' '}
                <span className="font-semibold">
                  {selectedCategoryMeta.name}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F8FAF9] border border-[#DCE5DF] p-4 space-y-2.5">
            <p className="text-xs font-semibold text-[#4B5751]">
              Where matching sample item
              {mismatchMatches.length === 1 ? '' : 's'} belong:
            </p>
            <ul className="space-y-2">
              {mismatchMatches.map((match) => {
                const actualCat = getCategoryMeta(match.category, categories);
                return (
                  <li
                    key={match.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-sm"
                  >
                    <span className="font-bold text-[#1A221E]">
                      {match.name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${getCategoryTextTone(
                        match.category
                      )}`}
                    >
                      <CategoryIcon
                        category={match.category}
                        className="w-4 h-4"
                      />
                      <span>
                        {actualCat.name} ({match.binType || actualCat.binLabel})
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {mismatchCategories.length === 1 ? (
              <button
                type="button"
                onClick={() => setSelectedCategory(mismatchCategories[0].id)}
                className="px-4 py-2.5 rounded-xl text-white text-sm font-semibold btn-3d-primary cursor-pointer"
              >
                Show in {mismatchCategories[0].name}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="px-4 py-2.5 rounded-xl text-white text-sm font-semibold btn-3d-primary cursor-pointer"
              >
                View across all categories
              </button>
            )}

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#C3D4C9] bg-white text-sm font-semibold text-[#38443E] hover:border-[#15613D] hover:text-[#15613D] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>
      ) : allQueryMatches.length > 0 && onlyNeedsVerification ? (
        <div className="bg-white border border-[#D5E0D9] rounded-2xl p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#FEF7E6] text-[#92400E] flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-[#1A221E]">
            &ldquo;{query.trim()}&rdquo; is not flagged as &ldquo;Needs verification&rdquo;
          </h2>
          <p className="text-sm text-[#4B5751] leading-relaxed">
            Matching sample entries exist, but they are labeled as sample baseline guidance rather than &ldquo;Needs verification&rdquo;. Clear the verification filter to view them.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setOnlyNeedsVerification(false)}
              className="px-5 py-2.5 rounded-xl bg-[#15613D] text-white text-sm font-semibold hover:bg-[#0F482D] transition-colors cursor-pointer"
            >
              Show Matching Sample Results
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#C3D4C9] bg-white text-sm font-semibold text-[#38443E] hover:border-[#15613D] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="surface-3d animate-card-enter border border-[#D4E2D8] rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-[#EAF3EC] text-[#145337] flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-[#1A221E]">
            No matching item found in sample data
          </h2>
          <p className="mt-2 text-sm text-[#4B5751] leading-relaxed">
            {query.trim()
              ? `We could not find "${query.trim()}" in the current sample item list. You can suggest it so it is saved for volunteer review.`
              : 'No items match your active category and verification filters.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onNavigate('suggest', { suggestedName: query.trim() })
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15613D] text-white text-sm font-semibold hover:bg-[#13382C] transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
              <span>Suggest an Item</span>
            </button>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#C3D4C9] bg-white text-sm font-semibold text-[#38443E] hover:border-[#15613D] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
