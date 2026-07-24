import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  KeyRound, RefreshCw, Copy, Check, Eye, EyeOff, Save, History, 
  Sliders, ShieldAlert, ShieldCheck, HelpCircle, Layers, Sparkles, Trash2, Zap 
} from 'lucide-react';
import { GeneratorOptions, StrengthResult, PasswordHistoryItem, VaultCategory, User } from '../types';
import { generatePassword, calculateStrength } from '../utils/passwordGenerator';
import { addPasswordToHistory, getPasswordHistory, clearPasswordHistory, saveVaultItem } from '../utils/storage';
import confetti from 'canvas-confetti';

interface PasswordGeneratorProps {
  user: User | null;
  onNotify: (msg: string) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSavedToVault?: () => void;
}

export const PasswordGenerator: React.FC<PasswordGeneratorProps> = ({
  user,
  onNotify,
  onOpenAuth,
  onSavedToVault,
}) => {
  const [options, setOptions] = useState<GeneratorOptions>({
    mode: 'random',
    length: 18,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    avoidAmbiguous: true,
    customSymbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
    wordCount: 4,
    wordSeparator: '-',
    capitalizeWords: true,
    includeNumberInPassphrase: true,
    pinLength: 6,
  });

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true);
  const [copied, setCopied] = useState(false);
  const [strength, setStrength] = useState<StrengthResult>(calculateStrength(''));
  const [history, setHistory] = useState<PasswordHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Save Modal state
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [vaultTitle, setVaultTitle] = useState('');
  const [vaultUsername, setVaultUsername] = useState('');
  const [vaultUrl, setVaultUrl] = useState('');
  const [vaultCategory, setVaultCategory] = useState<VaultCategory>('General');
  const [vaultNotes, setVaultNotes] = useState('');

  const handleGenerate = () => {
    const pass = generatePassword(options);
    setPassword(pass);
    const str = calculateStrength(pass);
    setStrength(str);
    setCopied(false);

    // Save to history
    if (pass) {
      const histItem = addPasswordToHistory({
        password: pass,
        strength: str.label,
        entropyBits: str.entropyBits,
        mode: options.mode,
      });
      setHistory(getPasswordHistory());
    }
  };

  useEffect(() => {
    handleGenerate();
    setHistory(getPasswordHistory());
  }, [
    options.mode,
    options.length,
    options.uppercase,
    options.lowercase,
    options.numbers,
    options.symbols,
    options.avoidAmbiguous,
    options.wordCount,
    options.wordSeparator,
    options.capitalizeWords,
    options.includeNumberInPassphrase,
    options.pinLength,
  ]);

  const handleCopy = (textToCopy?: string) => {
    const target = textToCopy || password;
    if (!target) return;
    navigator.clipboard.writeText(target);
    setCopied(true);
    onNotify('Password copied to clipboard!');
    confetti({
      particleCount: 25,
      spread: 50,
      origin: { y: 0.7 },
      colors: ['#f43f5e', '#fb7185', '#e11d48'],
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenSaveModal = () => {
    if (!user) {
      onNotify('Please sign in to save passwords in your vault.');
      onOpenAuth('login');
      return;
    }
    setVaultTitle('');
    setVaultUsername(user.email || '');
    setVaultUrl('');
    setVaultCategory('General');
    setVaultNotes('');
    setIsSaveModalOpen(true);
  };

  const handleConfirmSaveToVault = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!vaultTitle.trim()) {
      onNotify('Please enter a title (e.g. GitHub, Work Email)');
      return;
    }

    saveVaultItem({
      userId: user.id,
      title: vaultTitle.trim(),
      username: vaultUsername.trim(),
      password,
      url: vaultUrl.trim(),
      category: vaultCategory,
      notes: vaultNotes.trim(),
      isFavorite: false,
      strength: strength.label,
      entropyBits: strength.entropyBits,
    });

    setIsSaveModalOpen(false);
    onNotify(`Saved "${vaultTitle}" securely to your RosePass Vault!`);
    if (onSavedToVault) onSavedToVault();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Title Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-2">
          <KeyRound className="w-8 h-8 text-rose-500" />
          <span>Cryptographic Password Generator</span>
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl mx-auto">
          Customize length, character variance, and high-entropy word lists. All operations run 100% locally on your machine.
        </p>
      </div>

      {/* Main Password Box Display Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl backdrop-blur-sm relative">
        <div className="flex items-center justify-between pb-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-mono font-bold uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5" />
            Generated Password
          </span>
          <div className="flex items-center gap-3">
            <span className="font-mono text-slate-700 dark:text-slate-300">{password.length} Chars</span>
            <span className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-md font-mono text-[11px] font-bold">
              {strength.entropyBits} Bits
            </span>
          </div>
        </div>

        {/* Output Area */}
        <div className="relative my-3">
          <div className="w-full p-5 pr-32 rounded-xl bg-slate-50 dark:bg-[#020617] border-2 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-mono text-base sm:text-lg lg:text-xl tracking-wider break-all shadow-inner flex items-center min-h-[68px]">
            {showPassword ? (
              <span className="text-slate-900 dark:text-rose-50 selection:bg-rose-500 selection:text-white">
                {password}
              </span>
            ) : (
              <span className="text-slate-400 dark:text-slate-600 tracking-widest">
                {'•'.repeat(password.length || 18)}
              </span>
            )}
          </div>

          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-white dark:bg-[#020617] p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
            <button
              onClick={() => setShowPassword(!showPassword)}
              title={showPassword ? 'Hide Password' : 'Show Password'}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>

            <button
              onClick={handleGenerate}
              title="Generate New"
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleCopy()}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                copied
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-600 hover:text-white border border-rose-500/30'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Strength Progress Meter */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
              Strength Rating:
              <strong className="text-slate-900 dark:text-slate-200 font-semibold">{strength.label}</strong>
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-mono">
              Time to Crack: <strong className="text-rose-600 dark:text-rose-400">{strength.crackTime}</strong>
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-950 p-0.5 border border-slate-200 dark:border-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${strength.color}`}
              style={{ width: `${Math.max(5, strength.score)}%` }}
            />
          </div>
        </div>

        {/* Quick Save to Vault CTA */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenSaveModal}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs transition-all shadow-md shadow-rose-950/50 border border-rose-400/30 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save to RosePass Vault</span>
            </button>

            <button
              onClick={() => setShowHistory(!showHistory)}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs transition-all border border-slate-200 dark:border-slate-800 flex items-center gap-1.5"
            >
              <History className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>History ({history.length})</span>
            </button>
          </div>

          <span className="text-[11px] text-slate-500 hidden sm:inline">
            Cryptographically generated via <code className="text-slate-600 dark:text-slate-400">crypto.getRandomValues</code>
          </span>
        </div>
      </div>

      {/* Generator Controls & Options Tabs */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl backdrop-blur-sm space-y-6">
        
        {/* Mode Selector */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-3">
            Generator Mode
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 bg-slate-100 dark:bg-[#020617] rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setOptions({ ...options, mode: 'random' })}
              className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                options.mode === 'random'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Random
            </button>

            <button
              onClick={() => setOptions({ ...options, mode: 'passphrase' })}
              className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                options.mode === 'passphrase'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              Passphrase
            </button>

            <button
              onClick={() => setOptions({ ...options, mode: 'pronounceable' })}
              className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                options.mode === 'pronounceable'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Pronounceable
            </button>

            <button
              onClick={() => setOptions({ ...options, mode: 'pin' })}
              className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                options.mode === 'pin'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              PIN
            </button>
          </div>
        </div>

        {/* Dynamic Controls based on selected mode */}
        {options.mode === 'random' && (
          <div className="space-y-6">
            {/* Length Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Password Length</label>
                <span className="font-mono text-sm font-bold text-rose-600 dark:text-rose-400 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1 rounded-lg">
                  {options.length} Characters
                </span>
              </div>
              <input
                type="range"
                min="6"
                max="64"
                value={options.length}
                onChange={(e) => setOptions({ ...options, length: parseInt(e.target.value) })}
                className="w-full accent-rose-500 bg-slate-200 dark:bg-slate-950 h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>6 Chars</span>
                <span>18 (Recommended)</span>
                <span>32 Chars</span>
                <span>64 Chars</span>
              </div>
            </div>

            {/* Character Set Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Uppercase Letters</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">A-Z</p>
                </div>
                <input
                  type="checkbox"
                  checked={options.uppercase}
                  onChange={(e) => setOptions({ ...options, uppercase: e.target.checked })}
                  className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Lowercase Letters</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">a-z</p>
                </div>
                <input
                  type="checkbox"
                  checked={options.lowercase}
                  onChange={(e) => setOptions({ ...options, lowercase: e.target.checked })}
                  className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Numeric Digits</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">0-9</p>
                </div>
                <input
                  type="checkbox"
                  checked={options.numbers}
                  onChange={(e) => setOptions({ ...options, numbers: e.target.checked })}
                  className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 cursor-pointer transition-colors">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Special Symbols</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">!@#$%^&*</p>
                </div>
                <input
                  type="checkbox"
                  checked={options.symbols}
                  onChange={(e) => setOptions({ ...options, symbols: e.target.checked })}
                  className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                />
              </label>
            </div>

            {/* Avoid Ambiguous Characters */}
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 cursor-pointer transition-colors">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Avoid Ambiguous Characters</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Excludes lookalike characters like (1, l, I, 0, O)</p>
              </div>
              <input
                type="checkbox"
                checked={options.avoidAmbiguous}
                onChange={(e) => setOptions({ ...options, avoidAmbiguous: e.target.checked })}
                className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
              />
            </label>
          </div>
        )}

        {options.mode === 'passphrase' && (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Number of Words</label>
                <span className="font-mono text-sm font-bold text-rose-600 dark:text-rose-400 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1 rounded-lg">
                  {options.wordCount} Words
                </span>
              </div>
              <input
                type="range"
                min="3"
                max="8"
                value={options.wordCount}
                onChange={(e) => setOptions({ ...options, wordCount: parseInt(e.target.value) })}
                className="w-full accent-rose-500 bg-slate-200 dark:bg-slate-950 h-2 rounded-lg cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Word Separator
                </label>
                <input
                  type="text"
                  maxLength={3}
                  value={options.wordSeparator}
                  onChange={(e) => setOptions({ ...options, wordSeparator: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-mono text-sm focus:border-rose-500 focus:outline-none"
                  placeholder="e.g. - or _"
                />
              </div>

              <div className="flex flex-col justify-end space-y-3">
                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 cursor-pointer">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Capitalize Words</span>
                  <input
                    type="checkbox"
                    checked={options.capitalizeWords}
                    onChange={(e) => setOptions({ ...options, capitalizeWords: e.target.checked })}
                    className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 cursor-pointer">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Append Random Number</span>
                  <input
                    type="checkbox"
                    checked={options.includeNumberInPassphrase}
                    onChange={(e) => setOptions({ ...options, includeNumberInPassphrase: e.target.checked })}
                    className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {options.mode === 'pronounceable' && (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Length</label>
                <span className="font-mono text-sm font-bold text-rose-600 dark:text-rose-400 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1 rounded-lg">
                  {options.length} Characters
                </span>
              </div>
              <input
                type="range"
                min="8"
                max="32"
                value={options.length}
                onChange={(e) => setOptions({ ...options, length: parseInt(e.target.value) })}
                className="w-full accent-rose-500 bg-slate-200 dark:bg-slate-950 h-2 rounded-lg cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 cursor-pointer">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Include Digits</span>
                <input
                  type="checkbox"
                  checked={options.numbers}
                  onChange={(e) => setOptions({ ...options, numbers: e.target.checked })}
                  className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-rose-500/40 cursor-pointer">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Include Symbols</span>
                <input
                  type="checkbox"
                  checked={options.symbols}
                  onChange={(e) => setOptions({ ...options, symbols: e.target.checked })}
                  className="w-4 h-4 accent-rose-500 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>
        )}

        {options.mode === 'pin' && (
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">PIN Code Digits</label>
                <span className="font-mono text-sm font-bold text-rose-600 dark:text-rose-400 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1 rounded-lg">
                  {options.pinLength} Digits
                </span>
              </div>
              <input
                type="range"
                min="4"
                max="12"
                value={options.pinLength}
                onChange={(e) => setOptions({ ...options, pinLength: parseInt(e.target.value) })}
                className="w-full accent-rose-500 bg-slate-200 dark:bg-slate-950 h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>4 Digits (Standard)</span>
                <span>6 Digits (Recommended)</span>
                <span>12 Digits (Vault PIN)</span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Security Feedback Box */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3 shadow-md dark:shadow-none">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" />
          Real-Time Entropy Analysis & Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {strength.feedback.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* History Drawer Modal / Section */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xl dark:shadow-none"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                Session Password Generation History
              </h3>
              <button
                onClick={() => {
                  clearPasswordHistory();
                  setHistory([]);
                  onNotify('Cleared password history');
                }}
                className="text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-4">No recent passwords generated</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                {history.map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-xs"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <span className="font-mono text-slate-800 dark:text-slate-200 truncate max-w-[200px] sm:max-w-md">
                        {h.password}
                      </span>
                      <span className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono">
                        {h.entropyBits} bits
                      </span>
                    </div>

                    <button
                      onClick={() => handleCopy(h.password)}
                      className="px-2.5 py-1 rounded bg-slate-200 dark:bg-slate-800 hover:bg-rose-600 hover:text-white text-slate-700 dark:text-slate-300 text-[11px] font-medium transition-colors flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save To Vault Modal */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md p-6 rounded-2xl bg-white dark:bg-slate-900 border border-rose-500/40 text-slate-900 dark:text-white shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Save className="w-4 h-4 text-rose-500" />
                Save Credential to RosePass Vault
              </h3>
              <button
                onClick={() => setIsSaveModalOpen(false)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmSaveToVault} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Title / Account Name *</label>
                <input
                  type="text"
                  required
                  value={vaultTitle}
                  onChange={(e) => setVaultTitle(e.target.value)}
                  placeholder="e.g. GitHub, Work Email, Stash"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Username / Email</label>
                <input
                  type="text"
                  value={vaultUsername}
                  onChange={(e) => setVaultUsername(e.target.value)}
                  placeholder="e.g. user@example.com"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Category</label>
                <select
                  value={vaultCategory}
                  onChange={(e) => setVaultCategory(e.target.value as VaultCategory)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none"
                >
                  <option value="General">General</option>
                  <option value="Work">Work</option>
                  <option value="Personal">Personal</option>
                  <option value="Social">Social</option>
                  <option value="Finance">Finance</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Password</label>
                <div className="w-full px-3 py-2 bg-slate-100 dark:bg-black border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-rose-600 dark:text-rose-300 truncate">
                  {password}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={vaultNotes}
                  onChange={(e) => setVaultNotes(e.target.value)}
                  placeholder="2FA recovery codes, pin notes..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSaveModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-950/50"
                >
                  Save to Vault
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
