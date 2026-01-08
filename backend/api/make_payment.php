<?php
require_once 'common.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(405, 'Method Not Allowed');
}

$input = getJsonInput();
$username = isset($input['username']) ? $input['username'] : '';
$amount = isset($input['amount']) ? $input['amount'] : 0;
$method = isset($input['paymentMethod']) ? $input['paymentMethod'] : '';
$description = isset($input['description']) ? $input['description'] : '';

if (!$username || !$amount) {
    sendResponse(400, 'Invalid parameters');
}

// Get property ID
$stmt = $conn->prepare("SELECT p.id FROM properties p JOIN users u ON p.user_id = u.id WHERE u.phone_number = ?");
$stmt->execute([$username]);
$prop = $stmt->fetch();

if (!$prop) {
    sendResponse(404, 'Property not found for user');
}

// Insert transaction
$stmt = $conn->prepare("INSERT INTO transactions (property_id, amount, payment_method, description, status) VALUES (?, ?, ?, ?, 'completed')");
$res = $stmt->execute([$prop['id'], $amount, $method, $description]);

if ($res) {
    // Optionally update financial status (reduce outstanding)
    // For now, simple insert
    $stmtUpdate = $conn->prepare("UPDATE financial_status SET outstanding_amount = outstanding_amount - ? WHERE property_id = ?");
    $stmtUpdate->execute([$amount, $prop['id']]);

    sendResponse(200, 'Payment created successfully', [
        'paymentId' => $conn->lastInsertId(),
        'status' => 'Success'
    ]);
} else {
    sendResponse(500, 'Failed to record payment');
}
?>
