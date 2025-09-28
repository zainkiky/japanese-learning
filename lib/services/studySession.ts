import { eq, and, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { studySessions, NewStudySession } from "@/db/schema/studySessions";

export const studySessionService = {
  // Create new study session
  async create(userId: string, sessionData: Omit<NewStudySession, 'userId'>) {
    const result = await db.insert(studySessions).values({
      ...sessionData,
      userId,
    }).returning();
    return result[0];
  },

  // Get all study sessions for a user
  async getAll(userId: string) {
    return await db.select()
      .from(studySessions)
      .where(eq(studySessions.userId, userId))
      .orderBy(desc(studySessions.startedAt));
  },

  // Get study session by ID
  async getById(id: number, userId: string) {
    const result = await db.select().from(studySessions)
      .where(and(eq(studySessions.id, id), eq(studySessions.userId, userId)));
    return result[0] || null;
  },

  // Update study session
  async update(id: number, userId: string, data: Partial<NewStudySession>) {
    const result = await db.update(studySessions)
      .set({ ...data })
      .where(and(eq(studySessions.id, id), eq(studySessions.userId, userId)))
      .returning();
    return result[0];
  },

  // Delete study session
  async delete(id: number, userId: string) {
    await db.delete(studySessions)
      .where(and(eq(studySessions.id, id), eq(studySessions.userId, userId)));
    return true;
  },

  // Get study session statistics for a user
  async getStats(userId: string) {
    const allSessions = await this.getAll(userId);
    
    if (allSessions.length === 0) {
      return {
        totalSessions: 0,
        totalCards: 0,
        totalCorrect: 0,
        totalIncorrect: 0,
        avgAccuracy: 0,
        totalTime: 0,
        lastSession: null
      };
    }

    const totalCards = allSessions.reduce((sum, session) => sum + session.totalCards, 0);
    const totalCorrect = allSessions.reduce((sum, session) => sum + session.correctAnswers, 0);
    const totalIncorrect = allSessions.reduce((sum, session) => sum + session.incorrectAnswers, 0);
    const totalTime = allSessions.reduce((sum, session) => sum + (session.duration || 0), 0);
    const avgAccuracy = totalCards > 0 ? (totalCorrect / totalCards) * 100 : 0;

    return {
      totalSessions: allSessions.length,
      totalCards,
      totalCorrect,
      totalIncorrect,
      avgAccuracy,
      totalTime, // in seconds
      lastSession: allSessions[0] // Most recent
    };
  }
};