import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { user } from './auth';

// Tabel Vocabulary (Kotoba) - untuk menghafal vocabulary
export const vocabulary = pgTable('vocabulary', {
  id: serial('id').primaryKey(),
  kanji: text('kanji').notNull(), // 駐車
  hiragana: text('hiragana').notNull(), // ちゅうしゃ
  meaning: text('meaning').notNull(), // parkir
  userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations untuk Drizzle ORM
export const vocabularyRelations = relations(vocabulary, ({ one }) => ({
  user: one(user, {
    fields: [vocabulary.userId],
    references: [user.id],
  }),
}));

// Types untuk TypeScript
export type Vocabulary = typeof vocabulary.$inferSelect;
export type NewVocabulary = typeof vocabulary.$inferInsert;