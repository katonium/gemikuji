import { sql } from "drizzle-orm";
import { sqliteTable, text, index } from "drizzle-orm/sqlite-core";

export const fortunes = sqliteTable("fortunes", {
    id: text("id").primaryKey(),
    key: text("key").notNull().unique(),
    version: text("version").notNull(),
    prompt: text("prompt").notNull(),
    rank: text("rank").notNull(),
    brotherText: text("brother_text").notNull(),
    youngerText: text("younger_text").notNull(),
    createdAt: text("created_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
    updatedAt: text("updated_at").default(sql`(CURRENT_TIMESTAMP)`).notNull(),
}, (table) => [
    index("idx_key").on(table.key),
]);
