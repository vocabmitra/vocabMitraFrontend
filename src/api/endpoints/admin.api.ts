import axios from 'axios';
import axiosInstance from '../axiosInstance';
import type {
  Vocab,
  SubscriptionPlanAdminRequest,
  SubscriptionPlanAdminResponse,
} from '../../types';
import { ENABLE_MOCK_DATA } from '../../utils/constants';
import { logger } from '../../utils/logger';
import { getMockSubscriptionPlans, setMockSubscriptionPlans } from '../mock/fixtures/subscriptionFixtures';

export interface VocabInput {
  id?: number;
  vocab: string;
  vocabType: string;
  useCaseTag: string;
  trick: string;
  meaning: string;
  example: string;
  message?: string;
  isPremium?: boolean;
}

export interface AdminCategoryItem {
  id: string;
  name: string;
  description: string;
  count: number;
}

// Fixed Vocab Types matching VOCAB_TYPES = ['WORD', 'PHRASE', 'IDIOM', 'PHRASAL_VERB'] as const
export const FIXED_VOCAB_TYPES: AdminCategoryItem[] = [
  { id: '1', name: 'WORD', description: 'Single vocabulary term', count: 0 },
  { id: '2', name: 'PHRASE', description: 'Multi-word expression', count: 0 },
  { id: '3', name: 'IDIOM', description: 'Figurative expression', count: 0 },
  { id: '4', name: 'PHRASAL_VERB', description: 'Verb combined with preposition or adverb', count: 0 },
];

let mockUseCaseTags: AdminCategoryItem[] = [
  { id: '1', name: 'CAT', description: 'Common Admission Test vocabulary', count: 15 },
  { id: '2', name: 'CUET', description: 'Central Universities Entrance Test', count: 10 },
  { id: '3', name: 'GRE', description: 'Graduate Record Examination', count: 14 },
  { id: '4', name: 'SSC', description: 'Staff Selection Commission', count: 7 },
  { id: '5', name: 'UPSC', description: 'Civil Services Examination', count: 8 },
];

// Initial Mock Vocabulary Data
let mockVocabs: (Vocab & { message?: string })[] = [
  {
    id: 40,
    vocab: 'Bear in mind',
    vocabType: 'PHRASE' as any,
    useCaseTag: 'CAT, CUET',
    trick: 'A bear holding a glowing lightbulb in its head.',
    meaning: 'To remember a piece of information when making a decision or thinking about a matter.',
    example: 'Bear in mind that the API rate limit resets every hour.',
    message: 'Commonly tested in CUET & CAT reading comprehension.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 39,
    vocab: 'In the grand scheme of things',
    vocabType: 'PHRASE' as any,
    useCaseTag: 'GRE, CAT',
    trick: 'Looking at the whole universe instead of just Earth.',
    meaning: 'Putting things into perspective by looking at the complete picture.',
    example: "A failing grade on one quiz isn't going to ruin your life in the grand scheme of things.",
    message: 'Idiomatic transition phrase.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 38,
    vocab: 'Aberration',
    vocabType: 'WORD' as any,
    useCaseTag: 'GRE, CAT',
    trick: 'Ab + Erration -> Abnormal error',
    meaning: 'A departure from what is normal, usual, or expected, typically one that is unwelcome.',
    example: 'They described the outburst as an aberration in his usually calm demeanor.',
    message: 'High frequency GRE word.',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 37,
    vocab: 'Ephemeral',
    vocabType: 'WORD' as any,
    useCaseTag: 'GRE, UPSC',
    trick: 'E-PHONAL -> phone battery life is ephemeral',
    meaning: 'Lasting for a very short time; fleeting or transient.',
    example: 'Fame in the digital age can be remarkably ephemeral.',
    message: null as any,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 36,
    vocab: 'Ubiquitous',
    vocabType: 'WORD' as any,
    useCaseTag: 'CAT, GRE',
    trick: 'U-BI-QUIT-US -> You are everywhere and wont quit us!',
    meaning: 'Present, appearing, or found everywhere.',
    example: 'Smartphones have become ubiquitous in modern society.',
    message: null as any,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 35,
    vocab: 'Bite the bullet',
    vocabType: 'IDIOM' as any,
    useCaseTag: 'CUET, SSC',
    trick: 'Biting a bullet before a tough surgery without anesthesia.',
    meaning: 'To face a difficult or unpleasant situation with courage and fortitude.',
    example: 'I decided to bite the bullet and finish writing the report tonight.',
    message: null as any,
    updatedAt: new Date().toISOString(),
  },
];

