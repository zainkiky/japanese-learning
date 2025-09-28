import { eq, and, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { vocabularyProgress, kanjiProgress, NewVocabularyProgress, NewKanjiProgress } from "@/db/schema/progress";
import { vocabulary } from "@/db/schema/vocabulary";
import { kanji } from "@/db/schema/kanji";
import { SRSData, ReviewResult, calculateSRSUpdate } from "./srs";

export const progressService = {
  // Get vocabulary progress for a user
  async getVocabularyProgress(userId: string) {
    return await db.select()
      .from(vocabularyProgress)
      .where(eq(vocabularyProgress.userId, userId));
  },

  // Get kanji progress for a user
  async getKanjiProgress(userId: string) {
    return await db.select()
      .from(kanjiProgress)
      .where(eq(kanjiProgress.userId, userId));
  },

  // Get vocabulary due for review
  async getVocabularyDueForReview(userId: string) {
    const now = new Date();
    return await db.select({
      id: vocabulary.id,
      kanji: vocabulary.kanji,
      hiragana: vocabulary.hiragana,
      meaning: vocabulary.meaning,
      nextReview: vocabularyProgress.nextReview,
      interval: vocabularyProgress.interval,
      easeFactor: vocabularyProgress.easeFactor,
      correctCount: vocabularyProgress.correctCount,
      incorrectCount: vocabularyProgress.incorrectCount,
      isLearned: vocabularyProgress.isLearned
    })
      .from(vocabulary)
      .leftJoin(vocabularyProgress, eq(vocabulary.id, vocabularyProgress.vocabularyId))
      .where(and(
        eq(vocabulary.userId, userId),
        or(
          eq(vocabularyProgress.userId, userId),
          sql`${vocabularyProgress.userId} IS NULL`
        ),
        sql`${vocabularyProgress.nextReview} <= ${now}`
      ));
  },

  // Get kanji due for review
  async getKanjiDueForReview(userId: string) {
    const now = new Date();
    return await db.select({
      id: kanji.id,
      character: kanji.character,
      reading: kanji.reading,
      meaning: kanji.meaning,
      nextReview: kanjiProgress.nextReview,
      interval: kanjiProgress.interval,
      easeFactor: kanjiProgress.easeFactor,
      correctCount: kanjiProgress.correctCount,
      incorrectCount: kanjiProgress.incorrectCount,
      isLearned: kanjiProgress.isLearned
    })
      .from(kanji)
      .leftJoin(kanjiProgress, eq(kanji.id, kanjiProgress.kanjiId))
      .where(and(
        eq(kanji.userId, userId),
        or(
          eq(kanjiProgress.userId, userId),
          sql`${kanjiProgress.userId} IS NULL`
        ),
        sql`${kanjiProgress.nextReview} <= ${now}`
      ));
  },

  // Update vocabulary progress after review
  async updateVocabularyProgress(userId: string, vocabularyId: number, result: ReviewResult) {
    // Get current progress or initialize
      const currentProgress = await db.select().from(vocabularyProgress)
        .where(and(
          eq(vocabularyProgress.vocabularyId, vocabularyId),
          eq(vocabularyProgress.userId, userId)
        ));
    
    let newProgress: SRSData;
    
    if (currentProgress.length > 0) {
      // Update existing progress
      const updatedData = calculateSRSUpdate({
        easeFactor: currentProgress[0].easeFactor,
        interval: currentProgress[0].interval,
        nextReview: currentProgress[0].nextReview,
        correctCount: currentProgress[0].correctCount,
        incorrectCount: currentProgress[0].incorrectCount,
        isLearned: currentProgress[0].isLearned
      }, result);
      
      const [updated] = await db.update(vocabularyProgress)
        .set({
          easeFactor: updatedData.easeFactor,
          interval: updatedData.interval,
          nextReview: updatedData.nextReview,
          correctCount: updatedData.correctCount,
          incorrectCount: updatedData.incorrectCount,
          isLearned: updatedData.isLearned,
          lastReviewed: new Date(),
          updatedAt: new Date()
        })
        .where(and(
          eq(vocabularyProgress.vocabularyId, vocabularyId),
          eq(vocabularyProgress.userId, userId)
        ))
        .returning();
      
      newProgress = {
        easeFactor: updated.easeFactor,
        interval: updated.interval,
        nextReview: updated.nextReview,
        correctCount: updated.correctCount,
        incorrectCount: updated.incorrectCount,
        isLearned: updated.isLearned
      };
    } else {
      // Initialize progress for new item
      const initialData = calculateSRSUpdate({
        easeFactor: 250,
        interval: 1,
        nextReview: new Date(),
        correctCount: 0,
        incorrectCount: 0,
        isLearned: false
      }, result);
      
      const [created] = await db.insert(vocabularyProgress).values({
        userId,
        vocabularyId,
        easeFactor: initialData.easeFactor,
        interval: initialData.interval,
        nextReview: initialData.nextReview,
        correctCount: initialData.correctCount,
        incorrectCount: initialData.incorrectCount,
        isLearned: initialData.isLearned,
        lastReviewed: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning();
      
      newProgress = {
        easeFactor: created.easeFactor,
        interval: created.interval,
        nextReview: created.nextReview,
        correctCount: created.correctCount,
        incorrectCount: created.incorrectCount,
        isLearned: created.isLearned
      };
    }
    
    return newProgress;
  },

  // Update kanji progress after review
  async updateKanjiProgress(userId: string, kanjiId: number, result: ReviewResult) {
    // Get current progress or initialize
      const currentProgress = await db.select().from(kanjiProgress)
        .where(and(
          eq(kanjiProgress.kanjiId, kanjiId),
          eq(kanjiProgress.userId, userId)
        ));
    
    let newProgress: SRSData;
    
    if (currentProgress.length > 0) {
      // Update existing progress
      const updatedData = calculateSRSUpdate({
        easeFactor: currentProgress[0].easeFactor,
        interval: currentProgress[0].interval,
        nextReview: currentProgress[0].nextReview,
        correctCount: currentProgress[0].correctCount,
        incorrectCount: currentProgress[0].incorrectCount,
        isLearned: currentProgress[0].isLearned
      }, result);
      
      const [updated] = await db.update(kanjiProgress)
        .set({
          easeFactor: updatedData.easeFactor,
          interval: updatedData.interval,
          nextReview: updatedData.nextReview,
          correctCount: updatedData.correctCount,
          incorrectCount: updatedData.incorrectCount,
          isLearned: updatedData.isLearned,
          lastReviewed: new Date(),
          updatedAt: new Date()
        })
        .where(and(
          eq(kanjiProgress.kanjiId, kanjiId),
          eq(kanjiProgress.userId, userId)
        ))
        .returning();
      
      newProgress = {
        easeFactor: updated.easeFactor,
        interval: updated.interval,
        nextReview: updated.nextReview,
        correctCount: updated.correctCount,
        incorrectCount: updated.incorrectCount,
        isLearned: updated.isLearned
      };
    } else {
      // Initialize progress for new item
      const initialData = calculateSRSUpdate({
        easeFactor: 250,
        interval: 1,
        nextReview: new Date(),
        correctCount: 0,
        incorrectCount: 0,
        isLearned: false
      }, result);
      
      const [created] = await db.insert(kanjiProgress).values({
        userId,
        kanjiId,
        easeFactor: initialData.easeFactor,
        interval: initialData.interval,
        nextReview: initialData.nextReview,
        correctCount: initialData.correctCount,
        incorrectCount: initialData.incorrectCount,
        isLearned: initialData.isLearned,
        lastReviewed: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning();
      
      newProgress = {
        easeFactor: created.easeFactor,
        interval: created.interval,
        nextReview: created.nextReview,
        correctCount: created.correctCount,
        incorrectCount: created.incorrectCount,
        isLearned: created.isLearned
      };
    }
    
    return newProgress;
  },

  // Get overall statistics for a user
  async getStatistics(userId: string) {
    // Vocabulary stats
    const [vocabularyCount, learnedVocabularyCount] = await Promise.all([
      db.select({ count: sql<number>`count(*)` })
        .from(vocabulary)
        .where(eq(vocabulary.userId, userId)),
      db.select({ count: sql<number>`count(*)` })
        .from(vocabularyProgress)
        .where(and(
          eq(vocabularyProgress.userId, userId),
          eq(vocabularyProgress.isLearned, true)
        ))
    ]);

    // Kanji stats
    const [kanjiCount, learnedKanjiCount] = await Promise.all([
      db.select({ count: sql<number>`count(*)` })
        .from(kanji)
        .where(eq(kanji.userId, userId)),
      db.select({ count: sql<number>`count(*)` })
        .from(kanjiProgress)
        .where(and(
          eq(kanjiProgress.userId, userId),
          eq(kanjiProgress.isLearned, true)
        ))
    ]);

    // Due items
    const [dueVocabulary, dueKanji] = await Promise.all([
      this.getVocabularyDueForReview(userId),
      this.getKanjiDueForReview(userId)
    ]);

    return {
      vocabulary: {
        total: vocabularyCount[0].count,
        learned: learnedVocabularyCount[0]?.count || 0,
        due: dueVocabulary.length
      },
      kanji: {
        total: kanjiCount[0].count,
        learned: learnedKanjiCount[0]?.count || 0,
        due: dueKanji.length
      }
    };
  }
};