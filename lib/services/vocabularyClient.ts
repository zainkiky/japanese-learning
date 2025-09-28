// Client-side service for vocabulary operations

interface VocabularyItem {
  id: number;
  kanji: string;
  hiragana: string;
  meaning: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface NewVocabulary {
  kanji: string;
  hiragana: string;
  meaning: string;
}

export const vocabularyClientService = {
  // Get all vocabulary for current user
  async getAll(): Promise<VocabularyItem[]> {
    const response = await fetch('/api/vocabulary');
    if (!response.ok) {
      throw new Error('Failed to fetch vocabulary');
    }
    return response.json();
  },

  // Create new vocabulary
  async create(data: NewVocabulary): Promise<VocabularyItem> {
    const response = await fetch('/api/vocabulary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create vocabulary');
    }
    
    return response.json();
  },

  // Update vocabulary
  async update(id: number, data: Partial<NewVocabulary>): Promise<VocabularyItem> {
    const response = await fetch(`/api/vocabulary/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id, ...data }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update vocabulary');
    }
    
    return response.json();
  },

  // Delete vocabulary
  async delete(id: number): Promise<boolean> {
    const response = await fetch(`/api/vocabulary/${id}?id=${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete vocabulary');
    }
    
    return response.json();
  },
};