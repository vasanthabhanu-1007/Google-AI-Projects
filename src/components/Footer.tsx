import React from 'react';
import { Shield, Lock, Cpu, KeyRound, Sparkles } from 'lucide-react';

interface FooterProps {
  onGoToGenerator: () => void;
  onGoToAuditor: () => void;
  onGoToVault: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onGoToGenerator,
  onGoToAuditor,
  onGoToVault,
}) => {
  return (
    <footer className="w-full bg-slate-50 dark:bg-[#020617] border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand Column */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 flex items-center justify-center font-bold">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-slate-900 dark:text-white text-base">
              Rose<span className="text-rose-500">Pass</span>
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Client-side cryptographic password generator and encrypted vault. Powered by WebCrypto standards and rose security accents.
          </p>
        </div>

        {/* Core Tools */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Security Tools</h4>
          <ul className="space-y-1.5 text-xs">
            <li>
              <button onClick={onGoToGenerator} className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                Cryptographic Generator
              </button>
            </li>
            <li>
              <button onClick={onGoToAuditor} className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                Password Auditor & Crack Time
              </button>
            </li>
            <li>
              <button onClick={onGoToVault} className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                Encrypted Vault Storage
              </button>
            </li>
          </ul>
        </div>

        {/* Security Architecture */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Architecture</h4>
          <ul className="space-y-1.5 text-xs">
            <li className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <Cpu className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              100% Client-Side JS Execution
            </li>
            <li className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <Lock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              Zero-Knowledge Master Keys
            </li>
            <li className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <KeyRound className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              WebCrypto CSPRNG Randomness
            </li>
          </ul>
        </div>

        {/* Guarantee */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Privacy Guarantee</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Your generated credentials and master passwords never touch external analytics or remote tracking servers.
          </p>
          <div className="pt-2 text-[11px] text-rose-600 dark:text-rose-400 font-mono">
            Status: All Encryption Engines Operational
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <p>© {new Date().getFullYear()} RosePass Cryptographic Suite. Clean & Minimal Security Design.</p>
        <p className="mt-2 sm:mt-0 font-mono">Rose Accent Edition • High Entropy</p>
      </div>
    </footer>
  );
};
