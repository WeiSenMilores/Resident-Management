<?php
require_once 'config.php';

// Meta WhatsApp Configuration
// TODO: Store these securely (e.g., in environment variables or a separate config file)
$META_TOKEN = 'EAARUt84WIDIBQRX9dAJKAfPSk86d821oBPH2UauFtBaXF1h4aJqUGdK247MTFTvp2naqoq8GXZA9PhVI8FbAIZAyVwN8lmm2kzZCGH9GglHKYPdxrwKvlJpBJmqAFQvtxGJKxzsaIJpZCb3N5AsPasI0W3y93KqyreFFU6tBTnvCXdgNGBtmf6vsXlnZC6uMFT92aYuMioTTyGBAbG36FSrilZBNq5WipDu3XaZAUoNj9z6FAKP45H5RA4pcWuYlP8rZBUMl5p5ZA8Q5ZAPMBZCyiez9zZAt';
$PHONE_NUMBER_ID = '967161166472452';
$TEMPLATE_NAME = 'jaspers_market_plain_text_v1'; 
// NOTE: For real reminders, create a template in Meta Dashboard like 'payment_reminder' with parameters: "Hello {{1}}, please pay RM {{2}}."

$DRY_RUN = false; // Set to true to simulate without sending

// 1. Get Users with Outstanding Balance
// This query joins users, properties and financial status to find debtors
$sql = "
    SELECT 
        u.full_name,
        u.phone_number,
        p.address,
        fs.outstanding_amount,
        fs.overdue_months,
        fs.valid_until_date
    FROM users u
    JOIN properties p ON u.id = p.user_id
    JOIN financial_status fs ON p.id = fs.property_id
    WHERE fs.outstanding_amount > 0
";

try {
    $stmt = $conn->prepare($sql);
    $stmt->execute();
    $debtors = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo "Found " . count($debtors) . " users with outstanding balance.\n";
    echo "---------------------------------------------------\n";

    foreach ($debtors as $debtor) {
        $amount = $debtor['outstanding_amount'];
        $phone = $debtor['phone_number'];
        $name = $debtor['full_name'];
        
        // Format Phone Number
        // Remove non-numeric characters first
        $cleanPhone = preg_replace('/[^0-9]/', '', $phone);
        
        // E.g. 01169887987 -> 601169887987
        if (substr($cleanPhone, 0, 1) == '0') {
            $formattedPhone = '60' . substr($cleanPhone, 1);
        } else {
            $formattedPhone = $cleanPhone;
        }

        echo "Processing: $name ($formattedPhone) - Debt: RM $amount\n";

        if ($DRY_RUN) {
            echo "[DRY RUN] Would send template: $TEMPLATE_NAME to $formattedPhone\n";
        } else {
            // Send Message using Meta API
            $result = sendMetaMessage($formattedPhone, $TEMPLATE_NAME, $PHONE_NUMBER_ID, $META_TOKEN);
            
            if ($result['success']) {
                echo "[SUCCESS] Message sent. Status: " . json_encode($result['response']['messages'][0]['message_status']) . "\n";
            } else {
                echo "[ERROR] Failed to send: " . $result['error'] . "\n";
            }
        }
        echo "---------------------------------------------------\n";
    }

} catch(PDOException $e) {
    echo "Database Error: " . $e->getMessage();
}

/**
 * Sends a WhatsApp Template Message using Meta Graph API
 */
function sendMetaMessage($to, $templateName, $phoneId, $token) {
    $url = "https://graph.facebook.com/v22.0/$phoneId/messages";
    
    // NOTE: This payload uses the basic template structure. 
    // If you create a template with variables (e.g. {{1}}), you must add 'components' here.
    $payload = [
        'messaging_product' => 'whatsapp',
        'to' => $to,
        'type' => 'template',
        'template' => [
            'name' => $templateName,
            'language' => ['code' => 'en_US']
        ]
    ];

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "Authorization: Bearer $token",
        "Content-Type: application/json"
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // Fix for local dev environment

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);

    if ($httpCode >= 200 && $httpCode < 300) {
        return ['success' => true, 'response' => json_decode($response, true)];
    } else {
        return ['success' => false, 'error' => "HTTP $httpCode: $response ($error)"];
    }
}
?>
