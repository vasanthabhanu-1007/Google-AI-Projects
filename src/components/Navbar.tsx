import React from 'react';
import { Shield, KeyRound, Lock, User as UserIcon, LogOut, Sparkles, Layers, Search, Settings, Sun, Moon } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
  activeTab: 'home' | 'generator' | 'vault' | 'auditor' | 'bulk';
  setActiveTab: (tab: 'home' | 'generator' | 'vault' | 'auditor' | 'bulk') => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOpenAccount: () => void;
  onLogout: () => void;
  vaultCount: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onOpenAccount,
  onLogout,
  vaultCount,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#020617]/80 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('home')} 
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-rose-900/30 group-hover:bg-rose-500 transition-colors">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white font-sans uppercase">
                RosePass<span className="text-rose-500">.</span>
              </span>
              <span className="text-[10px] font-mono tracking-widest text-rose-600 dark:text-rose-400 uppercase bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full font-bold">
                PRO VAULT
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 -mt-0.5 hidden sm:block">Zero-Knowledge Entropy Engine</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('home')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'home'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Overview
          </button>

          <button
            onClick={() => setActiveTab('generator')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'generator'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/60'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Generator
          </button>

          <button
            onClick={() => setActiveTab('vault')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'vault'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/60'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            Vault
            {vaultCount > 0 && (
              <span className="ml-0.5 bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full border border-rose-300 dark:border-rose-800/60">
                {vaultCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('auditor')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'auditor'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/60'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Auditor
          </button>

          <button
            onClick={() => setActiveTab('bulk')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'bulk'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Bulk Tool
          </button>
        </nav>

        {/* Controls and Account */}
        <div className="flex items-center gap-2.5">
          {/* Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-rose-500/50 transition-all text-xs font-bold shadow-sm"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline text-[11px] font-mono tracking-wider">LIGHT</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span className="hidden sm:inline text-[11px] font-mono tracking-wider">DARK</span>
              </>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenAccount}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-rose-500/50 hover:bg-slate-200 dark:hover:bg-slate-800/80 transition-all text-xs font-medium"
              >
                <div className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 flex items-center justify-center font-bold text-[11px]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline max-w-[100px] truncate">{user.name}</span>
                <Settings className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              </button>

              <button
                onClick={onLogout}
                title="Log Out"
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors border border-transparent hover:border-rose-200 dark:hover:border-rose-900/50"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 active:bg-rose-700 rounded-xl transition-all shadow-md shadow-rose-900/20 border border-rose-500/50 flex items-center gap-1.5"
              >
                <UserIcon className="w-3.5 h-3.5" />
                Sign Up
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Nav bar bottom */}
      <div className="md:hidden flex items-center justify-around bg-white dark:bg-[#020617] border-t border-slate-200 dark:border-slate-800 py-2 px-2">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium ${
            activeTab === 'home' ? 'text-rose-400' : 'text-slate-400'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Home
        </button>
        <button
          onClick={() => setActiveTab('generator')}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium ${
            activeTab === 'generator' ? 'text-rose-400' : 'text-slate-400'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          Generator
        </button>
        <button
          onClick={() => setActiveTab('vault')}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium ${
            activeTab === 'vault' ? 'text-rose-400' : 'text-slate-400'
          }`}
        >
          <Lock className="w-4 h-4" />
          Vault
        </button>
        <button
          onClick={() => setActiveTab('auditor')}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium ${
            activeTab === 'auditor' ? 'text-rose-400' : 'text-slate-400'
          }`}
        >
          <Search className="w-4 h-4" />
          Auditor
        </button>
        <button
          onClick={() => setActiveTab('bulk')}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium ${
            activeTab === 'bulk' ? 'text-rose-400' : 'text-slate-400'
          }`}
        >
          <Layers className="w-4 h-4" />
          Bulk
        </button>
      </div>
    </header>
  );
};
