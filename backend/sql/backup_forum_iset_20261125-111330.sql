-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: localhost    Database: forum_iset
-- ------------------------------------------------------
-- Server version	8.4.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `annonces`
--

DROP TABLE IF EXISTS `annonces`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `annonces` (
  `id` int NOT NULL AUTO_INCREMENT,
  `titre` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contenu` varchar(5000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_creation` datetime(6) NOT NULL,
  `auteur_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_annonces_auteur` (`auteur_id`),
  CONSTRAINT `fk_annonces_auteur` FOREIGN KEY (`auteur_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `annonces`
--

LOCK TABLES `annonces` WRITE;
/*!40000 ALTER TABLE `annonces` DISABLE KEYS */;
INSERT INTO `annonces` VALUES (1,'Rentrée académique','La rentrée académique aura lieu lundi à 8 h dans l\'amphithéâtre principal.','2026-11-12 11:06:56.000000',6),(2,'Soutenance projet SOA','Les soutenances du projet SOA sont programmées la semaine prochaine.','2026-11-15 11:06:56.000000',7),(3,'Réunion étudiants','Une réunion avec les étudiants est prévue vendredi après les cours.','2026-11-16 11:06:56.000000',6),(4,'Tentative étudiant','Un étudiant ne peut pas créer d\'annonce.','2026-11-18 08:48:03.866430',6);
/*!40000 ALTER TABLE `annonces` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commentaires`
--

DROP TABLE IF EXISTS `commentaires`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `commentaires` (
  `id` int NOT NULL AUTO_INCREMENT,
  `contenu` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_commentaire` datetime(6) NOT NULL,
  `auteur_id` int NOT NULL,
  `publication_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK9ln3ltemfs8wge22nx61vns9t` (`auteur_id`),
  KEY `FKqu05oal3xlsos06ckt18jmp97` (`publication_id`),
  CONSTRAINT `FK9ln3ltemfs8wge22nx61vns9t` FOREIGN KEY (`auteur_id`) REFERENCES `users` (`id`),
  CONSTRAINT `FKqu05oal3xlsos06ckt18jmp97` FOREIGN KEY (`publication_id`) REFERENCES `publications` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commentaires`
--

LOCK TABLES `commentaires` WRITE;
/*!40000 ALTER TABLE `commentaires` DISABLE KEYS */;
INSERT INTO `commentaires` VALUES (1,'Merci pour ce cours très clair.','2026-10-30 10:24:31.686557',2,1),(2,'Le TP est disponible sur le forum ?','2026-10-30 11:24:31.686557',3,1),(3,'Quelle est la date exacte de l\'examen ?','2026-11-01 10:24:31.686557',2,3),(4,'La date sera publiée cette semaine.','2026-11-01 11:24:31.686557',6,3),(7,'test','2026-11-18 21:04:53.273080',2,6);
/*!40000 ALTER TABLE `commentaires` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `matricules`
--

DROP TABLE IF EXISTS `matricules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `matricules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `numero` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nom` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `prenom` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `utilise` bit(1) NOT NULL DEFAULT b'0',
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_matricules_numero` (`numero`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `matricules`
--

LOCK TABLES `matricules` WRITE;
/*!40000 ALTER TABLE `matricules` DISABLE KEYS */;
INSERT INTO `matricules` VALUES (1,'ISET26001','Saidi','Rayen',_binary '',''),(2,'ISET26002','Ben Ali','Amine',_binary '',''),(3,'ISET26003','Bachoual','Ayoub',_binary '',''),(4,'ISET26004','Ksouri','Radhouen',_binary '',''),(5,'ISET26005','Gharbi','Sami',_binary '',''),(6,'ISET26006','Mejri','Yasmine',_binary '',''),(7,'ISET26007','Trabelsi','Nour',_binary '',''),(8,'ISET26008','Jlassi','Mohamed Aziz',_binary '\0',''),(9,'ISET26009','Hamdi','Ines',_binary '\0',''),(10,'ISET26010','Chaâbane','Oussama',_binary '\0',''),(11,'ISET26011','Ben Salah','Sarra',_binary '\0',''),(12,'ISET26012','Dridi','Wassim',_binary '\0',''),(13,'ISET26013','Mabrouk','Eya',_binary '\0',''),(14,'ISET26014','Ayari','Khalil',_binary '\0',''),(15,'ISET26015','Zouari','Maryem',_binary '\0',''),(16,'ISET26016','Belhadj','Firas',_binary '\0',''),(17,'ISET26017','Gharsallah','Rim',_binary '\0',''),(18,'ISET26018','Kacem','Hédi',_binary '\0',''),(19,'ISET26019','Bouazizi','Lina',_binary '\0',''),(20,'ISET26020','Ferchichi','Anis',_binary '\0',''),(21,'ISET99999','Inconnu','Karim',_binary '','');
/*!40000 ALTER TABLE `matricules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `publications`
--

DROP TABLE IF EXISTS `publications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `publications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `contenu` varchar(5000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date_publication` datetime(6) NOT NULL,
  `titre` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `auteur_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKllp67s40cfvmgmb4r80cjrfhs` (`auteur_id`),
  CONSTRAINT `FKllp67s40cfvmgmb4r80cjrfhs` FOREIGN KEY (`auteur_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `publications`
--

LOCK TABLES `publications` WRITE;
/*!40000 ALTER TABLE `publications` DISABLE KEYS */;
INSERT INTO `publications` VALUES (1,'Introduction à Spring Boot : configuration, injection de dépendances et premiers contrôleurs REST.','2026-10-30 09:24:31.686557','Cours Spring Boot',6),(2,'TP sur les jointures SQL et la modélisation relationnelle. Rendus attendus la semaine prochaine.','2026-10-31 09:24:31.686557','TP bases de données',7),(3,'L\'examen de SOA aura lieu prochainement. La date exacte sera publiée cette semaine.','2026-11-01 09:24:31.686557','Annonce examen',6),(4,'Résumé du cours sur Spring Security : authentification par session, BCrypt et contrôle des rôles.','2026-11-02 09:24:31.686557','Résumé sécurité',2),(5,'Atelier pratique sur Git : branches, fusion et résolution de conflits.','2026-11-03 09:24:31.686557','Atelier Git',3),(6,'Présentation du projet SOA : architecture, API REST et livrables attendus.','2026-11-04 09:24:31.686557','Projet SOA',7);
/*!40000 ALTER TABLE `publications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `type` varchar(31) COLLATE utf8mb4_unicode_ci NOT NULL,
  `id` int NOT NULL AUTO_INCREMENT,
  `derniere_connexion` datetime(6) DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `statut` enum('ACTIF','BANNI','EN_ATTENTE','INACTIF') COLLATE utf8mb4_unicode_ci NOT NULL,
  `matricule_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`),
  UNIQUE KEY `UKrsv0j8jxj05w084qn6a994m3u` (`matricule_id`),
  CONSTRAINT `FKbey1sdev97tlricyhrsf4t2vt` FOREIGN KEY (`matricule_id`) REFERENCES `matricules` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('ADMIN',1,'2026-11-25 09:09:39.854970','admin@gmail.com','Admin','$2a$10$hL86SUDb.vd7Q7NYFuWTo.osuNYsTWy897rd4oiAM2e4vWaeiwGvy','ACTIF',NULL),('STUDENT',2,'2026-11-25 09:12:00.612431','rayensaidi@gmail.com','Rayen Saidi','$2a$10$jtVOAhYk6EofBcZfwuYYw.5LcSkn9KNnXH18AqOuhoijcjOKHAI86','ACTIF',1),('STUDENT',3,'2026-11-05 09:24:30.803264','amine@gmail.com','Amine Ben Ali','$2a$10$r5GSV2vX5jZ5OuOdST4yXeQWNIQ.gaKkwwF5RodAIB9JAMQ.hJqra','ACTIF',2),('STUDENT',4,'2026-11-05 09:24:30.803264','ayoub@gmail.com','Ayoub Bachoual','$2a$10$jw1qp2yXHYtqLsuuQCmvKezweBzYvyz0fVAWzuMl4C0.ZT6qUqwwW','BANNI',3),('STUDENT',5,'2025-10-01 09:24:30.803264','radhouen@gmail.com','Radhouen Ksouri','$2a$10$Qu9sspwkGUAGkxL2ASr8x.6j9eFQ51asEy5eWWOZQT41eqzvB1wFy','INACTIF',4),('PROF',6,'2026-11-24 08:35:38.932917','donia@gmail.com','Donia Hichri','$2a$10$Cz1l6Ty8YRxi5NXB15D9fuKTrQ0GdRaoMpho2EFVtMzO6DIVdigIC','ACTIF',NULL),('PROF',7,'2026-11-05 09:24:31.537542','mohamed@gmail.com','Mohamed Trabelsi','$2a$10$FU/3/1hYCbJ5pGhQyFitlOlzjIqrh5sTQ/9fjl0NRFIo.15C90Lr2','ACTIF',NULL),('STUDENT',8,'2026-11-05 09:58:31.247302','sami@gmail.com','Sami Gharbi','$2a$10$T6E4Z5.l0iP2S/fxatRRUu7bD47XAxMZIUvEyLwChQz/VC2J4gbpC','ACTIF',5),('STUDENT',9,'2026-11-05 10:01:27.933259','yasmine@gmail.com','Yasmine Dupont','$2a$10$nZ5sYg6kc/uyAwuPfQaKbee3wnJxARH94o.AZigN1up8TXjp1e/8e','EN_ATTENTE',6),('STUDENT',10,'2026-11-05 10:03:48.220235','karim@gmail.com','Karim Inconnu','$2a$10$ALoZt5rXGm1NSOIC.zOFgeIn5eS2uHbJ29QFPGVK0Zw8zWDz/qjSa','EN_ATTENTE',21),('STUDENT',14,'2026-11-25 09:08:02.226723','nour@gmail.com','Nour Trabelsi','$2a$10$7jxJ0puoBqGqc.VF/TTOQ.wybrZc68OUPZzLe6nhtqotyhR..x5OW','ACTIF',7);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 11:13:31
