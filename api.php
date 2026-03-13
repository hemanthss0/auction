<?php
require_once 'config.php';

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

switch($action) {
    case 'get_teams':
        getTeams($conn);
        break;
    
    case 'get_players':
        getPlayers($conn);
        break;
    
    case 'save_auction':
        saveAuctionResult($conn);
        break;
    
    case 'update_budget':
        updateTeamBudget($conn);
        break;
    
    case 'get_auction_results':
        getAuctionResults($conn);
        break;
    
    case 'reset_auction':
        resetAuction($conn);
        break;
    
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
}

$conn->close();

// Get all teams
function getTeams($conn) {
    $sql = "SELECT * FROM teams ORDER BY team_id";
    $result = $conn->query($sql);
    
    $teams = [];
    while($row = $result->fetch_assoc()) {
        $teams[] = $row;
    }
    
    echo json_encode(['success' => true, 'data' => $teams]);
}

// Get all players
function getPlayers($conn) {
    $sql = "SELECT * FROM players ORDER BY player_id";
    $result = $conn->query($sql);
    
    $players = [];
    while($row = $result->fetch_assoc()) {
        $players[] = $row;
    }
    
    echo json_encode(['success' => true, 'data' => $players]);
}

// Save auction result
function saveAuctionResult($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $player_id = $data['player_id'];
    $team_id = isset($data['team_id']) ? $data['team_id'] : null;
    $final_bid = isset($data['final_bid']) ? $data['final_bid'] : null;
    $status = $data['status']; // 'sold' or 'unsold'
    
    $sql = "INSERT INTO auction_results (player_id, team_id, final_bid, status) 
            VALUES (?, ?, ?, ?)";
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("iiis", $player_id, $team_id, $final_bid, $status);
    
    if($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Auction result saved']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to save auction result']);
    }
}

// Update team budget
function updateTeamBudget($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $team_id = $data['team_id'];
    $remaining_budget = $data['remaining_budget'];
    
    $sql = "UPDATE teams SET remaining_budget = ? WHERE team_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ii", $remaining_budget, $team_id);
    
    if($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Budget updated']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update budget']);
    }
}

// Get auction results
function getAuctionResults($conn) {
    $sql = "SELECT ar.*, p.player_name, p.role, t.team_name 
            FROM auction_results ar
            JOIN players p ON ar.player_id = p.player_id
            LEFT JOIN teams t ON ar.team_id = t.team_id
            ORDER BY ar.auction_date DESC";
    
    $result = $conn->query($sql);
    
    $results = [];
    while($row = $result->fetch_assoc()) {
        $results[] = $row;
    }
    
    echo json_encode(['success' => true, 'data' => $results]);
}

// Reset auction (clear all results and reset budgets)
function resetAuction($conn) {
    $conn->begin_transaction();
    
    try {
        // Clear auction results
        $conn->query("DELETE FROM auction_results");
        $conn->query("DELETE FROM bid_history");
        
        // Reset team budgets
        $conn->query("UPDATE teams SET remaining_budget = initial_budget");
        
        $conn->commit();
        echo json_encode(['success' => true, 'message' => 'Auction reset successfully']);
    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode(['success' => false, 'message' => 'Failed to reset auction']);
    }
}
?>
