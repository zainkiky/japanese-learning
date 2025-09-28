import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { vocabulary } from '@/db/schema/vocabulary';
import { eq, and } from 'drizzle-orm';

export async function PUT(request: NextRequest) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    const { id, kanji, hiragana, meaning } = await request.json();

    if (!id || !kanji || !hiragana || !meaning) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await db
      .update(vocabulary)
      .set({ 
        kanji, 
        hiragana, 
        meaning, 
        updatedAt: new Date() 
      })
      .where(and(
        eq(vocabulary.id, id),
        eq(vocabulary.userId, userId)
      ))
      .returning();

    if (result.length === 0) {
      return Response.json({ error: 'Vocabulary not found' }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error('Error updating vocabulary:', error);
    return Response.json({ error: 'Failed to update vocabulary' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return Response.json({ error: 'Missing vocabulary ID' }, { status: 400 });
    }

    await db
      .delete(vocabulary)
      .where(and(
        eq(vocabulary.id, Number(id)),
        eq(vocabulary.userId, userId)
      ));

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error deleting vocabulary:', error);
    return Response.json({ error: 'Failed to delete vocabulary' }, { status: 500 });
  }
}