export type PageId = 'home' | 'search' | 'guide' | 'bins' | 'suggest';

export interface NavigateOptions {
  searchQuery?: string;
  categoryFilter?: string;
  suggestedName?: string;
}
