// Client-side service for study session operations

interface StudySession {
  id: number;
  sessionType: string; // 'vocabulary' | 'kanji'
  totalCards: number;
  correctAnswers: number;
  incorrectAnswers: number;
  duration: number | null; // in seconds
  startedAt: Date | string;
  completedAt: Date | string | null;
  userId: string;
}

interface NewStudySession {
  sessionType: string;
  totalCards: number;
  correctAnswers: number;
  incorrectAnswers: number;
  duration?: number;
}

interface StudySessionStats {
  totalSessions: number;
  totalCards: number;
  totalCorrect: number;
  totalIncorrect: number;
  avgAccuracy: number;
  totalTime: number; // in seconds
  lastSession: StudySession | null;
}

export const studySessionClientService = {
  // Get all study sessions for current user
  async getAll(): Promise<{ sessions: StudySession[]; stats: StudySessionStats }> {
    const response = await fetch('/api/study-sessions');
    if (!response.ok) {
      throw new Error('Failed to fetch study sessions');
    }
    return response.json();
  },

  // Create new study session
  async create(data: NewStudySession): Promise<StudySession> {
    const response = await fetch('/api/study-sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create study session');
    }
    
    return response.json();
  },
};