import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ExternalLink, Info, Lightbulb, PenLine, Volume2, Crown, Lock, ArrowRight } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { VocabCard as VocabCardType } from '../../types';
import { parseUseCaseTags, isSubscribedRole, isAdminRole, formatVocabTypeLabel } from '../../types';
import { useAuthStore } from '../../store/useAuthStore';
import { MarkAsLearnedToggleButton } from './MarkAsLearnedToggleButton';
import { BookmarkToggleButton } from './BookmarkToggleButton';
import { CategoryBadge } from './CategoryBadge';

interface OpenVocabCardProps {
  vocabCard: VocabCardType;
  isOpen: boolean;
  onClose: () => void;
}

export function OpenVocabCard({ vocabCard, isOpen, onClose }: OpenVocabCardProps) {
  const navigate = useNavigate();
  const userRole = useAuthStore((s) => s.user?.role);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasProAccess = isAuthenticated && (isSubscribedRole(userRole) || isAdminRole(userRole));

  const vocab = (vocabCard && (vocabCard as any).vocabResponse
    ? (vocabCard as any).vocabResponse
    : vocabCard && typeof (vocabCard as any).vocab === 'object'
      ? (vocabCard as any).vocab
      : vocabCard) as any;
  const tags = parseUseCaseTags(vocab?.useCaseTag || '');
  const isPremiumWord = Boolean(vocab?.isPremium);
  const hasHiddenFields = Boolean(
    vocab?.isHiddenFields || (!vocab?.meaning && !vocab?.trick && !vocab?.example)
  );
  const isLocked = (isPremiumWord && !hasProAccess) || hasHiddenFields;

  // Close on ESC
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Body scroll lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all duration-300"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label={`Dictionary entry for ${vocab.vocab}`}
    >
      <div
        className="relative w-full max-w-[700px] max-h-[95vh] flex flex-col rounded-[28px] p-8 sm:p-10 bg-[#fff9f2] dark:bg-[#18181b] text-[#0f172a] dark:text-[#f8fafc] shadow-2xl animate-modal-in overflow-hidden border border-white/60 dark:border-white/10"
      >
        {/* Soft background glows */}
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-bl from-[#ffedd5] dark:from-orange-500/15 to-transparent opacity-90 dark:opacity-40 rounded-bl-full pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[220px] h-[220px] bg-gradient-to-tl from-[#ffedd5] dark:from-orange-500/10 to-transparent opacity-70 dark:opacity-30 rounded-tl-full pointer-events-none" />
        <div className="absolute top-[20%] left-[10%] w-[200px] h-[200px] bg-gradient-to-br from-white dark:from-white/5 to-transparent opacity-60 dark:opacity-20 rounded-br-full pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-20 flex items-center gap-1.5 font-inter text-[13px] font-semibold text-[#0f172a] dark:text-[#f8fafc] bg-white/80 dark:bg-white/10 backdrop-blur-sm border border-[#fed7aa]/50 dark:border-white/10 rounded-[100px] py-2 px-3.5 shadow-sm hover:bg-white dark:hover:bg-white/20 transition-all cursor-pointer"
          aria-label="Close entry"
          id="open-vocab-close"
        >
          Close
          <X size={15} strokeWidth={2.5} />
        </button>

        {/* Scrollable content without visible scrollbar */}
        <div className="relative z-10 overflow-y-auto flex-1 mt-1 pr-1 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

          {/* Headword row */}
          <div className="flex items-center gap-3.5 flex-wrap mb-4 sm:pr-[60px]">
            <h2 className="font-bricolage text-[42px] sm:text-[52px] font-bold text-[#0f172a] dark:text-[#f8fafc] m-0 tracking-tight uppercase leading-none">
              {vocab.vocab}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              {tags.map((tag) => (
                <CategoryBadge key={tag} tag={tag} active />
              ))}
              {isPremiumWord && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#ff7a1a] to-[#ea580c] text-white font-inter text-[11px] font-extrabold uppercase tracking-wider shadow-xs">
                  <Crown size={11} className="fill-white" />
                  Pro
                </span>
              )}
            </div>
          </div>

          {/* Type & Audio */}
          <div className="flex items-center gap-4 mb-6">
            <div className="font-inter text-[13px] font-bold tracking-widest text-[#64748b] dark:text-[#94a3b8] uppercase">
              / {formatVocabTypeLabel(vocab.vocabType)} /
            </div>
            <button className="w-10 h-10 flex items-center justify-center bg-white dark:bg-white/10 rounded-full shadow-sm text-[#0f172a] dark:text-[#f8fafc] hover:bg-gray-50 dark:hover:bg-white/20 transition-colors border border-gray-100 dark:border-white/10">
              <Volume2 size={18} strokeWidth={2.5} />
            </button>
          </div>

          {/* Meaning */}
          {!isLocked && vocab.meaning && (
            <div className="text-[17.5px] sm:text-[19.5px] font-medium text-[#1e293b] dark:text-[#e2e8f0] leading-[1.5] max-w-[95%] mb-7">
              {vocab.meaning}
            </div>
          )}

          {/* Premium Lock Gate */}
          {isLocked ? (
            <div className="mb-8 rounded-[22px] p-6 bg-gradient-to-br from-[#fff7ed] via-[#fffaf5] to-[#fef3c7]/60 dark:from-[#241a14] dark:to-[#1c1815] border border-[#fed7aa] dark:border-orange-500/25 shadow-sm text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/15 text-[#ea580c] dark:text-orange-400 flex items-center justify-center">
                <Lock size={22} strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="font-bricolage text-xl font-bold text-[#0f172a] dark:text-[#f8fafc] m-0">
                  Unlock Full Mnemonics &amp; Usage
                </h3>
                <p className="font-inter text-sm text-[#64748b] dark:text-[#a1a1aa] mt-1 mb-0 max-w-md">
                  This is a Vocab Mitra Pro entry. Upgrade your plan to access its meaning, memory hook, and exam examples.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/plans');
                }}
                className="mt-1 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#ff7a1a] to-[#ea580c] text-white font-bricolage font-bold text-sm shadow-[0_6px_18px_rgba(234,88,12,0.3)] hover:from-[#f97316] hover:to-[#d94c08] transition-all cursor-pointer border-none"
              >
                <Crown size={15} className="fill-white" />
                View Plans
                <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <>
              {/* Mnemonic — Memory Hook box */}
              {vocab.trick && (
                <div className="mb-6 max-w-[100%] rounded-[20px] p-5 sm:p-6 bg-gradient-to-r from-[#fff7ed] to-[#fffcf8] dark:from-[#241a14] dark:to-[#1c1815] border border-[#ffedd5] dark:border-orange-500/20 shadow-[0_2px_10px_rgba(249,115,22,0.03)] relative overflow-hidden">
                  {/* decorative left border curve */}
                  <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-[#f97316]" />
                  <div className="flex gap-3.5 relative z-10">
                    <div className="mt-0.5">
                      <Lightbulb size={22} className="text-[#f97316] fill-[#f97316]/20" strokeWidth={2.5} />
                    </div>
                    <div>
                      <div className="font-inter text-[11.5px] font-extrabold tracking-wider uppercase mb-1.5 text-[#ea580c]">
                        Memory Hook
                      </div>
                      <div className="font-inter font-bold text-[16.5px] text-[#0f172a] dark:text-[#f8fafc] leading-relaxed">
                        "{vocab.trick}"
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Example */}
              {vocab.example && (
                <div className="mb-8 max-w-[100%] rounded-[20px] p-5 sm:p-6 bg-[#f0f7ff] dark:bg-[#141b24] border border-[#e0f2fe] dark:border-sky-500/20 shadow-[0_2px_10px_rgba(14,165,233,0.03)] relative overflow-hidden">
                  <div className="flex gap-3.5">
                    <div className="mt-0.5">
                      <PenLine size={20} className="text-[#0284c7]" strokeWidth={2.5} />
                    </div>
                    <div>
                      <div className="font-inter text-[11.5px] font-extrabold tracking-wider uppercase mb-1.5 text-[#0284c7]">
                        Example
                      </div>
                      <div className="font-inter font-medium text-[16.5px] text-[#0f172a] dark:text-[#cbd5e1] leading-relaxed">
                        {vocab.example}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Usage Note / Message */}
              {vocab.message && (
                <div className="mb-5 max-w-[100%] rounded-[20px] p-2 sm:p-3 bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-800/30 relative">
                  <div className="flex items-center gap-2">
                    <div className="mt-0.5">
                      <Info size={10} className="text-purple-600 dark:text-purple-400" strokeWidth={2.5} />
                    </div>
                    <div className="font-inter font-medium text-sm text-[#0f172a] dark:text-[#f8fafc] leading-relaxed">
                      {vocab.message}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3.5 flex-wrap pt-2">
            <MarkAsLearnedToggleButton
              vocabId={vocab.id}
              isLearned={Boolean(vocabCard?.isLearned ?? (vocabCard as any)?.learned)}
              variant="open-card"
            />
            <BookmarkToggleButton
              vocabId={vocab.id}
              isBookmarked={Boolean(vocabCard?.isBookmarked ?? (vocabCard as any)?.bookmarked)}
              variant="open-card"
            />

            <div className="hidden sm:block w-px h-6 bg-[#cbd5e1] dark:bg-white/10 mx-1" />

            <div className="ml-auto w-full sm:w-auto mt-4 sm:mt-0">
              <a
                href={`https://www.merriam-webster.com/dictionary/${encodeURIComponent(vocab.vocab)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-end w-full gap-1.5 text-[14px] font-semibold text-[#64748b] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-white transition-colors no-underline"
              >
                <ExternalLink size={16} strokeWidth={2.5} />
                Merriam-Webster
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
