import fs from 'node:fs';
import path from 'node:path';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  Timestamp,
  collection,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  SEED_WASTE_CATEGORIES,
  SEED_WASTE_ITEMS,
} from './catalogSeedData.ts';
import type {
  CampusBin,
  ConfidenceLevel,
  SuggestedItem,
  WasteCategoryId,
  WasteCategoryMeta,
  WasteItem,
  WasteSearchResponse,
} from '../src/types/waste.ts';

interface FirebaseAppletConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
  oAuthClientId?: string;
  recaptchaSiteKey?: string;
}

const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(
  fs.readFileSync(configPath, 'utf8')
) as FirebaseAppletConfig;

const firebaseApp = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const serverDb = getFirestore(
  firebaseApp,
  firebaseConfig.firestoreDatabaseId
);

const CATEGORY_ORDER: WasteCategoryId[] = [
  'wet-waste',
  'dry-recyclable',
  'general-landfill',
  'e-waste-hazardous',
];

const VALID_CATEGORIES = new Set<WasteCategoryId>(CATEGORY_ORDER);

let seedPromise: Promise<{ seeded: boolean; alreadySeeded: boolean }> | null =
  null;

function mapCategoryDoc(data: Record<string, unknown>): WasteCategoryMeta {
  return {
    id: data.id as WasteCategoryId,
    name: String(data.name ?? ''),
    shortLabel: String(data.shortLabel ?? ''),
    binLabel: String(data.binLabel ?? ''),
    description: String(data.description ?? ''),
    handlingSummary: String(data.handlingSummary ?? ''),
    acceptedExamples: Array.isArray(data.acceptedExamples)
      ? data.acceptedExamples.map(String)
      : [],
    avoidExamples: Array.isArray(data.avoidExamples)
      ? data.avoidExamples.map(String)
      : [],
  };
}

function mapWasteItemDoc(data: Record<string, unknown>): WasteItem {
  return {
    id: String(data.id ?? ''),
    name: String(data.name ?? ''),
    aliases: Array.isArray(data.aliases) ? data.aliases.map(String) : [],
    category: data.category as WasteCategoryId,
    binType: String(data.binType ?? ''),
    disposalInstructions: String(data.disposalInstructions ?? ''),
    specialHandlingNotes: String(data.specialHandlingNotes ?? ''),
    confidenceLevel:
      data.confidenceLevel === 'needs-verification'
        ? 'needs-verification'
        : ('sample-unverified' as ConfidenceLevel),
    confidenceLabel: String(data.confidenceLabel ?? ''),
    sourceNote: String(data.sourceNote ?? ''),
    uncertaintyReason: String(data.uncertaintyReason ?? ''),
  };
}

function deriveCategoriesFromBinType(binType: string): WasteCategoryId[] {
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

function mapBinDoc(id: string, data: Record<string, unknown>): CampusBin | null {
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
      rawCategories.length > 0
        ? rawCategories
        : deriveCategoriesFromBinType(binType),
  };
}

function mapSuggestionDoc(
  id: string,
  data: Record<string, unknown>
): SuggestedItem & { createdAtMs: number } {
  const createdAt = data.createdAt;
  let createdAtMs = 0;
  if (createdAt instanceof Timestamp) {
    createdAtMs = createdAt.toMillis();
  } else if (
    createdAt &&
    typeof createdAt === 'object' &&
    'seconds' in createdAt
  ) {
    createdAtMs = Number((createdAt as { seconds: number }).seconds) * 1000;
  }

  return {
    id,
    itemName: String(data.itemName ?? ''),
    notes: String(data.notes ?? ''),
    status: data.status === 'reviewed' ? 'reviewed' : 'pending',
    submittedAt: String(data.submittedAt ?? ''),
    createdAtMs,
  };
}

