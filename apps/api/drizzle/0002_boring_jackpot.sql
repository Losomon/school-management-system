CREATE TABLE IF NOT EXISTS "public_enquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"parent_name" text NOT NULL,
	"phone" text,
	"email" text,
	"learner_name" text,
	"intended_class" text,
	"message" text,
	"consent_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"ip" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "public_enquiries_status_idx" ON "public_enquiries" USING btree ("status","created_at");