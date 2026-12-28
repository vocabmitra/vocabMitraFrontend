import { useEffect, useMemo, useState } from 'react';
import { Copy, ExternalLink, Mail, MessageSquare } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useAuthStore } from '../../store/useAuthStore';
import { useUIStore } from '../../store/useUIStore';

const SUPPORT_EMAIL = 'vocabmitra@gmail.com';
const MAX_MESSAGE_LENGTH = 1000;

const FEEDBACK_TOPICS = [
  'Word / Mnemonic Suggestion',
  'Bug Report',
  'Feature Request',
  'Payment / Account Help',
  'General Feedback',
] as const;

type FeedbackTopic = (typeof FEEDBACK_TOPICS)[number];
const DEFAULT_TOPIC: FeedbackTopic = 'General Feedback';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FeedbackPayloadParams {
  topic: FeedbackTopic;
  trimmedMessage: string;
  username?: string | null;
  email?: string | null;
  role?: string | null;
}

function buildFeedbackPayload({
  topic,
  trimmedMessage,
  username,
  email,
  role,
}: FeedbackPayloadParams) {
  const subject = `[VocabMitra Feedback] ${topic}`;
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const body = `${trimmedMessage}\n\n---\nUser: ${username || 'Guest'} (${email || 'N/A'})\nRole: ${role || 'N/A'}\nPage: ${currentPath}`;

  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);

  return {
    subject,
    body,
    gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}&su=${encodedSubject}&body=${encodedBody}`,
    mailtoUrl: `mailto:${SUPPORT_EMAIL}?subject=${encodedSubject}&body=${encodedBody}`,
    copyText: `To: ${SUPPORT_EMAIL}\nSubject: ${subject}\n\n${body}`,
  };
}

export function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  const { user, profile } = useAuthStore();
  const addToast = useUIStore((s) => s.addToast);

  const [topic, setTopic] = useState<FeedbackTopic>(DEFAULT_TOPIC);
  const [message, setMessage] = useState('');

  // Reset form state whenever the modal opens
  useEffect(() => {
    if (isOpen) {
      setTopic(DEFAULT_TOPIC);
      setMessage('');
    }
  }, [isOpen]);

  const username = profile?.username?.trim() || user?.username?.trim() || null;
  const email = profile?.email?.trim() || user?.email?.trim() || null;
  const role = user?.role ? String(user.role) : null;

  const trimmedMessage = message.trim();
  const isMessageValid = trimmedMessage.length > 0;

  const payload = useMemo(
    () =>
      buildFeedbackPayload({
        topic,
        trimmedMessage,
        username,
        email,
        role,
      }),
    [topic, trimmedMessage, username, email, role]
  );

  const handleCopyMessage = async () => {
    if (!isMessageValid) return;
    try {
      await navigator.clipboard.writeText(payload.copyText);
      addToast('Message copied! Paste it into any email app to send.', 'success');
    } catch {
      addToast('Unable to copy to clipboard. Please copy manually.', 'error');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Send Feedback" maxWidth="max-w-xl">
      <div className="px-6 pt-3 pb-6 space-y-5 font-inter">
        <p className="text-xs sm:text-sm text-ink-soft leading-relaxed m-0">
          Share a word suggestion, bug report, or idea directly with the VocabMitra team.
        </p>

        {/* Topic Selector */}
        <div className="space-y-2">
          <span className="block text-[11px] font-bold text-ink-soft uppercase tracking-wider">
            Topic
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Feedback topic">
            {FEEDBACK_TOPICS.map((option) => {
              const selected = topic === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTopic(option)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    selected
                      ? 'bg-orange-500 text-white border-orange-500 shadow-[0_2px_10px_rgba(249,115,22,0.28)]'
                      : 'bg-cream text-ink-soft border-line hover:text-ink hover:border-ink-soft/40'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="feedback-message"
              className="text-[11px] font-bold text-ink-soft uppercase tracking-wider"
            >
              Message
            </label>
            <span className="font-space text-[11px] text-ink-soft">
              {message.length} / {MAX_MESSAGE_LENGTH}
            </span>
          </div>
          <textarea
            id="feedback-message"
            rows={5}
            maxLength={MAX_MESSAGE_LENGTH}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your suggestion, bug details, or question here..."
            className="w-full bg-cream text-ink border border-line rounded-xl p-3.5 text-sm font-inter font-medium leading-relaxed outline-none transition-all resize-y focus:ring-2 focus:ring-orange-500/40 placeholder:text-ink-soft/60"
          />
          {!isMessageValid && (
            <p className="text-[12px] text-ink-soft m-0">
              Enter a message to enable sending or copying your feedback.
            </p>
          )}
        </div>

        {/* Read-only Recipient & Account Metadata */}
        <div className="rounded-xl bg-cream border border-line px-4 py-3 text-xs text-ink-soft space-y-1">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <MessageSquare size={14} className="text-orange-500 shrink-0" />
            <span>Sending to {SUPPORT_EMAIL}</span>
          </div>
          <p className="m-0 text-[11.5px]">
            Attached account: <span className="text-ink font-medium">{username ?? 'Guest'}</span> ({email ?? 'N/A'})
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
          {isMessageValid ? (
            <a
              href={payload.gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => addToast('Opened Gmail compose with your feedback', 'info')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-bold no-underline shadow-[0_4px_15px_rgba(249,115,22,0.3)] transition-all"
            >
              <ExternalLink size={15} />
              Send in Gmail
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 text-white text-xs sm:text-sm font-bold border-none opacity-45 cursor-not-allowed"
            >
              <ExternalLink size={15} />
              Send in Gmail
            </button>
          )}

          {isMessageValid ? (
            <a
              href={payload.mailtoUrl}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cream hover:bg-line text-ink border border-line text-xs sm:text-sm font-semibold no-underline transition-colors"
            >
              <Mail size={15} />
              Open Mail App
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cream text-ink border border-line text-xs sm:text-sm font-semibold opacity-45 cursor-not-allowed"
            >
              <Mail size={15} />
              Open Mail App
            </button>
          )}

          <button
            type="button"
            disabled={!isMessageValid}
            onClick={handleCopyMessage}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-transparent hover:bg-line text-ink-soft hover:text-ink border border-line text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed sm:ml-auto"
          >
            <Copy size={15} />
            Copy Message
          </button>
        </div>
      </div>
    </Modal>
  );
}
