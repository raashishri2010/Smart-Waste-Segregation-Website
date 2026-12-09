import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  HelpCircle,
  Loader2,
  MapPin,
  MessageSquarePlus,
  Search,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { CornerLeafDetail } from '../components/BotanicalBackdrop';
import {
  BinIllustration,
  ConfidenceIndicator,
} from '../components/CategoryVisual';
import { HeroBinsIllustration } from '../components/HeroBinsIllustration';
import { WasteAssistantChatPanel } from '../components/WasteAssistantChat';
import {
  CampusBin,
  WasteCategoryMeta,
  WasteItem,
  getCategoryMeta,
} from '../data/wasteData';
import { searchWasteItemsApi } from '../lib/api';
import { NavigateOptions, PageId } from '../types/navigation';

interface HomePageProps {
  categories: WasteCategoryMeta[];
  bins: CampusBin[];
  catalogLoading: boolean;
  catalogError: string | null;
  geminiConfigured: boolean | null;
  onRetryCatalog: () => void;
  onNavigate: (page: PageId, options?: NavigateOptions) => void;
}

const SAMPLE_QUICK_SEARCHES = [
  'Banana Peel',
  'Plastic Bottle',
  'Food Wrapper',
  'Metal Can',
];

export function HomePage({
  categories,
  bins,
  catalogLoading,
  catalogError,
  geminiConfigured,
  onRetryCatalog,
  onNavigate,
}: HomePageProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [totalIndexedItems, setTotalIndexedItems] = useState<number | null>(
    null
  );
  const [liveMatches, setLiveMatches] = useState<WasteItem[]>([]);
  const [liveSearching, setLiveSearching] = useState(false);

  useEffect(() => {
    let cancelled = false;
    searchWasteItemsApi({})
      .then((res) => {
        if (!cancelled) {
          setTotalIndexedItems(res.totalCount);
        }
      })
      .catch(() => {
        // Summary strip handles missing count cleanly
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const trimmed = heroQuery.trim();
    if (!trimmed) {
      setLiveMatches([]);
      setLiveSearching(false);
      return;
    }

    let cancelled = false;
    setLiveSearching(true);
    const timer = window.setTimeout(() => {
      searchWasteItemsApi({ q: trimmed })
        .then((res) => {
          if (!cancelled) {
            setLiveMatches(res.items.slice(0, 4));
          }
        })
        .catch(() => {
          if (!cancelled) {
            setLiveMatches([]);
          }
        })
        .finally(() => {
          if (!cancelled) {
            setLiveSearching(false);
          }
        });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [heroQuery]);

  const handleHeroSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    onNavigate('search', { searchQuery: heroQuery.trim() });
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {catalogError && (
        <div
          role="alert"
          className="mt-6 bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#991B1B]"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{catalogError}</span>
          </span>
          <button
            type="button"
            onClick={onRetryCatalog}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#FCA5A5] text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Hero Section: Warm White + Soft Mint 3D Stage + Live Search + 3D Dustbins & Leaves */}
      <section className="pt-6 sm:pt-10">
        <div className="relative overflow-hidden rounded-3xl surface-3d-hero border border-[#CFE0D5] p-6 sm:p-10 lg:p-12">
          <CornerLeafDetail position="top-left" tone="sage" />
          <CornerLeafDetail position="bottom-right" tone="mint" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Focal Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wide text-[#145337] mb-3">
                Ecocampus · Smart Waste Segregation Guide
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#1B241F] leading-[1.12]">
                Campus waste disposal routes, with uncertainty made visible.
              </h1>
              <p className="mt-4 text-base sm:text-[17px] text-[#37413D] leading-relaxed max-w-xl">
                Look up everyday campus items from our Firestore database to see bin routing, preparation steps, and whether each entry is unverified sample data or flagged for local verification.
              </p>

              {/* Prominent Waste Search Bar with Instant Live Dropdown */}
              <form
                onSubmit={handleHeroSubmit}
                className="mt-7 max-w-xl relative"
              >
                <label htmlFor="home-waste-search" className="sr-only">
                  Search for a waste item
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search
                      className="w-5 h-5 text-[#5A6661] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="home-waste-search"
                      type="search"
                      autoComplete="off"
                      value={heroQuery}
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() =>
                        window.setTimeout(() => setSearchFocused(false), 160)
                      }
                      onChange={(e) => {
                        setHeroQuery(e.target.value);
                        setSearchFocused(true);
                      }}
                      placeholder="Try Banana Peel, Plastic Bottle, Food Wrapper..."
                      className="w-full h-12 pl-11 pr-4 rounded-xl bg-[#F8FAF9] border border-[#CBD8D0] text-sm sm:text-base text-[#1C2220] placeholder:text-[#6C7B73] focus:outline-none focus:bg-white focus:border-[#15613D] focus:ring-2 focus:ring-[#15613D]/20 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-12 px-6 rounded-xl text-white text-sm font-semibold btn-3d-primary whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145337]"
                  >
                    Search Waste
                  </button>
                </div>

                {/* Instant Live Match Popover */}
                {searchFocused && heroQuery.trim().length > 0 && (
                  <div
                    role="listbox"
                    aria-label="Instant matching items"
                    className="absolute left-0 right-0 mt-2 z-30 rounded-xl bg-white border border-[#CBD8D0] shadow-lg overflow-hidden"
                  >
                    {liveSearching ? (
                      <div className="p-4 flex items-center gap-2 text-xs text-[#5A6661]">
                        <Loader2
                          className="w-4 h-4 animate-spin text-[#15613D]"
                          aria-hidden="true"
                        />
                        <span>Searching catalog...</span>
                      </div>
                    ) : liveMatches.length > 0 ? (
                      <div className="divide-y divide-[#EBF1ED]">
                        {liveMatches.map((item) => {
                          const cat = getCategoryMeta(item.category, categories);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseDown={() =>
                                onNavigate('search', { searchQuery: item.name })
                              }
                              className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-[#F4FBF6] transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <BinIllustration
                                  category={item.category}
                                  className="w-7 h-8 shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#1C2220] truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-[#5A6661] truncate">
                                    {cat.name} · {item.binType || cat.binLabel}
                                  </p>
                                </div>
                              </div>
                              <ConfidenceIndicator
                                level={item.confidenceLevel}
                                label={item.confidenceLabel}
                              />
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-4 flex items-center justify-between gap-3">
                        <p className="text-xs text-[#5A6661]">
                          No instant match for &ldquo;{heroQuery.trim()}&rdquo;
                        </p>
                        <button
                          type="button"
                          onMouseDown={() =>
                            onNavigate('suggest', {
                              suggestedName: heroQuery.trim(),
                            })
                          }
                          className="text-xs font-semibold text-[#15613D] hover:underline whitespace-nowrap cursor-pointer"
                        >
                          Suggest this item
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#5A6661]">
                  <span>Quick lookups:</span>
                  {SAMPLE_QUICK_SEARCHES.map((term, idx) => (
                    <span key={term} className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('search', { searchQuery: term })
                        }
                        className="font-semibold text-[#15613D] hover:underline cursor-pointer"
                      >
                        {term}
                      </button>
                      {idx < SAMPLE_QUICK_SEARCHES.length - 1 && (
                        <span aria-hidden="true" className="text-[#9DB0A5]">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </form>
            </div>

            {/* Right Visual Column: 3D-Styled Wet, Dry & Recyclable Dustbins + Leaves */}
            <div className="lg:col-span-6">
              <HeroBinsIllustration />
            </div>
          </div>

          {/* Clean Full-Width Operational Summary Strip */}
          <div className="relative z-10 mt-8 pt-6 border-t border-[#D7E8DC] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xl font-bold font-mono tabular-nums text-[#15613D]">
                {totalIndexedItems !== null ? totalIndexedItems : '—'}
              </p>
              <p className="text-xs font-medium text-[#5A6661] mt-0.5">
                Sample campus items indexed
              </p>
            </div>
            <div>
              <p className="text-xl font-bold font-mono tabular-nums text-[#15613D]">
                {catalogLoading && categories.length === 0
                  ? '—'
                  : categories.length}
              </p>
              <p className="text-xs font-medium text-[#5A6661] mt-0.5">
                Color-coded waste streams
              </p>
            </div>
            <div>
              <p className="text-xl font-bold font-mono tabular-nums text-[#15613D]">
                {catalogLoading ? '—' : bins.length}
              </p>
              <p className="text-xs font-medium text-[#5A6661] mt-0.5">
                Campus bin locations added
              </p>
            </div>
            <div>
              <p className="text-xl font-bold font-mono tabular-nums text-[#15613D]">
                100%
              </p>
              <p className="text-xs font-medium text-[#5A6661] mt-0.5">
                Confidence &amp; source labeled
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick-Access Navigation Grid (4 Cards) */}
      <section aria-labelledby="quick-access-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2
              id="quick-access-heading"
              className="text-2xl font-bold tracking-tight text-[#1C2220]"
            >
              Explore Ecocampus
            </h2>
            <p className="text-sm text-[#5A6661] mt-1">
              Find disposal instructions, browse category standards, check or add campus bin locations, or report unclear waste items.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="group relative overflow-hidden text-left card-3d-interactive border border-[#D4E2D8] hover:border-[#145337] rounded-2xl p-6 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145337]"
          >
            <CornerLeafDetail position="bottom-right" tone="mint" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1D6D49] to-[#145337] text-white icon-3d-badge flex items-center justify-center">
                  <Search className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-mono tabular-nums text-[#748E7E]">
                  01
                </span>
              </div>
              <h3 className="text-lg font-semibold text-[#1B241F]">
                Search Waste
              </h3>
              <p className="mt-2 text-sm text-[#596960] leading-relaxed">
                Look up items like banana peel, plastic bottle, or food wrapper with bin types and confidence labels.
              </p>
            </div>
            <span className="relative z-10 mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#145337]">
              Open search
              <ArrowRight
                className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className="group relative overflow-hidden text-left card-3d-interactive border border-[#D4E2D8] hover:border-[#145337] rounded-2xl p-6 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145337]"
          >
            <CornerLeafDetail position="bottom-right" tone="mint" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#E9F6EE] to-[#D4ECDC] border border-[#BEDEC9] text-[#145337] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_8px_-2px_rgba(20,83,55,0.12)] flex items-center justify-center">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-mono tabular-nums text-[#748E7E]">
                  02
                </span>
              </div>
              <h3 className="text-lg font-semibold text-[#1B241F]">
                Item Guide
              </h3>
              <p className="mt-2 text-sm text-[#596960] leading-relaxed">
                Explore waste streams with Do/Don&apos;t sorting rules, special handling notes, and category items.
              </p>
            </div>
            <span className="relative z-10 mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#145337]">
              Browse handbook
              <ArrowRight
                className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('bins')}
            className="group relative overflow-hidden text-left card-3d-interactive border border-[#D4E2D8] hover:border-[#145337] rounded-2xl p-6 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145337]"
          >
            <CornerLeafDetail position="bottom-right" tone="mint" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#E9F6EE] to-[#D4ECDC] border border-[#BEDEC9] text-[#145337] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_8px_-2px_rgba(20,83,55,0.12)] flex items-center justify-center">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-mono tabular-nums text-[#748E7E]">
                  03
                </span>
              </div>
              <h3 className="text-lg font-semibold text-[#1B241F]">
                Bin Locations
              </h3>
              <p className="mt-2 text-sm text-[#596960] leading-relaxed">
                View real campus bin stations stored in Firestore or add actual campus bin locations and accepted streams.
              </p>
            </div>
            <span className="relative z-10 mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#145337]">
              Open bin directory
              <ArrowRight
                className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('suggest')}
            className="group relative overflow-hidden text-left card-3d-interactive border border-[#D4E2D8] hover:border-[#145337] rounded-2xl p-6 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145337]"
          >
            <CornerLeafDetail position="bottom-right" tone="mint" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#E9F6EE] to-[#D4ECDC] border border-[#BEDEC9] text-[#145337] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_8px_-2px_rgba(20,83,55,0.12)] flex items-center justify-center">
                  <MessageSquarePlus className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-mono tabular-nums text-[#748E7E]">
                  04
                </span>
              </div>
              <h3 className="text-lg font-semibold text-[#1B241F]">
                Suggest an Item
              </h3>
              <p className="mt-2 text-sm text-[#596960] leading-relaxed">
                Flag confusing packaging or missing canteen items and save them persistently for volunteer review.
              </p>
            </div>
            <span className="relative z-10 mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#145337]">
              Submit suggestion
              <ArrowRight
                className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </section>

      {/* Two-column editorial block: Uncertainty Legend + Simple Multi-Turn AI Chatbox */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 relative overflow-hidden bg-gradient-to-br from-[#EAF6EE] via-[#F2FAF5] to-[#FAFDFB] border border-[#CBE2D2] rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_24px_-10px_rgba(20,83,55,0.09)]">
          <CornerLeafDetail position="top-right" tone="mint" />
          <div className="relative z-10">
            <h2 className="text-xl font-bold text-[#1B241F]">
              Why we make uncertainty visible
            </h2>
            <p className="mt-2 text-sm text-[#38463E] leading-relaxed">
              Contamination often happens when guides pretend every wrapper or cup has a single universal answer. Every entry in Ecocampus pairs a disposal instruction with an explicit confidence indicator.
            </p>
          </div>

          <div className="relative z-10 mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-[#CBE2D2]">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B4616]">
                <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Sample data – not yet verified</span>
              </div>
              <p className="text-xs text-[#38463E] leading-relaxed">
                Starter prototype guidance for everyday items like banana peels or clean cans, still awaiting campus confirmation.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Needs verification</span>
              </div>
              <p className="text-xs text-[#38463E] leading-relaxed">
                Mixed or coated items like food wrappers, coffee cups, or greasy boxes whose route depends on campus vendor rules.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#145337]">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Campus bin locations</span>
              </div>
              <p className="text-xs text-[#38463E] leading-relaxed">
                Only real bin stations added to the database appear here; no placeholder locations are invented.
              </p>
            </div>
          </div>
        </div>

        {/* Simple AI Assistant Chatbox */}
        <div className="lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#1C2722] via-[#1B241F] to-[#132B20] text-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_30px_-10px_rgba(14,61,39,0.28)]">
          <CornerLeafDetail position="bottom-right" tone="light" />
          <div className="relative z-10 h-full">
            <WasteAssistantChatPanel
              categories={categories}
              geminiConfigured={geminiConfigured}
              onNavigate={onNavigate}
              variant="inline"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
