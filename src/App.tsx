/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { PageBotanicalBackdrop } from './components/BotanicalBackdrop';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { FloatingAssistantChatbox } from './components/WasteAssistantChat';
import {
  CampusBin,
  SuggestedItem,
  WasteCategoryId,
  WasteCategoryMeta,
} from './data/wasteData';
import {
  createBinApi,
  createSuggestionApi,
  deleteBinApi,
  deleteSuggestionApi,
  fetchBinsApi,
  fetchCategoriesApi,
  fetchHealthApi,
  fetchSuggestionsApi,
} from './lib/api';
import { auth, signInReviewerWithGoogle, signOutReviewer } from './lib/firebase';
import { BinLocationsPage } from './pages/BinLocationsPage';
import { HomePage } from './pages/HomePage';
import { ItemGuidePage } from './pages/ItemGuidePage';
import { SearchWastePage } from './pages/SearchWastePage';
import { SuggestItemPage } from './pages/SuggestItemPage';
import { NavigateOptions, PageId } from './types/navigation';

function getOrCreateClientToken(): string {
  try {
    const key = 'ecocampus_client_token';
    const existing = window.localStorage.getItem(key);
    if (existing && existing.length >= 6) {
      return existing;
    }
    const created = `eco_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 8)}`;
    window.localStorage.setItem(key, created);
    return created;
  } catch {
    return `eco_${Date.now().toString(36)}`;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<WasteCategoryId | 'all'>(
    'all'
  );
  const [binCategoryFilter, setBinCategoryFilter] = useState<
    WasteCategoryId | 'all'
  >('all');
  const [suggestedDraftName, setSuggestedDraftName] = useState('');

  const [categories, setCategories] = useState<WasteCategoryMeta[]>([]);
  const [bins, setBins] = useState<CampusBin[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(
    null
  );

  const [suggestions, setSuggestions] = useState<SuggestedItem[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(true);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);

  const [reviewerUser, setReviewerUser] = useState<User | null>(null);

  const loadSharedCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const [fetchedCategories, fetchedBins, health] = await Promise.all([
        fetchCategoriesApi(),
        fetchBinsApi(),
        fetchHealthApi().catch(() => null),
      ]);
      setCategories(fetchedCategories);
      setBins(fetchedBins.bins);
      if (health) {
        setGeminiConfigured(health.geminiConfigured);
      }
    } catch (error) {
      setCatalogError(
        error instanceof Error
          ? error.message
          : 'Unable to load waste categories and bin locations from backend.'
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const loadSuggestions = useCallback(async () => {
    setSuggestionsLoading(true);
    setSuggestionsError(null);
    try {
      const saved = await fetchSuggestionsApi();
      setSuggestions(saved);
    } catch (error) {
      setSuggestionsError(
        error instanceof Error
          ? error.message
          : 'Unable to load saved community suggestions.'
      );
    } finally {
      setSuggestionsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSharedCatalog();
    void loadSuggestions();
  }, [loadSharedCatalog, loadSuggestions]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setReviewerUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleNavigate = (page: PageId, options?: NavigateOptions) => {
    if (page === 'search') {
      setSearchQuery(options?.searchQuery ?? '');
      setSearchCategory(
        (options?.categoryFilter as WasteCategoryId | 'all') ?? 'all'
      );
    } else if (page === 'bins') {
      setBinCategoryFilter(
        (options?.categoryFilter as WasteCategoryId | 'all') ?? 'all'
      );
    }

    if (options?.suggestedName !== undefined) {
      setSuggestedDraftName(options.suggestedName);
    } else if (page !== 'suggest') {
      setSuggestedDraftName('');
    }

    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddSuggestion = async (
    itemName: string,
    notes: string
  ): Promise<SuggestedItem> => {
    const created = await createSuggestionApi({
      itemName,
      notes,
      clientToken: getOrCreateClientToken(),
    });
    setSuggestions((prev) => [created, ...prev]);
    setSuggestedDraftName('');
    return created;
  };

  const handleRemoveSuggestion = async (id: string): Promise<void> => {
    if (!reviewerUser) {
      throw new Error(
        'Sign in with the authorized reviewer Google account to remove saved suggestions.'
      );
    }
    const token = await reviewerUser.getIdToken();
    await deleteSuggestionApi(id, token);
    setSuggestions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCreateBin = async (input: {
    bin_name: string;
    bin_type: string;
    building_name: string;
    floor: string;
    exact_location: string;
    description: string;
    accepted_categories: WasteCategoryId[];
  }): Promise<CampusBin> => {
    if (!reviewerUser) {
      throw new Error(
        'Sign in with the campus admin Google account to add bin locations.'
      );
    }
    const token = await reviewerUser.getIdToken();
    const created = await createBinApi(input, token);
    setBins((prev) =>
      prev.some((b) => b.id === created.id) ? prev : [created, ...prev]
    );
    return created;
  };

  const handleDeleteBin = async (id: string): Promise<void> => {
    if (!reviewerUser) {
      throw new Error(
        'Sign in with the campus admin Google account to delete bin locations.'
      );
    }
    const token = await reviewerUser.getIdToken();
    await deleteBinApi(id, token);
    setBins((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FAFBF9] text-[#1B241F]">
      <PageBotanicalBackdrop />
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => handleNavigate(page)}
      />

      <main className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div key={currentPage} className="animate-page-enter">
          {currentPage === 'home' && (
            <HomePage
              categories={categories}
              bins={bins}
              catalogLoading={catalogLoading}
              catalogError={catalogError}
              geminiConfigured={geminiConfigured}
              onRetryCatalog={loadSharedCatalog}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'search' && (
            <SearchWastePage
              initialQuery={searchQuery}
              initialCategory={searchCategory}
              categories={categories}
              bins={bins}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'guide' && (
            <ItemGuidePage
              categories={categories}
              bins={bins}
              catalogLoading={catalogLoading}
              catalogError={catalogError}
              onRetryCatalog={loadSharedCatalog}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'bins' && (
            <BinLocationsPage
              initialCategoryFilter={binCategoryFilter}
              categories={categories}
              adminEmail={reviewerUser?.email ?? null}
              onSignInAdmin={async () => {
                await signInReviewerWithGoogle();
              }}
              onSignOutAdmin={async () => {
                await signOutReviewer();
              }}
              onCreateBin={handleCreateBin}
              onDeleteBin={handleDeleteBin}
              onBinsSynced={setBins}
            />
          )}
          {currentPage === 'suggest' && (
            <SuggestItemPage
              initialItemName={suggestedDraftName}
              suggestions={suggestions}
              suggestionsLoading={suggestionsLoading}
              suggestionsError={suggestionsError}
              onRetrySuggestions={loadSuggestions}
              onAddSuggestion={handleAddSuggestion}
              onRemoveSuggestion={handleRemoveSuggestion}
              reviewerEmail={reviewerUser?.email ?? null}
              onSignInReviewer={async () => {
                await signInReviewerWithGoogle();
              }}
              onSignOutReviewer={async () => {
                await signOutReviewer();
              }}
              onNavigate={handleNavigate}
            />
          )}
        </div>
      </main>

      {currentPage !== 'home' && (
        <FloatingAssistantChatbox
          categories={categories}
          geminiConfigured={geminiConfigured}
          onNavigate={handleNavigate}
        />
      )}

      <Footer onNavigate={(page) => handleNavigate(page)} />
    </div>
  );
}
