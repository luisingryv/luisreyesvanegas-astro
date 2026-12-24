CREATE TABLE `mei_conversaciones` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`creado_en` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`clave_hash` char(64) NOT NULL,
	`idioma` char(2) NOT NULL,
	`pagina` varchar(255),
	`politica_version` varchar(20) NOT NULL,
	`autorizado_en` datetime(3) NOT NULL,
	`ultimo_mensaje_en` datetime(3) NOT NULL,
	`mensajes` smallint unsigned NOT NULL DEFAULT 0,
	`modelo` varchar(60),
	`tokens_entrada` int unsigned NOT NULL DEFAULT 0,
	`tokens_salida` int unsigned NOT NULL DEFAULT 0,
	`tokens_cache_leidos` int unsigned NOT NULL DEFAULT 0,
	`tokens_cache_escritos` int unsigned NOT NULL DEFAULT 0,
	`solicitud_id` bigint unsigned,
	`revision` varchar(10) NOT NULL DEFAULT 'pendiente',
	`nota` text,
	`revisada_en` datetime(3),
	CONSTRAINT `mei_conversaciones_id` PRIMARY KEY(`id`),
	CONSTRAINT `mei_conversaciones_clave_uq` UNIQUE(`clave_hash`)
);
--> statement-breakpoint
CREATE TABLE `mei_correcciones` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`creado_en` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`conversacion_id` bigint unsigned,
	`pregunta` varchar(500) NOT NULL,
	`respuesta` text NOT NULL,
	`activa` boolean NOT NULL DEFAULT true,
	CONSTRAINT `mei_correcciones_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mei_instrucciones` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`creado_en` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`texto` text NOT NULL,
	CONSTRAINT `mei_instrucciones_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mei_mensajes` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`creado_en` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`conversacion_id` bigint unsigned NOT NULL,
	`rol` varchar(10) NOT NULL,
	`texto` text NOT NULL,
	`bloques` json,
	`fin` varchar(40),
	`duda` text,
	`opinion` varchar(4),
	CONSTRAINT `mei_mensajes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `mei_mensajes` ADD CONSTRAINT `mei_mensajes_conversacion_id_mei_conversaciones_id_fk` FOREIGN KEY (`conversacion_id`) REFERENCES `mei_conversaciones`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `mei_conversaciones_ultimo_idx` ON `mei_conversaciones` (`ultimo_mensaje_en`);--> statement-breakpoint
CREATE INDEX `mei_mensajes_conversacion_idx` ON `mei_mensajes` (`conversacion_id`);--> statement-breakpoint
CREATE INDEX `mei_mensajes_creado_en_idx` ON `mei_mensajes` (`creado_en`);