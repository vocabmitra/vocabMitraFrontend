import { useEffect, useState } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, LogIn, Mail, UserPlus } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { useAuthStore } from '../../store/useAuthStore';
import { useUIStore } from '../../store/useUIStore';
import { authApi, extractReadableAuthError } from '../../api/endpoints/auth.api';
import { normalizeError } from '../../utils/errorHandler';
import { toAuthUser, extractAuthPayload } from '../../types';

/* ─── Validation schemas ─── */
const loginSchema = z.object({
  username: z.string().min(1, 'Username is required').max(50, 'Username too long'),
  password: z.string().min(1, 'Password is required').max(100, 'Password too long'),
});

const signupSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required').max(50, 'First name too long'),
    lastName: z.string().min(1, 'Last name is required').max(50, 'Last name too long'),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username too long')
      .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores'),
    email: z.string().email('Enter a valid email').max(100, 'Email too long'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password too long'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    referralCode: z.string().max(50, 'Referral code too long').optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type LoginFields = z.infer<typeof loginSchema>;
type SignupFields = z.infer<typeof signupSchema>;

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email').max(100, 'Email too long'),
});
type ForgotPasswordFields = z.infer<typeof forgotPasswordSchema>;

type AuthTab = 'signin' | 'signup';
type AuthMode = AuthTab | 'forgot';

interface AuthFormProps {
  /** Initial active tab */
  defaultTab?: AuthTab;
  /** Called on successful auth */
  onSuccess?: () => void;
}

