// Player Database with sample cricket players
const players = [
    {
        id: 1,
        name: "Virat Kohli",
        role: "Batsman",
        basePrice: 100,
        image: "virat.jpeg"
    },
    {
        id: 2,
        name: "Rohit Sharma",
        role: "Batsman",
        basePrice: 100,
        image: "rohit.jpeg"
    },
    {
        id: 3,
        name: "Jasprit Bumrah",
        role: "Bowler",
        basePrice: 100,
        image: "bumrah.jpeg"
    },
    {
        id: 4,
        name: "Ben Stokes",
        role: "All-Rounder",
        basePrice: 100,
        image: "stokes.jpeg"
    },
    {
        id: 5,
        name: "Kane Williamson",
        role: "Batsman",
        basePrice: 100,
        image: "kane.jpeg"
    },
    {
        id: 6,
        name: "MS Dhoni",
        role: "Wicketkeeper",
        basePrice: 100,
        image: "dhoni.jpeg"
    },
    {
        id: 7,
        name: "Rashid Khan",
        role: "Bowler",
        basePrice: 100,
        image: "rashid.jpeg"
    },
    {
        id: 8,
        name: "Andre Russell",
        role: "All-Rounder",
        basePrice: 100,
        image: "russell.jpeg"
    }
];

// Team Data
const teams = {
    1: { name: "Team 1", budget: 10000, players: [] },
    2: { name: "Team 2", budget: 10000, players: [] },
    3: { name: "Team 3", budget: 10000, players: [] }
};

// Auction State
let currentPlayerIndex = 0;
let currentBid = 0;
let currentBidder = null;
let auctionActive = false;
let bidIncrement = 100; // Bid increment in Points

// Start Auction Button
document.getElementById('startAuctionBtn').addEventListener('click', function() {
    document.getElementById('auctionSection').classList.remove('d-none');
    this.style.display = 'none';
    loadPlayer();
});

// Load Current Player
function loadPlayer() {
    if (currentPlayerIndex >= players.length) {
        endAuction();
        return;
    }

    const player = players[currentPlayerIndex];
    
    // Update player card
    const playerImage = document.getElementById('playerImage');
    playerImage.src = player.image;
    playerImage.onerror = function() {
        this.src = 'https://via.placeholder.com/400x400/667eea/ffffff?text=' + encodeURIComponent(player.name);
    };
    
    document.getElementById('playerName').textContent = player.name;
    document.getElementById('playerId').textContent = player.id;
    document.getElementById('playerRole').textContent = player.role;
    document.getElementById('basePrice').textContent = `${player.basePrice} Points`;
    
    // Reset bid to base price
    currentBid = player.basePrice;
    currentBidder = null;
    document.getElementById('currentBid').textContent = `${currentBid} Points`;
    document.getElementById('currentBidDisplay').textContent = `Current Bid: ${currentBid} Points`;
    document.getElementById('currentTeamDisplay').textContent = 'No bids yet';
    
    // Hide sold status
    document.getElementById('soldStatus').classList.add('d-none');
    
    // Enable bid buttons
    enableBidButtons();
    
    // Remove active bidder highlights
    removeActiveHighlights();
    
    // Set auction as active
    auctionActive = true;
}

// Place Bid Function
function placeBid(teamNumber) {
    if (!auctionActive) {
        alert('Auction has ended for this player!');
        return;
    }

    const team = teams[teamNumber];
    const newBid = currentBid + bidIncrement;

    // Check if team has enough budget
    if (team.budget < newBid) {
        alert(`${team.name} doesn't have enough budget! Remaining: ${team.budget} Points`);
        return;
    }

    // Update bid
    currentBid = newBid;
    currentBidder = teamNumber;

    // Update display
    document.getElementById('currentBid').textContent = `${currentBid} Points`;
    document.getElementById('currentBidDisplay').textContent = `Current Bid: ${currentBid} Points`;
    document.getElementById('currentTeamDisplay').textContent = `Leading: ${team.name}`;

    // Highlight current bidder
    highlightBidder(teamNumber);
}

// Highlight Active Bidder
function highlightBidder(teamNumber) {
    // Remove all highlights
    removeActiveHighlights();

    // Add highlight to current bidder
    const buttons = document.querySelectorAll('.btn-team1, .btn-team2, .btn-team3');
    buttons[teamNumber - 1].classList.add('active-bidder');
}

// Remove Active Highlights
function removeActiveHighlights() {
    const buttons = document.querySelectorAll('.btn-team1, .btn-team2, .btn-team3');
    buttons.forEach(btn => btn.classList.remove('active-bidder'));
}

// Mark Player as Sold (Manual)
function markAsSold() {
    if (!currentBidder) {
        alert('No team has placed a bid yet!');
        return;
    }

    auctionActive = false;

    const player = players[currentPlayerIndex];
    const team = teams[currentBidder];
    
    team.budget -= currentBid;
    team.players.push({ name: player.name, price: currentBid });

    // Update display
    document.getElementById('soldStatus').textContent = `SOLD to ${team.name} for ${currentBid} Points!`;
    document.getElementById('soldStatus').classList.remove('d-none');
    document.getElementById('soldStatus').classList.remove('alert-warning');
    document.getElementById('soldStatus').classList.add('alert-success');

    // Update team display
    updateTeamDisplay();

    // Disable bid buttons
    disableBidButtons();
}

