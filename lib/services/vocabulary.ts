import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { vocabulary, NewVocabulary } from "@/db/schema/vocabulary";
import { auth } from "@/lib/auth";

export const vocabularyService = {
  // Create new vocabulary
  async create(userId: string, data: Omit<NewVocabulary, 'userId'>) {
    const result = await db.insert(vocabulary).values({
      ...data,
      userId,
    }).returning();
    return result[0];
  },

  // Get all vocabulary for a user
  async getAll(userId: string) {
    return await db.select().from(vocabulary).where(eq(vocabulary.userId, userId));
  },

  // Get vocabulary by ID
  async getById(id: number, userId: string) {
    const result = await db.select().from(vocabulary)
      .where(and(eq(vocabulary.id, id), eq(vocabulary.userId, userId)));
    return result[0] || null;
  },

  // Update vocabulary
  async update(id: number, userId: string, data: Partial<NewVocabulary>) {
    const result = await db.update(vocabulary)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(vocabulary.id, id), eq(vocabulary.userId, userId)))
      .returning();
    return result[0];
  },

  // Delete vocabulary
  async delete(id: number, userId: string) {
    await db.delete(vocabulary)
      .where(and(eq(vocabulary.id, id), eq(vocabulary.userId, userId)));
    return true;
  },
};