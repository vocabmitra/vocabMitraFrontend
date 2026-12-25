import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { InfoPageLayout } from '../components/layout/InfoPageLayout';

interface FaqItem {
  id: string;
  question: string;
  answer: ReactNode;
}

interface FaqGroup {
  category: string;
  items: FaqItem[];
}

const SUPPORT_EMAIL_LINK = (
  <a
    href="mailto:vocabmitra@gmail.com"
    className="font-semibold text-orange-500 hover:text-orange-600 underline underline-offset-2"
  >
    vocabmitra@gmail.com
  </a>
);

const FAQ_GROUPS: FaqGroup[] = [
  {
    category: 'Learning & Features',
    items: [
      {
        id: 'try-before-paying',
        question: 'Can I try VocabMitra before paying?',
        answer: (
          <p className="m-0">
            Yes! You can browse a selection of free trial words as soon as you land on the site to see how our smart cards and Hinglish mnemonics work. Once you’re ready to unlock the full library and exam-wise collections, just Sign In and choose a monthly plan.
          </p>
        ),
      },
      {
        id: 'mnemonics-difference',
        question: 'How are VocabMitra’s mnemonics different from normal dictionaries?',
        answer: (
          <p className="m-0">
            Instead of long, boring definitions, every word comes with a short, relatable Hinglish mnemonic—a simple memory hook that connects the sound of the word to everyday language (for example, Lassitude → Lassi pi kar neend aati hai). It helps the meaning click on the first read without rote memorization.
          </p>
        ),
      },
      {
        id: 'card-contents',
        question: 'What’s included on each vocabulary card?',
        answer: (
          <ul className="m-0 pl-0 list-none space-y-2">
            {[
              'The word and its clear meaning',
              'A Hinglish mnemonic for instant recall',
              'An example sentence showing real usage',
              'Exam tags (like SSC, CAT, etc.) so you know where the word has appeared before',
            ].map((bullet) => (
              <li key={bullet} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ),
      },
      {
        id: 'card-of-the-day',
        question: 'What is the Card of the Day?',
        answer: (
          <p className="m-0">
            Card of the Day gives you a fresh, random word every single day—a quick, no-pressure way to build your vocabulary one word at a time.
          </p>
        ),
      },
      {
        id: 'best-way-to-revise',
        question: 'What’s the best way to revise words so I don’t forget them?',
        answer: (
          <p className="m-0">
            Bookmark any tricky words while studying, and when you revise them later, always revise them along with their mnemonics instead of just reading the definitions. Once your brain links the word to its hook, recall becomes super fast—even under exam pressure!
          </p>
        ),
      },
    ],
  },
  {
    category: 'Accounts & Features',
    items: [
      {
        id: 'sign-in-benefits',
        question: 'What do I get when I Sign In?',
        answer: (
          <p className="m-0">
            Signing in unlocks your personal revision tools: you can bookmark words, build a custom revision list, and track your daily study streaks to stay consistent.
          </p>
        ),
      },
    ],
  },
  {
    category: 'Plans, Payments & Refunds',
    items: [
      {
        id: 'how-pricing-works',
        question: 'How does pricing work?',
        answer: (
          <p className="m-0">
            VocabMitra offers monthly-based access plans. All prices shown at checkout are final—we are currently not GST-registered, so no extra GST is added to your total.
          </p>
        ),
      },
      {
        id: 'auto-renewal',
        question: 'Will my plan auto-renew every month?',
        answer: (
          <p className="m-0">
            No. We never auto-renew or automatically charge your card or UPI. When your monthly plan ends, you can renew manually whenever you want to continue learning.
          </p>
        ),
      },
      {
        id: 'payment-methods',
        question: 'Which payment methods do you accept, and when do I get access?',
        answer: (
          <p className="m-0">
            All payments are processed securely through Razorpay (UPI, debit/credit cards, net banking, and supported wallets). As soon as your payment succeeds, your plan unlocks instantly.
          </p>
        ),
      },
      {
        id: 'deducted-no-access',
        question: 'Money was deducted from my account, but my access didn’t unlock. What should I do?',
        answer: (
          <p className="m-0">
            Sometimes bank or UPI servers take a moment to confirm a payment. Just email us at{' '}
            {SUPPORT_EMAIL_LINK} with your registered account email and your Razorpay payment ID or screenshot, and we’ll sort it out within 2 hours.
          </p>
        ),
      },
      {
        id: 'refund-cancellation',
        question: 'Can I get a refund or cancel my plan?',
        answer: (
          <p className="m-0">
            Because VocabMitra is a digital platform and lets you test free trial words before subscribing, all payments are strictly non-refundable. However, if you ever face a duplicate payment or a confirmed technical error where you were charged twice, email {SUPPORT_EMAIL_LINK} and we’ll resolve it promptly.
          </p>
        ),
      },
    ],
  },
  {
    category: 'Support',
    items: [
      {
        id: 'contact-support',
        question: 'How can I contact VocabMitra if I need help?',
        answer: (
          <p className="m-0">
            Email us anytime at {SUPPORT_EMAIL_LINK}—we’re happy to help!
          </p>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  const [openId, setOpenId] = useState<string | null>('try-before-paying');

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <InfoPageLayout
      eyebrow="Help Center"
      title="Frequently Asked Questions"
      subtitle="Everything you need to know about VocabMitra's memory hooks, free trial access, plans, and Razorpay billing."
    >
      <div className="space-y-10">
        {FAQ_GROUPS.map((group) => (
          <section key={group.category} aria-label={group.category}>
            <h2 className="font-space text-xs font-bold uppercase tracking-[0.08em] text-ink-soft mb-4">
              {group.category}
            </h2>

            <div className="rounded-3xl border border-line bg-cream-card overflow-hidden divide-y divide-line shadow-[0_10px_35px_rgba(0,0,0,0.05)] dark:shadow-[0_16px_45px_rgba(0,0,0,0.45)]">
              {group.items.map((item) => {
                const isOpen = openId === item.id;
                const triggerId = `faq-trigger-${item.id}`;
                const panelId = `faq-panel-${item.id}`;

                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      id={triggerId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left bg-transparent border-none cursor-pointer transition-colors hover:bg-line/50"
                    >
                      <span className="font-bricolage text-[17px] sm:text-lg font-bold text-ink leading-snug">
                        {item.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-ink-soft shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-orange-500' : ''
                        }`}
                      />
                    </button>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-6 pb-5 pt-0.5 text-[14.5px] sm:text-[15px] text-ink-soft font-inter leading-[1.7]">
                          {item.answer}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </InfoPageLayout>
  );
}
