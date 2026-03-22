export interface PersonaProfile {
  id: string;
  name: string;
  description: string;
  voiceTraits: string[];
  bannedPatterns: string[];
  vocabularyBias: string[];
  contentGoals: string[];
  styleRules: string[];
  emojiUsage: 'none' | 'light' | 'moderate';
  humorLevel: number;
  aggressionLevel: number;
  authorityLevel: number;
}
