'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { LogOut, User, Users, Shield, ArrowLeftRight, Activity, ShieldAlert } from 'lucide-react';

export default function Header() {
  const { user, logout, switchUser, availableUsers } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!user) return null;

  return (
    <header className="glass-card sticky top-0 z-40 w-full border-b border-[rgba(255,255,255,0.08)] bg-[rgba(11,15,25,0.7)] px-6 py-4 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        
        {/* Branding & Status */}
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-md">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              HAUSTEL <span className="text-xs font-semibold text-indigo-400">HUB</span>
            </h1>
            <p className="hidden text-xs text-slate-400 sm:block">Hostel Administration Portal</p>
          </div>
        </div>

        {/* User Info & Switch Panel */}
        <div className="flex items-center space-x-4">
          
          {/* Quick Swapper Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-2 rounded-lg border border-[rgba(255,255,255,0.1)] bg-[rgba(15,23,42,0.4)] px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-[rgba(99,102,241,0.1)] hover:text-white transition-all cursor-pointer"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span>Switch User Role</span>
            </button>

            {dropdownOpen && (
              <div className="glass-card absolute right-0 mt-2 w-64 rounded-xl border border-[rgba(255,255,255,0.1)] bg-[#0f172a] p-2 shadow-2xl z-50">
                <div className="px-3 py-2 border-b border-[rgba(255,255,255,0.05)]">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Demo User Swapper</p>
                </div>
                <div className="mt-1 space-y-1 max-h-60 overflow-y-auto">
                  {availableUsers.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        switchUser(u);
                        setDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-all hover:bg-[rgba(99,102,241,0.15)] hover:text-white cursor-pointer ${
                        u.email === user.email
                          ? 'bg-[rgba(99,102,241,0.2)] text-indigo-300 font-semibold'
                          : 'text-slate-300'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        {u.role === 'ADMIN' ? (
                          <Shield className="h-3.5 w-3.5 text-indigo-400" />
                        ) : u.role === 'WARDEN' ? (
                          <ShieldAlert className="h-3.5 w-3.5 text-purple-400" />
                        ) : (
                          <Users className="h-3.5 w-3.5 text-emerald-400" />
                        )}
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-[10px] text-slate-500">{u.email}</p>
                        </div>
                      </div>
                      <span className={`rounded-full px-1.5 py-0.5 text-[9px] uppercase ${
                        u.role === 'ADMIN'
                          ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                          : u.role === 'WARDEN'
                          ? 'bg-purple-950 text-purple-300 border border-purple-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}>
                        {u.role}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Current Profile Card */}
          <div className="hidden items-center space-x-3 border-l border-[rgba(255,255,255,0.08)] pl-4 md:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(99,102,241,0.15)] border border-[rgba(99,102,241,0.3)]">
              <User className="h-4.5 w-4.5 text-indigo-400" />
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-white">{user.name}</p>
              <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                user.role === 'ADMIN' 
                  ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                  : user.role === 'WARDEN'
                  ? 'bg-purple-950 text-purple-300 border border-purple-800'
                  : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
              }`}>
                {user.role}
              </span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={logout}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(244,63,94,0.2)] bg-[rgba(244,63,94,0.05)] text-rose-400 hover:bg-rose-900 hover:text-white hover:border-rose-700 transition-all cursor-pointer"
            title="Log Out"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>

        </div>
      </div>
    </header>
  );
}
