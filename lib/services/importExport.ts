import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { vocabularyService } from '@/lib/services/vocabulary';
import { kanjiService } from '@/lib/services/kanji';
import { NewVocabulary, NewKanji } from '@/db/schema';

interface ImportResult {
  success: boolean;
  message: string;
  importedCount: number;
  errorCount: number;
  errors?: string[];
}

export const importExportService = {
  // Import vocabulary from CSV
  async importVocabulary(userId: string, csvContent: string): Promise<ImportResult> {
    try {
      // Parse CSV - supports both tab and comma separated
      let records;
      try {
        records = parse(csvContent, {
          columns: false,
          skip_empty_lines: true,
          delimiter: '\t' // Try tab first
        });
      } catch {
        // If tab fails, try comma
        records = parse(csvContent, {
          columns: false,
          skip_empty_lines: true,
          delimiter: ',' // comma separated
        });
      }

      if (records.length === 0) {
        return {
          success: false,
          message: 'No valid records found in CSV',
          importedCount: 0,
          errorCount: 0
        };
      }

      let importedCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        
        // Each record should have at least 3 fields: kanji, hiragana, meaning
        if (record.length < 3) {
          errors.push(`Line ${i + 1}: Not enough fields. Expected 3 (kanji, hiragana, meaning), got ${record.length}`);
          continue;
        }

        const [kanji, hiragana, meaning] = record.map(field => field.trim());
        
        // Validate fields
        if (!kanji || !hiragana || !meaning) {
          errors.push(`Line ${i + 1}: Missing required fields`);
          continue;
        }

        try {
          // Check for duplicates
          const existing = await vocabularyService.getAll(userId);
          const isDuplicate = existing.some(v => 
            v.kanji === kanji && v.hiragana === hiragana && v.meaning === meaning
          );
          
          if (!isDuplicate) {
            await vocabularyService.create(userId, {
              kanji,
              hiragana,
              meaning
            });
            importedCount++;
          }
        } catch (error) {
          errors.push(`Line ${i + 1}: Failed to import - ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      return {
        success: true,
        message: `Successfully imported ${importedCount} vocabulary items${errors.length > 0 ? ` with ${errors.length} errors` : ''}`,
        importedCount,
        errorCount: errors.length,
        errors
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to parse CSV: ${error instanceof Error ? error.message : 'Unknown error'}`,
        importedCount: 0,
        errorCount: 1,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  },

  // Import kanji from CSV
  async importKanji(userId: string, csvContent: string): Promise<ImportResult> {
    try {
      // Parse CSV - supports both tab and comma separated
      let records;
      try {
        records = parse(csvContent, {
          columns: false,
          skip_empty_lines: true,
          delimiter: '\t' // Try tab first
        });
      } catch {
        // If tab fails, try comma
        records = parse(csvContent, {
          columns: false,
          skip_empty_lines: true,
          delimiter: ',' // comma separated
        });
      }

      if (records.length === 0) {
        return {
          success: false,
          message: 'No valid records found in CSV',
          importedCount: 0,
          errorCount: 0
        };
      }

      let importedCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        
        // Each record should have at least 3 fields: character, reading, meaning
        if (record.length < 3) {
          errors.push(`Line ${i + 1}: Not enough fields. Expected 3 (character, reading, meaning), got ${record.length}`);
          continue;
        }

        const [character, reading, meaning] = record.map(field => field.trim());
        
        // Validate fields
        if (!character || !reading || !meaning) {
          errors.push(`Line ${i + 1}: Missing required fields`);
          continue;
        }

        try {
          // Check for duplicates
          const existing = await kanjiService.getAll(userId);
          const isDuplicate = existing.some(k => 
            k.character === character && k.reading === reading && k.meaning === meaning
          );
          
          if (!isDuplicate) {
            await kanjiService.create(userId, {
              character,
              reading,
              meaning
            });
            importedCount++;
          }
        } catch (error) {
          errors.push(`Line ${i + 1}: Failed to import - ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      return {
        success: true,
        message: `Successfully imported ${importedCount} kanji items${errors.length > 0 ? ` with ${errors.length} errors` : ''}`,
        importedCount,
        errorCount: errors.length,
        errors
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to parse CSV: ${error instanceof Error ? error.message : 'Unknown error'}`,
        importedCount: 0,
        errorCount: 1,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  },

  // Export vocabulary to CSV
  async exportVocabulary(userId: string): Promise<string> {
    const vocabularyList = await vocabularyService.getAll(userId);
    
    // Format: kanji, hiragana, meaning
    const csvData = vocabularyList.map(v => [v.kanji, v.hiragana, v.meaning]);
    
    return stringify(csvData, {
      header: false,
      columns: ['Kanji', 'Hiragana', 'Meaning']
    });
  },

  // Export kanji to CSV
  async exportKanji(userId: string): Promise<string> {
    const kanjiList = await kanjiService.getAll(userId);
    
    // Format: character, reading, meaning
    const csvData = kanjiList.map(k => [k.character, k.reading, k.meaning]);
    
    return stringify(csvData, {
      header: false,
      columns: ['Character', 'Reading', 'Meaning']
    });
  }
};