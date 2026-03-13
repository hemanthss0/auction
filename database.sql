-- Cricket Player Auction Database Schema

-- Create Database
CREATE DATABASE IF NOT EXISTS cricket_auction;
USE cricket_auction;

-- Teams Table
CREATE TABLE IF NOT EXISTS teams (
    team_id INT PRIMARY KEY AUTO_INCREMENT,
    team_name VARCHAR(50) NOT NULL,
    initial_budget INT DEFAULT 10000,
    remaining_budget INT DEFAULT 10000,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Players Table
CREATE TABLE IF NOT EXISTS players (
    player_id INT PRIMARY KEY AUTO_INCREMENT,
    player_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL,
    base_price INT NOT NULL,
    image_path VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Auction Results Table
CREATE TABLE IF NOT EXISTS auction_results (
    auction_id INT PRIMARY KEY AUTO_INCREMENT,
    player_id INT NOT NULL,
    team_id INT,
    final_bid INT,
    status ENUM('sold', 'unsold') NOT NULL,
    auction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(player_id),
    FOREIGN KEY (team_id) REFERENCES teams(team_id)
);

-- Bid History Table (Optional - to track all bids)
CREATE TABLE IF NOT EXISTS bid_history (
    bid_id INT PRIMARY KEY AUTO_INCREMENT,
    player_id INT NOT NULL,
    team_id INT NOT NULL,
    bid_amount INT NOT NULL,
    bid_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES players(player_id),
    FOREIGN KEY (team_id) REFERENCES teams(team_id)
);

-- Insert Initial Teams
INSERT INTO teams (team_name, initial_budget, remaining_budget) VALUES
('Team 1', 10000, 10000),
('Team 2', 10000, 10000),
('Team 3', 10000, 10000);

-- Insert Sample Players
INSERT INTO players (player_name, role, base_price, image_path) VALUES
('Virat Kohli', 'Batsman', 100, 'images/virat.jpeg'),
('Rohit Sharma', 'Batsman', 100, 'images/rohit.jpeg'),
('Jasprit Bumrah', 'Bowler', 100, 'images/bumrah.jpeg'),
('Ben Stokes', 'All-Rounder', 100, 'images/stokes.jpeg'),
('Kane Williamson', 'Batsman', 100, 'images/kane.jpeg'),
('MS Dhoni', 'Wicketkeeper', 100, 'images/dhoni.jpeg'),
('Rashid Khan', 'Bowler', 100, 'images/rashid.jpeg'),
('Andre Russell', 'All-Rounder', 100, 'images/russell.jpeg');

-- View to see current auction status
CREATE VIEW auction_summary AS
SELECT 
    t.team_name,
    t.remaining_budget,
    COUNT(ar.auction_id) as players_bought,
    SUM(ar.final_bid) as total_spent
FROM teams t
LEFT JOIN auction_results ar ON t.team_id = ar.team_id AND ar.status = 'sold'
GROUP BY t.team_id, t.team_name, t.remaining_budget;
