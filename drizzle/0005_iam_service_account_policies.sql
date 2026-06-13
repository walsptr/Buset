CREATE TABLE "service_account_policies" (
  "id" uuid PRIMARY KEY NOT NULL,
  "service_account_id" uuid NOT NULL,
  "policy_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "service_account_policies"
ADD CONSTRAINT "service_account_policies_service_account_id_service_accounts_id_fk"
FOREIGN KEY ("service_account_id") REFERENCES "public"."service_accounts"("id")
ON DELETE cascade ON UPDATE cascade;
--> statement-breakpoint
ALTER TABLE "service_account_policies"
ADD CONSTRAINT "service_account_policies_policy_id_policies_id_fk"
FOREIGN KEY ("policy_id") REFERENCES "public"."policies"("id")
ON DELETE cascade ON UPDATE cascade;
--> statement-breakpoint
ALTER TABLE "service_account_policies"
ADD CONSTRAINT "service_account_policies_service_account_policy_unique"
UNIQUE("service_account_id","policy_id");
--> statement-breakpoint
CREATE INDEX "service_account_policies_service_account_id_idx"
ON "service_account_policies" USING btree ("service_account_id");
--> statement-breakpoint
CREATE INDEX "service_account_policies_policy_id_idx"
ON "service_account_policies" USING btree ("policy_id");
