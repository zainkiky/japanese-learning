import { pgTable, serial, timestamp, integer, text, varchar } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { user } from './auth';

// Tabel Study Sessions untuk tracking sesi belajar
export const studySessions = pgTable('study_sessions', {
  id: serial('id').primaryKey(),
  userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
  sessionType: varchar('session_type', { length: 20 }).notNull(), // 'vocabulary' | 'kanji'
  totalCards: integer('total_cards').notNull(),
  correctAnswers: integer('correct_answers').notNull(),
  incorrectAnswers: integer('incorrect_answers').notNull(),
  duration: integer('duration'), // dalam detik
  startedAt: timestamp('started_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
});

// Relations untuk Drizzle ORM
export const studySessionsRelations = relations(studySessions, ({ one }) => ({
  user: one(user, {
    fields: [studySessions.userId],
    references: [user.id],
  }),
}));

// Types untuk TypeScript
export type StudySession = typeof studySessions.$inferSelect;
export type NewStudySession = typeof studySessions.$inferInsert;