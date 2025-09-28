import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { parse } from 'csv-parse/sync';
import { db } from '@/db';
import { vocabulary } from '@/db/schema/vocabulary';
import { kanji } from '@/db/schema/kanji';
import { eq } from 'drizzle-orm';

interface ImportResult {
  success: boolean;
  message: string;
  importedCount: number;
  errorCount: number;
  errors?: string[];
}

export async function POST(request: NextRequest) {
  try {
    // Get session using the request
    const session = await auth.api.getSession({ headers: request.headers });
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const userId = session.user.id;

    // Parse form data
    const formData = await request.formData();
    const type = formData.get('type') as string;
    const content = formData.get('content') as string;

    if (!type || !content) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Parse CSV - supports both tab and comma separated
    let records;
    try {
      records = parse(content, {
        columns: false,
        skip_empty_lines: true,
        delimiter: '\t' // Try tab first
      });
    } catch {
      // If tab fails, try comma
      records = parse(content, {
        columns: false,
        skip_empty_lines: true,
        delimiter: ',' // comma separated
      });
    }

    if (records.length === 0) {
      return Response.json({
        success: false,
        message: 'No valid records found in CSV',
        importedCount: 0,
        errorCount: 0
      });
    }

    let importedCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < records.length; i++) {
      const record = records[i] as string[];
      
      try {
        if (type === 'vocabulary') {
          // Each record should have at least 3 fields: kanji, hiragana, meaning
          if (record.length < 3) {
            errors.push(`Line ${i + 1}: Not enough fields. Expected 3 (kanji, hiragana, meaning), got ${record.length}`);
            continue;
          }

          const [kanjiStr, hiragana, meaning] = record.map((field) => field.trim());
          
          // Validate fields
          if (!kanjiStr || !hiragana || !meaning) {
            errors.push(`Line ${i + 1}: Missing required fields`);
            continue;
          }

          // Check for duplicates
          const existing = await db
            .select()
            .from(vocabulary)
            .where(eq(vocabulary.userId, userId));
          
          const isDuplicate = existing.some(v => 
            v.kanji === kanjiStr && v.hiragana === hiragana && v.meaning === meaning
          );
          
          if (!isDuplicate) {
            await db
              .insert(vocabulary)
              .values({
                kanji: kanjiStr,
                hiragana,
                meaning,
                userId
              });
            importedCount++;
          }
        } else if (type === 'kanji') {
          // Each record should have at least 3 fields: character, reading, meaning
          if (record.length < 3) {
            errors.push(`Line ${i + 1}: Not enough fields. Expected 3 (character, reading, meaning), got ${record.length}`);
            continue;
          }

          const [character, reading, meaning] = record.map((field) => field.trim());
          
          // Validate fields
          if (!character || !reading || !meaning) {
            errors.push(`Line ${i + 1}: Missing required fields`);
            continue;
          }

          // Check for duplicates
          const existing = await db
            .select()
            .from(kanji)
            .where(eq(kanji.userId, userId));
          
          const isDuplicate = existing.some(k => 
            k.character === character && k.reading === reading && k.meaning === meaning
          );
          
          if (!isDuplicate) {
            await db
              .insert(kanji)
              .values({
                character,
                reading,
                meaning,
                userId
              });
            importedCount++;
          }
        } else {
          return Response.json({ error: 'Invalid type' }, { status: 400 });
        }
      } catch (error) {
        errors.push(`Line ${i + 1}: Failed to import - ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    const result: ImportResult = {
      success: true,
      message: `Successfully imported ${importedCount} ${type} items${errors.length > 0 ? ` with ${errors.length} errors` : ''}`,
      importedCount,
      errorCount: errors.length,
      errors
    };

    return Response.json(result);
  } catch (error) {
    console.error('Import error:', error);
    return Response.json({ 
      success: false, 
      message: `Failed to process import: ${error instanceof Error ? error.message : 'Unknown error'}`,
      importedCount: 0,
      errorCount: 1,
      errors: [error instanceof Error ? error.message : 'Unknown error']
    }, { status: 500 });
  }
}