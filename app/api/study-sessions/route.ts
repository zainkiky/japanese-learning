import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { studySessions } from '@/db/schema/studySessions';
import { eq, and, desc, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    const allSessions = await db
      .select()
      .from(studySessions)
      .where(eq(studySessions.userId, userId))
      .orderBy(desc(studySessions.startedAt));

    // Calculate stats
    const totalCards = allSessions.reduce((sum, session) => sum + session.totalCards, 0);
    const totalCorrect = allSessions.reduce((sum, session) => sum + session.correctAnswers, 0);
    const totalIncorrect = allSessions.reduce((sum, session) => sum + session.incorrectAnswers, 0);
    const totalTime = allSessions.reduce((sum, session) => sum + (session.duration || 0), 0);
    const avgAccuracy = totalCards > 0 ? (totalCorrect / totalCards) * 100 : 0;

    const stats = {
      totalSessions: allSessions.length,
      totalCards,
      totalCorrect,
      totalIncorrect,
      avgAccuracy,
      totalTime, // in seconds
      lastSession: allSessions[0] ? {
        ...allSessions[0],
        startedAt: allSessions[0].startedAt.toISOString(),
        completedAt: allSessions[0].completedAt?.toISOString() || null
      } : null
    };

    return Response.json({ sessions: allSessions, stats });
  } catch (error) {
    console.error('Error fetching study sessions:', error);
    return Response.json({ error: 'Failed to fetch study sessions' }, { status: 500 });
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

    const { sessionType, totalCards, correctAnswers, incorrectAnswers, duration } = await request.json();

    if (!sessionType || totalCards === undefined || correctAnswers === undefined || incorrectAnswers === undefined) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await db
      .insert(studySessions)
      .values({
        userId,
        sessionType,
        totalCards,
        correctAnswers,
        incorrectAnswers,
        duration,
        startedAt: new Date(),
        completedAt: new Date() // For now, completed immediately
      })
      .returning();

    return Response.json(result[0]);
  } catch (error) {
    console.error('Error creating study session:', error);
    return Response.json({ error: 'Failed to create study session' }, { status: 500 });
  }
}