// Mark Player as Unsold (Manual)
function markAsUnsold() {
    auctionActive = false;

    // Update display
    document.getElementById('soldStatus').textContent = 'UNSOLD - No team purchased this player';
    document.getElementById('soldStatus').classList.remove('d-none');
    document.getElementById('soldStatus').classList.remove('alert-success');
    document.getElementById('soldStatus').classList.add('alert-warning');

    // Disable bid buttons
    disableBidButtons();
}

// Next Player Function
function nextPlayer() {
    currentPlayerIndex++;
    
    // Reset sold status styling
    const soldStatus = document.getElementById('soldStatus');
    soldStatus.classList.remove('alert-warning');
    soldStatus.classList.add('alert-success');
    
    loadPlayer();
}

// Update Team Display
function updateTeamDisplay() {
    for (let i = 1; i <= 3; i++) {
        const team = teams[i];
        
        // Update budget
        document.getElementById(`team${i}Budget`).textContent = `${team.budget} Points`;

        // Update players list
        const playersList = document.getElementById(`team${i}Players`);
        playersList.innerHTML = '';

        if (team.players.length === 0) {
            playersList.innerHTML = '<li class="list-group-item text-muted">No players yet</li>';
        } else {
            team.players.forEach(player => {
                const li = document.createElement('li');
                li.className = 'list-group-item';
                li.textContent = `${player.name} - ${player.price} Points`;
                playersList.appendChild(li);
            });
        }
    }
}

// Enable Bid Buttons
function enableBidButtons() {
    const buttons = document.querySelectorAll('.btn-team1, .btn-team2, .btn-team3');
    buttons.forEach(btn => btn.disabled = false);
}

// Disable Bid Buttons
function disableBidButtons() {
    const buttons = document.querySelectorAll('.btn-team1, .btn-team2, .btn-team3');
    buttons.forEach(btn => btn.disabled = true);
}

// End Auction
function endAuction() {
    document.getElementById('auctionSection').innerHTML = `
        <div class="container text-center">
            <h2 class="display-4 mb-4">🏆 Auction Complete! 🏆</h2>
            <p class="lead">All players have been auctioned. Check the teams section below to see final squads.</p>
            <button class="btn btn-primary btn-lg" onclick="location.reload()">Start New Auction</button>
        </div>
    `;
}

// Initialize team display on page load
updateTeamDisplay();


// Search Player by ID
function searchPlayerById() {
    const searchId = parseInt(document.getElementById('playerSearchInput').value);
    
    if (!searchId || searchId < 1 || searchId > players.length) {
        alert(`Please enter a valid Player ID between 1 and ${players.length}`);
        return;
    }
    
    // Find player by ID
    const player = players.find(p => p.id === searchId);
    
    if (!player) {
        alert('Player not found!');
        return;
    }
    
    // Display player details in a modal or alert
    showPlayerDetails(player);
}

// Show Player Details
function showPlayerDetails(player) {
    const detailsHTML = `
        <div style="text-align: center; padding: 20px;">
            <img src="${player.image}" alt="${player.name}" 
                 style="width: 200px; height: 200px; object-fit: cover; border-radius: 10px; margin-bottom: 15px;"
                 onerror="this.src='https://via.placeholder.com/200x200/667eea/ffffff?text=${encodeURIComponent(player.name)}'">
            <h3>${player.name}</h3>
            <p><strong>Player ID:</strong> ${player.id}</p>
            <p><strong>Role:</strong> ${player.role}</p>
            <p><strong>Base Price:</strong> ${player.basePrice} Points</p>
            <button onclick="jumpToPlayer(${player.id})" class="btn btn-primary">Go to This Player</button>
        </div>
    `;
    
    // Create modal
    const modal = document.createElement('div');
    modal.innerHTML = `
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 9999; display: flex; align-items: center; justify-content: center;" onclick="this.remove()">
            <div style="background: white; border-radius: 15px; padding: 30px; max-width: 500px; color: #333;" onclick="event.stopPropagation()">
                ${detailsHTML}
                <button onclick="this.closest('div[style*=fixed]').remove()" class="btn btn-secondary mt-3">Close</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Jump to specific player in auction
function jumpToPlayer(playerId) {
    // Find player index
    const playerIndex = players.findIndex(p => p.id === playerId);
    
    if (playerIndex === -1) {
        alert('Player not found!');
        return;
    }
    
    // Close modal
    const modal = document.querySelector('div[style*="position: fixed"]');
    if (modal) modal.remove();
    
    // Start auction if not started
    if (document.getElementById('auctionSection').classList.contains('d-none')) {
        document.getElementById('startAuctionBtn').click();
    }
    
    // Set current player index
    currentPlayerIndex = playerIndex;
    loadPlayer();
    
    // Scroll to auction section
    document.getElementById('auctionSection').scrollIntoView({ behavior: 'smooth' });
}

// Allow Enter key to search
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('playerSearchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchPlayerById();
            }
        });
    }
});
