// Client-side service for kanji operations

interface KanjiItem {
  id: number;
  character: string;
  reading: string;
  meaning: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface NewKanji {
  character: string;
  reading: string;
  meaning: string;
}

export const kanjiClientService = {
  // Get all kanji for current user
  async getAll(): Promise<KanjiItem[]> {
    const response = await fetch('/api/kanji');
    if (!response.ok) {
      throw new Error('Failed to fetch kanji');
    }
    return response.json();
  },

  // Create new kanji
  async create(data: NewKanji): Promise<KanjiItem> {
    const response = await fetch('/api/kanji', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create kanji');
    }
    
    return response.json();
  },

  // Update kanji
  async update(id: number, data: Partial<NewKanji>): Promise<KanjiItem> {
    const response = await fetch(`/api/kanji/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id, ...data }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to update kanji');
    }
    
    return response.json();
  },

  // Delete kanji
  async delete(id: number): Promise<boolean> {
    const response = await fetch(`/api/kanji/${id}?id=${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete kanji');
    }
    
    return response.json();
  },
};