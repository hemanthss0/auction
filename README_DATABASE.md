# Cricket Auction Database Setup Guide

## Prerequisites
- XAMPP, WAMP, or MAMP installed (includes Apache, MySQL, PHP)
- Web browser

## Installation Steps

### 1. Install XAMPP (if not already installed)
- Download from: https://www.apachefriends.org/
- Install and start Apache and MySQL services

### 2. Create Database
1. Open phpMyAdmin: http://localhost/phpmyadmin
2. Click "New" to create a new database
3. Name it: `cricket_auction`
4. Click "Create"

### 3. Import Database Schema
1. Select the `cricket_auction` database
2. Click "Import" tab
3. Choose the `database.sql` file
4. Click "Go" to execute

### 4. Configure Database Connection
1. Open `config.php`
2. Update these values if needed:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_USER', 'root');      // Your MySQL username
   define('DB_PASS', '');          // Your MySQL password
   define('DB_NAME', 'cricket_auction');
   ```

### 5. Move Files to Web Server
1. Copy all project files to:
   - XAMPP: `C:\xampp\htdocs\cricket_auction\`
   - WAMP: `C:\wamp64\www\cricket_auction\`
   - MAMP: `/Applications/MAMP/htdocs/cricket_auction/`

### 6. Access the Website
- Open browser and go to: http://localhost/cricket_auction/

## Database Structure

### Tables Created:
1. **teams** - Stores team information and budgets
2. **players** - Stores player details
3. **auction_results** - Stores final auction outcomes
4. **bid_history** - Tracks all bids (optional)

### Features:
- Automatic saving of auction results
- Real-time budget updates
- Auction history tracking
- Reset functionality

## API Endpoints

### Get Teams
```
GET api.php?action=get_teams
```

### Get Players
```
GET api.php?action=get_players
```

### Save Auction Result
```
POST api.php?action=save_auction
Body: {
  "player_id": 1,
  "team_id": 1,
  "final_bid": 2000,
  "status": "sold"
}
```

### Update Team Budget
```
POST api.php?action=update_budget
Body: {
  "team_id": 1,
  "remaining_budget": 8000
}
```

### Get Auction Results
```
GET api.php?action=get_auction_results
```

### Reset Auction
```
POST api.php?action=reset_auction
```

## Troubleshooting

### Database Connection Error
- Check if MySQL is running in XAMPP/WAMP
- Verify database credentials in `config.php`
- Ensure database `cricket_auction` exists

### CORS Error
- Make sure files are accessed via http://localhost/ not file://
- Check that Apache is running

### API Not Working
- Verify PHP is installed and working
- Check Apache error logs
- Ensure `api.php` has correct permissions

## Using Database Features

### To Enable Database Saving:
Replace these functions in your HTML:
- `onclick="markAsSold()"` → `onclick="markAsSoldWithDB()"`
- `onclick="markAsUnsold()"` → `onclick="markAsUnsoldWithDB()"`

### To View Saved Data:
Run this query in phpMyAdmin:
```sql
SELECT * FROM auction_summary;
```

## Notes
- Initial team budget: 10,000 points each
- Sample players are pre-loaded
- All auction data is automatically saved
- Use reset function to start fresh auction
