import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { kanji } from '@/db/schema/kanji';
import { eq, and } from 'drizzle-orm';

export async function PUT(request: NextRequest) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    const { id, character, reading, meaning } = await request.json();

    if (!id || !character || !reading || !meaning) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await db
      .update(kanji)
      .set({ 
        character, 
        reading, 
        meaning, 
        updatedAt: new Date() 
      })
      .where(and(
        eq(kanji.id, id),
        eq(kanji.userId, userId)
      ))
      .returning();

    if (result.length === 0) {
      return Response.json({ error: 'Kanji not found' }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error('Error updating kanji:', error);
    return Response.json({ error: 'Failed to update kanji' }, { status: 500 });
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
      return Response.json({ error: 'Missing kanji ID' }, { status: 400 });
    }

    await db
      .delete(kanji)
      .where(and(
        eq(kanji.id, Number(id)),
        eq(kanji.userId, userId)
      ));

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error deleting kanji:', error);
    return Response.json({ error: 'Failed to delete kanji' }, { status: 500 });
  }
}