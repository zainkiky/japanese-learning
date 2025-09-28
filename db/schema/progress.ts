import { pgTable, serial, timestamp, integer, boolean, text, primaryKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { user } from './auth';
import { vocabulary } from './vocabulary';
import { kanji } from './kanji';

// Tabel Progress untuk tracking kemajuan vocabulary
export const vocabularyProgress = pgTable('vocabulary_progress', {
  id: serial('id').primaryKey(),
  userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
  vocabularyId: integer('vocabulary_id').references(() => vocabulary.id, { onDelete: 'cascade' }),
  correctCount: integer('correct_count').default(0).notNull(),
  incorrectCount: integer('incorrect_count').default(0).notNull(),
  lastReviewed: timestamp('last_reviewed').defaultNow(),
  easeFactor: integer('ease_factor').default(250).notNull(), // untuk spaced repetition (250 = 2.5)
  interval: integer('interval').default(1).notNull(), // hari sampai review berikutnya
  nextReview: timestamp('next_review').defaultNow().notNull(),
  isLearned: boolean('is_learned').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Tabel Progress untuk tracking kemajuan kanji
export const kanjiProgress = pgTable('kanji_progress', {
  id: serial('id').primaryKey(),
  userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
  kanjiId: integer('kanji_id').references(() => kanji.id, { onDelete: 'cascade' }),
  correctCount: integer('correct_count').default(0).notNull(),
  incorrectCount: integer('incorrect_count').default(0).notNull(),
  lastReviewed: timestamp('last_reviewed').defaultNow(),
  easeFactor: integer('ease_factor').default(250).notNull(), // untuk spaced repetition
  interval: integer('interval').default(1).notNull(),
  nextReview: timestamp('next_review').defaultNow().notNull(),
  isLearned: boolean('is_learned').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations untuk Drizzle ORM
export const vocabularyProgressRelations = relations(vocabularyProgress, ({ one }) => ({
  user: one(user, {
    fields: [vocabularyProgress.userId],
    references: [user.id],
  }),
  vocabulary: one(vocabulary, {
    fields: [vocabularyProgress.vocabularyId],
    references: [vocabulary.id],
  }),
}));

export const kanjiProgressRelations = relations(kanjiProgress, ({ one }) => ({
  user: one(user, {
    fields: [kanjiProgress.userId],
    references: [user.id],
  }),
  kanji: one(kanji, {
    fields: [kanjiProgress.kanjiId],
    references: [kanji.id],
  }),
}));

// Unique constraints untuk progress tables
export const vocabularyProgressPK = primaryKey({ 
  name: 'vocabulary_progress_user_vocab', 
  columns: [vocabularyProgress.userId, vocabularyProgress.vocabularyId] 
});

export const kanjiProgressPK = primaryKey({ 
  name: 'kanji_progress_user_kanji', 
  columns: [kanjiProgress.userId, kanjiProgress.kanjiId] 
});

// Types untuk TypeScript
export type VocabularyProgress = typeof vocabularyProgress.$inferSelect;
export type NewVocabularyProgress = typeof vocabularyProgress.$inferInsert;

export type KanjiProgress = typeof kanjiProgress.$inferSelect;
export type NewKanjiProgress = typeof kanjiProgress.$inferInsert;