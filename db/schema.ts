import { integer, jsonb, pgTable, text } from 'drizzle-orm/pg-core';

export const students = pgTable('students', {
  id: text().primaryKey(),
  name: text().notNull(),
  surname: text().notNull(),
  nameKey: text('name_key').notNull().unique(),
  scores: jsonb().$type<Record<string, number>>().notNull().default({}),
  revision: integer().notNull().default(0),
});

export const questions = pgTable('questions', {
  id: text().primaryKey(),
  t: integer().notNull(),
  q: text().notNull(),
  o: jsonb().$type<string[]>().notNull(),
  a: integer().notNull(),
  e: text().notNull(),
});
