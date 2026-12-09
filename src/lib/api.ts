import type {
  AssistantChatMessage,
  AssistantResponse,
  CampusBin,
  HealthStatus,
  SuggestedItem,
  WasteCategoryId,
  WasteCategoryMeta,
  WasteSearchResponse,
} from '../types/waste';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => null)) as
    | ({ error?: string } & T)
    | null;

  if (!response.ok) {
    throw new Error(
      payload?.error ||
        `Request failed (${response.status} ${response.statusText})`
    );
  }

  if (!payload) {
    throw new Error('Server returned an empty response.');
  }

  return payload;
}

export async function fetchHealthApi(): Promise<HealthStatus> {
  return requestJson<HealthStatus>('/api/health');
}

export async function fetchCategoriesApi(): Promise<WasteCategoryMeta[]> {
  const data = await requestJson<{ categories: WasteCategoryMeta[] }>(
    '/api/categories'
  );
  return data.categories;
}

export async function searchWasteItemsApi(params: {
  q?: string;
  category?: string;
  verification?: string;
}): Promise<WasteSearchResponse> {
  const search = new URLSearchParams();
  if (params.q?.trim()) search.set('q', params.q.trim());
  if (params.category && params.category !== 'all') {
    search.set('category', params.category);
  }
  if (params.verification) {
    search.set('verification', params.verification);
  }
  const qs = search.toString();
  return requestJson<WasteSearchResponse>(
    `/api/waste-items${qs ? `?${qs}` : ''}`
  );
}

export async function fetchBinsApi(params?: {
  q?: string;
  category?: string;
}): Promise<{ bins: CampusBin[]; totalCount: number }> {
  const search = new URLSearchParams();
  if (params?.q?.trim()) search.set('q', params.q.trim());
  if (params?.category && params?.category !== 'all') {
    search.set('category', params.category);
  }
  const qs = search.toString();
  return requestJson<{ bins: CampusBin[]; totalCount: number }>(
    `/api/bins${qs ? `?${qs}` : ''}`
  );
}

export async function createBinApi(
  input: {
    bin_name: string;
    bin_type: string;
    building_name: string;
    floor: string;
    exact_location: string;
    description: string;
    accepted_categories: WasteCategoryId[];
  },
  bearerToken: string
): Promise<CampusBin> {
  const data = await requestJson<{ bin: CampusBin }>('/api/bins', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify(input),
  });
  return data.bin;
}

export async function deleteBinApi(
  id: string,
  bearerToken: string
): Promise<void> {
  await requestJson<{ deleted: boolean; id: string }>(
    `/api/bins/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${bearerToken}`,
      },
    }
  );
}

export async function fetchSuggestionsApi(): Promise<SuggestedItem[]> {
  const data = await requestJson<{ suggestions: SuggestedItem[] }>(
    '/api/suggestions'
  );
  return data.suggestions;
}

export async function createSuggestionApi(input: {
  itemName: string;
  notes: string;
  clientToken: string;
}): Promise<SuggestedItem> {
  const data = await requestJson<{ suggestion: SuggestedItem }>(
    '/api/suggestions',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
  return data.suggestion;
}

export async function deleteSuggestionApi(
  id: string,
  bearerToken: string
): Promise<void> {
  await requestJson<{ deleted: boolean; id: string }>(
    `/api/suggestions/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${bearerToken}`,
      },
    }
  );
}

export async function askAssistantApi(
  question: string,
  history?: AssistantChatMessage[]
): Promise<AssistantResponse> {
  return requestJson<AssistantResponse>('/api/assistant', {
    method: 'POST',
    body: JSON.stringify({ question, history }),
  });
}
