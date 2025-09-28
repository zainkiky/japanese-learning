// app/db/queries/kanji.ts
import { db } from '@db/index';
import { kanji } from '../schema/kanji';
import { kanjiProgress } from '../schema/progress';
import { eq, and, desc, lte } from 'drizzle-orm';

export const kanjiQueries = {
  // Get all kanji for a user
  getByUser: async (userId: string) => {
    return await db.select().from(kanji).where(eq(kanji.userId, userId));
  },

  // Get kanji due for review
  getDueForReview: async (userId: string) => {
    return await db
      .select({
        id: kanji.id,
        character: kanji.character,
        reading: kanji.reading,
        meaning: kanji.meaning,
        progress: kanjiProgress,
      })
      .from(kanji)
      .leftJoin(kanjiProgress, 
        and(
          eq(kanjiProgress.kanjiId, kanji.id),
          eq(kanjiProgress.userId, userId)
        )
      )
      .where(
        and(
          eq(kanji.userId, userId),
          lte(kanjiProgress.nextReview, new Date())
        )
      )
      .orderBy(desc(kanjiProgress.nextReview));
  },

  // Add new kanji
  create: async (data: {
    character: string;
    reading: string;
    meaning: string;
    userId: string;
  }) => {
    return await db.insert(kanji).values(data).returning();
  },
};