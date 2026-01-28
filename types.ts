export interface Language {
  code: string;
  name: string;
  flag: string;
}

export enum TranslationMode {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
}

export interface TranslationResult {
  original: string;
  translated: string;
  phonetic?: string;
  detectedLevel?: string; // e.g., "B1"
  targetLevel?: string;   // e.g., "C1"
}

export interface ProcessingState {
  isLoading: boolean;
  error: string | null;
}

export type ProficiencyLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
