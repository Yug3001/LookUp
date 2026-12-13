-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 192.168.10.108    Database: lookup
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `action` varchar(64) NOT NULL,
  `detail` text,
  `timestamp` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_audit_logs_id` (`id`),
  KEY `ix_audit_logs_user_id` (`user_id`),
  CONSTRAINT `audit_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"yug\", \"similarity_score\": 1.0, \"quality_score\": 0.8588, \"image_path\": \"./uploads\\\\2\\\\20260706_053553_c2850dde.jpeg\"}','2026-07-06 05:35:55'),(2,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"kiara\", \"similarity_score\": 1.0, \"quality_score\": 0.844, \"image_path\": \"./uploads\\\\2\\\\20260706_055501_92d93562.jpg\"}','2026-07-06 05:55:02'),(3,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.1261, \"quality_score\": 0.9321, \"image_path\": \"./uploads\\\\2\\\\20260707_070300_eed7e585.jpg\"}','2026-07-07 07:03:02'),(4,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"yug\", \"similarity_score\": 1.0, \"quality_score\": 0.8835, \"image_path\": \"./uploads\\\\2\\\\20260707_070325_9f73e9ab.jpeg\"}','2026-07-07 07:03:28'),(5,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.3053, \"quality_score\": 0.8904, \"image_path\": \"./uploads\\\\2\\\\20260707_071031_073ec633.JPG\"}','2026-07-07 07:10:32'),(6,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"yug\", \"similarity_score\": 0.5902, \"quality_score\": 0.9213, \"image_path\": \"./uploads\\\\2\\\\20260707_071140_310c9606.JPG\"}','2026-07-07 07:11:41'),(7,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"Deepu\", \"similarity_score\": 0.6301, \"quality_score\": 0.8482, \"image_path\": \"./uploads\\\\2\\\\20260707_071741_89ef2d15.jpg\"}','2026-07-07 07:17:42'),(8,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.3076, \"quality_score\": 0.9134, \"image_path\": \"./uploads\\\\2\\\\20260707_071842_99374285.jfif\"}','2026-07-07 07:18:43'),(9,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"Deepu\", \"similarity_score\": 0.6424, \"quality_score\": 0.825, \"image_path\": \"./uploads\\\\2\\\\20260707_072042_03614f78.jfif\"}','2026-07-07 07:20:44'),(10,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.3927, \"quality_score\": 0.9053, \"image_path\": \"./uploads\\\\2\\\\20260707_072143_ada934a2.jfif\"}','2026-07-07 07:21:44'),(11,2,'verification','{\"decision\": \"UNCERTAIN\", \"matched_identity\": null, \"similarity_score\": 0.5394, \"quality_score\": 0.7025, \"image_path\": \"./uploads\\\\2\\\\20260707_072236_56eaea40.jfif\"}','2026-07-07 07:22:37'),(12,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"Deepu\", \"similarity_score\": 0.5595, \"quality_score\": 0.7578, \"image_path\": \"./uploads\\\\2\\\\20260707_072357_a54238ca.jfif\"}','2026-07-07 07:23:58'),(13,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.191, \"quality_score\": 0.9454, \"image_path\": \"./uploads\\\\2\\\\20260707_093158_b3d5c093.jpg\"}','2026-07-07 09:31:59'),(14,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.3157, \"quality_score\": 0.9454, \"image_path\": \"./uploads\\\\2\\\\20260707_093314_86cfd464.jpg\"}','2026-07-07 09:33:15'),(15,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.1378, \"quality_score\": 0.8986, \"image_path\": \"./uploads\\\\2\\\\20260707_093331_43b71aa1.jpg\"}','2026-07-07 09:33:32'),(16,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.3604, \"quality_score\": 0.8597, \"image_path\": \"./uploads\\\\2\\\\20260707_093337_72169d15.jpg\"}','2026-07-07 09:33:39'),(17,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"divyesh\", \"similarity_score\": 0.5525, \"quality_score\": 0.5332, \"image_path\": \"./uploads\\\\2\\\\20260707_093443_55fb3e47.png\"}','2026-07-07 09:34:44'),(18,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"divyesh\", \"similarity_score\": 0.6197, \"quality_score\": 0.9483, \"image_path\": \"./uploads\\\\2\\\\20260707_093517_8c1aff10.jpg\"}','2026-07-07 09:35:18'),(19,2,'verification','{\"decision\": \"UNCERTAIN\", \"matched_identity\": null, \"similarity_score\": 0.5019, \"quality_score\": 0.8796, \"image_path\": \"./uploads\\\\2\\\\20260707_093537_445f6fd2.jpg\"}','2026-07-07 09:35:38'),(20,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"divyesh\", \"similarity_score\": 0.6288, \"quality_score\": 0.9398, \"image_path\": \"./uploads\\\\2\\\\20260707_093552_0f8acf8e.jpg\"}','2026-07-07 09:35:53'),(21,2,'verification','{\"decision\": \"UNCERTAIN\", \"matched_identity\": null, \"similarity_score\": 0.5403, \"quality_score\": 0.9088, \"image_path\": \"./uploads\\\\2\\\\20260707_093731_5052a66c.jpg\"}','2026-07-07 09:37:32'),(22,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.2197, \"quality_score\": 0.9157, \"image_path\": \"./uploads\\\\2\\\\20260707_093836_87678e52.jpg\"}','2026-07-07 09:38:37'),(23,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.1891, \"quality_score\": 0.8864, \"image_path\": \"./uploads\\\\2\\\\20260707_094019_009ceafb.jpg\"}','2026-07-07 09:40:20'),(24,2,'verification','{\"decision\": \"NO_MATCH\", \"matched_identity\": null, \"similarity_score\": 0.1279, \"quality_score\": 0.9009, \"image_path\": \"./uploads\\\\2\\\\20260707_094055_b48f7b11.jpg\"}','2026-07-07 09:40:57'),(25,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"jai mohan\", \"similarity_score\": 0.6264, \"quality_score\": 0.9481, \"image_path\": \"./uploads\\\\2\\\\20260707_094254_ca3f0c80.jpg\"}','2026-07-07 09:42:55'),(26,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"suhani\", \"similarity_score\": 0.7319, \"quality_score\": 0.9512, \"image_path\": \"./uploads\\\\2\\\\20260707_100250_7d6d6db6.png\"}','2026-07-07 10:02:51'),(27,2,'verification','{\"decision\": \"NO_FACE\", \"matched_identity\": null, \"similarity_score\": null, \"quality_score\": null, \"image_path\": \"./uploads\\\\2\\\\20260707_100308_cace7837.jpg\"}','2026-07-07 10:03:09'),(28,2,'verification','{\"decision\": \"NO_FACE\", \"matched_identity\": null, \"similarity_score\": null, \"quality_score\": null, \"image_path\": \"./uploads\\\\2\\\\20260707_100314_c06f9f70.jpg\"}','2026-07-07 10:03:15'),(29,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"suhani\", \"similarity_score\": 0.828, \"quality_score\": 0.8563, \"image_path\": \"./uploads\\\\2\\\\20260707_101632_0ad10098.jpg\"}','2026-07-07 10:16:34'),(30,2,'verification','{\"decision\": \"MATCH\", \"matched_identity\": \"random_girl\", \"similarity_score\": 0.9017, \"quality_score\": 0.9207, \"image_path\": \"./uploads\\\\2\\\\20260707_102320_3a57ca5e.png\"}','2026-07-07 10:23:21'),(31,2,'verification','{\"decision\": \"UNCERTAIN\", \"matched_identity\": null, \"similarity_score\": 0.4693, \"quality_score\": 0.8352, \"image_path\": \"./uploads\\\\2\\\\20260707_102342_35711b48.png\"}','2026-07-07 10:23:43'),(32,2,'verification','{\"decision\": \"UNCERTAIN\", \"matched_identity\": null, \"similarity_score\": 0.458, \"quality_score\": 0.9141, \"image_path\": \"./uploads\\\\2\\\\20260707_102811_a700fb2b.jpg\"}','2026-07-07 10:28:12');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `gallery_embeddings`
