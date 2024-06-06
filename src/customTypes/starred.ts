/**
 * Represents a simplified text version for different readability levels.
 */
export interface Starred {
  id: string;
  date: string;
  originalText: TextWithScores;
  easyRead: TextWithScores;
  easyLanguage: TextWithScores;
  simpleLanguage: TextWithScores;
}

export interface TextWithScores {
  text: string;
  scores: {
    a1score: number;
    a2score: number;
    b1score: number;
    ttlscore: number;
  }
}