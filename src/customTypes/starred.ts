/**
 * Represents a simplified text version for different readability levels.
 */
export interface Starred {
    id: string;
    originalText: string; // The original, unmodified text.
    easyRead: string; // Simplified text for basic reading proficiency.
    easyLanguage: string; // A slightly more complex simplification.
    simpleLanguage: string; // Simplified text, but more advanced than easyRead.
    date:string;
  }