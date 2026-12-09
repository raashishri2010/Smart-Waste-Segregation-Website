import { GoogleGenAI, Type } from '@google/genai';
import type {
  AssistantChatMessage,
  AssistantResponse,
  CampusBin,
  WasteCategoryId,
  WasteItem,
} from '../src/types/waste.ts';

const VALID_ASSISTANT_CATEGORIES = new Set([
  'wet-waste',
  'dry-recyclable',
  'general-landfill',
  'e-waste-hazardous',
  'uncertain',
]);

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'AI Assistant service is not configured yet. Add GEMINI_API_KEY in Secrets to enable live Gemini responses.'
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('500') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('UNAVAILABLE')
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function askWasteAssistant(params: {
  question: string;
  history?: AssistantChatMessage[];
  items: WasteItem[];
  bins: CampusBin[];
}): Promise<AssistantResponse> {
  const question = params.question.trim();
  if (question.length < 2 || question.length > 500) {
    throw new Error(
      'Please enter a waste sorting question between 2 and 500 characters.'
    );
  }

  const ai = getClient();

  const itemReference = params.items
    .map(
      (item) =>
        `- ${item.name} [category=${item.category}, binType=${item.binType}, confidence=${item.confidenceLabel}]: ${item.disposalInstructions} Handling: ${item.specialHandlingNotes}`
    )
    .join('\n');

  const binReference =
    params.bins.length > 0
      ? params.bins
          .map(
            (bin) =>
              `- ${bin.bin_name} (${bin.bin_type} · Building: ${bin.building_name}, Floor: ${bin.floor}, Exact location: ${bin.exact_location}): accepts [${bin.accepted_categories.join(', ')}]${bin.description ? ` · ${bin.description}` : ''}`
          )
          .join('\n')
      : 'No bin locations added yet. NEVER invent or guess specific building names or campus bin locations; if asked where a physical bin is located, honestly state that no bin locations have been added yet.';

  const systemInstruction = `You are the EcoCampus Smart Waste Segregation Assistant.
Your job is to help students and campus staff understand waste categories, bin types, recycling rules, and disposal instructions while keeping uncertainty and campus data gaps honest.

Rules you MUST follow:
1. Classify Banana Peel and clean fruit/food scraps strictly as "wet-waste" (Green Compost / Wet Bin).
2. Classify multi-layer snack/chip wrappers and greasy/plastic-lined items conservatively as "general-landfill" (or "uncertain" if material varies), noting campus verification is needed.
3. Classify batteries, cables, bulbs, and electronics as "e-waste-hazardous" (Designated Collection Box), warning never to put them in regular bins.
4. NEVER claim guidance is "officially campus-approved", "verified", or "High confidence". Note when item guidance is sample/baseline and requires checking local campus bin signage.
5. NEVER invent fake campus bin locations or buildings. Only reference bin locations explicitly listed in Campus Bin Locations below; if none are listed, tell the user that no campus bin locations have been added yet.
6. Return concise, practical answers in plain text.

Sample Catalog Reference:
${itemReference}

Campus Bin Locations Reference:
${binReference}`;

  const recentHistory = (params.history ?? [])
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content.trim()}`)
    .filter(Boolean)
    .join('\n');

  const promptContents = recentHistory
    ? `Recent conversation:\n${recentHistory}\n\nLatest user question: ${question}`
    : question;

  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let lastError: unknown;

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: promptContents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description:
                    'Clear, concise sorting explanation including waste category, bin type, recycling/disposal instructions, and honest campus caveat.',
                },
                suggestedCategory: {
                  type: Type.STRING,
                  description:
                    'One of: wet-waste, dry-recyclable, general-landfill, e-waste-hazardous, uncertain',
                },
                binType: {
                  type: Type.STRING,
                  description:
                    'Target bin type such as Green Compost / Wet Bin, Charcoal / Blue Dry Bin, Charcoal Landfill Bin, Designated Collection Box, or Depends on local rules.',
                },
                confidenceNote: {
                  type: Type.STRING,
                  description:
                    'Transparent note clarifying sample status or local verification needs.',
                },
                matchingItemNames: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    'Up to 3 matching item names from the Sample Catalog Reference if directly related.',
                },
              },
              required: [
                'reply',
                'suggestedCategory',
                'binType',
                'confidenceNote',
                'matchingItemNames',
              ],
            },
          },
        });

        const rawText = response.text;
        if (!rawText) {
          throw new Error('Gemini returned an empty response.');
        }

        const parsed = JSON.parse(rawText) as Partial<AssistantResponse>;
        const suggestedCategory = VALID_ASSISTANT_CATEGORIES.has(
          String(parsed.suggestedCategory)
        )
          ? (parsed.suggestedCategory as WasteCategoryId | 'uncertain')
          : 'uncertain';

        return {
          reply: String(parsed.reply ?? '').trim(),
          suggestedCategory,
          binType: String(parsed.binType ?? 'Verify local bin signage').trim(),
          confidenceNote: String(
            parsed.confidenceNote ??
              'Sample guidance only — confirm with your local campus bin signage.'
          ).trim(),
          matchingItemNames: Array.isArray(parsed.matchingItemNames)
            ? parsed.matchingItemNames.map(String).slice(0, 3)
            : [],
        };
      } catch (error) {
        lastError = error;
        if (isRetryableError(error)) {
          await sleep(500 * (attempt + 1));
          continue;
        }
        break;
      }
    }
  }

  const rawMsg =
    lastError instanceof Error ? lastError.message : 'Unable to reach Gemini AI.';
  if (isRetryableError(lastError)) {
    throw new Error(
      'Gemini AI is temporarily experiencing high demand (503). Please try again in a moment.'
    );
  }
  throw new Error(rawMsg);
}
