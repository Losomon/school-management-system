import { and, eq, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { documents, schools } from '../../db/schema';
import { forbidden, notFound } from '../../utils/errors';

function assertDocumentScope(scopes: Scope[]) {
  if (!scopes.some((scope) => ['SCHOOL', 'SYSTEM', 'ACADEMIC'].includes(scope))) {
    throw forbidden('Document access for this scope is not available');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listDocuments(scopes: Scope[], ownerType?: string, ownerId?: string) {
  assertDocumentScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(documents.schoolId, school.id)];
  if (ownerType) filters.push(eq(documents.ownerType, ownerType));
  if (ownerId) filters.push(eq(documents.ownerId, ownerId));
  return db.select().from(documents).where(and(...filters));
}

export async function createDocument(scopes: Scope[], input: {
  owner_type: string;
  owner_id: string;
  name: string;
  url: string;
  mime_type?: string;
  size_bytes?: number;
}) {
  assertDocumentScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(documents).values({
    schoolId: school.id,
    ownerType: input.owner_type,
    ownerId: input.owner_id,
    name: input.name,
    url: input.url,
    mimeType: input.mime_type,
    sizeBytes: input.size_bytes,
  }).returning();
  return row!;
}

export async function deleteDocument(id: string, scopes: Scope[]) {
  assertDocumentScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.delete(documents)
    .where(and(eq(documents.id, id), eq(documents.schoolId, school.id))).returning();
  if (!row) throw notFound('Document not found');
  return row;
}
