import { create } from 'zustand';
import axios from 'axios';
import type { VocabCard, UseCaseTag, VocabType } from '../types';
import { DEFAULT_PAGE_SIZE } from '../utils/constants';
import { vocabApi } from '../api/endpoints/vocab.api';
import { normalizeError, type AppError } from '../utils/errorHandler';

interface VocabStore {
  vocabList: VocabCard[];
  isLoading: boolean;
  error: AppError | null;

  // Filters & search
  activeFilters: UseCaseTag[];
  activeType: VocabType | null;
  searchQuery: string;

  // Pagination
  page: number;          // 0-indexed (Spring pagination)
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasMore: boolean;

  // Actions
  fetchVocabs: (signal?: AbortSignal) => Promise<void>;
  setFilter: (tag: UseCaseTag) => void;     // toggles a tag on/off (multi-select)
  setType: (type: VocabType | null) => void;
  clearFilters: () => void;
  setSearch: (q: string) => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  updateVocabCard: (vocabId: number, patch: Partial<Pick<VocabCard, 'isLearned' | 'isBookmarked' | 'addedToPractice'>>) => void;
  toggleBookmark: (vocabId: number) => Promise<void>;
  toggleLearned: (vocabId: number) => Promise<void>;
  togglePractice: (vocabId: number) => Promise<void>;
  upsertVocabCards: (cards: VocabCard[]) => void;
}

export const useVocabStore = create<VocabStore>()((set, get) => ({
  vocabList: [],
  isLoading: false,
  error: null,

  activeFilters: [],
  activeType: null,
  searchQuery: '',

  page: 0,
  pageSize: DEFAULT_PAGE_SIZE,
  totalCount: 0,
  totalPages: 0,
  hasMore: false,

  upsertVocabCards: (cards) => {
    set((state) => {
      const newList = [...state.vocabList];
      cards.forEach(card => {
        const idx = newList.findIndex(c => c.vocab.id === card.vocab.id);
        if (idx !== -1) {
          newList[idx] = { ...newList[idx], ...card };
        } else {
          newList.push(card);
        }
      });
      return { vocabList: newList };
    });
  },

  fetchVocabs: async (signal?: AbortSignal) => {
    const { page, pageSize, searchQuery, activeType } = get();
    set({ isLoading: true, error: null });

    try {
      const trimmedSearch = searchQuery.trim();
      let res;

      if (trimmedSearch) {
        res = await vocabApi.getVocabList({
          page,
          size: pageSize,
          q: trimmedSearch,
          signal,
        });
      } else if (activeType) {
        res = await vocabApi.filterVocabsByType({
          vocabType: activeType,
          page,
          size: pageSize,
          sortBy: 'id',
          signal,
        });
      } else {
        res = await vocabApi.getVocabList({
          page,
          size: pageSize,
          signal,
        });
      }

      if (signal?.aborted) return;

      set({
        vocabList: res.content || [],
        totalCount: res.totalElements,
        totalPages: res.totalPages,
        hasMore: !res.last,
        isLoading: false,
      });
    } catch (err) {
      if (axios.isCancel(err) || signal?.aborted) return;
      set({ error: normalizeError(err), isLoading: false });
    }
  },

  setFilter: (tag) => {
    const { activeFilters } = get();
    const next = activeFilters.includes(tag)
      ? activeFilters.filter((t) => t !== tag)
      : [...activeFilters, tag];
    set({ activeFilters: next, page: 0 });
    // Caller is responsible for triggering fetchVocabs after state update
  },

  setType: (type) => {
    set({ activeType: type, page: 0 });
  },

  clearFilters: () => {
    set({ activeFilters: [], activeType: null, page: 0 });
  },

  setSearch: (q) => {
    set({ searchQuery: q, page: 0 });
  },

  setPage: (page) => {
    set({ page });
  },

  setPageSize: (size: number) => {
    set({ pageSize: size, page: 0 });
  },

  /** Optimistic local update after bookmark/learned toggle */
  updateVocabCard: (vocabId, patch) => {
    set((state) => ({
      vocabList: state.vocabList.map((vc) =>
        vc.vocab.id === vocabId ? { ...vc, ...patch } : vc
      ),
    }));
  },

  toggleBookmark: async (vocabId: number) => {
    const { vocabList, updateVocabCard } = get();
    const card = vocabList.find(c => c.vocab.id === vocabId);
    if (!card) return;

    // Optimistic update
    updateVocabCard(vocabId, { isBookmarked: !card.isBookmarked });

    try {
      await vocabApi.toggleBookmark(vocabId);
    } catch (err) {
      // Revert on error
      updateVocabCard(vocabId, { isBookmarked: card.isBookmarked });
    }
  },

  toggleLearned: async (vocabId: number) => {
    const { vocabList, updateVocabCard } = get();
    const card = vocabList.find(c => c.vocab.id === vocabId);
    if (!card) return;

    // Optimistic update
    updateVocabCard(vocabId, { isLearned: !card.isLearned });

    try {
      await vocabApi.toggleLearned(vocabId);
    } catch (err) {
      // Revert on error
      updateVocabCard(vocabId, { isLearned: card.isLearned });
    }
  },

  togglePractice: async (vocabId: number) => {
    const { vocabList, updateVocabCard } = get();
    const card = vocabList.find(c => c.vocab.id === vocabId);
    if (!card) return;

    // Optimistic update
    updateVocabCard(vocabId, { addedToPractice: !card.addedToPractice });

    try {
      await vocabApi.togglePractice(vocabId);
    } catch (err) {
      // Revert on error
      updateVocabCard(vocabId, { addedToPractice: card.addedToPractice });
    }
  },
}));
