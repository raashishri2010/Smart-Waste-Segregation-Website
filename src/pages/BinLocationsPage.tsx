import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Layers,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { CornerLeafDetail } from '../components/BotanicalBackdrop';
import {
  CategoryIcon,
  getCategoryTextTone,
} from '../components/CategoryVisual';
import {
  CampusBin,
  WasteCategoryId,
  WasteCategoryMeta,
  getCategoryMeta,
} from '../data/wasteData';
import { fetchBinsApi } from '../lib/api';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';

interface BinLocationsPageProps {
  initialCategoryFilter?: WasteCategoryId | 'all';
  categories: WasteCategoryMeta[];
  adminEmail: string | null;
  onSignInAdmin: () => Promise<void>;
  onSignOutAdmin: () => Promise<void>;
  onCreateBin: (input: {
    bin_name: string;
    bin_type: string;
    building_name: string;
    floor: string;
    exact_location: string;
    description: string;
    accepted_categories: WasteCategoryId[];
  }) => Promise<CampusBin>;
  onDeleteBin: (id: string) => Promise<void>;
  onBinsSynced?: (bins: CampusBin[]) => void;
}

const BIN_TYPE_PRESETS = [
  'Green Compost / Wet Bin',
  'Charcoal / Blue Dry Bin',
  'Charcoal Landfill Bin',
  'Designated E-Waste Box',
  'Multi-Stream Sorting Station',
];

const VALID_CATEGORIES = new Set<WasteCategoryId>([
  'wet-waste',
  'dry-recyclable',
  'general-landfill',
  'e-waste-hazardous',
]);

function inferCategoriesFromType(binType: string): WasteCategoryId[] {
  const normalized = binType.toLowerCase();
  const inferred: WasteCategoryId[] = [];

  if (
    normalized.includes('wet') ||
    normalized.includes('organic') ||
    normalized.includes('compost') ||
    normalized.includes('green') ||
    normalized.includes('food')
  ) {
    inferred.push('wet-waste');
  }
  if (
    normalized.includes('dry') ||
    normalized.includes('recycl') ||
    normalized.includes('blue') ||
    normalized.includes('paper') ||
    normalized.includes('plastic') ||
    normalized.includes('metal')
  ) {
    inferred.push('dry-recyclable');
  }
  if (
    normalized.includes('landfill') ||
    normalized.includes('general') ||
    normalized.includes('charcoal') ||
    normalized.includes('residual') ||
    normalized.includes('mixed')
  ) {
    inferred.push('general-landfill');
  }
  if (
    normalized.includes('e-waste') ||
    normalized.includes('ewaste') ||
    normalized.includes('battery') ||
    normalized.includes('hazard') ||
    normalized.includes('electronic')
  ) {
    inferred.push('e-waste-hazardous');
  }

  return inferred.length > 0 ? inferred : ['general-landfill'];
}

function mapSnapshotBinDoc(
  id: string,
  data: Record<string, unknown>
): CampusBin | null {
  const binName = String(data.bin_name ?? '').trim();
  if (!binName || data.isSampleLocation === true) {
    return null;
  }
  const binType = String(data.bin_type ?? '').trim() || 'Campus Waste Bin';
  const rawCategories = Array.isArray(data.accepted_categories)
    ? (data.accepted_categories.filter((c) =>
        VALID_CATEGORIES.has(c as WasteCategoryId)
      ) as WasteCategoryId[])
    : [];

  return {
    id,
    bin_name: binName,
    bin_type: binType,
    building_name: String(data.building_name ?? '').trim(),
    floor: String(data.floor ?? '').trim(),
    exact_location: String(data.exact_location ?? '').trim(),
    description: String(data.description ?? '').trim(),
    accepted_categories:
      rawCategories.length > 0 ? rawCategories : inferCategoriesFromType(binType),
  };
}

