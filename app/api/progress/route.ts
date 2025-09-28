import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { vocabularyProgress, kanjiProgress } from '@/db/schema/progress';
import { vocabulary, kanji } from '@/db/schema';
import { eq, and, or, sql } from 'drizzle-orm';
import { calculateSRSUpdate } from '@/lib/services/srs';

export async function GET(request: NextRequest) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const action = searchParams.get('action');

    if (action === 'stats') {
      // Get statistics
      const [vocabularyCount, learnedVocabularyCount, kanjiCount, learnedKanjiCount] = await Promise.all([
        db.select({ count: sql<number>`count(*)` })
          .from(vocabulary)
          .where(eq(vocabulary.userId, userId)),
        db.select({ count: sql<number>`count(*)` })
          .from(vocabularyProgress)
          .where(and(
            eq(vocabularyProgress.userId, userId),
            eq(vocabularyProgress.isLearned, true)
          )),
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

      // Get due items
      const now = new Date();
      const dueVocabulary = await db.select({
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

      const dueKanji = await db.select({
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

      return Response.json({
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
      });
    } else if (action === 'due') {
      // Get due items for study
      const now = new Date();
      
      if (type === 'vocabulary') {
        const dueVocabulary = await db.select({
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
        
        return Response.json(dueVocabulary);
      } else if (type === 'kanji') {
        const dueKanji = await db.select({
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
        
        return Response.json(dueKanji);
      }
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error fetching progress:', error);
    return Response.json({ error: 'Failed to fetch progress' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    const { type, id, result } = await request.json();

    if (!type || !id || result === undefined) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let newProgress;
    
    if (type === 'vocabulary') {
      // Get current progress or initialize
      const currentProgress = await db.select().from(vocabularyProgress)
        .where(and(
          eq(vocabularyProgress.vocabularyId, id),
          eq(vocabularyProgress.userId, userId)
        ));
      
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
            eq(vocabularyProgress.vocabularyId, id),
            eq(vocabularyProgress.userId, userId)
          ))
          .returning();
        
        newProgress = updated;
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
          vocabularyId: id,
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
        
        newProgress = created;
      }
    } else if (type === 'kanji') {
      // Get current progress or initialize
      const currentProgress = await db.select().from(kanjiProgress)
        .where(and(
          eq(kanjiProgress.kanjiId, id),
          eq(kanjiProgress.userId, userId)
        ));
      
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
            eq(kanjiProgress.kanjiId, id),
            eq(kanjiProgress.userId, userId)
          ))
          .returning();
        
        newProgress = updated;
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
          kanjiId: id,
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
        
        newProgress = created;
      }
    } else {
      return Response.json({ error: 'Invalid type' }, { status: 400 });
    }

    return Response.json(newProgress);
  } catch (error) {
    console.error('Error updating progress:', error);
    return Response.json({ error: 'Failed to update progress' }, { status: 500 });
  }
}