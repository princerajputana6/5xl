CREATE TABLE `verification_codes` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`product_name` text,
	`batch_number` text,
	`mfg_date` text,
	`expiry_date` text,
	`is_valid` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `verification_codes_code_unique` ON `verification_codes` (`code`);--> statement-breakpoint
CREATE INDEX `verification_codes_code_idx` ON `verification_codes` (`code`);--> statement-breakpoint
ALTER TABLE `products` ADD `category_ids` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `canonical_url` text;--> statement-breakpoint
ALTER TABLE `products` ADD `no_index` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `redirect_to` text;