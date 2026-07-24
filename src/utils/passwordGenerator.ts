import { GeneratorOptions, StrengthResult } from '../types';

// High-entropy curated wordlist for passphrases
const WORDLIST = [
  'amber', 'anchor', 'arch', 'atlas', 'autumn', 'beacon', 'breeze', 'bridge',
  'canyon', 'castle', 'cedar', 'cipher', 'cobalt', 'comet', 'copper', 'cosmic',
  'crystal', 'cygnus', 'delta', 'drift', 'echo', 'eclipse', 'ember', 'falcon',
  'feather', 'fjord', 'flame', 'forest', 'frost', 'galaxy', 'garnet', 'glacier',
  'granite', 'harbor', 'haven', 'horizon', 'island', 'jasper', 'jupiter', 'lagoon',
  'lantern', 'lotus', 'lunar', 'matrix', 'meadow', 'mercury', 'mirage', 'monarch',
  'mountain', 'nebula', 'nexus', 'nordic', 'oasis', 'ocean', 'onyx', 'orbit',
  'orchid', 'orion', 'palms', 'panther', 'peak', 'pearl', 'phoenix', 'pine',
  'planet', 'prism', 'pulse', 'pyramid', 'quartz', 'radar', 'raven', 'ridge',
  'river', 'ruby', 'sabre', 'safari', 'sapphire', 'satellite', 'shadow', 'shield',
  'sierra', 'silver', 'solstice', 'spark', 'spectrum', 'sphere', 'spirit', 'spruce',
  'stellar', 'storm', 'stride', 'summit', 'sunburst', 'taiga', 'timber', 'topaz',
  'torque', 'tower', 'tundra', 'typhoon', 'valley', 'vector', 'velvet', 'vortex',
  'voyage', 'whisper', 'willow', 'winter', 'zenith', 'zephyr'
];

// Syllables for pronounceable password generation
const CONSONANTS = ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'x', 'z', 'ch', 'sh', 'th', 'ph', 'st', 'tr'];
const VOWELS = ['a', 'e', 'i', 'o', 'u', 'ae', 'ai', 'ea', 'ee', 'ou'];

// Helper for cryptographically secure random numbers
function getRandomInt(min: number, max: number): number {
  const range = max - min;
  if (range <= 0) return min;
  
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return min + (array[0] % range);
  }
  return min + Math.floor(Math.random() * range);
}

function getRandomChar(str: string): string {
  if (!str.length) return '';
  return str[getRandomInt(0, str.length)];
}

