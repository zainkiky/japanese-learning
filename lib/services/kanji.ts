import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { kanji, NewKanji } from "@/db/schema/kanji";
import { auth } from "@/lib/auth";

export const kanjiService = {
  // Create new kanji
  async create(userId: string, data: Omit<NewKanji, 'userId'>) {
    const result = await db.insert(kanji).values({
      ...data,
      userId,
    }).returning();
    return result[0];
  },

  // Get all kanji for a user
  async getAll(userId: string) {
    return await db.select().from(kanji).where(eq(kanji.userId, userId));
  },

  // Get kanji by ID
  async getById(id: number, userId: string) {
    const result = await db.select().from(kanji)
      .where(and(eq(kanji.id, id), eq(kanji.userId, userId)));
    return result[0] || null;
  },

  // Update kanji
  async update(id: number, userId: string, data: Partial<NewKanji>) {
    const result = await db.update(kanji)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(kanji.id, id), eq(kanji.userId, userId)))
      .returning();
    return result[0];
  },

  // Delete kanji
  async delete(id: number, userId: string) {
    await db.delete(kanji)
      .where(and(eq(kanji.id, id), eq(kanji.userId, userId)));
    return true;
  },
};