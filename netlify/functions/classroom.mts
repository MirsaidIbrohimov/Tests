import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/netlify-db';
import { questions, students } from '../../db/schema';

export const config = { path: ['/api/classroom', '/api.php', '/test.php'] };

const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const string = (value: unknown) => typeof value === 'string' ? value : '';
const clean = (value: unknown, limit: number) =>
  string(value).trim().replace(/\s+/gu, ' ').slice(0, limit);

function stats(student: typeof students.$inferSelect) {
  let test = 0;
  let task = 0;
  for (const [key, points] of Object.entries(student.scores)) {
    if (key.startsWith('q')) test += points;
    else task += points;
  }
  return { name: student.name, surname: student.surname, test, task, total: test + task };
}

const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const error = (message: string, status = 400) => reply({ error: message }, status);

export default async function handler(request: Request) {
  if (request.method === 'GET' && new URL(request.url).pathname === '/test.php') {
    try {
      await drizzle().execute(sql`select 1 from students limit 1`);
      return reply({ status: 'ok', database: 'ok' });
    } catch {
      return error('Ma’lumotlar bazasiga ulanib bo‘lmadi', 503);
    }
  }

  if (request.method !== 'POST') return error('POST so‘rovi kerak', 405);
  let input: Record<string, unknown>;
  try {
    input = await request.json();
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error();
  } catch {
    return error('JSON so‘rovi noto‘g‘ri');
  }

  const action = string(input.a);
  if (action.startsWith('a_')) {
    const password = process.env.CLASSROOM_ADMIN_PASSWORD;
    if (!password) return error('Admin paroli Netlify sozlamalarida kiritilmagan', 503);
    if (!timingSafeEqual(Buffer.from(hash(password)), Buffer.from(hash(string(input.pass))))) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      return error('Parol noto‘g‘ri', 401);
    }
  }

  try {
    const db = drizzle();
    const getStudent = async (id: string) =>
      (await db.select().from(students).where(eq(students.id, id)))[0];

    if (action === 'questions') return reply({ questions: await db.select().from(questions) });

    if (action.startsWith('a_')) {
      const id = string(input.id);
      switch (action) {
        case 'a_list':
          break;
        case 'a_save': {
          const q = clean(input.q, 500);
          const o = Array.isArray(input.o) ? input.o.map(value => clean(value, 500)) : [];
          const t = Number(input.t);
          const a = Number(input.ans);
          if (!q || o.length !== 4 || o.some(value => !value) ||
              !Number.isInteger(t) || t < 1 || t > 2147483647 ||
              !Number.isInteger(a) || a < 0 || a > 3) {
            return error('Mavzu, savol va 4 ta variantni tekshiring');
          }
          const values = { t, q, o, a, e: clean(input.e, 500) };
          if (id) {
            await db.update(questions).set(values).where(eq(questions.id, id));
          } else {
            await db.insert(questions).values({ id: 'adm' + randomBytes(8).toString('hex'), ...values });
          }
          break;
        }
        case 'a_del':
          await db.delete(questions).where(eq(questions.id, id));
          break;
        case 'a_user_del':
          await db.delete(students).where(eq(students.id, id));
          break;
        case 'a_user_reset':
          await db.update(students).set({ scores: {}, revision: sql`${students.revision} + 1` })
            .where(eq(students.id, id));
          break;
        default:
          return error('Amal topilmadi', 404);
      }
      return reply({
        users: (await db.select().from(students)).map(student => ({
          ...stats(student), id: student.id, n: Object.keys(student.scores).length,
        })),
        questions: await db.select().from(questions),
      });
    }

    if (action === 'register' || action === 'rename') {
      const name = clean(input.name, 30);
      const surname = clean(input.surname, 30);
      if (!name || !surname) return error('Ism va familiyani kiriting');
      const fields = { name, surname, nameKey: (name + ' ' + surname).toLowerCase() };
      if (action === 'register') {
        const token = randomBytes(24).toString('hex');
        await db.insert(students).values({ id: hash(token), ...fields });
        return reply({ token });
      }
      const [student] = await db.update(students).set(fields)
        .where(eq(students.id, hash(string(input.token)))).returning();
      return student ? reply(stats(student)) : error('auth', 401);
    }

    const studentId = hash(string(input.token));
    const student = await getStudent(studentId);
    if (!student) return error('auth', 401);
    if (action === 'me') return reply(stats(student));
    if (action === 'board') {
      return reply({ list: (await db.select().from(students)).map(row => ({
        ...stats(row), me: row.id === studentId,
      })) });
    }
    if (action !== 'answer') return error('Amal topilmadi', 404);

    const id = string(input.id);
    const kind = input.k;
    if (!/^[a-z0-9]{1,20}$/i.test(id) || !['q', 't', 'view'].includes(string(kind))) {
      return error('Javob ma’lumotlari noto‘g‘ri');
    }
    const ok = input.ok === true;
    const key = (kind === 'q' ? 'q' : kind === 't' && !ok ? 'x' : 't') + id;
    const delta = kind === 'view' ? 0 : !ok ? -5 : kind === 'q' ? 10 : 25;
    let current = student;
    // Compare revisions so simultaneous answers and resets cannot overwrite each other.
    for (let attempt = 0; attempt < 8; attempt++) {
      if (Object.hasOwn(current.scores, key) ||
          (kind !== 'q' && Object.hasOwn(current.scores, 't' + id))) {
        return reply({ ...stats(current), delta: 0 });
      }
      const [updated] = await db.update(students).set({
        scores: { ...current.scores, [key]: delta },
        revision: current.revision + 1,
      }).where(and(eq(students.id, studentId), eq(students.revision, current.revision))).returning();
      if (updated) return reply({ ...stats(updated), delta });
      const latest = await getStudent(studentId);
      if (!latest) return error('auth', 401);
      current = latest;
    }
    return error('Qayta urinib ko‘ring', 503);
  } catch (cause) {
    const failure = cause as { code?: string; cause?: { code?: string } };
    if (failure.code === '23505' || failure.cause?.code === '23505') {
      return error('Bu ism-familiya band', 409);
    }
    return error('Server ma’lumotlarni qayta ishlay olmadi', 503);
  }
}
