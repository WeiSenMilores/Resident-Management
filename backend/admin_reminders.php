<?php
require_once 'config.php';

// Meta Configuration
$META_TOKEN = 'EAARUt84WIDIBQRX9dAJKAfPSk86d821oBPH2UauFtBaXF1h4aJqUGdK247MTFTvp2naqoq8GXZA9PhVI8FbAIZAyVwN8lmm2kzZCGH9GglHKYPdxrwKvlJpBJmqAFQvtxGJKxzsaIJpZCb3N5AsPasI0W3y93KqyreFFU6tBTnvCXdgNGBtmf6vsXlnZC6uMFT92aYuMioTTyGBAbG36FSrilZBNq5WipDu3XaZAUoNj9z6FAKP45H5RA4pcWuYlP8rZBUMl5p5ZA8Q5ZAPMBZCyiez9zZAt';
$PHONE_NUMBER_ID = '967161166472452';
$TEMPLATE_NAME = 'jaspers_market_plain_text_v1';

$message = "";
$logs = [];

// Handle Send Action
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['send_reminders'])) {
    $debtors = getDebtors($conn);
    foreach ($debtors as $debtor) {
        $phone = $debtor['phone_number'];
        $cleanPhone = preg_replace('/[^0-9]/', '', $phone);
        $formattedPhone = (substr($cleanPhone, 0, 1) == '0') ? '60' . substr($cleanPhone, 1) : $cleanPhone;
        
        $result = sendMetaMessage($formattedPhone, $TEMPLATE_NAME, $PHONE_NUMBER_ID, $META_TOKEN);
        if ($result['success']) {
            $logs[] = "<span class='success'>Sent to {$debtor['full_name']} ($formattedPhone)</span>";
        } else {
            $logs[] = "<span class='error'>Failed {$debtor['full_name']}: " . htmlspecialchars($result['error']) . "</span>";
        }
    }
    if (empty($debtors)) {
        $logs[] = "No debtors found.";
    }
}

function getDebtors($conn) {
    try {
        $sql = "SELECT u.full_name, u.phone_number, fs.outstanding_amount FROM users u 
                JOIN properties p ON u.id = p.user_id 
                JOIN financial_status fs ON p.id = fs.property_id 
                WHERE fs.outstanding_amount > 0";
        $stmt = $conn->prepare($sql);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (Exception $e) {
        return [];
    }
}

function sendMetaMessage($to, $templateName, $phoneId, $token) {
    $url = "https://graph.facebook.com/v22.0/$phoneId/messages";
    $payload = [
        'messaging_product' => 'whatsapp', 'to' => $to, 'type' => 'template',
        'template' => ['name' => $templateName, 'language' => ['code' => 'en_US']]
    ];
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer $token", "Content-Type: application/json"]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return ($httpCode >= 200 && $httpCode < 300) ? ['success' => true] : ['success' => false, 'error' => $response];
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WhatsApp Reminders Admin</title>
    <style>
        body { font-family: 'Inter', sans-serif; background: #f0f2f5; display: flex; justify-content: center; padding: 50px; }
        .card { background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); width: 100%; max-width: 500px; }
        h1 { color: #1c1e21; font-size: 24px; margin-bottom: 20px; }
        .btn { background: #25D366; color: white; border: none; padding: 12px 20px; border-radius: 6px; font-weight: bold; cursor: pointer; width: 100%; font-size: 16px; transition: background 0.2s; }
        .btn:hover { background: #128C7E; }
        .log-area { margin-top: 20px; background: #f9f9f9; padding: 15px; border-radius: 6px; max-height: 300px; overflow-y: auto; font-size: 14px; }
        .success { color: green; display: block; margin-bottom: 5px; }
        .error { color: red; display: block; margin-bottom: 5px; }
        .user-item { padding: 10px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; }
        .amount { color: #d32f2f; font-weight: bold; }
    </style>
</head>
<body>
    <div class="card">
        <h1>📢 WhatsApp Reminders</h1>
        
        <h3>Target Users (Outstanding Balance)</h3>
        <div style="margin-bottom: 20px;">
            <?php 
            $debtors = getDebtors($conn);
            if (count($debtors) > 0): 
                foreach($debtors as $d): ?>
                <div class="user-item">
                    <span><?= htmlspecialchars($d['full_name']) ?></span>
                    <span class="amount">RM <?= number_format($d['outstanding_amount'], 2) ?></span>
                </div>
            <?php endforeach; else: ?>
                <p style="color: grey; text-align: center;">No users with outstanding balance found.</p>
                <?php if (!isset($conn)) echo "<p style='color:red; font-size:12px'>Database Connection Failed</p>"; ?>
            <?php endif; ?>
        </div>

        <form method="POST">
            <button type="submit" name="send_reminders" class="btn" <?= empty($debtors) ? 'disabled' : '' ?>>
                Send Reminders Now
            </button>
        </form>

        <?php if (!empty($logs)): ?>
        <div class="log-area">
            <?php foreach ($logs as $log) echo $log; ?>
        </div>
        <?php endif; ?>
    </div>
</body>
</html>
