CREATE TABLE "student_sessions" (
	"id" text PRIMARY KEY,
	"student_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "login" text;--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "password_hash" text;--> statement-breakpoint
ALTER TABLE "students" ADD COLUMN "legacy_active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_login_key" UNIQUE("login");--> statement-breakpoint
ALTER TABLE "student_sessions" ADD CONSTRAINT "student_sessions_student_id_students_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE CASCADE;