import React, { useState } from 'react';
import { Layers, Download, Copy, RefreshCw, Check } from 'lucide-react';
import { generatePassword } from '../utils/passwordGenerator';
import { GeneratorOptions } from '../types';

interface BulkGeneratorProps {
  onNotify: (msg: string) => void;
}

export const BulkGenerator: React.FC<BulkGeneratorProps> = ({ onNotify }) => {
  const [count, setCount] = useState(10);
  const [length, setLength] = useState(16);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerateBulk = () => {
    const opts: GeneratorOptions = {
      mode: 'random',
      length,
      uppercase: true,
      lowercase: true,
      numbers: includeNumbers,
      symbols: includeSymbols,
      avoidAmbiguous: true,
      customSymbols: '!@#$%^&*()_+-=',
      wordCount: 4,
      wordSeparator: '-',
      capitalizeWords: true,
      includeNumberInPassphrase: true,
      pinLength: 6,
    };

    const newPasswords: string[] = [];
    for (let i = 0; i < count; i++) {
      newPasswords.push(generatePassword(opts));
    }
    setPasswords(newPasswords);
  };

  React.useEffect(() => {
    handleGenerateBulk();
  }, [count, length, includeSymbols, includeNumbers]);

  const handleCopySingle = (pass: string, idx: number) => {
    navigator.clipboard.writeText(pass);
    setCopiedIndex(idx);
    onNotify(`Copied password #${idx + 1}`);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleExportTxt = () => {
    const blob = new Blob([passwords.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rosepass_bulk_${passwords.length}_passwords.txt`;
    a.click();
    onNotify(`Exported ${passwords.length} passwords to file`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center gap-2">
          <Layers className="w-8 h-8 text-rose-500" />
          <span>Bulk Password Generator</span>
        </h2>
        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl mx-auto">
          Generate up to 50 passwords at once for servers, API keys, database credentials, or employee accounts.
        </p>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl backdrop-blur-sm space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Quantity ({count})</label>
            <input
              type="range"
              min="5"
              max="50"
              step="5"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value))}
              className="w-full accent-rose-500 bg-slate-100 dark:bg-[#020617] h-2 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Length ({length} Chars)</label>
            <input
              type="range"
              min="8"
              max="32"
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value))}
              className="w-full accent-rose-500 bg-slate-100 dark:bg-[#020617] h-2 rounded-lg cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-4 pt-4">
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeNumbers}
                onChange={(e) => setIncludeNumbers(e.target.checked)}
                className="accent-rose-500 rounded"
              />
              Digits (0-9)
            </label>

            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSymbols}
                onChange={(e) => setIncludeSymbols(e.target.checked)}
                className="accent-rose-500 rounded"
              />
              Symbols (!@#$)
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-4">
          <button
            onClick={handleGenerateBulk}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white text-xs font-semibold flex items-center gap-2 border border-slate-200 dark:border-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            Regenerate All
          </button>

          <button
            onClick={handleExportTxt}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-rose-950/50"
          >
            <Download className="w-3.5 h-3.5" />
            Download TXT List
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-2">
          {passwords.map((p, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#020617] border border-slate-200 dark:border-slate-800 hover:border-rose-500/30 text-xs font-mono text-slate-900 dark:text-rose-100"
            >
              <span className="truncate max-w-[220px]">
                <strong className="text-slate-400 dark:text-slate-600 mr-2">#{idx + 1}</strong>
                {p}
              </span>
              <button
                onClick={() => handleCopySingle(p, idx)}
                className="p-1 px-2 rounded bg-slate-200 dark:bg-slate-900 hover:bg-rose-600 hover:text-white text-slate-700 dark:text-slate-300 text-[11px] font-sans font-medium transition-colors"
              >
                {copiedIndex === idx ? <Check className="w-3 h-3 text-rose-600 dark:text-rose-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
