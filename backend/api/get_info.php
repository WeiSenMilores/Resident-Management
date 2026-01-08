<?php
require_once 'common.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(405, 'Method Not Allowed');
}

$username = isset($_GET['username']) ? $_GET['username'] : '';

if (!$username) {
    sendResponse(401, 'Unauthorized');
}

$stmt = $conn->prepare("
    SELECT p.*, u.full_name, u.phone_number 
    FROM properties p
    JOIN users u ON p.user_id = u.id
    WHERE u.phone_number = ?
");
$stmt->execute([$username]);
$prop = $stmt->fetch();

if ($prop) {
    sendResponse(200, 'Success', [
        'address' => $prop['address'],
        'propertyType' => 'Terrace House', // Default
        'inChatGroup' => (bool)$prop['in_chat_group'],
        'ownerName' => $prop['full_name'],
        'phoneNumber' => $prop['phone_number']
    ]);
} else {
    sendResponse(404, 'Property not found');
}
?>
