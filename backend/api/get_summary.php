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
    SELECT f.* 
    FROM financial_status f
    JOIN properties p ON f.property_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE u.phone_number = ?
");
$stmt->execute([$username]);
$fin = $stmt->fetch();

if ($fin) {
    $balance = (float)$fin['outstanding_amount']; // Can be positive (overdue) or negative (advance)
    
    $status = 'Current';
    if ($balance > 0) $status = 'Overdue';
    if ($balance < 0) $status = 'Overpaid';

    $summary = [
        'balance' => $balance,
        'currentDue' => ($balance > 0) ? $balance : 0, 
        'overdueAmount' => ($balance > 0) ? $balance : 0,
        'overpaidAmount' => ($balance < 0) ? abs($balance) : 0,
        'overdueMonths' => $fin['overdue_months'], // Can be negative implying months paid in advance
        'dueDate' => date('Y-m-d', strtotime('+1 month')), 
        'totalPaid' => 0, 
        'status' => $status,
        'monthlyFee' => 70.00
    ];
    
    // Calculate total paid
    $stmt2 = $conn->prepare("
        SELECT SUM(amount) as total FROM transactions t
        JOIN properties p ON t.property_id = p.id
        JOIN users u ON p.user_id = u.id
        WHERE u.phone_number = ? AND t.status = 'completed'
    ");
    $stmt2->execute([$username]);
    $paid = $stmt2->fetch();
    $summary['totalPaid'] = $paid['total'] ? round($paid['total'], 2) : 0;
    
    // Get last payment
    $stmt3 = $conn->prepare("
        SELECT transaction_date, amount FROM transactions t
        JOIN properties p ON t.property_id = p.id
        JOIN users u ON p.user_id = u.id
        WHERE u.phone_number = ? AND t.status = 'completed'
        ORDER BY transaction_date DESC LIMIT 1
    ");
    $stmt3->execute([$username]);
    $lastPayment = $stmt3->fetch();
    
    if ($lastPayment) {
        $summary['lastPayment'] = [
            'date' => $lastPayment['transaction_date'],
            'amount' => (float)$lastPayment['amount']
        ];
    }

    sendResponse(200, 'Success', $summary);
} else {
    sendResponse(404, 'Financial record not found');
}
?>
