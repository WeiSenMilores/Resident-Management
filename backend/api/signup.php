<?php
require_once 'common.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(405, 'Method Not Allowed');
}

$input = getJsonInput();
$phoneNumber = isset($input['phoneNumber']) ? trim($input['phoneNumber']) : '';
$fullName = isset($input['fullName']) ? trim($input['fullName']) : '';
$email = isset($input['email']) ? trim($input['email']) : '';
$password = isset($input['password']) ? trim($input['password']) : '';

if (empty($phoneNumber) || empty($fullName) || empty($password) || empty($email)) {
    sendResponse(400, 'All fields are required');
}

// Check if user exists (by phone)
$stmt = $conn->prepare("SELECT * FROM users WHERE phone_number = ?");
$stmt->execute([$phoneNumber]);
$existingUser = $stmt->fetch();

if ($existingUser) {
    // If user exists but has NO EMAIL, it's an imported account waiting to be claimed
    if (empty($existingUser['email'])) {
        // Claim Account Logic
        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        $update = $conn->prepare("UPDATE users SET full_name = ?, email = ?, password_hash = ? WHERE id = ?");
        
        if ($update->execute([$fullName, $email, $passwordHash, $existingUser['id']])) {
             // Generate token
             $token = bin2hex(random_bytes(16));
             sendResponse(200, 'Account claimed and registered successfully', [
                'token' => $token,
                'user' => [
                    'id' => $existingUser['id'],
                    'name' => $fullName,
                    'email' => $email,
                    'username' => $phoneNumber
                ]
            ]);
        } else {
             sendResponse(500, 'Failed to update account details');
        }
    } else {
        // User exists and has email, so it's a real duplicate
        sendResponse(400, 'User with this phone number already exists. Please login.');
    }
}

// Check if email already used by ANOTHER user
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ? AND phone_number != ?");
$stmt->execute([$email, $phoneNumber]);
if ($stmt->fetch()) {
    sendResponse(400, 'User with this email already exists');
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare("INSERT INTO users (full_name, email, phone_number, password_hash) VALUES (?, ?, ?, ?)");
try {
    if ($stmt->execute([$fullName, $email, $phoneNumber, $passwordHash])) {
        $userId = $conn->lastInsertId();
        
        // Create dummy property so queries don't fail
        $stmtProp = $conn->prepare("INSERT INTO properties (user_id, address) VALUES (?, 'Pending Address Check')");
        $stmtProp->execute([$userId]);
        $propId = $conn->lastInsertId();

        $stmtFin = $conn->prepare("INSERT INTO financial_status (property_id) VALUES (?)");
        $stmtFin->execute([$propId]);

        // Return login data
        $token = bin2hex(random_bytes(16));
        sendResponse(200, 'Signup successful', [
            'token' => $token,
            'user' => [
                'id' => $userId,
                'name' => $fullName,
                'email' => $email,
                'username' => $phoneNumber
            ]
        ]);
    } else {
        sendResponse(500, 'Signup failed');
    }
} catch (PDOException $e) {
    sendResponse(500, 'Signup error: ' . $e->getMessage());
}
?>
