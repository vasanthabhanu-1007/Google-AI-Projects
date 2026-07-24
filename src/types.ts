export type GeneratorMode = 'random' | 'passphrase' | 'pronounceable' | 'pin';

export interface GeneratorOptions {
  mode: GeneratorMode;
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  avoidAmbiguous: boolean;
  customSymbols: string;
  wordCount: number;
  wordSeparator: string;
  capitalizeWords: boolean;
  includeNumberInPassphrase: boolean;
  pinLength: number;
}

export interface StrengthResult {
  score: number; // 0 to 100
  label: 'Weak' | 'Fair' | 'Good' | 'Strong' | 'Unbreakable';
  color: string;
  crackTime: string;
  entropyBits: number;
  feedback: string[];
}

export interface PasswordHistoryItem {
  id: string;
  password: string;
  createdAt: string;
  strength: StrengthResult['label'];
  entropyBits: number;
  mode: GeneratorMode;
}

export interface UserPreferences {
  defaultLength: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  avoidAmbiguous: boolean;
  autoClearClipboardSeconds: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  lastLogin: string;
  preferences: UserPreferences;
}

export type VaultCategory = 'General' | 'Work' | 'Personal' | 'Social' | 'Finance';

export interface VaultItem {
  id: string;
  userId: string;
  title: string;
  username: string;
  password: string;
  url?: string;
  category: VaultCategory;
  notes?: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  strength: StrengthResult['label'];
  entropyBits: number;
}

export interface NotificationToast {
  id: string;
  message: string;
  type?: 'success' | 'info' | 'rose';
  duration?: number;
}