--

DROP TABLE IF EXISTS `gallery_embeddings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `gallery_embeddings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `identity_id` int NOT NULL,
  `image_path` varchar(512) DEFAULT NULL,
  `faiss_index_id` int NOT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `identity_id` (`identity_id`),
  KEY `ix_gallery_embeddings_id` (`id`),
  CONSTRAINT `gallery_embeddings_ibfk_1` FOREIGN KEY (`identity_id`) REFERENCES `gallery_identities` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=76 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `gallery_embeddings`
--

LOCK TABLES `gallery_embeddings` WRITE;
/*!40000 ALTER TABLE `gallery_embeddings` DISABLE KEYS */;
INSERT INTO `gallery_embeddings` VALUES (1,1,'./uploads\\gallery\\1\\614a3a5dd7ea405386e8ff1cc590aa3d.jfif',0,'2026-07-02 06:12:00'),(2,2,'./uploads\\gallery\\2\\55616cde3a5d4c6995915049c817d43b.jfif',1,'2026-07-03 09:33:22'),(3,3,'./uploads\\gallery\\3\\3d7752eee1a0480f8301967eb637c204.jpg',2,'2026-07-03 09:37:12'),(4,3,'./uploads\\gallery\\3\\fd18480c526b45909113222bca17b2cc.jpg',3,'2026-07-03 09:37:13'),(5,3,'./uploads\\gallery\\3\\6e2d77953ef04b899216a6a92e6ec86d.jpg',4,'2026-07-03 09:37:13'),(7,5,'./uploads\\gallery\\5\\67487ca954d14b7e936f99d829ef44b4.jpg',6,'2026-07-03 09:38:08'),(8,5,'./uploads\\gallery\\5\\5c1a1c77dbf24aed88a4c6a3fdcd82b6.jpg',7,'2026-07-03 09:38:09'),(9,5,'./uploads\\gallery\\5\\24b61233f3844e83be3d91f65e539941.jpg',8,'2026-07-03 09:38:09'),(10,6,'./uploads\\gallery\\6\\1e499451a6ec4f2cb561110e4f758828.jpg',9,'2026-07-03 09:39:14'),(11,6,'./uploads\\gallery\\6\\a629e31754624ac4b795e3f58ac3a5f7.jpg',10,'2026-07-03 09:39:14'),(12,6,'./uploads\\gallery\\6\\74a66c98d8ef43d1901ca80b8e2027bb.jpg',11,'2026-07-03 09:39:15'),(45,8,'./uploads\\gallery\\8\\39b92a05e7b244c7933c6589481e1271.jpeg',44,'2026-07-06 05:06:57'),(46,8,'./uploads\\gallery\\8\\4a8769405b114f2baae883619e75103d.jpeg',45,'2026-07-06 05:06:58'),(47,8,'./uploads\\gallery\\8\\dbe9ee7244a04dd2ba4bf8d8f40432c4.jpeg',46,'2026-07-06 05:06:58'),(48,8,'./uploads\\gallery\\8\\d1b5e270b561426fab766f0ce609ca77.jpeg',47,'2026-07-06 05:06:59'),(49,8,'./uploads\\gallery\\8\\f500e63d31e84cb597f653d9135d3467.jpeg',48,'2026-07-06 05:06:59'),(50,8,'./uploads\\gallery\\8\\7ef89c4d18e74228a3513d1227640c9a.jpeg',49,'2026-07-06 05:07:00'),(51,9,'./uploads\\gallery\\9\\1eddf38bc1b2499d91f8b07b3103137a.jpg',50,'2026-07-07 09:31:51'),(52,10,'./uploads\\gallery\\10\\25c96fc4e59f4bf3b450e34262c626eb.jpg',51,'2026-07-07 09:33:01'),(53,10,'./uploads\\gallery\\10\\25c96fc4e59f4bf3b450e34262c626eb.jpg',52,'2026-07-07 09:33:01'),(54,10,'./uploads\\gallery\\10\\41288d0f931641168234b3ab17d401a4.jpg',53,'2026-07-07 09:33:02'),(55,10,'./uploads\\gallery\\10\\f6a69e82430c42bfbac26e55fc740650.jpg',54,'2026-07-07 09:33:02'),(56,10,'./uploads\\gallery\\10\\fd8fddc9457a405c9d1b3b660a5bcbbc.jpg',55,'2026-07-07 09:33:03'),(57,10,'./uploads\\gallery\\10\\a072ee621417469ab46411ec31dfe017.jpg',56,'2026-07-07 09:33:03'),(58,11,'./uploads\\gallery\\11\\062a9829ed7144409b82dfed75a6d27d.jpg',57,'2026-07-07 09:34:31'),(59,11,'./uploads\\gallery\\11\\f1344f8b415841809056c4303522ede7.jpg',58,'2026-07-07 09:34:32'),(60,11,'./uploads\\gallery\\11\\7e0f3644a94d48dcae8ad4240f2da032.jpg',59,'2026-07-07 09:34:32'),(61,12,'./uploads\\gallery\\12\\0daa6255fca5469082490c77f28efe54.jpg',60,'2026-07-07 09:37:25'),(62,12,'./uploads\\gallery\\12\\0daa6255fca5469082490c77f28efe54.jpg',61,'2026-07-07 09:37:25'),(63,13,'./uploads\\gallery\\13\\fc97dc5906b74ff5af5d6827afbcb68f.jpg',62,'2026-07-07 09:38:25'),(64,14,'./uploads\\gallery\\14\\c8b999e140564c8e997f4d6fa4d4b169.jpg',63,'2026-07-07 09:40:46'),(65,15,'./uploads\\gallery\\15\\fbd7d728b66649a3afe1adb062cd013f.jpg',64,'2026-07-07 09:42:47'),(66,16,'./uploads\\gallery\\16\\d11de854dcfc44fa833c8f5108c569c0.jpg',65,'2026-07-07 10:02:41'),(67,16,'./uploads\\gallery\\16\\914d093928104a1e89f1c94e409f6a34.png',66,'2026-07-07 10:02:42'),(68,16,'./uploads\\gallery\\16\\ef7eee68a1e94c23bde1355b833c377e.jpg',67,'2026-07-07 10:02:42'),(69,17,'./uploads\\gallery\\17\\0d3fbe3aa72348778813093ea00d531b.png',68,'2026-07-07 10:23:02'),(70,17,'./uploads\\gallery\\17\\ac39be58bf424b6eb7b983bc8acc8dcb.png',69,'2026-07-07 10:23:03'),(71,17,'./uploads\\gallery\\17\\90a6b83797e7495688dbba5d2f4ad08e.png',70,'2026-07-07 10:23:03'),(72,17,'./uploads\\gallery\\17\\26b6de4cb2dc4a30991dd626d4cb2b3f.png',71,'2026-07-07 10:23:04'),(73,18,'./uploads\\gallery\\18\\abf9097b6992438d95a9ef1314a42500.jpg',72,'2026-07-07 10:27:56'),(74,18,'./uploads\\gallery\\18\\35da3b2042b44a7b8036706f9e20faba.jpg',73,'2026-07-07 10:27:57'),(75,18,'./uploads\\gallery\\18\\e0d1c64f79f940e09f14b6d900e3bfca.jpg',74,'2026-07-07 10:27:57');
/*!40000 ALTER TABLE `gallery_embeddings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `gallery_identities`
--

DROP TABLE IF EXISTS `gallery_identities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `gallery_identities` (
  `id` int NOT NULL AUTO_INCREMENT,
  `person_name` varchar(255) NOT NULL,
  `gallery_id` varchar(128) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_gallery_identities_id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `gallery_identities`
--

LOCK TABLES `gallery_identities` WRITE;
/*!40000 ALTER TABLE `gallery_identities` DISABLE KEYS */;
INSERT INTO `gallery_identities` VALUES (1,'kaka','default','2026-07-02 06:11:59'),(2,'kako','user_2','2026-07-03 09:33:19'),(3,'Deepu','user_2','2026-07-03 09:37:11'),(5,'kiara','user_2','2026-07-03 09:38:07'),(6,'vicky','user_2','2026-07-03 09:39:13'),(8,'yug','user_2','2026-07-06 05:06:56'),(9,'baby','user_2','2026-07-07 09:31:50'),(10,'baby_2','user_2','2026-07-07 09:33:01'),(11,'divyesh','user_2','2026-07-07 09:34:31'),(12,'hani','user_2','2026-07-07 09:37:24'),(13,'tushar','user_2','2026-07-07 09:38:25'),(14,'nikunj bhai','user_2','2026-07-07 09:40:45'),(15,'jai mohan','user_2','2026-07-07 09:42:47'),(16,'suhani','user_2','2026-07-07 10:02:41'),(17,'random_girl','user_2','2026-07-07 10:23:02'),(18,'anand','user_2','2026-07-07 10:27:56');
/*!40000 ALTER TABLE `gallery_identities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `match_events`
--

DROP TABLE IF EXISTS `match_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `match_events` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `image_path` varchar(512) DEFAULT NULL,
  `gallery_id` varchar(128) DEFAULT NULL,
  `matched_identity` varchar(255) DEFAULT NULL,
  `matched_identity_id` int DEFAULT NULL,
  `similarity_score` float DEFAULT NULL,
  `threshold_used` float DEFAULT NULL,
  `decision` varchar(64) NOT NULL,
  `quality_score` float DEFAULT NULL,
  `quality_detail` text,
  `model_version` varchar(32) DEFAULT NULL,
  `timestamp` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `ix_match_events_id` (`id`),
  CONSTRAINT `match_events_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=48 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `match_events`
--

LOCK TABLES `match_events` WRITE;
/*!40000 ALTER TABLE `match_events` DISABLE KEYS */;
INSERT INTO `match_events` VALUES (1,1,'./uploads\\1\\20260702_061116_7f5f5781.jfif','default',NULL,NULL,NULL,0.55,'NO_MATCH',0.88,'{\"blur\": 1.0, \"brightness\": 0.4850242701247165, \"contrast\": 0.775458688215037, \"resolution\": 1.0, \"pose\": 0.9691229205854603, \"occlusion\": 1.0, \"noise\": 0.718419075012207, \"overall\": 0.88, \"passed\": true}','1.0.0','2026-07-02 06:11:20'),(2,1,'./uploads\\1\\20260702_061209_bd28d1ae.jfif','default','kaka',1,1,0.55,'MATCH',0.88,'{\"blur\": 1.0, \"brightness\": 0.4850242701247165, \"contrast\": 0.775458688215037, \"resolution\": 1.0, \"pose\": 0.9691229205854603, \"occlusion\": 1.0, \"noise\": 0.718419075012207, \"overall\": 0.88, \"passed\": true}','1.0.0','2026-07-02 06:12:10'),(3,1,'./uploads\\1\\20260702_061420_615c8924.jfif','default',NULL,NULL,0.172785,0.55,'NO_MATCH',0.8308,'{\"blur\": 1.0, \"brightness\": 0.39798929988662135, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.666965804560956, \"occlusion\": 1.0, \"noise\": 0.7542603969573974, \"overall\": 0.8308, \"passed\": true}','1.0.0','2026-07-02 06:14:21'),(4,2,'./uploads\\2\\20260703_093337_e7c795cb.jfif','user_2','kaka',1,1,0.55,'MATCH',0.88,'{\"blur\": 1.0, \"brightness\": 0.4850242701247165, \"contrast\": 0.775458688215037, \"resolution\": 1.0, \"pose\": 0.9691229205854603, \"occlusion\": 1.0, \"noise\": 0.718419075012207, \"overall\": 0.88, \"passed\": true}','1.0.0','2026-07-03 09:33:39'),(5,2,'./uploads\\2\\20260703_093820_15b307b1.jpg','user_2','kiara',5,0.711775,0.55,'MATCH',0.9723,'{\"blur\": 1.0, \"brightness\": 0.9263189129818594, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.9753097915021895, \"occlusion\": 1.0, \"noise\": 0.7667207241058349, \"overall\": 0.9723, \"passed\": true}','1.0.0','2026-07-03 09:38:21'),(6,2,'./uploads\\2\\20260703_093924_ac53f4d0.jpg','user_2','vicky',6,0.660659,0.55,'MATCH',0.9007,'{\"blur\": 1.0, \"brightness\": 0.493968785430839, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.9616926124362019, \"occlusion\": 1.0, \"noise\": 0.6849645614624024, \"overall\": 0.9007, \"passed\": true}','1.0.0','2026-07-03 09:39:25'),(7,2,'./uploads\\2\\20260706_042934_9937249a.jpeg','user_2','yug',7,1,0.55,'MATCH',0.8757,'{\"blur\": 1.0, \"brightness\": 0.7927907100340136, \"contrast\": 0.6949575926893955, \"resolution\": 1.0, \"pose\": 0.7435086150016705, \"occlusion\": 1.0, \"noise\": 0.7719646135965983, \"overall\": 0.8757, \"passed\": true}','1.0.0','2026-07-06 04:29:36'),(8,2,'./uploads\\2\\20260706_043345_d04383c0.jpeg','user_2','yug',7,0.646101,0.55,'MATCH',0.8274,'{\"blur\": 1.0, \"brightness\": 0.6521320507369615, \"contrast\": 0.8016055827357206, \"resolution\": 1.0, \"pose\": 0.5976175832354155, \"occlusion\": 1.0, \"noise\": 0.5982667605082195, \"overall\": 0.8274, \"passed\": true}','1.0.0','2026-07-06 04:33:56'),(9,2,'./uploads\\2\\20260706_043825_c668348c.jpeg','user_2','yug',7,1,0.55,'MATCH',0.9073,'{\"blur\": 1.0, \"brightness\": 0.8872989299886621, \"contrast\": 0.8674370825234783, \"resolution\": 1.0, \"pose\": 0.7409930895469892, \"occlusion\": 1.0, \"noise\": 0.7847352822621664, \"overall\": 0.9073, \"passed\": true}','1.0.0','2026-07-06 04:38:28'),(10,2,'./uploads\\2\\20260706_044100_690168ad.jpg','user_2','vicky',6,1,0.55,'MATCH',0.8918,'{\"blur\": 1.0, \"brightness\": 0.6322447208049886, \"contrast\": 0.9511048660855579, \"resolution\": 1.0, \"pose\": 0.8255371764637243, \"occlusion\": 1.0, \"noise\": 0.7341440677642822, \"overall\": 0.8918, \"passed\": true}','1.0.0','2026-07-06 04:41:01'),(11,2,'./uploads\\2\\20260706_045659_ef06dbb4.jpeg','user_2',NULL,NULL,0.346048,0.55,'NO_MATCH',0.9104,'{\"blur\": 1.0, \"brightness\": 0.6579249929138322, \"contrast\": 0.912708957049725, \"resolution\": 1.0, \"pose\": 0.8951989962953014, \"occlusion\": 1.0, \"noise\": 0.827345863978068, \"overall\": 0.9104, \"passed\": true}','1.0.0','2026-07-06 04:57:01'),(12,2,'./uploads\\2\\20260706_050048_14e9d5fa.jpeg','user_2','yug',7,0.76957,0.55,'MATCH',0.8838,'{\"blur\": 1.0, \"brightness\": 0.7168925382653061, \"contrast\": 0.816339434793254, \"resolution\": 1.0, \"pose\": 0.8174002700275982, \"occlusion\": 1.0, \"noise\": 0.6236550331115722, \"overall\": 0.8838, \"passed\": true}','1.0.0','2026-07-06 05:00:49'),(13,2,'./uploads\\2\\20260706_050715_bc4962b2.jpeg','user_2','yug',7,1,0.55,'MATCH',0.8619,'{\"blur\": 1.0, \"brightness\": 0.5846336451247165, \"contrast\": 0.8594430554995958, \"resolution\": 1.0, \"pose\": 0.7473094889112533, \"occlusion\": 1.0, \"noise\": 0.7755846341451009, \"overall\": 0.8619, \"passed\": true}','1.0.0','2026-07-06 05:07:17'),(14,2,'./uploads\\2\\20260706_050738_472f6ef8.jpeg','user_2','yug',7,1,0.55,'MATCH',0.9016,'{\"blur\": 1.0, \"brightness\": 0.63195418792517, \"contrast\": 0.736056348831069, \"resolution\": 1.0, \"pose\": 0.9521673170763579, \"occlusion\": 1.0, \"noise\": 0.8544371604919434, \"overall\": 0.9016, \"passed\": true}','1.0.0','2026-07-06 05:07:42'),(15,2,'./uploads\\2\\20260706_050812_2cfd6732.jpeg','user_2','yug',7,0.646101,0.55,'MATCH',0.8274,'{\"blur\": 1.0, \"brightness\": 0.6521320507369615, \"contrast\": 0.8016055827357206, \"resolution\": 1.0, \"pose\": 0.5976175832354155, \"occlusion\": 1.0, \"noise\": 0.5982667605082195, \"overall\": 0.8274, \"passed\": true}','1.0.0','2026-07-06 05:08:23'),(16,2,'./uploads\\2\\20260706_053553_c2850dde.jpeg','user_2','yug',8,1,0.55,'MATCH',0.8588,'{\"blur\": 1.0, \"brightness\": 0.45828904478458043, \"contrast\": 0.8060158356849091, \"resolution\": 1.0, \"pose\": 0.841807238433135, \"occlusion\": 1.0, \"noise\": 0.8209179242451986, \"overall\": 0.8588, \"passed\": true}','1.0.0','2026-07-06 05:35:55'),(17,2,'./uploads\\2\\20260706_055501_92d93562.jpg','user_2','kiara',5,1,0.55,'MATCH',0.844,'{\"blur\": 1.0, \"brightness\": 0.6517263676303855, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.529260788686702, \"occlusion\": 1.0, \"noise\": 0.8074014822642008, \"overall\": 0.844, \"passed\": true}','1.0.0','2026-07-06 05:55:02'),(18,2,'./uploads\\2\\20260707_070300_eed7e585.jpg','user_2',NULL,NULL,0.126097,0.55,'NO_MATCH',0.9321,'{\"blur\": 1.0, \"brightness\": 0.7186003047052154, \"contrast\": 0.8900567098626665, \"resolution\": 1.0, \"pose\": 0.9617233048050666, \"occlusion\": 1.0, \"noise\": 0.8596312363942464, \"overall\": 0.9321, \"passed\": true}','1.0.0','2026-07-07 07:03:02'),(19,2,'./uploads\\2\\20260707_070325_9f73e9ab.jpeg','user_2','yug',7,1,0.55,'MATCH',0.8835,'{\"blur\": 1.0, \"brightness\": 0.700282560941043, \"contrast\": 0.864542862377041, \"resolution\": 1.0, \"pose\": 0.8097056561353408, \"occlusion\": 1.0, \"noise\": 0.6015702883402507, \"overall\": 0.8835, \"passed\": true}','1.0.0','2026-07-07 07:03:28'),(20,2,'./uploads\\2\\20260707_071031_073ec633.JPG','user_2',NULL,NULL,0.305335,0.55,'NO_MATCH',0.8904,'{\"blur\": 0.9549403233271945, \"brightness\": 0.40719246031746037, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.9803592665870811, \"occlusion\": 1.0, \"noise\": 0.8903476476669312, \"overall\": 0.8904, \"passed\": true}','1.0.0','2026-07-07 07:10:32'),(21,2,'./uploads\\2\\20260707_071140_310c9606.JPG','user_2','yug',7,0.590249,0.55,'MATCH',0.9213,'{\"blur\": 1.0, \"brightness\": 0.7032206632653061, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.8755464178968696, \"occlusion\": 1.0, \"noise\": 0.8139347712198893, \"overall\": 0.9213, \"passed\": true}','1.0.0','2026-07-07 07:11:41'),(22,2,'./uploads\\2\\20260707_071741_89ef2d15.jpg','user_2','Deepu',3,0.630074,0.55,'MATCH',0.8482,'{\"blur\": 1.0, \"brightness\": 0.36093395691609975, \"contrast\": 0.7942255042998264, \"resolution\": 1.0, \"pose\": 0.8650680150041689, \"occlusion\": 1.0, \"noise\": 0.8327124118804932, \"overall\": 0.8482, \"passed\": true}','1.0.0','2026-07-07 07:17:42'),(23,2,'./uploads\\2\\20260707_071842_99374285.jfif','user_2',NULL,NULL,0.307595,0.55,'NO_MATCH',0.9134,'{\"blur\": 1.0, \"brightness\": 0.9145133574263039, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.6843694084114746, \"occlusion\": 1.0, \"noise\": 0.787378708521525, \"overall\": 0.9134, \"passed\": true}','1.0.0','2026-07-07 07:18:43'),(24,2,'./uploads\\2\\20260707_072042_03614f78.jfif','user_2','Deepu',3,0.642425,0.55,'MATCH',0.825,'{\"blur\": 0.9620350018445276, \"brightness\": 0.42215047477324263, \"contrast\": 0.8909536559287253, \"resolution\": 1.0, \"pose\": 0.691417006686047, \"occlusion\": 1.0, \"noise\": 0.8758522748947144, \"overall\": 0.825, \"passed\": true}','1.0.0','2026-07-07 07:20:44'),(25,2,'./uploads\\2\\20260707_072143_ada934a2.jfif','user_2',NULL,NULL,0.392693,0.55,'NO_MATCH',0.9053,'{\"blur\": 0.98232630826989, \"brightness\": 0.6451034580498866, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.8466093191299929, \"occlusion\": 1.0, \"noise\": 0.8730563402175904, \"overall\": 0.9053, \"passed\": true}','1.0.0','2026-07-07 07:21:44'),(26,2,'./uploads\\2\\20260707_072236_56eaea40.jfif','user_2',NULL,NULL,0.539379,0.55,'UNCERTAIN',0.7025,'{\"blur\": 1.0, \"brightness\": 0.4462558460884354, \"contrast\": 0.7912407216495277, \"resolution\": 1.0, \"pose\": 0.07635338383229562, \"occlusion\": 1.0, \"noise\": 0.8230950832366943, \"overall\": 0.7025, \"passed\": true}','1.0.0','2026-07-07 07:22:37'),(27,2,'./uploads\\2\\20260707_072357_a54238ca.jfif','user_2','Deepu',3,0.559534,0.55,'MATCH',0.7578,'{\"blur\": 1.0, \"brightness\": 0.743966128117914, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.024077699014801723, \"occlusion\": 1.0, \"noise\": 0.8271913528442383, \"overall\": 0.7578, \"passed\": true}','1.0.0','2026-07-07 07:23:58'),(28,2,'./uploads\\2\\20260707_093158_b3d5c093.jpg','user_2',NULL,NULL,0.190993,0.55,'NO_MATCH',0.9454,'{\"blur\": 1.0, \"brightness\": 0.8995606575963718, \"contrast\": 0.7367883816018913, \"resolution\": 1.0, \"pose\": 0.9862853743803041, \"occlusion\": 1.0, \"noise\": 0.7907873312632243, \"overall\": 0.9454, \"passed\": true}','1.0.0','2026-07-07 09:31:59'),(29,2,'./uploads\\2\\20260707_093314_86cfd464.jpg','user_2',NULL,NULL,0.315745,0.55,'NO_MATCH',0.9454,'{\"blur\": 1.0, \"brightness\": 0.8995606575963718, \"contrast\": 0.7367883816018913, \"resolution\": 1.0, \"pose\": 0.9862853743803041, \"occlusion\": 1.0, \"noise\": 0.7907873312632243, \"overall\": 0.9454, \"passed\": true}','1.0.0','2026-07-07 09:33:15'),(30,2,'./uploads\\2\\20260707_093331_43b71aa1.jpg','user_2',NULL,NULL,0.137848,0.55,'NO_MATCH',0.8986,'{\"blur\": 1.0, \"brightness\": 0.611123511904762, \"contrast\": 0.7977560421291909, \"resolution\": 1.0, \"pose\": 0.9591873979044749, \"occlusion\": 1.0, \"noise\": 0.7070274988810221, \"overall\": 0.8986, \"passed\": true}','1.0.0','2026-07-07 09:33:32'),(31,2,'./uploads\\2\\20260707_093337_72169d15.jpg','user_2',NULL,NULL,0.360355,0.55,'NO_MATCH',0.8597,'{\"blur\": 1.0, \"brightness\": 0.8030231363378685, \"contrast\": 0.7384806320466607, \"resolution\": 1.0, \"pose\": 0.646341484498473, \"occlusion\": 1.0, \"noise\": 0.7222107887268067, \"overall\": 0.8597, \"passed\": true}','1.0.0','2026-07-07 09:33:39'),(32,2,'./uploads\\2\\20260707_093443_55fb3e47.png','user_2','divyesh',11,0.552497,0.55,'MATCH',0.5332,'{\"blur\": 0.3768986839793315, \"brightness\": 0.4529850481859411, \"contrast\": 0.7502984813426001, \"resolution\": 1.0, \"pose\": 0.0, \"occlusion\": 1.0, \"noise\": 0.9189675331115723, \"overall\": 0.5332, \"passed\": true}','1.0.0','2026-07-07 09:34:44'),(33,2,'./uploads\\2\\20260707_093517_8c1aff10.jpg','user_2','divyesh',11,0.61968,0.55,'MATCH',0.9483,'{\"blur\": 1.0, \"brightness\": 0.8171892715419502, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.9700350223960817, \"occlusion\": 1.0, \"noise\": 0.635075314839681, \"overall\": 0.9483, \"passed\": true}','1.0.0','2026-07-07 09:35:18'),(34,2,'./uploads\\2\\20260707_093537_445f6fd2.jpg','user_2',NULL,NULL,0.501891,0.55,'UNCERTAIN',0.8796,'{\"blur\": 1.0, \"brightness\": 0.4361899447278912, \"contrast\": 0.7769239564920061, \"resolution\": 1.0, \"pose\": 0.9680470537960624, \"occlusion\": 1.0, \"noise\": 0.8583273410797119, \"overall\": 0.8796, \"passed\": true}','1.0.0','2026-07-07 09:35:38'),(35,2,'./uploads\\2\\20260707_093552_0f8acf8e.jpg','user_2','divyesh',11,0.628776,0.55,'MATCH',0.9398,'{\"blur\": 1.0, \"brightness\": 0.7986704577664397, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.9223724946767724, \"occlusion\": 1.0, \"noise\": 0.7103692690531414, \"overall\": 0.9398, \"passed\": true}','1.0.0','2026-07-07 09:35:53'),(36,2,'./uploads\\2\\20260707_093731_5052a66c.jpg','user_2',NULL,NULL,0.540318,0.55,'UNCERTAIN',0.9088,'{\"blur\": 1.0, \"brightness\": 0.7425745819160997, \"contrast\": 0.8407569182069073, \"resolution\": 1.0, \"pose\": 0.8520210168726898, \"occlusion\": 1.0, \"noise\": 0.8579318364461264, \"overall\": 0.9088, \"passed\": true}','1.0.0','2026-07-07 09:37:32'),(37,2,'./uploads\\2\\20260707_093836_87678e52.jpg','user_2',NULL,NULL,0.219724,0.55,'NO_MATCH',0.9157,'{\"blur\": 1.0, \"brightness\": 0.9945967970521543, \"contrast\": 0.9633926175596532, \"resolution\": 1.0, \"pose\": 0.7031866131443096, \"occlusion\": 1.0, \"noise\": 0.591514778137207, \"overall\": 0.9157, \"passed\": true}','1.0.0','2026-07-07 09:38:37'),(38,2,'./uploads\\2\\20260707_094019_009ceafb.jpg','user_2',NULL,NULL,0.189145,0.55,'NO_MATCH',0.8864,'{\"blur\": 1.0, \"brightness\": 0.7355530753968254, \"contrast\": 0.5518095634652821, \"resolution\": 1.0, \"pose\": 0.9293524364741242, \"occlusion\": 1.0, \"noise\": 0.7005427996317546, \"overall\": 0.8864, \"passed\": true}','1.0.0','2026-07-07 09:40:20'),(39,2,'./uploads\\2\\20260707_094055_b48f7b11.jpg','user_2',NULL,NULL,0.127896,0.55,'NO_MATCH',0.9009,'{\"blur\": 1.0, \"brightness\": 0.9960237740929705, \"contrast\": 0.726653177354736, \"resolution\": 1.0, \"pose\": 0.7343226147473894, \"occlusion\": 1.0, \"noise\": 0.6394188880920411, \"overall\": 0.9009, \"passed\": true}','1.0.0','2026-07-07 09:40:57'),(40,2,'./uploads\\2\\20260707_094254_ca3f0c80.jpg','user_2','jai mohan',15,0.62637,0.55,'MATCH',0.9481,'{\"blur\": 1.0, \"brightness\": 0.9419208829365079, \"contrast\": 0.7502491068059572, \"resolution\": 1.0, \"pose\": 0.957377554399859, \"occlusion\": 1.0, \"noise\": 0.8061101913452149, \"overall\": 0.9481, \"passed\": true}','1.0.0','2026-07-07 09:42:55'),(41,2,'./uploads\\2\\20260707_100250_7d6d6db6.png','user_2','suhani',16,0.731905,0.55,'MATCH',0.9512,'{\"blur\": 1.0, \"brightness\": 0.936672689909297, \"contrast\": 0.8101898234607522, \"resolution\": 1.0, \"pose\": 0.9577356410936685, \"occlusion\": 1.0, \"noise\": 0.7624768575032552, \"overall\": 0.9512, \"passed\": true}','1.0.0','2026-07-07 10:02:51'),(42,2,'./uploads\\2\\20260707_100308_cace7837.jpg','user_2',NULL,NULL,NULL,NULL,'NO_FACE',NULL,NULL,'1.0.0','2026-07-07 10:03:09'),(43,2,'./uploads\\2\\20260707_100314_c06f9f70.jpg','user_2',NULL,NULL,NULL,NULL,'NO_FACE',NULL,NULL,'1.0.0','2026-07-07 10:03:15'),(44,2,'./uploads\\2\\20260707_101632_0ad10098.jpg','user_2','suhani',16,0.828043,0.55,'MATCH',0.8563,'{\"blur\": 1.0, \"brightness\": 0.2445330215419501, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.920455912401363, \"occlusion\": 1.0, \"noise\": 0.7110361417134603, \"overall\": 0.8563, \"passed\": true}','1.0.0','2026-07-07 10:16:34'),(45,2,'./uploads\\2\\20260707_102320_3a57ca5e.png','user_2','random_girl',17,0.901688,0.55,'MATCH',0.9207,'{\"blur\": 1.0, \"brightness\": 0.7289168792517008, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.8519876551275339, \"occlusion\": 1.0, \"noise\": 0.818374490737915, \"overall\": 0.9207, \"passed\": true}','1.0.0','2026-07-07 10:23:21'),(46,2,'./uploads\\2\\20260707_102342_35711b48.png','user_2',NULL,NULL,0.469274,0.55,'UNCERTAIN',0.8352,'{\"blur\": 1.0, \"brightness\": 0.7964852607709749, \"contrast\": 0.9448527748158893, \"resolution\": 1.0, \"pose\": 0.4312733019128482, \"occlusion\": 1.0, \"noise\": 0.6988385518391926, \"overall\": 0.8352, \"passed\": true}','1.0.0','2026-07-07 10:23:43'),(47,2,'./uploads\\2\\20260707_102811_a700fb2b.jpg','user_2',NULL,NULL,0.458004,0.55,'UNCERTAIN',0.9141,'{\"blur\": 1.0, \"brightness\": 0.7334910005668934, \"contrast\": 1.0, \"resolution\": 1.0, \"pose\": 0.8269890612750814, \"occlusion\": 1.0, \"noise\": 0.7739775657653809, \"overall\": 0.9141, \"passed\": true}','1.0.0','2026-07-07 10:28:12');
/*!40000 ALTER TABLE `match_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviewer_feedback`
--

DROP TABLE IF EXISTS `reviewer_feedback`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviewer_feedback` (
  `id` int NOT NULL AUTO_INCREMENT,
  `match_event_id` int NOT NULL,
  `reviewer_id` int DEFAULT NULL,
  `reviewer_decision` varchar(64) NOT NULL,
  `comments` text,
  `reviewed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `match_event_id` (`match_event_id`),
  KEY `ix_reviewer_feedback_id` (`id`),
  CONSTRAINT `reviewer_feedback_ibfk_1` FOREIGN KEY (`match_event_id`) REFERENCES `match_events` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviewer_feedback`
--

LOCK TABLES `reviewer_feedback` WRITE;
/*!40000 ALTER TABLE `reviewer_feedback` DISABLE KEYS */;
/*!40000 ALTER TABLE `reviewer_feedback` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `hashed_password` varchar(255) DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `ix_users_id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'stub_user','2026-07-02 06:11:16',NULL,NULL,NULL),(2,'yug','2026-07-03 05:25:41','yug3001@gmail.com','$2b$12$IKnUo/OF70grLnEi/gBGreCVZsPyueLpN123iZW3wi8QWfmHeNdmi','2026-07-03 05:25:41');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'lookup'
--

--
-- Dumping routines for database 'lookup'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-07-15  9:43:49
