<?php
require_once 'common.php';

$username = '0163228112';
$stmt = $conn->prepare("SELECT * FROM users WHERE phone_number = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();

echo "Checking DB from WAMP Server Process:\n";
if ($user) {
    echo "User Found: " . $user['phone_number'] . "\n";
    echo "Hash: " . $user['password_hash'] . "\n";
    
    // Verify 123456
    if (password_verify('123456', $user['password_hash'])) {
        echo "Pass '123456' is VALID.\n";
    } else {
        echo "Pass '123456' is INVALID.\n";
    }

    // Verify password123
    if (password_verify('password123', $user['password_hash'])) {
        echo "Pass 'password123' is VALID.\n";
    } else {
        echo "Pass 'password123' is INVALID.\n";
    }
} else {
    echo "User $username NOT FOUND in this DB.\n";
    // Check total users
    $count = $conn->query("SELECT COUNT(*) FROM users")->fetchColumn();
    echo "Total users in table: $count\n";
}
?>
