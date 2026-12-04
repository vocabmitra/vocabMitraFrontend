import axiosInstance from '../axiosInstance';
import type {
  SubscriptionPlanUserResponse,
  SubscriptionOrderResponse,
  SubscriptionPaymentVerification,
  PaymentVerificationResponse,
} from '../../types';
import { ENABLE_MOCK_DATA } from '../../utils/constants';
import { logger } from '../../utils/logger';

const SUBSCRIPTION_BASE = '/subscription';

const FALLBACK_PUBLIC_PLANS: SubscriptionPlanUserResponse[] = [
  {
    subscriptionPlanId: 1,
    planName: 'Explore More',
    durationInMonths: 1,
    planPrice: 99,
  },
  {
    subscriptionPlanId: 2,
    planName: 'Go Further',
    durationInMonths: 3,
    planPrice: 249,
  },
  {
    subscriptionPlanId: 3,
    planName: 'Master Vocabulary',
    durationInMonths: 6,
    planPrice: 399,
  },
];

export const subscriptionApi = {
  /**
   * Fetch public subscription plans.
   * GET /subscription/public?page=0&size=10
   */
  getPublicPlans: async (
    page = 0,
    size = 10
  ): Promise<SubscriptionPlanUserResponse[]> => {
    try {
      const res = await axiosInstance.get<
        | SubscriptionPlanUserResponse[]
        | { data?: SubscriptionPlanUserResponse[]; content?: SubscriptionPlanUserResponse[] }
      >(`${SUBSCRIPTION_BASE}/public`, {
        params: { page, size },
      });

      const raw = res.data;
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw?.content)
        ? raw.content
        : [];

      return list.map((item) => ({
        subscriptionPlanId: Number(item.subscriptionPlanId),
        planName: String(item.planName || ''),
        durationInMonths: Number(item.durationInMonths),
        planPrice: Number(item.planPrice),
      }));
    } catch (err) {
      if (ENABLE_MOCK_DATA) {
        logger.warn('[subscriptionApi] GET /subscription/public failed, using fallback plans:', err);
        return [...FALLBACK_PUBLIC_PLANS];
      }
      throw err;
    }
  },

  /**
   * Create (or reuse existing CREATED) Razorpay order on backend.
   * POST /subscription/private/create-order
   */
  createOrder: async (
    subscriptionPlanId: number
  ): Promise<SubscriptionOrderResponse> => {
    const res = await axiosInstance.post<
      SubscriptionOrderResponse | { data?: SubscriptionOrderResponse }
    >(`${SUBSCRIPTION_BASE}/private/create-order`, { subscriptionPlanId });

    const raw = res.data;
    if (raw && 'data' in raw && raw.data) {
      return raw.data;
    }
    return raw as SubscriptionOrderResponse;
  },

  /**
   * Verify Razorpay signature and upgrade user role to SUBSCRIBED_USER.
   * POST /subscription/private/verify-payment
   */
  verifyPayment: async (
    payload: SubscriptionPaymentVerification
  ): Promise<PaymentVerificationResponse> => {
    const res = await axiosInstance.post<
      PaymentVerificationResponse | { data?: PaymentVerificationResponse }
    >(`${SUBSCRIPTION_BASE}/private/verify-payment`, payload);

    const raw = res.data;
    if (raw && 'data' in raw && raw.data) {
      return raw.data;
    }
    return raw as PaymentVerificationResponse;
  },
};
