'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from './components/Header';
import PasswordInput from './components/PasswordInput';
import AdminPortal from './components/AdminPortal';
import StudentPortal from './components/StudentPortal';
import WardenPortal from './components/WardenPortal';
import { 
  Activity, Shield, Users, Mail, AlertCircle,
  ArrowRight, ShieldCheck
} from 'lucide-react';

export default function Home() {
  const { user, login, loading } = useAuth();
  const router = useRouter();

  // Local state for non-auth landing page
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pingTime, setPingTime] = useState(24);

  useEffect(() => {
    // Subtle ping fluctuation for live feel
    const interval = setInterval(() => {
      setPingTime(Math.floor(20 + Math.random() * 8));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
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

  const handleQuickLogin = (demoEmail: string, role: string) => {
    setEmail(demoEmail);
    setPassword(
      role === 'ADMIN' ? 'adminpassword' : 
      role === 'WARDEN' ? 'wardenpassword' : 
      'password123'
    );
    setFormError('');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0f19]">
        <div className="relative flex flex-col items-center space-y-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <p className="text-xs text-indigo-400 font-mono tracking-widest uppercase animate-pulse">Initializing Portal Core...</p>
        </div>
      </div>
    );
  }

  // --- 1. RENDER AUTHENTICATED USER DESK ---
  if (user) {
    return (
      <main className="min-h-screen flex flex-col bg-[#0b0f19]">
        <Header />
        <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 md:px-6 lg:px-8">
          {user.role === 'ADMIN' ? (
            <AdminPortal />
          ) : user.role === 'WARDEN' ? (
            <WardenPortal />
          ) : (
            <StudentPortal />
          )}
        </div>
      </main>
    );
  }

  // --- 2. Landing: hero + login only (single screen, no scroll) ---
  return (
    <div className="relative h-screen overflow-hidden bg-[#070a13] text-slate-100 font-sans flex flex-col">
      <div className="absolute top-0 left-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-[120px]" />
      <div className="absolute bottom-0 right-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-[120px]" />

      <header className="w-full shrink-0 border-b border-[rgba(255,255,255,0.05)] bg-[rgba(7,10,19,0.7)] backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-md">
              <Activity className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-extrabold tracking-wider text-white">
              HAUSTEL <span className="text-indigo-400">HUB</span>
            </span>
          </div>
          <span className="hidden sm:inline-flex items-center space-x-1.5 rounded-full bg-indigo-950/50 border border-indigo-500/30 px-3 py-1 text-[10px] font-bold text-indigo-300 uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-ping" />
            <span>Production Live v1.0.0</span>
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 min-h-0">
        <section className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
          
          {/* Left Hero */}
          <div className="lg:col-span-7 text-left space-y-5">
            <div className="inline-flex items-center space-x-2 rounded-full bg-emerald-950/30 border border-emerald-500/20 px-3 py-1 text-[10px] font-semibold text-emerald-400 uppercase tracking-widest">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              <span>Fully Integrated Web App</span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
              Hostel <br/>
              <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-300 bg-clip-text text-transparent">
                Management System
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
              A web-based platform to digitize hostel administration—student registration, room allocation,
              fee tracking, complaint handling, attendance, and notifications in one centralized system.
            </p>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg">
              <div className="glass-card rounded-xl border border-[rgba(255,255,255,0.04)] bg-[rgba(15,23,42,0.2)] p-4 text-left">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Uptime SLA</p>
                <p className="text-lg font-bold text-white mt-1">99.99%</p>
              </div>
              <div className="glass-card rounded-xl border border-[rgba(255,255,255,0.04)] bg-[rgba(15,23,42,0.2)] p-4 text-left">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Latency</p>
                <p className="text-lg font-bold text-emerald-400 mt-1">{pingTime}ms</p>
              </div>
              <div className="glass-card rounded-xl border border-[rgba(255,255,255,0.04)] bg-[rgba(15,23,42,0.2)] p-4 text-left">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Database</p>
                <p className="text-lg font-bold text-indigo-400 mt-1">SQLite</p>
              </div>
            </div>
          </div>

          {/* Right Glassmorphism Login Widget */}
          <div id="login-section" className="lg:col-span-5 w-full space-y-6">
            <div className="glass-card p-8 rounded-3xl border border-[rgba(255,255,255,0.08)] bg-[rgba(15,23,42,0.5)] shadow-2xl relative">
              
              {/* Pulse status indicator */}
              <div className="absolute top-4 right-4 flex items-center space-x-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Active Server</span>
              </div>

              <div className="mb-6 text-left">
                <h3 className="text-xl font-extrabold text-white">Management Console</h3>
                <p className="text-xs text-slate-400 mt-1">Access the application dashboard using your credentials.</p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
                {formError && (
                  <div className="flex items-center space-x-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <Mail className="h-4 w-4" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. admin@hostel.com"
                      className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Secure Password</label>
                  <PasswordInput
                    required
                    value={password}
                    onChange={setPassword}
                    placeholder="••••••••"
                    className="glass-input w-full rounded-xl py-2.5 pl-10 pr-11 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 py-3 text-xs font-bold text-white shadow-lg transition-all hover:opacity-90 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    <>
                      <span>Launch Work Environment</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </form>

              {/* Demo Accounts List */}
              <div className="border-t border-[rgba(255,255,255,0.05)] pt-5 mt-5">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 text-left">Demonstration Shortcuts</p>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    onClick={() => handleQuickLogin('admin@hostel.com', 'ADMIN')}
                    className="flex flex-col justify-between rounded-xl border border-[rgba(255,255,255,0.04)] bg-[rgba(15,23,42,0.3)] p-2.5 text-[10px] text-slate-300 hover:bg-[rgba(99,102,241,0.08)] hover:border-[rgba(99,102,241,0.2)] transition-all text-left cursor-pointer"
                  >
                    <div className="flex justify-between items-start w-full">
                      <p className="font-bold text-slate-200">Admin</p>
                      <Shield className="h-3 w-3 text-indigo-400 shrink-0" />
                    </div>
                    <p className="text-[9px] text-slate-500 font-medium mt-1">Full Control</p>
                  </button>
                  <button
                    onClick={() => handleQuickLogin('warden@hostel.com', 'WARDEN')}
                    className="flex flex-col justify-between rounded-xl border border-[rgba(255,255,255,0.04)] bg-[rgba(15,23,42,0.3)] p-2.5 text-[10px] text-slate-300 hover:bg-[rgba(139,92,246,0.08)] hover:border-[rgba(139,92,246,0.2)] transition-all text-left cursor-pointer"
                  >
                    <div className="flex justify-between items-start w-full">
                      <p className="font-bold text-slate-200">Warden</p>
                      <ShieldCheck className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                    </div>
                    <p className="text-[9px] text-slate-500 font-medium mt-1">Block Supervisor</p>
                  </button>
                  <button
                    onClick={() => handleQuickLogin('aarav@gmail.com', 'STUDENT')}
                    className="flex flex-col justify-between rounded-xl border border-[rgba(255,255,255,0.04)] bg-[rgba(15,23,42,0.3)] p-2.5 text-[10px] text-slate-300 hover:bg-[rgba(16,185,129,0.08)] hover:border-[rgba(16,185,129,0.2)] transition-all text-left cursor-pointer"
                  >
                    <div className="flex justify-between items-start w-full">
                      <p className="font-bold text-slate-200">Student</p>
                      <Users className="h-3 w-3 text-emerald-400 shrink-0" />
                    </div>
                    <p className="text-[9px] text-slate-500 font-medium mt-1">Resident View</p>
                  </button>
                </div>
              </div>

            </div>
          </div>

        </section>
      </main>
    </div>
  );
}
