import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { InfoPageLayout } from '../components/layout/InfoPageLayout';

interface StepBullet {
  lead: string;
  text: string;
}

interface HowItWorksStep {
  stepNumber: string;
  title: string;
  description: string;
  bullets?: StepBullet[];
}

const STEPS: HowItWorksStep[] = [
  {
    stepNumber: '01',
    title: 'Explore Free Trial Words First',
    description:
      'No need to commit right away! As soon as you land on VocabMitra, you can browse a curated set of free trial words to see how our memory tricks work. Once you’re ready to unlock the full library and exam collections, just Sign In and choose a plan.',
  },
  {
    stepNumber: '02',
    title: 'Pick How You Want to Learn',
    description: 'There are two easy ways to study depending on what you need:',
    bullets: [
      {
        lead: 'General Vocabulary (Search & Learn):',
        text: 'Got a specific word stuck in your head? Just head to the General Vocab section, type it in, and instantly get its meaning, mnemonic, and usage.',
      },
      {
        lead: 'Exam-Wise Categories (PYQs):',
        text: 'Preparing for a specific exam? Jump straight into your exam category—like SSC, CUET, CAT, or GRE. Inside, you’ll find previous year question (PYQ) words that have actually appeared in past exams, so you focus only on what matters.',
      },
    ],
  },
  {
    stepNumber: '03',
    title: 'Crack Every Word with Smart Cards',
    description:
      'Every word on VocabMitra comes in a clean, easy-to-remember card that gives you everything you need at a glance:',
    bullets: [
      {
        lead: 'Word & Meaning:',
        text: 'Clear, simple definition.',
      },
      {
        lead: 'Hinglish Mnemonic:',
        text: 'A fun, relatable memory hook that makes the word click immediately—no rote memorization needed.',
      },
      {
        lead: 'Example Sentence:',
        text: 'See how the word is actually used in real life.',
      },
      {
        lead: 'Exam Tag:',
        text: 'Know right away which exams (like SSC, CAT, etc.) have asked that word before.',
      },
    ],
  },
  {
    stepNumber: '04',
    title: 'Save, Revise & Keep Your Streak Alive',
    description: 'When you’re signed in, VocabMitra turns into your personal revision buddy:',
    bullets: [
      {
        lead: 'Bookmark Words:',
        text: 'Hit save on any tricky word to build your own custom revision list.',
      },
      {
        lead: 'Revise Anytime:',
        text: 'Come back to your bookmarked words whenever you want a quick brush-up before your exam.',
      },
      {
        lead: 'Build Your Streak:',
        text: 'Show up, learn, and keep your study streak going day after day so staying consistent feels effortless.',
      },
    ],
  },
  {
    stepNumber: '05',
    title: 'Check the Card of the Day',
    description:
      'Not sure where to start today? Tap on Card of the Day for a fresh, random word every single day—a quick, zero-pressure habit to grow your vocabulary one word at a time.',
  },
];

export default function HowItWorksPage() {
  return (
    <InfoPageLayout
      eyebrow="Guide"
      title="How VocabMitra Works"
      subtitle="Learning vocabulary shouldn’t feel like memorizing a boring dictionary. VocabMitra makes tough English words stick in your head instantly—using simple, relatable Hinglish mnemonics and real exam questions. Here’s how to get started and make the most of it:"
    >
      <div className="space-y-6">
        {STEPS.map((step) => (
          <article
            key={step.stepNumber}
            className="rounded-3xl border border-line bg-cream-card p-6 sm:p-8 shadow-[0_10px_35px_rgba(0,0,0,0.05)] dark:shadow-[0_16px_45px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:-translate-y-0.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-500 font-space text-sm font-bold flex items-center justify-center shrink-0">
                {step.stepNumber}
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="font-bricolage text-xl sm:text-2xl font-bold text-ink tracking-tight mb-2.5">
                  {step.title}
                </h2>
                <p className="text-[15px] sm:text-base text-ink-soft font-inter leading-[1.7]">
                  {step.description}
                </p>

                {step.bullets && (
                  <ul className="mt-4 space-y-2.5 pl-0 list-none">
                    {step.bullets.map((bullet) => (
                      <li
                        key={bullet.lead}
                        className="flex items-start gap-2.5 text-[14.5px] sm:text-[15px] text-ink-soft font-inter leading-[1.65]"
                      >
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2.5 shrink-0"
                        />
                        <span>
                          <strong className="text-ink font-semibold">{bullet.lead}</strong>{' '}
                          {bullet.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </article>
        ))}

        {/* Pro Tip Callout */}
        <aside
          className="rounded-3xl border p-7 sm:p-9"
          style={{
            background: 'var(--mnemonic-bg)',
            borderColor: 'var(--mnemonic-border)',
          }}
        >
          <div
            className="inline-flex items-center gap-2 font-space text-xs font-bold uppercase tracking-wider mb-3"
            style={{ color: 'var(--mnemonic-label)' }}
          >
            <Sparkles size={15} />
            <span>Pro Tip for Fast Recall</span>
          </div>
          <p
            className="font-inter font-medium text-[15.5px] sm:text-[17px] leading-[1.7] m-0"
            style={{ color: 'var(--mnemonic-text)' }}
          >
            When you revise your saved words, always revise them with their mnemonics instead of just reading the definitions. Once your brain links a word to its Hinglish hook, remembering it becomes super easy—even under exam pressure!
          </p>
        </aside>

        {/* Bottom CTA */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Link
            to="/vocabulary"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold font-inter no-underline shadow-[0_4px_15px_rgba(249,115,22,0.35)] transition-all hover:-translate-y-0.5"
          >
            Browse Vocabulary
            <ArrowRight size={16} />
          </Link>
          <Link
            to="/plans"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-line bg-cream-card hover:bg-line text-ink text-sm font-bold font-inter no-underline transition-colors"
          >
            View Plans
          </Link>
        </div>
      </div>
    </InfoPageLayout>
  );
}
