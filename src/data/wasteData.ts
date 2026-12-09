import type {
  AssistantChatMessage,
  AssistantResponse,
  CampusBin,
  ConfidenceLevel,
  HealthStatus,
  SuggestedItem,
  WasteCategoryId,
  WasteCategoryMeta,
  WasteItem,
  WasteSearchResponse,
} from '../types/waste';

export type {
  AssistantChatMessage,
  AssistantResponse,
  CampusBin,
  ConfidenceLevel,
  HealthStatus,
  SuggestedItem,
  WasteCategoryId,
  WasteCategoryMeta,
  WasteItem,
  WasteSearchResponse,
};

export const CATEGORY_LABELS: Record<
  WasteCategoryId,
  Pick<WasteCategoryMeta, 'id' | 'name' | 'shortLabel' | 'binLabel'>
> = {
  'wet-waste': {
    id: 'wet-waste',
    name: 'Wet / Organic Waste',
    shortLabel: 'Wet / Organic Waste',
    binLabel: 'Green Compost / Wet Bin',
  },
  'dry-recyclable': {
    id: 'dry-recyclable',
    name: 'Dry Recyclable',
    shortLabel: 'Dry Recyclable',
    binLabel: 'Charcoal / Blue Dry Bin',
  },
  'general-landfill': {
    id: 'general-landfill',
    name: 'General / Landfill',
    shortLabel: 'General / Landfill',
    binLabel: 'Charcoal Landfill Bin',
  },
  'e-waste-hazardous': {
    id: 'e-waste-hazardous',
    name: 'E-Waste & Special',
    shortLabel: 'E-Waste & Special',
    binLabel: 'Designated Collection Box',
  },
};

export function getCategoryMeta(
  categoryId: WasteCategoryId,
  categories?: WasteCategoryMeta[]
): WasteCategoryMeta {
  const matched = categories?.find((c) => c.id === categoryId);
  if (matched) return matched;

  const fallback = CATEGORY_LABELS[categoryId] ?? CATEGORY_LABELS['wet-waste'];
  return {
    ...fallback,
    description: '',
    handlingSummary: '',
    acceptedExamples: [],
    avoidExamples: [],
  };
}
