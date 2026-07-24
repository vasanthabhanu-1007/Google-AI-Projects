import { User, VaultItem, PasswordHistoryItem, GeneratorOptions } from '../types';

const STORAGE_KEYS = {
  USERS: 'rosepass_users',
  CURRENT_USER: 'rosepass_current_user',
  VAULT_ITEMS: 'rosepass_vault_items',
  HISTORY: 'rosepass_history',
  GENERATOR_OPTS: 'rosepass_generator_opts',
};

export const DEFAULT_GENERATOR_OPTIONS: GeneratorOptions = {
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
};

// Helper for local storage
function getItem<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch (e) {
    console.error(`Error reading ${key} from localStorage`, e);
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key} to localStorage`, e);
  }
}

// Demo initial user & sample vault if first time
export function initializeStorage(): void {
  const users = getItem<User[]>(STORAGE_KEYS.USERS, []);
  if (users.length === 0) {
    const demoUser: User = {
      id: 'usr_demo123',
      email: 'alex.rose@security.io',
      name: 'Alex Rose',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      preferences: {
        defaultLength: 18,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
        avoidAmbiguous: true,
        autoClearClipboardSeconds: 15,
      },
    };
    setItem(STORAGE_KEYS.USERS, [demoUser]);

    // Sample initial vault items for demo user
    const sampleVault: VaultItem[] = [
      {
        id: 'v_1',
        userId: 'usr_demo123',
        title: 'GitHub Developer',
        username: 'alexrose-dev',
        password: 'K9#vP2$xM8!nL4@qW',
        url: 'https://github.com',
        category: 'Work',
        notes: '2FA recovery keys stored in secure backup',
        isFavorite: true,
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        strength: 'Unbreakable',
        entropyBits: 112,
      },
      {
        id: 'v_2',
        userId: 'usr_demo123',
        title: 'Primary Google Account',
        username: 'alex.rose@gmail.com',
        password: 'haven-ridge-solstice-782',
        url: 'https://myaccount.google.com',
        category: 'Personal',
        notes: 'Passphrase generated with RosePass',
        isFavorite: true,
        createdAt: new Date(Date.now() - 86400000 * 12).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        strength: 'Strong',
        entropyBits: 88,
      },
      {
        id: 'v_3',
        userId: 'usr_demo123',
        title: 'Apex Banking Portal',
        username: 'arose_banking',
        password: 'xZ#9$mK!32@vL8&p',
        url: 'https://apexbank.com',
        category: 'Finance',
        notes: 'Master online banking credential',
        isFavorite: false,
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        strength: 'Unbreakable',
        entropyBits: 104,
      },
    ];
    setItem(STORAGE_KEYS.VAULT_ITEMS, sampleVault);
  }
}

// User Auth Management
export function getCurrentUser(): User | null {
  return getItem<User | null>(STORAGE_KEYS.CURRENT_USER, null);
}

export function setCurrentUserSession(user: User | null): void {
  setItem(STORAGE_KEYS.CURRENT_USER, user);
}

export function getAllUsers(): User[] {
  return getItem<User[]>(STORAGE_KEYS.USERS, []);
}

export function registerUser(email: string, name: string, passwordHash?: string): User {
  const users = getAllUsers();
  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const newUser: User = {
    id: 'usr_' + Math.random().toString(36).substring(2, 9),
    email: email.trim(),
    name: name.trim(),
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    preferences: {
      defaultLength: 18,
      includeUppercase: true,
      includeLowercase: true,
      includeNumbers: true,
      includeSymbols: true,
      avoidAmbiguous: true,
      autoClearClipboardSeconds: 15,
    },
  };

  users.push(newUser);
  setItem(STORAGE_KEYS.USERS, users);
  setCurrentUserSession(newUser);
  return newUser;
}

export function loginUser(email: string): User {
  const users = getAllUsers();
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    throw new Error('User account not found. Please sign up.');
  }

  user.lastLogin = new Date().toISOString();
  setItem(STORAGE_KEYS.USERS, users);
  setCurrentUserSession(user);
  return user;
}

export function logoutUser(): void {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

export function updateUserPreferences(userId: string, prefs: Partial<User['preferences']>): User | null {
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx !== -1) {
    users[idx].preferences = { ...users[idx].preferences, ...prefs };
    setItem(STORAGE_KEYS.USERS, users);
    
    const curr = getCurrentUser();
    if (curr && curr.id === userId) {
      const updatedCurr = users[idx];
      setCurrentUserSession(updatedCurr);
      return updatedCurr;
    }
  }
  return null;
}

// Vault Items Management
export function getVaultItems(userId?: string): VaultItem[] {
  const all = getItem<VaultItem[]>(STORAGE_KEYS.VAULT_ITEMS, []);
  if (!userId) return all;
  return all.filter((item) => item.userId === userId);
}

export function saveVaultItem(item: Omit<VaultItem, 'id' | 'createdAt' | 'updatedAt'>): VaultItem {
  const all = getItem<VaultItem[]>(STORAGE_KEYS.VAULT_ITEMS, []);
  const newItem: VaultItem = {
    ...item,
    id: 'v_' + Math.random().toString(36).substring(2, 10),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  all.unshift(newItem);
  setItem(STORAGE_KEYS.VAULT_ITEMS, all);
  return newItem;
}

export function updateVaultItem(id: string, updates: Partial<VaultItem>): VaultItem | null {
  const all = getItem<VaultItem[]>(STORAGE_KEYS.VAULT_ITEMS, []);
  const idx = all.findIndex((i) => i.id === id);
  if (idx !== -1) {
    all[idx] = {
      ...all[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setItem(STORAGE_KEYS.VAULT_ITEMS, all);
    return all[idx];
  }
  return null;
}

export function deleteVaultItem(id: string): void {
  const all = getItem<VaultItem[]>(STORAGE_KEYS.VAULT_ITEMS, []);
  const filtered = all.filter((i) => i.id !== id);
  setItem(STORAGE_KEYS.VAULT_ITEMS, filtered);
}

// Password Generation History
export function getPasswordHistory(): PasswordHistoryItem[] {
  return getItem<PasswordHistoryItem[]>(STORAGE_KEYS.HISTORY, []);
}

export function addPasswordToHistory(item: Omit<PasswordHistoryItem, 'id' | 'createdAt'>): PasswordHistoryItem {
  const history = getPasswordHistory();
  const newItem: PasswordHistoryItem = {
    ...item,
    id: 'h_' + Math.random().toString(36).substring(2, 8),
    createdAt: new Date().toISOString(),
  };
  const updated = [newItem, ...history].slice(0, 30); // Keep last 30
  setItem(STORAGE_KEYS.HISTORY, updated);
  return newItem;
}

export function clearPasswordHistory(): void {
  setItem(STORAGE_KEYS.HISTORY, []);
}

// Saved Options
export function getSavedGeneratorOptions(): GeneratorOptions {
  return getItem<GeneratorOptions>(STORAGE_KEYS.GENERATOR_OPTS, DEFAULT_GENERATOR_OPTIONS);
}

export function saveGeneratorOptions(opts: GeneratorOptions): void {
  setItem(STORAGE_KEYS.GENERATOR_OPTS, opts);
}