export function BinLocationsPage({
  initialCategoryFilter = 'all',
  categories,
  adminEmail,
  onSignInAdmin,
  onSignOutAdmin,
  onCreateBin,
  onDeleteBin,
  onBinsSynced,
}: BinLocationsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<WasteCategoryId | 'all'>(
    initialCategoryFilter
  );
  const [allBins, setAllBins] = useState<CampusBin[]>([]);
  const [loadingBins, setLoadingBins] = useState(true);
  const [binsError, setBinsError] = useState<string | null>(null);

  // Add Bin Location form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [binName, setBinName] = useState('');
  const [binType, setBinType] = useState(BIN_TYPE_PRESETS[0]);
  const [buildingName, setBuildingName] = useState('');
  const [floor, setFloor] = useState('');
  const [exactLocation, setExactLocation] = useState('');
  const [description, setDescription] = useState('');
  const [acceptedCategories, setAcceptedCategories] = useState<
    WasteCategoryId[]
  >(['wet-waste']);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    setCategoryFilter(initialCategoryFilter);
  }, [initialCategoryFilter]);

  const reloadViaApi = useCallback(async () => {
    setLoadingBins(true);
    setBinsError(null);
    try {
      const res = await fetchBinsApi();
      setAllBins(res.bins);
      onBinsSynced?.(res.bins);
    } catch (error) {
      setBinsError(
        error instanceof Error
          ? error.message
          : 'Unable to load bin locations from database.'
      );
    } finally {
      setLoadingBins(false);
    }
  }, [onBinsSynced]);

  // Real-time Firestore listener so bin_locations updates dynamically when added via UI or Firebase Console
  useEffect(() => {
    setLoadingBins(true);
    setBinsError(null);

    const binsQuery = query(
      collection(db, 'bin_locations'),
      where('bin_name', '>=', ''),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      binsQuery,
      (snapshot) => {
        const docs = snapshot.docs
          .map((d) => mapSnapshotBinDoc(d.id, d.data() as Record<string, unknown>))
          .filter((bin): bin is CampusBin => bin !== null);

        setAllBins(docs);
        onBinsSynced?.(docs);
        setBinsError(null);
        setLoadingBins(false);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'bin_locations');
        } catch {
          void reloadViaApi();
        }
      }
    );

    return () => unsubscribe();
  }, [onBinsSynced, reloadViaApi]);

  const filteredBins = useMemo(() => {
    const rawQuery = searchQuery.trim().toLowerCase();
    return allBins.filter((bin) => {
      if (
        categoryFilter !== 'all' &&
        !bin.accepted_categories.includes(categoryFilter)
      ) {
        return false;
      }
      if (!rawQuery) return true;
      return (
        bin.bin_name.toLowerCase().includes(rawQuery) ||
        bin.bin_type.toLowerCase().includes(rawQuery) ||
        bin.building_name.toLowerCase().includes(rawQuery) ||
        bin.floor.toLowerCase().includes(rawQuery) ||
        bin.exact_location.toLowerCase().includes(rawQuery) ||
        bin.description.toLowerCase().includes(rawQuery)
      );
    });
  }, [allBins, searchQuery, categoryFilter]);

  const toggleCategory = (catId: WasteCategoryId) => {
    setAcceptedCategories((prev) =>
      prev.includes(catId)
        ? prev.filter((item) => item !== catId)
        : [...prev, catId]
    );
  };

  const handleAdminAuth = async () => {
    setFormError('');
    setAuthLoading(true);
    try {
      if (adminEmail) {
        await onSignOutAdmin();
      } else {
        await onSignInAdmin();
      }
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Google sign-in failed. Please try again.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAddSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (binName.trim().length < 2) {
      setFormError('Please enter a bin name (at least 2 characters).');
      return;
    }
    if (binType.trim().length < 2) {
      setFormError('Please specify the bin type.');
      return;
    }
    if (buildingName.trim().length < 2) {
      setFormError('Please enter the building name (at least 2 characters).');
      return;
    }
    if (floor.trim().length < 1) {
      setFormError('Please enter the floor.');
      return;
    }
    if (exactLocation.trim().length < 2) {
      setFormError('Please enter the exact location.');
      return;
    }
    if (acceptedCategories.length === 0) {
      setFormError('Select at least one accepted waste category.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateBin({
        bin_name: binName.trim(),
        bin_type: binType.trim(),
        building_name: buildingName.trim(),
        floor: floor.trim(),
        exact_location: exactLocation.trim(),
        description: description.trim(),
        accepted_categories: acceptedCategories,
      });
      setFormSuccess(
        `Saved bin location "${created.bin_name}" to Cloud Firestore.`
      );
      setBinName('');
      setBuildingName('');
      setFloor('');
      setExactLocation('');
      setDescription('');
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Unable to save campus bin location.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBinsError(null);
    setDeletingId(id);
    try {
      await onDeleteBin(id);
    } catch (error) {
      setBinsError(
        error instanceof Error
          ? error.message
          : 'Unable to delete bin location.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="pt-8 sm:pt-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D5E0D9]">
        <div>
          <p className="text-xs font-semibold text-[#15613D] mb-1.5">
            Campus Bin Directory
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1A221E]">
            Bin Locations
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#38443E] max-w-2xl">
            View live campus bin records from Cloud Firestore with bin type, building, floor, and exact location details.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="self-start md:self-auto px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold btn-3d-primary inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showAddForm ? 'Hide Add Bin Form' : 'Add Bin Location'}</span>
        </button>
      </div>

      {/* Collapsible Easy Add Real Campus Bin Location Form */}
      {showAddForm && (
        <section
          aria-label="Add actual campus bin location"
          className="relative overflow-hidden surface-3d border border-[#C3D4C9] rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <CornerLeafDetail position="top-right" tone="mint" />
          <div className="relative z-10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EBF1ED]">
              <div>
                <h2 className="text-lg font-bold text-[#1A221E]">
                  Add Actual Campus Bin Location
                </h2>
                <p className="text-xs text-[#4B5751] mt-0.5">
                  Records saved here persist in Cloud Firestore and appear automatically.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                {adminEmail && (
                  <span className="text-[#4B5751]">
                    Signed in as{' '}
                    <strong className="text-[#1A221E]">{adminEmail}</strong>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void handleAdminAuth()}
                  disabled={authLoading}
                  className="px-3.5 py-2 rounded-lg border border-[#C3D4C9] bg-white font-semibold text-[#15613D] hover:border-[#15613D] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {adminEmail ? (
                    <>
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sign out</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sign in as Campus Admin</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {!adminEmail ? (
              <div className="rounded-xl bg-[#F4FBF6] border border-[#CBE2D2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#1A221E]">
                    Campus admin sign-in required to add bin locations
                  </p>
                  <p className="text-xs text-[#4B5751]">
                    Sign in with your authorized Google account so official campus bin locations stay protected.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleAdminAuth()}
                  disabled={authLoading}
                  className="px-4 py-2.5 rounded-xl bg-[#15613D] text-white text-xs font-semibold hover:bg-[#0F482D] inline-flex items-center gap-2 shrink-0 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{authLoading ? 'Signing in...' : 'Sign in with Google'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleAddSubmit} className="space-y-4">
                {formSuccess && (
                  <div
                    role="status"
                    className="rounded-xl bg-[#EAF3EC] border border-[#9AB8A6] p-3.5 flex items-center gap-2 text-xs sm:text-sm text-[#145337] font-semibold"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 flex items-center gap-2 text-xs sm:text-sm text-[#991B1B]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="bin-name-input"
                      className="block text-xs font-semibold text-[#1A221E] mb-1"
                    >
                      Bin Name (required)
                    </label>
                    <input
                      id="bin-name-input"
                      type="text"
                      maxLength={120}
                      value={binName}
                      onChange={(e) => setBinName(e.target.value)}
                      placeholder="e.g. Library Entrance Green Bin"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#C3D4C9] text-sm text-[#1A221E] focus:outline-none focus:border-[#15613D]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bin-type-input"
                      className="block text-xs font-semibold text-[#1A221E] mb-1"
                    >
                      Bin Type (required)
                    </label>
                    <input
                      id="bin-type-input"
                      type="text"
                      list="bin-type-presets"
                      maxLength={100}
                      value={binType}
                      onChange={(e) => setBinType(e.target.value)}
                      placeholder="e.g. Green Compost / Wet Bin"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#C3D4C9] text-sm text-[#1A221E] focus:outline-none focus:border-[#15613D]"
                    />
                    <datalist id="bin-type-presets">
                      {BIN_TYPE_PRESETS.map((preset) => (
                        <option key={preset} value={preset} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label
                      htmlFor="bin-building-input"
                      className="block text-xs font-semibold text-[#1A221E] mb-1"
                    >
                      Building Name (required)
                    </label>
                    <input
                      id="bin-building-input"
                      type="text"
                      maxLength={120}
                      value={buildingName}
                      onChange={(e) => setBuildingName(e.target.value)}
                      placeholder="e.g. Academic Block A"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#C3D4C9] text-sm text-[#1A221E] focus:outline-none focus:border-[#15613D]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bin-floor-input"
                      className="block text-xs font-semibold text-[#1A221E] mb-1"
                    >
                      Floor (required)
                    </label>
                    <input
                      id="bin-floor-input"
                      type="text"
                      maxLength={60}
                      value={floor}
                      onChange={(e) => setFloor(e.target.value)}
                      placeholder="e.g. Ground Floor"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#C3D4C9] text-sm text-[#1A221E] focus:outline-none focus:border-[#15613D]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bin-exact-location-input"
                      className="block text-xs font-semibold text-[#1A221E] mb-1"
                    >
                      Exact Location (required)
                    </label>
                    <input
                      id="bin-exact-location-input"
                      type="text"
                      maxLength={200}
                      value={exactLocation}
                      onChange={(e) => setExactLocation(e.target.value)}
                      placeholder="e.g. Beside the main elevator and water cooler"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#C3D4C9] text-sm text-[#1A221E] focus:outline-none focus:border-[#15613D]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bin-description-input"
                      className="block text-xs font-semibold text-[#1A221E] mb-1"
                    >
                      Description (optional)
                    </label>
                    <input
                      id="bin-description-input"
                      type="text"
                      maxLength={400}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="e.g. Accessible during campus hours 8 AM – 8 PM"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#C3D4C9] text-sm text-[#1A221E] focus:outline-none focus:border-[#15613D]"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#1A221E] mb-2">
                    Accepted Waste Categories (select at least one)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const checked = acceptedCategories.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(cat.id)}
                          aria-pressed={checked}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#15613D] border-[#15613D] text-white'
                              : 'bg-white border-[#C3D4C9] text-[#38443E] hover:border-[#15613D]'
                          }`}
                        >
                          <CategoryIcon category={cat.id} className="w-3.5 h-3.5" />
                          <span>{cat.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold btn-3d-primary disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
                  >
                    {submitting && (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    )}
                    <span>{submitting ? 'Saving...' : 'Save Bin Location'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#C3D4C9] bg-white text-xs font-semibold text-[#38443E] hover:border-[#15613D] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      )}

      {binsError && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#991B1B]"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{binsError}</span>
          </span>
          <button
            type="button"
            onClick={() => void reloadViaApi()}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#FCA5A5] text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Search & Category Filter Controls */}
      <section aria-label="Filter campus bins" className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search
              className="w-4 h-4 text-[#5B6962] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="bin-search-input" className="sr-only">
              Search bin name, bin type, building, floor, or exact location
            </label>
            <input
              id="bin-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by bin name, bin type, building, floor, or location..."
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-white border border-[#C3D4C9] text-sm text-[#1A221E] placeholder:text-[#6C7B73] focus:outline-none focus:border-[#15613D] focus:ring-2 focus:ring-[#15613D]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear bin search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6962] hover:text-[#1A221E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <p className="text-xs font-medium text-[#4B5751] tabular-nums">
            {loadingBins
              ? 'Loading bin locations...'
              : `${filteredBins.length} of ${allBins.length} campus bin location${
                  allBins.length === 1 ? '' : 's'
                }`}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter bins by accepted waste category"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EAF3EC] rounded-xl w-fit max-w-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={categoryFilter === 'all'}
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-white text-[#1A221E] shadow-xs'
                : 'text-[#38443E] hover:text-[#1A221E]'
            }`}
          >
            All Stations
          </button>
          {categories.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#15613D] shadow-xs'
                    : 'text-[#38443E] hover:text-[#1A221E]'
                }`}
              >
                Accepts {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bin Locations Content: Loading / True Empty State / Filter Empty State / Added Locations Grid */}
      <section aria-label="Campus bin locations list" className="space-y-4">
        {loadingBins ? (
          <div className="surface-3d border border-[#D4E2D8] rounded-2xl p-12 flex items-center justify-center gap-2.5 text-sm text-[#4B5751]">
            <Loader2
              className="w-5 h-5 animate-spin text-[#15613D]"
              aria-hidden="true"
            />
            <span>Loading bin locations from Cloud Firestore...</span>
          </div>
        ) : allBins.length === 0 ? (
          <div className="relative overflow-hidden surface-3d border border-[#D4E2D8] rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4">
            <CornerLeafDetail position="top-left" tone="sage" />
            <CornerLeafDetail position="bottom-right" tone="mint" />
            <div className="relative z-10 w-12 h-12 rounded-xl bg-gradient-to-br from-[#E9F6EE] to-[#D4ECDC] border border-[#BEDEC9] text-[#145337] icon-3d-badge flex items-center justify-center mx-auto">
              <MapPin className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="relative z-10 space-y-2">
              <h2 className="text-xl font-bold text-[#1A221E]">
                No bin locations added yet.
              </h2>
              <p className="text-sm text-[#4B5751] leading-relaxed max-w-lg mx-auto">
                Actual campus bin records have not been added to the Firestore database yet. No fake or placeholder campus locations are shown.
              </p>
            </div>
            <div className="relative z-10 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold btn-3d-primary inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Actual Campus Bin Location</span>
              </button>
            </div>
          </div>
        ) : filteredBins.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBins.map((bin) => (
              <article
                key={bin.id}
                className="card-3d-interactive border border-[#D4E2D8] hover:border-[#8AB299] rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#EBF1ED]">
                    <span className="text-xs font-semibold text-[#15613D]">
                      {bin.bin_type}
                    </span>
                    {adminEmail && (
                      <button
                        type="button"
                        disabled={deletingId === bin.id}
                        onClick={() => void handleDelete(bin.id)}
                        aria-label={`Remove ${bin.bin_name}`}
                        className="p-1 rounded-lg text-[#5B6962] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/50 cursor-pointer"
                      >
                        {deletingId === bin.id ? (
                          <Loader2
                            className="w-4 h-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>

                  <h2 className="mt-3.5 text-lg font-bold text-[#1A221E]">
                    {bin.bin_name}
                  </h2>

                  <div className="mt-3 space-y-2 text-sm text-[#38443E]">
                    <p className="flex items-start gap-2">
                      <Building2
                        className="w-4 h-4 text-[#15613D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[#1A221E]">
                          Building:
                        </strong>{' '}
                        {bin.building_name || 'Not specified'}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Layers
                        className="w-4 h-4 text-[#15613D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[#1A221E]">
                          Floor:
                        </strong>{' '}
                        {bin.floor || 'Not specified'}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin
                        className="w-4 h-4 text-[#15613D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-[#1A221E]">
                          Exact location:
                        </strong>{' '}
                        {bin.exact_location || 'Not specified'}
                      </span>
                    </p>
                  </div>

                  {bin.description && (
                    <p className="mt-3 text-xs text-[#4B5751] leading-relaxed">
                      {bin.description}
                    </p>
                  )}

                  <div className="mt-4 pt-3 border-t border-[#EBF1ED] space-y-1.5">
                    <p className="text-xs font-semibold text-[#1A221E]">
                      Accepted categories:
                    </p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                      {bin.accepted_categories.map((catId) => {
                        const meta = getCategoryMeta(catId, categories);
                        return (
                          <span
                            key={catId}
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${getCategoryTextTone(
                              catId
                            )}`}
                          >
                            <CategoryIcon
                              category={catId}
                              className="w-3.5 h-3.5"
                            />
                            <span>{meta.shortLabel}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#D5E0D9] rounded-xl p-8 text-center">
            <p className="text-base font-bold text-[#1A221E]">
              No bin locations match your filter
            </p>
            <p className="mt-1 text-sm text-[#4B5751]">
              Try clearing your search query or selecting All Stations.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#1B4D3E] text-white text-xs font-semibold hover:bg-[#13382C] cursor-pointer"
            >
              Reset bin filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
