// Database Integration Functions
const API_URL = 'api.php'; // Change this to your API URL if hosted elsewhere

// Save auction result to database
async function saveAuctionToDB(playerId, teamId, finalBid, status) {
    try {
        const response = await fetch(`${API_URL}?action=save_auction`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                player_id: playerId,
                team_id: teamId,
                final_bid: finalBid,
                status: status
            })
        });
        
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error saving auction:', error);
        return { success: false, message: error.message };
    }
}

// Update team budget in database
async function updateTeamBudgetDB(teamId, remainingBudget) {
    try {
        const response = await fetch(`${API_URL}?action=update_budget`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                team_id: teamId,
                remaining_budget: remainingBudget
            })
        });
        
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error updating budget:', error);
        return { success: false, message: error.message };
    }
}

// Load teams from database
async function loadTeamsFromDB() {
    try {
        const response = await fetch(`${API_URL}?action=get_teams`);
        const result = await response.json();
        
        if (result.success) {
            // Update teams object with database data
            result.data.forEach(team => {
                const teamNum = team.team_id;
                if (teams[teamNum]) {
                    teams[teamNum].budget = team.remaining_budget;
                    teams[teamNum].name = team.team_name;
                }
            });
            updateTeamDisplay();
        }
        
        return result;
    } catch (error) {
        console.error('Error loading teams:', error);
        return { success: false, message: error.message };
    }
}

// Load players from database
async function loadPlayersFromDB() {
    try {
        const response = await fetch(`${API_URL}?action=get_players`);
        const result = await response.json();
        
        if (result.success && result.data.length > 0) {
            // Clear existing players and load from database
            players.length = 0;
            result.data.forEach(player => {
                players.push({
                    id: player.player_id,
                    name: player.player_name,
                    role: player.role,
                    basePrice: player.base_price,
                    image: player.image_path
                });
            });
        }
        
        return result;
    } catch (error) {
        console.error('Error loading players:', error);
        return { success: false, message: error.message };
    }
}

// Get auction results from database
async function getAuctionResultsFromDB() {
    try {
        const response = await fetch(`${API_URL}?action=get_auction_results`);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error getting auction results:', error);
        return { success: false, message: error.message };
    }
}

// Reset auction in database
async function resetAuctionDB() {
    try {
        const response = await fetch(`${API_URL}?action=reset_auction`, {
            method: 'POST'
        });
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error resetting auction:', error);
        return { success: false, message: error.message };
    }
}

// Modified markAsSold function to save to database
async function markAsSoldWithDB() {
    if (!currentBidder) {
        alert('No team has placed a bid yet!');
        return;
    }

    auctionActive = false;

    const player = players[currentPlayerIndex];
    const team = teams[currentBidder];
    
    team.budget -= currentBid;
    team.players.push({ name: player.name, price: currentBid });

    // Save to database
    const saveResult = await saveAuctionToDB(
        player.id || (currentPlayerIndex + 1), 
        currentBidder, 
        currentBid, 
        'sold'
    );
    
    const budgetResult = await updateTeamBudgetDB(currentBidder, team.budget);

    if (saveResult.success && budgetResult.success) {
        console.log('Auction saved to database successfully');
    } else {
        console.error('Failed to save to database');
    }

    // Update display
    document.getElementById('soldStatus').textContent = `SOLD to ${team.name} for ${currentBid} Points!`;
    document.getElementById('soldStatus').classList.remove('d-none');
    document.getElementById('soldStatus').classList.remove('alert-warning');
    document.getElementById('soldStatus').classList.add('alert-success');

    updateTeamDisplay();
    disableBidButtons();
}

// Modified markAsUnsold function to save to database
async function markAsUnsoldWithDB() {
    auctionActive = false;

    const player = players[currentPlayerIndex];
    
    // Save to database
    const saveResult = await saveAuctionToDB(
        player.id || (currentPlayerIndex + 1), 
        null, 
        null, 
        'unsold'
    );

    if (saveResult.success) {
        console.log('Unsold status saved to database');
    } else {
        console.error('Failed to save unsold status');
    }

    // Update display
    document.getElementById('soldStatus').textContent = 'UNSOLD - No team purchased this player';
    document.getElementById('soldStatus').classList.remove('d-none');
    document.getElementById('soldStatus').classList.remove('alert-success');
    document.getElementById('soldStatus').classList.add('alert-warning');

    disableBidButtons();
}

// Initialize database on page load
window.addEventListener('DOMContentLoaded', async () => {
    console.log('Loading data from database...');
    await loadTeamsFromDB();
    await loadPlayersFromDB();
});
