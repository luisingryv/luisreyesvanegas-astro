CREATE TABLE `reservas` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`creado_en` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`solicitud_id` bigint unsigned NOT NULL,
	`email` varchar(254) NOT NULL,
	`nombre` varchar(120) NOT NULL,
	`idioma` char(2) NOT NULL,
	`inicio` datetime(3) NOT NULL,
	`token_hash` char(64) NOT NULL,
	`vence_en` datetime(3) NOT NULL,
	`cupo` datetime(3),
	`confirmada_en` datetime(3),
	CONSTRAINT `reservas_id` PRIMARY KEY(`id`),
	CONSTRAINT `reservas_token_uq` UNIQUE(`token_hash`),
	CONSTRAINT `reservas_cupo_uq` UNIQUE(`cupo`)
);
--> statement-breakpoint
CREATE INDEX `reservas_email_idx` ON `reservas` (`email`);--> statement-breakpoint
CREATE INDEX `reservas_creado_en_idx` ON `reservas` (`creado_en`);