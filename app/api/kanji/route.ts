import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { kanji } from '@/db/schema/kanji';
import { eq, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    const kanjiList = await db
      .select()
      .from(kanji)
      .where(eq(kanji.userId, userId));

    return Response.json(kanjiList);
  } catch (error) {
    console.error('Error fetching kanji:', error);
    return Response.json({ error: 'Failed to fetch kanji' }, { status: 500 });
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

    const { character, reading, meaning } = await request.json();

    if (!character || !reading || !meaning) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await db
      .insert(kanji)
      .values({
        character,
        reading,
        meaning,
        userId,
      })
      .returning();

    return Response.json(result[0]);
  } catch (error) {
    console.error('Error creating kanji:', error);
    return Response.json({ error: 'Failed to create kanji' }, { status: 500 });
  }
}