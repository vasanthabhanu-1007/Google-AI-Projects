import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, ShieldAlert, ShieldCheck, Zap, AlertTriangle, Eye, EyeOff, Copy, Check, ArrowRight } from 'lucide-react';
import { calculateStrength } from '../utils/passwordGenerator';
import { StrengthResult } from '../types';

interface PasswordAuditorProps {
  onNotify: (msg: string) => void;
  onGoToGenerator: () => void;
}

export const PasswordAuditor: React.FC<PasswordAuditorProps> = ({ onNotify, onGoToGenerator }) => {
  const [testPassword, setTestPassword] = useState('');
  const [showPass, setShowPass] = useState(true);
  const [copied, setCopied] = useState(false);

  const strength: StrengthResult = calculateStrength(testPassword);

  const handleCopy = () => {
    if (!testPassword) return;
    navigator.clipboard.writeText(testPassword);
    setCopied(true);
    onNotify('Copied evaluated password');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center gap-2">
          <Search className="w-8 h-8 text-rose-500" />
          <span>Password Security Auditor</span>
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl mx-auto">
          Test any password to evaluate its cryptographic strength, estimated crack time, entropy score, and common pattern risks.
        </p>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl backdrop-blur-sm space-y-6">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-2">
            Enter Password to Audit
          </label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              value={testPassword}
              onChange={(e) => setTestPassword(e.target.value)}
              placeholder="Paste or type a password here..."
              className="w-full p-4 pr-24 rounded-xl bg-slate-50 dark:bg-[#020617] border-2 border-slate-200 dark:border-slate-800 focus:border-rose-500 font-mono text-slate-900 dark:text-white text-base tracking-wide focus:outline-none"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              {testPassword && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="p-1.5 text-rose-400 hover:text-rose-300"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Security Metric Card */}
        {testPassword ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pt-2"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#020617] border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Entropy Score</p>
                <p className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1">{strength.entropyBits} Bits</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#020617] border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Overall Rating</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{strength.label}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#020617] border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Estimated Crack Time</p>
                <p className="text-lg font-bold font-mono text-rose-600 dark:text-rose-300 mt-1">{strength.crackTime}</p>
              </div>
            </div>

            {/* Strength Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Security Rating Index</span>
                <span>{strength.score}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-950 p-0.5 border border-slate-200 dark:border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${strength.color}`}
                  style={{ width: `${Math.max(5, strength.score)}%` }}
                />
              </div>
            </div>

            {/* Feedback & Findings */}
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                Audit Findings & Recommendations
              </h4>
              <ul className="space-y-2">
                {strength.feedback.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {strength.score < 70 && (
              <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                  <p className="text-xs">
                    This password exhibits vulnerable characteristics. We strongly recommend generating a high-entropy replacement.
                  </p>
                </div>
                <button
                  onClick={onGoToGenerator}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs whitespace-nowrap flex items-center gap-1.5"
                >
                  Generate Strong Replacement
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="py-8 text-center text-slate-500 text-xs italic">
            Type or paste a password above to begin security evaluation
          </div>
        )}
      </div>
    </div>
  );
};
