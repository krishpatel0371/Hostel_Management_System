'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Activity, Mail, ChevronRight, AlertCircle, MapPin, Clock, Phone } from 'lucide-react';
import PasswordInput from '../components/PasswordInput';

export default function LoginPage() {
  const { user, login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (user && !loading) {
      router.push('/');
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      const success = await login(email, password);
      if (!success) {
        setFormError('Invalid email address or password.');
      }
    } catch (err) {
      setFormError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0f19]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#0b0f19] px-4 py-10 md:px-8">
      <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

      <div className="w-full max-w-5xl grid gap-8 lg:grid-cols-2 lg:gap-12 items-stretch">
        {/* Hostel information */}
        <div className="flex flex-col justify-center text-left space-y-6">
          <div className="flex items-center space-x-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-lg">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">
                HAUSTEL <span className="text-indigo-400">HUB</span>
              </h1>
              <p className="text-[11px] text-slate-500 uppercase tracking-widest font-semibold">University Hostel Portal</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-bold text-white leading-snug">
              Welcome to the Campus Hostel
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Our hostel provides safe accommodation for students with dedicated blocks,
              mess facilities, visitor management, and 24×7 security at the main gate.
              Sign in with your registered email to access your room details, bills,
              notices, and service requests.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-start space-x-3 text-slate-400">
              <MapPin className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-300">Location</p>
                <p className="text-xs mt-0.5">Boys Hostel A & B, Girls Hostel A & B — Main Campus</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 text-slate-400">
              <Clock className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-300">Office Hours</p>
                <p className="text-xs mt-0.5">Mon – Sat, 9:00 AM – 6:00 PM (Mess: 8 AM – 10 PM)</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 text-slate-400">
              <Phone className="h-4 w-4 text-violet-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-300">Hostel Office</p>
                <p className="text-xs mt-0.5">+91 98765 43210 · hostel.office@university.edu</p>
              </div>
            </div>
          </div>
        </div>

        {/* Login form only */}
        <div className="glass-card flex flex-col justify-center p-8 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.45)] shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="text-left border-b border-[rgba(255,255,255,0.06)] pb-4 mb-1">
              <h3 className="text-lg font-bold text-white">Sign In</h3>
              <p className="text-xs text-slate-400 mt-1">Use your hostel account credentials</p>
            </div>

            {formError && (
              <div className="flex items-center space-x-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500 pointer-events-none">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <PasswordInput
                required
                value={password}
                onChange={setPassword}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
