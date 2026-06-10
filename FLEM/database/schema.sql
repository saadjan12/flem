DROP DATABASE IF EXISTS flem_db;
CREATE DATABASE flem_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE flem_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  username VARCHAR(60) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') DEFAULT 'user',
  theme_preference ENUM('dark','light','neon','royal') DEFAULT 'dark',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_name VARCHAR(120) NOT NULL,
  game_name VARCHAR(120) NOT NULL,
  rank_title VARCHAR(80) NOT NULL,
  country VARCHAR(80) NOT NULL,
  score INT DEFAULT 0,
  avatar_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tournaments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  game_name VARCHAR(120) NOT NULL,
  tournament_date DATE NOT NULL,
  registration_fee DECIMAL(10,2) DEFAULT 0,
  prize_pool DECIMAL(12,2) DEFAULT 0,
  total_slots INT NOT NULL,
  available_slots INT NOT NULL,
  status ENUM('Open','Closed','Live','Completed') DEFAULT 'Open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tournament_registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  tournament_id INT NOT NULL,
  player_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  payment_status ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
  transaction_id VARCHAR(120),
  registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE
);

CREATE TABLE leaderboard (
  id INT AUTO_INCREMENT PRIMARY KEY,
  player_id INT NOT NULL,
  game_name VARCHAR(120) NOT NULL,
  wins INT DEFAULT 0,
  losses INT DEFAULT 0,
  score INT DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (player_id) REFERENCES players(id) ON DELETE CASCADE
);

CREATE TABLE contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Demo password for both accounts: password
INSERT INTO users(full_name, username, email, password_hash, role, theme_preference) VALUES
('FLEM Admin','admin','admin@flem.gg','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','admin','neon'),
('Demo Gamer','demo','demo@flem.gg','$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy','user','dark');

INSERT INTO players(player_name, game_name, rank_title, country, score, avatar_url) VALUES
('NovaRush','Valorant','Radiant','Pakistan',9870,'https://api.dicebear.com/8.x/bottts/svg?seed=NovaRush'),
('ShadowByte','PUBG Mobile','Conqueror','UAE',9320,'https://api.dicebear.com/8.x/bottts/svg?seed=ShadowByte'),
('PixelViper','Fortnite','Champion','USA',8900,'https://api.dicebear.com/8.x/bottts/svg?seed=PixelViper'),
('RogueFalcon','Valorant','Immortal','UK',8500,'https://api.dicebear.com/8.x/bottts/svg?seed=RogueFalcon'),
('BlazeCore','Call of Duty','Master','Canada',8120,'https://api.dicebear.com/8.x/bottts/svg?seed=BlazeCore'),
('LunaStrike','Apex Legends','Predator','Pakistan',7780,'https://api.dicebear.com/8.x/bottts/svg?seed=LunaStrike'),
('CyberKhan','Tekken 8','God of Destruction','Pakistan',7510,'https://api.dicebear.com/8.x/bottts/svg?seed=CyberKhan'),
('FrostMage','Dota 2','Divine','Germany',7340,'https://api.dicebear.com/8.x/bottts/svg?seed=FrostMage');

INSERT INTO tournaments(title, game_name, tournament_date, registration_fee, prize_pool, total_slots, available_slots, status) VALUES
('FLEM Valorant Clash','Valorant','2026-07-12',1500,150000,64,64,'Open'),
('FLEM PUBG Mobile Cup','PUBG Mobile','2026-07-25',1000,90000,100,73,'Open'),
('Neon Arena Fortnite','Fortnite','2026-08-05',1200,80000,80,56,'Open'),
('Apex Night Showdown','Apex Legends','2026-08-20',1800,200000,60,14,'Live'),
('Tekken Iron Fist League','Tekken 8','2026-09-02',800,50000,32,32,'Open');

INSERT INTO leaderboard(player_id, game_name, wins, losses, score) VALUES
(1,'Valorant',48,6,9870),(2,'PUBG Mobile',44,8,9320),(3,'Fortnite',39,11,8900),(4,'Valorant',35,13,8500),
(5,'Call of Duty',30,12,8120),(6,'Apex Legends',28,16,7780),(7,'Tekken 8',27,17,7510),(8,'Dota 2',25,18,7340);

INSERT INTO contact_messages(name,email,subject,message) VALUES
('Sample Visitor','visitor@example.com','Sponsorship','I want to sponsor an upcoming FLEM tournament.');
