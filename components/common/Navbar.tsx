'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import NotificationBell from './NotificationBell';
import {
  HeartHandshake,
  User,
  LogOut,
  ChevronDown,
  RotateCcw,
  ShieldCheck,
  Users,
  Compass,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react';
import { authFetch } from '@/lib/authFetch';

export default function Navbar() {
  const { user, logout, switchAccount } = useAuth();
  const pathname = usePathname();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [accountsData, setAccountsData] = useState<{
    demoAccounts: any[];
    customAccounts: any[];
  }>({ demoAccounts: [], customAccounts: [] });
  const [loadingAccounts, setLoadingAccounts] = useState(false);

  // Determine active portal based on current route path first, then user role
  const isRequesterActive =
    pathname?.startsWith('/requester') ||
    pathname?.startsWith('/requests') ||
    pathname?.startsWith('/dashboard/requester') ||
    (!pathname?.startsWith('/volunteer') && !pathname?.startsWith('/coordinator') && user?.role === 'requester');

  const isVolunteerActive =
    pathname?.startsWith('/volunteer') ||
    pathname?.startsWith('/dashboard/volunteer') ||
    (!pathname?.startsWith('/requester') && !pathname?.startsWith('/coordinator') && user?.role === 'volunteer');

  const isCoordinatorActive =
    pathname?.startsWith('/coordinator') ||
    pathname?.startsWith('/dashboard/coordinator') ||
    (!pathname?.startsWith('/requester') && !pathname?.startsWith('/volunteer') && user?.role === 'coordinator');

  const fetchAccounts = async () => {
    try {
      setLoadingAccounts(true);
      const res = await fetch('/api/auth/accounts');
      const data = await res.json();
      if (data.success) {
        setAccountsData({
          demoAccounts: data.demoAccounts || [],
          customAccounts: data.customAccounts || [],
        });
      }
    } catch (e) {
      console.error('Failed to load accounts:', e);
    } finally {
      setLoadingAccounts(false);
    }
  };

  useEffect(() => {
    if (switcherOpen) {
      fetchAccounts();
    }
  }, [switcherOpen]);

  const fallbackDemoAccounts = [
    { name: 'Kamala Devi', role: 'requester', email: 'kamala@careconnect.org', desc: 'Elderly Requester (78 yrs, Jayanagar)' },
    { name: 'Robert Pinto', role: 'requester', email: 'robert@careconnect.org', desc: 'Requester with Disability (Koramangala)' },
    { name: 'Rahul Verma', role: 'volunteer', email: 'rahul@careconnect.org', desc: 'Verified Approved Volunteer', kycStatus: 'APPROVED' },
    { name: 'Vikram Singh', role: 'volunteer', email: 'vikram@careconnect.org', desc: 'Volunteer (KYC Review Pending)', kycStatus: 'PENDING_KYC' },
    { name: 'Karthik Rajan', role: 'volunteer', email: 'karthik@careconnect.org', desc: 'Volunteer (KYC Rejected)', kycStatus: 'REJECTED' },
    { name: 'Sarah Jenkins', role: 'coordinator', email: 'admin@careconnect.org', desc: 'Care Coordinator & Admin' },
  ];

  const handleSelectAccount = async (email: string) => {
    setSwitcherOpen(false);
    await switchAccount(email);
  };

  const handleResetData = async () => {
    if (!confirm('Reset database to clean demo state?')) return;
    setIsResetting(true);
    try {
      const res = await authFetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert('Database re-seeded successfully!');
        window.location.reload();
      } else {
        alert('Reset failed: ' + data.error);
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-md shadow-teal-600/20 group-hover:bg-teal-700 transition-colors">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-1.5">
                CareConnect
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-teal-100 text-teal-800">
                  v2.0
                </span>
              </span>
              <span className="hidden sm:block text-[11px] text-slate-500 font-medium -mt-0.5">
                Community Assistance Matching
              </span>
            </div>
          </Link>

          {/* Role Navigation - Pure navigation links without silent account changes */}
          {user && (
            <nav className="hidden md:flex items-center gap-1.5 bg-slate-100/90 p-1.5 rounded-2xl text-xs font-semibold border border-slate-200/60 shadow-xs">
              <Link
                href="/requester"
                className={`px-3.5 py-1.5 rounded-xl transition-all duration-150 ${
                  isRequesterActive
                    ? 'bg-white text-teal-800 shadow-sm font-bold ring-1 ring-slate-200/50'
                    : 'text-slate-600 hover:text-teal-900 hover:bg-white/70 hover:shadow-xs'
                }`}
              >
                Requester Portal
              </Link>
              <Link
                href="/volunteer"
                className={`px-3.5 py-1.5 rounded-xl transition-all duration-150 ${
                  isVolunteerActive
                    ? 'bg-white text-teal-800 shadow-sm font-bold ring-1 ring-slate-200/50'
                    : 'text-slate-600 hover:text-teal-900 hover:bg-white/70 hover:shadow-xs'
                }`}
              >
                Volunteer Portal
              </Link>
              <Link
                href="/coordinator"
                className={`px-3.5 py-1.5 rounded-xl transition-all duration-150 ${
                  isCoordinatorActive
                    ? 'bg-white text-teal-800 shadow-sm font-bold ring-1 ring-slate-200/50'
                    : 'text-slate-600 hover:text-teal-900 hover:bg-white/70 hover:shadow-xs'
                }`}
              >
                Coordinator Hub
              </Link>
            </nav>
          )}
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Account / Persona Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setSwitcherOpen(!switcherOpen)}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-sm transition"
              title="Switch persona or registered account"
            >
              <Compass className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <div className="flex items-center gap-1.5 text-left">
                <span className="font-semibold text-slate-800 max-w-[120px] sm:max-w-[150px] truncate">
                  {user ? user.name : 'Switch Account'}
                </span>
                {user && (
                  <span
                    className={`text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded tracking-wider ${
                      user.role === 'coordinator'
                        ? 'bg-purple-100 text-purple-800'
                        : user.role === 'volunteer'
                        ? user.kycStatus === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                        : 'bg-teal-100 text-teal-800'
                    }`}
                  >
                    {user.role === 'volunteer' && user.kycStatus === 'APPROVED' ? 'VOL (VERIFIED)' : user.role}
                  </span>
                )}
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
            </button>

            {switcherOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setSwitcherOpen(false)} />
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-200 z-50 p-2 animate-in fade-in slide-in-from-top-2 max-h-[85vh] overflow-y-auto">
                  <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between text-xs sticky top-0 bg-white z-10">
                    <span className="font-bold text-slate-800">Switch Account / Persona</span>
                    <button
                      onClick={handleResetData}
                      disabled={isResetting}
                      className="text-[11px] text-teal-700 hover:text-teal-900 flex items-center gap-1 font-medium"
                      title="Reset database to fresh seed state"
                    >
                      <RotateCcw className={`w-3 h-3 ${isResetting ? 'animate-spin' : ''}`} />
                      Reset Demo Data
                    </button>
                  </div>

                  {/* Registered Custom Accounts Section */}
                  {accountsData.customAccounts && accountsData.customAccounts.length > 0 && (
                    <div className="py-2 border-b border-slate-100">
                      <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Your Registered Accounts
                      </div>
                      <div className="space-y-1 mt-1">
                        {accountsData.customAccounts.map((acc: any) => {
                          const isCurrent = user?.email?.toLowerCase() === acc.email?.toLowerCase();
                          return (
                            <button
                              key={acc.id || acc.email}
                              onClick={() => handleSelectAccount(acc.email)}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs flex flex-col transition cursor-pointer ${
                                isCurrent
                                  ? 'bg-teal-50 border border-teal-200/80 font-semibold shadow-xs'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-slate-900 font-semibold">{acc.name}</span>
                                  {isCurrent && (
                                    <span className="text-[10px] bg-teal-600 text-white font-bold px-1.5 py-0.2 rounded-full">
                                      Active
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-[10px] uppercase font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                                    {acc.role}
                                  </span>
                                  {acc.role === 'volunteer' && (
                                    <span
                                      className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                                        acc.kycStatus === 'APPROVED'
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : acc.kycStatus === 'REJECTED'
                                          ? 'bg-rose-100 text-rose-800'
                                          : 'bg-amber-100 text-amber-800'
                                      }`}
                                    >
                                      {acc.kycStatus || 'PENDING_KYC'}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <span className="text-[11px] text-slate-500 font-mono mt-0.5">{acc.email}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Built-in Demo Personas Section */}
                  <div className="py-2">
                    <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Demo Personas
                    </div>
                    <div className="space-y-1 mt-1">
                      {(accountsData.demoAccounts.length > 0 ? accountsData.demoAccounts : fallbackDemoAccounts).map((acc: any) => {
                        const isCurrent = user?.email?.toLowerCase() === acc.email?.toLowerCase();
                        return (
                          <button
                            key={acc.email}
                            onClick={() => handleSelectAccount(acc.email)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs flex flex-col transition cursor-pointer ${
                              isCurrent
                                ? 'bg-teal-50 border border-teal-200/80 font-semibold shadow-xs'
                                : 'hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="text-slate-900 font-medium">{acc.name}</span>
                                {isCurrent && (
                                  <span className="text-[10px] bg-teal-600 text-white font-bold px-1.5 py-0.2 rounded-full">
                                    Active
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] uppercase font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                                  {acc.role}
                                </span>
                                {acc.role === 'volunteer' && (
                                  <span
                                    className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                                      acc.kycStatus === 'APPROVED'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : acc.kycStatus === 'REJECTED'
                                        ? 'bg-rose-100 text-rose-800'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {acc.kycStatus || 'PENDING_KYC'}
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="text-[11px] text-slate-500 font-normal">
                              {acc.desc || acc.email}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {user ? (
            <>
              {/* Notifications */}
              <NotificationBell />

              {/* User Profile & Logout */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="hidden sm:block text-right">
                  <div className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</div>
                  <div className="text-[10px] uppercase tracking-wider text-teal-700 font-bold">{user.role}</div>
                </div>

                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 transition"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
