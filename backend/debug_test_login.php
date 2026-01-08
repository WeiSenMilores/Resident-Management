<?php
require_once 'config.php';
$username = '0163228112';
$password = 'password123';

echo "Testing login for: $username / $password\n";

$stmt = $conn->prepare("SELECT * FROM users WHERE phone_number = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user) {
    echo "User NOT found.\n";
} else {
    echo "User found: " . $user['full_name'] . "\n";
    echo "Stored Hash: " . $user['password_hash'] . "\n";
    if (password_verify($password, $user['password_hash'])) {
        echo "SUCCESS: Password matches.\n";
    } else {
        echo "FAIL: Password does NOT match.\n";
    }
}
?>
