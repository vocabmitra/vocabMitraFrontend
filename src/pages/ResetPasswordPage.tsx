import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Clock,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Input } from '../components/common/Input';
import { authApi, extractReadableAuthError } from '../api/endpoints/auth.api';
import { useUIStore } from '../store/useUIStore';

const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(50, 'Password must be at most 50 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type ResetPasswordFields = z.infer<typeof resetPasswordSchema>;

/**
 * ResetPasswordPage — handles password reset links (/reset-password?token=...)
 * styled consistently with AuthPage and AuthForm.
 */
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') ?? '').trim();
  const navigate = useNavigate();
  const { addToast } = useUIStore();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);
  const redirectTimerRef = useRef<number | null>(null);

  const form = useForm<ResetPasswordFields>({
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleReset = form.handleSubmit(async (data) => {
    if (!token || resetSuccess) return;
    setSubmitError(null);
    try {
      await authApi.resetPassword({
        token,
        newPassword: data.newPassword,
      });
      setResetSuccess(true);
      addToast('Password reset successfully! Please sign in with your new password.', 'success');
      redirectTimerRef.current = window.setTimeout(() => {
        navigate('/auth', { replace: true });
      }, 1500);
    } catch (err) {
      setSubmitError(
        extractReadableAuthError(
          err,
          'This reset link is invalid or has expired. Please request a new reset link.'
        )
      );
    }
  });

  return (
    <>
      <Navbar />

      <main className="min-h-[calc(100vh-140px)] flex items-center justify-center py-10 sm:py-16 px-4 sm:px-6">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-black/10 dark:border-white/10 bg-cream-card shadow-[0_20px_60px_rgba(0,0,0,0.3)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.85)] overflow-hidden">
          {/* Left Side: Brand & Account Security Highlights */}
          <div className="lg:col-span-5 relative bg-black/5 dark:bg-white/5 p-8 sm:p-12 flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-black/5 dark:border-white/10">
            <div
              aria-hidden="true"
              className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full pointer-events-none bg-orange-500/10 blur-3xl"
            />

            <div>
              <div className="flex items-center gap-2.5 mb-8">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                  <Sparkles size={22} />
                </div>
                <span className="font-bricolage text-xl font-bold text-ink tracking-tight">Vocab Mitra</span>
              </div>

              <h2 className="font-bricolage text-[clamp(24px,3vw,32px)] font-bold leading-tight tracking-tight text-ink mb-4">
                Secure your vocabulary vault.
              </h2>
              <p className="text-sm text-ink-soft font-inter leading-relaxed mb-8">
                Choose a strong password you haven&apos;t used elsewhere to keep your saved words and study streaks safe.
              </p>
            </div>

            <div className="space-y-3 relative z-10">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-cream/60 dark:bg-white/5 border border-black/5 dark:border-white/5">
                <KeyRound size={18} className="text-orange-500 shrink-0" />
                <span className="text-xs font-semibold text-ink font-inter">8–50 characters recommended</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-cream/60 dark:bg-white/5 border border-black/5 dark:border-white/5">
                <Clock size={18} className="text-orange-500 shrink-0" />
                <span className="text-xs font-semibold text-ink font-inter">Reset links expire after 15 minutes</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-cream/60 dark:bg-white/5 border border-black/5 dark:border-white/5">
                <ShieldCheck size={18} className="text-orange-500 shrink-0" />
                <span className="text-xs font-semibold text-ink font-inter">Encrypted end-to-end authentication</span>
              </div>
            </div>
          </div>

          {/* Right Side: Reset Password Content */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
            {!token ? (
              <div className="w-full">
                <div className="mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center mb-4">
                    <AlertCircle size={24} />
                  </div>
                  <h1 className="font-bricolage text-3xl font-bold text-ink mb-2 tracking-tight">
                    Invalid Reset Link
                  </h1>
                  <p className="text-sm text-ink-soft font-inter leading-relaxed">
                    This password reset link is missing a valid token or is malformed. Please request a fresh reset link from the login page.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  id="invalid-link-back-to-auth"
                  className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-orange-500 hover:bg-orange-600 shadow-[0_4px_15px_rgba(249,115,22,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer border-none flex items-center justify-center gap-2"
                >
                  <ArrowLeft size={16} />
                  Back to Login
                </button>
              </div>
            ) : (
              <div className="w-full">
                <div className="mb-6">
                  <h1 className="font-bricolage text-3xl font-bold text-ink mb-2 tracking-tight">
                    Set New Password
                  </h1>
                  <p className="text-sm text-ink-soft font-inter leading-relaxed">
                    Enter your new password below to regain access to your account.
                  </p>
                </div>

                {resetSuccess && (
                  <div
                    className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium flex items-start gap-2.5 mb-6 animate-fade-in"
                    role="status"
                  >
                    <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                    <span>
                      Your password has been reset successfully. Redirecting you to Sign In…
                    </span>
                  </div>
                )}

                {submitError && (
                  <div
                    className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium mb-6 animate-fade-in space-y-3"
                    role="alert"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle size={16} className="shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/auth')}
                      id="request-new-reset-link"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-500 hover:text-orange-600 bg-transparent border-none p-0 cursor-pointer font-inter"
                    >
                      Request a new reset link
                    </button>
                  </div>
                )}

                <form onSubmit={handleReset} noValidate aria-label="Reset password form" className="space-y-4">
                  <Input
                    id="reset-new-password"
                    label="New Password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    disabled={resetSuccess || form.formState.isSubmitting}
                    {...form.register('newPassword')}
                    error={form.formState.errors.newPassword?.message}
                    hint="Must be 8–50 characters"
                  />
                  <Input
                    id="reset-confirm-password"
                    label="Confirm Password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    disabled={resetSuccess || form.formState.isSubmitting}
                    {...form.register('confirmPassword')}
                    error={form.formState.errors.confirmPassword?.message}
                  />

                  <button
                    type="submit"
                    disabled={resetSuccess || form.formState.isSubmitting}
                    id="reset-password-submit"
                    className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-orange-500 hover:bg-orange-600 shadow-[0_4px_15px_rgba(249,115,22,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer border-none mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {form.formState.isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : resetSuccess ? (
                      'Redirecting to Sign In…'
                    ) : (
                      'Update Password'
                    )}
                  </button>

                  <div className="pt-2 flex justify-center">
                    <button
                      type="button"
                      onClick={() => navigate('/auth')}
                      id="reset-back-to-login"
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink-soft hover:text-ink transition-colors bg-transparent border-none p-1 cursor-pointer font-inter"
                    >
                      <ArrowLeft size={15} />
                      Back to Login
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
