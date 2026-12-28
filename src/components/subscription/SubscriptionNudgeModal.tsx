import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface SubscriptionNudgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLevelUp: () => void;
  onRiskIt?: () => void;
}

export function SubscriptionNudgeModal({
  isOpen,
  onClose,
  onLevelUp,
  onRiskIt,
}: SubscriptionNudgeModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRiskIt = () => {
    if (onRiskIt) {
      onRiskIt();
    } else {
      onClose();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="nudge-modal-title"
    >
      <div className="relative w-full max-w-[660px] rounded-[30px] bg-white dark:bg-[#18181b] border border-black/10 dark:border-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.28)] overflow-hidden animate-modal-in">
        {/* Close X button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-20 w-9 h-9 rounded-full flex items-center justify-center text-[#334155] dark:text-[#cbd5e1] bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 transition-colors cursor-pointer border-none"
        >
          <X size={18} strokeWidth={2.5} />
        </button>

        {/* Main Content */}
        <div className="relative z-10 p-7 sm:p-10 pb-8">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Left Copy */}
            <div className="flex-1 text-left">
              <h2
                id="nudge-modal-title"
                className="font-bricolage text-[26px] sm:text-[32px] font-extrabold text-[#0f172a] dark:text-[#f8fafc] leading-[1.2] tracking-tight m-0"
              >
                Don&apos;t let a vocabulary gap become the reason someone else gets{' '}
                <span className="inline-block px-3 py-0.5 rounded-2xl bg-[#fff1e6] dark:bg-orange-500/20 text-[#ea580c] dark:text-orange-400">
                  your seat.
                </span>
              </h2>
              <p className="font-inter text-[15px] sm:text-[16px] text-[#475569] dark:text-[#a1a1aa] mt-3.5 mb-0 font-medium">
                Stay ahead. Strengthen your vocabulary today.
              </p>
            </div>

            {/* Right Illustration: Chair + Graduation Cap */}
            <div className="shrink-0 relative w-[148px] h-[148px] flex items-center justify-center">
              <div className="absolute inset-1 rounded-full bg-gradient-to-br from-[#fff5eb] to-[#f5f3ff] dark:from-orange-500/10 dark:to-purple-500/10" />
              <svg
                viewBox="0 0 160 160"
                className="relative z-10 w-36 h-36 drop-shadow-[0_10px_18px_rgba(234,88,12,0.16)]"
                aria-hidden="true"
              >
                {/* Floor shadow */}
                <ellipse cx="80" cy="142" rx="44" ry="7" fill="#e2e8f0" opacity="0.65" />

                {/* Chair back legs */}
                <rect x="48" y="96" width="8" height="36" rx="4" fill="#fdba74" />
                <rect x="104" y="96" width="8" height="36" rx="4" fill="#fdba74" />

                {/* Chair backrest */}
                <rect x="44" y="42" width="72" height="44" rx="14" fill="#fed7aa" stroke="#fb923c" strokeWidth="2" />
                <rect x="52" y="50" width="56" height="28" rx="9" fill="#ffedd5" />

                {/* Chair seat cushion */}
                <rect x="38" y="84" width="84" height="16" rx="8" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
                <rect x="40" y="92" width="80" height="10" rx="5" fill="#fb923c" />

                {/* Chair front legs */}
                <rect x="44" y="100" width="9" height="40" rx="4.5" fill="#fb923c" />
                <rect x="107" y="100" width="9" height="40" rx="4.5" fill="#fb923c" />

                {/* Graduation Cap sitting tilted on top-right of backrest */}
                <g transform="translate(86, 16) rotate(12)">
                  {/* Cap crown */}
                  <path d="M12 22 L12 33 C12 38 40 38 40 33 L40 22 Z" fill="#1e293b" />
                  {/* Mortarboard top */}
                  <polygon points="26,4 54,16 26,28 -2,16" fill="#334155" stroke="#0f172a" strokeWidth="1.5" strokeLinejoin="round" />
                  {/* Center button */}
                  <circle cx="26" cy="16" r="2.5" fill="#f97316" />
                  {/* Tassel */}
                  <path d="M26 16 Q42 20 44 35" fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="44" cy="37" r="3" fill="#ea580c" />
                </g>
              </svg>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={handleRiskIt}
              className="py-3.5 px-6 rounded-full font-bricolage text-[17px] font-bold text-[#0f172a] dark:text-[#f8fafc] bg-white dark:bg-[#222226] border border-[#fdba74] dark:border-white/15 hover:bg-[#fff7ed] dark:hover:bg-white/10 transition-all cursor-pointer shadow-xs"
            >
              I&apos;ll Risk It.
            </button>
            <button
              type="button"
              onClick={onLevelUp}
              className="py-3.5 px-6 rounded-full font-bricolage text-[17px] font-bold text-white bg-gradient-to-r from-[#ff7a1a] to-[#ea580c] hover:from-[#f97316] hover:to-[#dc4c09] shadow-[0_10px_25px_rgba(234,88,12,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer border-none"
            >
              I&apos;ll Level Up.
            </button>
          </div>
        </div>

        {/* Soft bottom pastel wave */}
        <svg
          viewBox="0 0 660 36"
          preserveAspectRatio="none"
          className="block w-full h-7 pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0,18 C150,38 280,2 440,22 C540,34 610,12 660,16 L660,36 L0,36 Z"
            className="fill-[#ffedd5]/80 dark:fill-orange-500/15"
          />
          <path
            d="M0,26 C180,6 340,36 520,16 C590,8 630,22 660,24 L660,36 L0,36 Z"
            className="fill-[#f3e8ff]/75 dark:fill-purple-500/10"
          />
        </svg>
      </div>
    </div>,
    document.body
  );
}
