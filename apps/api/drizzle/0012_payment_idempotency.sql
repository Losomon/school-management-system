ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "idempotency_key" text;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "payments_idempotency_key_unique" ON "payments" USING btree ("idempotency_key");
