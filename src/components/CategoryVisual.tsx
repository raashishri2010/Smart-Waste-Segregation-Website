import {
  AlertTriangle,
  BatteryCharging,
  HelpCircle,
  Leaf,
  MapPin,
  Recycle,
  Trash2,
} from 'lucide-react';
import {
  CampusBin,
  ConfidenceLevel,
  WasteCategoryId,
  WasteCategoryMeta,
  WasteItem,
  getCategoryMeta,
} from '../data/wasteData';
import { CornerLeafDetail } from './BotanicalBackdrop';

export function CategoryIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: WasteCategoryId;
  className?: string;
}) {
  switch (category) {
    case 'wet-waste':
      return <Leaf className={className} aria-hidden="true" />;
    case 'dry-recyclable':
      return <Recycle className={className} aria-hidden="true" />;
    case 'general-landfill':
      return <Trash2 className={className} aria-hidden="true" />;
    case 'e-waste-hazardous':
      return <BatteryCharging className={className} aria-hidden="true" />;
  }
}

export function CategoryIconBadge({
  category,
  size = 'md',
}: {
  category: WasteCategoryId;
  size?: 'sm' | 'md';
}) {
  const tone = {
    'wet-waste':
      'bg-gradient-to-br from-[#237B52] to-[#145337] text-white border-[#1E6F4A]',
    'dry-recyclable':
      'bg-gradient-to-br from-[#2E6E8E] to-[#1B4A62] text-white border-[#275F7B]',
    'general-landfill':
      'bg-gradient-to-br from-[#47544D] to-[#2B342F] text-white border-[#3B4740]',
    'e-waste-hazardous':
      'bg-gradient-to-br from-[#B55423] to-[#843813] text-white border-[#9B451B]',
  }[category];

  const dims = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-9 h-9 rounded-xl';
  const iconDims = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 border icon-3d-badge ${dims} ${tone}`}
    >
      <CategoryIcon category={category} className={iconDims} />
    </span>
  );
}

export function BinIllustration({
  category,
  className = 'w-14 h-16',
}: {
  category: WasteCategoryId;
  className?: string;
}) {
  const palette = {
    'wet-waste': {
      dark: '#0E3122',
      mid: '#145337',
      highlight: '#358861',
      lidDark: '#0D2C1E',
      lidLight: '#2E7C57',
      trim: '#B7E2C5',
      label: 'WET',
    },
    'dry-recyclable': {
      dark: '#102D3C',
      mid: '#1E4E68',
      highlight: '#3981A4',
      lidDark: '#102B3A',
      lidLight: '#337496',
      trim: '#C2E4F7',
      label: 'DRY',
    },
    'general-landfill': {
      dark: '#181F1C',
      mid: '#2E3833',
      highlight: '#52615A',
      lidDark: '#161C19',
      lidLight: '#46544D',
      trim: '#D1DCD6',
      label: 'GEN',
    },
    'e-waste-hazardous': {
      dark: '#572109',
      mid: '#8C3B14',
      highlight: '#C25D2B',
      lidDark: '#4D1D08',
      lidLight: '#B15123',
      trim: '#FCDCC2',
      label: 'E-W',
    },
  }[category];

  const gradId = `bin-grad-${category}`;
  const lidGradId = `bin-lid-${category}`;

  return (
    <svg
      viewBox="0 0 64 74"
      fill="none"
      className={`${className} drop-shadow-[0_6px_8px_rgba(20,83,55,0.16)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={palette.dark} />
          <stop offset="28%" stopColor={palette.highlight} />
          <stop offset="68%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.dark} />
        </linearGradient>
        <linearGradient id={lidGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.lidLight} />
          <stop offset="100%" stopColor={palette.lidDark} />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="70" rx="22" ry="3.4" fill="#14241C" fillOpacity="0.2" />
      <path
        d="M11 16C11 11.2 14.5 8.5 18.5 8.5H45.5C49.5 8.5 53 11.2 53 16V20H11V16Z"
        fill={`url(#${lidGradId})`}
      />
      <rect
        x="23.5"
        y="4.5"
        width="17"
        height="4.8"
        rx="2.4"
        fill={palette.highlight}
        stroke={palette.trim}
        strokeOpacity="0.45"
        strokeWidth="0.8"
      />
      <path
        d="M13 20H51L48 65C47.85 67.2 46.02 69 43.81 69H20.19C17.98 69 16.15 67.2 16 65L13 20Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M18.5 22H23.5L24.5 66H20L18.5 22Z"
        fill="#FFFFFF"
        fillOpacity="0.18"
      />
      <rect
        x="9.5"
        y="18.5"
        width="45"
        height="3.6"
        rx="1.8"
        fill={palette.trim}
        fillOpacity="0.92"
      />
      <rect
        x="22"
        y="27"
        width="20"
        height="4.5"
        rx="2.25"
        fill="#0D1511"
        fillOpacity="0.72"
      />
      <rect
        x="19"
        y="37"
        width="26"
        height="20"
        rx="4"
        fill="#FFFFFF"
        fillOpacity="0.14"
        stroke={palette.trim}
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />
      <text
        x="32"
        y="50.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {palette.label}
      </text>
    </svg>
  );
}

