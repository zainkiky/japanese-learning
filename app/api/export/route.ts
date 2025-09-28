import { auth } from '@/lib/auth';
import { stringify } from 'csv-stringify/sync';
import { db } from '@/db';
import { vocabulary } from '@/db/schema/vocabulary';
import { kanji } from '@/db/schema/kanji';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic'; // Enable dynamic functions

export async function GET(request: Request) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (!type || (type !== 'vocabulary' && type !== 'kanji')) {
      return Response.json({ error: 'Invalid or missing type parameter' }, { status: 400 });
    }

    let csvData: string;
    
    if (type === 'vocabulary') {
      const vocabularyList = await db
        .select({ kanji: vocabulary.kanji, hiragana: vocabulary.hiragana, meaning: vocabulary.meaning })
        .from(vocabulary)
        .where(eq(vocabulary.userId, userId));
      
      // Format: kanji, hiragana, meaning
      const data = vocabularyList.map(v => [v.kanji, v.hiragana, v.meaning]);
      csvData = stringify(data);
    } else {
      const kanjiList = await db
        .select({ character: kanji.character, reading: kanji.reading, meaning: kanji.meaning })
        .from(kanji)
        .where(eq(kanji.userId, userId));
      
      // Format: character, reading, meaning
      const data = kanjiList.map(k => [k.character, k.reading, k.meaning]);
      csvData = stringify(data);
    }

    // Create a response with CSV content and proper headers
    const headers = new Headers();
    headers.set('Content-Type', 'text/csv');
    headers.set('Content-Disposition', `attachment; filename=${type}_export.csv`);
    
    return new Response(csvData, {
      status: 200,
      headers
    });
  } catch (error) {
    console.error('Export error:', error);
    return Response.json({ error: 'Failed to export data' }, { status: 500 });
  }
}