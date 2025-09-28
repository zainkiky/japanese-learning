// Client-side service for progress operations

interface SRSData {
  easeFactor: number;
  interval: number;
  nextReview: Date | string;
  correctCount: number;
  incorrectCount: number;
  isLearned: boolean;
}

interface ReviewResult {
  quality: number; // 0-5 (0=wrong, 5=perfect)
}

interface FlashcardItem {
  id: number;
  kanji?: string;
  hiragana?: string;
  meaning: string;
  character?: string;
  reading?: string;
  nextReview?: Date | string;
  interval?: number;
  easeFactor?: number;
  correctCount?: number;
  incorrectCount?: number;
  isLearned?: boolean;
}

interface Statistics {
  vocabulary: {
    total: number;
    learned: number;
    due: number;
  };
  kanji: {
    total: number;
    learned: number;
    due: number;
  };
}

export const progressClientService = {
  // Get statistics for current user
  async getStatistics(): Promise<Statistics> {
    const response = await fetch('/api/progress?action=stats');
    if (!response.ok) {
      throw new Error('Failed to fetch statistics');
    }

    return response.json();
  },

  // Get vocabulary due for review
  async getVocabularyDueForReview(): Promise<FlashcardItem[]> {
    const response = await fetch('/api/progress?type=vocabulary&action=due');
    if (!response.ok) {
      throw new Error('Failed to fetch vocabulary due for review');
    }
    return response.json();
  },

  // Get kanji due for review
  async getKanjiDueForReview(): Promise<FlashcardItem[]> {
    const response = await fetch('/api/progress?type=kanji&action=due');
    if (!response.ok) {
      throw new Error('Failed to fetch kanji due for review');
    }
    return response.json();
  },

  // Update vocabulary progress after review
  async updateVocabularyProgress(vocabularyId: number, result: ReviewResult): Promise<SRSData> {
    const response = await fetch('/api/progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'vocabulary',
        id: vocabularyId,
        result
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update vocabulary progress');
    }
    
    return response.json();
  },

  // Update kanji progress after review
  async updateKanjiProgress(kanjiId: number, result: ReviewResult): Promise<SRSData> {
    const response = await fetch('/api/progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'kanji',
        id: kanjiId,
        result
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update kanji progress');
    }
    
    return response.json();
  },
};