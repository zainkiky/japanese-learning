import { relations } from 'drizzle-orm';
import { user } from './auth';
import { vocabulary } from './vocabulary';
import { kanji } from './kanji';
import { vocabularyProgress } from './progress';
import { kanjiProgress } from './progress';
import { studySessions } from './studySessions';

// Relations untuk Drizzle ORM
export const userRelations = relations(user, ({ many }) => ({
  vocabulary: many(vocabulary),
  kanji: many(kanji),
  vocabularyProgress: many(vocabularyProgress),
  kanjiProgress: many(kanjiProgress),
  studySessions: many(studySessions),
}));

export const vocabularyRelations = relations(vocabulary, ({ one }) => ({
  user: one(user, {
    fields: [vocabulary.userId],
    references: [user.id],
  }),
}));

export const kanjiRelations = relations(kanji, ({ one }) => ({
  user: one(user, {
    fields: [kanji.userId],
    references: [user.id],
  }),
}));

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

export const studySessionsRelations = relations(studySessions, ({ one }) => ({
  user: one(user, {
    fields: [studySessions.userId],
    references: [user.id],
  }),
}));