export async function seedCatalogIfNeeded(): Promise<{
  seeded: boolean;
  alreadySeeded: boolean;
}> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    const sentinelRef = doc(serverDb, 'meta', 'catalog_seeded');
    const sentinelSnap = await getDocFromServer(sentinelRef);

    if (sentinelSnap.exists()) {
      return { seeded: true, alreadySeeded: true };
    }

    const batch = writeBatch(serverDb);

    for (const category of SEED_WASTE_CATEGORIES) {
      batch.set(doc(serverDb, 'waste_categories', category.id), {
        id: category.id,
        name: category.name,
        shortLabel: category.shortLabel,
        binLabel: category.binLabel,
        description: category.description,
        handlingSummary: category.handlingSummary,
        acceptedExamples: category.acceptedExamples,
        avoidExamples: category.avoidExamples,
        visibility: 'public',
        createdAt: serverTimestamp(),
      });
    }

    for (const item of SEED_WASTE_ITEMS) {
      batch.set(doc(serverDb, 'waste_items', item.id), {
        id: item.id,
        name: item.name,
        aliases: item.aliases,
        category: item.category,
        binType: item.binType,
        disposalInstructions: item.disposalInstructions,
        specialHandlingNotes: item.specialHandlingNotes,
        confidenceLevel: item.confidenceLevel,
        confidenceLabel: item.confidenceLabel,
        sourceNote: item.sourceNote,
        uncertaintyReason: item.uncertaintyReason,
        visibility: 'public',
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();

    await setDoc(sentinelRef, {
      seeded: true,
      itemCount: SEED_WASTE_ITEMS.length,
      binCount: 1,
      seededAt: serverTimestamp(),
    });

    return { seeded: true, alreadySeeded: false };
  })();

  try {
    return await seedPromise;
  } finally {
    seedPromise = null;
  }
}

export async function getHealthStatus() {
  await seedCatalogIfNeeded();
  const [connSnap, sentinelSnap] = await Promise.all([
    getDocFromServer(doc(serverDb, 'test', 'connection')),
    getDocFromServer(doc(serverDb, 'meta', 'catalog_seeded')),
  ]);

  return {
    ok: true,
    firestoreConnected: connSnap !== null,
    catalogSeeded: sentinelSnap.exists(),
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0
    ),
  };
}

export async function fetchCategories(): Promise<WasteCategoryMeta[]> {
  await seedCatalogIfNeeded();
  const q = query(
    collection(serverDb, 'waste_categories'),
    where('visibility', '==', 'public'),
    limit(20)
  );
  const snap = await getDocs(q);
  const categories = snap.docs.map((d) => mapCategoryDoc(d.data()));
  return categories.sort(
    (a, b) => CATEGORY_ORDER.indexOf(a.id) - CATEGORY_ORDER.indexOf(b.id)
  );
}

export async function fetchAllWasteItems(): Promise<WasteItem[]> {
  await seedCatalogIfNeeded();
  const q = query(
    collection(serverDb, 'waste_items'),
    where('visibility', '==', 'public'),
    limit(200)
  );
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => mapWasteItemDoc(d.data()));
  const seedOrder = new Map(SEED_WASTE_ITEMS.map((item, idx) => [item.id, idx]));
  return items.sort(
    (a, b) => (seedOrder.get(a.id) ?? 999) - (seedOrder.get(b.id) ?? 999)
  );
}

function matchesSearchText(
  item: WasteItem,
  categoryMap: Map<WasteCategoryId, WasteCategoryMeta>,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  const catMeta = categoryMap.get(item.category);
  const haystacks = [
    item.name,
    item.binType,
    item.disposalInstructions,
    item.specialHandlingNotes,
    catMeta?.name ?? '',
    catMeta?.shortLabel ?? '',
    ...item.aliases,
  ];
  return haystacks.some((text) =>
    text.toLowerCase().includes(normalizedQuery)
  );
}

