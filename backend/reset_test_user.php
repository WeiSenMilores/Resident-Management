<?php
require_once 'config.php';
$phone = '0163228112';
$newPass = '123456';
$hash = password_hash($newPass, PASSWORD_DEFAULT);

$stmt = $conn->prepare("UPDATE users SET password_hash = ? WHERE phone_number = ?");
if ($stmt->execute([$hash, $phone])) {
    echo "Password updated for $phone to '$newPass'\n";
} else {
    echo "Failed to update password.\n";
}
?>
