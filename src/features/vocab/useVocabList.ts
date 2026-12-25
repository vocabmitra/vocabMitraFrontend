import { useEffect } from 'react';
import { useVocabStore } from '../../store/useVocabStore';
import { DEFAULT_PAGE_SIZE } from '../../utils/constants';
import type { VocabType } from '../../types';

/**
 * useVocabList — custom hook for the VocabPage.
 * Encapsulates fetch + type filter + search + pagination with AbortController cleanup.
 */
export function useVocabList(urlType?: VocabType | null) {
  const store = useVocabStore();

  // Trigger an async fetch via API whenever relevant state changes
  useEffect(() => {
    if (urlType !== undefined && store.activeType !== urlType) {
      useVocabStore.setState({ activeType: urlType, page: 0 });
      return;
    }

    const controller = new AbortController();
    store.fetchVocabs(controller.signal);

    return () => {
      controller.abort();
    };
  }, [urlType, store.activeType, store.page, store.pageSize, store.searchQuery, store.activeFilters]);

  return {
    vocabList: store.vocabList,
    isLoading: store.isLoading,
    error: store.error,
    activeFilters: store.activeFilters,
    activeType: store.activeType,
    searchQuery: store.searchQuery,
    page: store.page,
    pageSize: store.pageSize ?? DEFAULT_PAGE_SIZE,
    totalCount: store.totalCount,
    totalPages: store.totalPages,
    hasMore: store.hasMore,
    setFilter: store.setFilter,
    setType: store.setType,
    clearFilters: store.clearFilters,
    setSearch: store.setSearch,
    setPage: store.setPage,
    setPageSize: store.setPageSize,
  };
}
