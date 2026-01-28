import { Language, ProficiencyLevel } from './types';

// A comprehensive list of languages with flags
export const LANGUAGES: Language[] = [
  { code: 'tr', name: 'Turkish', flag: '🇹🇷' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'zh', name: 'Chinese (Mandarin)', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali', flag: '🇧🇩' },
  { code: 'pa', name: 'Punjabi', flag: '🇵🇰' },
  { code: 'jv', name: 'Javanese', flag: '🇮🇩' },
  { code: 'vi', name: 'Vietnamese', flag: '🇻🇳' },
  { code: 'te', name: 'Telugu', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', flag: '🇮🇳' },
  { code: 'ur', name: 'Urdu', flag: '🇵🇰' },
  { code: 'fa', name: 'Persian', flag: '🇮🇷' },
  { code: 'pl', name: 'Polish', flag: '🇵🇱' },
  { code: 'uk', name: 'Ukrainian', flag: '🇺🇦' },
  { code: 'nl', name: 'Dutch', flag: '🇳🇱' },
  { code: 'el', name: 'Greek', flag: '🇬🇷' },
  { code: 'sv', name: 'Swedish', flag: '🇸🇪' },
  { code: 'da', name: 'Danish', flag: '🇩🇰' },
  { code: 'fi', name: 'Finnish', flag: '🇫🇮' },
  { code: 'no', name: 'Norwegian', flag: '🇳🇴' },
];

export const PROFICIENCY_LEVELS: { value: ProficiencyLevel; label: string; description: string }[] = [
  { value: 'A1', label: 'A1 - Beginner', description: 'Basic phrases and everyday expressions' },
  { value: 'A2', label: 'A2 - Elementary', description: 'Simple, routine exchanges' },
  { value: 'B1', label: 'B1 - Intermediate', description: 'Standard input on familiar matters' },
  { value: 'B2', label: 'B2 - Upper Intermediate', description: 'Complex text and technical discussions' },
  { value: 'C1', label: 'C1 - Advanced', description: 'Flexible and effective use of language' },
  { value: 'C2', label: 'C2 - Proficiency', description: 'Ease with virtually everything heard or read' },
];

export const DIALECTS: Record<string, string[]> = {
  'tr': ['Istanbul (Standard)', 'Aegean (Ege)', 'Black Sea (Karadeniz)', 'Central Anatolia', 'Eastern Anatolia', 'Southeastern'],
  'en': ['USA', 'UK', 'Australia', 'Canada', 'India', 'South Africa', 'Ireland', 'Scotland'],
  'es': ['Spain (Castilian)', 'Mexico', 'Argentina', 'Colombia', 'Peru', 'Chile', 'Caribbean'],
  'fr': ['France (Standard)', 'Canada (Quebec)', 'Belgium', 'Switzerland', 'African (Francophone)'],
  'de': ['Germany (Standard)', 'Austria', 'Switzerland (Swiss German)'],
  'pt': ['Brazil', 'Portugal', 'Angola'],
  'ar': ['Modern Standard (MSA)', 'Egyptian', 'Levantine', 'Gulf (Khaleeji)', 'Maghrebi', 'Iraqi'],
  'zh': ['Mandarin (Simplified)', 'Mandarin (Traditional)', 'Cantonese'],
  'ru': ['Standard', 'Southern', 'Northern'],
  'it': ['Standard', 'Sicilian', 'Venetian', 'Neapolitan'],
  'nl': ['Netherlands', 'Belgium (Flemish)'],
};

export const DEFAULT_SOURCE_LANG = LANGUAGES[0]; // Turkish
export const DEFAULT_TARGET_LANG = LANGUAGES[1]; // English
