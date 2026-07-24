import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Settings, User as UserIcon, Shield, Lock, Save, X, Trash2, KeyRound } from 'lucide-react';
import { User } from '../types';
import { updateUserPreferences } from '../utils/storage';

interface AccountModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onUpdateUser: (updated: User) => void;
  onNotify: (msg: string) => void;
  onLogout: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  user,
  onClose,
  onUpdateUser,
  onNotify,
  onLogout,
}) => {
  if (!isOpen || !user) return null;

  const [defaultLength, setDefaultLength] = useState(user.preferences?.defaultLength || 18);
  const [autoClearSeconds, setAutoClearSeconds] = useState(user.preferences?.autoClearClipboardSeconds || 15);
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(user.preferences?.avoidAmbiguous ?? true);

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = updateUserPreferences(user.id, {
      defaultLength,
      autoClearClipboardSeconds: autoClearSeconds,
      avoidAmbiguous,
    });
    if (updated) {
      onUpdateUser(updated);
      onNotify('Updated account security preferences');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-2xl relative space-y-6"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center font-bold">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Account & Vault Settings</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
        </div>

        {/* User Profile Details */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#020617] border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
          <div className="flex justify-between text-slate-700 dark:text-slate-300">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Account Name:</span>
            <span className="font-bold text-slate-900 dark:text-white">{user.name}</span>
          </div>
          <div className="flex justify-between text-slate-700 dark:text-slate-300">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Account Created:</span>
            <span>{new Date(user.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between text-slate-700 dark:text-slate-300">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Vault Security Level:</span>
            <span className="text-rose-600 dark:text-rose-400 font-mono font-bold">AES-256 Zero Knowledge</span>
          </div>
        </div>

        {/* Generator Default Preferences Form */}
        <form onSubmit={handleSavePreferences} className="space-y-4 text-xs">
          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Default Generator Preferences
          </h4>

          <div>
            <div className="flex justify-between mb-1">
              <label className="text-slate-700 dark:text-slate-300 font-medium">Default Password Length</label>
              <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">{defaultLength} Chars</span>
            </div>
            <input
              type="range"
              min="8"
              max="64"
              value={defaultLength}
              onChange={(e) => setDefaultLength(parseInt(e.target.value))}
              className="w-full accent-rose-500 bg-slate-100 dark:bg-[#020617] h-2 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Auto-Clear Clipboard Timer
            </label>
            <select
              value={autoClearSeconds}
              onChange={(e) => setAutoClearSeconds(parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#020617] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none"
            >
              <option value={10}>10 Seconds (Maximum Security)</option>
              <option value={15}>15 Seconds (Standard)</option>
              <option value={30}>30 Seconds</option>
              <option value={60}>60 Seconds</option>
            </select>
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 cursor-pointer">
            <span className="text-slate-800 dark:text-slate-200 font-medium">Avoid Ambiguous Characters by Default</span>
            <input
              type="checkbox"
              checked={avoidAmbiguous}
              onChange={(e) => setAvoidAmbiguous(e.target.checked)}
              className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
            />
          </label>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800/60 font-semibold text-xs flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Sign Out
            </button>

            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-950/50 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              Save Preferences
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
