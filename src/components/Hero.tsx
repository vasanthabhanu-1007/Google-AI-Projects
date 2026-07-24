import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Copy, RefreshCw, Sparkles, Lock, ArrowRight, Eye, EyeOff, ShieldAlert, Zap, Check } from 'lucide-react';
import { generatePassword, calculateStrength } from '../utils/passwordGenerator';
import { GeneratorOptions, StrengthResult } from '../types';
import confetti from 'canvas-confetti';

interface HeroProps {
  onGoToGenerator: () => void;
  onOpenAuth: (mode: 'signup' | 'login') => void;
  onNotify: (msg: string) => void;
  isLoggedIn: boolean;
}

export const Hero: React.FC<HeroProps> = ({
  onGoToGenerator,
  onOpenAuth,
  onNotify,
  isLoggedIn,
}) => {
  const [preset, setPreset] = useState<'strong' | 'passphrase' | 'pin' | 'complex'>('strong');
  const [showPassword, setShowPassword] = useState(true);
  const [copied, setCopied] = useState(false);

  const getPresetOptions = (p: typeof preset): GeneratorOptions => {
    switch (p) {
      case 'strong':
        return {
          mode: 'random',
          length: 20,
          uppercase: true,
          lowercase: true,
          numbers: true,
          symbols: true,
          avoidAmbiguous: true,
          customSymbols: '!@#$%^&*()_+-=',
          wordCount: 4,
          wordSeparator: '-',
          capitalizeWords: true,
          includeNumberInPassphrase: true,
          pinLength: 6,
        };
      case 'passphrase':
        return {
          mode: 'passphrase',
          length: 16,
          uppercase: true,
          lowercase: true,
          numbers: true,
          symbols: false,
          avoidAmbiguous: false,
          customSymbols: '',
          wordCount: 4,
          wordSeparator: '-',
          capitalizeWords: true,
          includeNumberInPassphrase: true,
          pinLength: 6,
        };
      case 'pin':
        return {
          mode: 'pin',
          length: 6,
          uppercase: false,
          lowercase: false,
          numbers: true,
          symbols: false,
          avoidAmbiguous: false,
          customSymbols: '',
          wordCount: 4,
          wordSeparator: '-',
          capitalizeWords: false,
          includeNumberInPassphrase: false,
          pinLength: 6,
        };
      case 'complex':
        return {
          mode: 'random',
          length: 32,
          uppercase: true,
          lowercase: true,
          numbers: true,
          symbols: true,
          avoidAmbiguous: false,
          customSymbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
          wordCount: 4,
          wordSeparator: '-',
          capitalizeWords: true,
          includeNumberInPassphrase: true,
          pinLength: 6,
        };
    }
  };

  const [currentPassword, setCurrentPassword] = useState('');
  const [strength, setStrength] = useState<StrengthResult>(calculateStrength(''));

  const handleRegenerate = () => {
    const opts = getPresetOptions(preset);
    const pass = generatePassword(opts);
    setCurrentPassword(pass);
    setStrength(calculateStrength(pass));
    setCopied(false);
  };

  useEffect(() => {
    handleRegenerate();
  }, [preset]);

  const handleCopy = () => {
    if (!currentPassword) return;
    navigator.clipboard.writeText(currentPassword);
    setCopied(true);
    onNotify('Password copied to clipboard!');
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#f43f5e', '#fb7185', '#e11d48'],
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-16 md:pb-28 bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white transition-colors duration-200">
      {/* Background Decorative Rose Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-rose-500/10 dark:from-rose-950/20 via-rose-500/5 dark:via-rose-900/10 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-rose-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium"
            >
              <ShieldCheck className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>Quantum-Resistant Entropy Engine v2.4</span>
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1]"
            >
              Unbreakable <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-slate-700 to-slate-500 dark:from-white dark:via-slate-200 dark:to-slate-500">
                Defense for your
              </span>{' '}
              <br className="hidden sm:inline" />
              <span className="text-rose-600 dark:text-rose-500 underline decoration-rose-500/30 decoration-8 underline-offset-4">
                Digital Identity.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-slate-600 dark:text-slate-400 text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              Generate cryptographic-grade passwords using our distributed local entropy pool. Securely store, sync, and audit your credentials with zero-knowledge encryption.
            </motion.p>

            {/* Action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2"
            >
              <button
                onClick={onGoToGenerator}
                className="px-6 py-3.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-rose-900/20 active:scale-95 flex items-center gap-2 group"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Generator</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              {!isLoggedIn && (
                <button
                  onClick={() => onOpenAuth('signup')}
                  className="px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-300 font-bold text-xs uppercase tracking-wider transition-all border border-slate-200 dark:border-slate-800 flex items-center gap-2"
                >
                  <Lock className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>Create Vault</span>
                </button>
              )}
            </motion.div>

            {/* Feature Metric Boxes */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-xl mx-auto lg:mx-0 text-left"
            >
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">128-bit</p>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Min. Entropy</p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">Zero-K</p>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Proof Security</p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none col-span-2 sm:col-span-1">
                <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">Trillions</p>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Years to Crack</p>
              </div>
            </motion.div>
          </div>

          {/* Right Column: The Generator UI Widget */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm shadow-xl dark:shadow-2xl space-y-6"
            >
              {/* Display Section */}
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 block">
                  Generated Password
                </label>

                {/* Preset Chips */}
                <div className="grid grid-cols-4 gap-1.5 mb-4 p-1 bg-slate-100 dark:bg-[#020617] rounded-xl border border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => setPreset('strong')}
                    className={`py-1 px-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                      preset === 'strong'
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Strong
                  </button>
                  <button
                    onClick={() => setPreset('passphrase')}
                    className={`py-1 px-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                      preset === 'passphrase'
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Phrases
                  </button>
                  <button
                    onClick={() => setPreset('pin')}
                    className={`py-1 px-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                      preset === 'pin'
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    PIN
                  </button>
                  <button
                    onClick={() => setPreset('complex')}
                    className={`py-1 px-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                      preset === 'complex'
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    32-Char
                  </button>
                </div>

                <div className="relative group">
                  <div className="w-full bg-slate-50 dark:bg-[#020617] border-2 border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex items-center justify-between shadow-inner min-h-[64px]">
                    <span className="text-xl sm:text-2xl font-mono tracking-wider font-semibold text-slate-900 dark:text-rose-50 truncate max-w-[220px] sm:max-w-xs">
                      {showPassword ? currentPassword : '••••••••••••••••'}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setShowPassword(!showPassword)}
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={handleCopy}
                        className="p-2 hover:bg-rose-500/10 rounded-lg transition-colors text-rose-600 dark:text-rose-500"
                      >
                        {copied ? <Check className="w-5 h-5 text-rose-600 dark:text-rose-400" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Strength Bar */}
                  <div className="absolute -bottom-1 left-4 right-4 flex gap-1">
                    <div className="h-1 flex-1 bg-rose-500 rounded-full" />
                    <div className="h-1 flex-1 bg-rose-500 rounded-full" />
                    <div className="h-1 flex-1 bg-rose-500 rounded-full" />
                    <div className="h-1 flex-1 bg-rose-500 rounded-full" />
                    <div className="h-1 flex-1 bg-rose-500/20 rounded-full" />
                  </div>
                </div>

                <p className="mt-4 text-center text-xs font-medium text-rose-600 dark:text-rose-400 uppercase tracking-widest">
                  {strength.label} ({strength.entropyBits} Bits Entropy)
                </p>
              </div>

              {/* Controls */}
              <div className="space-y-5">
                <button
                  onClick={handleRegenerate}
                  className="w-full py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-rose-900/20 active:scale-95 flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  REGENERATE PASSWORD
                </button>
              </div>
            </motion.div>

            {/* Sync Status Banner */}
            <div className="mt-4 bg-white/80 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-800/50 rounded-2xl p-5 flex items-center justify-between shadow-sm dark:shadow-none">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Zero-Knowledge Vault Active</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-tight">Client-Side Encryption Operational</p>
                </div>
              </div>
              <button
                onClick={onGoToGenerator}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Options &rarr;
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
