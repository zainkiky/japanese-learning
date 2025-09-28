// app/db/queries/progress.ts
import { db } from '@db/index';
import { vocabularyProgress, kanjiProgress } from '../schema/progress';
import { eq, and } from 'drizzle-orm';

export const progressQueries = {
  // Update vocabulary progress after review
  updateVocabularyProgress: async (
    userId: string,
    vocabularyId: number,
    isCorrect: boolean
  ) => {
    const existing = await db
      .select()
      .from(vocabularyProgress)
      .where(
        and(
          eq(vocabularyProgress.userId, userId),
          eq(vocabularyProgress.vocabularyId, vocabularyId)
        )
      )
      .limit(1);

    const now = new Date();
    let nextReview = new Date();
    let interval = 1;
    let easeFactor = 250;

    if (existing.length > 0) {
      const progress = existing[0];
      easeFactor = progress.easeFactor;
      interval = progress.interval;

      if (isCorrect) {
        // Spaced repetition algorithm (simplified SM-2)
        interval = interval === 1 ? 6 : Math.round(interval * (easeFactor / 100));
        easeFactor = Math.max(130, easeFactor + (10 - (5 - 4) * (0.08 + (5 - 4) * 0.02)));
      } else {
        interval = 1;
        easeFactor = Math.max(130, easeFactor - 20);
      }

      nextReview = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);

      return await db
        .update(vocabularyProgress)
        .set({
          correctCount: isCorrect ? progress.correctCount + 1 : progress.correctCount,
          incorrectCount: isCorrect ? progress.incorrectCount : progress.incorrectCount + 1,
          lastReviewed: now,
          easeFactor,
          interval,
          nextReview,
          updatedAt: now,
        })
        .where(
          and(
            eq(vocabularyProgress.userId, userId),
            eq(vocabularyProgress.vocabularyId, vocabularyId)
          )
        )
        .returning();
    } else {
      // First time review
      nextReview = new Date(now.getTime() + (isCorrect ? 6 : 1) * 24 * 60 * 60 * 1000);

      return await db
        .insert(vocabularyProgress)
        .values({
          userId,
          vocabularyId,
          correctCount: isCorrect ? 1 : 0,
          incorrectCount: isCorrect ? 0 : 1,
          lastReviewed: now,
          easeFactor: isCorrect ? 250 : 230,
          interval: isCorrect ? 6 : 1,
          nextReview,
        })
        .returning();
    }
  },

  // Similar function for kanji progress
  updateKanjiProgress: async (
    userId: string,
    kanjiId: number,
    isCorrect: boolean
  ) => {
    const existing = await db
      .select()
      .from(kanjiProgress)
      .where(
        and(
          eq(kanjiProgress.userId, userId),
          eq(kanjiProgress.kanjiId, kanjiId)
        )
      )
      .limit(1);

    const now = new Date();
    let nextReview = new Date();
    let interval = 1;
    let easeFactor = 250;

    if (existing.length > 0) {
      const progress = existing[0];
      easeFactor = progress.easeFactor;
      interval = progress.interval;

      if (isCorrect) {
        // Spaced repetition algorithm (simplified SM-2)
        interval = interval === 1 ? 6 : Math.round(interval * (easeFactor / 100));
        easeFactor = Math.max(130, easeFactor + (10 - (5 - 4) * (0.08 + (5 - 4) * 0.02)));
      } else {
        interval = 1;
        easeFactor = Math.max(130, easeFactor - 20);
      }

      nextReview = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);

      return await db
        .update(kanjiProgress)
        .set({
          correctCount: isCorrect ? progress.correctCount + 1 : progress.correctCount,
          incorrectCount: isCorrect ? progress.incorrectCount : progress.incorrectCount + 1,
          lastReviewed: now,
          easeFactor,
          interval,
          nextReview,
          updatedAt: now,
        })
        .where(
          and(
            eq(kanjiProgress.userId, userId),
            eq(kanjiProgress.kanjiId, kanjiId)
          )
        )
        .returning();
    } else {
      // First time review
      nextReview = new Date(now.getTime() + (isCorrect ? 6 : 1) * 24 * 60 * 60 * 1000);

      return await db
        .insert(kanjiProgress)
        .values({
          userId,
          kanjiId,
          correctCount: isCorrect ? 1 : 0,
          incorrectCount: isCorrect ? 0 : 1,
          lastReviewed: now,
          easeFactor: isCorrect ? 250 : 230,
          interval: isCorrect ? 6 : 1,
          nextReview,
        })
        .returning();
    }
  },
};