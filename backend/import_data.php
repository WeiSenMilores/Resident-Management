<?php
// Script to parse TXT files and import to Database
require_once 'config.php';

// Files to import (assuming they are in the parent directory of backend folder, or copy them here)
// For this script, we will assume they are in the same folder or specific path. 
// Adjust paths as needed.
$files = [
    '../PJS9  Rd 22 OVERDUE REMINDER (202510) V2.TXT',
    '../PJS9  Rd 28 OVERDUE REMINDER (202510) V2.TXT'
];

echo "Starting import...\n";

foreach ($files as $file) {
    if (!file_exists($file)) {
        echo "File not found: $file\n";
        continue;
    }

    echo "Processing $file...\n";
    
    $content = file_get_contents($file);
    // Split by separator line
    $blocks = explode("---------------------------------------------", $content);

    foreach ($blocks as $block) {
        $lines = array_values(array_filter(array_map('trim', explode("\n", $block))));
        
        if (count($lines) < 4) continue;

        // Parse Address (Line 1)
        // Format: "No. 01, Jalan PJS9/22 Bandar Sunway"
        $address = $lines[0];

        // Parse Name and Phone (Line 2)
        // Format: "Wong Peng Wah	0163228112"
        $line2 = $lines[1];
        // Split by tabs or multiple spaces
        $parts = preg_split('/\s{2,}|\t+/', $line2);
        $name = isset($parts[0]) ? trim($parts[0]) : 'Unknown';
        $phone = isset($parts[1]) ? trim($parts[1]) : '';
        
        // Clean phone number (remove spaces, dashes)
        $phoneClean = preg_replace('/[^0-9]/', '', $phone);
        if (empty($phoneClean)) {
            // Some entries might not have phone, use a placeholder unique ident if needed
            // For now, skip if no identifier
             // echo "Skipping $name due to no phone number.\n";
             // actually some don't have phone, let's allow empty phone but user needs unique username.
             // We will generate a username if phone is empty
             $phoneClean = 'user_' . uniqid();
        }

        // Parse Financials (Line 3)
        // Format: "12/2025		-2 months		RM -140"
        $line3 = $lines[2];
        $finParts = preg_split('/\s{2,}|\t+/', $line3);
        
        $date = isset($finParts[0]) ? trim($finParts[0]) : '';
        $monthsStr = isset($finParts[1]) ? trim($finParts[1]) : '0';
        $amountStr = isset($finParts[2]) ? trim($finParts[2]) : '0';

        // Extract numbers
        preg_match('/(-?\d+)/', $monthsStr, $mMatches);
        $overdueMonths = isset($mMatches[1]) ? (int)$mMatches[1] : 0;

        preg_match('/(-?[\d\.]+)/', str_replace('RM', '', $amountStr), $aMatches);
        $amount = isset($aMatches[1]) ? (float)$aMatches[1] : 0.00;

        // Parse Chat Group (Line 4)
        // Format: "In Chat groups		YES"
        $line4 = $lines[3];
        $chatParts = preg_split('/\s{2,}|\t+/', $line4);
        $inChatGroupStatus = isset($chatParts[1]) ? trim($chatParts[1]) : 'NO';
        $inChat = (strtoupper($inChatGroupStatus) === 'YES') ? 1 : 0;

        // --- Database Operations ---

        // 1. Create or Update User
        // Check if user exists by phone
        $stmt = $conn->prepare("SELECT id FROM users WHERE phone_number = ?");
        $stmt->execute([$phoneClean]);
        $user = $stmt->fetch();

        if ($user) {
            $userId = $user['id'];
        } else {
            // Create user
            // Default password: 'password123' (hashed)
            $defaultPass = password_hash('123456', PASSWORD_DEFAULT);
            $stmt = $conn->prepare("INSERT INTO users (full_name, phone_number, password_hash) VALUES (?, ?, ?)");
            try {
                $stmt->execute([$name, $phoneClean, $defaultPass]);
                $userId = $conn->lastInsertId();
            } catch (Exception $e) {
                echo "Error inserting user $name: " . $e->getMessage() . "\n";
                continue;
            }
        }

        // 2. Create Property
        $stmt = $conn->prepare("INSERT INTO properties (user_id, address, in_chat_group) VALUES (?, ?, ?)");
        $stmt->execute([$userId, $address, $inChat]);
        $propertyId = $conn->lastInsertId();

        // 3. Create Financial Status
        $stmt = $conn->prepare("INSERT INTO financial_status (property_id, valid_until_date, overdue_months, outstanding_amount) VALUES (?, ?, ?, ?)");
        $stmt->execute([$propertyId, $date, $overdueMonths, $amount]);

        echo "Imported: $name ($address)\n";
    }
}

echo "Import complete!\n";
?>
