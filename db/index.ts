import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as authSchema from './schema/auth';
import * as vocabularySchema from './schema/vocabulary';
import * as kanjiSchema from './schema/kanji';
import * as progressSchema from './schema/progress';
import * as studySessionsSchema from './schema/studySessions';

export const db = drizzle(process.env.DATABASE_URL!, { 
  schema: { 
    ...authSchema,
    ...vocabularySchema,
    ...kanjiSchema,
    ...progressSchema,
    ...studySessionsSchema
  }
});