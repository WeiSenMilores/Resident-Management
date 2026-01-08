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
    SELECT f.outstanding_amount 
    FROM financial_status f
    JOIN properties p ON f.property_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE u.phone_number = ?
");
$stmt->execute([$username]);
$fin = $stmt->fetch();

if ($fin) {
    sendResponse(200, 'Success', [
        'currentDue' => ($fin['outstanding_amount'] > 0) ? (float)$fin['outstanding_amount'] : 0.00
    ]);
} else {
    sendResponse(200, 'Success', ['currentDue' => 0]);
}
?>
