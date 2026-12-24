CREATE TABLE "questions" (
	"id" text PRIMARY KEY,
	"t" integer NOT NULL,
	"q" text NOT NULL,
	"o" jsonb NOT NULL,
	"a" integer NOT NULL,
	"e" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "students" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"surname" text NOT NULL,
	"name_key" text NOT NULL UNIQUE,
	"scores" jsonb DEFAULT '{}' NOT NULL,
	"revision" integer DEFAULT 0 NOT NULL
);
