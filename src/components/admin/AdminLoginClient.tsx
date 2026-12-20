'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { DcciLogo } from '@/components/ui/DcciLogo';
import { useToast } from '@/components/ui/ToastProvider';

const EMAIL_STRUCTURE_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function validateEmailStructure(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Admin email address is required.';
  }
  if (!EMAIL_STRUCTURE_REGEX.test(trimmed)) {
    return 'Invalid email format. Use a valid email like office@deogharchamber.org.';
  }
  return null;
}

function formatAuthErrorMessage(rawMessage: string): string {
  const msg = rawMessage.toLowerCase();
  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return 'Incorrect email or password. Please verify your admin credentials and try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Your admin email is not confirmed yet. Confirm the user in Supabase Authentication before signing in.';
  }
  if (msg.includes('too many requests') || msg.includes('rate limit')) {
    return 'Too many failed login attempts. Please wait a moment before trying again.';
  }
  return rawMessage || 'Authentication failed. Please check your credentials.';
}

export function AdminLoginClient({ supabaseConfigured }: { supabaseConfigured: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/admin';
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSupabaseLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const emailIssue = validateEmailStructure(email);
    const passwordIssue = !password.trim() ? 'Password is required.' : null;

    setEmailError(emailIssue);
    setPasswordError(passwordIssue);

    if (emailIssue || passwordIssue) {
      const summary = emailIssue || passwordIssue || 'Please check your login details.';
      setError(summary);
      showToast({
        variant: 'error',
        title: 'Invalid Login Input',
        description: summary,
      });
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      if (!supabase) {
        throw new Error('Supabase client is not configured.');
      }

      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        throw new Error(formatAuthErrorMessage(authError.message));
      }

      showToast({
        variant: 'success',
        title: 'Signed in to DCCI Admin CMS',
      });
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      const friendly =
        err instanceof Error
          ? formatAuthErrorMessage(err.message)
          : 'Incorrect email or password.';
      setError(friendly);
      showToast({
        variant: 'error',
        title: 'Sign-In Failed',
        description: friendly,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Demo login failed');
      }
      showToast({
        variant: 'success',
        title: 'Demo Admin Session Started',
        description: 'All CMS actions are active in local fallback mode.',
      });
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start demo session');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#091B2D] via-[#0F2942] to-[#163757] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <DcciLogo className="h-14 w-14" />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-[#B45309]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secretariat Portal
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-[#0F2942]">
            DCCI Admin CMS Login
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            Deoghar Chamber of Commerce &amp; Industries • DAF-99
          </p>
        </div>

        {!supabaseConfigured ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-[#0F2942]">
              <p className="font-bold text-[#B45309]">Fallback / Demo Mode Active</p>
              <p className="mt-1">
                Supabase environment variables are not configured yet in{' '}
                <code className="font-mono">.env.local</code>. You can explore the full Admin
                CMS immediately using the Demo Committee Admin session.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B45309] disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" />
              <span>{loading ? 'Signing in...' : 'Sign in as Demo Committee Admin'}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSupabaseLogin} noValidate className="mt-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-[#0F2942]"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEmail(val);
                    if (emailError) {
                      setEmailError(validateEmailStructure(val));
                    }
                  }}
                  onBlur={() => {
                    if (email.trim()) {
                      setEmailError(validateEmailStructure(email));
                    }
                  }}
                  aria-invalid={Boolean(emailError)}
                  placeholder="office@deogharchamber.org"
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-[#0F2942] focus:outline-none ${
                    emailError
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                      : 'border-slate-300 focus:border-[#D97706]'
                  }`}
                />
              </div>
              {emailError && (
                <p className="mt-1 text-xs font-medium text-red-600">{emailError}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-[#0F2942]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError && e.target.value.trim()) {
                      setPasswordError(null);
                    }
                  }}
                  aria-invalid={Boolean(passwordError)}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm text-[#0F2942] focus:outline-none ${
                    passwordError
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                      : 'border-slate-300 focus:border-[#D97706]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-[#0F2942]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordError && (
                <p className="mt-1 text-xs font-medium text-red-600">{passwordError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#163757] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4 text-amber-300" />
              <span>{loading ? 'Authenticating...' : 'Sign In to Admin CMS'}</span>
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F2942]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Public DCCI Portal</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
