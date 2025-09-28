// app/db/queries/vocabulary.ts
import { db } from '@db/index';
import { vocabulary } from '../schema/vocabulary';
import { vocabularyProgress } from '../schema/progress';
import { eq, and, desc, lte } from 'drizzle-orm';

export const vocabularyQueries = {
  // Get all vocabulary for a user
  getByUser: async (userId: string) => {
    return await db.select().from(vocabulary).where(eq(vocabulary.userId, userId));
  },

  // Get vocabulary due for review
  getDueForReview: async (userId: string) => {
    return await db
      .select({
        id: vocabulary.id,
        kanji: vocabulary.kanji,
        hiragana: vocabulary.hiragana,
        meaning: vocabulary.meaning,
        progress: vocabularyProgress,
      })
      .from(vocabulary)
      .leftJoin(vocabularyProgress, 
        and(
          eq(vocabularyProgress.vocabularyId, vocabulary.id),
          eq(vocabularyProgress.userId, userId)
        )
      )
      .where(
        and(
          eq(vocabulary.userId, userId),
          lte(vocabularyProgress.nextReview, new Date())
        )
      )
      .orderBy(desc(vocabularyProgress.nextReview));
  },

  // Add new vocabulary
  create: async (data: {
    kanji: string;
    hiragana: string;
    meaning: string;
    userId: string;
  }) => {
    return await db.insert(vocabulary).values(data).returning();
  },

  // Bulk insert from CSV
  bulkInsert: async (data: Array<{
    kanji: string;
    hiragana: string;
    meaning: string;
    userId: string;
  }>) => {
    return await db.insert(vocabulary).values(data).returning();
  },
};