ALTER TABLE "telegram_bots" ADD COLUMN "username" text;--> statement-breakpoint
ALTER TABLE "telegram_bots" ADD COLUMN "telegram_name" text;--> statement-breakpoint
ALTER TABLE "telegram_bots" ADD COLUMN "last_verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "telegram_bots" ADD COLUMN "last_error" text;--> statement-breakpoint
ALTER TABLE "telegram_bots" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "telegram_storages" ADD COLUMN "title" text;--> statement-breakpoint
ALTER TABLE "telegram_storages" ADD COLUMN "last_verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "telegram_storages" ADD COLUMN "last_error" text;--> statement-breakpoint
ALTER TABLE "telegram_storages" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "telegram_bots_name_unique" ON "telegram_bots" USING btree ("name");--> statement-breakpoint
CREATE INDEX "telegram_bots_status_idx" ON "telegram_bots" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "telegram_storages_name_unique" ON "telegram_storages" USING btree ("name");--> statement-breakpoint
CREATE INDEX "telegram_storages_status_idx" ON "telegram_storages" USING btree ("status");--> statement-breakpoint
CREATE INDEX "telegram_storages_chat_id_idx" ON "telegram_storages" USING btree ("chat_id");