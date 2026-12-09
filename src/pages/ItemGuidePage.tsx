import {
  AlertCircle,
  AlertTriangle,
  Check,
  Loader2,
  MapPin,
  Search,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CornerLeafDetail } from '../components/BotanicalBackdrop';
import {
  BinIllustration,
  ConfidenceIndicator,
  getCategoryTextTone,
  getMatchingBinsForCategory,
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

interface ItemGuidePageProps {
  categories: WasteCategoryMeta[];
  bins: CampusBin[];
  catalogLoading: boolean;
  catalogError: string | null;
  onRetryCatalog: () => void;
  onNavigate: (page: PageId, options?: NavigateOptions) => void;
}

export function ItemGuidePage({
  categories,
  bins,
  catalogLoading,
  catalogError,
  onRetryCatalog,
  onNavigate,
}: ItemGuidePageProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<WasteCategoryId>('wet-waste');
  const [guideSearch, setGuideSearch] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string>('banana-peel');
  const [allItems, setAllItems] = useState<WasteItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemsError, setItemsError] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    setItemsLoading(true);
    setItemsError(null);
    try {
      const res = await searchWasteItemsApi({});
      setAllItems(res.items);
    } catch (error) {
      setItemsError(
        error instanceof Error
          ? error.message
          : 'Unable to load waste handbook items from database.'
      );
    } finally {
      setItemsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const activeCategoryMeta = getCategoryMeta(selectedCategory, categories);

  const categoryItems = useMemo(() => {
    const q = guideSearch.trim().toLowerCase();
    return allItems.filter((item) => {
      if (item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.aliases.some((a) => a.toLowerCase().includes(q)) ||
        item.specialHandlingNotes.toLowerCase().includes(q)
      );
    });
  }, [allItems, selectedCategory, guideSearch]);

  useEffect(() => {
    if (categoryItems.length === 0) return;
    const stillVisible = categoryItems.some((i) => i.id === selectedItemId);
    if (!stillVisible) {
      setSelectedItemId(categoryItems[0].id);
    }
  }, [categoryItems, selectedItemId]);

  const selectedItem =
    categoryItems.find((i) => i.id === selectedItemId) ??
    categoryItems[0] ??
    null;

  const selectedItemBins = selectedItem
    ? getMatchingBinsForCategory(selectedItem.category, bins)
    : [];

  const handleSelectCategory = (cat: WasteCategoryId) => {
    setSelectedCategory(cat);
    setGuideSearch('');
    const firstInCat = allItems.find((i) => i.category === cat);
    if (firstInCat) {
      setSelectedItemId(firstInCat.id);
    }
  };

  const combinedError = catalogError || itemsError;

  return (
    <div className="pt-8 sm:pt-10 space-y-8">
      {/* Page Header — Clearly Defines Item Guide as a Category-Wise Handbook */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE5DF]">
        <div>
          <p className="text-xs font-semibold text-[#15613D] mb-1.5">
            Category-Wise Sorting Handbook
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C2220]">
            Item Guide
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#37413D] max-w-2xl">
            Explore waste rules stream by stream from Firestore records. Select a category, then pick any item to view how to dispose of it, what to keep out of that stream, and special handling notes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('search')}
          className="self-start md:self-auto px-4 py-2 rounded-lg border border-[#DCE5DF] bg-white text-xs font-semibold text-[#15613D] hover:border-[#15613D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Looking for quick search? Go to Search Waste
        </button>
      </div>

      {/* Sample Disclaimer Banner */}
      <div
        role="note"
        className="bg-[#F4FBF6] border border-[#D4ECDC] rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs text-[#37413D]"
      >
        <AlertTriangle
          className="w-4 h-4 text-[#92400E] shrink-0"
          aria-hidden="true"
        />
        <span>
          <strong className="text-[#1C2220]">Sample handbook data:</strong>{' '}
          Instructions below are stored in Cloud Firestore as educational sample examples and are not officially campus-approved or verified.
        </span>
      </div>

      {combinedError && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#991B1B]"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{combinedError}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              onRetryCatalog();
              void loadItems();
            }}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#FCA5A5] text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Step 1: Select a Waste Category */}
      <section aria-label="Waste categories">
        <h2 className="text-base font-bold text-[#1C2220] mb-3.5">
          1. Select a Waste Category
        </h2>

        {catalogLoading && categories.length === 0 ? (
          <div className="surface-3d border border-[#D4E2D8] rounded-2xl p-8 flex items-center justify-center gap-2.5 text-sm text-[#4B5751]">
            <Loader2
              className="w-5 h-5 animate-spin text-[#15613D]"
              aria-hidden="true"
            />
            <span>Loading waste categories...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((category) => {
              const count = allItems.filter(
                (item) => item.category === category.id
              ).length;
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectCategory(category.id)}
                  aria-pressed={isSelected}
                  className={`text-left rounded-2xl p-5 border transition-all duration-150 cursor-pointer flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145337] ${
                    isSelected
                      ? 'bg-gradient-to-br from-[#196543] to-[#0E3D27] text-white border-[#145337] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_24px_-8px_rgba(14,61,39,0.32)] -translate-y-0.5'
                      : 'card-3d-interactive text-[#1B241F] border-[#D4E2D8] hover:border-[#145337]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div
                        className={`p-2 rounded-xl ${
                          isSelected ? 'bg-white/15' : 'bg-[#F4FBF6]'
                        }`}
                      >
                        <BinIllustration
                          category={category.id}
                          className="w-10 h-12 shrink-0"
                        />
                      </div>
                      <span
                        className={`text-xs font-mono tabular-nums ${
                          isSelected ? 'text-[#D6F0DF]' : 'text-[#5A6661]'
                        }`}
                      >
                        {itemsLoading ? '—' : `${count} items`}
                      </span>
                    </div>
                    <h3 className="text-base font-bold">{category.name}</h3>
                    <p
                      className={`mt-1 text-xs font-semibold ${
                        isSelected ? 'text-[#BFEAD0]' : 'text-[#15613D]'
                      }`}
                    >
                      {category.binLabel}
                    </p>
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        isSelected ? 'text-[#EAF7EE]' : 'text-[#5A6661]'
                      }`}
                    >
                      {category.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Category Overview: Accepted Items, Contamination Rules & Disposal Stream */}
      <section
        aria-label={`${activeCategoryMeta.name} overview`}
        className="relative overflow-hidden surface-3d border border-[#D4E2D8] rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <CornerLeafDetail position="top-right" tone="mint" />
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EBF1ED]">
          <div>
            <h2 className="text-lg font-bold text-[#1C2220]">
              {activeCategoryMeta.name} Overview
            </h2>
            <p className="text-xs text-[#5A6661] mt-0.5">
              Target route:{' '}
              <span className="font-semibold text-[#15613D]">
                {activeCategoryMeta.binLabel}
              </span>
            </p>
          </div>
          <span className="text-xs font-medium text-[#92400E]">
            Sample guidance · Requires verification
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#15613D]">
              Accepted items in {activeCategoryMeta.name}
            </h3>
            <ul className="space-y-1.5">
              {activeCategoryMeta.acceptedExamples.map((ex) => (
                <li
                  key={ex}
                  className="flex items-start gap-2 text-sm text-[#37413D]"
                >
                  <Check
                    className="w-4 h-4 text-[#15613D] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#9A3412]">
              Contamination rules (Keep out)
            </h3>
            <ul className="space-y-1.5">
              {activeCategoryMeta.avoidExamples.map((avoid) => (
                <li
                  key={avoid}
                  className="flex items-start gap-2 text-sm text-[#37413D]"
                >
                  <XCircle
                    className="w-4 h-4 text-[#9A3412] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{avoid}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#5A6661] pt-1">
              {activeCategoryMeta.handlingSummary}
            </p>
          </div>
        </div>
      </section>

      {/* Step 2: Category-Wise Master-Detail Handbook */}
      <section aria-label="Category handbook explorer" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#1C2220]">
            2. Select an Item in {activeCategoryMeta.name}
          </h2>
          <span className="text-xs text-[#5A6661]">
            {activeCategoryMeta.binLabel} · {categoryItems.length} shown
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Rail: Search & Clickable Item List */}
          <div className="lg:col-span-5 surface-3d border border-[#D4E2D8] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#5A6661] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="guide-item-search" className="sr-only">
                Filter items in {activeCategoryMeta.name}
              </label>
              <input
                id="guide-item-search"
                type="search"
                value={guideSearch}
                onChange={(e) => setGuideSearch(e.target.value)}
                placeholder={`Filter items in ${activeCategoryMeta.shortLabel}...`}
                className="w-full h-11 pl-10 pr-9 rounded-xl bg-[#F8FAF9] border border-[#DCE5DF] text-sm text-[#1C2220] placeholder:text-[#6C7B73] focus:outline-none focus:bg-white focus:border-[#15613D] focus:ring-2 focus:ring-[#15613D]/20"
              />
              {guideSearch && (
                <button
                  type="button"
                  onClick={() => setGuideSearch('')}
                  aria-label="Clear category filter"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A6661] hover:text-[#1C2220] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {itemsLoading ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#5A6661]">
                <Loader2
                  className="w-4 h-4 animate-spin text-[#15613D]"
                  aria-hidden="true"
                />
                <span>Loading category items...</span>
              </div>
            ) : categoryItems.length > 0 ? (
              <ul
                role="listbox"
                aria-label={`${activeCategoryMeta.name} items`}
                className="space-y-1.5"
              >
                {categoryItems.map((item) => {
                  const isSelected = selectedItem?.id === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => setSelectedItemId(item.id)}
                        className={`w-full text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#E6F5EB] border-[#15613D] text-[#1C2220]'
                            : 'bg-white border-transparent hover:bg-[#F8FAF9] hover:border-[#DCE5DF] text-[#37413D]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p
                            className={`text-sm truncate ${
                              isSelected
                                ? 'font-bold text-[#15613D]'
                                : 'font-semibold'
                            }`}
                          >
                            {item.name}
                          </p>
                          <p className="text-xs text-[#5A6661] truncate mt-0.5">
                            {item.confidenceLabel}
                          </p>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`text-xs font-semibold shrink-0 ${
                            isSelected ? 'text-[#15613D]' : 'text-[#7C9686]'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'View'}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="py-8 px-4 text-center space-y-3">
                <AlertCircle
                  className="w-7 h-7 text-[#15613D] mx-auto"
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-[#1C2220]">
                  No items in {activeCategoryMeta.name} match &ldquo;
                  {guideSearch.trim()}&rdquo;
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGuideSearch('')}
                    className="px-3.5 py-1.5 rounded-lg border border-[#DCE5DF] text-xs font-semibold text-[#1C2220] hover:border-[#15613D] cursor-pointer"
                  >
                    Clear filter
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('search', { searchQuery: guideSearch.trim() })
                    }
                    className="px-3.5 py-1.5 rounded-lg bg-[#15613D] text-white text-xs font-semibold hover:bg-[#0F482D] cursor-pointer"
                  >
                    Search all categories
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Detail Panel: Handbook View for Selected Item */}
          <div className="lg:col-span-7 relative overflow-hidden surface-3d border border-[#D4E2D8] rounded-2xl p-6 sm:p-8 space-y-6">
            <CornerLeafDetail position="bottom-right" tone="mint" />
            <div className="relative z-10 space-y-6">
              {selectedItem ? (
                <>
                  {/* Item Header + Confidence */}
                  <div className="flex items-start justify-between gap-5 pb-5 border-b border-[#EBF1ED]">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-bold ${getCategoryTextTone(
                            selectedItem.category
                          )}`}
                        >
                          {activeCategoryMeta.name}
                        </span>
                        <span aria-hidden="true" className="text-[#9DB0A5]">
                          ·
                        </span>
                        <span className="font-medium text-[#5A6661]">
                          {selectedItem.binType || activeCategoryMeta.binLabel}
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2220]">
                        {selectedItem.name}
                      </h3>

                      <div className="pt-0.5">
                        <ConfidenceIndicator
                          level={selectedItem.confidenceLevel}
                          label={selectedItem.confidenceLabel}
                        />
                      </div>
                    </div>

                    <BinIllustration
                      category={selectedItem.category}
                      className="w-14 h-16 shrink-0"
                    />
                  </div>

                  {/* Section A: How to Dispose of It */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-[#15613D] flex items-center gap-2">
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>How to dispose of it</span>
                    </h4>
                    <p className="text-sm sm:text-base text-[#1C2220] leading-relaxed">
                      {selectedItem.disposalInstructions}
                    </p>
                  </div>

                  {/* Section B: Special Handling Instructions */}
                  <div className="pt-5 border-t border-[#EBF1ED] space-y-2">
                    <h4 className="text-sm font-bold text-[#1C2220] flex items-center gap-2">
                      <ShieldAlert
                        className="w-4 h-4 text-[#92400E] shrink-0"
                        aria-hidden="true"
                      />
                      <span>Special handling instructions</span>
                    </h4>
                    <p className="text-sm text-[#37413D] leading-relaxed">
                      {selectedItem.specialHandlingNotes}
                    </p>
                  </div>

                  {/* Section C: What to Keep Out of This Waste Stream */}
                  <div className="pt-5 border-t border-[#EBF1ED] space-y-3">
                    <h4 className="text-sm font-bold text-[#9A3412] flex items-center gap-2">
                      <XCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        What to keep out of {activeCategoryMeta.name} (
                        {activeCategoryMeta.binLabel})
                      </span>
                    </h4>
                    <ul className="space-y-2">
                      {activeCategoryMeta.avoidExamples.map((avoid) => (
                        <li
                          key={avoid}
                          className="flex items-start gap-2.5 text-sm text-[#37413D]"
                        >
                          <span
                            aria-hidden="true"
                            className="text-[#9A3412] font-bold leading-5"
                          >
                            ×
                          </span>
                          <span>{avoid}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-[#5A6661] leading-relaxed">
                      Stream rule: {activeCategoryMeta.handlingSummary}
                    </p>
                  </div>

                  {/* Section D: Campus Bin Stations & Uncertainty Transparency */}
                  <div className="pt-5 border-t border-[#EBF1ED] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15613D]">
                        <MapPin
                          className="w-3.5 h-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          Campus bin locations accepting{' '}
                          {activeCategoryMeta.shortLabel}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('bins', {
                            categoryFilter: selectedItem.category,
                          })
                        }
                        className="text-xs font-semibold text-[#15613D] hover:underline cursor-pointer"
                      >
                        Open Bin Locations
                      </button>
                    </div>
                    <p className="text-xs text-[#37413D] leading-relaxed">
                      {selectedItemBins.length > 0
                        ? selectedItemBins
                            .map(
                              (b) =>
                                `${b.bin_name} (${b.bin_type} · ${b.building_name}, ${b.floor} — ${b.exact_location})`
                            )
                            .join(' · ')
                        : 'No bin locations added yet.'}
                    </p>
                    <div className="pt-2 space-y-1 text-xs text-[#5A6661]">
                      <p className="font-medium text-[#37413D]">
                        {selectedItem.sourceNote}
                      </p>
                      <p className="leading-relaxed">
                        {selectedItem.uncertaintyReason}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-12 text-center space-y-2">
                  <p className="text-base font-bold text-[#1C2220]">
                    {itemsLoading
                      ? 'Loading item details...'
                      : 'Select an item from the list'}
                  </p>
                  <p className="text-sm text-[#5A6661]">
                    Choose an item on the left to inspect its disposal route, special handling instructions, and contamination rules.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
