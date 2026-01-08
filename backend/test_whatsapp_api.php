<?php
// Simple test script for Meta WhatsApp API

$token = 'EAARUt84WIDIBQQskyZAlkEc4ZBA854ty1S8EZA6WrqSPxcXYXIbUNIN0lOQZB6oSnVCsP9ZCyemYe3O0n03cKw5eO0wcSxBuagrTk0bp8y1gdWhvJt589OD5p9Uab2BgQpmBomqqie6pRlaI873vRKkuGmZCtpwoT5wsB9reuHMkEvE1r2N6XwU8X6Kczb5pYvAUydZAMQ5k4ROwNf7YXhysFbi8bdzEEiw0Y56ShqOoKtZAFLzbVAwxqTmnBRFq8maxZCcQiO7ZBIMLdjQ4IzilFwdVuJ';
$phone_number_id = '967161166472452';
$target_phone = '601169887987'; // The number from the user's request (01169887987 -> 6011...)

$url = "https://graph.facebook.com/v22.0/$phone_number_id/messages";

$payload = [
    'messaging_product' => 'whatsapp',
    'to' => $target_phone,
    'type' => 'template',
    'template' => [
        'name' => 'hello_world',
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
curl_setopt($ch, CURLOPT_VERBOSE, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // Fix for local Windows dev env

echo "Sending test message to $target_phone...\n";
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

if ($httpCode >= 200 && $httpCode < 300) {
    echo "Success! Response:\n$response\n";
} else {
    echo "Failed (HTTP $httpCode). Error: $error\nResponse:\n$response\n";
}
?>
