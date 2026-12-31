-- Organization: cria todas as tabelas, sem dados, em um banco MySQL VAZIO.
--
-- Como rodar e quando usar: docs/database.md, seção "Script SQL".
-- Não apaga nada: se uma tabela já existir, o script para com erro.
--
-- As tabelas declaram só o charset (utf8mb4), sem COLLATE: cada servidor usa a
-- collation padrão dele, porque a `utf8mb4_0900_ai_ci` só existe no MySQL 8+.
--
-- Este arquivo é o retrato do banco depois de todas as migrations. Toda mudança
-- no banco exige reescrevê-lo; `schema.integration-spec.ts` falha se divergir.

CREATE TABLE `users` (
  `id` varchar(36) NOT NULL,
  `firstName` varchar(100) NOT NULL,
  `lastName` varchar(100) NOT NULL,
  `email` varchar(254) NOT NULL,
  `passwordHash` varchar(255) DEFAULT NULL,
  `passwordTokenId` varchar(36) DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_97672ac88f789774dd47f7c8be` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `categories` (
  `id` varchar(36) NOT NULL,
  `userId` varchar(36) NOT NULL,
  `name` varchar(40) NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_c9e95d6cdc8663c1a22269cb54` (`userId`,`name`),
  CONSTRAINT `FK_13e8b2a21988bec6fdcbb1fa741` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `bills` (
  `id` varchar(36) NOT NULL,
  `userId` varchar(36) NOT NULL,
  `description` varchar(100) NOT NULL,
  `amountCents` int NOT NULL,
  `dueDate` date NOT NULL,
  `paidAt` date DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  `categoryId` varchar(36) DEFAULT NULL,
  `paidTime` time DEFAULT NULL,
  `paymentMethod` varchar(20) DEFAULT NULL,
  `bank` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `IDX_5ba7e20f22ec8ed564edb1cbff` (`userId`,`dueDate`),
  KEY `FK_467bc46addf91881ec707f84601` (`categoryId`),
  CONSTRAINT `FK_467bc46addf91881ec707f84601` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `FK_dd941796f5112bc83a7bf499f86` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `refresh_tokens` (
  `id` varchar(36) NOT NULL,
  `userId` varchar(36) NOT NULL,
  `familyId` varchar(36) NOT NULL,
  `expiresAt` datetime NOT NULL,
  `rotatedAt` datetime(3) DEFAULT NULL,
  `replacedById` varchar(36) DEFAULT NULL,
  `revokedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  KEY `IDX_40e9a8b923a1b3fb4429a5c624` (`familyId`),
  KEY `FK_610102b60fea1455310ccd299de` (`userId`),
  CONSTRAINT `FK_610102b60fea1455310ccd299de` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Controle do TypeORM.
CREATE TABLE `migrations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `timestamp` bigint NOT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Não são dados da aplicação: marcam as migrations como já aplicadas, para a API
-- não tentar criar as tabelas de novo.
INSERT INTO `migrations` (`timestamp`, `name`) VALUES
  (1798173404093, 'CreateUsers1798173404093'),
  (1798174737079, 'CreateRefreshTokens1798174737079'),
  (1798212657912, 'CreateBills1798212657912'),
  (1798257383082, 'CreateCategories1798257383082'),
  (1798258404461, 'AddRefreshTokenUpdatedAt1798258404461'),
  (1798656252773, 'AddBillPayment1798656252773');
