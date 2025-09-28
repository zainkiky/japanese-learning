import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { vocabulary } from '@/db/schema/vocabulary';
import { eq, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    const vocabularyList = await db
      .select()
      .from(vocabulary)
      .where(eq(vocabulary.userId, userId));

    return Response.json(vocabularyList);
  } catch (error) {
    console.error('Error fetching vocabulary:', error);
    return Response.json({ error: 'Failed to fetch vocabulary' }, { status: 500 });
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

    const { kanji, hiragana, meaning } = await request.json();

    if (!kanji || !hiragana || !meaning) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await db
      .insert(vocabulary)
      .values({
        kanji,
        hiragana,
        meaning,
        userId,
      })
      .returning();

    return Response.json(result[0]);
  } catch (error) {
    console.error('Error creating vocabulary:', error);
    return Response.json({ error: 'Failed to create vocabulary' }, { status: 500 });
  }
}