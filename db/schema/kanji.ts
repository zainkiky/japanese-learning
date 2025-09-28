import { pgTable, serial, text, timestamp, integer, uuid, varchar } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { user } from './auth';

// Tabel Kanji - untuk menghafal kanji individual
export const kanji = pgTable('kanji', {
  id: serial('id').primaryKey(),
  character: varchar('character', { length: 10 }).notNull(), // 駅
  reading: text('reading').notNull(), // eki (can have multiple readings)
  meaning: text('meaning').notNull(), // station
  userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations untuk Drizzle ORM
export const kanjiRelations = relations(kanji, ({ one }) => ({
  user: one(user, {
    fields: [kanji.userId],
    references: [user.id],
  }),
}));

// Types untuk TypeScript
export type Kanji = typeof kanji.$inferSelect;
export type NewKanji = typeof kanji.$inferInsert;