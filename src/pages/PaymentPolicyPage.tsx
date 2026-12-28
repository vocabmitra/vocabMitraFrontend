import { AlertCircle, Mail } from 'lucide-react';
import { InfoPageLayout } from '../components/layout/InfoPageLayout';

const SUPPORT_EMAIL = 'vocabmitra@gmail.com';

export default function PaymentPolicyPage() {
  return (
    <InfoPageLayout
      eyebrow="Legal & Billing"
      title="Payment & Refund Policy"
      meta={
        <span>
          Effective Date: December 17, 2026 · Business Name: VocabMitra · Support Email:{' '}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="text-orange-500 hover:text-orange-600 underline underline-offset-2 font-bold"
          >
            {SUPPORT_EMAIL}
          </a>
        </span>
      }
      subtitle="Thank you for choosing VocabMitra! This Payment Policy explains how payments, billing, access, and refunds work on our platform. By purchasing a plan on VocabMitra, you agree to the terms below."
    >
      <article className="rounded-3xl border border-line bg-cream-card p-7 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.06)] dark:shadow-[0_16px_45px_rgba(0,0,0,0.45)] space-y-8 font-inter text-[15px] sm:text-[15.5px] text-ink-soft leading-[1.75]">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="font-bricolage text-xl sm:text-2xl font-bold text-ink tracking-tight m-0">
            1. Plans & Pricing
          </h2>
          <ul className="pl-0 list-none space-y-2 m-0">
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>VocabMitra offers monthly-based access plans.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                Before making any payment, visitors can explore a selection of free trial words to understand how our platform and Hinglish mnemonics work.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                All prices shown at checkout are inclusive of applicable charges/taxes (VocabMitra is currently not GST-registered, so no additional GST is added to your checkout total).
              </span>
            </li>
          </ul>
        </section>

        <hr className="border-line" />

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="font-bricolage text-xl sm:text-2xl font-bold text-ink tracking-tight m-0">
            2. Payment Method & Security
          </h2>
          <ul className="pl-0 list-none space-y-2 m-0">
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>All payments are processed securely through Razorpay.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                Depending on what Razorpay enables for your device, you may pay using UPI, debit/credit cards, net banking, or supported wallets.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                VocabMitra does not store your card details, UPI PIN, or bank login credentials on our servers.
              </span>
            </li>
          </ul>
        </section>

        <hr className="border-line" />

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="font-bricolage text-xl sm:text-2xl font-bold text-ink tracking-tight m-0">
            3. Instant Access
          </h2>
          <p className="m-0">
            As soon as your payment is successfully confirmed by Razorpay, your paid plan activates instantly, giving you immediate access to the full vocabulary library, exam-wise PYQ categories, bookmarking, and revision features.
          </p>
        </section>

        <hr className="border-line" />

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="font-bricolage text-xl sm:text-2xl font-bold text-ink tracking-tight m-0">
            4. No Auto-Renewal
          </h2>
          <ul className="pl-0 list-none space-y-2 m-0">
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                We do not auto-renew monthly plans. Your card or UPI will never be charged automatically for the next month.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                When your monthly plan ends, you can simply choose to renew manually whenever you want to continue learning.
              </span>
            </li>
          </ul>
        </section>

        <hr className="border-line" />

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="font-bricolage text-xl sm:text-2xl font-bold text-ink tracking-tight m-0">
            5. Failed or Pending Payments
          </h2>
          <ul className="pl-0 list-none space-y-2 m-0">
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                Sometimes a bank or UPI server delays confirmation even if money is deducted from your account.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                If your amount was deducted but your access did not unlock, please email us at{' '}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-semibold text-orange-500 hover:text-orange-600 underline underline-offset-2"
                >
                  {SUPPORT_EMAIL}
                </a>{' '}
                with your registered account email and Razorpay payment ID/screenshot.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>Our team will verify and sort it out within 2 hours.</span>
            </li>
          </ul>
        </section>

        <hr className="border-line" />

        {/* Section 6 */}
        <section className="space-y-4">
          <h2 className="font-bricolage text-xl sm:text-2xl font-bold text-ink tracking-tight m-0">
            6. Refund & Cancellation Policy
          </h2>
          <ul className="pl-0 list-none space-y-2 m-0">
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                Because VocabMitra is a digital educational platform and provides free trial words so you can try the service before paying, all payments are strictly non-refundable.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0" />
              <span>
                Once a monthly plan is purchased and access is granted, we do not offer partial or full refunds or cancellations.
              </span>
            </li>
          </ul>

          <div
            className="rounded-2xl border p-5 flex items-start gap-3"
            style={{
              background: 'var(--mnemonic-bg)',
              borderColor: 'var(--mnemonic-border)',
            }}
          >
            <AlertCircle
              size={18}
              className="shrink-0 mt-0.5"
              style={{ color: 'var(--mnemonic-label)' }}
            />
            <p
              className="m-0 text-[14.5px] sm:text-[15px] font-medium leading-relaxed"
              style={{ color: 'var(--mnemonic-text)' }}
            >
              <strong>Note:</strong> In the rare event of a duplicate payment or a confirmed technical error where money was deducted twice for the same plan, please contact us at{' '}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-bold underline underline-offset-2"
                style={{ color: 'var(--mnemonic-text)' }}
              >
                {SUPPORT_EMAIL}
              </a>{' '}
              and we will resolve it promptly.
            </p>
          </div>
        </section>

        <hr className="border-line" />

        {/* Section 7 */}
        <section className="space-y-3">
          <h2 className="font-bricolage text-xl sm:text-2xl font-bold text-ink tracking-tight m-0">
            7. Contact Us
          </h2>
          <p className="m-0">
            If you have any questions or run into any issue with a payment, reach out to us anytime:
          </p>
          <p className="m-0">
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-flex items-center gap-2 font-semibold text-orange-500 hover:text-orange-600 no-underline"
            >
              <Mail size={16} />
              <span>Email: {SUPPORT_EMAIL}</span>
            </a>
          </p>
        </section>
      </article>
    </InfoPageLayout>
  );
}
