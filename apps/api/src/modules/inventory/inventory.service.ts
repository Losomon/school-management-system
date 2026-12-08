import { and, asc, count, eq, ilike, sql, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { inventoryItems, inventoryMovements, schools } from '../../db/schema';
import type { Principal } from '../../types';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertInventoryScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('SYSTEM')) {
    throw forbidden('Inventory changes require school or system scope');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listInventory(scopes: Scope[], q: {
  page: number;
  page_size: number;
  q?: string;
  category?: string;
  location?: string;
  low_stock?: boolean;
}) {
  assertInventoryScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(inventoryItems.schoolId, school.id)];
  if (q.q) filters.push(ilike(inventoryItems.name, `%${q.q}%`));
  if (q.category) filters.push(eq(inventoryItems.category, q.category));
  if (q.location) filters.push(eq(inventoryItems.location, q.location));
  if (q.low_stock) filters.push(sql`${inventoryItems.quantity} <= ${inventoryItems.reorderLevel}`);
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(inventoryItems).where(where).orderBy(asc(inventoryItems.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(inventoryItems).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createInventoryItem(scopes: Scope[], input: {
  sku: string;
  name: string;
  category?: string;
  location?: string;
  unit?: string;
  quantity?: number;
  reorder_level?: number;
}) {
  assertInventoryScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(inventoryItems).values({
    schoolId: school.id,
    sku: input.sku,
    name: input.name,
    category: input.category,
    location: input.location,
    unit: input.unit ?? 'piece',
    quantity: input.quantity ?? 0,
    reorderLevel: input.reorder_level ?? 0,
  }).returning();
  return row!;
}

export async function updateInventoryItem(id: string, scopes: Scope[], input: {
  sku?: string;
  name?: string;
  category?: string | null;
  location?: string | null;
  unit?: string;
  reorder_level?: number;
}) {
  assertInventoryScope(scopes);
  const [row] = await db.update(inventoryItems).set({
    sku: input.sku,
    name: input.name,
    category: input.category,
    location: input.location,
    unit: input.unit,
    reorderLevel: input.reorder_level,
  }).where(eq(inventoryItems.id, id)).returning();
  if (!row) throw notFound('Inventory item not found');
  return row;
}

export async function addInventoryMovement(principal: Principal, scopes: Scope[], itemId: string, input: {
  type: 'receipt' | 'issue' | 'adjustment' | 'transfer' | 'loss';
  quantity_delta: number;
  reason?: string;
  reference?: string;
}) {
  assertInventoryScope(scopes);
  const [item] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, itemId)).limit(1);
  if (!item) throw notFound('Inventory item not found');
  const nextQuantity = item.quantity + input.quantity_delta;
  if (nextQuantity < 0) throw new AppError(422, 'BUSINESS_RULE', 'Stock quantity cannot be negative');
  return db.transaction(async (tx) => {
    const [movement] = await tx.insert(inventoryMovements).values({
      itemId,
      type: input.type,
      quantityDelta: input.quantity_delta,
      reason: input.reason,
      reference: input.reference,
      recordedBy: principal.userId,
    }).returning();
    await tx.update(inventoryItems).set({ quantity: nextQuantity }).where(eq(inventoryItems.id, itemId));
    return movement!;
  });
}

export async function listInventoryMovements(scopes: Scope[], itemId: string) {
  assertInventoryScope(scopes);
  const [item] = await db.select({ id: inventoryItems.id }).from(inventoryItems).where(eq(inventoryItems.id, itemId)).limit(1);
  if (!item) throw notFound('Inventory item not found');
  return db.select().from(inventoryMovements).where(eq(inventoryMovements.itemId, itemId)).orderBy(sql`${inventoryMovements.createdAt} desc`);
}
