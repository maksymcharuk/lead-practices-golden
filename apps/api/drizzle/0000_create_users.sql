CREATE TYPE "public"."user_role" AS ENUM('dispatcher', 'technician');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY NOT NULL,
	"display_name" text NOT NULL,
	"role" "user_role" NOT NULL
);
