<?php
require_once 'common.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(405, 'Method Not Allowed');
}

$username = isset($_GET['username']) ? $_GET['username'] : '';

if (!$username) {
    sendResponse(401, 'Unauthorized');
}

// Get transactions
$stmt = $conn->prepare("
    SELECT t.* 
    FROM transactions t
    JOIN properties p ON t.property_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE u.phone_number = ?
    ORDER BY t.transaction_date DESC
");
$stmt->execute([$username]);
$transactions = $stmt->fetchAll();

// Get summary for the history page header
// Re-using logic or just fetch basic info
$stmtSum = $conn->prepare("
    SELECT f.outstanding_amount, f.overdue_months 
    FROM financial_status f
    JOIN properties p ON f.property_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE u.phone_number = ?
");
$stmtSum->execute([$username]);
$fin = $stmtSum->fetch();

$balance = $fin ? $fin['outstanding_amount'] : 0;
$overdueMonths = $fin ? $fin['overdue_months'] : 0;

$data = [
    'summary' => [
        'balance' => $balance,
        'overdueMonths' => $overdueMonths,
        // Last/Next payment logic ideally comes here too
    ],
    'transactions' => [],
    'pagination' => [
        'currentPage' => 1,
        'totalPages' => 1,
        'totalItems' => count($transactions)
    ]
];

foreach ($transactions as $t) {
    $data['transactions'][] = [
        'id' => $t['id'],
        'date' => $t['transaction_date'],
        'amount' => (float)$t['amount'],
        'status' => $t['status'],
        'method' => $t['payment_method'],
        'description' => $t['description']
    ];
}

sendResponse(200, 'Success', $data);
?>