export function AuthForm({ defaultTab = 'signin', onSuccess }: AuthFormProps) {
  const [searchParams] = useSearchParams();
  const refParam = (searchParams.get('ref') ?? '').trim().toUpperCase();
  const [mode, setMode] = useState<AuthMode>(refParam ? 'signup' : defaultTab);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [forgotSuccessMessage, setForgotSuccessMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();
  const { addToast } = useUIStore();

  // Intended destination after login (from ProtectedRoute / useAuthGate state), validated as safe relative path
  const rawFrom = (location.state as { from?: { pathname?: string; search?: string } })?.from;
  const candidateFrom = rawFrom ? `${rawFrom.pathname ?? '/'}${rawFrom.search ?? ''}` : '/';
  const from = candidateFrom.startsWith('/') && !candidateFrom.startsWith('//') ? candidateFrom : '/';

  /* ─── Login form ─── */
  const loginForm = useForm<LoginFields>({ resolver: zodResolver(loginSchema) });

  const handleLogin = loginForm.handleSubmit(async (data) => {
    setSubmitError(null);
    try {
      const res = await authApi.login({ username: data.username, password: data.password });
      const { token, user } = extractAuthPayload(res, data.username);

      login(user, token);
      addToast(`Welcome back, ${user.firstName || user.username}!`, 'success');

      const roleUpper = user?.role ? String(user.role).toUpperCase() : '';
      const isAdmin = roleUpper === 'ADMIN' || roleUpper === 'ROLE_ADMIN';

      if (isAdmin) {
        navigate('/admin', { replace: true });
      } else {
        onSuccess ? onSuccess() : navigate(from, { replace: true });
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        const backendMsg = (err.response.data as { message?: unknown } | undefined)?.message;
        setSubmitError(
          typeof backendMsg === 'string' && backendMsg.trim()
            ? backendMsg.trim()
            : 'Incorrect username or password.'
        );
        return;
      }
      setSubmitError(
        extractReadableAuthError(err, 'Unable to sign in. Please try again.')
      );
    }
  });

  /* ─── Signup form ─── */
  const signupForm = useForm<SignupFields>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      referralCode: refParam,
    },
  });

  useEffect(() => {
    if (mode === 'signup' && refParam && !signupForm.getValues('referralCode')) {
      signupForm.setValue('referralCode', refParam);
    }
  }, [mode, refParam, signupForm]);

  const handleSignup = signupForm.handleSubmit(async (data) => {
    setSubmitError(null);
    try {
      const res = await authApi.signup({
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        email: data.email,
        password: data.password,
        referralCode: (data.referralCode ?? '').trim().toUpperCase(),
      });
      const authUser = toAuthUser(res);
      addToast(`Account created! Welcome, ${authUser.firstName}.`, 'success');
      setMode('signin');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const rawData = err.response?.data;
        const rawMessage =
          (typeof rawData === 'string'
            ? rawData
            : rawData?.error?.message || rawData?.message) || '';

        if (status === 404 || String(rawMessage).toLowerCase().includes('referral')) {
          const msg =
            String(rawMessage).trim() ||
            'Invalid referral code. Please check the code or clear it to continue.';
          signupForm.setError('referralCode', { type: 'manual', message: msg });
          setSubmitError(msg);
          return;
        }
      }
      setSubmitError(normalizeError(err).message);
    }
  });

  /* ─── Forgot password form ─── */
  const forgotForm = useForm<ForgotPasswordFields>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const handleForgotPassword = forgotForm.handleSubmit(async (data) => {
    setSubmitError(null);
    setForgotSuccessMessage(null);
    try {
      await authApi.forgotPassword(data.email);
      setForgotSuccessMessage(
        'If an account exists for that email, a reset link valid for 15 minutes has been sent. Please check your inbox and spam folder.'
      );
    } catch (err) {
      setSubmitError(
        extractReadableAuthError(err, 'Unable to send reset link. Please check your email and try again.')
      );
    }
  });

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setSubmitError(null);
    setForgotSuccessMessage(null);
    loginForm.clearErrors();
    signupForm.clearErrors();
    forgotForm.clearErrors();
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-bricolage text-3xl font-bold text-ink mb-2 tracking-tight">
          {mode === 'signin'
            ? 'Welcome Back'
            : mode === 'signup'
              ? 'Create an Account'
              : 'Forgot Password?'}
        </h1>
        <p className="text-sm text-ink-soft font-inter leading-relaxed">
          {mode === 'signin'
            ? 'Sign in to access your saved words, track progress, and practice flashcards.'
            : mode === 'signup'
              ? 'Join Vocab Mitra to build your personal vocabulary vault.'
              : 'Enter your registered email address and we will send you a link to reset your password.'}
        </p>
      </div>

      {/* Segmented Pill Tab Toggle (hidden in Forgot Password mode) */}
      {mode !== 'forgot' && (
        <div
          className="flex p-1.5 bg-cream rounded-2xl border border-black/10 dark:border-white/10 mb-6"
          role="tablist"
          aria-label="Sign in or Sign up"
        >
          {(['signin', 'signup'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={mode === t}
              onClick={() => switchMode(t)}
              className={`flex-1 py-2.5 px-4 rounded-xl font-inter text-xs sm:text-sm font-bold transition-all cursor-pointer border-none flex items-center justify-center gap-2 ${
                mode === t
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-transparent text-ink-soft hover:text-ink'
              }`}
            >
              {t === 'signin' ? <LogIn size={15} /> : <UserPlus size={15} />}
              {t === 'signin' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>
      )}

      {/* Success Banner */}
      {forgotSuccessMessage && (
        <div
          className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium flex items-start gap-2.5 mb-6 animate-fade-in"
          role="status"
        >
          <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
          <span>{forgotSuccessMessage}</span>
        </div>
      )}

      {/* Error Banner */}
      {submitError && (
        <div
          className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium flex items-center gap-2.5 mb-6 animate-fade-in"
          role="alert"
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* ─── Sign In Form ─── */}
      {mode === 'signin' && (
        <form onSubmit={handleLogin} noValidate role="tabpanel" aria-label="Sign in form" className="space-y-4">
          <Input
            id="signin-username"
            label="Username"
            type="text"
            placeholder="your_username"
            autoComplete="username"
            {...loginForm.register('username')}
            error={loginForm.formState.errors.username?.message}
          />
          <div className="space-y-1.5">
            <Input
              id="signin-password"
              label="Password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              {...loginForm.register('password')}
              error={loginForm.formState.errors.password?.message}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                id="forgot-password-trigger"
                className="text-xs font-semibold text-orange-500 hover:text-orange-600 transition-colors bg-transparent border-none p-0 cursor-pointer font-inter"
              >
                Forgot password?
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loginForm.formState.isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-orange-500 hover:bg-orange-600 shadow-[0_4px_15px_rgba(249,115,22,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer border-none mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            id="signin-submit"
          >
            {loginForm.formState.isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      )}

      {/* ─── Forgot Password Form ─── */}
      {mode === 'forgot' && (
        <form onSubmit={handleForgotPassword} noValidate aria-label="Forgot password form" className="space-y-4">
          <Input
            id="forgot-email"
            label="Registered Email"
            type="email"
            placeholder="ada@example.com"
            autoComplete="email"
            icon={<Mail size={16} />}
            {...forgotForm.register('email')}
            error={forgotForm.formState.errors.email?.message}
          />
          <button
            type="submit"
            disabled={forgotForm.formState.isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-orange-500 hover:bg-orange-600 shadow-[0_4px_15px_rgba(249,115,22,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer border-none mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            id="forgot-password-submit"
          >
            {forgotForm.formState.isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Send Reset Link'
            )}
          </button>
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              id="back-to-login"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink-soft hover:text-ink transition-colors bg-transparent border-none p-1 cursor-pointer font-inter"
            >
              <ArrowLeft size={15} />
              Back to Login
            </button>
          </div>
        </form>
      )}

      {/* ─── Sign Up Form ─── */}
      {mode === 'signup' && (
        <form onSubmit={handleSignup} noValidate role="tabpanel" aria-label="Sign up form" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="signup-firstname"
              label="First Name"
              type="text"
              placeholder="Ada"
              autoComplete="given-name"
              {...signupForm.register('firstName')}
              error={signupForm.formState.errors.firstName?.message}
            />
            <Input
              id="signup-lastname"
              label="Last Name"
              type="text"
              placeholder="Lovelace"
              autoComplete="family-name"
              {...signupForm.register('lastName')}
              error={signupForm.formState.errors.lastName?.message}
            />
          </div>
          <Input
            id="signup-username"
            label="Username"
            type="text"
            placeholder="ada_lovelace"
            autoComplete="username"
            {...signupForm.register('username')}
            error={signupForm.formState.errors.username?.message}
          />
          <Input
            id="signup-email"
            label="Email"
            type="email"
            placeholder="ada@example.com"
            autoComplete="email"
            {...signupForm.register('email')}
            error={signupForm.formState.errors.email?.message}
          />
          <Input
            id="signup-password"
            label="Password"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            {...signupForm.register('password')}
            error={signupForm.formState.errors.password?.message}
            hint="Minimum 8 characters"
          />
          <Input
            id="signup-confirm-password"
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            {...signupForm.register('confirmPassword')}
            error={signupForm.formState.errors.confirmPassword?.message}
          />
          <Input
            id="signup-referral-code"
            label="Referral Code (Optional)"
            type="text"
            placeholder="ENTER REFERRAL CODE"
            autoCapitalize="characters"
            {...signupForm.register('referralCode', {
              onChange: (e) => {
                e.target.value = e.target.value.toUpperCase();
              },
            })}
            error={signupForm.formState.errors.referralCode?.message}
            hint="Have an invite code from a friend? Enter it to award referral points."
          />
          <button
            type="submit"
            disabled={signupForm.formState.isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-orange-500 hover:bg-orange-600 shadow-[0_4px_15px_rgba(249,115,22,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer border-none mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            id="signup-submit"
          >
            {signupForm.formState.isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              'Create Account'
            )}
          </button>
        </form>
      )}
    </div>
  );
}