export function getCategoryTextTone(category: WasteCategoryId): string {
  switch (category) {
    case 'wet-waste':
      return 'text-[#15613D]';
    case 'dry-recyclable':
      return 'text-[#1E4E68]';
    case 'general-landfill':
      return 'text-[#38443E]';
    case 'e-waste-hazardous':
      return 'text-[#8C3B14]';
  }
}

export function getCategorySurfaceTone(category: WasteCategoryId): string {
  switch (category) {
    case 'wet-waste':
      return 'bg-[#EAF3EC] text-[#15613D]';
    case 'dry-recyclable':
      return 'bg-[#E9F1F5] text-[#1E4E68]';
    case 'general-landfill':
      return 'bg-[#EEF1EF] text-[#38443E]';
    case 'e-waste-hazardous':
      return 'bg-[#F8EFEA] text-[#8C3B14]';
  }
}

export function ConfidenceIndicator({
  level,
  label,
}: {
  level: ConfidenceLevel;
  label: string;
}) {
  if (level === 'needs-verification') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B4616]">
      <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function getMatchingBinsForCategory(
  category: WasteCategoryId,
  bins: CampusBin[]
) {
  return bins.filter((bin) => bin.accepted_categories.includes(category));
}

export function WasteItemCard({
  item,
  categories,
  bins,
  showUncertaintyDetail = true,
  onSelectCategory,
  onViewBinLocations,
}: {
  item: WasteItem;
  categories?: WasteCategoryMeta[];
  bins: CampusBin[];
  showUncertaintyDetail?: boolean;
  onSelectCategory?: (category: WasteCategoryId) => void;
  onViewBinLocations?: (category: WasteCategoryId) => void;
}) {
  const categoryMeta = getCategoryMeta(item.category, categories);
  const matchingBins = getMatchingBinsForCategory(item.category, bins);
  const binLabel = item.binType || categoryMeta.binLabel;

  return (
    <article className="relative overflow-hidden card-3d-interactive animate-card-enter border border-[#CCE0D3] rounded-2xl p-6 flex flex-col justify-between hover:border-[#145337]">
      <CornerLeafDetail position="bottom-right" tone="mint" />
      <div className="relative z-10">
        {/* Top Metadata Row (Zero-pill, hairline divider) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#EBF2ED]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#4B5751]">
            <CategoryIconBadge category={item.category} size="sm" />
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${getCategoryTextTone(
                item.category
              )}`}
            >
              {onSelectCategory ? (
                <button
                  type="button"
                  onClick={() => onSelectCategory(item.category)}
                  className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145337] rounded cursor-pointer"
                >
                  {categoryMeta.name}
                </button>
              ) : (
                <span>{categoryMeta.name}</span>
              )}
            </span>
            <span aria-hidden="true" className="text-[#9DB0A5]">
              ·
            </span>
            <span>{binLabel}</span>
          </div>

          <ConfidenceIndicator
            level={item.confidenceLevel}
            label={item.confidenceLabel}
          />
        </div>

        {/* Item Title + Disposal Instructions + 3D Bin Illustration */}
        <div className="mt-4 flex items-start justify-between gap-5">
          <div className="space-y-2.5 flex-1">
            <h3 className="text-xl font-bold tracking-tight text-[#1A221E]">
              {item.name}
            </h3>

            <p className="text-sm leading-relaxed text-[#26312C]">
              <span className="font-semibold text-[#1A221E]">What to do: </span>
              {item.disposalInstructions}
            </p>
            <p className="text-sm leading-relaxed text-[#4B5751]">
              <span className="font-semibold text-[#38443E]">
                Special handling:{' '}
              </span>
              {item.specialHandlingNotes}
            </p>
          </div>

          <BinIllustration
            category={item.category}
            className="w-14 h-16 shrink-0 hidden sm:block"
          />
        </div>

        {/* Hairline-separated Campus Bin Locations */}
        <div className="mt-5 pt-4 border-t border-[#EBF1ED] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15613D]">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Campus bin locations</span>
            </span>
            {onViewBinLocations && (
              <button
                type="button"
                onClick={() => onViewBinLocations(item.category)}
                className="text-xs font-semibold text-[#15613D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Bin Locations
              </button>
            )}
          </div>
          <p className="text-xs text-[#38443E] leading-relaxed">
            {matchingBins.length > 0
              ? matchingBins
                  .slice(0, 3)
                  .map(
                    (bin) =>
                      `${bin.bin_name} (${bin.building_name}, ${bin.floor} — ${bin.exact_location})`
                  )
                  .join(' · ')
              : 'No bin locations added yet.'}
          </p>
        </div>
      </div>

      {/* Footer Source & Uncertainty Explanation */}
      <div className="relative z-10 mt-4 pt-3.5 border-t border-[#EBF2ED] space-y-1">
        <p className="text-xs font-medium text-[#38443E]">
          {item.sourceNote}
        </p>
        {showUncertaintyDetail && (
          <p className="text-xs text-[#5B6962] leading-relaxed">
            {item.uncertaintyReason}
          </p>
        )}
      </div>
    </article>
  );
}
