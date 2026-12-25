// vocab.types.ts
// Do NOT rename fields — these mirror confirmed backend DTOs.

export const VOCAB_TYPES = ['WORD', 'PHRASE', 'IDIOM', 'PHRASAL_VERB'] as const;
export type VocabType = (typeof VOCAB_TYPES)[number];

export const VOCAB_TYPE_LABELS: Record<VocabType, string> = {
  WORD: 'Word',
  PHRASE: 'Phrase',
  IDIOM: 'Idiom',
  PHRASAL_VERB: 'Phrasal Verb',
};

export function formatVocabTypeLabel(type?: string | null): string {
  if (!type) return '';
  const upper = String(type).trim().toUpperCase() as VocabType;
  return VOCAB_TYPE_LABELS[upper] ?? String(type).replace(/_/g, ' ');
}

export const USE_CASE_TAGS = ['CAT', 'CUET', 'GRE', 'SSC', 'UPSC'] as const;
export type UseCaseTag = string;

/**
 * useCaseTag arrives from backend as ONE comma-separated string, e.g. "UPSC, GRE"
 * A vocab can belong to multiple categories.
 * ALWAYS parse through this helper; never split on "," inline inside a component.
 */
export function parseUseCaseTags(raw: string): UseCaseTag[] {
  return raw
    .split(',')
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);
}

export interface Vocab {
  id: number;
  vocab: string;
  vocabType: VocabType;
  useCaseTag: string;   // raw comma-separated uppercase string — parse before use
  trick: string;        // backend's name for the mnemonic — UI copy can say "Mnemonic"
  meaning: string;
  example: string;
  message?: string | null; // Optional message / context note from backend DTO
  isPremium?: boolean;  // Premium flag from backend DTO
  isHiddenFields?: boolean; // True when returned from HiddenFieldVocabResponseDto (/vocabs/public/search)
  updatedAt: string;    // ISO string; this is last-EDITED, not created-at
}

export interface VocabCard {
  vocab: Vocab;
  isLearned: boolean;
  isBookmarked: boolean;
  addedToPractice?: boolean; // Optional for backward compatibility with existing mocks
}