export function generatePassword(options: GeneratorOptions): string {
  if (options.mode === 'pin') {
    let pin = '';
    const length = Math.max(3, Math.min(12, options.pinLength || 6));
    for (let i = 0; i < length; i++) {
      pin += getRandomInt(0, 10).toString();
    }
    return pin;
  }

  if (options.mode === 'passphrase') {
    const wordCount = Math.max(2, Math.min(10, options.wordCount || 4));
    const selectedWords: string[] = [];
    
    for (let i = 0; i < wordCount; i++) {
      let word = WORDLIST[getRandomInt(0, WORDLIST.length)];
      if (options.capitalizeWords) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      selectedWords.push(word);
    }
    
    let result = selectedWords.join(options.wordSeparator || '-');
    if (options.includeNumberInPassphrase) {
      result += (options.wordSeparator || '-') + getRandomInt(10, 999).toString();
    }
    return result;
  }

  if (options.mode === 'pronounceable') {
    let result = '';
    const length = Math.max(6, Math.min(64, options.length));
    let useConsonant = getRandomInt(0, 2) === 0;
    
    while (result.length < length) {
      if (useConsonant) {
        let c = CONSONANTS[getRandomInt(0, CONSONANTS.length)];
        if (result.length === 0 && options.uppercase) {
          c = c.charAt(0).toUpperCase() + c.slice(1);
        }
        result += c;
      } else {
        result += VOWELS[getRandomInt(0, VOWELS.length)];
      }
      useConsonant = !useConsonant;
    }
    
    result = result.slice(0, length);
    
    if (options.numbers) {
      const numPos = getRandomInt(Math.floor(length / 2), length - 1);
      const numStr = getRandomInt(10, 99).toString();
      result = result.substring(0, numPos) + numStr + result.substring(numPos + 2);
    }
    
    if (options.symbols) {
      const sym = '!@#$%^&*'[getRandomInt(0, 8)];
      result = result.substring(0, result.length - 1) + sym;
    }
    
    return result;
  }

  // Default: Random Character Mode
  let lowerCharset = 'abcdefghijklmnopqrstuvwxyz';
  let upperCharset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let numberCharset = '0123456789';
  let symbolCharset = options.customSymbols || '!@#$%^&*()_+-=[]{}|;:,.<>?';

  if (options.avoidAmbiguous) {
    lowerCharset = lowerCharset.replace(/[l]/g, '');
    upperCharset = upperCharset.replace(/[IO]/g, '');
    numberCharset = numberCharset.replace(/[01]/g, '');
    symbolCharset = symbolCharset.replace(/[|/\\`~]/g, '');
  }

  let fullCharset = '';
  const mandatoryChars: string[] = [];

  if (options.lowercase) {
    fullCharset += lowerCharset;
    mandatoryChars.push(getRandomChar(lowerCharset));
  }
  if (options.uppercase) {
    fullCharset += upperCharset;
    mandatoryChars.push(getRandomChar(upperCharset));
  }
  if (options.numbers) {
    fullCharset += numberCharset;
    mandatoryChars.push(getRandomChar(numberCharset));
  }
  if (options.symbols) {
    fullCharset += symbolCharset;
    mandatoryChars.push(getRandomChar(symbolCharset));
  }

  // Fallback if nothing selected
  if (!fullCharset) {
    fullCharset = lowerCharset;
    mandatoryChars.push(getRandomChar(lowerCharset));
  }

  const length = Math.max(4, Math.min(128, options.length));
  const resultChars: string[] = [...mandatoryChars];

  while (resultChars.length < length) {
    resultChars.push(getRandomChar(fullCharset));
  }

  // Fisher-Yates Shuffle
  for (let i = resultChars.length - 1; i > 0; i--) {
    const j = getRandomInt(0, i + 1);
    [resultChars[i], resultChars[j]] = [resultChars[j], resultChars[i]];
  }

  return resultChars.slice(0, length).join('');
}

export function calculateStrength(password: string): StrengthResult {
  if (!password) {
    return {
      score: 0,
      label: 'Weak',
      color: 'bg-slate-700',
      crackTime: 'Instant',
      entropyBits: 0,
      feedback: ['Enter or generate a password to measure strength']
    };
  }

  // Pool size calculation for entropy
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32;

  if (poolSize === 0) poolSize = 10;

  // Calculate Shannon Entropy in bits: E = L * log2(R)
  const entropyBits = Math.round(password.length * Math.log2(poolSize));

  // Determine crack time based on 100 billion guesses per second
  const combinations = Math.pow(poolSize, password.length);
  const secondsToCrack = combinations / 100_000_000_000;

  let crackTime = '';
  if (secondsToCrack < 1) crackTime = 'Instant';
  else if (secondsToCrack < 60) crackTime = `${Math.round(secondsToCrack)} seconds`;
  else if (secondsToCrack < 3600) crackTime = `${Math.round(secondsToCrack / 60)} minutes`;
  else if (secondsToCrack < 86400) crackTime = `${Math.round(secondsToCrack / 3600)} hours`;
  else if (secondsToCrack < 2592000) crackTime = `${Math.round(secondsToCrack / 86400)} days`;
  else if (secondsToCrack < 31536000) crackTime = `${Math.round(secondsToCrack / 2592000)} months`;
  else if (secondsToCrack < 31536000 * 1000) crackTime = `${Math.round(secondsToCrack / 31536000)} years`;
  else if (secondsToCrack < 31536000 * 1_000_000) crackTime = `${(secondsToCrack / (31536000 * 1000)).toFixed(1)} thousand years`;
  else if (secondsToCrack < 31536000 * 1_000_000_000) crackTime = `${(secondsToCrack / (31536000 * 1_000_000)).toFixed(1)} million years`;
  else crackTime = 'Trillions of years (Unbreakable)';

  // Feedback points
  const feedback: string[] = [];
  if (password.length < 12) feedback.push('Password length is under 12 characters');
  if (!/[A-Z]/.test(password)) feedback.push('Add uppercase letters for higher complexity');
  if (!/[0-9]/.test(password)) feedback.push('Include numbers to increase entropy');
  if (!/[^a-zA-Z0-9]/.test(password)) feedback.push('Add special symbols (!@#$) for maximum defense');
  if (/(.)\1{2,}/.test(password)) feedback.push('Avoid repeating identical characters');
  if (/123|abc|qwerty|password|admin/i.test(password)) feedback.push('Contains common predictable patterns');

  if (feedback.length === 0) {
    feedback.push('Excellent complexity and character distribution');
  }

  // Score mapping (0 - 100)
  let score = Math.min(100, Math.round((entropyBits / 110) * 100));
  if (password.length < 6) score = Math.min(score, 15);

  let label: StrengthResult['label'] = 'Weak';
  let color = 'bg-rose-600';

  if (entropyBits >= 100) {
    label = 'Unbreakable';
    color = 'bg-rose-500 shadow-rose-500/50';
  } else if (entropyBits >= 70) {
    label = 'Strong';
    color = 'bg-rose-400 shadow-rose-400/40';
  } else if (entropyBits >= 50) {
    label = 'Good';
    color = 'bg-amber-500 shadow-amber-500/40';
  } else if (entropyBits >= 30) {
    label = 'Fair';
    color = 'bg-yellow-500';
  } else {
    label = 'Weak';
    color = 'bg-rose-700';
  }

  return {
    score,
    label,
    color,
    crackTime,
    entropyBits,
    feedback
  };
}
