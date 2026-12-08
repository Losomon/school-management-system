CREATE TABLE IF NOT EXISTS "unallocated_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" text DEFAULT 'mpesa' NOT NULL,
	"raw_payload" jsonb NOT NULL,
	"reference" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	CONSTRAINT "unallocated_payments_reference_unique" UNIQUE("reference")
);
