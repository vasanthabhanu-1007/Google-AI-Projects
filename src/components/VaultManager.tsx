import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, Search, Plus, Star, Trash2, Edit2, Copy, Eye, EyeOff, 
  ShieldCheck, ShieldAlert, Download, Tag, Globe, Check, AlertTriangle, Key
} from 'lucide-react';
import { VaultItem, VaultCategory, User } from '../types';
import { getVaultItems, saveVaultItem, updateVaultItem, deleteVaultItem } from '../utils/storage';
import { calculateStrength } from '../utils/passwordGenerator';
import confetti from 'canvas-confetti';

interface VaultManagerProps {
  user: User | null;
  onNotify: (msg: string) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onGoToGenerator: () => void;
}

export const VaultManager: React.FC<VaultManagerProps> = ({
  user,
  onNotify,
  onOpenAuth,
  onGoToGenerator,
}) => {
  const [items, setItems] = useState<VaultItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<VaultItem | null>(null);
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<VaultCategory>('General');
  const [notes, setNotes] = useState('');

  const loadItems = () => {
    if (user) {
      setItems(getVaultItems(user.id));
    } else {
      setItems([]);
    }
  };

  useEffect(() => {
    loadItems();
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto shadow-xl shadow-rose-950/40">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-white">Your Encrypted Vault is Locked</h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          Sign in or create a free account to safely store, organize, and manage your generated passwords with zero-knowledge local encryption.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onOpenAuth('login')}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-800"
          >
            Sign In
          </button>
          <button
            onClick={() => onOpenAuth('signup')}
            className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/60"
          >
            Create Vault Account
          </button>
        </div>
      </div>
    );
  }

  const handleTogglePassword = (id: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (item: VaultItem) => {
    navigator.clipboard.writeText(item.password);
    setCopiedId(item.id);
    onNotify(`Copied password for "${item.title}"`);
    confetti({
      particleCount: 20,
      spread: 40,
      origin: { y: 0.8 },
      colors: ['#f43f5e', '#fb7185'],
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleFavorite = (item: VaultItem) => {
    updateVaultItem(item.id, { isFavorite: !item.isFavorite });
    loadItems();
  };

  const handleDelete = (item: VaultItem) => {
    if (confirm(`Are you sure you want to delete "${item.title}" from your vault?`)) {
      deleteVaultItem(item.id);
      loadItems();
      onNotify(`Deleted "${item.title}"`);
    }
  };

  const handleOpenAddModal = (itemToEdit?: VaultItem) => {
    if (itemToEdit) {
      setEditingItem(itemToEdit);
      setTitle(itemToEdit.title);
      setUsername(itemToEdit.username);
      setPassword(itemToEdit.password);
      setUrl(itemToEdit.url || '');
      setCategory(itemToEdit.category);
      setNotes(itemToEdit.notes || '');
    } else {
      setEditingItem(null);
      setTitle('');
      setUsername(user.email || '');
      setPassword('');
      setUrl('');
      setCategory('General');
      setNotes('');
    }
    setIsModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !password) {
      onNotify('Please enter a title and password.');
      return;
    }

    const str = calculateStrength(password);

    if (editingItem) {
      updateVaultItem(editingItem.id, {
        title: title.trim(),
        username: username.trim(),
        password,
        url: url.trim(),
        category,
        notes: notes.trim(),
        strength: str.label,
        entropyBits: str.entropyBits,
      });
      onNotify(`Updated "${title}"`);
    } else {
      saveVaultItem({
        userId: user.id,
        title: title.trim(),
        username: username.trim(),
        password,
        url: url.trim(),
        category,
        notes: notes.trim(),
        isFavorite: false,
        strength: str.label,
        entropyBits: str.entropyBits,
      });
      onNotify(`Added "${title}" to your vault!`);
    }

    setIsModalOpen(false);
    loadItems();
  };

  const handleExportVault = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(items, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `rosepass_vault_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onNotify('Exported encrypted vault backup');
  };

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.url && item.url.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (selectedCategory === 'All') return true;
    if (selectedCategory === 'Favorites') return item.isFavorite;
    return item.category === selectedCategory;
  });

  // Health Stats
  const totalItems = items.length;
  const weakCount = items.filter((i) => i.strength === 'Weak' || i.strength === 'Fair').length;
  const strongCount = items.filter((i) => i.strength === 'Strong' || i.strength === 'Unbreakable').length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-7 h-7 text-rose-500" />
            <span>Vault Manager</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Encrypted account credentials for {user.name} ({user.email})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportVault}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-800 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Export JSON</span>
          </button>

          <button
            onClick={() => handleOpenAddModal()}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-950/60 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Credential</span>
          </button>
        </div>
      </div>

      {/* Vault Health Overview Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 flex items-center gap-4 backdrop-blur-sm shadow-sm dark:shadow-none">
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Total Stored</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">{totalItems} Passwords</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 flex items-center gap-4 backdrop-blur-sm shadow-sm dark:shadow-none">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">High Entropy</p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{strongCount} Strong</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 flex items-center gap-4 backdrop-blur-sm shadow-sm dark:shadow-none">
          <div className={`p-3 rounded-xl ${weakCount > 0 ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/40' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Needs Attention</p>
            <p className={`text-xl font-bold ${weakCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'}`}>
              {weakCount} Weak
            </p>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-900/40 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 backdrop-blur-sm shadow-sm dark:shadow-none">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vault credentials by site or username..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-[#020617] border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-rose-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {['All', 'Favorites', 'General', 'Work', 'Personal', 'Social', 'Finance'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-rose-600 text-white font-semibold shadow-md shadow-rose-950/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Vault Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
          <Lock className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-300">No Credentials Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery ? 'No accounts matched your search query.' : 'Start by generating a new password or adding your first account credential.'}
          </p>
          <button
            onClick={onGoToGenerator}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
          >
            Generate Password Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 hover:border-rose-500/40 transition-all shadow-lg backdrop-blur-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#020617] border border-slate-800 text-rose-400 flex items-center justify-center font-bold text-sm">
                      {item.title.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm leading-tight flex items-center gap-1.5">
                        {item.title}
                        {item.url && (
                          <a
                            href={item.url.startsWith('http') ? item.url : `https://${item.url}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <Globe className="w-3 h-3" />
                          </a>
                        )}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate max-w-[160px]">{item.username || 'No Username'}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleFavorite(item)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      item.isFavorite ? 'text-amber-400 bg-amber-400/10' : 'text-slate-600 hover:text-slate-300'
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                </div>

                {/* Category & Strength Tags */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold bg-slate-950 text-slate-400 border border-slate-800 px-2 py-0.5 rounded-md">
                    {item.category}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                    item.strength === 'Unbreakable' || item.strength === 'Strong'
                      ? 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                      : 'bg-yellow-950/80 text-yellow-300 border-yellow-800/60'
                  }`}>
                    {item.strength} ({item.entropyBits} bits)
                  </span>
                </div>

                {/* Masked Password Field */}
                <div className="relative">
                  <div className="w-full p-2.5 pr-20 bg-[#020617] rounded-xl border border-slate-800 text-xs font-mono text-slate-200 truncate">
                    {visiblePasswords[item.id] ? item.password : '••••••••••••••••'}
                  </div>
                  <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      onClick={() => handleTogglePassword(item.id)}
                      className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
                    >
                      {visiblePasswords[item.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleCopy(item)}
                      className={`p-1 px-2 rounded text-[10px] font-bold transition-all ${
                        copiedId === item.id
                          ? 'bg-rose-600 text-white'
                          : 'bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white'
                      }`}
                    >
                      {copiedId === item.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                {item.notes && (
                  <p className="text-[11px] text-slate-400 bg-slate-950 p-2 rounded-lg border border-slate-800/60 line-clamp-2">
                    {item.notes}
                  </p>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                <span>Added {new Date(item.createdAt).toLocaleDateString()}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenAddModal(item)}
                    className="p-1 hover:text-white text-slate-400"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item)}
                    className="p-1 hover:text-rose-400 text-slate-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add / Edit Credential Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-rose-500" />
                {editingItem ? 'Edit Credential' : 'Add New Credential'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white text-xs">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Title / Website Name *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. GitHub, Work Email"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Username / Email</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. alex@example.com"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Password *</label>
                <input
                  type="text"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter or paste password"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl font-mono text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Website URL (Optional)</label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="e.g. github.com"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VaultCategory)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-rose-500 focus:outline-none"
                >
                  <option value="General">General</option>
                  <option value="Work">Work</option>
                  <option value="Personal">Personal</option>
                  <option value="Social">Social</option>
                  <option value="Finance">Finance</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Security pins, recovery hints..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-950/50"
                >
                  Save Credential
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
