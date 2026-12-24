import { boolean, timestamp, integer, jsonb, pgTable, text } from 'drizzle-orm/pg-core';

export const students = pgTable('students', {
  id: text().primaryKey(),
  name: text().notNull(),
  surname: text().notNull(),
  nameKey: text('name_key').notNull().unique(),
  login: text().unique(),
  passwordHash: text('password_hash'),
  legacyActive: boolean('legacy_active').notNull().default(true),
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

export const studentSessions = pgTable('student_sessions', {
  id: text().primaryKey(),
  studentId: text('student_id').notNull().references(() => students.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});
