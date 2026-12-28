import { Link } from 'react-router-dom';
import { ArrowRight, HeartHandshake, Lightbulb, Sparkles } from 'lucide-react';
import { InfoPageLayout } from '../components/layout/InfoPageLayout';

interface SectionBullet {
  lead: string;
  text: string;
}

interface ApproachSection {
  id: string;
  heading: string;
  paragraphs: string[];
  callout?: {
    label: string;
    text: string;
  };
  afterCalloutParagraphs?: string[];
  bullets?: SectionBullet[];
}

const APPROACH_SECTIONS: ApproachSection[] = [
  {
    id: 'memory-hooks',
    heading: '1. Memory Hooks Over Boring Definitions',
    paragraphs: [
      'Instead of throwing heavy, formal definitions at you, every word on VocabMitra is paired with a short, relatable Hinglish mnemonic. By breaking tricky English words down into everyday sounds and phrases you already use, your brain forms an instant mental shortcut.',
    ],
    callout: {
      label: 'Example',
      text: 'Example: Lassitude → Lassi pi kar neend aati hai (so it clicks right away: tiredness, lack of energy).',
    },
    afterCalloutParagraphs: [
      'No long stories, no confusing grammar rules—just punchy, peer-friendly hooks that stick on the very first read.',
    ],
  },
  {
    id: 'exam-focused',
    heading: '2. Focus on What Exams Actually Ask',
    paragraphs: [
      'Your time before an exam is precious. You don’t need 50,000 random words you’ll never see again. That’s why we organize our library exam-wise (like SSC, CUET, CAT, and GRE), focusing heavily on Previous Year Questions (PYQs). Every card comes tagged with the exact exams where that word has appeared before, so you always know you’re studying smart.',
    ],
  },
  {
    id: 'habit-friendly',
    heading: '3. Keep It Short, Visual & Habit-Friendly',
    paragraphs: [
      'Consistency beats cramming every single time. Everything about VocabMitra is designed for quick, low-pressure daily learning:',
    ],
    bullets: [
      {
        lead: 'Clean Smart Cards:',
        text: 'Just the essentials—Word, Meaning, Hinglish Mnemonic, Example Sentence, and Exam Tag.',
      },
      {
        lead: 'Daily Momentum:',
        text: 'Features like Card of the Day and study streaks make it easy to show up for even two minutes a day.',
      },
      {
        lead: 'Active Revision:',
        text: 'Bookmark the words that trip you up and revise them along with their mnemonics to lock them into long-term memory.',
      },
    ],
  },
];

export default function OurApproachPage() {
  return (
    <InfoPageLayout
      eyebrow="About VocabMitra"
      title="Our Approach"
      subtitle={
        <div className="space-y-4">
          <p>
            Most students struggle with vocabulary for the same reason: rote memorization doesn’t work. You can read a dictionary page ten times before an exam, and the moment you sit in the exam hall, your mind goes blank.
          </p>
          <p>
            We built VocabMitra to fix that. Our approach is simple: stop forcing your brain to memorize words—start giving it hooks it already knows.
          </p>
        </div>
      }
    >
      <div className="space-y-8">
        {APPROACH_SECTIONS.map((section) => (
          <article
            key={section.id}
            className="rounded-3xl border border-line bg-cream-card p-7 sm:p-10 shadow-[0_10px_35px_rgba(0,0,0,0.06)] dark:shadow-[0_16px_45px_rgba(0,0,0,0.45)]"
          >
            <h2 className="font-bricolage text-2xl sm:text-[26px] font-bold text-ink tracking-tight mb-4">
              {section.heading}
            </h2>

            <div className="space-y-4 text-[15.5px] sm:text-base text-ink-soft font-inter leading-[1.75]">
              {section.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {section.callout && (
              <div
                className="mt-6 rounded-2xl border p-5 sm:p-6"
                style={{
                  background: 'var(--mnemonic-bg)',
                  borderColor: 'var(--mnemonic-border)',
                }}
              >
                <div
                  className="flex items-center gap-2 font-space text-xs font-bold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--mnemonic-label)' }}
                >
                  <Lightbulb size={15} />
                  <span>{section.callout.label}</span>
                </div>
                <p
                  className="font-inter font-semibold text-[15px] sm:text-base leading-relaxed m-0"
                  style={{ color: 'var(--mnemonic-text)' }}
                >
                  {section.callout.text}
                </p>
              </div>
            )}

            {section.afterCalloutParagraphs && (
              <div className="mt-5 space-y-4 text-[15.5px] sm:text-base text-ink-soft font-inter leading-[1.75]">
                {section.afterCalloutParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            )}

            {section.bullets && (
              <ul className="mt-5 space-y-3 pl-0 list-none m-0">
                {section.bullets.map((bullet) => (
                  <li
                    key={bullet.lead}
                    className="flex items-start gap-2.5 text-[15px] sm:text-base text-ink-soft font-inter leading-[1.7]"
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
          </article>
        ))}

        {/* Closing Highlight Section */}
        <aside
          className="rounded-3xl border p-7 sm:p-10"
          style={{
            background: 'var(--mnemonic-bg)',
            borderColor: 'var(--mnemonic-border)',
          }}
        >
          <div
            className="inline-flex items-center gap-2 font-space text-xs font-bold uppercase tracking-wider mb-3"
            style={{ color: 'var(--mnemonic-label)' }}
          >
            <HeartHandshake size={15} />
            <span>Our Story</span>
          </div>
          <h2 className="font-bricolage text-2xl sm:text-[26px] font-bold text-ink tracking-tight mb-3">
            Built by a Student, for Students
          </h2>
          <p
            className="font-inter font-medium text-[15.5px] sm:text-base leading-[1.75] m-0"
            style={{ color: 'var(--mnemonic-text)' }}
          >
            VocabMitra started out of real exam prep—turning personal study hacks into a simple, fun platform any Indian student can use. Whether you’re gearing up for a competitive exam or just trying to level up your English, we’re here to make sure the words actually stay with you.
          </p>
        </aside>

        {/* Bottom CTA Block */}
        <section className="rounded-3xl border border-line bg-cream-card p-7 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-[46ch]">
            <div className="inline-flex items-center gap-2 font-space text-xs font-bold uppercase tracking-wider text-orange-500">
              <Sparkles size={14} />
              <span>See It In Action</span>
            </div>
            <h2 className="font-bricolage text-2xl font-bold text-ink tracking-tight">
              Ready to test how fast memory hooks stick?
            </h2>
            <p className="text-sm text-ink-soft font-inter leading-relaxed">
              Browse free trial words right now or unlock the complete exam-tagged deck on VocabMitra.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/vocabulary"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold font-inter no-underline shadow-[0_4px_15px_rgba(249,115,22,0.35)] transition-all hover:-translate-y-0.5"
            >
              Explore Free Trial Words
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/plans"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-line bg-cream hover:bg-line text-ink text-sm font-bold font-inter no-underline transition-colors"
            >
              View Plans
            </Link>
          </div>
        </section>
      </div>
    </InfoPageLayout>
  );
}
