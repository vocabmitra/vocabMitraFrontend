import axiosInstance from '../axiosInstance';
import type { VocabCard, Vocab, VocabType } from '../../types';
import { isSubscribedRole } from '../../types';
import type { PaginatedResponse } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { AUTH_TOKEN_KEY } from '../../utils/constants';
import { getJwtRole, isNonEmptyToken, isTokenExpired } from '../../utils/jwt';

export interface VocabListParams {
  page?: number;         // 0-indexed (Spring pagination)
  size?: number;
  q?: string;            // search query (routed to /search)
  sortBy?: string;
  signal?: AbortSignal;  // optional AbortSignal for request cancellation
}

const inFlightVocabListRequests = new Map<string, Promise<PaginatedResponse<VocabCard>>>();

export interface FilterVocabsByTypeParams {
  vocabType: VocabType;
  page?: number;
  size?: number;
  sortBy?: string;
  signal?: AbortSignal;
}

const VOCAB_BASE = '/vocabs';
const USER_PUBLIC_BASE = '/user/public';
const USER_PRIVATE_BASE = '/user/private';

/**
 * Retrieve current JWT auth token from all possible storage locations.
 */
function getAuthToken(): string | null {
  const token = localStorage.getItem(AUTH_TOKEN_KEY) || localStorage.getItem('vv-auth-token');
  if (isNonEmptyToken(token)) {
    return token.trim().replace(/^Bearer\s+/i, '');
  }
  const storeToken = useAuthStore.getState()?.token;
  if (isNonEmptyToken(storeToken)) {
    return storeToken.trim().replace(/^Bearer\s+/i, '');
  }
  try {
    const persisted = localStorage.getItem('vv-auth');
    if (persisted) {
      const parsed = JSON.parse(persisted);
      if (isNonEmptyToken(parsed?.state?.token)) {
        return parsed.state.token.trim().replace(/^Bearer\s+/i, '');
      }
    }
  } catch { /* ignore */ }
  return null;
}

/**
 * Check whether the current user has a valid, non-expired JWT session.
 */
export function isAuthenticatedSession(): boolean {
  const token = getAuthToken();
  return isNonEmptyToken(token) && !isTokenExpired(token);
}

/**
 * Strictly verify whether the current session has SUBSCRIBED_USER access.
 * Guests, free USER accounts, and ADMIN accounts return false and stay on /vocabs/public/*.
 */
export function isSubscribedSession(): boolean {
  const token = getAuthToken();
  if (!isNonEmptyToken(token) || isTokenExpired(token)) {
    return false;
  }
  const authState = useAuthStore.getState();
  const userRole = authState?.user?.role;
  const jwtRole = getJwtRole(token);
  return isSubscribedRole(userRole) || isSubscribedRole(jwtRole);
}

/**
 * Normalize any backend vocab DTO into a unified VocabCard:
 * - Page<VocabCardResponseDto>: { vocabResponse, learned, bookmarked }
 * - VocabResponse: { id, vocab, vocabType, useCaseTag, trick, meaning, example, message, isPremium, updatedAt }
 * - HiddenFieldVocabResponseDto: { id, vocab, vocabType, useCaseTag, updatedAt, isPremium }
 */
function mapToVocabCard(
  item: any,
  defaults: { isBookmarked?: boolean; isLearned?: boolean } = {}
): VocabCard {
  const vocabObj =
    item && typeof item.vocabResponse === 'object' && item.vocabResponse !== null
      ? item.vocabResponse
      : item && typeof item.vocab === 'object' && item.vocab !== null
      ? item.vocab
      : item;

  const hasHiddenFields =
    vocabObj?.meaning === undefined &&
    vocabObj?.trick === undefined &&
    vocabObj?.example === undefined;

  const vocab: Vocab = {
    id: Number(vocabObj?.id ?? 0),
    vocab: String(vocabObj?.vocab || vocabObj?.word || ''),
    vocabType: (String(vocabObj?.vocabType || 'WORD').toUpperCase() as VocabType),
    useCaseTag: String(vocabObj?.useCaseTag || '').trim().toUpperCase(),
    trick: String(vocabObj?.trick || ''),
    meaning: String(vocabObj?.meaning || ''),
    example: String(vocabObj?.example || ''),
    message: vocabObj?.message ?? null,
    isPremium: Boolean(vocabObj?.isPremium),
    isHiddenFields: hasHiddenFields,
    updatedAt: vocabObj?.updatedAt ? String(vocabObj.updatedAt) : '',
  };

  return {
    vocab,
    isBookmarked: defaults.isBookmarked ?? Boolean(item?.bookmarked ?? item?.isBookmarked),
    isLearned: defaults.isLearned ?? Boolean(item?.learned ?? item?.isLearned),
  };
}

