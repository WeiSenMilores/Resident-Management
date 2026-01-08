<?php
require_once 'common.php';

$input = getJsonInput();
$phoneNumber = isset($input['phone_number']) ? trim($input['phone_number']) : '';

// Also check 'identifier' since the app might send that
if (empty($phoneNumber) && isset($input['identifier'])) {
    $phoneNumber = trim($input['identifier']);
}

if (empty($phoneNumber)) {
    sendResponse(400, 'Phone number is required');
}

// Check if user exists
$stmt = $conn->prepare("SELECT id FROM users WHERE phone_number = ?");
$stmt->execute([$phoneNumber]);
$user = $stmt->fetch();

if ($user) {
    // Generate Token
    $token = bin2hex(random_bytes(32));
    $expires = date('Y-m-d H:i:s', strtotime('+1 hour'));

    // Save to DB
    $insert = $conn->prepare("INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)");
    $insert->execute([$user['id'], $token, $expires]);

    // Construct Link
    // Assuming file is in backend/api/forgot_password.php, so we go up one level
    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
    $host = $_SERVER['HTTP_HOST'];
    // This path construction is a bit of a guess, assuming /TM/backend/api/... structure
    // Better to hardcode or strictly determine relative path if possible. 
    // Let's assume the user accesses http://localhost/TM/backend/reset_password_page.php
    $link = "$protocol://$host/TM/backend/reset_password_page.php?token=$token";

    // Log to file (Simulating email/SMS)
    $logEntry = "[" . date('Y-m-d H:i:s') . "] Reset requested for $phoneNumber. Link: $link" . PHP_EOL;
    file_put_contents('../../debug_emails.log', $logEntry, FILE_APPEND);

    sendResponse(200, 'Password reset link sent (Check debug_emails.log for link)');
} else {
    // For security, don't reveal user doesn't exist, but for this internal app maybe it's fine.
    // Let's mimic success but do nothing.
    sendResponse(200, 'Password reset link sent (if account exists)');
}
?>
