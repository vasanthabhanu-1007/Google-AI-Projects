/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { PasswordGenerator } from './components/PasswordGenerator';
import { VaultManager } from './components/VaultManager';
import { PasswordAuditor } from './components/PasswordAuditor';
import { BulkGenerator } from './components/BulkGenerator';
import { AuthModal } from './components/AuthModal';
import { AccountModal } from './components/AccountModal';
import { ToastContainer } from './components/Toast';
import { Footer } from './components/Footer';
import { User, NotificationToast } from './types';
import { initializeStorage, getCurrentUser, logoutUser, getVaultItems } from './utils/storage';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'generator' | 'vault' | 'auditor' | 'bulk'>('home');
  const [toasts, setToasts] = useState<NotificationToast[]>([]);
  const [vaultCount, setVaultCount] = useState<number>(0);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('rosepass_theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('rosepass_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  useEffect(() => {
    initializeStorage();
    const curr = getCurrentUser();
    setUser(curr);
    if (curr) {
      setVaultCount(getVaultItems(curr.id).length);
    }
  }, []);

  const handleNotify = (message: string, type: 'success' | 'info' | 'rose' = 'rose') => {
    const id = 't_' + Math.random().toString(36).substring(2, 9);
    const newToast: NotificationToast = { id, message, type };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleOpenAuth = (mode: 'login' | 'signup') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (loggedUser: User) => {
    setUser(loggedUser);
    setVaultCount(getVaultItems(loggedUser.id).length);
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setVaultCount(0);
    handleNotify('Signed out of RosePass');
    setActiveTab('home');
  };

  const handleVaultUpdated = () => {
    if (user) {
      setVaultCount(getVaultItems(user.id).length);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-rose-500 selection:text-white antialiased transition-colors duration-300">
      {/* Top Navbar */}
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={handleOpenAuth}
        onOpenAccount={() => setAccountModalOpen(true)}
        onLogout={handleLogout}
        vaultCount={vaultCount}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main View Area */}
      <main className="flex-1 w-full relative">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <Hero
                onGoToGenerator={() => setActiveTab('generator')}
                onOpenAuth={handleOpenAuth}
                onNotify={handleNotify}
                isLoggedIn={!!user}
              />
              <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-[#020617] py-12 transition-colors">
                <PasswordGenerator
                  user={user}
                  onNotify={handleNotify}
                  onOpenAuth={handleOpenAuth}
                  onSavedToVault={handleVaultUpdated}
                />
              </div>
            </motion.div>
          )}

          {activeTab === 'generator' && (
            <motion.div
              key="generator"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="py-6"
            >
              <PasswordGenerator
                user={user}
                onNotify={handleNotify}
                onOpenAuth={handleOpenAuth}
                onSavedToVault={handleVaultUpdated}
              />
            </motion.div>
          )}

          {activeTab === 'vault' && (
            <motion.div
              key="vault"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="py-6"
            >
              <VaultManager
                user={user}
                onNotify={handleNotify}
                onOpenAuth={handleOpenAuth}
                onGoToGenerator={() => setActiveTab('generator')}
              />
            </motion.div>
          )}

          {activeTab === 'auditor' && (
            <motion.div
              key="auditor"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="py-6"
            >
              <PasswordAuditor
                onNotify={handleNotify}
                onGoToGenerator={() => setActiveTab('generator')}
              />
            </motion.div>
          )}

          {activeTab === 'bulk' && (
            <motion.div
              key="bulk"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="py-6"
            >
              <BulkGenerator onNotify={handleNotify} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <Footer
        onGoToGenerator={() => setActiveTab('generator')}
        onGoToAuditor={() => setActiveTab('auditor')}
        onGoToVault={() => setActiveTab('vault')}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        onNotify={handleNotify}
      />

      <AccountModal
        isOpen={accountModalOpen}
        user={user}
        onClose={() => setAccountModalOpen(false)}
        onUpdateUser={(updated) => setUser(updated)}
        onNotify={handleNotify}
        onLogout={handleLogout}
      />
    </div>
  );
}
