CREATE TABLE `bot_state` (
	`name` varchar(64) NOT NULL,
	`value` varchar(255) NOT NULL,
	`updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `bot_state_name` PRIMARY KEY(`name`)
);
--> statement-breakpoint
CREATE TABLE `command_logs` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`command` varchar(32) NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`guild_id` bigint unsigned,
	`channel_id` bigint unsigned,
	`source` enum('slash','prefix') NOT NULL,
	`success` boolean NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `command_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `guild_settings` (
	`guild_id` bigint unsigned NOT NULL,
	`prefix` varchar(5),
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `guild_settings_guild_id` PRIMARY KEY(`guild_id`)
);
--> statement-breakpoint
CREATE TABLE `languages` (
	`name` varchar(50) NOT NULL,
	`url` varchar(255) NOT NULL,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `languages_name` PRIMARY KEY(`name`)
);
--> statement-breakpoint
CREATE INDEX `command_logs_command_idx` ON `command_logs` (`command`);--> statement-breakpoint
CREATE INDEX `command_logs_user_idx` ON `command_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `command_logs_created_at_idx` ON `command_logs` (`created_at`);