export async function searchWasteItems(params: {
  q?: string;
  category?: string;
  verification?: string;
}): Promise<WasteSearchResponse> {
  const [allItems, categories] = await Promise.all([
    fetchAllWasteItems(),
    fetchCategories(),
  ]);

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const rawQuery = (params.q ?? '').trim().toLowerCase();
  const categoryFilter =
    params.category &&
    params.category !== 'all' &&
    VALID_CATEGORIES.has(params.category as WasteCategoryId)
      ? (params.category as WasteCategoryId)
      : 'all';
  const onlyNeedsVerification = params.verification === 'needs-verification';

  const queryMatches = rawQuery
    ? allItems.filter((item) => matchesSearchText(item, categoryMap, rawQuery))
    : allItems;

  const items = queryMatches.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) {
      return false;
    }
    if (
      onlyNeedsVerification &&
      item.confidenceLevel !== 'needs-verification'
    ) {
      return false;
    }
    return true;
  });

  const mismatchMatches =
    items.length === 0 && categoryFilter !== 'all' && rawQuery.length > 0
      ? queryMatches.filter((item) => item.category !== categoryFilter)
      : [];

  return {
    items,
    totalCount: allItems.length,
    mismatchMatches,
  };
}

export async function fetchBins(params?: {
  q?: string;
  category?: string;
}): Promise<{ bins: CampusBin[]; totalCount: number }> {
  await seedCatalogIfNeeded();
  const q = query(
    collection(serverDb, 'bin_locations'),
    where('bin_name', '>=', ''),
    limit(100)
  );
  const snap = await getDocs(q);

  const allBins = snap.docs
    .map((d) => mapBinDoc(d.id, d.data()))
    .filter((bin): bin is CampusBin => bin !== null);

  const rawQuery = (params?.q ?? '').trim().toLowerCase();
  const categoryFilter =
    params?.category &&
    params.category !== 'all' &&
    VALID_CATEGORIES.has(params.category as WasteCategoryId)
      ? (params.category as WasteCategoryId)
      : 'all';

  const bins = allBins.filter((bin) => {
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

  return { bins, totalCount: allBins.length };
}

export async function createBinLocationWithToken(
  input: {
    bin_name: string;
    bin_type: string;
    building_name: string;
    floor: string;
    exact_location: string;
    description?: string;
    accepted_categories?: WasteCategoryId[];
  },
  bearerToken: string
): Promise<CampusBin> {
  if (!bearerToken.trim()) {
    throw new Error(
      'Sign in with the campus admin Google account to add bin locations.'
    );
  }

  const bin_name = input.bin_name.trim();
  const bin_type = input.bin_type.trim();
  const building_name = input.building_name.trim();
  const floor = input.floor.trim();
  const exact_location = input.exact_location.trim();
  const description = (input.description ?? '').trim();
  const providedCategories = Array.isArray(input.accepted_categories)
    ? Array.from(
        new Set(
          input.accepted_categories.filter((cat) => VALID_CATEGORIES.has(cat))
        )
      )
    : [];
  const accepted_categories =
    providedCategories.length > 0
      ? providedCategories
      : deriveCategoriesFromBinType(bin_type);

  if (bin_name.length < 2 || bin_name.length > 120) {
    throw new Error('Bin name must be between 2 and 120 characters.');
  }
  if (bin_type.length < 2 || bin_type.length > 100) {
    throw new Error('Bin type must be between 2 and 100 characters.');
  }
  if (building_name.length < 2 || building_name.length > 120) {
    throw new Error('Building name must be between 2 and 120 characters.');
  }
  if (floor.length < 1 || floor.length > 60) {
    throw new Error('Floor must be between 1 and 60 characters.');
  }
  if (exact_location.length < 2 || exact_location.length > 200) {
    throw new Error('Exact location must be between 2 and 200 characters.');
  }
  if (description.length > 400) {
    throw new Error('Description must be 400 characters or fewer.');
  }

  const id = `bin_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const docPath = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/bin_locations/${id}`;
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseConfig.projectId
  )}/databases/${encodeURIComponent(
    firebaseConfig.firestoreDatabaseId
  )}/documents:commit`;

  const response = await fetch(commitUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({
      writes: [
        {
          update: {
            name: docPath,
            fields: {
              bin_name: { stringValue: bin_name },
              bin_type: { stringValue: bin_type },
              building_name: { stringValue: building_name },
              floor: { stringValue: floor },
              exact_location: { stringValue: exact_location },
              description: { stringValue: description },
              accepted_categories: {
                arrayValue: {
                  values: accepted_categories.map((cat) => ({
                    stringValue: cat,
                  })),
                },
              },
            },
          },
          updateTransforms: [
            { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
          ],
          currentDocument: { exists: false },
        },
      ],
    }),
  });

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        'Only the authorized campus admin account can add campus bin locations.'
      );
    }
    throw new Error(
      `Failed to save bin location (${response.status}): ${bodyText || response.statusText}`
    );
  }

  return {
    id,
    bin_name,
    bin_type,
    building_name,
    floor,
    exact_location,
    description,
    accepted_categories,
  };
}

export async function deleteBinLocationWithToken(
  id: string,
  bearerToken: string
): Promise<void> {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    throw new Error('Invalid bin identifier.');
  }
  if (!bearerToken.trim()) {
    throw new Error('Campus admin authentication token is required.');
  }

  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseConfig.projectId
  )}/databases/${encodeURIComponent(
    firebaseConfig.firestoreDatabaseId
  )}/documents/bin_locations/${encodeURIComponent(id)}`;

  const response = await fetch(endpoint, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${bearerToken}`,
    },
  });

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        'Only the authorized campus admin account can remove campus bin locations.'
      );
    }
    throw new Error(
      `Failed to delete bin location (${response.status}): ${bodyText || response.statusText}`
    );
  }
}

export async function fetchSuggestions(): Promise<SuggestedItem[]> {
  const q = query(
    collection(serverDb, 'suggestions'),
    where('status', 'in', ['pending', 'reviewed']),
    limit(100)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => mapSuggestionDoc(d.id, d.data()))
    .sort((a, b) => b.createdAtMs - a.createdAtMs)
    .map(({ createdAtMs: _ignored, ...rest }) => rest);
}

export async function createSuggestion(input: {
  itemName: string;
  notes?: string;
  clientToken?: string;
}): Promise<SuggestedItem> {
  const itemName = input.itemName.trim();
  const notes = (input.notes ?? '').trim();
  const clientToken =
    input.clientToken && input.clientToken.trim().length >= 6
      ? input.clientToken.trim().slice(0, 80)
      : `web_${Date.now().toString(36)}`;

  if (itemName.length < 2 || itemName.length > 120) {
    throw new Error('Item name must be between 2 and 120 characters.');
  }
  if (notes.length > 600) {
    throw new Error('Notes must be 600 characters or fewer.');
  }

  const id = `sug_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
  const submittedAt = new Date().toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  await setDoc(doc(serverDb, 'suggestions', id), {
    itemName,
    notes,
    status: 'pending',
    submittedAt,
    clientToken,
    createdAt: serverTimestamp(),
  });

  return {
    id,
    itemName,
    notes,
    status: 'pending',
    submittedAt,
  };
}

export async function deleteSuggestionWithToken(
  id: string,
  bearerToken: string
): Promise<void> {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    throw new Error('Invalid suggestion identifier.');
  }
  if (!bearerToken.trim()) {
    throw new Error('Reviewer authentication token is required.');
  }

  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseConfig.projectId
  )}/databases/${encodeURIComponent(
    firebaseConfig.firestoreDatabaseId
  )}/documents/suggestions/${encodeURIComponent(id)}`;

  const response = await fetch(endpoint, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${bearerToken}`,
    },
  });

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        'Only the authorized reviewer account can delete saved suggestions.'
      );
    }
    throw new Error(
      `Failed to delete suggestion (${response.status}): ${bodyText || response.statusText}`
    );
  }
}
