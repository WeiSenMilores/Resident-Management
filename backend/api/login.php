<?php
require_once 'common.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(405, 'Method Not Allowed');
}

$input = getJsonInput();
$username = isset($input['username']) ? trim($input['username']) : '';
$password = isset($input['password']) ? trim($input['password']) : '';

// Debug logging
$logEntry = date('Y-m-d H:i:s') . " - Login attempt: " . json_encode($input) . "\n";
file_put_contents('login_debug.log', $logEntry, FILE_APPEND);

if (empty($username) || empty($password)) {
    sendResponse(400, 'Username and password are required');
}

// Find user by phone number (username)
$stmt = $conn->prepare("SELECT * FROM users WHERE phone_number = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();

if ($user && password_verify($password, $user['password_hash'])) {
    // Generate a simple token (in production use JWT)
    $token = bin2hex(random_bytes(16));
    
    // Convert DB keys to match frontend expectation if needed
    $userData = [
        'id' => $user['id'],
        'name' => $user['full_name'],
        'username' => $user['phone_number'],
        'profilePicture' => 'https://ui-avatars.com/api/?name=' . urlencode($user['full_name']) . '&background=random'
    ];

    sendResponse(200, 'Login successful', [
        'token' => $token,
        'user' => $userData
    ]);
} else {
    sendResponse(401, 'Invalid credentials');
}