function extractPageArray(rawData: any): any[] {
  if (Array.isArray(rawData)) return rawData;
  if (Array.isArray(rawData?.content)) return rawData.content;
  if (Array.isArray(rawData?.data)) return rawData.data;
  if (Array.isArray(rawData?.data?.content)) return rawData.data.content;
  return [];
}

export const vocabApi = {
  /**
   * Get paginated vocab list or search results.
   * - SUBSCRIBED_USER -> GET /vocabs/private/all (or /vocabs/private/search)
   * - Guest & free USER -> GET /vocabs/public/all (or /vocabs/public/search)
   */
  getVocabList: async (params: VocabListParams = {}): Promise<PaginatedResponse<VocabCard>> => {
    const page = params.page ?? 0;
    const size = params.size ?? 9;
    const trimmedQuery = params.q?.trim();

    if (trimmedQuery) {
      return vocabApi.searchVocabs(trimmedQuery, page, size, params.signal);
    }

    const sortBy = params.sortBy || 'id';
    const usePrivate = isSubscribedSession();
    const url = usePrivate ? `${VOCAB_BASE}/private/all` : `${VOCAB_BASE}/public/all`;
    const cacheKey = `${url}?page=${page}&size=${size}&sortBy=${sortBy}`;

    if (!params.signal) {
      const existing = inFlightVocabListRequests.get(cacheKey);
      if (existing) {
        return existing;
      }
    }

    const requestPromise = (async (): Promise<PaginatedResponse<VocabCard>> => {
      const res = await axiosInstance.get<PaginatedResponse<any>>(url, {
        params: {
          page,
          size,
          sortBy,
        },
        signal: params.signal,
      });

      const rawData = res.data;
      const contentArray = extractPageArray(rawData);
      const content = contentArray.map((item) => mapToVocabCard(item));

      return {
        content,
        totalPages: Number(rawData?.totalPages ?? 1),
        totalElements: Number(rawData?.totalElements ?? content.length),
        size: Number(rawData?.size ?? size),
        number: Number(rawData?.number ?? page),
        first: Boolean(rawData?.first ?? page === 0),
        last: Boolean(rawData?.last ?? true),
        empty: Boolean(rawData?.empty ?? content.length === 0),
      };
    })();

    if (!params.signal) {
      inFlightVocabListRequests.set(cacheKey, requestPromise);
      requestPromise.finally(() => {
        inFlightVocabListRequests.delete(cacheKey);
      });
    }

    return requestPromise;
  },

  /**
   * Search vocabularies via backend search endpoints.
   * - SUBSCRIBED_USER -> GET /vocabs/private/search?query=...&page=...&size=... (returns VocabResponse[])
   * - Guest & free USER -> GET /vocabs/public/search?query=...&page=...&size=... (returns HiddenFieldVocabResponseDto[])
   */
  searchVocabs: async (
    query: string,
    page: number = 0,
    size: number = 20,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<VocabCard>> => {
    const usePrivate = isSubscribedSession();
    const url = usePrivate ? `${VOCAB_BASE}/private/search` : `${VOCAB_BASE}/public/search`;

    const res = await axiosInstance.get<any[]>(url, {
      params: {
        query,
        page,
        size,
      },
      signal,
    });

    const rawArray = extractPageArray(res.data);
    const content = rawArray.map((item) => mapToVocabCard(item));
    const hasMore = content.length >= size;

    return {
      content,
      totalPages: hasMore ? page + 2 : Math.max(1, page + 1),
      totalElements: page * size + content.length + (hasMore ? 1 : 0),
      size,
      number: page,
      first: page === 0,
      last: !hasMore,
      empty: content.length === 0,
    };
  },

  /**
   * Toggle bookmark state for any logged-in user (USER / SUBSCRIBED_USER / ADMIN).
   * POST /user/public/bookmarkVocab?vocabId={vocabId}
   */
  toggleBookmark: async (vocabId: number): Promise<string> => {
    const res = await axiosInstance.post<string>(`${USER_PUBLIC_BASE}/bookmarkVocab`, null, {
      params: { vocabId },
    });
    return typeof res.data === 'string' ? res.data : 'Bookmark updated successfully';
  },

  /**
   * Toggle learned state for any logged-in user (USER / SUBSCRIBED_USER / ADMIN).
   * POST /user/public/markVocabIsLearned?vocabId={vocabId}
   */
  toggleLearned: async (vocabId: number): Promise<string> => {
    const res = await axiosInstance.post<string>(`${USER_PUBLIC_BASE}/markVocabIsLearned`, null, {
      params: { vocabId },
    });
    return typeof res.data === 'string' ? res.data : 'Word status updated successfully';
  },

  /**
   * Get the subscribed user's bookmarked words (paginated Page<VocabResponse>).
   * GET /user/private/bookmarkedVocabs?page={page}&size={size}
   */
  getBookmarkedVocabs: async (
    page: number = 0,
    size: number = 10
  ): Promise<PaginatedResponse<VocabCard>> => {
    const res = await axiosInstance.get<PaginatedResponse<any> | any>(`${USER_PRIVATE_BASE}/bookmarkedVocabs`, {
      params: { page, size },
    });

    const rawData = res.data;
    const contentArray = extractPageArray(rawData);
    const content = contentArray.map((item) => mapToVocabCard(item, { isBookmarked: true }));

    return {
      content,
      totalPages: Number(rawData?.totalPages ?? 1),
      totalElements: Number(rawData?.totalElements ?? content.length),
      size: Number(rawData?.size ?? size),
      number: Number(rawData?.number ?? page),
      first: Boolean(rawData?.first ?? page === 0),
      last: Boolean(rawData?.last ?? true),
      empty: Boolean(rawData?.empty ?? content.length === 0),
    };
  },

  getBookmarked: async (page = 0, size = 50): Promise<VocabCard[]> => {
    const res = await vocabApi.getBookmarkedVocabs(page, size);
    return res.content;
  },

  /**
   * Get the subscribed user's learned words (paginated Page<VocabResponse>).
   * GET /user/private/learnedVocabs?page={page}&size={size}
   */
  getLearnedVocabs: async (
    page: number = 0,
    size: number = 10
  ): Promise<PaginatedResponse<VocabCard>> => {
    const res = await axiosInstance.get<PaginatedResponse<any> | any>(`${USER_PRIVATE_BASE}/learnedVocabs`, {
      params: { page, size },
    });

    const rawData = res.data;
    const contentArray = extractPageArray(rawData);
    const content = contentArray.map((item) => mapToVocabCard(item, { isLearned: true }));

    return {
      content,
      totalPages: Number(rawData?.totalPages ?? 1),
      totalElements: Number(rawData?.totalElements ?? content.length),
      size: Number(rawData?.size ?? size),
      number: Number(rawData?.number ?? page),
      first: Boolean(rawData?.first ?? page === 0),
      last: Boolean(rawData?.last ?? true),
      empty: Boolean(rawData?.empty ?? content.length === 0),
    };
  },

  getLearned: async (page = 0, size = 50): Promise<VocabCard[]> => {
    const res = await vocabApi.getLearnedVocabs(page, size);
    return res.content;
  },

  /**
   * Toggle practice queue state (client-compatible helper kept for AddToPracticeToggleButton / PracticeTabView).
   */
  togglePractice: async (vocabId: number): Promise<void> => {
    await axiosInstance.post(`/user/practice/${vocabId}`);
  },

  /**
   * Get practice queue (client-compatible helper kept for PracticeTabView).
   */
  getPracticeQueue: async (): Promise<VocabCard[]> => {
    const res = await axiosInstance.get<any>('/user/practice');
    const rawList = Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : [];
    return rawList.map((item: any) =>
      item && item.vocab && typeof item.vocab === 'object'
        ? item
        : mapToVocabCard(item)
    );
  },

  /**
   * Filter vocabulary cards by VocabType (WORD | PHRASE | IDIOM | PHRASAL_VERB).
   * - SUBSCRIBED_USER -> GET /user/private/filterByType (VocabCardResponseDto[])
   * - Free logged-in USER -> GET /user/public/filterByType (VocabCardResponseDto[])
   * - Unauthenticated guest -> NEVER calls /user/public/filterByType (requires auth);
   *   falls back to /vocabs/public/all + client-side filtering by vocabType.
   */
  filterVocabsByType: async ({
    vocabType,
    page = 0,
    size = 10,
    sortBy = 'id',
    signal,
  }: FilterVocabsByTypeParams): Promise<PaginatedResponse<VocabCard> & { hasMore: boolean }> => {
    const normalizedType = String(vocabType).trim().toUpperCase() as VocabType;

    if (!isAuthenticatedSession()) {
      const publicRes = await vocabApi.getVocabList({ page, size, sortBy, signal });
      const filtered = publicRes.content.filter(
        (card) => String(card.vocab.vocabType || '').toUpperCase() === normalizedType
      );
      const hasMore = !publicRes.last;
      return {
        ...publicRes,
        content: filtered,
        totalElements: filtered.length,
        empty: filtered.length === 0,
        hasMore,
      };
    }

    const url = isSubscribedSession()
      ? `${USER_PRIVATE_BASE}/filterByType`
      : `${USER_PUBLIC_BASE}/filterByType`;

    const res = await axiosInstance.get<any[]>(url, {
      params: {
        vocabType: normalizedType,
        page,
        size,
        sortBy,
      },
      signal,
    });

    const rawArray = extractPageArray(res.data);
    const content = rawArray.map((item) => mapToVocabCard(item));
    const hasMore = content.length === size;

    return {
      content,
      hasMore,
      totalPages: hasMore ? page + 2 : Math.max(1, page + 1),
      totalElements: page * size + content.length + (hasMore ? 1 : 0),
      size,
      number: page,
      first: page === 0,
      last: !hasMore,
      empty: content.length === 0,
    };
  },

  /**
   * Filter vocabulary cards by useCaseTag (SUBSCRIBED_USER only).
   * GET /user/private/filterVocab?useCaseTag={useCaseTag}&page={page}&size={size}&sortBy={sortBy}
   */
  filterVocabByUseCaseTag: async (
    useCaseTag: string,
    page: number = 0,
    size: number = 10,
    sortBy: string = 'id'
  ): Promise<PaginatedResponse<VocabCard>> => {
    const normalizedTag = useCaseTag.trim().toUpperCase();
    const res = await axiosInstance.get<PaginatedResponse<any> | any>(`${USER_PRIVATE_BASE}/filterVocab`, {
      params: {
        useCaseTag: normalizedTag,
        page,
        size,
        sortBy,
      },
    });

    const rawData = res.data;
    const contentArray = extractPageArray(rawData);
    const content = contentArray.map((item) => mapToVocabCard(item));

    return {
      content,
      totalPages: Number(rawData?.totalPages ?? 1),
      totalElements: Number(rawData?.totalElements ?? content.length),
      size: Number(rawData?.size ?? size),
      number: Number(rawData?.number ?? page),
      first: Boolean(rawData?.first ?? page === 0),
      last: Boolean(rawData?.last ?? true),
      empty: Boolean(rawData?.empty ?? content.length === 0),
    };
  },
};