export type AdminVocabItem = Vocab & { message?: string };

export interface AdminPaginatedVocabResponse {
  content: AdminVocabItem[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

function normalizeAdminVocab(item: any): AdminVocabItem {
  return {
    id: Number(item.id),
    vocab: String(item.vocab || item.word || ''),
    vocabType: item.vocabType || 'WORD',
    useCaseTag: String(item.useCaseTag || '').trim().toUpperCase(),
    trick: item.trick || '',
    meaning: item.meaning || '',
    example: item.example || '',
    message: item.message ?? undefined,
    isPremium: Boolean(item.isPremium),
    updatedAt: item.updatedAt ? String(item.updatedAt) : new Date().toISOString(),
  };
}

export const adminApi = {
  /**
   * Get list of vocabulary entries for Admin Console with pagination details.
   * GET /admin/allVocabs?page={page}&size={size}&sortBy=id
   */
  getVocabs: async (
    page = 0,
    size = 10,
    sortBy = 'id',
    signal?: AbortSignal
  ): Promise<AdminPaginatedVocabResponse> => {
    const pageNum = typeof page === 'number' && !isNaN(page) ? page : 0;
    const sizeNum = typeof size === 'number' && !isNaN(size) ? size : 10;

    try {
      const res = await axiosInstance.get<any>('/admin/allVocabs', {
        params: { page: pageNum, size: sizeNum, sortBy },
        signal,
      });
      const rawData = res.data;
      const contentArray = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.content)
          ? rawData.content
          : Array.isArray(rawData?.data)
            ? rawData.data
            : Array.isArray(rawData?.data?.content)
              ? rawData.data.content
              : [];

      const list: AdminVocabItem[] = contentArray.map(normalizeAdminVocab);

      const totalElements = Number(rawData?.totalElements ?? rawData?.data?.totalElements ?? list.length);
      const totalPages = Number(rawData?.totalPages ?? rawData?.data?.totalPages ?? Math.max(1, Math.ceil(totalElements / sizeNum)));
      const currentPage = Number(rawData?.number ?? rawData?.page ?? pageNum);

      return {
        content: list,
        totalElements,
        totalPages,
        number: currentPage,
        size: sizeNum,
        first: currentPage === 0,
        last: currentPage >= totalPages - 1,
      };
    } catch (e) {
      if (axios.isCancel(e) || signal?.aborted) {
        throw e;
      }
      if (ENABLE_MOCK_DATA) {
        logger.warn('[adminApi] GET /admin/allVocabs failed, using fallback mock dataset:', e);
      } else {
        throw e;
      }
    }
    const totalElements = mockVocabs.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / sizeNum));
    const sliced = [...mockVocabs].slice(pageNum * sizeNum, (pageNum + 1) * sizeNum);
    return {
      content: sliced,
      totalElements,
      totalPages,
      number: pageNum,
      size: sizeNum,
      first: pageNum === 0,
      last: pageNum >= totalPages - 1,
    };
  },

  /**
   * Search vocabulary entries for Admin Console.
   * GET /admin/serach?query={query}&page={page}&size={size}
   * Note: Backend endpoint is spelled `/admin/serach` and returns VocabResponse[].
   */
  searchVocabsForAdmin: async (
    query: string,
    page = 0,
    size = 10,
    signal?: AbortSignal
  ): Promise<AdminVocabItem[]> => {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const pageNum = typeof page === 'number' && !isNaN(page) && page >= 0 ? page : 0;
    const sizeNum = typeof size === 'number' && !isNaN(size) && size > 0 ? size : 10;

    try {
      const res = await axiosInstance.get<any>('/admin/serach', {
        params: { query: trimmed, page: pageNum, size: sizeNum },
        signal,
      });
      const rawData = res.data;
      const list = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.content)
          ? rawData.content
          : Array.isArray(rawData?.data)
            ? rawData.data
            : [];
      return list.map(normalizeAdminVocab);
    } catch (e) {
      if (axios.isCancel(e) || signal?.aborted) {
        throw e;
      }
      if (ENABLE_MOCK_DATA) {
        logger.warn('[adminApi] GET /admin/serach failed, using fallback mock search:', e);
      } else {
        throw e;
      }
    }

    const q = trimmed.toLowerCase();
    const matches = mockVocabs.filter(
      (item) =>
        item.vocab.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.trick && item.trick.toLowerCase().includes(q))
    );
    return matches.slice(pageNum * sizeNum, (pageNum + 1) * sizeNum);
  },

  createVocab: async (input: VocabInput): Promise<Vocab & { message?: string }> => {
    const payload = {
      vocab: String(input.vocab || '').trim(),
      vocabType: String(input.vocabType || 'WORD').toUpperCase().trim(),
      useCaseTag: String(input.useCaseTag || '').trim().toUpperCase(),
      trick: String(input.trick || '').trim(),
      meaning: String(input.meaning || '').trim(),
      example: String(input.example || '').trim(),
      message: input.message ? String(input.message).trim() : '',
      isPremium: Boolean(input.isPremium),
    };

    try {
      const res = await axiosInstance.post<any>('/admin/addVocab', payload);
      const created = res.data?.data ?? res.data;
      if (created && (created.id !== undefined || created.vocab)) {
        const newVocab = {
          id: Number(created.id),
          vocab: String(created.vocab || payload.vocab),
          vocabType: (created.vocabType || payload.vocabType) as any,
          useCaseTag: String(created.useCaseTag ?? payload.useCaseTag).toUpperCase(),
          trick: String(created.trick ?? payload.trick),
          meaning: String(created.meaning ?? payload.meaning),
          example: String(created.example ?? payload.example),
          message: created.message ?? payload.message ?? undefined,
          isPremium: Boolean(created.isPremium ?? payload.isPremium),
          updatedAt: created.updatedAt ? String(created.updatedAt) : new Date().toISOString(),
        };
        mockVocabs = [newVocab, ...mockVocabs];
        return newVocab;
      }
    } catch (e) {
      if (ENABLE_MOCK_DATA) {
        logger.warn('[adminApi] POST /admin/addVocab failed, using local fallback:', e);
      } else {
        throw e;
      }
    }
    const newId = mockVocabs.length > 0 ? Math.max(...mockVocabs.map((v) => v.id)) + 1 : 1;
    const newVocab = {
      id: newId,
      vocab: payload.vocab,
      vocabType: payload.vocabType as any,
      useCaseTag: payload.useCaseTag,
      trick: payload.trick,
      meaning: payload.meaning,
      example: payload.example,
      message: payload.message || undefined,
      isPremium: payload.isPremium,
      updatedAt: new Date().toISOString(),
    };
    mockVocabs = [newVocab, ...mockVocabs];
    return newVocab;
  },

  updateVocab: async (id: number, input: VocabInput): Promise<Vocab & { message?: string }> => {
    // Only send fields supported by Spring Boot switch statement (do NOT include 'id' in body)
    const payload: Record<string, string | boolean> = {
      vocab: String(input.vocab || '').trim(),
      vocabType: String(input.vocabType || 'WORD').toUpperCase().trim(),
      useCaseTag: String(input.useCaseTag || '').trim().toUpperCase(),
      trick: String(input.trick || '').trim(),
      meaning: String(input.meaning || '').trim(),
      example: String(input.example || '').trim(),
      message: String(input.message || '').trim(),
      isPremium: Boolean(input.isPremium),
    };

    try {
      const res = await axiosInstance.patch<any>('/admin/update', payload, {
        params: { id },
      });
      const updated = res.data?.data ?? res.data;
      if (updated && (updated.id !== undefined || updated.vocab)) {
        const item: Vocab & { message?: string } = {
          id: Number(updated.id ?? id),
          vocab: String(updated.vocab || payload.vocab),
          vocabType: (updated.vocabType || payload.vocabType) as any,
          useCaseTag: String(updated.useCaseTag ?? payload.useCaseTag).toUpperCase(),
          trick: String(updated.trick ?? payload.trick),
          meaning: String(updated.meaning ?? payload.meaning),
          example: String(updated.example ?? payload.example),
          message: updated.message ?? payload.message ?? undefined,
          isPremium: Boolean(updated.isPremium ?? payload.isPremium),
          updatedAt: updated.updatedAt ? String(updated.updatedAt) : new Date().toISOString(),
        };
        const idx = mockVocabs.findIndex((v) => v.id === id);
        if (idx !== -1) mockVocabs[idx] = item;
        return item;
      }
    } catch (e) {
      if (ENABLE_MOCK_DATA) {
        logger.warn('[adminApi] PATCH /admin/update failed, using local fallback:', e);
      } else {
        throw e;
      }
    }
    const idx = mockVocabs.findIndex((v) => v.id === id);
    if (idx === -1) {
      const fallbackItem = {
        id,
        vocab: String(payload.vocab),
        vocabType: payload.vocabType as any,
        useCaseTag: String(payload.useCaseTag),
        trick: String(payload.trick),
        meaning: String(payload.meaning),
        example: String(payload.example),
        message: payload.message ? String(payload.message) : undefined,
        isPremium: Boolean(payload.isPremium),
        updatedAt: new Date().toISOString(),
      };
      return fallbackItem;
    }

    const updated = {
      ...mockVocabs[idx],
      vocab: String(payload.vocab),
      vocabType: payload.vocabType as any,
      useCaseTag: String(payload.useCaseTag),
      trick: String(payload.trick),
      meaning: String(payload.meaning),
      example: String(payload.example),
      message: payload.message ? String(payload.message) : undefined,
      isPremium: Boolean(payload.isPremium),
      updatedAt: new Date().toISOString(),
    };
    mockVocabs[idx] = updated;
    return updated;
  },

  // --- Fixed Vocab Types ---
  getVocabTypes: async (): Promise<AdminCategoryItem[]> => {
    return FIXED_VOCAB_TYPES.map((t) => ({
      ...t,
      count: mockVocabs.filter((v) => v.vocabType.toUpperCase() === t.name).length,
    }));
  },

  // --- Taxonomy (Use Case Tags) ---
  getUseCaseTags: async (): Promise<AdminCategoryItem[]> => {
    return [...mockUseCaseTags];
  },

  // --- Subscription Plans CRUD ---
  /**
   * GET /admin/allSubscriptionPlans
   */
  getSubscriptionPlans: async (): Promise<SubscriptionPlanAdminResponse[]> => {
    try {
      const res = await axiosInstance.get<
        SubscriptionPlanAdminResponse[] | { data?: SubscriptionPlanAdminResponse[] }
      >('/admin/allSubscriptionPlans');
      const raw = res.data;
      const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
      return list.map((p) => ({
        subscriptionPlanId: Number(p.subscriptionPlanId),
        planName: String(p.planName || ''),
        durationInMonths: Number(p.durationInMonths),
        planPrice: Number(p.planPrice),
        referralPointsRequired: Number(p.referralPointsRequired ?? 50),
        orderCount: p.orderCount !== undefined ? Number(p.orderCount) : 0,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        updatedByAdmin: p.updatedByAdmin,
        createdByAdmin: p.createdByAdmin,
      }));
    } catch (e) {
      if (ENABLE_MOCK_DATA) {
        logger.warn('[adminApi] GET /admin/allSubscriptionPlans failed, using mock plans:', e);
        return getMockSubscriptionPlans();
      }
      throw e;
    }
  },

  /**
   * POST /admin/addSubscriptionPlan
   */
  addSubscriptionPlan: async (
    input: SubscriptionPlanAdminRequest
  ): Promise<SubscriptionPlanAdminResponse> => {
    const payload: SubscriptionPlanAdminRequest = {
      planName: input.planName.trim(),
      durationInMonths: Number(input.durationInMonths),
      planPrice: Number(input.planPrice),
      referralPointsRequired: Number(input.referralPointsRequired ?? 50),
    };
    try {
      const res = await axiosInstance.post<
        SubscriptionPlanAdminResponse | { data?: SubscriptionPlanAdminResponse }
      >('/admin/addSubscriptionPlan', payload);
      const raw = res.data;
      const created = raw && 'data' in raw && raw.data ? raw.data : (raw as SubscriptionPlanAdminResponse);
      setMockSubscriptionPlans([...getMockSubscriptionPlans(), created]);
      return created;
    } catch (e) {
      if (!ENABLE_MOCK_DATA) throw e;
      logger.warn('[adminApi] POST /admin/addSubscriptionPlan failed, using local fallback:', e);
    }
    const existing = getMockSubscriptionPlans();
    const nextId =
      existing.length > 0
        ? Math.max(...existing.map((p) => p.subscriptionPlanId)) + 1
        : 1;
    const fallback: SubscriptionPlanAdminResponse = {
      subscriptionPlanId: nextId,
      planName: payload.planName,
      durationInMonths: payload.durationInMonths,
      planPrice: payload.planPrice,
      referralPointsRequired: payload.referralPointsRequired,
      orderCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setMockSubscriptionPlans([...existing, fallback]);
    return fallback;
  },

  /**
   * PATCH /admin/updateSubscriptionPlan?subscriptionPlanId={id}
   */
  updateSubscriptionPlan: async (
    subscriptionPlanId: number,
    updates: Partial<SubscriptionPlanAdminRequest>
  ): Promise<SubscriptionPlanAdminResponse> => {
    const payload: Record<string, string | number> = {};
    if (updates.planName !== undefined) payload.planName = updates.planName.trim();
    if (updates.durationInMonths !== undefined) payload.durationInMonths = Number(updates.durationInMonths);
    if (updates.planPrice !== undefined) payload.planPrice = Number(updates.planPrice);
    if (updates.referralPointsRequired !== undefined) {
      payload.referralPointsRequired = Number(updates.referralPointsRequired);
    }

    try {
      const res = await axiosInstance.patch<
        SubscriptionPlanAdminResponse | { data?: SubscriptionPlanAdminResponse }
      >('/admin/updateSubscriptionPlan', payload, {
        params: { subscriptionPlanId },
      });
      const raw = res.data;
      const updated = raw && 'data' in raw && raw.data ? raw.data : (raw as SubscriptionPlanAdminResponse);
      setMockSubscriptionPlans(
        getMockSubscriptionPlans().map((p) =>
          p.subscriptionPlanId === subscriptionPlanId ? updated : p
        )
      );
      return updated;
    } catch (e) {
      if (!ENABLE_MOCK_DATA) throw e;
      logger.warn('[adminApi] PATCH /admin/updateSubscriptionPlan failed, using local fallback:', e);
    }
    const current = getMockSubscriptionPlans();
    const existing = current.find((p) => p.subscriptionPlanId === subscriptionPlanId);
    const updated: SubscriptionPlanAdminResponse = {
      subscriptionPlanId,
      planName: (payload.planName as string) ?? existing?.planName ?? 'Plan',
      durationInMonths: (payload.durationInMonths as number) ?? existing?.durationInMonths ?? 1,
      planPrice: (payload.planPrice as number) ?? existing?.planPrice ?? 100,
      referralPointsRequired:
        (payload.referralPointsRequired as number) ?? existing?.referralPointsRequired ?? 50,
      orderCount: existing?.orderCount ?? 0,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setMockSubscriptionPlans(
      current.map((p) => (p.subscriptionPlanId === subscriptionPlanId ? updated : p))
    );
    return updated;
  },

  /**
   * DELETE /admin/deleteSubscriptionPlan?subscriptionPlanId={id}
   */
  deleteSubscriptionPlan: async (subscriptionPlanId: number): Promise<void> => {
    try {
      await axiosInstance.delete('/admin/deleteSubscriptionPlan', {
        params: { subscriptionPlanId },
      });
      setMockSubscriptionPlans(
        getMockSubscriptionPlans().filter((p) => p.subscriptionPlanId !== subscriptionPlanId)
      );
      return;
    } catch (e) {
      if (!ENABLE_MOCK_DATA) throw e;
      logger.warn('[adminApi] DELETE /admin/deleteSubscriptionPlan failed, using local fallback:', e);
    }
    setMockSubscriptionPlans(
      getMockSubscriptionPlans().filter((p) => p.subscriptionPlanId !== subscriptionPlanId)
    );
  },
};

