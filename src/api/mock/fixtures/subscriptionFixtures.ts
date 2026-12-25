import type { SubscriptionPlanAdminResponse } from '../../../types';

const INITIAL_MOCK_PLANS: SubscriptionPlanAdminResponse[] = [
  {
    subscriptionPlanId: 1,
    planName: 'Explore More',
    durationInMonths: 1,
    planPrice: 100,
    referralPointsRequired: 100,
    orderCount: 18,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    subscriptionPlanId: 2,
    planName: 'Go Further',
    durationInMonths: 3,
    planPrice: 249,
    referralPointsRequired: 250,
    orderCount: 42,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    subscriptionPlanId: 3,
    planName: 'Master Vocabulary',
    durationInMonths: 6,
    planPrice: 399,
    referralPointsRequired: 400,
    orderCount: 25,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let mockPlans: SubscriptionPlanAdminResponse[] = [...INITIAL_MOCK_PLANS];

export function getMockSubscriptionPlans(): SubscriptionPlanAdminResponse[] {
  return [...mockPlans];
}

export function setMockSubscriptionPlans(next: SubscriptionPlanAdminResponse[]): void {
  mockPlans = [...next];
}
