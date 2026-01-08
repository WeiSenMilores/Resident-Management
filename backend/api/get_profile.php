<?php
require_once 'common.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(405, 'Method Not Allowed');
}

// In a real app, you would validate the Auth token here.
// For now, we will require 'username' (phone) as a query param to identify user
$username = isset($_GET['username']) ? $_GET['username'] : ''; // Pass phone number as identifier for now for simplicity

if (!$username) {
    sendResponse(401, 'Unauthorized');
}

$stmt = $conn->prepare("
    SELECT u.*, p.address, p.in_chat_group, f.outstanding_amount, f.overdue_months 
    FROM users u
    LEFT JOIN properties p ON u.id = p.user_id
    LEFT JOIN financial_status f ON p.id = f.property_id
    WHERE u.phone_number = ?
    LIMIT 1
");
$stmt->execute([$username]);
$data = $stmt->fetch();

if ($data) {
    $profile = [
        'id' => $data['id'],
        'name' => $data['full_name'],
        'username' => $data['phone_number'], // Critical: Frontend expects 'username' key for API calls
        'phoneNumber' => $data['phone_number'],
        'address' => $data['address'],
        'profilePicture' => 'https://ui-avatars.com/api/?name=' . urlencode($data['full_name']) . '&background=random',
        // Add monthly fee logic? Assuming fixed or calculating from overdue
        'monthlyFee' => 70.00, // Hardcoded standard fee based on TXT file observation
        'currentBalance' => $data['outstanding_amount']
    ];
    
    sendResponse(200, 'Success', $profile);
} else {
    sendResponse(404, 'User not found');
}
?>
