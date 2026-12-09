export type WasteCategoryId =
  | 'wet-waste'
  | 'dry-recyclable'
  | 'general-landfill'
  | 'e-waste-hazardous';

export type ConfidenceLevel = 'sample-unverified' | 'needs-verification';

export interface WasteCategoryMeta {
  id: WasteCategoryId;
  name: string;
  shortLabel: string;
  binLabel: string;
  description: string;
  handlingSummary: string;
  acceptedExamples: string[];
  avoidExamples: string[];
}

export interface WasteItem {
  id: string;
  name: string;
  aliases: string[];
  category: WasteCategoryId;
  binType: string;
  disposalInstructions: string;
  specialHandlingNotes: string;
  confidenceLevel: ConfidenceLevel;
  confidenceLabel: string;
  sourceNote: string;
  uncertaintyReason: string;
}

export interface CampusBin {
  id: string;
  bin_name: string;
  bin_type: string;
  building_name: string;
  floor: string;
  exact_location: string;
  description: string;
  accepted_categories: WasteCategoryId[];
}

export interface SuggestedItem {
  id: string;
  itemName: string;
  notes: string;
  status: 'pending' | 'reviewed';
  submittedAt: string;
}

export interface WasteSearchResponse {
  items: WasteItem[];
  totalCount: number;
  mismatchMatches: WasteItem[];
}

export interface AssistantChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantResponse {
  reply: string;
  suggestedCategory: WasteCategoryId | 'uncertain';
  binType: string;
  confidenceNote: string;
  matchingItemNames: string[];
}

export interface HealthStatus {
  ok: boolean;
  firestoreConnected: boolean;
  catalogSeeded: boolean;
  geminiConfigured: boolean;
}
